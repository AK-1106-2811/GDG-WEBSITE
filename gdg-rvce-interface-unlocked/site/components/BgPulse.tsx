"use client";
import { useEffect } from "react";

// Click an empty bit of background and the Google-colour stripes flash briefly. Nothing else is drawn.
export default function BgPulse() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const isBg = (el: EventTarget | null) => el instanceof Element && !el.closest("a,button,input,select,textarea,label,summary,canvas,img,svg,h1,h2,h3,h4,p,li,dt,dd,b,kbd,mark,code,.nb,.arc,.chip,.btn,.intro,.balloon");
    const click = (e: MouseEvent) => {
      if (!isBg(e.target)) return;
      const b = document.querySelector(".backdrop"); if (!b) return;
      b.classList.add("pulse"); clearTimeout(timer); timer = setTimeout(() => b.classList.remove("pulse"), 650);
    };
    document.addEventListener("click", click);
    return () => { clearTimeout(timer); document.removeEventListener("click", click); };
  }, []);
  return null;
}
