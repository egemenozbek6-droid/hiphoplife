"use client";
import { useState } from "react";
import { uygula } from "@/lib/engine";
import { studyoSeviye, useOyun } from "@/lib/store";

export default function Feat() {
  const k = useOyun((s) => s.karakter);
  const [kim, setKim] = useState("");
  const [ad, setAd] = useState("");
  if (!k) return null;
  const y = k.yakinlik ?? {};
  const tanidik = [...new Set([...Object.keys(y), ...k.bayraklar.filter((b) => b.startsWith("feat:")).map((b) => b.slice(5))])].filter((x) => !k.bayraklar.includes(`ftc:${x}`));
  const secili = tanidik.includes(kim) ? kim : tanidik[0];
  const son = (k.parcalar ?? []).slice(0, 3);
  const form = son.length ? son.reduce((t, p) => t + p.skor, 0) / son.length : 30;
  const sans = secili ? Math.round(Math.max(10, Math.min(95, 30 + (y[secili] ?? 0) * 0.5 + (k.bayraklar.includes(`feat:${secili}`) ? 25 : 0) + (form - 60) * 0.6 + k.metrikler.respect * 0.2))) : 0;
  const haftaDolu = k.parcalar?.[0]?.hafta === k.hafta;
  const soruldu = k.yapilan?.includes(`teklif:${secili}`);
  const teklif = () => {
    const temel = { ...k, enerji: k.enerji - 2, yapilan: [...(k.yapilan ?? []), `teklif:${secili}`] };
    if (Math.random() * 100 >= sans) return useOyun.setState({ sonSonuc: `${secili} için zamanlama tutmadı. Daha iyi parçalar ya da daha fazla yakınlık işe yarar.`, karakter: { ...temel, enerji: k.enerji - 1 } });
    const skor = Math.min(100, Math.round(form * 0.6 + 25 + studyoSeviye(k.bayraklar) * 5 + Math.random() * 15));
    const tam = `${ad.trim()} (feat. ${secili})`;
    const kazanc = Math.round(skor * skor * 8 + k.metrikler.dinleyici * skor / 1000);
    useOyun.setState({ sonSonuc: `"${tam}" yayında, +${kazanc.toLocaleString("tr-TR")} dinleyici.`,
      karakter: { ...temel, bayraklar: [...k.bayraklar, `ftc:${secili}`], parcalar: [{ ad: tam, skor, hafta: k.hafta }, ...(k.parcalar ?? [])],
        metrikler: { ...uygula(k.metrikler, { respect: skor >= 60 ? 6 : -3, network: 4 }), dinleyici: k.metrikler.dinleyici + kazanc } } });
    setAd("");
  };
  return (
    <div className="kart space-y-3">
      <h2 className="spray text-2xl">Feat teklifi</h2>
      {!secili ? <p>Teklif edecek tanıdığın yok. Ekip’te bir rapçiyle vakit geçir ya da Arena’da birini yen.</p> : <>
        <select className="input" aria-label="Kime" value={secili} onChange={(e) => setKim(e.target.value)}>{tanidik.map((x) => <option key={x}>{x}</option>)}</select>
        <input className="input" placeholder="Ortak parçanın adı" value={ad} onChange={(e) => setAd(e.target.value)} />
        <p className="text-sm">Kabul ihtimali %{sans}. Haftanın parçası sayılır, 2 enerji ister (ret 1).</p>
        <button className="btn ana w-full" disabled={!ad.trim() || k.enerji < 2 || haftaDolu || soruldu} onClick={teklif}>{haftaDolu ? "Bu hafta parça çıkardın" : soruldu ? "Bu hafta sordun" : "Teklif et"}</button>
      </>}
    </div>
  );
}
