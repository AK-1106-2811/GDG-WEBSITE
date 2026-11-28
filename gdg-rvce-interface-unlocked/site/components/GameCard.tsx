"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { verticals, type V } from "@/data/verticals";
import { events } from "@/data/events";
import { fill, formatDate } from "@/lib/format";

// A tiny 2.5D (isometric) diorama. Hand-rolled canvas: not production-grade, just playful.
const W = 14, H = 12, TW = 64, TH = 32, INK = "#15171a";
const COL = { blue: "#4285f4", red: "#ea4335", yellow: "#fbbc04", green: "#34a853" };
const NX = [0.5, 5.5, 8.5, 13.5], NY = [4.5, 8.5]; // street intersections NPCs walk between
const SAY = ["git push!", "hello :)", "404 coffee", "ship it", "LGTM", "npm i", "nice!", "BFS or DFS?"];
const TREES: [number, number][] = [[4.4, 2], [9.7, 2.4], [4.4, 6.3], [9.7, 6.8], [7, 10.4], [12.2, 11], [0.9, 10.5]];
const isPath = (c: number, r: number) => r === 4 || r === 8 || c === 0 || c === 5 || c === 8 || c === 13;
const FX = 7, FY = 6, FR = 1.1; // fountain

type Npc = { x: number; y: number; tx: number; ty: number; wait: number; c: string; say: string; sayT: number; f: number; mv: boolean };

