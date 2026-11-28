import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { EV, lerp, pop, prog, rand, SceneData } from "../util";
import { INK, MoneyCard, NavyGrid, Person, RED, RedLabel, YEL } from "./kit";

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>{children}</svg>;
const peso = (n: number) => "₱" + Math.round(n).toLocaleString("en-US");
const Note: React.FC<{ text?: string }> = ({ text = "Halimbawa lang ang mga halaga · illustrative" }) => (
  <div style={{ position: "absolute", bottom: 330, width: "100%", textAlign: "center", font: `700 24px ${DISPLAY}`, color: "rgba(255,255,255,.55)" }}>{text}</div>
);

// ---------- backgrounds ----------
export const Precinct: React.FC = () => (
  <Svg>
    <rect width={1080} height={1920} fill="#1b2440" />
    <rect y={1240} width={1080} height={680} fill="#2a2f3d" />
    <rect x={120} y={520} width={360} height={260} fill="#a77b4f" stroke={INK} strokeWidth={8} />
    {[[150, 550], [270, 560], [380, 545], [180, 660], [320, 670]].map(([x, y], i) => <rect key={i} x={x} y={y} width={80} height={80} fill={["#fff", "#ffe08a", "#cfe8ff", "#ffd1dc", "#e2ffd1"][i]} transform={`rotate(${(i % 2 ? 4 : -5)} ${x} ${y})`} />)}
    <rect x={600} y={420} width={8} height={160} fill="#111" /><path d="M 560 580 L 648 580 L 620 620 L 588 620 Z" fill="#ffd166" />
    <ellipse cx={604} cy={640} rx={140} ry={40} fill="#ffd166" opacity={0.12} />
    <rect x={640} y={720} width={340} height={520} fill="#24314f" stroke={INK} strokeWidth={8} /><rect x={680} y={760} width={260} height={110} fill="#334672" />
    <text x={810} y={830} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={44} fill="#cfe0ff">PRECINCT</text>
  </Svg>
);
export const Sunny: React.FC = () => (
  <Svg>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b8ff0" /><stop offset="1" stopColor="#a9dcff" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    <circle cx={860} cy={500} r={90} fill="#fff4b0" /><circle cx={860} cy={500} r={150} fill="#fff4b0" opacity={0.25} />
    {[[180, 520], [520, 600]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx={90} ry={34} fill="#fff" /><ellipse cx={x + 50} cy={y - 18} rx={60} ry={30} fill="#fff" /></g>)}
    <path d="M 0 1000 Q 270 860 540 980 Q 810 860 1080 980 L 1080 1920 L 0 1920 Z" fill="#5cc46a" />
    <rect y={1270} width={1080} height={650} fill="#d9b07a" />
    <g transform="translate(640 900)">
      <rect x={0} y={0} width={340} height={300} fill="#f6e7c9" stroke={INK} strokeWidth={8} />
      <path d="M -30 10 L 170 -150 L 370 10 Z" fill="#d9534f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={130} y={140} width={80} height={160} fill="#8a5a33" stroke={INK} strokeWidth={6} />
      <rect x={30} y={70} width={80} height={70} fill="#9fd8ff" stroke={INK} strokeWidth={6} /><rect x={230} y={70} width={80} height={70} fill="#9fd8ff" stroke={INK} strokeWidth={6} />
    </g>
    <g transform="translate(110 1000)"><rect x={-14} y={0} width={28} height={280} fill="#7a5230" stroke={INK} strokeWidth={6} /><circle cy={-30} r={110} fill="#3fa34d" stroke={INK} strokeWidth={8} />{[[-40, -40], [30, -10], [10, -70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#ffd23f" stroke={INK} strokeWidth={4} />)}</g>
  </Svg>
);
export const RainCity: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <rect width={1080} height={1920} fill="#141c33" />
    {Array.from({ length: 7 }).map((_, i) => {
      const w = 150 + rand(i, 1) * 80, h = 500 + rand(i, 2) * 500, x = i * 160 - 30;
      return <g key={i}><rect x={x} y={1240 - h} width={w} height={h} fill="#1f2a48" stroke={INK} strokeWidth={6} />
        {Array.from({ length: Math.floor(h / 90) }).map((__, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 25 + c * 60} y={1240 - h + 30 + r * 90} width={36} height={46} fill={rand(i * 9 + r, c) > 0.45 ? "#ffd166" : "#2c3a60"} />))}</g>;
    })}
    <rect y={1240} width={1080} height={680} fill="#3a3f4d" />
    {[200, 560, 860].map((x) => <ellipse key={x} cx={x} cy={1420} rx={110} ry={16} fill="#5b6a8a" opacity={0.5} />)}
    {Array.from({ length: 70 }).map((_, i) => {
      const x = rand(i, 3) * 1080, y = ((rand(i, 4) * 1920 + t * 1400) % 1920);
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 44} stroke="#9fb6e0" strokeWidth={3} opacity={0.55} />;
    })}
  </Svg>
);
export const Kitchen: React.FC = () => (
  <Svg>
    <rect width={1080} height={1920} fill="#f7e2c0" />
    <rect x={620} y={420} width={340} height={380} fill="#bfe6ff" stroke={INK} strokeWidth={8} /><line x1={790} y1={420} x2={790} y2={800} stroke={INK} strokeWidth={8} /><line x1={620} y1={610} x2={960} y2={610} stroke={INK} strokeWidth={8} />
    <circle cx={880} cy={500} r={46} fill="#fff1a6" />
    <rect y={1240} width={1080} height={680} fill="#c98f5a" />
    <rect x={120} y={1060} width={840} height={36} rx={10} fill="#8a5a33" stroke={INK} strokeWidth={7} />
    <rect x={180} y={1096} width={26} height={160} fill="#8a5a33" stroke={INK} strokeWidth={6} /><rect x={874} y={1096} width={26} height={160} fill="#8a5a33" stroke={INK} strokeWidth={6} />
  </Svg>
);

