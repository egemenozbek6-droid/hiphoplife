"use client";
import { useState } from "react";
import { uygula } from "@/lib/engine";
import { useOyun } from "@/lib/store";
import type { Metrikler } from "@/lib/types";

const DUKKAN = [
  ["al:ev", "Kendi evin", 750000], ["al:studyo", "Ev stüdyosu", 200000], ["al:araba", "Lüks araba", 1500000],
] as const;
const KIYAFET = [["Altın sarısı hoodie", "#d4a017", 25000], ["Neon mor mont", "#9b30ff", 60000]] as const;
const CREW = [["uye:beat", "Beatmaker", 20000], ["uye:mc", "Genç MC", 15000], ["uye:menajer", "Menajer", 80000]] as const;
const n = (x: number) => x.toLocaleString("tr-TR");

export default function Kariyer() {
  const k = useOyun((s) => s.karakter);
  const sifirla = useOyun((s) => s.sifirla);
  const [ad, setAd] = useState("");
  const [crewIsim, setCrewIsim] = useState("");
  const [bitti, setBitti] = useState(false);
  if (!k) return null;
  const m = k.metrikler;
  const al = (ucret: number, bayrak: string, sonuc: string, etki: Partial<Metrikler> = {}, ust?: string) =>
    useOyun.setState({ sonSonuc: sonuc, karakter: { ...k, bayraklar: [...k.bayraklar, bayrak],
      gorunum: ust ? { ...k.gorunum, ust } : k.gorunum, metrikler: uygula(m, { ...etki, para: (etki.para ?? 0) - ucret }) } });

  const albumler = k.bayraklar.filter((b) => b.startsWith("album|")).map((b) => { const [, isim, skor] = b.split("|"); return { isim, skor: Number(skor) }; });
  const gereken = (albumler.length + 1) * 5;
  const parcalar = k.parcalar ?? [];
  const cikar = () => {
    const skor = Math.round(parcalar.slice(0, 5).reduce((t, p) => t + p.skor, 0) / 5);
    const sira = skor >= 85 ? 1 : skor >= 75 ? 3 : skor >= 60 ? 10 : skor >= 45 ? 40 : 100;
    al(0, `album|${ad.trim().replaceAll("|", " ")}|${skor}`, `"${ad.trim()}" albüm listesine ${sira}. sıradan girdi.`,
      { dinleyici: skor * skor * 12, para: skor * 1500, respect: skor >= 60 ? 8 : -3 });
    setAd("");
  };
  const crewAdi = k.bayraklar.find((b) => b.startsWith("crew|"))?.split("|")[1];
  const yil = Math.floor(k.hafta / 52);
  const odul = m.dinleyici >= 500000 ? "Yılın Sanatçısı" : m.respect >= 50 ? "Sokağın Sesi" : m.dinleyici >= 50000 ? "Yılın Çıkışı" : null;
  const unvan = m.respect >= 70 ? "Yeraltı efsanesi" : m.dinleyici >= 1000000 ? "Ülkenin yıldızı" : m.para >= 5000000 ? "Rap patronu" : "Mahallenin gururu";

  if (bitti) return (
    <section className="kart space-y-3">
      <h2 className="spray text-3xl">{unvan}</h2>
      <p>{k.ad}: {k.hafta} hafta, {parcalar.length} parça, {albumler.length} albüm, {n(m.dinleyici)} aylık dinleyici, respect {m.respect}.</p>
      <button className="btn w-full" onClick={sifirla}>Yeni kariyer</button>
      <button className="underline" onClick={() => setBitti(false)}>Devam et</button>
    </section>
  );

  return (
    <section className="space-y-3">
      <div className="kart space-y-2">
        <h2 className="spray text-2xl">Albüm</h2>
        <p className="text-sm">Parça: {Math.min(parcalar.length, gereken)}/{gereken}. Skor son 5 parçanın ortalaması.</p>
        <input className="input" placeholder="Albüm adı" value={ad} onChange={(e) => setAd(e.target.value)} />
        <button className="btn w-full" disabled={!ad.trim() || parcalar.length < gereken} onClick={cikar}>Albümü yayınla</button>
        {albumler.map((a, i) => <p key={i}>{a.isim}: {a.skor}/100</p>)}
      </div>
      <h2 className="spray text-2xl">Alışveriş</h2>
      {DUKKAN.map(([b, isim, u]) => <button key={b} className="btn block w-full" disabled={k.bayraklar.includes(b) || m.para < u} onClick={() => al(u, b, `${isim} artık senin.`)}>{isim}: {k.bayraklar.includes(b) ? "senin" : `${n(u)} ₺`}</button>)}
      {KIYAFET.map(([isim, renk, u]) => <button key={isim} className="btn block w-full" disabled={k.gorunum.ust === renk || m.para < u} onClick={() => al(u, `giysi:${renk}`, `${isim} üstünde.`, { respect: 2 }, renk)}>{isim}: {n(u)} ₺</button>)}
      <h2 className="spray text-2xl">{crewAdi ?? "Crew"}</h2>
      {!crewAdi ? (
        <div className="kart space-y-2">
          <p className="text-sm">Kurmak için 50.000 dinleyici ve 100.000 ₺ gerekiyor.</p>
          <input className="input" aria-label="Crew adı" placeholder="Crew adı" value={crewIsim} onChange={(e) => setCrewIsim(e.target.value)} />
          <button className="btn w-full" disabled={!crewIsim.trim() || m.dinleyici < 50000 || m.para < 100000} onClick={() => { al(100000, `crew|${crewIsim.trim().replaceAll("|", " ")}`, "Crew kuruldu.", { respect: 10 }); setCrewIsim(""); }}>Crew'u kur</button>
        </div>
      ) : CREW.map(([b, isim, u]) => <button key={b} className="btn block w-full" disabled={k.bayraklar.includes(b) || m.para < u} onClick={() => al(u, b, `${isim} ekibe katıldı.`)}>{isim}: {k.bayraklar.includes(b) ? "ekipte" : `${n(u)} ₺`}</button>)}
      <h2 className="spray text-2xl">Ödül gecesi</h2>
      <button className="btn w-full" disabled={!yil || k.bayraklar.includes(`odul:${yil}`)} onClick={() => al(0, `odul:${yil}`, odul ? `Ödül senin: ${odul}!` : "Bu yıl eli boş döndün.", odul ? { respect: 10, network: 10, para: 100000 } : {})}>{yil ? `${yil}. yıl törenine katıl` : "İlk tören 52. haftada"}</button>
      <button className="btn w-full" disabled={k.hafta < 104} onClick={() => setBitti(true)}>{k.hafta < 104 ? "Kariyer finali 104. haftada açılır" : "Kariyeri noktala"}</button>
    </section>
  );
}
