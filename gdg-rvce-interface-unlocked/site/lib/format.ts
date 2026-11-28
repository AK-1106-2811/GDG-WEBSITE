export type Accent = "blue" | "red" | "yellow" | "green";
export const fill: Record<Accent, string> = { blue: "bg-gblue", red: "bg-gred", yellow: "bg-gyellow", green: "bg-ggreen" };
export const accents: Accent[] = ["blue", "red", "yellow", "green"];
export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
