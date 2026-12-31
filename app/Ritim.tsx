"use client";
import { useEffect, useRef, useState } from "react";
// Kayıt mini oyunu: imleç çizginin ortasındayken dokun. 4 vuruş, en çok 25 puan.
export default function Ritim({ bitti }: { bitti: (puan: number) => void }) {
  const [x, setX] = useState(0);
  const [vurus, setVurus] = useState<number[]>([]);
  const yer = useRef(0);
  useEffect(() => {
    let id = 0;
    const don = (t: number) => { yer.current = 50 + 50 * Math.sin(t / (320 - vurus.length * 40)); setX(yer.current); id = requestAnimationFrame(don); };
    id = requestAnimationFrame(don);
    return () => cancelAnimationFrame(id);
  }, [vurus.length]);
  const vur = () => {
    const yeni = [...vurus, Math.max(0, 1 - Math.abs(yer.current - 50) / 35)];
    if (yeni.length === 4) bitti(Math.round(yeni.reduce((a, b) => a + b, 0) * 6.25));
    else setVurus(yeni);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-label="Kayıt">
      <div className="kart w-full max-w-md space-y-4">
        <h2 className="spray text-3xl">Kayıttasın</h2>
        <p>Çizgi ortadaki alana gelince vur. {vurus.length}/4</p>
        <div className="relative h-14 bg-black"><div className="absolute inset-y-0 left-[38%] w-[24%] bg-white/20" /><div className="absolute inset-y-0 w-1 bg-neon" style={{ left: `${x}%` }} /></div>
        <p className="text-sm">{vurus.map((v) => (v > 0.7 ? "Tam ritim" : v > 0.3 ? "İdare eder" : "Kaçtı")).join(", ")}</p>
        <button className="btn ana w-full !py-6 text-xl" onPointerDown={vur} onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && vur()}>Vur</button>
      </div>
    </div>
  );
}
