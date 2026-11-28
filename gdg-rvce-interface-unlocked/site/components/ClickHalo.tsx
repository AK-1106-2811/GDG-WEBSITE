"use client";
import { useEffect } from "react";

const COLORS = ["--g-blue", "--g-red", "--g-yellow", "--g-green"];

export default function ClickHalo() {
  useEffect(() => {
    let i = 0;
    const onClick = (e: MouseEvent) => {
      let x = e.clientX, y = e.clientY;
      if (!x && !y) { // keyboard activation: halo from the centre of the element
        const r = (e.target as HTMLElement).getBoundingClientRect();
        x = r.left + r.width / 2; y = r.top + r.height / 2;
      }
      const d = document.createElement("span");
      d.className = "halo";
      d.setAttribute("aria-hidden", "true");
      d.style.left = x + "px"; d.style.top = y + "px";
      d.style.setProperty("--hc", `var(${COLORS[i++ % 4]})`);
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 900);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
