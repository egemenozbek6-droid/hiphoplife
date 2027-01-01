import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEHIRLER, TURLER, sec, uygula, husumetEkle } from "./engine";
import { HUSUMET } from "./tehlike";
import veri from "@/data/dinleyici.json";
import IZLER from "@/data/izler.json";
import { kademe } from "@/lib/ekonomi";
import sahne from "@/data/sahne.json";
import type { Gorunum, Karakter, Metrikler, Secenek, TurId } from "./types";

// Kapışma çağrısı: dinleyici arttıkça daha büyük isimler gelir
export const RAPCILER = [...new Set((sahne as [string, string[]][]).filter(([g]) => g !== "Prodüktörler" && g !== "DJ'ler").flatMap(([, x]) => x))];
const havuz = (dinleyici: number) => (sahne as [string, string[]][])
  .filter(([g]) => (dinleyici < 150000 ? ["Yeni nesil"] : dinleyici < 1000000 ? ["Orta kuşak", "Kadın rapçiler"] : ["Eski okul", "Ana akım"]).includes(g))
  .flatMap(([, x]) => x);

export const STUDYOLAR: [string, number][] = [["Yatak odası", 0], ["Semt stüdyosu", 25000], ["Kendi stüdyon", 300000], ["Label stüdyosu", 2500000]];
// al:studyo eski kayıtlardaki "ev stüdyosu": 1. seviye sayılır
export const studyoSeviye = (b: string[]) => [3, 2, 1].find((i) => b.includes(`st:${i}`)) ?? (b.includes("al:studyo") ? 1 : 0);

export const UYUM: Record<TurId, string> = { trap: "Para", drill: "Sokak", boombap: "Sokak", arabesk: "Aşk", poprap: "Aşk", melodik: "Aşk", deneysel: "Protest", conscious: "Protest" };

