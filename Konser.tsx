"use client";
import { useEffect, useState } from "react";
import { SEHIRLER, uygula } from "@/lib/engine";
import { kademe } from "@/lib/ekonomi";
import { useOyun } from "@/lib/store";

// [mekân, kapasite, gereken dinleyici, kira]
const MEKAN = [["Bodrum bar", 80, 0, 500], ["Kulüp", 600, 5000, 8000], ["Açıkhava", 4000, 50000, 60000], ["Arena", 15000, 400000, 400000], ["Stadyum", 50000, 2000000, 3000000]] as const;
const SAHNE = ["bar", "bar", "acikhava", "stadyum", "stadyum"];
const BILET = [100, 300, 750];
type Durak = { sehir: string; gelen: number; kap: number; kar: number; sarki: { ad: string; co: number }[] };
const n = (x: number) => Math.round(x).toLocaleString("tr-TR");

export default function Konser() {
  const k = useOyun((s) => s.karakter);
  const [mekan, setMekan] = useState(0);
  const [fiyat, setFiyat] = useState(0);
  const [liste, setListe] = useState<number[]>([]);
  const [turne, setTurne] = useState(false);
  const [sehirler, setSehirler] = useState<string[]>([]);
  const [duraklar, setDuraklar] = useState<Durak[]>([]);
  const [an, setAn] = useState(0);
  const toplam = duraklar.reduce((t, d) => t + d.sarki.length + 1, 0);
  useEffect(() => {
    if (!duraklar.length || an >= toplam - 1) return;
    const id = setTimeout(() => setAn(an + 1), 1700);
    return () => clearTimeout(id);
  }, [an, toplam, duraklar.length]);
  if (!k) return null;
  const parcalar = k.parcalar ?? [], fan = k.sehirFan ?? {};
  const [, kap, , kira] = MEKAN[mekan];
  const enerji = turne ? 4 : 2;
  const yerler = turne ? sehirler : [k.sehir];
  const yol = turne ? 30000 * kademe(k.metrikler.dinleyici).carpan : 0;
  const masraf = kira * yerler.length + yol;
  const engel = parcalar.length < 2 ? "Önce stüdyoda 2 parça çıkar" : liste.length < 2 ? "Setlist için en az 2 parça seç" : turne && sehirler.length !== 3 ? "Turne için 3 şehir seç"
    : k.enerji < enerji ? `${enerji} enerji lazım` : k.metrikler.para < masraf ? `${n(masraf)} ₺ lazım` : k.yapilan?.includes("konser") ? "Bu hafta sahneye çıktın" : "";

  const cik = () => {
    const yeniFan = { ...fan };
    let para = 0, dinleyici = 0, co = 0;
    const sonuc = yerler.map((sehir): Durak => {
      const talep = (k.metrikler.dinleyici * 0.02 + 40 + (fan[sehir] ?? 0)) * [1.4, 0.9, 0.45][fiyat] * (0.85 + Math.random() * 0.3);
      const gelen = Math.round(Math.min(kap, talep));
      const sarki = liste.map((i, sira) => ({ ad: parcalar[i].ad, co: Math.max(5, Math.min(100, Math.round(parcalar[i].skor + Math.random() * 20 - 10 + (sira === liste.length - 1 && parcalar[i].skor >= 60 ? 12 : 0) - sira * 2))) }));
      const ort = sarki.reduce((t, s) => t + s.co, 0) / sarki.length;
      const kar = Math.round(gelen * BILET[fiyat] * 0.55) - kira;
      para += kar; dinleyici += gelen * ort / 50; co += ort / yerler.length;
      yeniFan[sehir] = Math.round((yeniFan[sehir] ?? 0) + gelen * ort / 200);
      return { sehir, gelen, kap, kar, sarki };
    });
    para -= yol;
    const m = uygula(k.metrikler, { respect: co >= 60 ? 6 : -4 });
    setAn(0); setDuraklar(sonuc);
    useOyun.setState({ sonSonuc: `${turne ? "Turne" : "Konser"} bitti: ${para >= 0 ? "+" : ""}${n(para)} ₺, +${n(dinleyici)} dinleyici.`,
      karakter: { ...k, sehirFan: yeniFan, enerji: k.enerji - enerji, yapilan: [...(k.yapilan ?? []), "konser"],
        metrikler: { ...m, para: Math.max(0, m.para + para), dinleyici: m.dinleyici + Math.round(dinleyici) } } });
  };

  if (duraklar.length) {
    let i = an, d = 0;
    while (i > duraklar[d].sarki.length) i -= duraklar[d++].sarki.length + 1;
    const durak = duraklar[d], sarki = durak.sarki[i];
    const co = sarki?.co ?? durak.sarki.reduce((t, s) => t + s.co, 0) / durak.sarki.length;
    const kisi = Math.max(3, Math.round(90 * durak.gelen / durak.kap));
    return (
      <div className="gosteri" role="dialog" aria-label="Konser" style={{ backgroundImage: `linear-gradient(#0006, #000c), url(/sahne/${SAHNE[mekan]}.webp)` }}>
        <div className="isik" /><div className="isik iki" />
        <p className="text-sm">{SEHIRLER.find((s) => s.id === durak.sehir)?.ad}: {n(durak.gelen)} / {n(durak.kap)} kişi</p>
        <h2 className="spray text-4xl" aria-live="polite">{sarki ? sarki.ad : co >= 60 ? "Salon yıkıldı" : "Sönük gece"}</h2>
        <p>{sarki ? (co >= 75 ? "Herkes ezbere söylüyor!" : co >= 50 ? "Kafalar sallanıyor." : "Millet telefona bakıyor.") : `Gecenin kârı: ${n(durak.kar)} ₺`}</p>
        <div className="kalabalik">{Array.from({ length: kisi }, (_, j) => <i key={j} style={{ animationDuration: `${co >= 75 ? 0.35 : co >= 50 ? 0.7 : 3}s`, animationDelay: `${(j % 7) * 0.09}s`, height: 18 + (j % 5) * 4 }} />)}</div>
        <progress className="h-3 w-full" max={100} value={co} />
        {an >= toplam - 1 && <button className="btn ana w-full" onClick={() => { setDuraklar([]); setListe([]); }}>Sahneden in</button>}
      </div>
    );
  }
  return (
    <section className="space-y-3">
      <button className="btn w-full" disabled={k.metrikler.dinleyici < 50000} onClick={() => setTurne(!turne)}>{k.metrikler.dinleyici < 50000 ? "Turne 50.000 dinleyicide açılır" : turne ? "Tek konsere dön" : "Turneye çık (3 şehir)"}</button>
      {turne && <div className="grid grid-cols-2 gap-2">{SEHIRLER.map((s) => <button key={s.id} className={`btn ${sehirler.includes(s.id) ? "ana" : ""}`} onClick={() => setSehirler(sehirler.includes(s.id) ? sehirler.filter((x) => x !== s.id) : [...sehirler, s.id].slice(-3))}>{s.ad}<small className="block">{n(fan[s.id] ?? 0)} hayran</small></button>)}</div>}
      <select className="input" aria-label="Mekân" value={mekan} onChange={(e) => setMekan(Number(e.target.value))}>{MEKAN.map(([ad, c, sart, u], i) => <option key={ad} value={i} disabled={k.metrikler.dinleyici < sart}>{ad}: {n(c)} kişi, kira {n(u)} ₺</option>)}</select>
      <img src={`/sahne/${SAHNE[mekan]}.webp`} alt={MEKAN[mekan][0]} className="w-full rounded-md" />
      <div className="grid grid-cols-3 gap-2">{BILET.map((b, i) => <button key={b} className={`btn ${fiyat === i ? "ana" : ""}`} onClick={() => setFiyat(i)}>{b} ₺</button>)}</div>
      <p className="text-sm">Bilet gelirinin %45’i organizatöre ve ekibe gider.</p>
      <p className="font-bold">Setlist (sırayla dokun, en iyisini sona koy)</p>
      {parcalar.slice(0, 8).map((p, i) => <button key={i} className={`btn flex w-full justify-between ${liste.includes(i) ? "ana" : ""}`} onClick={() => setListe(liste.includes(i) ? liste.filter((x) => x !== i) : [...liste, i].slice(0, 5))}><span>{liste.includes(i) ? `${liste.indexOf(i) + 1}. ` : ""}{p.ad}</span><span>{p.skor}</span></button>)}
      <button className="btn ana w-full !py-5 text-xl" disabled={!!engel} onClick={cik}>{engel || "Sahneye çık"}</button>
    </section>
  );
}
