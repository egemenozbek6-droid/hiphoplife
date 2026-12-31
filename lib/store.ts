import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEHIRLER, TURLER, sec, uygula } from "./engine";
import type { Gorunum, Karakter, Metrikler, Secenek, TurId } from "./types";

interface Oyun {
  karakter: Karakter | null; sonSonuc: string;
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
    if (!k || k.enerji < 1 || k.metrikler.para < -(h.etki.para ?? 0)) return st;
    const metrikler = uygula(k.metrikler, h.etki, TURLER.find((t) => t.id === k.tur));
    return { karakter: { ...k, metrikler, enerji: k.enerji - 1 }, sonSonuc: h.sonuc };
  }),
  haftaBitir: () => set((st) => {
    const k = st.karakter;
    if (!k) return st;
    const gelir = Math.round(k.metrikler.dinleyici * 0.08);
    return { karakter: { ...k, hafta: k.hafta + 1, enerji: 3, metrikler: uygula(k.metrikler, { para: gelir }) },
      sonSonuc: `Hafta bitti. Dinlemelerden ${gelir.toLocaleString("tr-TR")} ₺ yattı.` };
  }),
  karar: (id, s) => set((st) => st.karakter ? { karakter: sec(st.karakter, id, s), sonSonuc: s.sonuc } : st),
  sifirla: () => set({ karakter: null, sonSonuc: "" }),
}), { name: "rap-kariyer-v2" }));