interface Oyun {
  karakter: Karakter | null; sonSonuc: string;
  parcaCikar: (p: { ad: string; kalite: number; ucret: number; konu: string; mod: string; pr: number; hedef: string; ritim: number }) => void;
  basla: (g: { ad: string; sehir: string; semt: string; tur: TurId; gorunum: Gorunum }) => void;
  hamle: (h: { ad: string; etki: Partial<Metrikler>; sonuc: string }) => void;
  haftaBitir: () => void;
  karar: (olayId: string, s: Secenek) => void;
  sifirla: () => void;
}
export const useOyun = create<Oyun>()(persist((set) => ({
  karakter: null, sonSonuc: "",
  basla: (g) => {
    const bonus = SEHIRLER.find((s) => s.id === g.sehir)?.bonus ?? {};
    set({ sonSonuc: "", karakter: { ...g, rutbe: 0, bayraklar: [], gecmis: [], hafta: 1, enerji: 5, olayHafta: 0,
      metrikler: uygula({ dinleyici: 120, respect: 0, para: 2000, network: 5 }, bonus) } });
  },
  hamle: (h) => set((st) => {
    const k = st.karakter;
    if (!k || k.enerji < 1 || k.yapilan?.includes(h.ad) || (h.etki.para ?? 0) < 0 && k.metrikler.para + (h.etki.para ?? 0) < 0) return st;
    const metrikler = uygula(k.metrikler, h.etki, TURLER.find((t) => t.id === k.tur));
    return { karakter: { ...k, metrikler, enerji: k.enerji - 1, yapilan: [...(k.yapilan ?? []), h.ad], husumet: husumetEkle(k, HUSUMET[h.ad]) }, sonSonuc: h.sonuc };
  }),
  haftaBitir: () => set((st) => {
    const k = st.karakter;
    if (!k) return st;
    const gelir = Math.round(k.metrikler.dinleyici * 0.08);
    const { gider } = kademe(k.metrikler.dinleyici);
    const akis = (k.parcalar ?? []).reduce((t, p) => t + (p.skor * 30) / (k.hafta - p.hafta + 1) ** 2, 0);
    const dinleyici = Math.round(akis - k.metrikler.dinleyici * 0.04);
    const izler = IZLER.filter((i) => k.bayraklar.includes(i.bayrak));
    const yandi = !!k.meydan && k.hafta >= k.meydan.son;
    const acik = izler.reduce((t, i) => t + (i.etki.para ?? 0), k.metrikler.para + gelir) < 0;
    const pasif = izler.reduce((m, i) => uygula(m, i.etki), uygula(k.metrikler, { para: gelir - gider, dinleyici }));
    const h = k.hafta + 1;
    let son = uygula(pasif, { respect: (acik ? -8 : 0) + (yandi ? -5 : 0) });
    const haber: string[] = [];
    const yuzde = (d: number, r: number, p: number) => { son = uygula({ ...son, dinleyici: Math.round(son.dinleyici * (1 + d / 100)), para: Math.round(son.para * (1 + p / 100)) }, { respect: r }); };
    for (const [t, metin, d, r, p] of k.bekleyen ?? []) if (t <= h) { yuzde(d, r, p); haber.push(metin); }
    let hedef = k.hedef ?? Math.max(5000, Math.round(k.metrikler.dinleyici * 1.25));
    if (h % 13 === 0) {
      const tuttu = son.dinleyici >= hedef;
      yuzde(tuttu ? 10 : -15, tuttu ? 8 : -10, tuttu ? 20 : 0);
      haber.push(tuttu ? "Sezon hedefi tuttu!" : "Sezon hedefi kaçtı, gözden düştün.");
      hedef = Math.round(son.dinleyici * 1.3);
    }
    let kapisma = k.kapisma;
    if (kapisma && h > kapisma.son) { yuzde(-8, -8, 0); haber.push(`${kapisma.isim} kapışmasına parça yetiştiremedin.`); kapisma = null; }
    if (!kapisma && h % 4 === 0) {
      const liste = havuz(son.dinleyici);
      const isim = liste[Math.floor(Math.random() * liste.length)];
      const skor = Math.min(85, 45 + Math.floor(h / 4) * 3 + Math.round(Math.random() * 10));
      kapisma = { isim, skor, son: h + 2, raunt: 1 };
      haber.push(`${isim} ile diss kapışması açıldı. ${kapisma.son}. haftaya kadar ona ${skor}+ skorlu diss çıkar.`);
    }
    if (k.bayraklar.includes("label")) son = { ...son, para: son.para + k.bayraklar.filter((b) => b.startsWith("imza:")).length * 60000 };
    return { karakter: { ...k, hedef, kapisma, bekleyen: (k.bekleyen ?? []).filter((x) => x[0] > h), hafta: h, enerji: 5, yapilan: [], sevgili: k.sevgili && k.sevgili.bag > 10 ? { ...k.sevgili, bag: k.sevgili.bag - 8 } : null, meydan: yandi ? null : k.meydan, husumet: husumetEkle(k, -3), metrikler: son },
      sonSonuc: `Hafta bitti. Dinlemelerden ${gelir.toLocaleString("tr-TR")} ₺ yattı, ${gider.toLocaleString("tr-TR")} ₺ ekip ve yaşam masrafı çıktı.${acik ? " Maaşları ödeyemedin, adın çıktı." : ""} ${haber.join(" ")}` };
  }),
  parcaCikar: (p) => set((st) => {
    const k = st.karakter;
    const gecmisP = k?.parcalar ?? [];
    const masraf = p.ucret + p.pr;
    if (!k || k.enerji < 1 || k.metrikler.para < masraf || gecmisP.some((x) => x.hafta === k.hafta)) return st;
    const diss = p.mod === "Diss";
    const uyum = UYUM[k.tur] === p.konu;
    const tekrar = gecmisP.slice(0, 2).filter((x) => x.konu === p.konu).length * 6;
    const deneyim = Math.min(25, Math.round(gecmisP.length * 1.2));
    const ilham = p.ritim;
    const oda = studyoSeviye(k.bayraklar) * 5;
    const skor = Math.max(5, Math.min(100, p.kalite * 10 + (uyum ? 10 : 0) + deneyim + ilham + oda - tekrar));
    const tuttu = skor >= 60;
    const kanca = p.mod === "Kulüp hiti" ? 1.4 : diss ? 1.6 : p.mod === "Duygusal" ? 1.2 : 1;
    const reklam = p.pr >= 100000 ? 2.2 : p.pr ? 1.5 : 1;
    const m = k.meydan;
    const kazandi = !!m && k.hafta <= m.son && skor >= m.skor;
    const metrikler = uygula(k.metrikler, {
      para: -masraf,
      dinleyici: (skor * skor * 6 + k.metrikler.dinleyici * skor / 2000) * kanca * reklam + (kazandi ? m!.odul : 0),
      respect: (diss ? (tuttu ? 8 : -12) : p.mod === "Kulüp hiti" ? -2 : skor < 40 ? -4 : 2) + (kazandi ? 8 : 0),
      network: diss ? -6 : 0,
    }, TURLER.find((t) => t.id === k.tur));
    const kp = k.kapisma;
    const yendi = !!kp && diss && p.hedef === kp.isim && skor >= kp.skor;
    const raunt = kp?.raunt ?? 1;
    const devam = yendi && raunt < 3 && Math.random() < 0.6;
    const sonraki = devam ? { isim: kp!.isim, skor: Math.min(95, kp!.skor + 8), son: k.hafta + 2, raunt: raunt + 1 } : null;
    if (kp && yendi) { metrikler.dinleyici = Math.round(metrikler.dinleyici * 1.15); metrikler.respect = Math.min(100, metrikler.respect + 10); }
    return {
      karakter: { ...k, metrikler, kapisma: yendi ? sonraki : kp, enerji: k.enerji - 1, meydan: kazandi ? null : m, husumet: husumetEkle(k, diss ? 25 : 0),
        parcalar: [{ ad: p.ad, skor, hafta: k.hafta, konu: p.konu }, ...gecmisP] },
      sonSonuc: `"${p.ad}" yayında: ${skor}/100 (prodüksiyon ${p.kalite * 10}, konu ${uyum ? 10 : 0}, deneyim ${deneyim}, ritim ${ilham}, stüdyo ${oda}${tekrar ? `, tekrar -${tekrar}` : ""}).${diss ? ` ${p.hedef} hedefte, ortalık ${tuttu ? "senden yana" : "seninle dalga geçiyor"}.` : ""}${kazandi ? ` Meydan okuma tamam: ${m!.isim} ile feat geldi!` : ""}${yendi ? (devam ? ` ${raunt}. raunt senin. ${kp!.isim} kapışması sürüyor: sıradaki hedef ${sonraki!.skor}+.` : ` ${kp!.isim} kapışmasını aldın!`) : ""}`,
    };
  }),
  karar: (id, s) => set((st) => st.karakter ? (() => { const karakter = sec(st.karakter, id, s); return { karakter, sonSonuc: karakter.son === "olum" ? s.olumSonuc! : s.sonuc }; })() : st),
  sifirla: () => set({ karakter: null, sonSonuc: "" }),
}), { name: "rap-kariyer-v2" }));
