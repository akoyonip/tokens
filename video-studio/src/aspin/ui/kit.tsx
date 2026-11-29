import React from "react";
import { DISPLAY } from "../../sale/fonts";

export const INK = "#1b1b22";
export const COLLAR = "#d94a3d";
export const YEL = "#ffe14d";
const SKIN = "#e2a878";

/** Bantay, origin at the ground between his feet; run = phase (radians) or null for sitting */
export const Dog: React.FC<{ run?: number | null; wag?: number; wet?: number; look?: number; flip?: boolean; jump?: number }> = ({ run = null, wag = 0, wet = 0, look = 0, flip = false, jump = 0 }) => {
  const sitting = run === null;
  const leg = sitting ? 0 : Math.sin(run) * 28;
  const tail = sitting ? -20 + Math.sin(wag) * 25 : -50 + Math.sin(wag * 1.5) * 30;
  const earDrop = wet * 25;
  return (
    <g transform={`translate(0 ${-jump}) scale(${flip ? -1 : 1},1)`}>
      {/* tail */}
      <g transform={`translate(${sitting ? -70 : -110} ${sitting ? -60 : -150}) rotate(${tail})`}>
        <path d="M 0 0 Q -40 -30 -60 -80" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d="M 0 0 Q -40 -30 -60 -80" fill="none" stroke="#b07a45" strokeWidth={16} strokeLinecap="round" />
      </g>
      {sitting ? (
        <g>
          <ellipse cx={-20} cy={-70} rx={80} ry={72} fill="#b07a45" stroke={INK} strokeWidth={7} />
          <rect x={10} y={-150} width={60} height={150} rx={26} fill="#b07a45" stroke={INK} strokeWidth={7} />
          <ellipse cx={38} cy={-96} rx={26} ry={44} fill="#f4e3c3" />
          {[0, 40].map((x) => <rect key={x} x={x + 4} y={-40} width={28} height={42} rx={12} fill="#b07a45" stroke={INK} strokeWidth={6} />)}
        </g>
      ) : (
        <g>
          <ellipse cx={0} cy={-150} rx={130} ry={56} fill="#b07a45" stroke={INK} strokeWidth={7} />
          <ellipse cx={70} cy={-130} rx={40} ry={30} fill="#f4e3c3" />
          {[[-90, 1], [-50, -1], [60, -1], [100, 1]].map(([x, s], i) => (
            <g key={i} transform={`translate(${x} -120) rotate(${leg * s})`}><rect x={-14} y={0} width={28} height={110} rx={12} fill="#b07a45" stroke={INK} strokeWidth={6} /></g>
          ))}
        </g>
      )}
      {/* head */}
      <g transform={`translate(${sitting ? 50 : 150} ${sitting ? -190 : -200}) rotate(${look})`}>
        <path d={`M -40 -40 Q -78 ${-10 + earDrop} -60 ${40 + earDrop} Q -30 10 -20 -30 Z`} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
        <circle r={58} fill="#b07a45" stroke={INK} strokeWidth={7} />
        <path d={`M 30 -46 Q 62 ${-90 + earDrop * 1.4} 56 ${-20 + earDrop}`} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
        <ellipse cx={42} cy={14} rx={36} ry={26} fill="#f4e3c3" stroke={INK} strokeWidth={6} />
        <ellipse cx={70} cy={4} rx={11} ry={9} fill={INK} />
        <circle cx={8} cy={-10} r={9} fill={INK} /><circle cx={11} cy={-13} r={3} fill="#fff" />
        <path d="M 40 30 Q 52 38 62 30" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {wet > 0.3 ? <path d="M -6 0 Q -2 14 -8 22" fill="none" stroke="#8fb3e0" strokeWidth={5} strokeLinecap="round" /> : null}
      </g>
      {/* collar */}
      <rect x={sitting ? 10 : 110} y={sitting ? -150 : -170} width={66} height={16} rx={7} fill={COLLAR} stroke={INK} strokeWidth={4} transform={sitting ? "" : "rotate(-25 140 -160)"} />
      {wet > 0 ? Array.from({ length: 5 }).map((_, i) => <line key={i} x1={-60 + i * 30} y1={-150 + (i % 2) * 30} x2={-62 + i * 30} y2={-128 + (i % 2) * 30} stroke="#8fb3e0" strokeWidth={5} opacity={wet} />) : null}
    </g>
  );
};

