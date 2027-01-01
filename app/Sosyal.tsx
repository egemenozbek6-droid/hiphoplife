"use client";
import { useState } from "react";
import { uygula } from "@/lib/engine";
import { kademe } from "@/lib/ekonomi";
import { useOyun } from "@/lib/store";

// [ad, açıklama, taban ücret, erişim, dinleyici oranı, geri tepme riski]
const KAMPANYA = [
  ["Kendi TikTok videon", "Bedava, küçük etki", 0, 300, 0.006, 0.15],
  ["@ece.dans ile video", "Küçük TikToker, samimi", 3000, 1500, 0.012, 0.1],
  ["@mahalleninberki ile video", "Fenomen, geniş kitle", 15000, 7000, 0.025, 0.2],
  ["@zirvedekiabla ile video", "Mega fenomen, pahalı ve riskli", 60000, 30000, 0.05, 0.3],
  ["Instagram reklamı", "Güvenli, düzenli etki", 5000, 2500, 0.015, 0.03],
  ["Radyo ve basın turu", "Yavaş ama respect getirir", 25000, 5000, 0.015, 0.05],
  ["X’te tartışma çıkar", "Bedava, yarı yarıya geri teper", 0, 2000, 0.03, 0.5],
] as const;
const n = (x: number) => Math.round(x).toLocaleString("tr-TR");

export default function Sosyal() {
  const k = useOyun((s) => s.karakter);
  const [sec, setSec] = useState(0);
  const [sonuc, setSonuc] = useState<{ baslik: string; skor: number; izlenme: number; fark: number } | null>(null);
  if (!k) return null;
  const parcalar = (k.parcalar ?? []).filter((p) => k.hafta - p.hafta <= 6);
  const parca = parcalar[sec] ?? parcalar[0];
  const { carpan } = kademe(k.metrikler.dinleyici);

  const basla = (i: number) => {
    const [ad, , taban, erisim, oran, risk] = KAMPANYA[i];
    const ucret = taban * carpan;
    const tepti = Math.random() < risk;
    const skor = tepti ? Math.round(5 + Math.random() * 25) : Math.min(100, Math.round(parca.skor * 0.7 + Math.random() * 35));
    const guc = erisim + k.metrikler.dinleyici * oran;
    const fark = Math.round(tepti ? -guc * 0.3 : guc * (skor / 100) ** 2);
    const baslik = tepti ? "Geri tepti" : skor >= 80 ? "Patladı" : skor >= 60 ? "İyi gitti" : "Sönük kaldı";
    const m = uygula(k.metrikler, { para: -ucret, respect: tepti ? -5 : i === 5 ? 5 : 0 });
    setSonuc({ baslik, skor, izlenme: Math.abs(fark) * (tepti ? 20 : 9), fark });
    useOyun.setState({ sonSonuc: `${ad}: ${baslik.toLocaleLowerCase("tr-TR")}, ${fark >= 0 ? "+" : ""}${n(fark)} dinleyici.`,
      karakter: { ...k, enerji: k.enerji - 1, husumet: Math.min(100, (k.husumet ?? 0) + (i === 6 ? 8 : 0)), bayraklar: [...k.bayraklar, `pr:${parca.ad}:${i}`], yapilan: [...(k.yapilan ?? []), `pr:${i}`],
        metrikler: { ...m, dinleyici: Math.max(0, m.dinleyici + fark) } } });
  };

  if (!parca) return <p className="kart">Tanıtacak yeni parçan yok. Stüdyo’da bir parça çıkar (son 6 haftanın parçaları tanıtılabilir).</p>;
  return (
    <section className="space-y-3">
      <select className="input" aria-label="Tanıtılacak parça" value={sec} onChange={(e) => setSec(Number(e.target.value))}>{parcalar.map((p, i) => <option key={i} value={i}>{p.ad} ({p.skor}/100)</option>)}</select>
      {KAMPANYA.map(([ad, acik, taban], i) => {
        const yapildi = k.yapilan?.includes(`pr:${i}`) || k.bayraklar.includes(`pr:${parca.ad}:${i}`);
        return <button key={ad} className="btn flex w-full justify-between gap-2" disabled={!k.enerji || yapildi || k.metrikler.para < taban * carpan} onClick={() => basla(i)}>
          <span>{ad}<small className="block font-normal">{acik}</small></span><span className="text-sm">{yapildi ? "yapıldı" : taban ? `${n(taban * carpan)} ₺` : "bedava"}</span></button>;
      })}
      {sonuc && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-label="PR sonucu">
        <div className="kart w-full max-w-md space-y-3 text-center">
          <h2 className="spray text-4xl">{sonuc.baslik}</h2>
          <p className="text-7xl font-black text-neon">{sonuc.skor}<span className="text-2xl">/100</span></p>
          <p>{n(sonuc.izlenme)} izlenme</p>
          <p className="text-2xl font-black">{sonuc.fark >= 0 ? "+" : ""}{n(sonuc.fark)} dinleyici</p>
          <button className="btn ana w-full" onClick={() => setSonuc(null)}>Devam</button>
        </div>
      </div>}
    </section>
  );
}
