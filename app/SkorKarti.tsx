"use client";
import { useEffect, useState } from "react";
import { useOyun } from "@/lib/store";

// Yeni parça ya da albüm çıkınca skoru ekrana düşürür
export default function SkorKarti() {
  const [kart, setKart] = useState<{ ad: string; skor: number; detay: string } | null>(null);
  useEffect(() => useOyun.subscribe((yeni, eski) => {
    const k = yeni.karakter, o = eski.karakter;
    if (!k || !o) return;
    if ((k.parcalar?.length ?? 0) > (o.parcalar?.length ?? 0)) setKart({ ...k.parcalar![0], detay: yeni.sonSonuc });
    const album = k.bayraklar.length > o.bayraklar.length ? k.bayraklar.at(-1)! : "";
    if (album.startsWith("album|")) { const [, ad, skor] = album.split("|"); setKart({ ad, skor: Number(skor), detay: yeni.sonSonuc }); }
  }), []);
  if (!kart) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-label="Parça skoru">
      <div className="kart w-full max-w-md space-y-3 text-center">
        <h2 className="spray text-3xl">{kart.ad}</h2>
        <p className="text-8xl font-black text-neon">{kart.skor}<span className="text-2xl">/100</span></p>
        <p className="text-xl font-bold">{kart.skor >= 85 ? "Efsane iş" : kart.skor >= 70 ? "Çok sağlam" : kart.skor >= 55 ? "Fena değil" : "Tutmadı"}</p>
        <p className="text-sm">{kart.detay}</p>
        <button className="btn ana w-full" onClick={() => setKart(null)}>Devam</button>
      </div>
    </div>
  );
}
