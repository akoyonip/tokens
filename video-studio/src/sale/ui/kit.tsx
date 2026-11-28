import React from "react";
import { DISPLAY } from "../fonts";
import { pop } from "../util";

export const INK = "#1d1d22";
export const YEL = "#ffd84d";
export const RED = "#f0483e";
export const GRN = "#3ddc84";
export const NAVY = "radial-gradient(circle at 50% 42%, #1a2c4f 0%, #0c1528 55%, #05080f 100%)";
export const glow = "0 0 22px rgba(255,255,255,.28), 0 5px 0 rgba(0,0,0,.35)";

export const T: React.FC<{ size: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ size, color = "#fff", weight = 800, style, children }) => (
  <div style={{ font: `${weight} ${size}px/1.08 ${DISPLAY}`, color, textShadow: glow, textTransform: "uppercase", letterSpacing: -0.5, ...style }}>{children}</div>
);

/** Red rubber stamp with double border (reference style) */
export const Stamp: React.FC<{ t: number; at: number; text: string; size?: number; rot?: number; style?: React.CSSProperties; color?: string }> = ({ t, at, text, size = 96, rot = -8, style, color = RED }) => {
  if (t < at) return null;
  const s = 1 + 1.6 * Math.exp(-(t - at) * 16);
  return (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, (t - at) * 12), ...style }}>
      <div style={{ border: `9px solid ${color}`, borderRadius: 18, padding: 7 }}>
        <div style={{ border: `4px solid ${color}`, borderRadius: 10, padding: "8px 26px", font: `900 ${size}px/1 ${DISPLAY}`, color, textTransform: "uppercase", whiteSpace: "nowrap" }}>{text}</div>
      </div>
    </div>
  );
};

