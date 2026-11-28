"use client";
import { useEffect, useState } from "react";

const UNITS = [["days", 86400000, 1e9], ["hrs", 3600000, 24], ["min", 60000, 60], ["sec", 1000, 60]] as const;

export default function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = now === null ? 0 : Math.max(0, new Date(to).getTime() - now);
  return (
    <div role="timer" aria-label="Time until the event starts" className="flex flex-wrap gap-2 font-mono">
      {UNITS.map(([label, size, mod]) => (
        <div key={label} className="min-w-[4.4rem] border-[3px] border-line bg-bg p-2 text-center text-ink">
          <div className="text-2xl font-bold" suppressHydrationWarning>
            {now === null ? "--" : String(Math.floor(ms / size) % mod).padStart(2, "0")}
          </div>
          <div className="text-xs">{label}</div>
        </div>
      ))}
    </div>
  );
}
