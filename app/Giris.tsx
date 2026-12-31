"use client";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { SEHIRLER, TURLER } from "@/lib/engine";
import { useOyun } from "@/lib/store";
import type { Gorunum, TurId } from "@/lib/types";

const TEN = ["#f1c7a3", "#d69c72", "#a86b45", "#6e422b"];
const UST = ["#1c1c24", "#d7263d", "#5b3fd1", "#1f8a5b", "#eeeeee"];
const BAS = { bere: "Bere", sapka: "Şapka", sac: "Saç" };
const TARZ: Record<TurId, string> = {
  trap: "Sert 808'ler, hızlı yükseliş.", drill: "Sokak işi, respect yüksek.", boombap: "Söz kral, saygı ağır basar.",
  arabesk: "Kalpten vurur, kitle büyük.", poprap: "Listeler ve para, sokak mesafeli.", melodik: "Akılda kalan nakaratlar.",
  deneysel: "Niş ama prestijli.", conscious: "Derdi olan sözler.",
};
const BASLIK = ["", "Nerelisin?", "Ne yapıyorsun?", "Tipini kur"];

export default function Giris() {
  const basla = useOyun((s) => s.basla);
  const [adim, setAdim] = useState(0);
  const [f, setF] = useState({ ad: "", semt: "", sehir: "istanbul", tur: "trap" as TurId,
    gorunum: { ten: TEN[1], ust: UST[1], bas: "bere", gozluk: true, zincir: true } as Gorunum });
  const g = f.gorunum;
  const giy = (p: Partial<Gorunum>) => setF({ ...f, gorunum: { ...g, ...p } });
  useEffect(() => { document.documentElement.style.setProperty("--neon", SEHIRLER.find((s) => s.id === f.sehir)!.renk); }, [f.sehir]);
  const secili = "aria-pressed:!bg-neon aria-pressed:!text-black";

  return (
    <div className="space-y-4">
      {(adim === 0 || adim === 3) && (
        <div className={`sahne kart !p-0 ${adim === 0 ? "!h-72" : ""}`}>
          <div className="duman" />
          <div className="absolute bottom-0 left-1/2 h-48 w-44 -translate-x-1/2"><Avatar g={g} /></div>
        </div>
      )}
      {adim === 0 ? (
        <>
          <p className="text-lg">Cebinde demo, kulağında beat. Mahalleden stadyuma giden yol senin kararlarınla çiziliyor.</p>
          <button className="btn w-full !bg-neon !text-center text-xl text-black" onClick={() => setAdim(1)}>Kariyerine başla</button>
        </>
      ) : (
        <>
          <div className="flex gap-2" aria-label={`Adım ${adim}/3`}>{[1, 2, 3].map((i) => <span key={i} className={`h-2 flex-1 rounded ${i <= adim ? "bg-neon" : "bg-white/20"}`} />)}</div>
          <h2 className="spray text-3xl">{BASLIK[adim]}</h2>
        </>
      )}
      {adim === 1 && (
        <>
          <input className="input" placeholder="Sahne adın" value={f.ad} onChange={(e) => setF({ ...f, ad: e.target.value })} />
          <input className="input" placeholder="Semt (istersen)" value={f.semt} onChange={(e) => setF({ ...f, semt: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            {SEHIRLER.map((s) => (
              <button key={s.id} aria-pressed={f.sehir === s.id} className={`btn ${secili}`} onClick={() => setF({ ...f, sehir: s.id })}>
                {s.ad}<span className="block text-xs font-normal">{s.aciklama}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {adim === 2 && (
        <div className="grid grid-cols-2 gap-3">
          {TURLER.map((t) => (
            <button key={t.id} aria-pressed={f.tur === t.id} className={`btn ${secili}`} onClick={() => setF({ ...f, tur: t.id })}>
              {t.ad}<span className="block text-xs font-normal">{TARZ[t.id]}</span>
            </button>
          ))}
        </div>
      )}
      {adim === 3 && (
        <>
          {([["Ten", TEN, "ten"], ["Üst", UST, "ust"], ["Bere", UST, "basRenk"]] as const).map(([ad, renkler, alan]) => (
            <div key={alan} className="flex items-center gap-2"><span className="w-11">{alan === "basRenk" ? "Başlık" : ad}</span>
              {renkler.map((r, i) => <button key={r} aria-label={`${ad} ${i + 1}`} aria-pressed={g[alan] === r} onClick={() => giy({ [alan]: r })} style={{ background: r }} className="h-10 w-10 rounded-full border-2 border-black aria-pressed:ring-4 aria-pressed:ring-neon" />)}
            </div>
          ))}
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(BAS) as (keyof typeof BAS)[]).map((b) => <button key={b} aria-pressed={g.bas === b} className={`btn !px-1 !text-center text-sm ${secili}`} onClick={() => giy({ bas: b })}>{BAS[b]}</button>)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button aria-pressed={g.gozluk} className={`btn ${secili}`} onClick={() => giy({ gozluk: !g.gozluk })}>Gözlük</button>
            <button aria-pressed={g.zincir} className={`btn ${secili}`} onClick={() => giy({ zincir: !g.zincir })}>Zincir</button>
          </div>
        </>
      )}
      {adim > 0 && (
        <div className="flex gap-3">
          <button className="btn" onClick={() => setAdim(adim - 1)}>Geri</button>
          <button className="btn flex-1 !text-center" disabled={adim === 1 && !f.ad.trim()} onClick={() => (adim < 3 ? setAdim(adim + 1) : basla(f))}>{adim < 3 ? "Devam" : "Sahneye çık"}</button>
        </div>
      )}
    </div>
  );
}
