import sehirler from "@/data/sehirler.json";
import turler from "@/data/turler.json";
import ekipler from "@/data/ekipler.json";
import olaylar from "@/data/olaylar.json";
import ikilem from "@/data/ikilem.json";
import mafya from "@/data/mafya.json";
import tehlike from "@/data/tehlike.json";
import { HUSUMET, SINIR } from "./tehlike";
import type { Donem, Ekip, Karakter, Metrik, Metrikler, MuzikTuru, Olay, Secenek, Sehir } from "./types";

export const SEHIRLER = sehirler as Sehir[];
export const TURLER = turler as MuzikTuru[];
export const EKIPLER = ekipler as Ekip[];
export const OLAYLAR = [...olaylar, ...tehlike, ...mafya, ...ikilem] as unknown as Olay[];
export const husumetEkle = (k: Karakter, v = 0) => Math.max(0, Math.min(100, (k.husumet ?? 0) + v));

export const donem = (k: Karakter): Donem =>
  k.metrikler.dinleyici >= 3_000_000 ? "zirve" : k.metrikler.dinleyici >= 100_000 ? "yukselis" : "yeralti";

export function uygunOlay(k: Karakter): Olay | undefined {
  if ((k.husumet ?? 0) >= SINIR && k.olayHafta !== k.hafta) return OLAYLAR.find((o) => o.id === tehlike[k.hafta % tehlike.length].id);
  if (k.metrikler.dinleyici >= 500_000 && k.hafta % 5 === 0 && k.olayHafta !== k.hafta) {
    const baski = OLAYLAR.find((o) => o.id.startsWith("mf_") && !k.gecmis.includes(o.id));
    if (baski) return baski;
  }
  const havuz = OLAYLAR.filter((o) => {
    const c = o.kosul ?? {};
    return !o.id.startsWith("th_") && !o.id.startsWith("mf_") && !o.id.startsWith("ik_") && !k.gecmis.includes(o.id)
      && (!c.donem || c.donem.includes(donem(k)))
      && (!c.sehir || c.sehir.includes(k.sehir))
      && (!c.tur || c.tur.includes(k.tur))
      && (c.ekipVar === undefined || c.ekipVar === !!k.ekip)
      && (!c.bayrak || k.bayraklar.includes(c.bayrak))
      && (!c.once || k.gecmis.includes(c.once))
      && (!c.hafta || k.hafta >= c.hafta)
      && Object.entries(c.min ?? {}).every(([m, v]) => k.metrikler[m as Metrik] >= v!);
  });
  // Koşullar sağlandığı sürece sıra rastgele değil, geçmişe göre değişir: yenilemede aynı olay kalır.
  const oncelik = (o: Olay) => (o.kosul?.bayrak ? 2 : o.id.startsWith("r_") ? 1 : 0);
  const devam = havuz.find((o) => o.kim) ?? havuz.find((o) => o.kosul?.bayrak);
  if (devam && k.olayHafta !== k.hafta) return devam;
  if (k.olayHafta !== k.hafta && (k.hafta % 2 === 0 || !havuz.length)) {
    const kac = (id: string) => k.gecmis.filter((x) => x === id).length;
    const d = k.metrikler.dinleyici;
    const uygun = ikilem.filter((o: { min?: number; max?: number; ask?: boolean }) => d >= (o.min ?? 0) && d < (o.max ?? Infinity) && (!o.ask || !!k.sevgili)).sort((a, b) => kac(a.id) - kac(b.id));
    return OLAYLAR.find((o) => o.id === uygun[0]?.id);
  }
  havuz.sort((a, b) => oncelik(b) - oncelik(a));
  if (havuz[0] && oncelik(havuz[0]) && k.olayHafta !== k.hafta) return havuz[0];
  if (havuz[0]?.kosul?.bayrak && k.olayHafta !== k.hafta) return havuz[0];
  return k.olayHafta === k.hafta ? undefined : havuz[(k.gecmis.length * 7) % (havuz.length || 1)];
}

export function uygula(m: Metrikler, etki: Partial<Metrikler>, tur?: MuzikTuru): Metrikler {
  const yeni = { ...m };
  for (const [key, v] of Object.entries(etki) as [Metrik, number][]) {
    const yavas = key === "dinleyici" ? 0.4 : key === "para" ? 0.5 : 1; // tempo ayarı
    const kat = v > 0 ? (tur?.carpan[key] ?? 1) * yavas : 1;
    yeni[key] = Math.round(yeni[key] + v * kat);
  }
  yeni.dinleyici = Math.max(0, yeni.dinleyici);
  yeni.para = Math.max(0, yeni.para);
  yeni.respect = Math.max(-100, Math.min(100, yeni.respect));
  yeni.network = Math.max(0, Math.min(100, yeni.network));
  return yeni;
}

export function sec(k: Karakter, olayId: string, s: Secenek): Karakter {
  const tur = TURLER.find((t) => t.id === k.tur);
  const e = s.etki;
  let metrikler = s.yuzde
    ? uygula({ ...k.metrikler, dinleyici: Math.round(k.metrikler.dinleyici * (1 + (e.dinleyici ?? 0) / 100)), para: Math.round(k.metrikler.para * (1 + (e.para ?? 0) / 100)) }, { respect: e.respect, network: e.network })
    : uygula(k.metrikler, e, tur);
  metrikler = uygula(metrikler, s.turEtkisi?.[k.tur] ?? {});
  const anahtar = `${olayId}:${OLAYLAR.find((o) => o.id === olayId)?.secenekler.findIndex((x) => x.metin === s.metin)}`;
  const oldu = Math.random() < (s.olum ?? 0);
  return {
    ...k, metrikler,
    sevgili: s.bag && k.sevgili ? (k.sevgili.bag + s.bag <= 0 ? null : { ...k.sevgili, bag: Math.min(100, k.sevgili.bag + s.bag) }) : k.sevgili,
    bekleyen: s.sonra ? [...(k.bekleyen ?? []), [k.hafta + s.sonra[0], s.sonra[1], s.sonra[2], s.sonra[3], s.sonra[4]]] : k.bekleyen,
    husumet: husumetEkle(k, (HUSUMET[anahtar] ?? 0) + (s.husumet ?? 0)),
    son: oldu ? "olum" : s.bitis ?? k.son,
    ekip: s.ekipKatil ?? k.ekip,
    rutbe: k.rutbe + (s.rutbeArtisi ?? 0),
    bayraklar: [...k.bayraklar, anahtar, ...(s.bayrakEkle ? [s.bayrakEkle] : [])],
    gecmis: [...k.gecmis, olayId], olayHafta: k.hafta,
  };
}
