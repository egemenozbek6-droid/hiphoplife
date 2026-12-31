export const ARABALAR: [string, string, number, string][] = [
  ["al:araba", "Lüks sedan", 1500000, "#d9d9e3"], ["al:coupe", "Kırmızı coupe", 3500000, "#e63946"],
  ["al:spor", "Sarı spor araba", 6000000, "#ffd23f"], ["al:jip", "Siyah jip", 9000000, "#3a3a46"], ["al:hiper", "Mor hiper araba", 25000000, "#9b30ff"],
];
export function Araba({ renk }: { renk: string }) {
  return (
    <svg viewBox="0 0 100 40" className="w-full" aria-hidden="true">
      <path d="M3 30v-9l18-4 15-11h28l16 12 17 4v8Z" fill={renk} stroke="#0c0812" strokeWidth="2" />
      <path d="M28 17l10-8h11v8Zm25 0V9h10l11 8Z" fill="#7fd8ff" />
      <circle cx="24" cy="31" r="7" fill="#0c0812" /><circle cx="76" cy="31" r="7" fill="#0c0812" />
      <circle cx="24" cy="31" r="3" fill="#bbb" /><circle cx="76" cy="31" r="3" fill="#bbb" />
    </svg>
  );
}
