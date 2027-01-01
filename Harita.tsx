"use client";
const YERLER = [
  ["Konser", "Sahne ve turne", 32, 19], ["Stüdyo", "Kayıt ve ekipman", 5, 5], ["Sokak", "Battle ve çevre", 62, 34],
  ["Arena", "Kapışma ve listeler", 6, 40], ["Buluşma", "Özel hayat", 56, 53], ["Çarşı", "Ev, kıyafet, araba", 8, 68], ["Ekip", "Crew ve label", 60, 5], ["Ödüller", "Yıllık tören", 58, 80],
] as const;
export default function Harita({ sehir, git }: { sehir: string; git: (y: string) => void }) {
  return (
    <section className="harita" aria-label={`${sehir} haritası`}>
      <svg viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-5 95C30 80 55 108 105 82V100C60 122 30 96-5 112Z" fill="#12384a" />
        <path d="M20 0L34 130M0 38L100 30M0 68L100 62M74 0L62 130" stroke="#4a4d55" strokeWidth="2.5" fill="none" />
      </svg>
      {YERLER.map(([ad, alt, x, y]) => (
        <button key={ad} className="pin" style={{ left: `${x}%`, top: `${y}%` }} onClick={() => git(ad)}><b>{ad}</b><small>{alt}</small></button>
      ))}
    </section>
  );
}
