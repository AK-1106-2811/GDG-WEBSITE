// Decorative Google-colour stripes (pill shapes, echoing the logo's rounded strokes) behind every page.
const S: ["l" | "r", string, string, number, string, number][] = [
  ["l", "-6%", "8%", 420, "blue", 0], ["l", "-10%", "22%", 340, "red", 2], ["l", "-4%", "37%", 260, "yellow", 4], ["l", "-12%", "52%", 400, "green", 1],
  ["l", "-8%", "78%", 360, "blue", 3], ["r", "-8%", "14%", 380, "yellow", 3], ["r", "-4%", "29%", 300, "green", 1], ["r", "-12%", "45%", 420, "blue", 5],
  ["r", "-6%", "62%", 320, "red", 2], ["r", "-10%", "84%", 380, "green", 0],
];
export default function GoogleBackdrop() {
  return (
    <div aria-hidden="true" className="backdrop">
      {S.map(([side, off, top, w, c, d], i) => (
        <span key={i} className="gstripe" style={{ [side === "l" ? "left" : "right"]: off, top, width: `min(${w}px, 70vw)`, background: `var(--g-${c})`, animationDelay: `-${d}s` }} />
      ))}
    </div>
  );
}