/** Yellow tilted sticker label */
export const Sticker: React.FC<{ t: number; at: number; text: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ t, at, text, size = 54, rot = -5, style }) =>
  t < at ? null : (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${Math.min(1.12, pop(t, at, 13))})`, font: `italic 900 ${size}px/1 ${DISPLAY}`, color: YEL, textShadow: `0 4px 0 ${INK}, 0 0 18px rgba(255,216,77,.35)`, textTransform: "uppercase", whiteSpace: "nowrap", ...style }}>{text}</div>
  );

export const NameCard: React.FC<{ t: number; at: number; name: string; sub: string; style?: React.CSSProperties }> = ({ t, at, name, sub, style }) =>
  t < at ? null : (
    <div style={{ position: "absolute", transform: `translateY(${(1 - Math.min(1, pop(t, at, 12))) * 40}px)`, opacity: Math.min(1, (t - at) * 6), background: "#0e1626", border: "3px solid #2a3a5a", borderRadius: 18, padding: "14px 36px", textAlign: "center", ...style }}>
      <div style={{ font: `800 58px/1.1 ${DISPLAY}`, color: "#fff" }}>{name}</div>
      <div style={{ font: `700 32px/1.2 ${DISPLAY}`, color: YEL }}>{sub}</div>
    </div>
  );

/** SALE price tag (SVG, centred on 0,0, ~ 420×260) */
export const SaleTag: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <path d="M -210 -130 L 140 -130 L 220 0 L 140 130 L -210 130 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={150} cy={0} r={18} fill="#0c1528" stroke={INK} strokeWidth={6} />
    <text x={-40} y={-22} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={110} fill="#fff">SALE</text>
    <text x={-40} y={88} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={84} fill="#fff">−50%</text>
  </g>
);

/** Wallet; squash 0..1 flattens it, fat 0..1 bulges with cash */
export const Wallet: React.FC<{ squash?: number; fat?: number }> = ({ squash = 0, fat = 1 }) => {
  const h = 170 * (1 - squash * 0.75) * (0.75 + 0.25 * fat);
  return (
    <g>
      <rect x={-160} y={-h} width={320} height={h} rx={34} fill="#8a5a33" stroke={INK} strokeWidth={8} />
      {fat > 0.3 && squash < 0.5 ? <rect x={-120} y={-h - 26 * fat} width={240} height={40} rx={8} fill={GRN} stroke={INK} strokeWidth={6} /> : null}
      <rect x={20} y={-h * 0.7} width={160} height={h * 0.42} rx={20} fill="#6e4426" stroke={INK} strokeWidth={8} />
      <circle cx={140} cy={-h * 0.49} r={12} fill="#e8c27a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export type Face = "neutral" | "smile" | "tempted" | "shock";
/** Mia: flat cartoon shopper, origin at feet. walk = phase (radians) or null */
export const Mia: React.FC<{ face?: Face; walk?: number | null; armUp?: number; holding?: "list" | "socks" | "none"; flip?: boolean }> = ({ face = "neutral", walk = null, armUp = 0, holding = "list", flip = false }) => {
  const sw = walk === null ? 0 : Math.sin(walk) * 22;
  const bob = walk === null ? 0 : Math.abs(Math.sin(walk)) * -8;
  const eye = face === "tempted" || face === "shock" ? 13 : 8;
  return (
    <g transform={`scale(${flip ? -1 : 1},1) translate(0 ${bob})`}>
      {/* legs */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 30} -210) rotate(${s * sw})`}>
          <rect x={-19} y={0} width={38} height={200} rx={18} fill="#2b2f45" stroke={INK} strokeWidth={6} />
          <ellipse cx={8} cy={204} rx={34} ry={16} fill={INK} />
        </g>
      ))}
      {/* tote bag */}
      <path d="M -120 -380 Q -100 -470 -60 -400" fill="none" stroke="#c9b48a" strokeWidth={10} />
      <rect x={-170} y={-380} width={100} height={120} rx={12} fill="#e9dcc0" stroke={INK} strokeWidth={6} />
      {/* body */}
      <path d="M -95 -400 Q 0 -440 95 -400 L 110 -200 Q 0 -185 -110 -200 Z" fill="#e3a92b" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <line x1={0} y1={-415} x2={0} y2={-195} stroke={INK} strokeWidth={5} />
      {/* back arm */}
      <g transform={`translate(-95 -390) rotate(${12 - sw * 0.6})`}>
        <rect x={-18} y={0} width={36} height={170} rx={18} fill="#e3a92b" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={176} r={22} fill="#f3c9a4" stroke={INK} strokeWidth={5} />
      </g>
      {/* front arm (holds list / socks) */}
      <g transform={`translate(95 -390) rotate(${-12 + sw * 0.6 - armUp * 95})`}>
        <rect x={-18} y={0} width={36} height={170} rx={18} fill="#e3a92b" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={176} r={22} fill="#f3c9a4" stroke={INK} strokeWidth={5} />
        {holding === "list" ? (
          <g transform="translate(14 150) rotate(8)">
            <rect x={0} y={0} width={70} height={92} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
            {[22, 42, 62].map((y) => <line key={y} x1={12} y1={y} x2={58} y2={y} stroke="#9aa" strokeWidth={5} />)}
          </g>
        ) : holding === "socks" ? (
          <g transform="translate(6 160)">
            <path d="M 0 0 L 0 60 Q 0 85 30 85 L 55 85 Q 70 85 70 70 Q 70 58 50 55 L 30 55 L 30 0 Z" fill="#6fb7ff" stroke={INK} strokeWidth={5} />
          </g>
        ) : null}
      </g>
      {/* head */}
      <g transform="translate(0 -505)">
        <circle r={88} fill="#f3c9a4" stroke={INK} strokeWidth={7} />
        <path d="M -94 10 Q -100 -100 0 -98 Q 100 -100 94 10 L 82 30 Q 70 -40 20 -48 Q -40 -30 -60 -52 Q -78 -10 -82 30 Z" fill="#1b1b21" />
        {[-32, 32].map((x) => (
          <g key={x}>
            <circle cx={x} cy={8} r={eye} fill={INK} />
            {eye > 10 ? <circle cx={x + 4} cy={4} r={4} fill="#fff" /> : null}
          </g>
        ))}
        <circle cx={-52} cy={36} r={13} fill="#f39b9b" opacity={0.55} />
        <circle cx={52} cy={36} r={13} fill="#f39b9b" opacity={0.55} />
        {face === "smile" ? <path d="M -24 42 Q 0 66 24 42" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : face === "shock" ? <ellipse cx={0} cy={52} rx={14} ry={19} fill={INK} />
          : face === "tempted" ? <path d="M -18 48 Q 0 60 18 48" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : <line x1={-16} y1={50} x2={16} y2={50} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      </g>
    </g>
  );
};

/** Dim mall interior with framed windows and a shelf (reference-style muted room) */
export const Mall: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b4b51" /><stop offset="1" stopColor="#5d5d63" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="#0b0d12" />
    <rect y={180} width={1080} height={1000} fill="url(#wall)" />
    {[60, 400, 740].map((x) => <rect key={x} x={x} y={260} width={280} height={300} fill="#8b8b90" stroke="#2a2a2e" strokeWidth={10} />)}
    <rect y={1180} width={1080} height={320} fill="#3b3229" />
    <rect y={1180} width={1080} height={14} fill="#2a231c" />
    {/* shelf on the right */}
    <g>
      <rect x={640} y={640} width={400} height={560} fill="#6b5a45" stroke={INK} strokeWidth={8} />
      {[790, 950].map((y) => <rect key={y} x={640} y={y} width={400} height={16} fill="#4a3d2f" />)}
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={660 + (i % 3) * 126} y={680 + Math.floor(i / 3) * 160} width={100} height={100} rx={8}
          fill={["#6fb7ff", "#ff8fa3", "#9be37a", "#ffd166", "#c39bff", "#7fe0d4", "#ffb37a", "#a0c4ff", "#f7a8d8"][i]} stroke={INK} strokeWidth={5} />
      ))}
    </g>
    {children}
  </svg>
);
