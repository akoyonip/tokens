import React from "react";
import { DISPLAY } from "../../sale/fonts";
import { pop } from "../util";

export const INK = "#1b1b22";
export const YEL = "#ffe14d";
export const RED = "#ef4444";
export const SKIN = "#e9b48a";

/** white money card with coloured side bar (reference style) */
export const MoneyCard: React.FC<{ t: number; at: number; big: string; small: string; bar?: string; style?: React.CSSProperties; color?: string }> = ({ t, at, big, small, bar = "#16a34a", style, color = "#15803d" }) =>
  t < at ? null : (
    <div style={{ position: "absolute", transform: `scale(${Math.min(1.08, pop(t, at, 12))})`, background: "#fffdf7", border: `5px solid ${INK}`, borderRadius: 26, padding: "18px 40px 18px 54px", boxShadow: "0 10px 0 rgba(0,0,0,.25)", textAlign: "center", ...style }}>
      <div style={{ position: "absolute", left: 18, top: 18, bottom: 18, width: 10, borderRadius: 5, background: bar }} />
      <div style={{ font: `800 64px/1.05 ${DISPLAY}`, color }}>{big}</div>
      <div style={{ font: `800 26px/1.3 ${DISPLAY}`, color: "#2b2b33", letterSpacing: 2, textTransform: "uppercase" }}>{small}</div>
    </div>
  );