export default function GameCard() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState<V | null>(null);
  const play = useRef(false);
  const keys = useRef(new Set<string>());
  const kick = useRef<() => void>(() => {});

  useEffect(() => { play.current = playing; if (!playing) { keys.current.clear(); setNear(null); } kick.current(); }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const map: Record<string, string> = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    const dn = (e: KeyboardEvent) => { if (e.key === "Escape") { setPlaying(false); return; } const k = map[e.key]; if (k) { keys.current.add(k); e.preventDefault(); } };
    const up = (e: KeyboardEvent) => { const k = map[e.key]; if (k) keys.current.delete(k); };
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", dn); window.addEventListener("keyup", up); window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
  }, [playing]);

  useEffect(() => {
    const canvas = cv.current!, ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = performance.now(), t = 0, vis = true, w = 300, h = 240;
    let zoom = 0.5, cx = 32, cy = 200, nearId = "", snap = true;
    let kickFn: () => void = () => {};
    const hero = { x: 7, y: 7.6, f: 1, mv: false };
    const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const cols = Object.values(COL);
    const npcs: Npc[] = Array.from({ length: 7 }, (_, i) => {
      const x = rnd(NX), y = rnd(NY);
      return { x, y, tx: x, ty: y, wait: Math.random() * 2, c: cols[i % 4], say: "", sayT: 0, f: 1, mv: false };
    });

    npcs[0].say = "hello :)"; npcs[0].sayT = 6; npcs[3].say = "ship it"; npcs[3].sayT = 6; // a lived-in still frame
    const resize = () => {
      const r = canvas.parentElement!.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (!play.current) snap = true; kickFn();
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!); resize();

    const P = (x: number, y: number, z = 0): [number, number] =>
      [(x - y) * TW / 2 * zoom + w / 2 - cx * zoom, (x + y) * TH / 2 * zoom - z * zoom + h / 2 - cy * zoom];
    const poly = (pts: [number, number][], f: string, shade?: string) => {
      ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath();
      ctx.fillStyle = f; ctx.fill(); if (shade) { ctx.fillStyle = shade; ctx.fill(); } ctx.stroke();
    };
    const blocked = (x: number, y: number) => {
      if (x < 0.35 || y < 0.35 || x > W - 0.35 || y > H - 0.35) return true;
      if (Math.hypot(x - FX, y - FY) < FR + 0.3) return true;
      return verticals.some((v) => x > v.x - 0.35 && x < v.x + 2.35 && y > v.y - 0.35 && y < v.y + 2.35);
    };

    let night = false;
    const glyph = (id: string, x: number, y: number, k: number) => {
      const fg = night ? "#f4f6f8" : INK;
      ctx.lineWidth = 2 * k; ctx.lineCap = "round"; ctx.strokeStyle = INK; ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      if (id === "dev") {
        ctx.font = `700 ${15 * k}px "JetBrains Mono",monospace`; ctx.fillText("</>", x, y);
        if (((t * 2) | 0) % 2) ctx.fillRect(x + 17 * k, y + 2 * k, 6 * k, 2 * k);
      } else if (id === "aiml") {
        const n = [[-13, 6], [0, -9], [13, 6]];
        ctx.strokeStyle = fg; ctx.beginPath(); n.forEach(([a, b], i) => (i ? ctx.lineTo(x + a * k, y + b * k) : ctx.moveTo(x + a * k, y + b * k))); ctx.closePath(); ctx.stroke();
        n.forEach(([a, b], i) => { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(x + a * k, y + b * k, (4 + Math.sin(t * 3 + i * 2) * 1.5) * k, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); });
      } else if (id === "research") {
        ctx.beginPath(); ctx.moveTo(x - 3 * k, y - 11 * k); ctx.lineTo(x - 3 * k, y - 2 * k); ctx.lineTo(x - 10 * k, y + 8 * k); ctx.lineTo(x + 10 * k, y + 8 * k); ctx.lineTo(x + 3 * k, y - 2 * k); ctx.lineTo(x + 3 * k, y - 11 * k);
        ctx.fillStyle = "#fff"; ctx.fill(); ctx.stroke();
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (i - 1) * 4 * k, y + 6 * k - ((t * 12 + i * 8) % 20) * k, 1.8 * k, 0, 7); ctx.fillStyle = cols[i]; ctx.fill(); }
      } else if (id === "oss") {
        ctx.strokeStyle = fg; ctx.beginPath(); ctx.moveTo(x - 8 * k, y + 9 * k); ctx.lineTo(x - 8 * k, y - 9 * k); ctx.moveTo(x - 8 * k, y + 2 * k); ctx.lineTo(x + 6 * k, y - 6 * k); ctx.stroke();
        [[-8, 9, 1], [-8, -9, 0], [6, -6, 2]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(x + a * k, y + b * k, 3.2 * k, 0, 7); ctx.fillStyle = cols[c]; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); });
        ctx.beginPath(); ctx.arc(x - 8 * k, y + 9 * k - ((t * 0.6) % 1) * 18 * k, 2 * k, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
      } else if (id === "cp") {
        ctx.beginPath(); ctx.moveTo(x - 8 * k, y - 9 * k); ctx.lineTo(x + 8 * k, y - 9 * k); ctx.lineTo(x + 4 * k, y + 2 * k); ctx.lineTo(x - 4 * k, y + 2 * k); ctx.closePath();
        ctx.fillStyle = "#fbbc04"; ctx.fill(); ctx.stroke(); ctx.fillRect(x - 1.5 * k, y + 2 * k, 3 * k, 5 * k); ctx.fillRect(x - 6 * k, y + 7 * k, 12 * k, 3 * k);
        if (Math.sin(t * 6) > 0) { ctx.strokeStyle = fg; ctx.beginPath(); ctx.moveTo(x + 13 * k, y - 14 * k); ctx.lineTo(x + 13 * k, y - 6 * k); ctx.moveTo(x + 9 * k, y - 10 * k); ctx.lineTo(x + 17 * k, y - 10 * k); ctx.stroke(); }
      } else if (id === "cyber") {
        ctx.beginPath(); ctx.moveTo(x, y - 11 * k); ctx.lineTo(x + 9 * k, y - 7 * k); ctx.lineTo(x + 7 * k, y + 5 * k); ctx.lineTo(x, y + 11 * k); ctx.lineTo(x - 7 * k, y + 5 * k); ctx.lineTo(x - 9 * k, y - 7 * k); ctx.closePath();
        ctx.fillStyle = "#34a853"; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(x - 3 * k, y - 2 * k, 6 * k, 5 * k);
        ctx.strokeStyle = COL.red; ctx.beginPath(); ctx.arc(x, y, 16 * k, t * 3, t * 3 + 1.1); ctx.stroke();
      } else {
        const ox = Math.sin(t) * 5 * k; ctx.fillStyle = "#fff";
        [[-7, 0, 6], [1, -4, 7.5], [9, 0, 5.5]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + ox + a * k, y + b * k, r * k, 0, 7); ctx.fill(); ctx.stroke(); });
        ctx.fillRect(x + ox - 8 * k, y - 3 * k, 16 * k, 6 * k);
        ctx.strokeStyle = COL.blue; for (let i = 0; i < 3; i++) { const yy = y + 8 * k + ((t * 24 + i * 5) % 12) * k; ctx.beginPath(); ctx.moveTo(x + ox + (i - 1) * 6 * k, yy); ctx.lineTo(x + ox + (i - 1) * 6 * k, yy + 3 * k); ctx.stroke(); }
      }
    };

    const droid = (x: number, y: number, k: number, c: string, tt: number, mv: boolean, f: number) => {
      const sw = mv ? Math.sin(tt * 12) : 0, bob = mv ? Math.abs(Math.sin(tt * 12)) * 2 : 0;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y, 9 * k, 4 * k, 0, 0, 7); ctx.fill();
      ctx.lineWidth = 1.8 * k; ctx.strokeStyle = INK; ctx.fillStyle = c;
      const rr = (a: number, b: number, ww: number, hh: number, r: number) => { ctx.beginPath(); ctx.roundRect(x + a * k, y + (b - bob) * k, ww * k, hh * k, r * k); ctx.fill(); ctx.stroke(); };
      rr(-6, -9 + sw * 1.5, 4.5, 9, 2.2); rr(1.5, -9 - sw * 1.5, 4.5, 9, 2.2);
      rr(-12.5, -22 - sw * 1.5, 3.8, 11, 2); rr(8.7, -22 + sw * 1.5, 3.8, 11, 2); rr(-8, -23, 16, 15, 3);
      const hy = y + (-25 - bob) * k;
      ctx.beginPath(); ctx.moveTo(x - 4 * k, hy - 6 * k); ctx.lineTo(x - 7 * k, hy - 11 * k); ctx.moveTo(x + 4 * k, hy - 6 * k); ctx.lineTo(x + 7 * k, hy - 11 * k); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, hy, 8 * k, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(x + s * 3.4 * k + f * 1.2 * k, hy - 3.5 * k, 1.5 * k, 0, 7); ctx.fill(); });
    };

    const drawB = (v: V, i: number, isNear: boolean) => {
      const c = COL[v.accent], bx = v.x, by = v.y, bh = v.h;
      poly([P(bx, by + 2), P(bx + 2, by + 2), P(bx + 2, by + 2, bh), P(bx, by + 2, bh)], c, "rgba(0,0,0,.16)");
      poly([P(bx + 2, by), P(bx + 2, by + 2), P(bx + 2, by + 2, bh), P(bx + 2, by, bh)], c, "rgba(0,0,0,.34)");
      poly([P(bx, by, bh), P(bx + 2, by, bh), P(bx + 2, by + 2, bh), P(bx, by + 2, bh)], c, "rgba(255,255,255,.2)");
      for (let k = 0; k < 2; k++) {
        const wc = Math.sin(t * 0.8 + i * 2.1 + k * 1.9) > -0.3 || night ? "#fff3b0" : "rgba(255,255,255,.4)", u = bx + 0.25 + k * 1.1, q = by + 0.25 + k * 1.1;
        poly([P(u, by + 2, bh - 30), P(u + 0.5, by + 2, bh - 30), P(u + 0.5, by + 2, bh - 14), P(u, by + 2, bh - 14)], wc);
        poly([P(bx + 2, q, bh - 30), P(bx + 2, q + 0.5, bh - 30), P(bx + 2, q + 0.5, bh - 14), P(bx + 2, q, bh - 14)], wc);
      }
      poly([P(bx + 0.7, by + 2), P(bx + 1.3, by + 2), P(bx + 1.3, by + 2, 24), P(bx + 0.7, by + 2, 24)], INK);
      const [tx, ty] = P(bx + 1, by + 1, bh);
      ctx.font = `700 ${11 * zoom}px "Space Grotesk",system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tw = ctx.measureText(v.short).width + 14 * zoom, py = ty - 26 * zoom;
      ctx.lineWidth = 2 * zoom; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(tx - tw / 2, py, tw, 16 * zoom, 8 * zoom);
      ctx.fillStyle = isNear ? "#fbbc04" : "#fff"; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillText(v.short, tx, py + 8.5 * zoom);
      glyph(v.id, tx, ty - 56 * zoom, zoom);
    };

    const frame = (ts: number) => {
      raf = 0; if (!vis) return;
      const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      const playingNow = play.current, live = playingNow; // nothing moves until the visitor clicks Explore
      night = document.documentElement.dataset.theme === "dark";
      if (live) t += dt;

      // hero
      const k = keys.current;
      let ix = (k.has("right") ? 1 : 0) - (k.has("left") ? 1 : 0), iy = (k.has("down") ? 1 : 0) - (k.has("up") ? 1 : 0);
      hero.mv = false;
      if (playingNow && (ix || iy)) {
        const wx = ix + iy, wy = iy - ix, L = Math.hypot(wx, wy), sp = 3.4 * dt / L;
        if (!blocked(hero.x + wx * sp, hero.y)) hero.x += wx * sp;
        if (!blocked(hero.x, hero.y + wy * sp)) hero.y += wy * sp;
        hero.mv = true; if (ix) hero.f = ix;
      }
      // npcs
      if (live) for (const n of npcs) {
        n.sayT -= dt; if (n.sayT <= 0) n.say = "";
        if (n.wait > 0) { n.wait -= dt; n.mv = false; continue; }
        const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
        if (d < 0.06) {
          const c: [number, number][] = [];
          NX.forEach((x) => NY.forEach((y) => { if ((x === n.tx) !== (y === n.ty)) c.push([x, y]); }));
          [n.tx, n.ty] = rnd(c); n.wait = 0.8 + Math.random() * 3; n.mv = false;
          if (Math.random() < 0.5) { n.say = rnd(SAY); n.sayT = 2.4; }
        } else { n.x += (dx / d) * 1.1 * dt; n.y += (dy / d) * 1.1 * dt; n.mv = true; n.f = dx - dy > 0 ? 1 : -1; }
      }
      // proximity
      if (playingNow) {
        let best = "", bd = 9;
        for (const v of verticals) {
          const dd = Math.hypot(Math.max(v.x - hero.x, 0, hero.x - v.x - 2), Math.max(v.y - hero.y, 0, hero.y - v.y - 2));
          if (dd < bd) { bd = dd; best = v.id; }
        }
        const keep = nearId && verticals.find((v) => v.id === nearId)!;
        const kd = keep ? Math.hypot(Math.max(keep.x - hero.x, 0, hero.x - keep.x - 2), Math.max(keep.y - hero.y, 0, hero.y - keep.y - 2)) : 9;
        const nid = kd < 1.3 ? nearId : bd < 0.85 ? best : "";
        if (nid !== nearId) { nearId = nid; setNear(verticals.find((v) => v.id === nid) || null); }
      } else if (nearId) nearId = "";

      // camera
      const tz = playingNow ? Math.max(0.72, Math.min(1.35, w / 560)) : Math.min(w / 820, h / 480);
      const tcx = playingNow ? (hero.x - hero.y) * TW / 2 : 32, tcy = playingNow ? (hero.x + hero.y) * TH / 2 - 20 : 195, a = 1 - Math.exp(-dt * 4);
      if (snap) { zoom = tz; cx = tcx; cy = tcy; snap = false; } else { zoom += (tz - zoom) * a; cx += (tcx - cx) * a; cy += (tcy - cy) * a; }
      const settled = !playingNow && Math.abs(zoom - tz) < 0.003 && Math.abs(cx - tcx) < 0.5 && Math.abs(cy - tcy) < 0.5;

      // draw
      ctx.clearRect(0, 0, w, h); ctx.lineJoin = "round"; ctx.lineWidth = 2.2 * zoom; ctx.strokeStyle = INK;
      ctx.fillStyle = night ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.85)";
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(((t * 9 + i * w * 0.4) % (w + 160)) - 80, h * (0.1 + i * 0.07), 38, 11, 0, 0, 7); ctx.fill(); }
      const g1 = night ? "#244a36" : "#b9e39f", g2 = night ? "#1f4030" : "#a9d88e", pth = night ? "#4b4a45" : "#ecdfc3";
      ctx.lineWidth = 2.6 * zoom;
      poly([P(0, H), P(W, H), P(W, H, -16), P(0, H, -16)], "#8a5a3c", "rgba(0,0,0,.1)");
      poly([P(W, 0), P(W, H), P(W, H, -16), P(W, 0, -16)], "#8a5a3c", "rgba(0,0,0,.3)");
      ctx.lineWidth = 0.6;
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) poly([P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)], isPath(c, r) ? pth : (c + r) % 2 ? g1 : g2);
      ctx.lineWidth = 2.6 * zoom; ctx.beginPath(); [P(0, 0), P(W, 0), P(W, H), P(0, H)].forEach(([a2, b2], i) => (i ? ctx.lineTo(a2, b2) : ctx.moveTo(a2, b2))); ctx.closePath(); ctx.stroke();
      // fountain
      ctx.lineWidth = 2.2 * zoom;
      poly(Array.from({ length: 28 }, (_, i) => P(FX + Math.cos(i / 28 * 6.283) * FR, FY + Math.sin(i / 28 * 6.283) * FR)), "#8ecbff");
      ctx.fillStyle = "#e8f6ff";
      for (let i = 0; i < 7; i++) { const ph = (t * 1.1 + i / 7) % 1, [sx, sy] = P(FX + Math.cos(i) * 0.25 * ph, FY + Math.sin(i) * 0.25 * ph, 10 + Math.sin(ph * 3.14) * 22); ctx.beginPath(); ctx.arc(sx, sy, 2 * zoom, 0, 7); ctx.fill(); }

      const L: { d: number; f: () => void }[] = [];
      verticals.forEach((v, i) => L.push({ d: v.x + v.y + 2, f: () => drawB(v, i, nearId === v.id) }));
      TREES.forEach(([x, y]) => L.push({ d: x + y, f: () => {
        const [sx, sy] = P(x, y), sw = Math.sin(t * 1.2 + x) * 2 * zoom; ctx.lineWidth = 2 * zoom;
        ctx.fillStyle = "#8a5a3c"; ctx.fillRect(sx - 2.5 * zoom, sy - 14 * zoom, 5 * zoom, 14 * zoom);
        ctx.beginPath(); ctx.arc(sx + sw, sy - 25 * zoom, 12 * zoom, 0, 7); ctx.fillStyle = night ? "#2e7d4f" : "#34a853"; ctx.fill(); ctx.stroke();
      } }));
      npcs.forEach((n) => L.push({ d: n.x + n.y, f: () => { const [sx, sy] = P(n.x, n.y); droid(sx, sy, zoom * 0.85, n.c, t + n.x, n.mv, n.f); } }));
      L.push({ d: hero.x + hero.y, f: () => {
        const [sx, sy] = P(hero.x, hero.y); droid(sx, sy, zoom * 1.2, "#3DDC84", t, hero.mv, hero.f);
        if (playingNow && t < 7) { const by = sy - 52 * zoom + Math.sin(t * 5) * 3; ctx.fillStyle = "#fbbc04"; ctx.beginPath(); ctx.moveTo(sx - 6 * zoom, by - 8 * zoom); ctx.lineTo(sx + 6 * zoom, by - 8 * zoom); ctx.lineTo(sx, by); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      } });
      L.sort((p, q) => p.d - q.d).forEach((o) => o.f());

      // speech bubbles + delivery drone
      for (const n of npcs) if (n.say) {
        const [sx, sy] = P(n.x, n.y); ctx.font = `600 ${10 * zoom}px "Space Grotesk",system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const tw = ctx.measureText(n.say).width + 10 * zoom, by = sy - 48 * zoom; ctx.lineWidth = 1.6 * zoom;
        ctx.beginPath(); ctx.roundRect(sx - tw / 2, by, tw, 15 * zoom, 6 * zoom); ctx.fillStyle = "#fff"; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillText(n.say, sx, by + 8 * zoom);
      }
      const dxw = 7 + Math.cos(t * 0.45) * 5.5, dyw = 6 + Math.sin(t * 0.45) * 4, [gx, gy] = P(dxw, dyw), [dx2, dy2] = P(dxw, dyw, 95 + Math.sin(t * 3) * 3);
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(gx, gy, 9 * zoom, 4 * zoom, 0, 0, 7); ctx.fill();
      ctx.lineWidth = 2 * zoom; ctx.strokeStyle = INK; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(dx2, dy2, 9 * zoom, 4.5 * zoom, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dx2 - 14 * zoom, dy2 - 6 * zoom); ctx.lineTo(dx2 + 14 * zoom, dy2 - 6 * zoom); ctx.stroke();
      ctx.fillStyle = COL.red; ctx.fillRect(dx2 - 4 * zoom, dy2 + 4 * zoom, 8 * zoom, 7 * zoom); ctx.strokeRect(dx2 - 4 * zoom, dy2 + 4 * zoom, 8 * zoom, 7 * zoom);
      raf = settled ? 0 : requestAnimationFrame(frame); // settled = one still frame drawn, loop stops
    };
    const start = () => { if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting && !document.hidden; start(); });
    io.observe(canvas);
    const onVis = () => { vis = !document.hidden; start(); };
    document.addEventListener("visibilitychange", onVis);
    kickFn = start; kick.current = start;
    const mo = new MutationObserver(() => start()); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    start();
    return () => { cancelAnimationFrame(raf); vis = false; ro.disconnect(); io.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  const press = (k: string, on: boolean) => () => { if (on) keys.current.add(k); else keys.current.delete(k); };
  const pad = (k: string, label: string, cls: string) => (
    <button type="button" aria-label={`Move ${k}`} onPointerDown={press(k, true)} onPointerUp={press(k, false)} onPointerLeave={press(k, false)} onPointerCancel={press(k, false)}
      className={`${cls} grid h-11 w-11 touch-none select-none place-items-center rounded-lg border-[3px] border-line bg-bg font-bold`}>{label}</button>
  );
  const evs = near ? events.filter((e) => e.tags.includes(near.tag)).sort((a, b) => (a.status === b.status ? 0 : a.status === "upcoming" ? -1 : 1)).slice(0, 2) : [];

  return (
    <div id="campus" className="scroll-mt-24">
      <div className="nb relative aspect-square overflow-hidden sm:aspect-[5/4]" style={{ background: "var(--sky)" }}>
        <canvas ref={cv} className="absolute inset-0 h-full w-full" role="img" aria-label="Interactive mini map of the GDG verticals. Use the arrow keys or WASD to explore, or skip it with the list below." />
        {!playing && (
          <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 px-3 text-center">
            <button type="button" className="btn bg-gyellow" onClick={() => setPlaying(true)}>Explore on your own?</button>
            <p className="rounded border-2 border-line bg-bg px-2 py-1 font-mono text-xs">A tiny tour of our 7 verticals</p>
          </div>
        )}
        {playing && (
          <>
            <p className="absolute left-3 top-3 rounded border-2 border-line bg-bg px-2 py-1 font-mono text-xs">WASD / arrows to move</p>
            <button type="button" className="chip absolute right-3 top-3 min-h-9 px-3 text-sm" onClick={() => setPlaying(false)}>Exit ✕</button>
            <div className="absolute bottom-3 left-3 hidden grid-cols-3 gap-1 [@media(pointer:coarse)]:grid">
              {pad("up", "↑", "col-start-2")}{pad("left", "←", "col-start-1 row-start-2")}{pad("down", "↓", "col-start-2 row-start-2")}{pad("right", "→", "col-start-3 row-start-2")}
            </div>
          </>
        )}
        {near && (
          <aside aria-live="polite" className="nb absolute bottom-3 left-3 right-3 max-h-[62%] overflow-auto bg-bg p-3 text-sm sm:left-auto sm:w-72 [@media(pointer:coarse)]:left-auto [@media(pointer:coarse)]:w-56">
            <h3 className={`inline-block border-[3px] border-line px-2 text-base font-bold text-on-accent ${fill[near.accent]}`}>{near.name}</h3>
            <p className="mt-2">{near.blurb}</p>
            <p className="mt-2 font-bold">Events</p>
            {evs.length ? <ul className="list-disc pl-5">{evs.map((e) => <li key={e.slug}>{e.title} <span className="text-muted">({formatDate(e.date)})</span></li>)}</ul> : <p className="text-muted">New events coming soon.</p>}
            <p className="mt-2 font-bold">Leads</p>
            <p>{near.leads.join(" · ")}</p>
            <Link href={`/events?tag=${encodeURIComponent(near.tag)}`} className="btn mt-3 min-h-10 bg-gblue px-3">See {near.short} events →</Link>
          </aside>
        )}
      </div>
    </div>
  );
}
