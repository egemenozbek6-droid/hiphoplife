const K = "#141014";
const sira = (n: number) => Array.from({ length: n }, (_, i) => i);
export default function StudyoSahne({ sv, ad }: { sv: number; ad: string }) {
  const led = ["#ffb35c", "#5ec8ff", "#b77bff", "#ffd166"][sv];
  return (
    <svg viewBox="0 0 400 240" className="w-full rounded-md" role="img" aria-label={ad} stroke={K} strokeWidth="2" strokeLinejoin="round">
      <defs>
        <linearGradient id="duvar" x2="0" y2="1"><stop stopColor={["#4a3b4f", "#2c3a52", "#2b2440", "#231a2b"][sv]} /><stop offset="1" stopColor="#1b1620" /></linearGradient>
        <radialGradient id="isik"><stop stopColor={led} stopOpacity=".55" /><stop offset="1" stopColor={led} stopOpacity="0" /></radialGradient>
        <linearGradient id="gok" x2="0" y2="1"><stop stopColor="#1d2248" /><stop offset="1" stopColor="#d9774a" /></linearGradient>
      </defs>
      <rect width="400" height="240" fill="url(#duvar)" stroke="none" />
      <path d="M0 184H400V240H0Z" fill={sv > 1 ? "#33231d" : "#3d2f27"} />
      {sira(8).map((i) => <path key={i} d={`M${i * 58 - 10} 240L${i * 50 + 25} 184`} opacity=".45" />)}

      {/* pencere */}
      <rect x="150" y="26" width="96" height="70" fill="url(#gok)" />
      <path d="M152 94V70h14V60h12v18h10V52h16v30h12V66h14v12h14v16Z" fill="#16152a" stroke="none" />
      {sira(9).map((i) => <rect key={i} x={157 + i * 10} y={74 + (i % 3) * 5} width="3" height="4" fill="#ffd977" stroke="none" />)}
      <path d="M198 26V96M150 58H246" />

      {sv === 0 ? <>
        <rect x="262" y="34" width="36" height="50" fill="#c9503f" transform="rotate(-4 280 59)" />
        <rect x="312" y="42" width="44" height="34" fill="#e8c35a" transform="rotate(5 334 59)" />
        <path d="M268 72l10-22 12 22M320 62h28M324 68h20" fill="none" />
        <path d="M268 150h132v46H268Z" fill="#5b4a8a" /><path d="M268 150q40-16 132 0v14H268Z" fill="#7a66ad" />
        <rect x="350" y="132" width="44" height="22" rx="9" fill="#e6dfd2" /><path d="M276 196v14M390 196v14" strokeWidth="5" />
      </> : <>
        {sira(12).map((i) => <rect key={i} x={262 + (i % 4) * 33} y={24 + Math.floor(i / 4) * 33} width="30" height="30" rx="3" fill={(i + Math.floor(i / 4)) % 2 ? "#17141c" : "#2f2a38"} />)}
        <rect x="0" y="6" width="400" height="5" fill={led} stroke="none" />
      </>}
      {sv > 1 && sira(sv === 3 ? 3 : 1).map((i) => <g key={i}><rect x={14 + i * 42} y="22" width="34" height="42" fill="#17141c" /><circle cx={31 + i * 42} cy="39" r="12" fill={sv === 3 ? "#e9b93f" : "#cfd3dd"} /><circle cx={31 + i * 42} cy="39" r="4" fill={K} /></g>)}

      <ellipse cx="85" cy="120" rx="110" ry="110" fill="url(#isik)" stroke="none" />

      {/* masa, ekran, hoparlör */}
      <path d="M132 150H262V160H132ZM140 160V206M254 160V206" fill="#6b4a33" strokeWidth="4" />
      <rect x="170" y="112" width="58" height="36" rx="3" fill="#0e0d14" />
      {sira(11).map((i) => <path key={i} d={`M${175 + i * 5} ${130 - ((i * 7) % 12)}V${132 + ((i * 7) % 12)}`} stroke={led} />)}
      {sv > 0 && [140, 234].map((x) => <g key={x}><rect x={x} y="118" width="24" height="32" rx="2" fill="#26222d" /><circle cx={x + 12} cy="139" r="8" fill="#0e0d14" /><circle cx={x + 12} cy="125" r="3" fill="#888" /></g>)}
      {sv > 1 && <g><path d="M122 166h154l14 24H108Z" fill="#3a3743" />{sira(13).map((i) => <path key={i} d={`M${134 + i * 11} 170v14`} stroke={i % 3 ? "#aaa" : led} strokeWidth="3" />)}</g>}

      {/* mikrofon ve pop filtre */}
      <path d="M72 214V116M52 220l20-8 22 8" fill="none" stroke="#a9a9b3" strokeWidth="5" />
      <rect x="58" y="74" width="28" height="46" rx="14" fill={sv === 3 ? "#e9b93f" : "#c8cbd4"} />
      <path d="M61 86h22M60 94h24M61 102h22M72 76v34" opacity=".6" />
      <circle cx="104" cy="96" r="17" fill="#0006" stroke="#a9a9b3" /><path d="M104 113q-6 22-32 24" fill="none" stroke="#a9a9b3" />

      {/* kulaklık ve kablo */}
      <g transform="translate(0 22)">
      <path d="M306 184v-10a20 20 0 0 1 40 0v10" fill="none" stroke="#0e0d14" strokeWidth="6" />
      <rect x="299" y="178" width="13" height="22" rx="5" fill={led} /><rect x="340" y="178" width="13" height="22" rx="5" fill={led} />
      </g>
      <path d="M74 220q60 22 120 6t111-8" fill="none" stroke="#0e0d14" strokeWidth="3" />
      {sv > 1 && <g><path d="M372 204h20l-3 24h-14Z" fill="#8a5a44" /><path d="M382 204q-24-16-18-38 18 10 18 38q0-28 16-40 6 26-16 40" fill="#3f7d55" /></g>}
    </svg>
  );
}
