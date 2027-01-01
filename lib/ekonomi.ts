// Ün büyüdükçe her şey pahalanır
const KADEME = [
  { sinir: 2000000, ad: "Süperstar", carpan: 15, gider: 120000 },
  { sinir: 500000, ad: "Yıldız", carpan: 8, gider: 30000 },
  { sinir: 150000, ad: "Tanınan", carpan: 4, gider: 6000 },
  { sinir: 20000, ad: "Yükselen", carpan: 2, gider: 800 },
  { sinir: 0, ad: "Yeraltı", carpan: 1, gider: 0 },
];
export const yumusak = (dinleyici: number) => 1 + (kademe(dinleyici).carpan - 1) / 2;
export const kademe = (dinleyici: number) => KADEME.find((k) => dinleyici >= k.sinir) ?? KADEME[4];
