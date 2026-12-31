"use client";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import Hamleler from "./Hamleler";
import IZLER from "@/data/izler.json";
import Kariyer from "./Kariyer";
import Liste from "./Liste";
import { EKIPLER, SEHIRLER, TURLER, donem, uygunOlay } from "@/lib/engine";
import { useOyun } from "@/lib/store";
import type { Gorunum, Metrikler, TurId } from "@/lib/types";

const DONEM = { yeralti: "Yeraltı", yukselis: "Yükseliş", zirve: "Zirve" };
const TEN = ["#f1c7a3", "#d69c72", "#a86b45", "#6e422b"];
const UST = ["#1c1c24", "#d7263d", "#5b3fd1", "#1f8a5b", "#eeeeee"];
const kisa = (n: number) => n.toLocaleString("tr-TR", { notation: "compact", maximumFractionDigits: 1 });

function Fark({ v, eski }: { v: number; eski?: number }) {
  const d = eski === undefined ? 0 : v - eski;
  return d ? <dd className={`text-[11px] font-bold ${d > 0 ? "text-green-400" : "text-red-400"}`}>{d > 0 ? "▲ +" : "▼ "}{kisa(d)}</dd> : null;
}

export default function Sayfa() {
  const [onceki, setOnceki] = useState<Metrikler | null>(null);
  const { karakter: k, sonSonuc, basla, karar, haftaBitir, sifirla } = useOyun();
  const [hazir, setHazir] = useState(false);
  const [sekme, setSekme] = useState("Hikâye");
  const [f, setF] = useState({ ad: "", semt: "", sehir: "istanbul", tur: "trap" as TurId,
    gorunum: { ten: TEN[1], ust: UST[0], bas: "kapson", gozluk: false, zincir: true } as Gorunum });
  useEffect(() => setHazir(true), []);
  const sehir = SEHIRLER.find((s) => s.id === (k?.sehir ?? f.sehir))!;
  useEffect(() => { document.documentElement.style.setProperty("--neon", sehir.renk); }, [sehir]);
  useEffect(() => useOyun.subscribe((yeni, eski) => {
    if (yeni.karakter !== eski.karakter) setOnceki(eski.karakter?.metrikler ?? null);
  }), []);
  if (!hazir) return null;
  const olay = k && uygunOlay(k);
  const g = k?.gorunum ?? f.gorunum;
  const giy = (p: Partial<Gorunum>) => setF({ ...f, gorunum: { ...f.gorunum, ...p } });

  return (
    <main className="mx-auto w-full max-w-md space-y-3 px-3 pb-40 pt-3 md:max-w-xl">
      <h1 className="spray text-3xl">Yeraltından Zirveye</h1>
      <div className="sahne kart !p-0">
        <div className="duman" />
        <div className="absolute bottom-0 left-1/2 h-44 w-40 -translate-x-1/2"><Avatar g={g} /></div>
        {k && <p className="absolute left-3 top-3 font-black drop-shadow">{k.ad}<br /><span className="text-sm font-normal">{k.semt || sehir.ad}, hafta {k.hafta}</span></p>}
      </div>

      {!k ? (
        <div className="space-y-3">
          <input className="input" placeholder="Sahne adın" value={f.ad} onChange={(e) => setF({ ...f, ad: e.target.value })} />
          <input className="input" placeholder="Semt (istersen)" value={f.semt} onChange={(e) => setF({ ...f, semt: e.target.value })} />
          <select className="input" aria-label="Şehir" value={f.sehir} onChange={(e) => setF({ ...f, sehir: e.target.value })}>
            {SEHIRLER.map((s) => <option key={s.id} value={s.id}>{s.ad}</option>)}
          </select>
          <select className="input" aria-label="Tarz" value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as TurId })}>
            {TURLER.map((t) => <option key={t.id} value={t.id}>{t.ad}</option>)}
          </select>
          {([["Ten", TEN, "ten"], ["Üst", UST, "ust"]] as const).map(([ad, renkler, alan]) => (
            <div key={alan} className="flex items-center gap-3"><span className="w-10">{ad}</span>
              {renkler.map((r, i) => <button key={r} aria-label={`${ad} ${i + 1}`} aria-pressed={g[alan] === r} onClick={() => giy({ [alan]: r })} style={{ background: r }} className="h-10 w-10 rounded-full border-2 border-black aria-pressed:ring-4 aria-pressed:ring-neon" />)}
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <select className="input" aria-label="Baş" value={g.bas} onChange={(e) => giy({ bas: e.target.value as Gorunum["bas"] })}>
              <option value="kapson">Kapüşon</option><option value="bere">Bere</option><option value="sapka">Şapka</option><option value="sac">Saç</option>
            </select>
            <button className="btn" onClick={() => giy({ gozluk: !g.gozluk })}>Gözlük: {g.gozluk ? "var" : "yok"}</button>
            <button className="btn" onClick={() => giy({ zincir: !g.zincir })}>Zincir: {g.zincir ? "var" : "yok"}</button>
          </div>
          <button className="btn w-full" disabled={!f.ad.trim()} onClick={() => basla(f)}>Kariyere başla</button>
        </div>
      ) : (
        <>
          <dl className="sticky top-0 z-10 grid grid-cols-4 gap-1.5 bg-[#130d1f] py-2">
            {([["🎧 Dinleyici", k.metrikler.dinleyici], ["🔥 Respect", k.metrikler.respect], ["💸 Para", k.metrikler.para], ["🤝 Network", k.metrikler.network]] as const).map(([ad, v], i) => (
              <div key={ad} className="min-w-0 rounded-lg border-2 border-black bg-[#211834] p-1.5 text-center"><dt className="truncate text-[11px]">{ad}</dt><dd className="text-lg font-black text-neon">{kisa(v)}</dd><Fark v={v} eski={onceki?.[(["dinleyici", "respect", "para", "network"] as const)[i]]} /></div>
            ))}
          </dl>
          {sonSonuc && <p role="status" className="kart border-l-8 !border-l-neon">{sonSonuc}</p>}

          {sekme === "Hikâye" && (olay ? (
            <section className="kart space-y-4">
              <h2 className="spray text-2xl">{olay.baslik}</h2>
              <p>{olay.metin}</p>
              {olay.secenekler.map((s) => <button key={s.metin} className="btn block w-full" onClick={() => karar(olay.id, s)}>{s.metin}</button>)}
            </section>
          ) : <p className="kart">Bu haftalık olay yok. Hamleler sekmesinde çalış, sonra haftayı bitir.</p>)}

          {sekme === "Hamleler" && <Hamleler />}

          {sekme === "Kariyer" && <Kariyer />}

          {sekme === "Sahne" && (
            <section className="space-y-3">
              <h2 className="font-black">İzlerin (her hafta etkiler)</h2>
              {IZLER.filter((i) => k.bayraklar.includes(i.bayrak)).map((i) => <p key={i.bayrak} className="kart !p-3">{i.ad}</p>)}
              <p>Ekibin: {EKIPLER.find((e) => e.id === k.ekip)?.ad ?? "yok"}. Dönem: {DONEM[donem(k)]}.</p>
              <Liste />
              <button className="underline" onClick={sifirla}>Kariyeri sıfırla</button>
            </section>
          )}

          <button className="btn fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-1/2 z-10 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 !bg-neon !text-center text-black" onClick={() => { haftaBitir(); setSekme("Hikâye"); }}>Haftayı bitir</button>
          <nav className="fixed inset-x-0 bottom-0 flex border-t-2 border-black bg-[#211834] pb-[env(safe-area-inset-bottom)]">
            {["Hikâye", "Hamleler", "Kariyer", "Sahne"].map((s) => <button key={s} aria-current={sekme === s} onClick={() => setSekme(s)} className="flex-1 py-4 font-bold aria-[current=true]:bg-neon aria-[current=true]:text-black">{s}</button>)}
          </nav>
        </>
      )}
    </main>
  );
}
