"use client";
import Eksik from "./Eksik";
import { uygula } from "@/lib/engine";
import { STUDYOLAR, studyoSeviye, useOyun } from "@/lib/store";
export default function Studyo() {
  const k = useOyun((s) => s.karakter);
  if (!k) return null;
  const sv = studyoSeviye(k.bayraklar), sonraki = STUDYOLAR[sv + 1];
  return (
    <div className="kart space-y-3">
      <img src={`/sahne/studyo-${sv}.webp`} alt={STUDYOLAR[sv][0]} className="w-full rounded-md" />
      <p><b>{STUDYOLAR[sv][0]}</b>: parça skoruna +{sv * 5}</p>
      {sonraki && <button className="btn w-full" disabled={k.metrikler.para < sonraki[1]} onClick={() => useOyun.setState({ sonSonuc: `${sonraki[0]} artık senin.`,
        karakter: { ...k, bayraklar: [...k.bayraklar, `st:${sv + 1}`], metrikler: uygula(k.metrikler, { para: -sonraki[1] }) } })}>{sonraki[0]} al ({sonraki[1].toLocaleString("tr-TR")} ₺)<Eksik para={k.metrikler.para} ucret={sonraki[1]} /></button>}
    </div>
  );
}
