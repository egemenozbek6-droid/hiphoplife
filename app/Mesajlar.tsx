"use client";
import { uygula } from "@/lib/engine";
import { useOyun } from "@/lib/store";

const YUZ: Record<string, string> = { "Menajer Selin": "selin", "Mahalleden Emre": "emre", Tuna: "tuna" };
// [düğme, respect, network, bağ, husumet]
type Cevap = [string, number, number, number, number];

export default function Mesajlar() {
  const { karakter: k, sonSonuc } = useOyun();
  if (!k) return null;
  const m: [string, string, Cevap[]?][] = [];
  if (sonSonuc) m.push(["Gündem", sonSonuc]);
  if (k.kapisma) m.push(["Bildirim", `${k.kapisma.isim} kapışması açık. Son hafta ${k.kapisma.son}, hedef ${k.kapisma.skor}+.`]);
  if (k.gecmis.includes("tuna1")) m.push(["Tuna", "Son parçanı duydum. Hâlâ bekliyorum.", [["Görüşeceğiz", 2, 0, 0, 5], ["Takılma bana", 0, 1, 0, -5]]]);
  if (k.bayraklar.includes("selin1:0") || k.bayraklar.includes("uye:menajer")) m.push(["Menajer Selin", `Sezon hedefimiz ${(k.hedef ?? 5000).toLocaleString("tr-TR")} dinleyici. Hazır mısın?`, [["Hazırım", 0, 2, 0, 0], ["Kendi bildiğim gibi", 2, -2, 0, 0]]]);
  if (k.sevgili) m.push([k.sevgili.ad, k.sevgili.bag < 40 ? "Beni unuttun galiba?" : "Bugün seni düşündüm.", [["Ben de seni", 0, 0, 4, 0], ["Yoğunum", 0, 0, -4, 0]]]);
  if (k.metrikler.para < 3000) m.push(["Annem", "Paran var mı yavrum? Bir uğra, yemek yaptım."]);
  // parcalar en yeniden eskiye sıralı: [0] son çıkan parça
  m.push(["Mahalleden Emre", k.parcalar?.length ? `“${k.parcalar[0].ad}” kulağımda dönüyor.` : "Ne zaman parça atıyorsun?", [["Eyvallah", 1, 0, 0, 0], ["Görücez", 0, 1, 0, 0]]]);

  const cevapla = (kim: string, [metin, respect, network, bag, husumet]: Cevap) => useOyun.setState({
    sonSonuc: `${kim} kişisine “${metin}” yazdın.`,
    karakter: { ...k, bayraklar: [...k.bayraklar, `cevap:${k.hafta}:${kim}`], metrikler: uygula(k.metrikler, { respect, network }),
      husumet: Math.max(0, Math.min(100, (k.husumet ?? 0) + husumet)),
      sevgili: k.sevgili && bag ? { ...k.sevgili, bag: Math.max(1, Math.min(100, k.sevgili.bag + bag)) } : k.sevgili },
  });

  return (
    <section className="space-y-2">
      {m.map(([kim, ne, cevaplar], i) => (
        <div key={`${i}-${kim}`} className="kart flex items-center gap-3">
          {YUZ[kim] && <img src={`/assets/${YUZ[kim]}.webp`} alt="" className="h-24 w-14 shrink-0 object-contain" />}
          <div className="flex-1"><b className="text-neon">{kim}</b><p>{ne}</p>
            {cevaplar && (k.bayraklar.includes(`cevap:${k.hafta}:${kim}`) ? <small>Cevapladın.</small>
              : <div className="mt-2 flex flex-wrap gap-2">{cevaplar.map((c) => <button key={c[0]} className="btn !min-h-0 !py-2 text-sm" onClick={() => cevapla(kim, c)}>{c[0]}</button>)}</div>)}
          </div>
        </div>
      ))}
    </section>
  );
}
