"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [["/", "Home"], ["/events", "Events"], ["/team", "Team"]] as const;

export default function SiteNav() {
  const path = usePathname();
  const [theme, setTheme] = useState("light");
  useEffect(() => setTheme(document.documentElement.dataset.theme || "light"), []);
  const flip = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  };
  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-line bg-bg">
      <nav aria-label="Main" className="mx-auto flex max-w-[88rem] items-center justify-between gap-3 px-3 py-2.5 sm:px-6 lg:px-10">
        <Link href="/" aria-label="GDG on Campus RVCE, home" className="flex items-center gap-3">
          <span className="grid h-11 w-[4.8rem] shrink-0 place-items-center rounded-xl border-[3px] border-line bg-[#f0f0f0] p-1 shadow-[3px_3px_0_var(--line)] sm:h-14 sm:w-[6.4rem]">
            {/* Official logo, plain crop of the supplied file */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/gdg-mark.png" alt="GDG logo" className="h-full w-full object-contain" />
          </span>
          <span className="hidden leading-tight md:block">
            <span className="flex items-center gap-2 font-bold">GDG on Campus <span className="rounded border-2 border-line bg-gyellow px-1.5 font-mono text-[10px] text-on-accent">RVCE</span></span>
            <span className="text-sm text-muted">RV College of Engineering</span>
          </span>
        </Link>
        <ul className="flex items-center gap-1 sm:gap-2">
          {links.map(([href, label]) => {
            const active = href === "/" ? path === "/" : href.startsWith("/#") ? false : path.startsWith(href);
            return (
              <li key={href} className={href.startsWith("/#") ? "hidden md:block" : ""}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-lg border-[3px] px-2 font-bold sm:px-4 ${active ? "border-line bg-gyellow text-on-accent shadow-[3px_3px_0_var(--line)]" : "border-transparent hover:border-line"}`}>
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button onClick={flip} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="grid min-h-11 min-w-11 place-items-center rounded-lg border-[3px] border-line text-lg shadow-[3px_3px_0_var(--line)]">
              <span aria-hidden>{theme === "dark" ? "☀" : "☾"}</span>
            </button>
          </li>
          <li className="hidden lg:block">
            <Link href="/lost" className="btn min-h-11 bg-gblue px-4">Join the community →</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
