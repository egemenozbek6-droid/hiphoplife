"use client";
import { useEffect, useState } from "react";
import Dunya from "./Dunya";
import { ARABALAR, Araba } from "./Garaj";
import Ask from "./Ask";
import Avatar from "./Avatar";
import Giris from "./Giris";
import Hamleler from "./Hamleler";
import IZLER from "@/data/izler.json";
import Kariyer from "./Kariyer";
import Liste from "./Liste";
import { EKIPLER, SEHIRLER, donem, uygunOlay } from "@/lib/engine";
import { SINIR } from "@/lib/tehlike";
import { useOyun } from "@/lib/store";
import type { Metrikler } from "@/lib/types";

const DONEM = { yeralti: "Yeraltı", yukselis: "Yükseliş", zirve: "Zirve" };
const kisa = (n: number) => n.toLocaleString("tr-TR", { notation: "compact", maximumFractionDigits: 1 });

function Fark({ v, eski }: { v: number; eski?: number }) {
  const d = eski === undefined ? 0 : v - eski;
  return d ? <dd className={`text-[11px] font-bold ${d > 0 ? "text-green-400" : "text-red-400"}`}>{d > 0 ? "▲ +" : "▼ "}{kisa(d)}</dd> : null;
}

export default function Sayfa() {
  const [onceki, setOnceki] = useState<Metrikler | null>(null);
  const { karakter: k, sonSonuc, karar, haftaBitir, sifirla } = useOyun();
  const [hazir, setHazir] = useState(false);
  const [sekme, setSekme] = useState("Hikâye");
  useEffect(() => setHazir(true), []);
  const sehir = SEHIRLER.find((s) => s.id === (k?.sehir ?? "istanbul"))!;
  useEffect(() => { document.documentElement.style.setProperty("--neon", sehir.renk); }, [sehir]);
  useEffect(() => useOyun.subscribe((yeni, eski) => {
    if (yeni.karakter !== eski.karakter) setOnceki(eski.karakter?.metrikler ?? null);
  }), []);
  if (!hazir) return null;
  const olay = k && uygunOlay(k);

  return (
    <main className="mx-auto w-full max-w-md space-y-3 px-3 pb-40 pt-3 md:max-w-xl">
      <h1 className="spray text-3xl">Yeraltından Zirveye</h1>
      {k && (
      <div className="sahne kart !p-0">
        <div className="duman" />
        <div className="absolute bottom-1 left-1 flex w-1/3 flex-col-reverse">{ARABALAR.filter(([b]) => k.bayraklar.includes(b)).slice(-3).map(([b, , , renk]) => <Araba key={b} renk={renk} />)}</div>
        <div className="absolute bottom-0 left-1/2 h-44 w-40 -translate-x-1/2"><Avatar g={k.gorunum} seviye={k.metrikler.dinleyici >= 500000 ? 3 : k.metrikler.dinleyici >= 20000 ? 2 : 1} /></div>
        {k.sevgili && <div className="absolute bottom-0 right-1 h-32 w-28"><Avatar g={{ ten: "#d9a074", ust: "#e0457b", bas: "sac", gozluk: false, zincir: false }} /><p className="absolute -top-4 w-full text-center text-sm font-bold">{k.sevgili.ad} ❤ {k.sevgili.bag >= 90 ? "nişanlı" : k.sevgili.bag >= 65 ? "ilişki" : "flört"}</p></div>}
        <p className="absolute right-3 top-3 text-3xl" aria-label="Sahip olduklarım">{[["al:villa", "🏰"], ["al:ev", "🏠"]].filter(([b]) => k.bayraklar.includes(b)).map(([, e]) => e).join(" ")}</p>
        <p className="absolute left-3 top-3 font-black drop-shadow">{k.ad}<br /><span className="text-sm font-normal">{k.semt || sehir.ad}, hafta {k.hafta}</span></p>
      </div>
      )}

      {!k ? <Giris /> : k.son ? (
        <section className={`kart space-y-3 ${k.son === "olum" ? "!border-red-600" : "!border-neon"}`}>
          <h2 className="spray text-3xl">{k.son === "olum" ? "Öldürüldün" : "Zirvedesin"}</h2>
          <p>{sonSonuc}</p>
          <p>{k.ad}: {k.hafta} hafta, {k.parcalar?.length ?? 0} parça, {kisa(k.metrikler.dinleyici)} dinleyici, respect {k.metrikler.respect}.</p>
          {k.son === "feat" && <button className="btn w-full" onClick={() => useOyun.setState({ karakter: { ...k, son: null } })}>Kariyere devam et</button>}
          <button className="btn w-full" onClick={() => { sifirla(); setSekme("Hikâye"); }}>Yeni kariyer</button>
        </section>
      ) : (
        <>
          <dl className="sticky top-0 z-10 grid grid-cols-4 gap-1.5 bg-[#130d1f] py-2">
            {([["🎧 Dinleyici", k.metrikler.dinleyici], ["🔥 Respect", k.metrikler.respect], ["💸 Para", k.metrikler.para], ["🤝 Network", k.metrikler.network]] as const).map(([ad, v], i) => (
              <div key={ad} className="min-w-0 rounded-lg border-2 border-black bg-[#211834] p-1.5 text-center"><dt className="truncate text-[11px]">{ad}</dt><dd className="text-lg font-black text-neon">{kisa(v)}</dd><Fark v={v} eski={onceki?.[(["dinleyici", "respect", "para", "network"] as const)[i]]} /></div>
            ))}
          </dl>
          <label className="block text-sm font-bold">{(k.husumet ?? 0) >= SINIR ? "☠️ Husumet: peşindeler" : "Husumet"} ({k.husumet ?? 0}/100)
            <progress className="block h-2 w-full accent-red-500" max={100} value={k.husumet ?? 0} />
          </label>
          {sonSonuc && <p role="status" className="kart border-l-8 !border-l-neon">{sonSonuc}</p>}

          {olay ? (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-30 flex items-center overflow-y-auto bg-black/80 p-4"><section className="kart m-auto w-full max-w-md space-y-4">
              <h2 className="spray text-2xl">{olay.baslik}</h2>
              <p>{olay.metin}</p>
              {olay.secenekler.map((s) => <button key={s.metin} className="btn block w-full" onClick={() => karar(olay.id, s)}>{s.metin}</button>)}
            </section></div>
          ) : sekme === "Hikâye" && <p className="kart">Bu haftalık olay yok. Hamleler sekmesinde çalış, sonra haftayı bitir.</p>}

          {sekme === "Hamleler" && <Hamleler />}

          {sekme === "Aşk" && <Ask />}

          {sekme === "Kariyer" && <Kariyer />}

          {sekme === "Sahne" && (
            <section className="space-y-3">
              <h2 className="font-black">İzlerin (her hafta etkiler)</h2>
              {IZLER.filter((i) => k.bayraklar.includes(i.bayrak)).map((i) => <p key={i.bayrak} className="kart !p-3">{i.ad}</p>)}
              <p>Ekibin: {EKIPLER.find((e) => e.id === k.ekip)?.ad ?? "yok"}. Dönem: {DONEM[donem(k)]}.</p>
              {k.hedef && <p className="kart">Sezon hedefi: {kisa(k.hedef)} dinleyici.</p>}
              {k.kapisma && <p className="kart">Kapışma: {k.kapisma.isim}, {k.kapisma.skor}+ skor, son hafta {k.kapisma.son}.</p>}
              <Dunya />
              <Liste />
              <button className="underline" onClick={sifirla}>Kariyeri sıfırla</button>
            </section>
          )}

          <button className="btn fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-1/2 z-10 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 !bg-neon !text-center text-black" onClick={() => { haftaBitir(); setSekme("Hikâye"); }}>Haftayı bitir</button>
          <nav className="fixed inset-x-0 bottom-0 flex border-t-2 border-black bg-[#211834] pb-[env(safe-area-inset-bottom)]">
            {["Hikâye", "Hamleler", "Aşk", "Kariyer", "Sahne"].map((s) => <button key={s} aria-current={sekme === s} onClick={() => setSekme(s)} className="sekme flex-1 py-4 font-bold aria-[current=true]:bg-neon aria-[current=true]:text-black">{s}</button>)}
          </nav>
        </>
      )}
    </main>
  );
}
