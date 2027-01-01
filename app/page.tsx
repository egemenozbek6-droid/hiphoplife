"use client";
import { useEffect, useState } from "react";
import Dunya from "./Dunya";
import { ARABALAR, Araba } from "./Garaj";
import Ask from "./Ask";
import Avatar from "./Avatar";
import Giris from "./Giris";
import Sosyal from "./Sosyal";
import SkorKarti from "./SkorKarti";
import Hamleler from "./Hamleler";
import Konser from "./Konser";
import Harita from "./Harita";
import Mesajlar from "./Mesajlar";
import IZLER from "@/data/izler.json";
import Kariyer from "./Kariyer";
import Liste from "./Liste";
import { OLAYLAR, EKIPLER, SEHIRLER, donem, uygunOlay } from "@/lib/engine";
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
  const [sekme, setSekme] = useState("Ev");
  useEffect(() => setHazir(true), []);
  const sehir = SEHIRLER.find((s) => s.id === (k?.sehir ?? "istanbul"))!;
  useEffect(() => { document.documentElement.style.setProperty("--neon", sehir.renk); }, [sehir]);
  useEffect(() => useOyun.subscribe((yeni, eski) => {
    if (yeni.karakter !== eski.karakter) setOnceki(eski.karakter?.metrikler ?? null);
  }), []);
  if (!hazir) return null;
  const olay = k && uygunOlay(k);
  const [eskiId, eskiNo] = olay?.kosul?.bayrak?.split(":") ?? [];
  const neden = OLAYLAR.find((o) => o.id === eskiId)?.secenekler[Number(eskiNo)]?.metin;
  const d = k?.metrikler.dinleyici ?? 0;
  const kilit: Record<string, string> = { Arena: d < 5000 ? "5 B dinleyici" : "", Ekip: d < 20000 ? "20 B dinleyici" : "", "Çarşı": d < 5000 ? "5 B dinleyici" : "", "Buluşma": d < 1000 ? "1 B dinleyici" : "", "Ödüller": (k?.hafta ?? 0) < 40 ? "40. hafta" : "" };
  const sayi = k?.parcalar?.length ?? 0;
  const [gorev, nereye] = sayi < 2 ? [`İlk 2 parçanı çıkar (${sayi}/2). Haftada 1 parça.`, "Stüdyo"] : d < 5000 ? ["Konser ver, 5.000 dinleyiciye ulaş.", "Konser"] : d < 50000 ? ["50.000 dinleyici: turne kapısı açılsın.", "Konser"] : d < 1000000 ? ["Turneye çık, 1 milyona yürü.", "Konser"] : ["Stadyumu doldur.", "Konser"];

  return (
    <main className="mx-auto w-full max-w-md space-y-3 px-3 pb-28 pt-3 md:max-w-xl">
      <SkorKarti />
      <h1 className="spray text-3xl">Yeraltından Zirveye</h1>
      {k && (k.son || sekme === "Ev") && (
      <div className="sahne foto kart !p-0" style={{ backgroundImage: `url(/bg/bg-${k.bayraklar.includes("al:villa") || k.metrikler.dinleyici >= 500000 ? 4 : k.metrikler.dinleyici >= 150000 ? 3 : k.metrikler.dinleyici >= 20000 ? 2 : 1}.webp)` }}>
        <div className="absolute bottom-1 left-1 flex w-[38%] flex-col-reverse [&>img:not(:first-child)]:-mb-5">{ARABALAR.filter(([b]) => k.bayraklar.includes(b)).slice(-3).map(([b, , , renk]) => <Araba key={b} renk={renk} />)}</div>
        <div className="absolute bottom-1 left-1/2 h-48 w-32 -translate-x-1/2"><Avatar seviye={k.metrikler.dinleyici >= 500000 ? 3 : k.metrikler.dinleyici >= 20000 ? 2 : 1} /></div>
        {k.sevgili && <div className="absolute bottom-1 right-1 flex w-28 flex-col items-center">
          <div className="h-40 w-full"><Avatar kim={k.sevgili.ad} /></div>
          <p className="rounded bg-black/70 px-2 text-xs font-bold">{k.sevgili.ad} ❤ {k.sevgili.bag >= 90 ? "nişanlı" : k.sevgili.bag >= 65 ? "ilişki" : "flört"}</p>
        </div>}
        <div className="absolute left-3 top-3 font-black [text-shadow:0_2px_4px_#000]">{k.ad}<br /><span className="text-sm font-normal">{k.semt || sehir.ad}, hafta {k.hafta}</span>
          <p className="text-2xl" aria-label="Sahip olduklarım">{[["al:villa", "🏰"], ["al:ev", "🏠"]].filter(([b]) => k.bayraklar.includes(b)).map(([, e]) => e).join(" ")}</p>
        </div>
      </div>
      )}

      {!k ? <Giris /> : k.son ? (
        <section className={`kart space-y-3 ${k.son === "olum" ? "!border-red-600" : "!border-neon"}`}>
          <h2 className="spray text-3xl">{k.son === "olum" ? "Öldürüldün" : "Zirvedesin"}</h2>
          <p>{sonSonuc}</p>
          <p>{k.ad}: {k.hafta} hafta, {k.parcalar?.length ?? 0} parça, {kisa(k.metrikler.dinleyici)} dinleyici, respect {k.metrikler.respect}.</p>
          {k.son === "feat" && <button className="btn w-full" onClick={() => useOyun.setState({ karakter: { ...k, son: null } })}>Kariyere devam et</button>}
          <button className="btn w-full" onClick={() => { sifirla(); setSekme("Ev"); }}>Yeni kariyer</button>
        </section>
      ) : (
        <>
          <dl className="sticky top-0 z-10 grid grid-cols-4 gap-1.5 bg-[#141518] py-2">
            {([["🎧 Dinleyici", k.metrikler.dinleyici], ["🔥 Respect", k.metrikler.respect], ["💸 Para", k.metrikler.para], ["🤝 Network", k.metrikler.network]] as const).map(([ad, v], i) => (
              <div key={ad} className="min-w-0 rounded-lg border-2 border-black bg-[#202227] p-1.5 text-center"><dt className="truncate text-[11px]">{ad}</dt><dd className="text-lg font-black text-neon">{kisa(v)}</dd><Fark v={v} eski={onceki?.[(["dinleyici", "respect", "para", "network"] as const)[i]]} /></div>
            ))}
          </dl>
          {sekme !== "Ev" && <button className="btn" onClick={() => setSekme("Ev")}>‹ Ana ekran: {sekme}</button>}
          {sonSonuc && sekme !== "Mesajlar" && <p role="status" className="kart border-l-8 !border-l-neon">{sonSonuc}</p>}

          {olay ? (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-30 flex items-center overflow-y-auto bg-black/80 p-4"><section className="kart m-auto w-full max-w-md space-y-4">
              {olay.kim && <img src={`/assets/${olay.kim}.webp`} alt="" className="mx-auto h-44" />}
              <h2 className="spray text-2xl">{olay.baslik}</h2>
              {neden && <p className="text-sm text-neon">Eski seçimin geri döndü: “{neden}”</p>}
              <p>{olay.metin}</p>
              {olay.secenekler.map((s) => <button key={s.metin} className="btn block w-full" onClick={() => karar(olay.id, s)}>{s.metin}</button>)}
            </section></div>
          ) : null}

          {sekme === "Ev" && <>
            <button className="btn ana w-full !text-left" onClick={() => setSekme(nereye)}><small className="block">Sıradaki hedefin</small>{gorev}</button>
            <div className="telefon">
              {([["Konser", "🎤"], ["Sosyal", "📱"], ["Harita", "🗺️"], ["Mesajlar", "💬"], ["Stüdyo", "🎙️"], ["Arena", "🏆"], ["Buluşma", "❤️"], ["Çarşı", "🛍️"], ["Ekip", "👥"], ["Ödüller", "🥇"]] as const).map(([ad, i]) => <button key={ad} disabled={!!kilit[ad]} className="disabled:opacity-35" onClick={() => setSekme(ad)}><span aria-hidden="true">{kilit[ad] ? "🔒" : i}</span>{ad}<small>{kilit[ad]}</small></button>)}
            </div>
            <div className="text-sm font-bold">
              <p className={(k.husumet ?? 0) >= SINIR ? "text-red-400 motion-safe:animate-pulse" : ""}>{(k.husumet ?? 0) >= SINIR ? "Husumet: peşindeler" : "Husumet"} ({k.husumet ?? 0}/100)</p>
              <div role="progressbar" aria-label="Husumet" aria-valuenow={k.husumet ?? 0} aria-valuemin={0} aria-valuemax={100} className={`h-3 overflow-hidden rounded-full bg-black/60 ${(k.husumet ?? 0) >= SINIR ? "shadow-[0_0_10px_#ef4444]" : ""}`}>
                <div className="h-full" style={{ width: `${k.husumet ?? 0}%`, background: "linear-gradient(90deg,#facc15,#f97316,#ef4444)", backgroundSize: `${10000 / Math.max(1, k.husumet ?? 0)}% 100%` }} />
              </div>
            </div>
          </>}
          {sekme === "Konser" && <Konser />}
          {sekme === "Sosyal" && <Sosyal />}
          {sekme === "Harita" && <Harita sehir={sehir.ad} git={(y) => !kilit[y] && setSekme(y)} />}
          {sekme === "Mesajlar" && <Mesajlar />}
          {(sekme === "Stüdyo" || sekme === "Sokak") && <Hamleler key={sekme} yer={sekme} />}
          {(sekme === "Stüdyo" || sekme === "Çarşı" || sekme === "Ekip" || sekme === "Ödüller") && <Kariyer key={"k" + sekme} yer={sekme} />}

          {sekme === "Buluşma" && <Ask />}

          

          {sekme === "Arena" && <section className="space-y-3">
              {k.kapisma && <p className="kart">Kapışma: {k.kapisma.isim}, {k.kapisma.skor}+ skor, son hafta {k.kapisma.son}. Cevabını Stüdyo’da kaydet.</p>}
              <div className="relative h-56 overflow-hidden rounded-lg bg-cover bg-center" style={{ backgroundImage: "url(/sahne/arena.webp)" }}>
                <img src="/assets/tuna.webp" alt="Ezeli rakibin Tuna" className="absolute bottom-0 right-6 h-48" />
              </div>
              <Liste />
            </section>}

          {sekme === "Ekip" && <section className="space-y-3">
              <p>Ekibin: {EKIPLER.find((e) => e.id === k.ekip)?.ad ?? "yok"}. Dönem: {DONEM[donem(k)]}.</p>
              {IZLER.filter((i) => k.bayraklar.includes(i.bayrak)).map((i) => <p key={i.bayrak} className="kart !p-3">{i.ad}</p>)}
              <Dunya />
              <button className="underline" onClick={sifirla}>Kariyeri sıfırla</button>
            </section>}

          <div className="alt"><span aria-label={`Enerji ${k.enerji}`}>⚡ {k.enerji}</span><button className="btn ana flex-1" onClick={() => { haftaBitir(); setSekme("Ev"); }}>Haftayı bitir</button></div>
        </>
      )}
    </main>
  );
}