export type HumanKind = "ben" | "nena" | "tanod" | "tonton" | "kuya" | "lola" | "ana" | "papa" | "mama" | "lolo" | "liza" | "elena" | "ernie" | "bea" | "mila" | "kid1" | "kid2" | "toto" | "lando" | "paolo" | "totoman" | "coring" | "nonoy" | "islaw" | "yislaw" | "ycoring" | "tyrel" | "joana" | "tyrelman" | "joanaw" | "mercy" | "vet" | "padre";
const LOOK: Record<HumanKind, { top: string; pants: string; hair: string; s: number }> = {
  ben: { top: "#c9d6e3", pants: "#5a6472", hair: "#e8e8e8", s: 1 },
  nena: { top: "#f2a65a", pants: "#6a4b8c", hair: "#2a1d16", s: 0.96 },
  tanod: { top: "#2f4f7f", pants: "#22303f", hair: "#1c1712", s: 1 },
  tonton: { top: "#ffffff", pants: "#2f5d9e", hair: "#1c1712", s: 0.62 },
  kuya: { top: "#4caf7a", pants: "#333a48", hair: "#1c1712", s: 1 },
  lola: { top: "#c77dbb", pants: "#4b3b5c", hair: "#dcdcdc", s: 0.9 },
  ana: { top: "#ff8fab", pants: "#3d5a99", hair: "#1c1712", s: 0.7 },
  papa: { top: "#3a7bd5", pants: "#2b2f45", hair: "#1c1712", s: 1 },
  mama: { top: "#2fb9a0", pants: "#4b3b5c", hair: "#2a1d16", s: 0.95 },
  lolo: { top: "#f3ead2", pants: "#3b3f4d", hair: "#eeeeee", s: 0.97 },
  liza: { top: "#f7c6d0", pants: "#3b3f4d", hair: "#2a1d16", s: 0.92 },
  elena: { top: "#8fb0de", pants: "#4b3b5c", hair: "#e6e6e6", s: 0.9 },
  ernie: { top: "#2b3f6b", pants: "#1f2a44", hair: "#9a9a9a", s: 1 },
  bea: { top: "#ffffff", pants: "#2f5d9e", hair: "#1c1712", s: 0.66 },
  mila: { top: "#e8a0bf", pants: "#4b3b5c", hair: "#2a1d16", s: 0.95 },
  kid1: { top: "#ffffff", pants: "#2f5d9e", hair: "#1c1712", s: 0.64 },
  kid2: { top: "#ffffff", pants: "#6b4f2f", hair: "#3a2a1a", s: 0.68 },
  toto: { top: "#9aa5b1", pants: "#4a4a52", hair: "#1c1712", s: 0.62 },
  lando: { top: "#c9783c", pants: "#3b4a5c", hair: "#cfcfcf", s: 1 },
  paolo: { top: "#f2c94c", pants: "#2f5d9e", hair: "#1c1712", s: 0.72 },
  totoman: { top: "#5b8def", pants: "#2b2f45", hair: "#1c1712", s: 1 },
  coring: { top: "#d98aa6", pants: "#7a4f6a", hair: "#c8c8c8", s: 0.9 },
  nonoy: { top: "#f2994a", pants: "#3b4a5c", hair: "#1c1712", s: 0.62 },
  islaw: { top: "#7fb7a4", pants: "#4a4a52", hair: "#d0d0d0", s: 0.98 },
  yislaw: { top: "#c9c2b0", pants: "#6b5a44", hair: "#1c1712", s: 0.64 },
  ycoring: { top: "#ffffff", pants: "#2f5d9e", hair: "#1c1712", s: 0.64 },
  tyrel: { top: "#d9cdb4", pants: "#3b4a6b", hair: "#b98a4e", s: 0.64 },
  joana: { top: "#8e44ad", pants: "#2f3b5c", hair: "#1c1712", s: 0.62 },
  tyrelman: { top: "#3a6ea5", pants: "#2b2f45", hair: "#a87b45", s: 1 },
  joanaw: { top: "#f2f2f2", pants: "#2b2f45", hair: "#1c1712", s: 0.93 },
  mercy: { top: "#6c5ce7", pants: "#2b2f45", hair: "#3a2a1a", s: 0.95 },
  vet: { top: "#ffffff", pants: "#4a6fa5", hair: "#1c1712", s: 1 },
  padre: { top: "#ffffff", pants: "#2b2f45", hair: "#555555", s: 1 },
};
/** red rose with a white ribbon marked "E.", origin at the bottom of the stem, ~260 px tall */
export const Rose: React.FC<{ ribbon?: boolean }> = ({ ribbon = true }) => (
  <g>
    <path d="M 0 0 Q 6 -120 0 -220" fill="none" stroke="#2e7d32" strokeWidth={10} strokeLinecap="round" />
    <path d="M 2 -110 Q 50 -140 60 -100 Q 30 -90 2 -110 Z" fill="#43a047" stroke={INK} strokeWidth={4} />
    <path d="M 0 -150 Q -46 -176 -56 -140 Q -26 -128 0 -150 Z" fill="#43a047" stroke={INK} strokeWidth={4} />
    <path d="M -38 -226 Q -44 -282 0 -292 Q 44 -282 38 -226 Q 20 -204 0 -206 Q -20 -204 -38 -226 Z" fill="#d7263d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -18 -258 Q 0 -278 18 -258 Q 8 -238 -6 -246" fill="none" stroke="#8e1023" strokeWidth={5} strokeLinecap="round" />
    <path d="M -38 -226 Q -60 -250 -48 -270 Q -40 -246 -22 -236" fill="#e63950" stroke={INK} strokeWidth={4} />
    {ribbon ? <g transform="translate(0 -70)"><path d="M -6 0 L -40 26 L -30 34 L -2 10 Z M 6 0 L 40 26 L 30 34 L 2 10 Z" fill="#fff" stroke={INK} strokeWidth={3} /><rect x={-14} y={-10} width={28} height={20} rx={5} fill="#fff" stroke={INK} strokeWidth={3} /><text x={0} y={6} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={14} fill="#d7263d">E.</text></g> : null}
  </g>
);
/** flat cartoon human, origin at feet (adult ≈ 560 px) */
export const Human: React.FC<{ kind: HumanKind; walk?: number | null; face?: "smile" | "happy" | "neutral" | "sad" | "shock"; cane?: boolean; umbrella?: number; book?: boolean; bag?: boolean; armUp?: number; bracelet?: boolean; rose?: boolean; young?: boolean; veil?: boolean; mouth?: boolean; pocket?: number; sign?: number; ears?: boolean; lookSide?: number; mirror?: boolean; glasses?: boolean; feet?: "shoes" | "bare" | "left" | "right"; back?: boolean; cowboy?: boolean; gown?: boolean }> = ({ kind, walk = null, face = "smile", cane, umbrella = 0, book, bag, armUp = 0, bracelet, rose, young, veil, mouth, pocket, sign, ears, lookSide = 0, mirror, glasses, feet = "shoes", back, cowboy, gown }) => {
  const L0 = LOOK[kind]; const L = young ? { ...L0, hair: "#1c1712" } : L0;
  const sw = walk === null ? 0 : Math.sin(walk) * (cane ? 10 : 20);
  return (
    <g transform={`scale(${L.s})`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 28} -205) rotate(${s * sw})`}>
          <rect x={-19} y={0} width={38} height={196} rx={16} fill={L.pants} stroke={INK} strokeWidth={6} />
          {feet === "shoes" ? <ellipse cx={8} cy={200} rx={32} ry={15} fill={INK} /> : <g><ellipse cx={8} cy={198} rx={30} ry={13} fill={SKIN} stroke={INK} strokeWidth={4} />{(feet === "left" && s === -1) || (feet === "right" && s === 1) ? <g><ellipse cx={8} cy={206} rx={36} ry={10} fill="#3a7bd5" stroke={INK} strokeWidth={4} /><circle cx={24} cy={200} r={6} fill="#ffd23f" stroke={INK} strokeWidth={2} /></g> : null}</g>}
        </g>
      ))}
      <path d="M -95 -400 Q 0 -432 95 -400 L 106 -198 Q 0 -186 -106 -198 Z" fill={L.top} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {kind === "nena" ? <path d="M -70 -330 L 70 -330 L 80 -200 L -80 -200 Z" fill="#fff" stroke={INK} strokeWidth={5} /> : null}
      {kind === "tanod" ? <text x={0} y={-300} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={42} fill="#ffe14d">TANOD</text> : null}
      {kind === "ana" ? <g>{[-1, 1].map((k) => <circle key={k} cx={k * 100} cy={-470} r={30} fill="#1c1712" />)}</g> : null}
      {kind === "tonton" ? <path d="M -20 -405 L 0 -360 L 20 -405" fill="#d94a3d" stroke={INK} strokeWidth={4} /> : null}
      {kind === "ernie" ? <g><rect x={-60} y={-370} width={44} height={34} rx={6} fill="#e5c04a" stroke={INK} strokeWidth={4} /><path d="M 30 -380 Q 50 -330 40 -300" fill="none" stroke="#e5c04a" strokeWidth={5} /><circle cx={40} cy={-296} r={9} fill="#cfcfcf" stroke={INK} strokeWidth={3} /><text x={0} y={-250} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill="#e5c04a" transform={mirror ? "scale(-1 1)" : undefined}>SECURITY</text></g> : null}
      {kind === "bea" || kind === "kid1" || kind === "kid2" ? <path d="M -20 -405 L 0 -372 L 20 -405" fill={kind === "bea" ? "#3a7bd5" : "#2f5d9e"} stroke={INK} strokeWidth={4} /> : null}
      {kind === "toto" ? <path d="M -100 -230 L 100 -230 L 110 -170 L -110 -170 Z" fill={L.top} stroke={INK} strokeWidth={6} /> : null}
      {kind === "lando" ? <path d="M -60 -380 L -40 -210 M 60 -380 L 40 -210" stroke="#8a4f22" strokeWidth={8} /> : null}
      {kind === "tyrel" ? <g>{[-300, -270].map((y, i) => <rect key={y} x={-98} y={y} width={196} height={20} fill={["#f2c94c", "#2f5d9e"][i]} />)}</g> : null}
      {gown ? <path d="M -100 -330 L 100 -330 L 170 0 L -170 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} /> : null}
      {kind === "vet" ? <g><path d="M -40 -390 Q -60 -300 -10 -270 Q 40 -260 40 -330" fill="none" stroke="#555" strokeWidth={8} /><circle cx={40} cy={-330} r={14} fill="#bbb" stroke={INK} strokeWidth={4} /></g> : null}
      {kind === "padre" ? <path d="M -40 -400 L -40 -200 M 40 -400 L 40 -200" stroke="#7b4cc9" strokeWidth={22} /> : null}
      {kind === "mercy" ? <g><rect x={-40} y={-380} width={6} height={110} fill="#ffd23f" /><rect x={-60} y={-275} width={46} height={60} rx={6} fill="#fff" stroke={INK} strokeWidth={4} /><text x={-37} y={-238} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={13} fill={INK}>NIGHT</text></g> : null}
      {kind === "liza" ? <path d="M -72 -360 L 72 -360 L 86 -196 L -86 -196 Z" fill="#3f9c6b" stroke={INK} strokeWidth={5} /> : null}
      {kind === "lolo" ? <g>{[-300, -260, -220].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#cbbf9f" />)}<path d="M -40 -404 L 0 -370 L 40 -404" fill="none" stroke="#cbbf9f" strokeWidth={6} /></g> : null}
      {kind === "elena" ? <path d="M -30 -404 L -30 -200 M 30 -404 L 30 -200" stroke="#6f8fbf" strokeWidth={8} /> : null}
      {/* back arm */}
      <g transform={`translate(-92 -388) rotate(${12 - sw * 0.6})`}>
        <rect x={-17} y={0} width={34} height={165} rx={16} fill={L.top} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={170} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
        {bag ? <g transform="translate(-30 160)"><rect width={70} height={80} rx={6} fill="#e9d3a6" stroke={INK} strokeWidth={5} /><text x={35} y={50} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={16} fill="#7a4f2a">PANDESAL</text></g> : null}
      </g>
      {/* front arm (cane / umbrella / book) */}
      {pocket !== undefined ? (
        <g transform={`translate(92 -388) rotate(${8 + Math.sin(pocket) * 3})`}>
          <rect x={-17} y={0} width={34} height={150} rx={16} fill={L.top} stroke={INK} strokeWidth={6} />
          <path d={`M -26 140 Q 0 ${152 + Math.sin(pocket * 2) * 6} 26 140`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : sign !== undefined ? (
        <g transform={`translate(92 -388) rotate(${-150 + Math.sin(sign) * 18})`}>
          <rect x={-17} y={0} width={34} height={140} rx={16} fill={L.top} stroke={INK} strokeWidth={6} />
          <g transform={`translate(0 150) rotate(${Math.sin(sign * 1.3) * 25})`}>
            <rect x={-22} y={-6} width={44} height={40} rx={12} fill={SKIN} stroke={INK} strokeWidth={5} />
            {[-15, -5, 5, 15].map((x, k) => <rect key={k} x={x - 5} y={28} width={10} height={28 + (k === 0 ? Math.max(0, Math.sin(sign * 2)) * 10 : 0)} rx={5} fill={SKIN} stroke={INK} strokeWidth={3} />)}
            <rect x={-34} y={0} width={14} height={26} rx={6} fill={SKIN} stroke={INK} strokeWidth={3} transform="rotate(-30 -27 13)" />
          </g>
        </g>
      ) : null}
      <g transform={`translate(92 -388) rotate(${-12 + sw * 0.6 - armUp * 90 - umbrella * 140})`} opacity={pocket !== undefined || sign !== undefined ? 0 : 1}>
        <rect x={-17} y={0} width={34} height={165} rx={16} fill={L.top} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={170} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
        {bracelet ? <rect x={-20} y={140} width={40} height={14} rx={5} fill="#fff" stroke={INK} strokeWidth={4} /> : null}
        {cane ? <g><line x1={0} y1={170} x2={10} y2={400} stroke="#7a4f2a" strokeWidth={14} strokeLinecap="round" /><path d="M 0 170 Q -20 150 -36 170" fill="none" stroke="#7a4f2a" strokeWidth={14} strokeLinecap="round" /></g> : null}
        {umbrella > 0 ? <g transform="translate(0 175)"><line x1={0} y1={0} x2={0} y2={-260} stroke={INK} strokeWidth={8} /><path d="M -190 -250 Q 0 -420 190 -250 Z" fill="#3a7bd5" stroke={INK} strokeWidth={7} /></g> : null}
        {rose ? <g transform="translate(4 190) rotate(160) scale(0.8)"><Rose /></g> : null}
        {book ? <g transform="translate(-10 150) rotate(20)"><rect width={90} height={70} rx={6} fill="#ffe14d" stroke={INK} strokeWidth={5} /><line x1={45} y1={0} x2={45} y2={70} stroke={INK} strokeWidth={4} /></g> : null}
      </g>
      {/* head */}
      <g transform={`translate(${lookSide * 10} -500) rotate(${lookSide * 12})`}>
        {kind === "bea" ? <g><path d="M 70 -40 Q 150 -10 120 90 Q 100 20 60 0 Z" fill={L.hair} stroke={INK} strokeWidth={4} /><circle cx={78} cy={-36} r={14} fill="#3a7bd5" stroke={INK} strokeWidth={4} /></g> : null}
        <circle r={86} fill={SKIN} stroke={INK} strokeWidth={7} />
        {kind === "nena" || kind === "lola" || kind === "mama" || kind === "liza" || kind === "elena" || kind === "coring" || kind === "ycoring" || kind === "joana" || kind === "joanaw" || kind === "mercy" ? <g><path d="M -90 10 Q -96 -96 0 -96 Q 96 -96 90 10 Q 60 -54 0 -56 Q -60 -54 -90 10 Z" fill={L.hair} /><circle cy={-96} r={34} fill={L.hair} /></g>
          : <path d="M -86 -6 Q -84 -94 0 -94 Q 84 -94 86 -6 Q 50 -60 0 -56 Q -50 -60 -86 -6 Z" fill={L.hair} />}
        {kind === "joana" || kind === "joanaw" || kind === "mercy" ? <g><rect x={-96} y={-20} width={34} height={170} rx={16} fill={L.hair} /><rect x={62} y={-20} width={34} height={170} rx={16} fill={L.hair} /></g> : null}
        {cowboy ? <g><ellipse cx={0} cy={-62} rx={150} ry={26} fill="#8a5a36" stroke={INK} strokeWidth={6} /><path d="M -70 -64 Q -70 -150 0 -150 Q 70 -150 70 -64 Z" fill="#a8703f" stroke={INK} strokeWidth={6} /><rect x={-70} y={-86} width={140} height={14} fill="#5a3f28" /></g> : null}
        {kind === "mercy" ? <g><path d="M -92 -10 Q -96 -110 0 -112 Q 96 -110 92 -10" fill="none" stroke="#333" strokeWidth={12} /><rect x={-108} y={-20} width={28} height={50} rx={10} fill="#333" /><rect x={80} y={-20} width={28} height={50} rx={10} fill="#333" /><path d="M -94 26 Q -80 70 -30 66" fill="none" stroke="#333" strokeWidth={6} /><circle cx={-30} cy={66} r={8} fill="#333" />{[-30, 30].map((x) => <path key={x} d={`M ${x - 18} 30 Q ${x} 40 ${x + 18} 30`} fill="none" stroke="#7a5a8a" strokeWidth={5} />)}</g> : null}
        {kind === "nonoy" ? <g><path d="M -88 -40 Q 0 -140 88 -40 Z" fill="#d94a3d" stroke={INK} strokeWidth={6} /><path d="M 60 -44 L 140 -34 L 136 -22 L 56 -30 Z" fill="#b03a2f" stroke={INK} strokeWidth={4} /></g> : null}
        {kind === "ycoring" ? <g><path d="M -20 60 Q -30 140 -10 200" fill="none" stroke={L.hair} strokeWidth={26} strokeLinecap="round" /><path d="M -34 150 L -10 136 L 14 150 L -10 164 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} /></g> : null}
        {kind === "lando" ? <path d="M -150 -40 L 0 -150 L 150 -40 Q 0 -20 -150 -40 Z" fill="#d9b26a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : null}
        {kind === "ernie" ? <g><path d="M -92 -40 Q 0 -150 92 -40 Z" fill="#2b3f6b" stroke={INK} strokeWidth={6} /><path d="M -94 -40 Q 0 -60 118 -34 L 114 -22 Q 0 -44 -94 -28 Z" fill="#1a2533" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-80} r={14} fill="#e5c04a" stroke={INK} strokeWidth={4} /></g> : null}
        {kind === "ben" || kind === "tanod" ? <g><path d="M -92 -40 Q 0 -146 92 -40 Z" fill={kind === "ben" ? "#8a6d4c" : "#22303f"} stroke={INK} strokeWidth={6} /><path d="M -94 -40 Q 0 -60 118 -34 L 114 -22 Q 0 -44 -94 -28 Z" fill={kind === "ben" ? "#6e5538" : "#1a2533"} stroke={INK} strokeWidth={5} /></g> : null}
        {kind === "lolo" ? <path d="M -86 -6 Q -84 -94 0 -94 Q 84 -94 86 -6 Q 60 -70 -20 -66 Q -60 -60 -86 -6 Z M -20 -66 L -10 -94" fill={L.hair} stroke={L.hair} strokeWidth={4} /> : null}
        {veil ? <path d="M -100 -60 Q 0 -150 100 -60 L 130 200 Q 0 160 -130 200 Z" fill="rgba(255,255,255,.75)" stroke="#ddd" strokeWidth={4} /> : null}
        {kind === "ben" || kind === "lola" || (kind === "elena" && !young) ? [-30, 30].map((x) => <circle key={x} cx={x} cy={8} r={22} fill="none" stroke={INK} strokeWidth={6} />) : null}
        {back ? null : kind === "lando" ? [-30, 30].map((x) => <line key={x} x1={x - 12} y1={8} x2={x + 12} y2={8} stroke={INK} strokeWidth={6} strokeLinecap="round" />) : [-30, 30].map((x) => <circle key={x} cx={x} cy={8} r={8} fill={INK} />)}
        {glasses ? <g>{[-30, 30].map((x) => <rect key={x} x={x - 26} y={-12} width={52} height={40} rx={10} fill="rgba(200,230,255,.35)" stroke={INK} strokeWidth={6} />)}<line x1={-4} y1={4} x2={4} y2={4} stroke={INK} strokeWidth={6} /></g> : null}
        <circle cx={-52} cy={38} r={12} fill="#f39b9b" opacity={0.5} /><circle cx={52} cy={38} r={12} fill="#f39b9b" opacity={0.5} />
        {face === "shock" ? <ellipse cx={0} cy={52} rx={13} ry={18} fill={INK} /> : face === "sad" ? <path d="M -18 56 Q 0 42 18 56" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : face === "happy" ? <path d="M -26 40 Q 0 72 26 40 Z" fill={INK} />
          : face === "neutral" ? <line x1={-14} y1={50} x2={14} y2={50} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : <path d="M -20 44 Q 0 62 20 44" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        {kind === "ben" ? <path d="M -40 70 Q 0 92 40 70" fill="none" stroke="#e8e8e8" strokeWidth={10} strokeLinecap="round" /> : null}
        {kind === "lolo" && !young ? <path d="M -30 30 Q 0 20 30 30" fill="none" stroke="#e8e8e8" strokeWidth={9} strokeLinecap="round" /> : null}
        {ears ? [-1, 1].map((k) => <g key={k}><rect x={k * 96 - 22} y={-30} width={44} height={60} rx={16} fill={SKIN} stroke={INK} strokeWidth={5} /></g>) : null}
        {mouth ? <ellipse cx={0} cy={50} rx={11} ry={9} fill={INK} /> : null}
        {back ? <g><circle r={83} fill={L.hair} />{kind === "ycoring" ? <path d="M -34 40 L -10 26 L 14 40 L -10 54 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} /> : null}</g> : null}
      </g>
    </g>
  );
};

/** side-view jeepney, origin bottom-centre, ~620 px long */
export const Jeepney: React.FC<{ wheel?: number }> = ({ wheel = 0 }) => (
  <g>
    <rect x={-310} y={-300} width={620} height={230} rx={22} fill="#e6e8ec" stroke={INK} strokeWidth={8} />
    <rect x={-310} y={-130} width={620} height={26} fill="#d94a3d" />
    <rect x={-310} y={-104} width={620} height={14} fill="#2f6fd0" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-280 + i * 84} y={-270} width={66} height={90} rx={8} fill="#9fd0f0" stroke={INK} strokeWidth={5} />)}
    <rect x={250} y={-300} width={70} height={40} rx={6} fill="#ffe14d" stroke={INK} strokeWidth={5} />
    <rect x={-300} y={-340} width={360} height={44} rx={10} fill="#ffd166" stroke={INK} strokeWidth={6} />
    <text x={-120} y={-308} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={28} fill={INK}>BARANGAY · CENTRO</text>
    {[-200, 200].map((x) => <g key={x} transform={`translate(${x} -70) rotate(${wheel})`}><circle r={52} fill={INK} /><circle r={22} fill="#bbb" /><rect x={-4} y={-22} width={8} height={44} fill="#777" /></g>)}
  </g>
);

const SKIES = {
  golden: ["#ffd9a0", "#f6a04d"],
  flash: ["#f7e2b8", "#e8b27a"],
  rain: ["#6e7f9e", "#4a5a78"],
  dusk: ["#7b6cc9", "#f2a07b"],
};
export type Sky = keyof typeof SKIES;
/** the jeepney-stop set: sky, store, waiting shed with the 5 PM clock */
export const Stop: React.FC<{ sky: Sky; clockPop?: number; children?: React.ReactNode; list?: React.ReactNode; rain?: number; t?: number }> = ({ sky, clockPop = 0, children, list, rain = 0, t = 0 }) => {
  const [a, b] = SKIES[sky];
  const s = 1 + 0.25 * Math.max(0, clockPop);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs><linearGradient id={`sky-${sky}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#sky-${sky})`} />
      {sky === "golden" || sky === "flash" ? <circle cx={820} cy={520} r={110} fill="#fff3c4" opacity={0.85} /> : null}
      {/* sari-sari store */}
      <g transform="translate(640 1180)">
        <rect x={0} y={-560} width={440} height={560} fill="#d9b48a" stroke={INK} strokeWidth={8} />
        <rect x={-20} y={-600} width={480} height={70} fill="#2f9e5e" stroke={INK} strokeWidth={8} />
        <text x={220} y={-552} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill="#fff">SARI-SARI</text>
        <rect x={40} y={-470} width={360} height={200} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={60 + (i % 4) * 85} y={-450 + Math.floor(i / 4) * 90} width={60} height={70} rx={6} fill={["#ffd166", "#ef476f", "#06d6a0", "#118ab2"][i % 4]} stroke={INK} strokeWidth={4} />)}
        {list}
      </g>
      {/* road + sidewalk */}
      <rect y={1180} width={1080} height={120} fill="#bfb2a2" stroke={INK} strokeWidth={6} />
      <rect y={1300} width={1080} height={620} fill="#55565e" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 280} y={1560} width={160} height={16} fill="#f2f2f2" />)}
      {/* waiting shed + clock post */}
      <g transform="translate(250 1240)">
        <rect x={-210} y={-520} width={420} height={40} rx={8} fill="#2f6fd0" stroke={INK} strokeWidth={7} />
        {[-190, 190].map((x) => <rect key={x} x={x - 8} y={-480} width={16} height={480} fill="#6b7280" stroke={INK} strokeWidth={4} />)}
        <rect x={-160} y={-170} width={320} height={26} rx={8} fill="#a77b4f" stroke={INK} strokeWidth={5} />
        <g transform={`translate(0 -620) scale(${s})`}>
          <circle r={66} fill="#fffdf7" stroke={INK} strokeWidth={8} />
          <line x1={0} y1={0} x2={0} y2={-44} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={0} x2={-30} y2={18} stroke={COLLAR} strokeWidth={10} strokeLinecap="round" />
          <circle r={7} fill={INK} />
        </g>
      </g>
      {children}
      {rain > 0 ? Array.from({ length: 90 }).map((_, i) => {
        const x = (i * 137.3) % 1080, y = ((i * 211.7) % 1920 + t * 1500) % 1920;
        return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#d6e4f5" strokeWidth={3} opacity={0.6 * rain} />;
      }) : null}
    </svg>
  );
};
