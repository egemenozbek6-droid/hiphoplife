"use client";
import { useState } from "react";
import Eksik, { skorRengi } from "./Eksik";
import { ARABALAR, Araba } from "./Garaj";
import { uygula } from "@/lib/engine";
import { useOyun } from "@/lib/store";
import type { Metrikler } from "@/lib/types";

const DUKKAN = [
  ["al:ev", "Kendi evin", 750000], 
  ["al:villa", "Boğaz villası", 15000000],
] as const;
const KIYAFET = [["Altın sarısı hoodie", "#d4a017", 25000], ["Neon mor mont", "#9b30ff", 60000]] as const;
const CREW = [["uye:beat", "Beatmaker", 20000], ["uye:mc", "Genç MC", 15000], ["uye:menajer", "Selin ile profesyonel sözleşme (albüm +5)", 80000]] as const;
const n = (x: number) => x.toLocaleString("tr-TR");

export default function Kariyer({ yer }: { yer: "Stüdyo" | "Çarşı" | "Ekip" | "Ödüller" }) {
  const k = useOyun((s) => s.karakter);
  const sifirla = useOyun((s) => s.sifirla);
  const [ad, setAd] = useState("");
  const [crewIsim, setCrewIsim] = useState("");
  const [yeni, setYeni] = useState(6);
  const [eski, setEski] = useState(0);
  const [kalite, setKalite] = useState(2);
  const [bitti, setBitti] = useState(false);
  if (!k) return null;
  const m = k.metrikler;
  const al = (ucret: number, bayrak: string, sonuc: string, etki: Partial<Metrikler> = {}, ust?: string) =>
    useOyun.setState({ sonSonuc: sonuc, karakter: { ...k, bayraklar: [...k.bayraklar, bayrak, ...(bayrak === "uye:menajer" ? ["selin1:0"] : [])],
      gecmis: bayrak === "uye:menajer" && !k.gecmis.includes("selin1") ? [...k.gecmis, "selin1"] : k.gecmis,
      gorunum: ust ? { ...k.gorunum, ust } : k.gorunum, metrikler: uygula(m, { ...etki, para: (etki.para ?? 0) - ucret }) } });

  const albumler = k.bayraklar.filter((b) => b.startsWith("album|")).map((b) => { const [, isim, skor, hafta] = b.split("|"); return { isim, skor: Number(skor), hafta: Number(hafta) || 0 }; });
  const parcalar = k.parcalar ?? [];
  const son = albumler.at(-1);
  const bekle = son ? Math.max(0, son.hafta + 12 - k.hafta) : 0;
  const eskiSayi = Math.min(eski, parcalar.length);
  const maliyet = yeni * [0, 3000, 20000, 75000][kalite];
  const cikar = () => {
    const yeniSkor = kalite * 18 + Math.min(20, parcalar.length) + Math.round(Math.random() * 30) - (yeni > 8 ? 8 : 0);
    const eskiler = [...parcalar].sort((a, b) => b.skor - a.skor).slice(0, eskiSayi);
    const ham = (yeniSkor * yeni + eskiler.reduce((t, p) => t + p.skor, 0)) / (yeni + eskiSayi);
    const skor = Math.max(5, Math.min(100, Math.round(ham) + (k.bayraklar.includes("uye:menajer") ? 5 : 0)));
    useOyun.setState({ sonSonuc: `"${ad.trim()}" çıktı. Albüm skoru ${skor}/100 (${yeni} yeni, ${eskiSayi} eski parça).`,
      karakter: { ...k, enerji: k.enerji - 3, bayraklar: [...k.bayraklar, `album|${ad.trim().replaceAll("|", " ")}|${skor}|${k.hafta}`],
        metrikler: uygula(m, { para: skor * yeni * 300 - maliyet, dinleyici: skor * skor * (yeni + eskiSayi) * 3, respect: skor >= 60 ? 8 : -5 }) } });
    setAd("");
  };
  const lansman = son && son.hafta === k.hafta && !k.bayraklar.includes(`lansman:${k.hafta}`);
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
      {yer === "Stüdyo" && <div className="kart space-y-2">
        <h2 className="spray text-2xl">Albüm</h2>
        <p className="text-sm">5 single sonrası açılır, 3 enerji ister, iki albüm arası 12 hafta.</p>
        <input className="input" placeholder="Albüm adı" value={ad} onChange={(e) => setAd(e.target.value)} />
        <label className="block">Yeni şarkı: {yeni}<input type="range" className="w-full" min={4} max={12} value={yeni} onChange={(e) => setYeni(Number(e.target.value))} /></label>
        <label className="block">Eklenecek en iyi eski parça: {eskiSayi}<input type="range" className="w-full" min={0} max={Math.min(4, parcalar.length)} value={eskiSayi} onChange={(e) => setEski(Number(e.target.value))} /></label>
        <select className="input" aria-label="Albüm prodüksiyonu" value={kalite} onChange={(e) => setKalite(Number(e.target.value))}><option value={1}>Ev kaydı</option><option value={2}>Stüdyo</option><option value={3}>Büyük prodüksiyon</option></select>
        <button className="btn w-full" disabled={!ad.trim() || parcalar.length < 5 || k.enerji < 3 || bekle > 0 || m.para < maliyet} onClick={cikar}>{bekle ? `${bekle} hafta bekle` : `Albümü yayınla (${n(maliyet)} ₺)`}</button>
        {lansman && ([["Sahne arkadaşlarını çağır", 50000, 20000], ["Ünlülerle dolu gece: BLOK3, Motive, UZI davetli", 500000, 200000]] as const).map(([isim, u, d]) => (
          <button key={isim} className="btn block w-full" disabled={m.para < u} onClick={() => al(u, `lansman:${k.hafta}`, "Lansman olay oldu, albümün her yerde.", { dinleyici: d * (son.skor / 50), network: 10 })}>Lansman: {isim} ({n(u)} ₺)</button>
        ))}
        {albumler.map((a, i) => <p key={i}>{a.isim}: <b className={skorRengi(a.skor)}>{a.skor}/100</b></p>)}
      </div>}
      {yer === "Çarşı" && <>
      <h2 className="spray text-2xl">Alışveriş</h2>
      {DUKKAN.map(([b, isim, u]) => <button key={b} className="btn block w-full" disabled={k.bayraklar.includes(b) || m.para < u} onClick={() => al(u, b, `${isim} artık senin.`)}>{isim}: {k.bayraklar.includes(b) ? "senin" : `${n(u)} ₺`}{!k.bayraklar.includes(b) && <Eksik para={m.para} ucret={u} />}</button>)}
      {KIYAFET.map(([isim, renk, u]) => <button key={isim} className="btn block w-full" disabled={k.gorunum.ust === renk || m.para < u} onClick={() => al(u, `giysi:${renk}`, `${isim} üstünde.`, { respect: 2 }, renk)}>{isim}: {n(u)} ₺{k.gorunum.ust !== renk && <Eksik para={m.para} ucret={u} />}</button>)}
      <h2 className="spray text-2xl">Galeri</h2>
      {ARABALAR.map(([b, isim, u, renk]) => <button key={b} className="btn flex w-full items-center gap-3" disabled={k.bayraklar.includes(b) || m.para < u} onClick={() => al(u, b, `${isim} garajında.`, { respect: 2 })}><span className="w-24"><Araba renk={renk} /></span><span>{isim}: {k.bayraklar.includes(b) ? "senin" : `${n(u)} ₺`}{!k.bayraklar.includes(b) && <Eksik para={m.para} ucret={u} />}</span></button>)}
      </>}
      {yer === "Ekip" && <>
      <h2 className="spray text-2xl">{crewAdi ?? "Crew"}</h2>
      {!crewAdi ? (
        <div className="kart space-y-2">
          <p className="text-sm">Kurmak için 50.000 dinleyici ve 100.000 ₺ gerekiyor.</p>
          <input className="input" aria-label="Crew adı" placeholder="Crew adı" value={crewIsim} onChange={(e) => setCrewIsim(e.target.value)} />
          <button className="btn w-full" disabled={!crewIsim.trim() || m.dinleyici < 50000 || m.para < 100000} onClick={() => { al(100000, `crew|${crewIsim.trim().replaceAll("|", " ")}`, "Crew kuruldu.", { respect: 10 }); setCrewIsim(""); }}>Crew'u kur</button>
        </div>
      ) : CREW.map(([b, isim, u]) => <button key={b} className="btn block w-full" disabled={k.bayraklar.includes(b) || m.para < u} onClick={() => al(u, b, `${isim} ekibe katıldı.`)}>{isim}: {k.bayraklar.includes(b) ? "ekipte" : `${n(u)} ₺`}</button>)}
      </>}
      {yer === "Ödüller" && <>
      <h2 className="spray text-2xl">Ödül gecesi</h2>
      <button className="btn w-full" disabled={!yil || k.bayraklar.includes(`odul:${yil}`)} onClick={() => al(0, `odul:${yil}`, odul ? `Ödül senin: ${odul}!` : "Bu yıl eli boş döndün.", odul ? { respect: 10, network: 10, para: 100000 } : {})}>{yil ? `${yil}. yıl törenine katıl` : "İlk tören 52. haftada"}</button>
      <button className="btn w-full" disabled={k.hafta < 104} onClick={() => setBitti(true)}>{k.hafta < 104 ? "Kariyer finali 104. haftada açılır" : "Kariyeri noktala"}</button>
      </>}
    </section>
  );
}
