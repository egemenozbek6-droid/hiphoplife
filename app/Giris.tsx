"use client";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { SEHIRLER, TURLER } from "@/lib/engine";
import { useOyun } from "@/lib/store";
import type { Gorunum, TurId } from "@/lib/types";

const TARZ: Record<TurId, string> = {
  trap: "Sert 808'ler, hızlı yükseliş.", drill: "Sokak işi, respect yüksek.", boombap: "Söz kral, saygı ağır basar.",
  arabesk: "Kalpten vurur, kitle büyük.", poprap: "Listeler ve para, sokak mesafeli.", melodik: "Akılda kalan nakaratlar.",
  deneysel: "Niş ama prestijli.", conscious: "Derdi olan sözler.",
};
const BASLIK = ["", "Nerelisin?", "Ne yapıyorsun?", "Sahneye hazır mısın?"];

export default function Giris() {
  const basla = useOyun((s) => s.basla);
  const [adim, setAdim] = useState(0);
  const [f, setF] = useState({ ad: "", semt: "", sehir: "istanbul", tur: "trap" as TurId,
    gorunum: { ten: "#d69c72", ust: "#d7263d", bas: "bere", gozluk: true, zincir: true } as Gorunum });
  useEffect(() => { document.documentElement.style.setProperty("--neon", SEHIRLER.find((s) => s.id === f.sehir)!.renk); }, [f.sehir]);
  const secili = "aria-pressed:!bg-neon aria-pressed:!text-black";

  return (
    <div className="space-y-4">
      {(adim === 0 || adim === 3) && (
        <div style={{ backgroundImage: "url(/bg/bg-1.webp)" }} className={`sahne foto kart !p-0 ${adim === 0 ? "!h-72" : ""}`}>
          <div className="absolute bottom-0 left-1/2 h-48 w-44 -translate-x-1/2"><Avatar /></div>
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
      {adim === 3 && <p>Tarzın ün kazandıkça değişecek: kapüşonludan altın zincirli ceketliye.</p>}
      {adim > 0 && (
        <div className="flex gap-3">
          <button className="btn" onClick={() => setAdim(adim - 1)}>Geri</button>
          <button className="btn flex-1 !text-center" disabled={adim === 1 && !f.ad.trim()} onClick={() => (adim < 3 ? setAdim(adim + 1) : basla(f))}>{adim < 3 ? "Devam" : "Sahneye çık"}</button>
        </div>
      )}
    </div>
  );
}