/** red pill label */
export const RedLabel: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; rot?: number; bg?: string }> = ({ t, at, text, style, rot = -4, bg = RED }) =>
  t < at ? null : (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${Math.min(1.1, pop(t, at, 13))})`, background: bg, color: "#fff", border: `4px solid ${INK}`, borderRadius: 40, padding: "10px 28px", font: `800 38px/1 ${DISPLAY}`, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,.25)", ...style }}>{text}</div>
  );

export type Face = "smile" | "neutral" | "worried" | "shock" | "happy";
export type PersonProps = {
  kind: "migs" | "lea" | "jio" | "lender";
  face?: Face;
  walk?: number | null;
  hold?: "payslip" | "none" | "jio" | "pen";
  armUp?: number;
  fever?: boolean;
  thumbs?: boolean;
};
/** flat cartoon person, origin at feet (adult ≈ 560 px tall) */
export const Person: React.FC<PersonProps> = ({ kind, face = "smile", walk = null, hold = "none", armUp = 0, fever = false, thumbs = false }) => {
  const kid = kind === "jio";
  const S = kid ? 0.55 : 1;
  const sw = walk === null ? 0 : Math.sin(walk) * 20;
  const top = kind === "migs" ? "#1f3a6e" : kind === "lea" ? "#ec7fa9" : kind === "lender" ? "#3b3b46" : "#ffcf3f";
  const pants = kind === "migs" ? "#17284d" : kind === "lea" ? "#3b4a7a" : kind === "lender" ? "#22222a" : "#3d7be0";
  const eye = face === "shock" ? 12 : 8;
  return (
    <g transform={`scale(${S})`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 28} -205) rotate(${s * sw})`}>
          <rect x={-19} y={0} width={38} height={196} rx={16} fill={pants} stroke={INK} strokeWidth={6} />
          <ellipse cx={8} cy={200} rx={32} ry={15} fill={INK} />
        </g>
      ))}
      <path d="M -95 -400 Q 0 -432 95 -400 L 106 -198 Q 0 -186 -106 -198 Z" fill={top} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {kind === "migs" ? (
        <g>
          <path d="M -30 -408 L 0 -360 L 30 -408" fill="none" stroke="#e8ecf4" strokeWidth={8} />
          <path d="M 40 -350 l 26 0 l 0 30 l -13 10 l -13 -10 z" fill="#f2c94c" stroke={INK} strokeWidth={4} />
          <rect x={-78} y={-360} width={46} height={16} rx={4} fill="#e8ecf4" stroke={INK} strokeWidth={3} />
          <rect x={-106} y={-212} width={212} height={18} fill="#0f1b33" />
        </g>
      ) : null}
      {/* back arm */}
      <g transform={`translate(-92 -388) rotate(${12 - sw * 0.6 - (hold === "jio" ? 40 : 0)})`}>
        <rect x={-17} y={0} width={34} height={165} rx={16} fill={top} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={170} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
      </g>
      {/* front arm */}
      <g transform={`translate(92 -388) rotate(${-12 + sw * 0.6 - armUp * 100 + (hold === "jio" ? 40 : 0) + (thumbs ? -150 : 0)})`}>
        <rect x={-17} y={0} width={34} height={165} rx={16} fill={top} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={170} r={21} fill={SKIN} stroke={INK} strokeWidth={5} />
        {hold === "payslip" ? (
          <g transform="translate(8 150) rotate(8)"><rect width={84} height={104} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />{[24, 44, 64].map((y) => <line key={y} x1={12} y1={y} x2={70} y2={y} stroke="#9aa" strokeWidth={5} />)}<text x={42} y={92} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={20} fill={RED}>₱5K</text></g>
        ) : hold === "pen" ? <rect x={-5} y={150} width={10} height={70} rx={4} fill="#2563eb" stroke={INK} strokeWidth={4} /> : null}
      </g>
      {/* head */}
      <g transform="translate(0 -500)">
        <circle r={86} fill={SKIN} stroke={INK} strokeWidth={7} />
        {kind === "migs" ? (
          <g>
            <path d="M -88 -6 Q -86 -92 0 -94 Q 86 -92 88 -6 L 72 -20 Q 40 -50 -20 -46 Q -60 -40 -74 -18 Z" fill="#1c1712" />
            <path d="M -96 -40 Q 0 -150 96 -40 Z" fill="#17284d" stroke={INK} strokeWidth={6} />
            <path d="M -98 -40 Q 0 -60 120 -36 L 116 -24 Q 0 -44 -98 -28 Z" fill="#0f1b33" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-78} r={14} fill="#f2c94c" stroke={INK} strokeWidth={4} />
          </g>
        ) : kind === "lea" ? (
          <path d="M -92 30 Q -110 -100 0 -98 Q 110 -100 92 30 L 96 120 L 66 120 Q 70 -30 20 -50 Q -50 -30 -66 -40 Q -76 40 -66 120 L -96 120 Z" fill="#2a1d16" />
        ) : kind === "lender" ? (
          <path d="M -86 -10 Q -84 -96 0 -96 Q 84 -96 86 -10 Q 40 -70 -30 -60 Q -60 -50 -86 -10 Z" fill="#111" />
        ) : (
          <path d="M -80 -20 Q -70 -96 0 -94 Q 70 -96 80 -20 Q 40 -60 0 -56 Q -40 -60 -80 -20 Z" fill="#2a1d16" />
        )}
        {kind === "lender" ? <g><rect x={-62} y={-6} width={52} height={30} rx={10} fill="#111" /><rect x={10} y={-6} width={52} height={30} rx={10} fill="#111" /><line x1={-10} y1={4} x2={10} y2={4} stroke="#111" strokeWidth={6} /></g> : null}
        {[-30, 30].map((x) => <g key={x}><circle cx={x} cy={10} r={eye} fill={INK} />{eye > 10 ? <circle cx={x + 4} cy={6} r={4} fill="#fff" /> : null}</g>)}
        {face === "worried" ? [-30, 30].map((x) => <line key={x} x1={x - 16} y1={-14 + (x < 0 ? 6 : 0)} x2={x + 16} y2={-14 + (x < 0 ? 0 : 6)} stroke={INK} strokeWidth={6} strokeLinecap="round" />) : null}
        <circle cx={-50} cy={36} r={13} fill={fever ? "#ef4444" : "#f39b9b"} opacity={fever ? 0.8 : 0.5} />
        <circle cx={50} cy={36} r={13} fill={fever ? "#ef4444" : "#f39b9b"} opacity={fever ? 0.8 : 0.5} />
        {face === "smile" || face === "happy" ? <path d={face === "happy" ? "M -28 38 Q 0 74 28 38 Z" : "M -22 42 Q 0 64 22 42"} fill={face === "happy" ? INK : "none"} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : face === "shock" ? <ellipse cx={0} cy={52} rx={14} ry={19} fill={INK} />
          : face === "worried" ? <path d="M -20 56 Q 0 40 20 56" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : <line x1={-16} y1={50} x2={16} y2={50} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        {fever ? <g transform="translate(40 40) rotate(-30)"><rect x={0} y={-6} width={70} height={12} rx={6} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={70} cy={0} r={9} fill={RED} stroke={INK} strokeWidth={4} /></g> : null}
      </g>
    </g>
  );
};

/** navy grid backdrop (reference data beats) */
export const NavyGrid: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
    <defs>
      <radialGradient id="ng" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor="#1d3263" /><stop offset="1" stopColor="#0a1430" /></radialGradient>
      <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="2" /></pattern>
    </defs>
    <rect width={1080} height={1920} fill="url(#ng)" />
    <rect width={1080} height={1920} fill="url(#grid)" />
  </svg>
);
