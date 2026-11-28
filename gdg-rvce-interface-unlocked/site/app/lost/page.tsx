import type { Metadata } from "next";
import LostGame from "@/components/LostGame";

export const metadata: Metadata = { title: "404 · Page not found · GDG on Campus RVCE", robots: { index: false } };

// Target for every link that has no page yet (placeholder links all point here).
export default function Lost() {
  return <LostGame />;
}
