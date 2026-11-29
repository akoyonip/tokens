import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import { Human, INK, YEL } from "../aspin/ui/kit";
import { Parrot } from "../parrot/ui/Scenes";
import { Slipper } from "../tsinelas/ui/Scenes";
import { Cup } from "../yelo/ui/Scenes";

const RED = "#e5484d";
const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  return ready;
};
const at = (x: number, y: number, s: number, el: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{el}</g>;
/** the circular "twist" arrow around a play button: the channel mark */
const TwistMark: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={150} fill={YEL} stroke={INK} strokeWidth={12} />
    <path d="M -100 -66 A 120 120 0 1 1 -116 30" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="butt" />
    <path d="M -150 10 L -84 14 L -120 70 Z" fill={INK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -38 -60 L 66 0 L -38 60 Z" fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
  </g>
);

/** Facebook Page cover, 1640×624. Text stays in the centre safe zone (mobile crops the sides). */
export const PageCover: React.FC = () => {
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ background: "#1b1b22" }}>
      <svg width={1640} height={624} viewBox="0 0 1640 624" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="cv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffcf9e" /><stop offset="0.5" stopColor="#f6a96b" /><stop offset="1" stopColor="#7b6cc9" /></linearGradient>
          <radialGradient id="glow" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stopColor="#fff6d6" stopOpacity="0.9" /><stop offset="1" stopColor="#fff6d6" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={1640} height={624} fill="url(#cv)" />
        <ellipse cx={820} cy={260} rx={560} ry={260} fill="url(#glow)" />
        {Array.from({ length: 26 }).map((_, i) => <text key={i} x={(i * 173) % 1640} y={40 + ((i * 97) % 560)} fontSize={34} fontFamily={DISPLAY} fontWeight={800} fill="rgba(255,255,255,.18)">?</text>)}
        <rect y={540} width={1640} height={84} fill="rgba(27,27,34,.35)" />
        {/* left group: Lolo Andres with the rose, Kiko on a perch */}
        {at(170, 600, 0.62, <Human kind="lolo" face="happy" rose armUp={0.35} />)}
        <g transform="translate(330 470) scale(0.7)"><line x1={-80} y1={0} x2={80} y2={0} stroke="#7a4f2a" strokeWidth={14} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={200} stroke="#7a4f2a" strokeWidth={12} /><Parrot t={0.3} /></g>
        {at(470, 600, 0.58, <Human kind="bea" face="happy" sign={0.8} />)}
        {/* right group: Mang Ernie, Toto with two cups, Aling Coring with the slipper */}
        {at(1240, 600, 0.6, <Human kind="ernie" mirror face="happy" armUp={0.25} />, true)}
        {at(1390, 600, 0.6, <Human kind="toto" face="smile" />)}
        <g transform="translate(1390 520)"><rect x={-90} y={-12} width={180} height={18} rx={4} fill="#a77b4f" stroke={INK} strokeWidth={4} /><g transform="translate(-40 -12) scale(0.55)"><Cup /></g><g transform="translate(35 -12) scale(0.55)"><Cup glow={0.7} /></g></g>
        {at(1535, 600, 0.6, <Human kind="coring" face="happy" />, true)}
        <g transform="translate(1595 545)"><Slipper rot={-70} s={0.4} /></g>
        {/* centre: title block */}
        <g transform="translate(820 0)">
          <g transform="translate(-300 205)"><TwistMark s={0.5} /></g>
        </g>
      </svg>
      {ready ? (
        <div style={{ position: "absolute", left: 600, top: 120, width: 560, textAlign: "left" }}>
          <div style={{ font: `800 92px/0.95 ${DISPLAY}`, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", letterSpacing: 1 }}>CTRL ALT<br /><span style={{ color: YEL }}>DELIGHT</span></div>
          <div style={{ marginTop: 18, display: "inline-block", background: INK, color: "#fff", borderRadius: 14, padding: "10px 20px", font: `800 34px ${DISPLAY}` }}>Pinoy stories with plot twists</div>
          <div style={{ marginTop: 12, font: `800 30px ${DISPLAY}`, color: INK }}>Bagong reel linggo-linggo</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Facebook profile picture, 720×720 (shown as a circle) */
export const PageAvatar: React.FC = () => {
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ background: "#1b1b22" }}>
      <svg width={720} height={720} viewBox="0 0 720 720" style={{ position: "absolute" }}>
        <defs><radialGradient id="av" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor="#ffb36b" /><stop offset="1" stopColor="#7b4cc9" /></radialGradient></defs>
        <rect width={720} height={720} fill="url(#av)" />
        <g transform="translate(360 300)"><TwistMark s={1.15} /></g>
      </svg>
      {ready ? <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", font: `800 86px/1 ${DISPLAY}`, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>C<span style={{ color: YEL }}>A</span>D</div> : null}
    </AbsoluteFill>
  );
};
