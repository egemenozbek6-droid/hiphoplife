"use client";
import { useState } from "react";
import Ritim from "./Ritim";
import Studyo from "./Studyo";
import sahne from "@/data/sahne.json";
import { RAPCILER, UYUM, useOyun } from "@/lib/store";
import type { Metrikler } from "@/lib/types";

const BEATCI = [
  { ad: "Kendin yap", ucret: 0, kalite: 1, net: 0 },
  { ad: "Semt prodüktörü", ucret: 2000, kalite: 2, net: 0 },
  { ad: "Usta prodüktör + mix/master", ucret: 15000, kalite: 3, net: 25 },
];
type H = [ad: string, ucret: number, etki: Partial<Metrikler>, sonuc: string, dinleyiciSarti?: number];
const PRODUKTORLER = [
  { ad: "Da Poet", yol: "Cypher çevresinden ulaş", alan: "respect", sart: 35, ucret: 30000, hafta: 6 },
  { ad: "Farazi", yol: "Underground stüdyoları gez", alan: "respect", sart: 55, ucret: 40000, hafta: 12 },
  { ad: "Artz", yol: "After party'de tanış", alan: "network", sart: 45, ucret: 60000, hafta: 18 },
  { ad: "Bugy", yol: "Ortak tanıdıktan numara al", alan: "network", sart: 70, ucret: 90000, hafta: 26 },
  { ad: "AKDO", yol: "Demonu gönder", alan: "dinleyici", sart: 500000, ucret: 200000, hafta: 34 },
  { ad: "Pango", yol: "Festival kulisine gir", alan: "dinleyici", sart: 1500000, ucret: 350000, hafta: 44 },
  { ad: "Astral", yol: "Stüdyo kampına davet et", alan: "para", sart: 1000000, ucret: 500000, hafta: 54 },
] as const;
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
    ["Araya büyük sokup barış", 10000, {}, "Büyükler konuştu, ortalık yumuşadı."],
  ],
};

