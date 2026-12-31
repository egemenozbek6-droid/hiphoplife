import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEHIRLER, TURLER, sec, uygula, husumetEkle } from "./engine";
import { HUSUMET } from "./tehlike";
import IZLER from "@/data/izler.json";
import type { Gorunum, Karakter, Metrikler, Secenek, TurId } from "./types";

export const UYUM: Record<TurId, string> = { trap: "Para", drill: "Sokak", boombap: "Sokak", arabesk: "Aşk", poprap: "Aşk", melodik: "Aşk", deneysel: "Protest", conscious: "Protest" };

interface Oyun {
  karakter: Karakter | null; sonSonuc: string;
  parcaCikar: (p: { ad: string; kalite: number; ucret: number; konu: string }) => void;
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
    set({ sonSonuc: "", karakter: { ...g, rutbe: 0, bayraklar: [], gecmis: [], hafta: 1, enerji: 3, olayHafta: 0,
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
    const acik = izler.reduce((t, i) => t + (i.etki.para ?? 0), k.metrikler.para + gelir) < 0;
    const pasif = izler.reduce((m, i) => uygula(m, i.etki), uygula(k.metrikler, { para: gelir, dinleyici }));
    return { karakter: { ...k, hafta: k.hafta + 1, enerji: 3, yapilan: [], husumet: husumetEkle(k, -3), metrikler: acik ? uygula(pasif, { respect: -8 }) : pasif },
      sonSonuc: `Hafta bitti. Dinlemelerden ${gelir.toLocaleString("tr-TR")} ₺ yattı.${acik ? " Maaşları ödeyemedin, adın çıktı." : ""}` };
  }),
  parcaCikar: (p) => set((st) => {
    const k = st.karakter;
    if (!k || k.enerji < 1 || k.metrikler.para < p.ucret) return st;
    const uyum = UYUM[k.tur] === p.konu;
    const skor = Math.max(5, Math.min(100, Math.round(p.kalite * 18 + (uyum ? 25 : 0) + k.metrikler.respect / 5 + Math.random() * 25)));
    const bikkinlik = [1, 0.4, 0.15][(k.parcalar ?? []).filter((x) => x.hafta === k.hafta).length] ?? 0.15;
    const metrikler = uygula(k.metrikler, {
      para: -p.ucret, dinleyici: (skor * skor * p.kalite * 0.2 + k.metrikler.dinleyici * skor / 5000) * bikkinlik,
      respect: skor < 40 ? -4 : Math.round((p.konu === "Sokak" || p.konu === "Protest" ? 3 : 1) * bikkinlik),
    }, TURLER.find((t) => t.id === k.tur));
    return { karakter: { ...k, metrikler, enerji: k.enerji - 1, parcalar: [{ ad: p.ad, skor, hafta: k.hafta }, ...(k.parcalar ?? [])] },
      sonSonuc: `"${p.ad}" yayında. Skor ${skor}/100. ${uyum ? "Konu tarzına cuk oturdu." : "Konu tarzınla tam uyuşmadı."}` };
  }),
  karar: (id, s) => set((st) => st.karakter ? (() => { const karakter = sec(st.karakter, id, s); return { karakter, sonSonuc: karakter.son === "olum" ? s.olumSonuc! : s.sonuc }; })() : st),
  sifirla: () => set({ karakter: null, sonSonuc: "" }),
}), { name: "rap-kariyer-v2" }));
