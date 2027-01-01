export default function Eksik({ para, ucret }: { para: number; ucret: number }) {
  return para < ucret ? <small className="block font-normal text-red-400">{(ucret - para).toLocaleString("tr-TR")} ₺ eksik</small> : null;
}
export const skorRengi = (s: number) => (s >= 85 ? "text-fuchsia-400" : s >= 70 ? "text-green-400" : s >= 55 ? "text-yellow-300" : "text-red-400");