export default function Hamleler({ yer }: { yer: "Stüdyo" | "Sokak" }) {
  const [kayit, setKayit] = useState(false);
  const { karakter: k, hamle, parcaCikar } = useOyun();
  const [ad, setAd] = useState("");
  const [konu, setKonu] = useState("Sokak");
  const [mod, setMod] = useState("Normal");
  const [pr, setPr] = useState(0);
  const [hedef, setHedef] = useState("");
  const [b, setB] = useState(0);
  if (!k) return null;
  const m = k.metrikler;
  const kp = k.kapisma;
  const kime = hedef || kp?.isim || "MC Kezzap";
  const tanidik = PRODUKTORLER.filter((p) => k.bayraklar.includes(`prod:${p.ad}`));
  const secenekler = [...BEATCI, ...tanidik.map((p) => ({ ad: p.ad, ucret: p.ucret, kalite: 4, net: 0 }))];
  const secili = secenekler[b] ?? BEATCI[0];
  const tanis = (ad: string) => useOyun.setState({ sonSonuc: `${ad} ile tanıştın. Artık stüdyoda seçebilirsin.`,
    karakter: { ...k, enerji: k.enerji - 1, bayraklar: [...k.bayraklar, `prod:${ad}`] } });
  return (
    <section className="space-y-4">
      <p>Kalan enerji: {"⚡".repeat(k.enerji) || "yok, haftayı bitir"}</p>
      {yer === "Stüdyo" && <>
      <Studyo />
      {kayit && <Ritim bitti={(ritim) => { parcaCikar({ ad: ad.trim(), konu, ucret: secili.ucret, kalite: secili.kalite, mod, pr, hedef: kime, ritim }); setAd(""); setKayit(false); }} />}
      <div className="kart space-y-3">
        <h2 className="spray text-2xl">Yeni parça</h2>
        {kp && <div className="space-y-2">
          <p className="font-black">{kp.isim} kapışması, {kp.raunt ?? 1}. raunt: {kp.son}. haftaya kadar {kp.skor}+ skorlu diss gerek.</p>
          <button className="btn w-full" onClick={() => { setMod("Diss"); setHedef(kp.isim); }}>Diss ile cevap ver</button>
        </div>}
        <input className="input" placeholder="Parçanın adı" value={ad} onChange={(e) => setAd(e.target.value)} />
        <select className="input" aria-label="Konu" value={konu} onChange={(e) => setKonu(e.target.value)}>
          {["Sokak", "Aşk", "Para", "Protest"].map((x) => <option key={x}>{x}</option>)}
        </select>
        <select className="input" aria-label="Prodüktör" value={b} onChange={(e) => setB(Number(e.target.value))}>
          {secenekler.map((x, i) => <option key={x.ad} value={i} disabled={m.network < x.net}>{x.ad} ({x.ucret.toLocaleString("tr-TR")} ₺{x.net ? `, network ${x.net}` : ""})</option>)}
        </select>
        <select className="input" aria-label="Mod" value={mod} onChange={(e) => setMod(e.target.value)}>
          {["Normal", "Kulüp hiti", "Duygusal", "Diss"].map((x) => <option key={x}>{x}</option>)}
        </select>
        {mod === "Diss" && <select className="input" aria-label="Kime" value={kime} onChange={(e) => setHedef(e.target.value)}>
          {["MC Kezzap", "Kara Liste", "Genç Sultan", ...RAPCILER].map((x) => <option key={x}>{x}</option>)}
        </select>}
        <select className="input" aria-label="PR" value={pr} onChange={(e) => setPr(Number(e.target.value))}>
          <option value={0}>PR yok</option><option value={20000}>Sosyal medya PR (20.000 ₺)</option><option value={100000}>Klip + billboard (100.000 ₺)</option>
        </select>
        <p className="text-sm">Haftada 1 parça. Tarzına en uygun konu: {UYUM[k.tur]}</p>
        <button className="btn w-full" disabled={!ad.trim() || !k.enerji || m.para < secili.ucret + pr || k.parcalar?.[0]?.hafta === k.hafta} onClick={() => setKayit(true)}>Kayda gir</button>
      </div>
      <div className="space-y-3">
        <h2 className="spray text-2xl">Prodüktör ağı</h2>
        {PRODUKTORLER.map((p) => {
          const var_ = k.bayraklar.includes(`prod:${p.ad}`);
          return (
            <button key={p.ad} className="btn block w-full" disabled={var_ || !k.enerji || k.hafta < p.hafta || m[p.alan] < p.sart} onClick={() => tanis(p.ad)}>
              {p.ad}<span className="block text-sm font-normal">{var_ ? "Tanışıyorsunuz" : `${p.yol}. ${p.hafta}. haftadan sonra, gereken ${p.alan}: ${p.sart.toLocaleString("tr-TR")}`}</span>
            </button>
          );
        })}
      </div>
      </>}
      {yer === "Sokak" && Object.entries(GRUPLAR).map(([grup, liste]) => (
        <div key={grup} className="space-y-3">
          <h2 className="spray text-2xl">{grup}</h2>
          {liste.map(([isim, ucret, etki, sonuc, sart = 0]) => (
            <button key={isim} className="btn flex w-full justify-between gap-2" disabled={!k.enerji || k.yapilan?.includes(isim) || m.para < ucret || m.dinleyici < sart} onClick={() => {
              const isimler = (sahne as [string, string[]][])[0][1];
              const afis = sart >= 80000 ? ` Aynı gece afişte ${isimler[k.hafta % isimler.length]} de vardı.` : "";
              hamle({ ad: isim, etki: { ...etki, para: (etki.para ?? 0) - ucret }, sonuc: sonuc + afis });
            }}>
              <span>{isim}</span><span className="text-sm font-normal">{k.yapilan?.includes(isim) ? "bu hafta yapıldı" : m.dinleyici < sart ? `${sart.toLocaleString("tr-TR")} dinleyici` : ucret ? `${ucret.toLocaleString("tr-TR")} ₺` : "bedava"}</span>
            </button>
          ))}
        </div>
      ))}
      {yer === "Stüdyo" && !!k.parcalar?.length && <div className="kart"><h2 className="font-black">Diskografin</h2>{k.parcalar.map((p, i) => <p key={i}>{p.ad}: {p.skor}/100</p>)}</div>}
    </section>
  );
}
