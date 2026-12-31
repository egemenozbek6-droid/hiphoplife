import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEHIRLER, TURLER, sec, uygula } from "./engine";
import IZLER from "@/data/izler.json";
import type { Gorunum, Karakter, Metrikler, Secenek, TurId } from "./types";

export const UYUM: Record<TurId, string> = { trap: "Para", drill: "Sokak", boombap: "Sokak", arabesk: "Aşk", poprap: "Aşk", melodik: "Aşk", deneysel: "Protest", conscious: "Protest" };

interface Oyun {
  karakter: Karakter | null; sonSonuc: string;
  parcaCikar: (p: { ad: string; kalite: number; ucret: number; konu: string }) => void;
  basla: (g: { ad: string; sehir: string; semt: string; tur: TurId; gorunum: Gorunum }) => void;
  hamle: (h: { etki: Partial<Metrikler>; sonuc: string }) => void;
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
    if (!k || k.enerji < 1 || (h.etki.para ?? 0) < 0 && k.metrikler.para + (h.etki.para ?? 0) < 0) return st;
    const metrikler = uygula(k.metrikler, h.etki, TURLER.find((t) => t.id === k.tur));
    return { karakter: { ...k, metrikler, enerji: k.enerji - 1 }, sonSonuc: h.sonuc };
  }),
  haftaBitir: () => set((st) => {
    const k = st.karakter;
    if (!k) return st;
    const gelir = Math.round(k.metrikler.dinleyici * 0.08);
    const akis = (k.parcalar ?? []).reduce((t, p) => t + (p.skor * 30) / (k.hafta - p.hafta + 1), 0);
    const dinleyici = Math.round(akis - k.metrikler.dinleyici * 0.04);
    const izler = IZLER.filter((i) => k.bayraklar.includes(i.bayrak));
    const pasif = izler.reduce((m, i) => uygula(m, i.etki), uygula(k.metrikler, { para: gelir, dinleyici }));
    return { karakter: { ...k, hafta: k.hafta + 1, enerji: 3, metrikler: pasif },
      sonSonuc: `Hafta bitti. Dinlemelerden ${gelir.toLocaleString("tr-TR")} ₺ yattı.` };
  }),
  parcaCikar: (p) => set((st) => {
    const k = st.karakter;
    if (!k || k.enerji < 1 || k.metrikler.para < p.ucret) return st;
    const uyum = UYUM[k.tur] === p.konu;
    const skor = Math.max(5, Math.min(100, Math.round(p.kalite * 18 + (uyum ? 25 : 0) + k.metrikler.respect / 5 + Math.random() * 25)));
    const metrikler = uygula(k.metrikler, {
      para: -p.ucret, dinleyici: skor * skor * p.kalite * 0.4 + k.metrikler.dinleyici * skor / 1500,
      respect: skor < 40 ? -4 : p.konu === "Sokak" || p.konu === "Protest" ? 5 : 2,
    }, TURLER.find((t) => t.id === k.tur));
    return { karakter: { ...k, metrikler, enerji: k.enerji - 1, parcalar: [{ ad: p.ad, skor, hafta: k.hafta }, ...(k.parcalar ?? [])] },
      sonSonuc: `"${p.ad}" yayında. Skor ${skor}/100. ${uyum ? "Konu tarzına cuk oturdu." : "Konu tarzınla tam uyuşmadı."}` };
  }),
  karar: (id, s) => set((st) => st.karakter ? { karakter: sec(st.karakter, id, s), sonSonuc: s.sonuc } : st),
  sifirla: () => set({ karakter: null, sonSonuc: "" }),
}), { name: "rap-kariyer-v2" }));
