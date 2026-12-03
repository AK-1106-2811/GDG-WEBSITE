"use client";
import { useEffect, useRef } from "react";

const PALETTE: readonly [number, number, number][] = [
  [66, 133, 244], // #4285f4 Google Blue
  [234, 67, 53],  // #ea4335 Google Red
  [251, 188, 4],  // #fbbc04 Google Yellow
  [52, 168, 83],  // #34a853 Google Green
];

const TRAIL_MS = 380;
const SPARK_MS = 480;
const MAX_PTS = 48;
const MAX_SPARKS = 44;
const BAND_PX = 38;
const INTERACTIVE = "a,button,summary,select,label,[role='button'],input[type='range'],.btn,.chip,.arc-card";

interface TrailPoint {
  x: number;
  y: number;
  t: number;
  s: number;
  gap: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  t: number;
  life: number;
  color: number;
  diamond: boolean;
}

/** Sample the 4 Google colours along arc length: hold each pure colour, then blend smoothly into the next. */
function sampleColor(arc: number): string {
  const pos = (((arc / BAND_PX) % 4) + 4) % 4;
  const idx = Math.floor(pos);
  const frac = pos - idx;
  const a = PALETTE[idx];
  if (frac < 0.65) return `rgb(${a[0]},${a[1]},${a[2]})`;
  const b = PALETTE[(idx + 1) % 4];
  const u = (frac - 0.65) / 0.35;
  const r = Math.round(a[0] + (b[0] - a[0]) * u);
  const g = Math.round(a[1] + (b[1] - a[1]) * u);
  const bl = Math.round(a[2] + (b[2] - a[2]) * u);
  return `rgb(${r},${g},${bl})`;
}

