"use client";
import { useState } from "react";
import sahne from "@/data/sahne.json";
import { UYUM, useOyun } from "@/lib/store";
import type { Metrikler } from "@/lib/types";

const BEATCI = [
  { ad: "Kendin yap", ucret: 0, kalite: 1, net: 0 },
  { ad: "Semt prodüktörü", ucret: 2000, kalite: 2, net: 0 },
  { ad: "Usta prodüktör + mix/master", ucret: 15000, kalite: 3, net: 25 },
];
type H = [ad: string, ucret: number, etki: Partial<Metrikler>, sonuc: string, dinleyiciSarti?: number];
const GRUPLAR: Record<string, H[]> = {
  Konser: [
    ["Semt barı", 0, { para: 2500, dinleyici: 300 }, "Kırk kişi, kırkı da bağırdı."],
    ["Kulüp gecesi", 3000, { para: 14000, dinleyici: 2500, network: 2 }, "Kulüp tıklım tıklımdı.", 10000],
    ["Festival sahnesi", 10000, { para: 60000, dinleyici: 15000, respect: 4 }, "Festival seni ezberledi.", 80000],
    ["Arena", 200000, { para: 900000, dinleyici: 90000, respect: 8 }, "Arena yıkıldı.", 500000],
  ],
  "Sosyal medya": [
    ["TikTok akımı başlat", 1000, { dinleyici: 2500, respect: -2 }, "Akım tuttu, yaşlı kurtlar söylendi."],
    ["X'te laf sok", 0, { dinleyici: 600, respect: 3, network: -4 }, "Ortalık gerildi."],
    ["Instagram'da stüdyo günlüğü", 500, { dinleyici: 900, network: 2 }, "Takipçiler süreci sevdi."],
  ],
  "Sokak ve çevre": [
    ["Freestyle battle", 0, { respect: 6, dinleyici: 250 }, "Cypher'dan alnının akıyla çıktın."],
    ["Mahallede ücretsiz konser", 1500, { respect: 9, dinleyici: 500 }, "Mahalle arkanda."],
    ["After party'de tanış", 2000, { network: 8 }, "Telefon rehberin kabardı."],
  ],
};

export default function Hamleler() {
  const { karakter: k, hamle, parcaCikar } = useOyun();
  const [ad, setAd] = useState("");
  const [konu, setKonu] = useState("Sokak");
  const [b, setB] = useState(0);
  if (!k) return null;
  const m = k.metrikler, secili = BEATCI[b];
  return (
    <section className="space-y-4">
      <p>Kalan enerji: {"⚡".repeat(k.enerji) || "yok, haftayı bitir"}</p>
      <div className="kart space-y-3">
        <h2 className="spray text-2xl">Stüdyo</h2>
        <input className="input" placeholder="Parçanın adı" value={ad} onChange={(e) => setAd(e.target.value)} />
        <select className="input" aria-label="Konu" value={konu} onChange={(e) => setKonu(e.target.value)}>
          {["Sokak", "Aşk", "Para", "Protest"].map((x) => <option key={x}>{x}</option>)}
        </select>
        <select className="input" aria-label="Prodüktör" value={b} onChange={(e) => setB(Number(e.target.value))}>
          {BEATCI.map((x, i) => <option key={x.ad} value={i} disabled={m.network < x.net}>{x.ad} ({x.ucret.toLocaleString("tr-TR")} ₺{x.net ? `, network ${x.net}` : ""})</option>)}
        </select>
        <p className="text-sm">Tarzına en uygun konu: {UYUM[k.tur]}</p>
        <button className="btn w-full" disabled={!ad.trim() || !k.enerji || m.para < secili.ucret} onClick={() => { parcaCikar({ ad: ad.trim(), konu, ucret: secili.ucret, kalite: secili.kalite }); setAd(""); }}>Parçayı yayınla</button>
      </div>
      {Object.entries(GRUPLAR).map(([grup, liste]) => (
        <div key={grup} className="space-y-3">
          <h2 className="spray text-2xl">{grup}</h2>
          {liste.map(([isim, ucret, etki, sonuc, sart = 0]) => (
            <button key={isim} className="btn flex w-full justify-between gap-2" disabled={!k.enerji || m.para < ucret || m.dinleyici < sart} onClick={() => {
              const isimler = (sahne as [string, string[]][])[0][1];
              const afis = sart >= 80000 ? ` Aynı gece afişte ${isimler[k.hafta % isimler.length]} de vardı.` : "";
              hamle({ etki: { ...etki, para: (etki.para ?? 0) - ucret }, sonuc: sonuc + afis });
            }}>
              <span>{isim}</span><span className="text-sm font-normal">{m.dinleyici < sart ? `${sart.toLocaleString("tr-TR")} dinleyici` : ucret ? `${ucret.toLocaleString("tr-TR")} ₺` : "bedava"}</span>
            </button>
          ))}
        </div>
      ))}
      {!!k.parcalar?.length && <div className="kart"><h2 className="font-black">Diskografin</h2>{k.parcalar.map((p, i) => <p key={i}>{p.ad}: {p.skor}/100</p>)}</div>}
    </section>
  );
}
