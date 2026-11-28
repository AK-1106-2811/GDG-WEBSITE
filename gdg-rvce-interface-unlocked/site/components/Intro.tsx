"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Opening: the < and > halves of the supplied logo fly in from the screen edges and join.
 * Clicking the title dives the camera into the gap, then the site settles in (Netflix-style).
 * The halves are plain crops of the supplied artwork; they only move and scale uniformly.
 */

// Simplified, original app-style tiles in Google colours. Decorative only.
const T = (x: React.ReactNode) => <svg viewBox="0 0 48 48" width="100%" height="100%"><rect x="2" y="2" width="44" height="44" rx="12" fill="#fff" stroke="#222" strokeWidth="3" />{x}</svg>;
const ICONS: Record<string, React.ReactNode> = {
  mail: T(<><path d="M12 16h24v16H12z" fill="#fff" stroke="#ea4335" strokeWidth="3" strokeLinejoin="round" /><path d="M12 17l12 9 12-9" fill="none" stroke="#ea4335" strokeWidth="3" strokeLinejoin="round" /></>),
  maps: T(<><path d="M24 10a8.5 8.5 0 0 0-8.5 8.5c0 6.5 8.5 16 8.5 16s8.5-9.500 8.500-16A8.500 8.500 0 0 0 24 10z" fill="#34a853" /><circle cx="24" cy="18.500" r="3.400" fill="#fff" /></>),
  drive: T(<><path d="M18 11h12l9 16H27z" fill="#fbbc04" /><path d="M18 11L9 27l6 10 9-16z" fill="#34a853" /><path d="M15 37h24l-6-10H9z" fill="#4285f4" /></>),
  cal: T(<><rect x="11" y="12" width="26" height="26" rx="4" fill="#fff" stroke="#4285f4" strokeWidth="3" /><rect x="11" y="12" width="26" height="8" fill="#4285f4" /><text x="24" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#4285f4" fontFamily="sans-serif">27</text></>),
  web: T(<><path d="M24 24V11a13 13 0 0 1 11.300 19.500z" fill="#ea4335" /><path d="M24 24l11.300 6.500A13 13 0 0 1 12.700 30.500z" fill="#34a853" /><path d="M24 24l-11.300 6.500A13 13 0 0 1 24 11z" fill="#fbbc04" /><circle cx="24" cy="24" r="5" fill="#4285f4" stroke="#fff" strokeWidth="2" /></>),
  play: T(<><rect x="9" y="14" width="30" height="20" rx="6" fill="#ea4335" /><path d="M21 19v10l9-5z" fill="#fff" /></>),
  photos: T(<><circle cx="30" cy="18" r="7" fill="#ea4335" /><circle cx="30" cy="30" r="7" fill="#4285f4" opacity=".9" /><circle cx="18" cy="30" r="7" fill="#34a853" opacity=".9" /><circle cx="18" cy="18" r="7" fill="#fbbc04" opacity=".9" /></>),
  meet: T(<><rect x="9" y="16" width="20" height="16" rx="4" fill="#34a853" /><path d="M31 21l8-5v16l-8-5z" fill="#4285f4" /></>),
  docs: T(<><path d="M14 9h14l8 8v22H14z" fill="#4285f4" /><path d="M28 9v8h8z" fill="#a1c2fa" /><path d="M19 25h12M19 30h12M19 35h8" stroke="#fff" strokeWidth="2.500" /></>),
};
// key, x%, y%, delay s
const APPS: [string, number, number, number][] = [
  ["mail", 8, 17, 0], ["maps", 25, 8, 1], ["cal", 78, 10, 2], ["web", 91, 37, 0.5], ["play", 88, 67, 1.5],
  ["drive", 68, 87, 2.5], ["docs", 30, 87, 0.8], ["meet", 8, 67, 1.8], ["photos", 47, 5, 2.2],
];

export default function Intro() {
  const [phase, setPhase] = useState<"in" | "dive" | "done">("in");
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const t = setTimeout(() => btn.current?.focus(), 1700);
    return () => clearTimeout(t);
  }, []);
  if (phase === "done") return null;
  const enter = () => {
    if (phase !== "in") return;
    setPhase("dive");
    setTimeout(() => document.documentElement.classList.add("entered"), 650);
    setTimeout(() => setPhase("done"), 1500);
  };
  return (
    <div className={`intro ${phase === "dive" ? "dive" : ""}`}>
      <div aria-hidden="true" className="apps">
        {APPS.map(([k, x, y, d], i) => (
          <span key={k} className="app-f" style={{ left: `${x}%`, top: `${y}%`, "--dx": `${(x - 50) * 1.3}vw`, "--dy": `-${55 + (i % 4) * 12}vh`, "--rot": `${(i % 2 ? 1 : -1) * (25 + i * 7)}deg`, animationDelay: `${0.4 + i * 0.08}s` } as React.CSSProperties}>
            <span className="app-in" style={{ animationDelay: `-${d}s` }}>{ICONS[k]}</span>
          </span>
        ))}
      </div>
      <div className="intro-logo" role="img" aria-label="GDG logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="lo lo-l" src="/brand/gdg-left.png" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="lo lo-r" src="/brand/gdg-right.png" alt="" />
      </div>
      <button ref={btn} type="button" className="intro-title" onClick={enter}>
        GOOGLE DEVELOPER GROUPS RVCE
        <small>Click to enter</small>
      </button>
    </div>
  );
}
