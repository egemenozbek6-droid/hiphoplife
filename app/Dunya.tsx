"use client";
import veri from "@/data/dinleyici.json";
import { uygula } from "@/lib/engine";
import { useOyun } from "@/lib/store";

const CAYLAKLAR = ["Küçük Pars", "Nil Kara", "Sisli"];

export default function Dunya() {
  const k = useOyun((s) => s.karakter);
  if (!k) return null;
  const y = k.yakinlik ?? {};
  const label = k.bayraklar.includes("label");
  const git = (isim: string) => {
    const eski = y[isim] ?? 0, yeni = Math.min(100, eski + 20);
    const feat = eski < 60 && yeni >= 60;
    useOyun.setState({ sonSonuc: feat ? `${isim} ile ortak parça çıktı!` : `${isim} ile stüdyoda vakit geçirdin.`,
      karakter: { ...k, enerji: k.enerji - 1, yakinlik: { ...y, [isim]: yeni }, metrikler: uygula(k.metrikler, { network: 3, dinleyici: feat ? Math.round(k.metrikler.dinleyici * 0.08) : 0 }) } });
  };
  const al = (bayrak: string, ucret: number) => useOyun.setState({ karakter: { ...k, bayraklar: [...k.bayraklar, bayrak], metrikler: uygula(k.metrikler, { para: -ucret }) } });
  return (
    <>
      <h2 className="spray text-2xl">Yakın çevren</h2>
      {Object.keys(veri.aylik).map((isim) => { const v = y[isim] ?? 0; return (
        <button key={isim} className="btn flex w-full justify-between" disabled={!k.enerji || v >= 100 || k.metrikler.network < 20} onClick={() => git(isim)}>
          <span>{isim}</span><span className="text-sm font-normal">{v >= 80 ? "Kanka" : v >= 60 ? "Ortak iş yaptınız" : v ? "Tanışıyorsunuz" : "Uzak"} {v}/100</span>
        </button>); })}
      <p className="text-sm">Network 20 ister, 60 yakınlıkta ortak parça çıkar.</p>
      <h2 className="spray text-2xl">Label</h2>
      {!label ? <button className="btn w-full" disabled={k.metrikler.para < 2000000} onClick={() => al("label", 2000000)}>Label kur (2.000.000 ₺)</button>
        : CAYLAKLAR.map((c) => <button key={c} className="btn block w-full" disabled={k.bayraklar.includes(`imza:${c}`) || k.metrikler.para < 500000} onClick={() => al(`imza:${c}`, 500000)}>{c}: {k.bayraklar.includes(`imza:${c}`) ? "haftada 60.000 ₺ getiriyor" : "imzala (500.000 ₺)"}</button>)}
    </>
  );
}
