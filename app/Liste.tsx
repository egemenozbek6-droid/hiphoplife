"use client";
import { useState } from "react";
import veri from "@/data/dinleyici.json";
import sahne from "@/data/sahne.json";
import { useOyun } from "@/lib/store";

const RAKIPLER: [string, number][] = [["Mahallenin MC'si", 800], ["Şehrin yükseleni", 30000], ["Ekip lideri", 150000]];

// grup: [gereken dinleyici, gereken skor, feat ödülü]
const SEVIYE: Record<string, [number, number, number]> = { "Yeni nesil": [20000, 55, 40000], "Kadın rapçiler": [50000, 60, 80000], "Eski okul": [150000, 70, 200000], "Orta kuşak": [300000, 70, 300000], "Ana akım": [1000000, 80, 1000000] };
const kisa = (n: number) => n.toLocaleString("tr-TR", { notation: "compact" });

export default function Liste() {
  const k = useOyun((s) => s.karakter);
  const [ara, setAra] = useState("");
  if (!k) return null;
  const tablo: [string, number][] = [...RAKIPLER.map(([ad, t]): [string, number] => [ad, Math.round(t * (1 + k.hafta * 0.02))]), ...Object.entries(veri.aylik), [k.ad, k.metrikler.dinleyici] as [string, number]].sort((a, b) => b[1] - a[1]);
  const q = ara.toLocaleLowerCase("tr");
  return (
    <>
      <div className="kart">
        <h2 className="spray text-2xl">Aylık dinleyici</h2>
        <p className="text-sm">{veri.kaynak}, {veri.tarih}.</p>
        {tablo.map(([ad, n], i) => <p key={i} className={`flex justify-between ${ad === k.ad ? "font-black text-neon" : ""}`}><span>{i + 1}. {ad}</span><span>{n.toLocaleString("tr-TR")}</span></p>)}
      </div>
      <div className="kart"><h2 className="font-black">Spotify Türkiye 2026, yılın en çok dinlenenleri</h2><p className="text-sm">{veri.yillik.map((x, i) => `${i + 1}. ${x}`).join(", ")}</p></div>
      <h2 className="spray text-2xl">Türk rap sahnesi</h2>
      <p className="text-sm">{k.meydan ? `Aktif: ${k.meydan.isim}. ${k.meydan.son}. haftaya kadar ${k.meydan.skor}+ skorlu parça çıkar.` : "Bir isme dokun, meydan okumasını al (1 enerji)."}</p>
      <input className="input" placeholder="İsim ara" value={ara} onChange={(e) => setAra(e.target.value)} />
      {(sahne as [string, string[]][]).map(([grup, isimler]) => {
        const bulunan = isimler.filter((x) => x.toLocaleLowerCase("tr").includes(q));
        return bulunan.length ? (
          <details key={grup} className="kart" open={!!q}>
            <summary className="font-black">{grup} ({bulunan.length})</summary>
            <div className="mt-3 flex flex-wrap gap-2">{bulunan.map((x) => { const [sart, skor, odul] = SEVIYE[grup] ?? [50000, 60, 60000]; const feat = k.bayraklar.includes(`feat:${x}`);
              return <button key={x} className="rounded-full bg-black/40 px-3 py-2 text-sm disabled:opacity-40" disabled={!!k.meydan || !k.enerji || k.metrikler.dinleyici < sart}
                onClick={() => useOyun.setState({ sonSonuc: `${x} meydan okuması: 4 hafta içinde ${skor}+ skor.`, karakter: { ...k, enerji: k.enerji - 1, meydan: { isim: x, skor, odul, son: k.hafta + 4 } } })}>
                {x}{feat ? " ✓" : ""} <small>{kisa(sart)}+</small></button>; })}</div>
          </details>
        ) : null;
      })}
    </>
  );
}
