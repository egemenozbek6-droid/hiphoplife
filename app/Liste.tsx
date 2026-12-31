"use client";
import { useState } from "react";
import sahne from "@/data/sahne.json";
import { useOyun } from "@/lib/store";

const RAKIPLER = [["Mahallenin MC'si", 800], ["Şehrin yükseleni", 30000], ["Ekip lideri", 150000], ["Tahttaki isim", 900000]] as const;

export default function Liste() {
  const k = useOyun((s) => s.karakter);
  const [ara, setAra] = useState("");
  if (!k) return null;
  const tablo = [...RAKIPLER.map(([ad, taban]) => [ad, Math.round(taban * (1 + k.hafta * 0.05))] as const), [k.ad, k.metrikler.dinleyici] as const].sort((a, b) => b[1] - a[1]);
  const q = ara.toLocaleLowerCase("tr");
  return (
    <>
      <div className="kart">
        <h2 className="spray text-2xl">Rakip listesi</h2>
        {tablo.map(([ad, n], i) => <p key={i} className={`flex justify-between ${ad === k.ad ? "font-black text-neon" : ""}`}><span>{i + 1}. {ad}</span><span>{n.toLocaleString("tr-TR")}</span></p>)}
      </div>
      <h2 className="spray text-2xl">Türk rap sahnesi</h2>
      <input className="input" placeholder="İsim ara" value={ara} onChange={(e) => setAra(e.target.value)} />
      {(sahne as [string, string[]][]).map(([grup, isimler]) => {
        const bulunan = isimler.filter((x) => x.toLocaleLowerCase("tr").includes(q));
        return bulunan.length ? (
          <details key={grup} className="kart" open={!!q}>
            <summary className="font-black">{grup} ({bulunan.length})</summary>
            <div className="mt-3 flex flex-wrap gap-2">{bulunan.map((x) => <span key={x} className="rounded-full bg-black/40 px-3 py-1 text-sm">{x}</span>)}</div>
          </details>
        ) : null;
      })}
    </>
  );
}
