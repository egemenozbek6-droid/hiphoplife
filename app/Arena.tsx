"use client";
import { useState } from "react";
import { uygula } from "@/lib/engine";
import { useOyun } from "@/lib/store";

const HAMLE = ["Flow", "Punchline", "Sahne"];

export default function Arena({ isim, guc, kapat }: { isim: string; guc: number; kapat: () => void }) {
  const k = useOyun((s) => s.karakter);
  const [tur, setTur] = useState<{ ben: number; o: number; h: number }[]>([]);
  if (!k) return null;
  const p = (k.parcalar ?? []).slice(-3);
  const stat = [p.length ? p.reduce((t, x) => t + x.skor, 0) / p.length : 30, k.metrikler.respect, k.metrikler.network].map((x) => Math.round(Math.max(10, x)));
  const benim = tur.filter((t) => t.ben > t.o).length, onun = tur.length - benim;
  const bitti = benim === 2 || onun === 2;
  const oyna = (h: number) => {
    const ben = Math.round(stat[h] * 0.7 + Math.random() * 45) - (tur.at(-1)?.h === h ? 15 : 0);
    const o = Math.round(guc * 0.7 + Math.random() * 45);
    const yeni = [...tur, { ben, o, h }];
    setTur(yeni);
    const g = yeni.filter((t) => t.ben > t.o).length, m = yeni.length - g;
    if (g < 2 && m < 2) return;
    const s = useOyun.getState().karakter!;
    useOyun.setState({ sonSonuc: g === 2 ? `${isim} kapışmasını aldın!` : `${isim} bu sefer üstün geldi.`,
      karakter: { ...s, bayraklar: g === 2 ? [...s.bayraklar, `feat:${isim}`] : s.bayraklar,
        metrikler: uygula(s.metrikler, { respect: g === 2 ? 4 : -4, dinleyici: Math.round(s.metrikler.dinleyici * (g === 2 ? 0.03 : -0.02)) }) } });
  };
  const basla = (h: number) => {
    if (!tur.length) useOyun.setState({ karakter: { ...k, enerji: k.enerji - 1, yapilan: [...(k.yapilan ?? []), `vs:${isim}`] } });
    oyna(h);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/90 p-4" role="dialog" aria-label={`${isim} kapışması`}>
      <div className="kart w-full max-w-md space-y-3 text-center">
        <div className="flex items-center justify-between text-xl font-black">
          <span className="flex-1 text-neon">{k.ad}<br />{benim}</span><span className="spray text-4xl">VS</span><span className="flex-1" style={{ color: "var(--pembe)" }}>{isim}<br />{onun}</span>
        </div>
        {tur.map((t, i) => <div key={i}><p className="text-sm">{i + 1}. raunt, {HAMLE[t.h]}: {t.ben} - {t.o}. {t.ben > t.o ? "Kalabalık senin!" : "Kalabalık karşı tarafta."}</p><progress className="h-3 w-full" max={Math.max(1, t.ben + t.o)} value={Math.max(0, t.ben)} /></div>)}
        {bitti ? <p className="spray text-2xl">{benim === 2 ? "Sahne senin!" : "Kaybettin"}</p>
          : HAMLE.map((h, i) => <button key={h} className="btn w-full !text-center" onClick={() => basla(i)}>{h} ({stat[i]}){tur.at(-1)?.h === i ? " · tekrar, -15" : ""}</button>)}
        {(bitti || !tur.length) && <button className="underline" onClick={kapat}>Kapat</button>}
      </div>
    </div>
  );
}
