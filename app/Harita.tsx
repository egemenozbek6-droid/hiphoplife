"use client";
const YERLER = [
  ["Konser", "Sahne ve turne", 38, 32], ["Stüdyo", "Kayıt ve ekipman", 8, 10], ["Sokak", "Konser ve battle", 56, 22],
  ["Arena", "Kapışma ve listeler", 16, 43], ["Buluşma", "Özel hayat", 60, 55], ["Çarşı", "Ev, kıyafet, araba", 22, 76], ["Ekip", "Crew ve label", 62, 8], ["Ödüller", "Yıllık tören", 64, 82],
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
