import type { Gorunum } from "@/lib/types";
export default function Avatar({ g }: { g: Gorunum }) {
  const s = { stroke: "#0c0812", strokeWidth: 4 };
  return (
    <svg viewBox="0 0 160 170" className="h-full w-full" role="img" aria-label="Karakterin">
      <path d="M18 170c4-48 30-56 62-56s58 8 62 56Z" fill={g.ust} {...s} />
      {g.ust === "#9b30ff" && <path d="M80 122v48M50 120l30 22 30-22" fill="none" {...s} />}
      <rect x="66" y="92" width="28" height="28" fill={g.ten} {...s} />
      <ellipse cx="80" cy="72" rx="33" ry="38" fill={g.ten} {...s} />
      {g.bas === "sac" && <path d="M46 72C36 18 124 14 114 72 106 46 70 58 46 72Z" fill="#1b1210" {...s} />}
      {(g.bas === "bere" || g.bas === "kapson") && <path d="M46 58C44 14 116 14 114 58Z" fill={g.basRenk ?? "var(--neon)"} {...s} />}
      {g.bas === "sapka" && <path d="M47 56c0-38 66-38 66 0h25v9H47Z" fill={g.basRenk ?? "var(--neon)"} {...s} />}
      {g.gozluk ? <path d="M52 66h24v13H56Zm32 0h24l-4 13H84ZM76 69h8" fill="#0c0812" {...s} />
        : <><circle cx="67" cy="72" r="4" /><circle cx="93" cy="72" r="4" /></>}
      <path d="M68 93q12 7 24-1" fill="none" {...s} />
      {g.zincir && <path d="M62 116q18 48 36 0" fill="none" stroke="#ffd23f" strokeWidth="6" strokeDasharray="7 3" />}
    </svg>
  );
}
