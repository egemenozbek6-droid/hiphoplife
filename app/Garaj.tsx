export const ARABALAR: [string, string, number, string][] = [
  ["al:araba", "Lüks sedan", 1500000, "#d9d9e3"], ["al:coupe", "Kırmızı coupe", 3500000, "#e63946"],
  ["al:spor", "Sarı spor araba", 6000000, "#ffd23f"], ["al:jip", "Siyah jip", 9000000, "#3a3a46"], ["al:hiper", "Mor hiper araba", 25000000, "#9b30ff"],
];
export function Araba({ renk }: { renk: string }) {
  const [bayrak] = ARABALAR.find((a) => a[3] === renk) ?? ARABALAR[0];
  return <img src={`/assets/${bayrak.slice(3)}.webp`} alt="" className="w-full" />;
}
