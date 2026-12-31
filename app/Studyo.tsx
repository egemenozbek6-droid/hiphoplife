"use client";
import { uygula } from "@/lib/engine";
import { STUDYOLAR, studyoSeviye, useOyun } from "@/lib/store";
export default function Studyo() {
  const k = useOyun((s) => s.karakter);
  if (!k) return null;
  const sv = studyoSeviye(k.bayraklar), sonraki = STUDYOLAR[sv + 1];
  return (
    <div className="kart space-y-3">
      <svg viewBox="0 0 200 100" className="w-full" role="img" aria-label={STUDYOLAR[sv][0]}>
        <rect width="200" height="100" fill={["#3a3330", "#27303a", "#1c2b2a", "#241a2e"][sv]} />
        {sv > 0 && Array.from({ length: 14 }, (_, i) => <rect key={i} x={6 + i * 14} y="6" width="9" height={20 + (i % 2) * 10} fill="#0006" />)}
        <rect y="78" width="200" height="22" fill="#15120f" />
        <path d="M60 80V42" stroke="#aaa" strokeWidth="3" /><rect x="53" y="30" width="14" height="22" rx="7" fill="var(--neon)" />
        {sv > 1 && <><rect x="105" y="58" width="75" height="22" fill="#555" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={112 + i * 11} y="62" width="4" height="12" fill="var(--neon)" />)}</>}
        {sv > 2 && <><rect x="110" y="30" width="22" height="28" fill="#000" /><rect x="154" y="30" width="22" height="28" fill="#000" /></>}
      </svg>
      <p><b>{STUDYOLAR[sv][0]}</b>: parça skoruna +{sv * 5}</p>
      {sonraki && <button className="btn w-full" disabled={k.metrikler.para < sonraki[1]} onClick={() => useOyun.setState({ sonSonuc: `${sonraki[0]} artık senin.`,
        karakter: { ...k, bayraklar: [...k.bayraklar, `st:${sv + 1}`], metrikler: uygula(k.metrikler, { para: -sonraki[1] }) } })}>{sonraki[0]} al ({sonraki[1].toLocaleString("tr-TR")} ₺)</button>}
    </div>
  );
}
