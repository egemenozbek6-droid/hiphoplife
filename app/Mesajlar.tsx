"use client";
import { useOyun } from "@/lib/store";
export default function Mesajlar() {
  const { karakter: k, sonSonuc } = useOyun();
  if (!k) return null;
  const m: [string, string][] = [];
  if (sonSonuc) m.push(["Gündem", sonSonuc]);
  if (k.kapisma) m.push(["Bildirim", `${k.kapisma.isim} kapışması açık. Son hafta ${k.kapisma.son}, hedef ${k.kapisma.skor}+.`]);
  if (k.hedef) m.push(["Menajer Selin", `Sezon hedefimiz ${k.hedef.toLocaleString("tr-TR")} dinleyici. Şu an ${k.metrikler.dinleyici.toLocaleString("tr-TR")}.`]);
  if (k.sevgili) m.push([k.sevgili.ad, k.sevgili.bag < 40 ? "Beni unuttun galiba?" : "Bugün seni düşündüm."]);
  if (k.metrikler.para < 3000) m.push(["Annem", "Paran var mı yavrum? Bir uğra, yemek yaptım."]);
  m.push(["Mahalleden Emre", k.parcalar?.length ? `"${k.parcalar[0].ad}" kulağımda dönüyor.` : "Ne zaman parça atıyorsun?"]);
  return <section className="space-y-2">{m.map(([kim, ne]) => <div key={kim} className="kart"><b className="text-neon">{kim}</b><p>{ne}</p></div>)}</section>;
}
