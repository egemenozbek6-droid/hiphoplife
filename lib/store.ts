import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEHIRLER, TURLER, sec, uygula, husumetEkle } from "./engine";
import { HUSUMET } from "./tehlike";
import IZLER from "@/data/izler.json";
import type { Gorunum, Karakter, Metrikler, Secenek, TurId } from "./types";

export const UYUM: Record<TurId, string> = { trap: "Para", drill: "Sokak", boombap: "Sokak", arabesk: "Aşk", poprap: "Aşk", melodik: "Aşk", deneysel: "Protest", conscious: "Protest" };

interface Oyun {
  karakter: Karakter | null; sonSonuc: string;
  parcaCikar: (p: { ad: string; kalite: number; ucret: number; konu: string; mod: string; pr: number; hedef: string }) => void;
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
    const akis = (k.parcalar ?? []).reduce((t, p) => t + (p.skor * 30) / (k.hafta - p.hafta + 1) ** 2, 0);
    const dinleyici = Math.round(akis - k.metrikler.dinleyici * 0.04);
    const izler = IZLER.filter((i) => k.bayraklar.includes(i.bayrak));
    const yandi = !!k.meydan && k.hafta >= k.meydan.son;
    const acik = izler.reduce((t, i) => t + (i.etki.para ?? 0), k.metrikler.para + gelir) < 0;
    const pasif = izler.reduce((m, i) => uygula(m, i.etki), uygula(k.metrikler, { para: gelir, dinleyici }));
    return { karakter: { ...k, hafta: k.hafta + 1, enerji: 5, yapilan: [], sevgili: k.sevgili && k.sevgili.bag > 10 ? { ...k.sevgili, bag: k.sevgili.bag - 8 } : null, meydan: yandi ? null : k.meydan, husumet: husumetEkle(k, -3), metrikler: uygula(pasif, { respect: (acik ? -8 : 0) + (yandi ? -5 : 0) }) },
      sonSonuc: `Hafta bitti. Dinlemelerden ${gelir.toLocaleString("tr-TR")} ₺ yattı.${acik ? " Maaşları ödeyemedin, adın çıktı." : ""}` };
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
    const ilham = Math.round(Math.random() * 25);
    const skor = Math.max(5, Math.min(100, p.kalite * 10 + (uyum ? 10 : 0) + deneyim + ilham - tekrar));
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
    return {
      karakter: { ...k, metrikler, enerji: k.enerji - 1, meydan: kazandi ? null : m, husumet: husumetEkle(k, diss ? 25 : 0),
        parcalar: [{ ad: p.ad, skor, hafta: k.hafta, konu: p.konu }, ...gecmisP] },
      sonSonuc: `"${p.ad}" yayında: ${skor}/100 (prodüksiyon ${p.kalite * 10}, konu ${uyum ? 10 : 0}, deneyim ${deneyim}, ilham ${ilham}${tekrar ? `, tekrar -${tekrar}` : ""}).${diss ? ` ${p.hedef} hedefte, ortalık ${tuttu ? "senden yana" : "seninle dalga geçiyor"}.` : ""}${kazandi ? ` Meydan okuma tamam: ${m!.isim} ile feat geldi!` : ""}`,
    };
  }),
  karar: (id, s) => set((st) => st.karakter ? (() => { const karakter = sec(st.karakter, id, s); return { karakter, sonSonuc: karakter.son === "olum" ? s.olumSonuc! : s.sonuc }; })() : st),
  sifirla: () => set({ karakter: null, sonSonuc: "" }),
}), { name: "rap-kariyer-v2" }));
