import type { Gorunum } from "@/lib/types";
export default function Avatar({ g, seviye = 1 }: { g: Gorunum; seviye?: number }) {
  const s = { stroke: "#0c0812", strokeWidth: 4 };
  return (
    <svg viewBox="0 0 160 170" className="h-full w-full" role="img" aria-label="Karakterin">
      {seviye === 3 && <circle cx="80" cy="80" r="76" fill="#ffd23f" opacity=".22" />}
      <path d="M18 170c4-48 30-56 62-56s58 8 62 56Z" fill={g.ust} {...s} />
      {g.ust === "#9b30ff" && <path d="M80 122v48M50 120l30 22 30-22" fill="none" {...s} />}
      <path d="M112 126c20 10 28 26 30 44h-30Z" fill="#000" opacity=".25" />
      <path d="M58 118q22 20 44 0M66 138v18M94 138v18" fill="none" {...s} />
      <rect x="66" y="92" width="28" height="28" fill={g.ten} {...s} />
      <ellipse cx="80" cy="72" rx="33" ry="38" fill={g.ten} {...s} />
      <path d="M97 40c22 18 20 54-6 68 30-4 30-56 6-68Z" fill="#000" opacity=".16" />
      <path d="M57 60l19-3M84 57l19 3M80 72l-4 12h7" fill="none" {...s} />
      <circle cx="47" cy="76" r="7" fill={g.ten} {...s} /><circle cx="113" cy="76" r="7" fill={g.ten} {...s} />
      {seviye >= 2 && <><circle cx="47" cy="84" r="3.5" fill="#43d9ff" /><circle cx="113" cy="84" r="3.5" fill="#43d9ff" /></>}
      {g.bas === "sac" && <path d="M46 72C36 18 124 14 114 72 106 46 70 58 46 72Z" fill="#1b1210" {...s} />}
      {(g.bas === "bere" || g.bas === "kapson") && <path d="M46 58C44 14 116 14 114 58Z" fill={g.basRenk ?? "var(--neon)"} {...s} />}
      {g.bas === "sapka" && <path d="M47 56c0-38 66-38 66 0h25v9H47Z" fill={g.basRenk ?? "var(--neon)"} {...s} />}
      {g.gozluk ? <path d="M52 66h24v13H56Zm32 0h24l-4 13H84ZM76 69h8" fill="#0c0812" {...s} />
        : <><circle cx="67" cy="72" r="4" /><circle cx="93" cy="72" r="4" /></>}
      <path d="M68 93q12 7 24-1" fill="none" {...s} />
      {g.zincir && <path d="M62 116q18 48 36 0" fill="none" stroke="#ffd23f" strokeWidth="6" strokeDasharray="7 3" />}
      {seviye === 3 && <><circle cx="80" cy="146" r="11" fill="#ffd23f" {...s} /><path d="M20 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4ZM140 100l3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" fill="#fff" /></>}
    </svg>
  );
}
