"use client";
import Avatar from "./Avatar";
import Eksik from "./Eksik";
import { yumusak } from "@/lib/ekonomi";
import { uygula } from "@/lib/engine";
import { useOyun } from "@/lib/store";

const KISILER = [
  { ad: "Defne", is: "fotoğrafçı", sart: 1000, hediye: 1000 },
  { ad: "Mira", is: "dansçı", sart: 50000, hediye: 8000 },
  { ad: "Lara", is: "oyuncu", sart: 750000, hediye: 60000 },
];

export default function Ask() {
  const k = useOyun((s) => s.karakter);
  if (!k) return null;
  const s = k.sevgili;
  const o = yumusak(k.metrikler.dinleyici);
  const kisi = KISILER.find((x) => x.ad === s?.ad);
  const yap = (sonSonuc: string, sevgili: typeof s, para = 0) => useOyun.setState({ sonSonuc,
    karakter: { ...k, sevgili, enerji: k.enerji - 1, metrikler: uygula(k.metrikler, { para }) } });
  return (
    <section className="space-y-3">
      <h2 className="spray text-2xl">Aşk</h2>
      {s && kisi ? (
        <div className="kart space-y-2">
          <div className="h-72"><Avatar kim={s.ad} /></div>
          <p>{s.ad} ile berabersin. Bağ: {s.bag}/100. İlgilenmezsen her hafta azalır.</p>
          <progress className="h-2 w-full" max={100} value={s.bag} />
          <button className="btn w-full" disabled={!k.enerji || k.metrikler.para < kisi.hediye * o} onClick={() => yap(`${s.ad} ile güzel bir akşam.`, { ...s, bag: Math.min(100, s.bag + 25) }, -kisi.hediye * o)}>Buluş ({(kisi.hediye * o).toLocaleString("tr-TR")} ₺)<Eksik para={k.metrikler.para} ucret={kisi.hediye * o} /></button>
          <p>İlişki durumu: {s.bag >= 90 ? "Nişanlı" : s.bag >= 65 ? "İlişki" : "Flört"}</p>
          {([["Çiçek", 1500, 8], ["Saat", 75000, 18], ["Tatil", 400000, 40]] as const).map(([h, taban, b]) => [h, taban * o, b] as const).map(([h, u, b]) => <button key={h} className="btn block w-full" disabled={k.metrikler.para < u || k.yapilan?.includes(h)} onClick={() => useOyun.setState({ sonSonuc: `${h} hediyen çok sevildi.`, karakter: { ...k, yapilan: [...(k.yapilan ?? []), h], sevgili: { ...s, bag: Math.min(100, s.bag + b) }, metrikler: uygula(k.metrikler, { para: -u }) } })}>Hediye: {h} ({u.toLocaleString("tr-TR")} ₺)<Eksik para={k.metrikler.para} ucret={u} /></button>)}
          {s.bag >= 90 && !k.bayraklar.includes("evli") && <button className="btn w-full" disabled={k.metrikler.para < 750000} onClick={() => useOyun.setState({ sonSonuc: `${s.ad} ile evlendin!`, karakter: { ...k, bayraklar: [...k.bayraklar, "evli"], sevgili: { ...s, bag: 100 }, metrikler: uygula(k.metrikler, { para: -750000, dinleyici: Math.round(k.metrikler.dinleyici * 0.1) }) } })}>Düğün yap (750.000 ₺)<Eksik para={k.metrikler.para} ucret={750000} /></button>}
          <button className="underline" onClick={() => useOyun.setState({ sonSonuc: "Yollar ayrıldı.", karakter: { ...k, sevgili: null } })}>Ayrıl</button>
        </div>
      ) : KISILER.map((x) => (
        <button key={x.ad} className="btn flex w-full items-center gap-3" disabled={!k.enerji || k.metrikler.dinleyici < x.sart} onClick={() => yap(`${x.ad} ile tanıştın, artık yanında.`, { ad: x.ad, bag: 50 })}>
          <span className="h-28 w-16 shrink-0"><Avatar kim={x.ad} /></span>
          <span>{x.ad}, {x.is}<span className="block text-sm font-normal">{x.sart.toLocaleString("tr-TR")} dinleyici gerekiyor</span></span>
        </button>
      ))}
    </section>
  );
}
