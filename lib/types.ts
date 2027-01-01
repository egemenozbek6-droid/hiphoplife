export type Metrik = "dinleyici" | "respect" | "para" | "network";
export type Metrikler = Record<Metrik, number>;
export type TurId = "trap" | "boombap" | "arabesk" | "deneysel" | "drill" | "poprap" | "melodik" | "conscious";
export interface Gorunum { ten: string; ust: string; bas: "kapson" | "bere" | "sapka" | "sac"; gozluk: boolean; zincir: boolean; basRenk?: string; }
export type Donem = "yeralti" | "yukselis" | "zirve";

export interface Sehir { id: string; ad: string; renk: string; aciklama: string; bonus: Partial<Metrikler>; }
/** carpan: kazançlar bu katsayıyla çarpılır (kayıplar aynen uygulanır) */
export interface MuzikTuru { id: TurId; ad: string; carpan: Partial<Metrikler>; }
export interface Ekip { id: string; ad: string; sehir: string; dusman: string; }

export interface Karakter {
  ad: string; sehir: string; semt?: string; tur: TurId;
  ekip?: string; rutbe: number; metrikler: Metrikler;
  bayraklar: string[];      // "ihanet", "label_imzali" gibi kalıcı izler
  gecmis: string[];
  gorunum: Gorunum; hafta: number; enerji: number; olayHafta: number;
  husumet?: number; son?: "olum" | "feat" | null; yapilan?: string[];
  meydan?: { isim: string; skor: number; son: number; raunt?: number; odul: number } | null;
  bekleyen?: [number, string, number, number, number][];
  yakinlik?: Record<string, number>; kapisma?: { isim: string; skor: number; son: number; raunt?: number } | null;
  hedef?: number; sehirFan?: Record<string, number>;
  sevgili?: { ad: string; bag: number } | null;
  parcalar?: { ad: string; skor: number; hafta: number; konu?: string }[];
}

export interface Kosul {
  donem?: Donem[]; sehir?: string[]; tur?: TurId[];
  ekipVar?: boolean; once?: string; hafta?: number; min?: Partial<Metrikler>; bayrak?: string;
}
export interface Secenek {
  yuzde?: boolean; bag?: number; sonra?: [number, string, number, number, number];
  metin: string; sonuc: string; etki: Partial<Metrikler>;
  turEtkisi?: Partial<Record<TurId, Partial<Metrikler>>>; // aynı karar, türe göre farklı sonuç
  ekipKatil?: string; rutbeArtisi?: number; bayrakEkle?: string;
  husumet?: number; olum?: number; olumSonuc?: string; bitis?: "feat";
}
export interface Olay { kim?: "emre" | "selin" | "tuna"; id: string; baslik: string; metin: string; kosul?: Kosul; secenekler: Secenek[]; }
