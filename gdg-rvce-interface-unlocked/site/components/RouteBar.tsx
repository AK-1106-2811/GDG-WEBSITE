"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// A quick Google-colour sweep across the top whenever you change page.
export default function RouteBar() {
  const path = usePathname(), first = useRef(true), [k, setK] = useState(0);
  useEffect(() => { if (first.current) { first.current = false; return; } setK((x) => x + 1); }, [path]);
  return k ? <div key={k} aria-hidden="true" className="route-bar" /> : null;
}
