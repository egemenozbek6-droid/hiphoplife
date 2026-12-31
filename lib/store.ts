import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEHIRLER, sec, uygula } from "./engine";
import type { Karakter, Secenek, TurId } from "./types";

interface Oyun {
  karakter: Karakter | null; sonSonuc: string;
  basla: (g: { ad: string; sehir: string; semt: string; tur: TurId }) => void;
  karar: (olayId: string, s: Secenek) => void;
  sifirla: () => void;
}
export const useOyun = create<Oyun>()(persist((set) => ({
  karakter: null, sonSonuc: "",
  basla: (g) => {
    const bonus = SEHIRLER.find((s) => s.id === g.sehir)?.bonus ?? {};
    set({ sonSonuc: "", karakter: { ...g, rutbe: 0, bayraklar: [], gecmis: [],
      metrikler: uygula({ dinleyici: 120, respect: 0, para: 2000, network: 5 }, bonus) } });
  },
  karar: (id, s) => set((st) => st.karakter ? { karakter: sec(st.karakter, id, s), sonSonuc: s.sonuc } : st),
  sifirla: () => set({ karakter: null, sonSonuc: "" }),
}), { name: "rap-kariyer-v1" }));