// ---------- scenes ----------
export const Payslip: React.FC<{ rows: [string, string, boolean?][]; net: string; netColor?: string; width?: number }> = ({ rows, net, netColor = INK, width = 600 }) => (
  <div style={{ width, background: "#fffdf7", border: `6px solid ${INK}`, borderRadius: 22, padding: "30px 40px", boxShadow: "0 14px 0 rgba(0,0,0,.3)" }}>
    <div style={{ font: `800 40px ${DISPLAY}`, color: INK, letterSpacing: 4, textAlign: "center", marginBottom: 14 }}>PAYSLIP</div>
    {rows.map(([l, r, red], i) => (
      <div key={i} style={{ display: "flex", justifyContent: "space-between", font: `700 31px/1.5 ${DISPLAY}`, color: red ? RED : "#333", borderBottom: "3px dashed #ddd" }}><span>{l}</span><span>{r}</span></div>
    ))}
    <div style={{ display: "flex", justifyContent: "space-between", font: `800 44px/1.6 ${DISPLAY}`, color: netColor, marginTop: 6 }}><span>NET PAY</span><span>{net}</span></div>
  </div>
);

const S1: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, EV.s1_pull, EV.s1_pull + 0.9, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Precinct />
      <Svg>{k > 0 ? <g transform={`translate(540 ${lerp(1900, 1420, k)})`}><Person kind="migs" face="shock" hold="payslip" armUp={0.55} /></g> : null}</Svg>
      <div style={{ position: "absolute", left: lerp(240, 120, k), top: lerp(560, 400, k), transform: `scale(${lerp(1, 0.62, k)})`, transformOrigin: "0 0" }}>
        <Payslip rows={[["BASIC PAY", "₱31,151.00"], ["SUBSISTENCE", "+"], ["MGA LOAN", "−", true]]} net="₱5,000.00" netColor={RED} />
        {t >= EV.s1_stamp ? <div style={{ position: "absolute", top: 210, left: 60, transform: `rotate(-12deg) scale(${1 + 1.6 * Math.exp(-(t - EV.s1_stamp) * 16)})`, border: `8px solid ${RED}`, color: RED, font: `800 70px/1 ${DISPLAY}`, padding: "12px 24px", borderRadius: 16, background: "rgba(255,255,255,.75)" }}>SAGAD!</div> : null}
      </div>
    </AbsoluteFill>
  );
};
const S2: React.FC<{ t: number }> = ({ t }) => {
  const fam = Math.min(1, pop(t, EV.s2_family, 10));
  const chips = ["GATAS", "DIAPER", "UPA", "PAMASAHE", "PADALA"];
  return (
    <AbsoluteFill>
      <Sunny />
      <Svg>
        <g transform="translate(300 1400)"><Person kind="migs" face="smile" /></g>
        {fam > 0 ? <g transform={`translate(720 1400) scale(${fam})`}><Person kind="lea" face="smile" hold="jio" /><g transform="translate(120 -330)"><Person kind="jio" face="happy" /></g></g> : null}
      </Svg>
      <MoneyCard t={t} at={EV.s2_base} big="₱31,151" small="Basic pay · Patrolman (2026)" style={{ top: 400, left: 160 }} />
      <MoneyCard t={t} at={EV.s2_allow} big="+ ₱350/araw" small="Subsistence · + PERA" bar="#2563eb" color="#1d4ed8" style={{ top: 575, left: 330 }} />
      {chips.map((c, i) => <RedLabel key={c} t={t} at={EV.s2_chips[i]} text={c} rot={i % 2 ? 5 : -5} style={{ top: 1450 + (i % 2) * 70, left: 40 + i * 195 }} />)}
    </AbsoluteFill>
  );
};
const S3: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <RainCity t={t} />
    <Svg>
      <g transform="translate(250 1420)"><Person kind="lea" face="worried" hold="jio" /><g transform="translate(120 -330)"><Person kind="jio" face="worried" fever /></g></g>
      <g transform="translate(720 1240)">
        <rect x={-40} y={-520} width={360} height={520} fill="#2c3a60" stroke={INK} strokeWidth={8} />
        <rect x={0} y={-500} width={280} height={90} rx={10} fill="#16a34a" stroke={INK} strokeWidth={6} />
        <text x={140} y={-440} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={44} fill="#fff">LENDING</text>
        <rect x={90} y={-330} width={110} height={330} fill="#ffd166" stroke={INK} strokeWidth={6} />
      </g>
      <g transform="translate(680 1420)"><Person kind="migs" face="neutral" hold="pen" armUp={0.4} /></g>
    </Svg>
    <MoneyCard t={t} at={EV.s3_sign} big="SALARY LOAN #1" small="Auto-kaltas sa sahod" bar="#f59e0b" color="#b45309" style={{ top: 420, left: 140 }} />
    {t >= EV.s3_line ? <div style={{ position: "absolute", top: 560, right: 60, transform: `scale(${0.8 * Math.min(1, pop(t, EV.s3_line, 12))})`, transformOrigin: "100% 0" }}><Payslip width={340} rows={[["LOAN #1", "−₱6,300", true]]} net="↓" /></div> : null}
    <RedLabel t={t} at={EV.s3_trap} text="Bitag?" rot={-8} style={{ top: 590, left: 90, fontSize: 60 }} />
  </AbsoluteFill>
);
const LOANS: [string, string, number][] = [["LOAN #1 · LAGNAT", "−₱6,300", 24800], ["LOAN #2 · MOTOR", "−₱7,500", 17300], ["LOAN #3 · BAHAY", "−₱6,400", 10900], ["LOAN #4 · PANG-LOAN #1", "−₱5,900", 5000]];
const S4: React.FC<{ t: number }> = ({ t }) => {
  const n = 1 + EV.s4_loans.filter((x) => t >= x).length;
  const target = LOANS[n - 1][2];
  const shown = n === 4 ? lerp(10900, 5000, prog(t, EV.s4_drain, EV.s4_wall, Easing.in(Easing.quad))) : target;
  const hit = t >= EV.s4_wall;
  const sh = hit ? Math.sin(t * 80) * 14 * Math.exp(-(t - EV.s4_wall) * 6) : 0;
  const H = 560, frac = (shown - 0) / 31151;
  return (
    <AbsoluteFill>
      <NavyGrid />
      <div style={{ position: "absolute", left: 50, top: 420, transform: `translateX(${sh}px)` }}>
        <Payslip width={600} rows={[["BASIC PAY", "₱31,151"], ...LOANS.slice(0, n).map(([l, r]) => [l, r, true] as [string, string, boolean])]} net={peso(shown)} netColor={hit ? RED : INK} />
      </div>
      <div style={{ position: "absolute", right: 90, top: 440, width: 230, textAlign: "center", transform: `translateX(${sh}px)` }}>
        <div style={{ font: `800 30px ${DISPLAY}`, color: "#fff" }}>NET PAY</div>
        <div style={{ position: "relative", height: H, marginTop: 14, background: "#0d1730", border: `5px solid #fff`, borderRadius: 20, overflow: "hidden" }}>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${frac * 100}%`, background: hit ? RED : "#22c55e" }} />
          <div style={{ position: "absolute", bottom: `${(5000 / 31151) * 100}%`, left: -6, right: -6, height: 8, background: YEL }} />
        </div>
        <div style={{ font: `800 46px ${DISPLAY}`, color: hit ? RED : "#fff", marginTop: 10 }}>{peso(shown)}</div>
      </div>
      {t >= EV.s4_wall ? <MoneyCard t={t} at={EV.s4_wall} big="₱5,000" small="Minimum net take-home pay (GAA)" bar={RED} color={RED} style={{ top: 1080, left: 150 }} /> : null}
      <RedLabel t={t} at={EV.s4_lock} text="Bagong loan: bawal" rot={4} style={{ top: 1260, left: 270 }} bg="#7f1d1d" />
      <Note />
    </AbsoluteFill>
  );
};
const S5: React.FC<{ t: number }> = ({ t }) => {
  const grow = prog(t, EV.s5_grow, EV.s5_grow + 6);
  const rev = prog(t, EV.s5_reveal - 0.4, EV.s5_reveal + 0.6, Easing.inOut(Easing.cubic));
  const sheets = Math.floor(grow * 14);
  return (
    <AbsoluteFill>
      <NavyGrid />
      <Svg>
        <g transform={`translate(${lerp(540, 780, rev)} 0)`}>
          {Array.from({ length: sheets }).map((_, i) => <rect key={i} x={-150 + (rand(i, 1) - 0.5) * 40} y={1240 - i * 34} width={300} height={36} rx={6} fill={i % 2 ? "#dc2626" : "#ef4444"} stroke={INK} strokeWidth={5} transform={`rotate(${(rand(i, 2) - 0.5) * 8} 0 ${1240 - i * 34})`} />)}
          {sheets > 2 ? <text x={0} y={1310} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill="#fff">HINDI NAIKALTAS</text> : null}
        </g>
        <g transform={`translate(${lerp(540, 300, rev)} 1420)`}><Person kind="migs" face={rev > 0.5 ? "smile" : "smile"} hold="payslip" armUp={0.5} /></g>
      </Svg>
      <div style={{ position: "absolute", left: lerp(240, 60, rev), top: 430, transform: `scale(${lerp(1, 0.8, rev)})`, transformOrigin: "0 0" }}>
        <Payslip width={560} rows={[["BASIC PAY", "₱31,151"], ["MGA LOAN", "−", true]]} net="₱5,000 ✓" netColor="#16a34a" />
        <div style={{ font: `800 34px ${DISPLAY}`, color: YEL, textAlign: "center", marginTop: 14 }}>"OKAY PA NAMAN"</div>
      </div>
    </AbsoluteFill>
  );
};
const S6: React.FC<{ t: number }> = ({ t }) => {
  const rate = Math.round(lerp(5, 60, prog(t, EV.s6_rate, EV.s6_rate + 2)));
  const x = t >= EV.s6_x;
  return (
    <AbsoluteFill>
      <NavyGrid />
      <div style={{ position: "absolute", left: 90, top: 400, width: 470, height: 860, borderRadius: 60, background: "#0f1320", border: `8px solid ${INK}`, padding: 22 }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 40, background: "#f4f5f9", padding: 26, overflow: "hidden" }}>
          {["LENDING APP 1", "LENDING APP 2", "LENDING APP 3"].map((a, i) => t >= EV.s6_apps[i] ? (
            <div key={a} style={{ background: "#fff", border: `4px solid ${INK}`, borderRadius: 18, padding: "14px 18px", marginBottom: 16, transform: `scale(${Math.min(1, pop(t, EV.s6_apps[i], 12))})` }}>
              <div style={{ font: `800 28px ${DISPLAY}`, color: RED }}>{a}</div>
              <div style={{ font: `700 22px ${DISPLAY}`, color: "#16a34a" }}>APPROVED IN 5 MINS!</div>
            </div>) : null)}
          {t >= EV.s6_rate ? <div style={{ font: `800 34px ${DISPLAY}`, color: RED, marginTop: 10 }}>INTERES: {rate}%↑</div> : null}
          {t >= EV.s6_contacts ? ["Mama", "Boss", "Kumpare", "Ninang"].map((c, i) => t >= EV.s6_contacts + i * 0.18 ? <div key={c} style={{ font: `700 26px ${DISPLAY}`, color: "#333", marginTop: 10 }}>• {c}: "May utang ka?"</div> : null) : null}
        </div>
      </div>
      {t >= EV.s6_atm ? (
        <div style={{ position: "absolute", right: 60, top: 640, width: 380, height: 240, borderRadius: 26, background: "linear-gradient(135deg,#2563eb,#1e3a8a)", border: `6px solid ${INK}`, transform: `rotate(6deg) scale(${Math.min(1, pop(t, EV.s6_atm, 11))})`, padding: 26 }}>
          <div style={{ width: 70, height: 52, borderRadius: 10, background: "#f2c94c", border: `4px solid ${INK}` }} />
          <div style={{ font: `800 36px ${DISPLAY}`, color: "#fff", marginTop: 40 }}>ATM CARD</div>
        </div>) : null}
      <RedLabel t={t} at={EV.s6_atm + 0.4} text="Sangla-ATM" rot={-6} style={{ top: 920, right: 90 }} />
      {x ? <Svg><g opacity={Math.min(1, (t - EV.s6_x) * 6)} stroke={RED} strokeWidth={46} strokeLinecap="round"><line x1={140} y1={460} x2={980} y2={1220} /><line x1={980} y1={460} x2={140} y2={1220} /></g></Svg> : null}
      <RedLabel t={t} at={EV.s6_x + 0.15} text="Huwag!" rot={-4} style={{ top: 1240, left: 380, fontSize: 70 }} />
    </AbsoluteFill>
  );
};
const S7: React.FC<{ t: number }> = ({ t }) => {
  const steps = [["#1", "I-audit ang payslip", "Ilista lahat ng loan + itanong sa finance unit"], ["#2", "Huwag nang magpatong", "Restructure / consolidate · accredited lang"], ["#3", "Mag-aral at magplano", "FinLit seminar · budget · emergency fund"]];
  const merge = prog(t, EV.s7_merge, EV.s7_merge + 0.8, Easing.inOut(Easing.cubic));
  const jar = prog(t, EV.s7_jar, EV.s7_jar + 2.5);
  return (
    <AbsoluteFill>
      <NavyGrid />
      {steps.map(([n, title, sub], i) => {
        const at = EV.s7_steps[i];
        if (t < at) return null;
        return (
          <div key={n} style={{ position: "absolute", left: 60, right: 60, top: 400 + i * 300, background: "#fffdf7", border: `6px solid ${INK}`, borderRadius: 28, padding: "24px 30px", display: "flex", alignItems: "center", gap: 26, transform: `translateX(${(1 - Math.min(1, pop(t, at, 12))) * -200}px)`, boxShadow: "0 10px 0 rgba(0,0,0,.25)" }}>
            <div style={{ flex: "0 0 110px", height: 110, borderRadius: 55, background: "#16a34a", border: `5px solid ${INK}`, font: `800 52px/100px ${DISPLAY}`, color: "#fff", textAlign: "center" }}>{t >= at + 0.6 ? "✓" : n}</div>
            <div style={{ flex: 1 }}>
              <div style={{ font: `800 46px/1.1 ${DISPLAY}`, color: INK, textTransform: "uppercase" }}>{title}</div>
              <div style={{ font: `700 26px/1.3 ${DISPLAY}`, color: "#555", marginTop: 6 }}>{sub}</div>
            </div>
          </div>
        );
      })}
      {t >= EV.s7_steps[1] + 0.4 ? (
        <Svg>
          {[0, 1, 2, 3].map((k) => <rect key={k} x={lerp(130 + k * 120, 380, merge)} y={895} width={lerp(100, 300, merge)} height={60} rx={10} fill={k === 0 || merge < 1 ? RED : "none"} stroke={INK} strokeWidth={5} opacity={k === 0 ? 1 : 1 - merge} />)}
          <text x={530} y={935} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill="#fff" opacity={merge}>1 LOAN · MAS MABABA</text>
        </Svg>
      ) : null}
      {t >= EV.s7_jar - 0.3 ? (
        <Svg>
          <g transform="translate(540 1440)">
            <rect x={-80} y={-180} width={160} height={180} rx={24} fill="rgba(255,255,255,.2)" stroke="#fff" strokeWidth={6} />
            <rect x={-74} y={-174 + 168 * (1 - jar * 0.7)} width={148} height={168 * jar * 0.7} rx={18} fill="#22c55e" />
            <rect x={-60} y={-206} width={120} height={30} rx={8} fill="#a77b4f" stroke={INK} strokeWidth={5} />
            <text x={0} y={40} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill="#fff">EMERGENCY FUND</text>
          </g>
        </Svg>
      ) : null}
    </AbsoluteFill>
  );
};
const S8: React.FC<{ t: number }> = ({ t }) => {
  const card = t >= EV.s8_card;
  return (
    <AbsoluteFill>
      <Kitchen />
      <Svg>
        <g transform="translate(300 1420)"><Person kind="migs" face="happy" thumbs={t > 1.5} /></g>
        <g transform="translate(760 1420)"><Person kind="lea" face="smile" hold="jio" /><g transform="translate(120 -330)"><Person kind="jio" face="happy" /></g></g>
        <g transform="translate(470 1010)"><rect x={0} y={0} width={150} height={48} rx={6} fill="#fff" stroke={INK} strokeWidth={5} /><text x={75} y={34} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={24} fill={INK}>BUDGET</text></g>
        <g transform="translate(560 1058)"><rect x={60} y={-110} width={90} height={110} rx={14} fill="rgba(255,255,255,.5)" stroke={INK} strokeWidth={5} /><rect x={66} y={-60} width={78} height={54} rx={10} fill="#22c55e" /></g>
      </Svg>
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 430, background: `rgba(10,20,48,${0.75 * Math.min(1, (t - EV.s8_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s8_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 36px", font: `800 76px/1.1 ${DISPLAY}`, color: INK }}>IKAW NAMAN?</div>
            <div style={{ font: `800 50px/1.25 ${DISPLAY}`, color: "#fff", marginTop: 30 }}>Ilan ang loan sa<br />payslip mo?</div>
            <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 44 }}>
              <div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 40, padding: "14px 34px", font: `800 36px ${DISPLAY}`, color: INK }}>I-COMMENT</div>
              <div style={{ background: RED, border: `5px solid ${INK}`, borderRadius: 40, padding: "14px 34px", font: `800 36px ${DISPLAY}`, color: "#fff" }}>+ FOLLOW</div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  switch (scene.id) {
    case 1: return <S1 t={t} />;
    case 2: return <S2 t={t} />;
    case 3: return <S3 t={t} />;
    case 4: return <S4 t={t} />;
    case 5: return <S5 t={t} />;
    case 6: return <S6 t={t} />;
    case 7: return <S7 t={t} />;
    default: return <S8 t={t} />;
  }
};
