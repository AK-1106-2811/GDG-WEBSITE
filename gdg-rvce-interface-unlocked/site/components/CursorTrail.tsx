"use client";
import { useEffect, useRef } from "react";

const C = ["#4285f4", "#ea4335", "#fbbc04", "#34a853"];

// A short, soft trail of Google-colour dots behind the mouse. Off for touch screens and reduced motion.
export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const pts: { x: number; y: number; t: number; c: number }[] = [];
    let w = 0, h = 0, raf = 0, n = 0;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const draw = (now: number) => {
      raf = 0; ctx.clearRect(0, 0, w, h);
      while (pts.length && now - pts[0].t > 420) pts.shift();
      for (const p of pts) { const k = 1 - (now - p.t) / 420; ctx.globalAlpha = k * 0.65; ctx.fillStyle = C[p.c]; ctx.beginPath(); ctx.arc(p.x, p.y, 1 + 3.6 * k, 0, 7); ctx.fill(); }
      if (pts.length) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const l = pts[pts.length - 1];
      if (l && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 7) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now(), c: Math.floor(n++ / 3) % 4 });
      if (pts.length > 36) pts.shift();
      if (!raf) raf = requestAnimationFrame(draw);
    };
    size(); addEventListener("pointermove", move, { passive: true }); addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10001]" />;
}