// Smooth tapered Google-colour ribbon + subtle geometric sparks behind the mouse.
// Automatically disabled for touch screens and prefers-reduced-motion.
export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const coarseMq = matchMedia("(pointer: coarse)");
    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    if (coarseMq.matches || reduceMq.matches) return;

    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const pts: TrailPoint[] = [];
    const sparks: Spark[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let lastDraw = 0;
    let totalArc = 0;
    let sparkAcc = 0;
    let colorTick = 0;
    let gapNext = true;
    let hovering = false;

    const size = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      w = innerWidth;
      h = innerHeight;
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const schedule = () => {
      if (!raf) {
        lastDraw = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };

    const pushSpark = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      sizePx: number,
      life: number,
      color: number
    ) => {
      if (sparks.length >= MAX_SPARKS) sparks.shift();
      sparks.push({
        x,
        y,
        vx,
        vy,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.16,
        size: sizePx,
        t: performance.now(),
        life,
        color,
        diamond: colorTick % 2 === 0,
      });
      colorTick++;
    };

    const draw = (now: number) => {
      raf = 0;
      const dtScale = Math.min(2.5, Math.max(0.4, (now - lastDraw) / 16.67));
      lastDraw = now;

      ctx.clearRect(0, 0, w, h);

      while (pts.length && now - pts[0].t > TRAIL_MS) pts.shift();
      while (sparks.length && now - sparks[0].t > sparks[0].life) sparks.shift();

      const dark = document.documentElement.dataset.theme === "dark";
      const baseWidth = hovering ? 6.4 : 5.4;
      const coreAlpha = hovering ? 0.9 : 0.78;
      const glowAlpha = dark ? 0.2 : 0.11;

      if (pts.length >= 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Pass 1: soft ambient glow; Pass 2: crisp tapered Google-colour ribbon.
        for (let pass = 0; pass < 2; pass++) {
          const isGlow = pass === 0;
          for (let i = 1; i < pts.length; i++) {
            const prev = pts[i - 1];
            const curr = pts[i];
            if (curr.gap) continue;

            const k = Math.max(0, 1 - (now - curr.t) / TRAIL_MS);
            const ease = k * (2 - k);
            const posRatio = i / (pts.length - 1);
            const taper = ease * (0.25 + 0.75 * posRatio);
            const strokeColor = sampleColor(curr.s);

            const x0 = i === 1 || prev.gap ? prev.x : (pts[i - 2].x + prev.x) * 0.5;
            const y0 = i === 1 || prev.gap ? prev.y : (pts[i - 2].y + prev.y) * 0.5;
            const x1 = i === pts.length - 1 ? curr.x : (prev.x + curr.x) * 0.5;
            const y1 = i === pts.length - 1 ? curr.y : (prev.y + curr.y) * 0.5;

            ctx.globalAlpha = ease * (isGlow ? glowAlpha : coreAlpha);
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = Math.max(0.75, baseWidth * taper + (isGlow ? (dark ? 5 : 3.5) : 0));

            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(prev.x, prev.y, x1, y1);
            ctx.stroke();
          }
        }

        // Subtle luminous bead at the cursor tip while actively moving
        const head = pts[pts.length - 1];
        const hk = Math.max(0, 1 - (now - head.t) / TRAIL_MS);
        if (hk > 0.05) {
          ctx.globalAlpha = hk * (hovering ? 0.85 : 0.68);
          ctx.fillStyle = sampleColor(head.s);
          ctx.beginPath();
          ctx.arc(head.x, head.y, 1.4 + 2.1 * hk, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw & integrate trailing/click geometric sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        const age = now - sp.t;
        if (age >= sp.life) {
          sparks.splice(i, 1);
          continue;
        }
        const k = 1 - age / sp.life;
        const drag = Math.pow(0.92, dtScale);
        sp.x += sp.vx * dtScale;
        sp.y += sp.vy * dtScale;
        sp.vx *= drag;
        sp.vy *= drag;
        sp.rot += sp.vr * dtScale;

        const [r, g, b] = PALETTE[sp.color];
        const sz = sp.size * (0.35 + 0.65 * k);
        ctx.globalAlpha = k * k * (dark ? 0.92 : 0.82);
        ctx.fillStyle = `rgb(${r},${g},${b})`;

        if (sp.diamond) {
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.rot);
          ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sz, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      if (pts.length || sparks.length) schedule();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduceMq.matches) return;
      const now = performance.now();
      const target = e.target instanceof Element ? e.target : null;
      hovering = Boolean(target?.closest(INTERACTIVE));

      const prev = pts[pts.length - 1];
      const dx = prev ? e.clientX - prev.x : 0;
      const dy = prev ? e.clientY - prev.y : 0;
      const dist = prev ? Math.hypot(dx, dy) : 0;
      const dt = prev ? Math.max(1, now - prev.t) : 16;

      if (prev && !gapNext && dist < 3) return;

      const isBreak = gapNext || !prev || dist > 260 || dt > 140;
      if (!isBreak) totalArc += dist;

      pts.push({
        x: e.clientX,
        y: e.clientY,
        t: now,
        s: totalArc,
        gap: isBreak,
      });
      gapNext = false;
      if (pts.length > MAX_PTS) pts.shift();

      // Emit tiny geometric sparks on brisk movement
      if (!isBreak) {
        const speed = dist / dt;
        if (speed > 0.55) {
          sparkAcc += dist;
          if (sparkAcc >= 20) {
            sparkAcc = 0;
            const nx = -dy / (dist || 1);
            const ny = dx / (dist || 1);
            const scatter = (Math.random() - 0.5) * 1.4;
            const colorIdx = Math.floor(((totalArc / BAND_PX) % 4 + 4) % 4);
            pushSpark(
              e.clientX + nx * scatter * 2,
              e.clientY + ny * scatter * 2,
              (dx / dt) * 0.9 + nx * scatter,
              (dy / dt) * 0.9 + ny * scatter,
              1.6 + Math.random() * 1.4,
              SPARK_MS,
              colorIdx
            );
          }
        }
      }

      schedule();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduceMq.matches) return;
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.35;
        const vel = 1.6 + Math.random() * 2.1;
        pushSpark(
          e.clientX,
          e.clientY,
          Math.cos(angle) * vel,
          Math.sin(angle) * vel,
          1.9 + Math.random() * 1.3,
          520,
          i % 4
        );
      }
      schedule();
    };

    const breakStroke = () => {
      gapNext = true;
      hovering = false;
    };

    const resetTrail = () => {
      pts.length = 0;
      sparks.length = 0;
      gapNext = true;
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, w, h);
    };

    const onVisibility = () => {
      if (document.hidden) resetTrail();
    };

    const onReduceChange = () => {
      if (reduceMq.matches) resetTrail();
    };

    size();
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("resize", size);
    addEventListener("blur", breakStroke);
    document.addEventListener("pointerleave", breakStroke);
    document.addEventListener("visibilitychange", onVisibility);
    reduceMq.addEventListener("change", onReduceChange);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("resize", size);
      removeEventListener("blur", breakStroke);
      document.removeEventListener("pointerleave", breakStroke);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMq.removeEventListener("change", onReduceChange);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10001]" />;
}
