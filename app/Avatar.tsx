const DOSYA: Record<string, string> = { Defne: "defne", Mira: "mira", Lara: "lara" };

/** kim verilirse aşk karakteri, verilmezse ana karakterin seviyesi çizilir */
export default function Avatar({ seviye = 1, kim }: { seviye?: number; kim?: string }) {
  const ad = kim ? DOSYA[kim] ?? "defne" : `seviye-${seviye}`;
  return <img src={`/assets/${ad}.webp`} alt={kim ?? "Karakterin"} className="h-full w-full object-contain object-bottom drop-shadow-[0_4px_6px_rgba(0,0,0,.6)]" />;
}
