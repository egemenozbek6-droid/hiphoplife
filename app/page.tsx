"use client";
import { useEffect, useState } from "react";
import { EKIPLER, SEHIRLER, TURLER, donem, uygunOlay } from "@/lib/engine";
import { useOyun } from "@/lib/store";
import type { TurId } from "@/lib/types";

const DONEM = { yeralti: "Yeraltı", yukselis: "Yükseliş", zirve: "Zirve" };

export default function Sayfa() {
  const { karakter: k, sonSonuc, basla, karar, sifirla } = useOyun();
  const [hazir, setHazir] = useState(false);
  const [f, setF] = useState({ ad: "", semt: "", sehir: "istanbul", tur: "trap" as TurId });
  useEffect(() => setHazir(true), []);
  const sehir = SEHIRLER.find((s) => s.id === (k?.sehir ?? f.sehir))!;
  useEffect(() => { document.documentElement.style.setProperty("--neon", sehir.renk); }, [sehir]);
  if (!hazir) return null;
  const olay = k && uygunOlay(k);

  return (
    <main className="mx-auto max-w-xl space-y-5 p-5">
      <h1 className="-rotate-2 text-4xl font-black italic text-neon">Yeraltından Zirveye</h1>
      {!k ? (
        <div className="space-y-3">
          <input className="input" placeholder="Sahne adın" value={f.ad} onChange={(e) => setF({ ...f, ad: e.target.value })} />
          <input className="input" placeholder="Semt (istersen)" value={f.semt} onChange={(e) => setF({ ...f, semt: e.target.value })} />
          <select className="input" aria-label="Şehir" value={f.sehir} onChange={(e) => setF({ ...f, sehir: e.target.value })}>
            {SEHIRLER.map((s) => <option key={s.id} value={s.id}>{s.ad}</option>)}
          </select>
          <p>{sehir.aciklama}</p>
          <select className="input" aria-label="Tarz" value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as TurId })}>
            {TURLER.map((t) => <option key={t.id} value={t.id}>{t.ad}</option>)}
          </select>
          <button className="btn w-full" disabled={!f.ad.trim()} onClick={() => basla(f)}>Kariyere başla</button>
        </div>
      ) : (
        <>
          <p>{k.ad}, {k.semt ? `${k.semt} / ` : ""}{sehir.ad}. Dönem: {DONEM[donem(k)]}. Ekip: {EKIPLER.find((e) => e.id === k.ekip)?.ad ?? "yok"}</p>
          <dl className="grid grid-cols-2 gap-2">
            {([["Aylık dinleyici", k.metrikler.dinleyici], ["Respect", k.metrikler.respect], ["Para (₺)", k.metrikler.para], ["Network", k.metrikler.network]] as const).map(([ad, v]) => (
              <div key={ad} className="bg-black/40 p-3"><dt className="text-sm opacity-70">{ad}</dt><dd className="text-2xl font-black text-neon">{v.toLocaleString("tr-TR")}</dd></div>
            ))}
          </dl>
          {sonSonuc && <p role="status" className="border-l-4 border-neon pl-3">{sonSonuc}</p>}
          {olay ? (
            <section className="space-y-3">
              <h2 className="text-2xl font-bold">{olay.baslik}</h2>
              <p>{olay.metin}</p>
              {olay.secenekler.map((s) => <button key={s.metin} className="btn block w-full" onClick={() => karar(olay.id, s)}>{s.metin}</button>)}
            </section>
          ) : <p>Şimdilik bu kadar kanka. Yeni olaylar data/olaylar.json dosyasına eklenecek.</p>}
          <button className="underline opacity-70" onClick={sifirla}>Kariyeri sıfırla</button>
        </>
      )}
    </main>
  );
}
