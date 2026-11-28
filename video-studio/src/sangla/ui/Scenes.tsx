import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { INK, MoneyCard, NavyGrid, Person, RED, RedLabel, YEL } from "../../pnp/ui/kit";
import { Kitchen, RainCity, Sunny, Svg } from "../../pnp/ui/Scenes";
import { EV, lerp, pop, prog, rand, SceneData } from "../util";

const Note: React.FC<{ text?: string }> = ({ text = "Halimbawa lang ang mga halaga · illustrative" }) => (
  <div style={{ position: "absolute", bottom: 330, width: "100%", textAlign: "center", font: `700 24px ${DISPLAY}`, color: "rgba(255,255,255,.6)" }}>{text}</div>
);
/** ATM machine, origin at its base centre */
const Atm: React.FC<{ screen: string; sub?: string; cash?: number }> = ({ screen, sub, cash = 0 }) => (
  <g>
    <rect x={-150} y={-560} width={300} height={560} rx={18} fill="#4b5563" stroke={INK} strokeWidth={8} />
    <rect x={-160} y={-600} width={320} height={60} rx={10} fill="#2563eb" stroke={INK} strokeWidth={6} />
    <text x={0} y={-558} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={36} fill="#fff">ATM · 24 HRS</text>
    <rect x={-110} y={-500} width={220} height={150} rx={10} fill="#0f2a4d" stroke={INK} strokeWidth={6} />
    <text x={0} y={-430} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill="#7dd3fc">{screen}</text>
    {sub ? <text x={0} y={-390} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={20} fill="#bae6fd">{sub}</text> : null}
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-80 + (i % 3) * 56} y={-320 + Math.floor(i / 3) * 40} width={44} height={30} rx={6} fill="#d1d5db" stroke={INK} strokeWidth={4} />)}
    <rect x={-90} y={-180} width={180} height={22} rx={8} fill="#111" />
    {cash > 0 ? <g transform={`translate(0 ${-172 + cash * 70})`}>{[0, 1, 2].map((k) => <rect key={k} x={-70 + k * 6} y={k * 6} width={140} height={60} rx={6} fill="#4ade80" stroke={INK} strokeWidth={4} />)}<text x={6} y={46} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill="#14532d">₱</text></g> : null}
  </g>
);
const Envelope: React.FC<{ thin?: boolean; label?: string }> = ({ thin, label = "SOBRE" }) => (
  <g>
    <rect x={-80} y={-55} width={160} height={110} rx={8} fill="#f5deb3" stroke={INK} strokeWidth={5} />
    <path d="M -80 -55 L 0 10 L 80 -55" fill="none" stroke={INK} strokeWidth={5} />
    <text x={0} y={40} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={22} fill={thin ? RED : INK}>{label}</text>
  </g>
);

// 1 ── someone else withdraws from Migs's ATM
const S1: React.FC<{ t: number }> = ({ t }) => {
  const cash = prog(t, EV.s1_cash, EV.s1_cash + 0.8);
  return (
    <AbsoluteFill>
      <RainCity t={t} />
      <Svg>
        <g transform="translate(760 1300)"><Atm screen="WITHDRAW" sub="₱••••• PIN OK" cash={cash} /></g>
        <g transform="translate(560 1420)"><Person kind="lender" face="smile" armUp={0.5} /></g>
        <g transform="translate(220 1420)"><Person kind="migs" face={t > EV.s1_pin ? "shock" : "worried"} /></g>
      </Svg>
      <MoneyCard t={t} at={EV.s1_cash + 0.6} big="SWELDO NI MIGS" small="Pero hindi siya ang nag-withdraw" bar={RED} color={RED} style={{ top: 420, left: 140 }} />
      <RedLabel t={t} at={EV.s1_who} text="Sino 'yan?" rot={-6} style={{ top: 640, left: 560, fontSize: 56 }} />
    </AbsoluteFill>
  );
};
// 2 ── the offer
const S2: React.FC<{ t: number }> = ({ t }) => {
  const enter = prog(t, EV.s2_lender - 0.3, EV.s2_lender + 0.8, Easing.out(Easing.cubic));
  const hand = prog(t, EV.s2_hand, EV.s2_hand + 0.9, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Kitchen />
      <Svg>
        {["KURYENTE", "GAMOT", "UPA"].map((b, i) => <g key={b} transform={`translate(${450 + i * 100} ${1010 - (i % 2) * 20}) rotate(${(i - 1) * 6}) scale(0.8)`}><rect x={-60} y={-40} width={120} height={80} rx={6} fill="#fff" stroke={INK} strokeWidth={4} /><text x={0} y={10} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={22} fill={RED}>{b}</text></g>)}
        <g transform="translate(300 1420)"><Person kind="migs" face="worried" armUp={hand > 0 ? 0.6 : 0} /></g>
        {enter > 0 ? <g transform={`translate(${lerp(1300, 800, enter)} 1420)`}><Person kind="lender" face="smile" armUp={0.5} /></g> : null}
        {hand > 0 && hand < 1 ? (
          <g transform={`translate(${lerp(420, 680, hand)} ${lerp(1060, 1040, hand)})`}>
            <rect x={-60} y={-38} width={120} height={76} rx={10} fill="#2563eb" stroke={INK} strokeWidth={5} />
            <rect x={30} y={-70} width={70} height={50} fill="#fde047" stroke={INK} strokeWidth={4} transform="rotate(8 65 -45)" />
            <text x={66} y={-36} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={20} fill={INK}>PIN</text>
          </g>
        ) : null}
      </Svg>
      <MoneyCard t={t} at={EV.s2_cash} big="₱10,000" small="Cash agad · walang papeles" style={{ top: 400, right: 70 }} />
      <RedLabel t={t} at={EV.s2_label} text="Sangla-ATM" rot={-5} style={{ top: 620, left: 300, fontSize: 64 }} />
      <Note />
    </AbsoluteFill>
  );
};
// 3 ── every payday, he withdraws first
const S3: React.FC<{ t: number }> = ({ t }) => {
  const n = EV.s3_pays.filter((p) => t >= p).length;
  const last = EV.s3_pays[Math.max(0, n - 1)];
  const cash = n ? prog(t, last + 0.3, last + 1.0) : 0;
  return (
    <AbsoluteFill>
      <NavyGrid />
      <div style={{ position: "absolute", top: 400, left: 70, width: 200, borderRadius: 18, overflow: "hidden", border: `5px solid ${INK}`, background: "#fffdf7", transform: "rotate(-4deg)" }}>
        <div style={{ background: RED, height: 46, font: `800 24px/46px ${DISPLAY}`, color: "#fff", textAlign: "center" }}>SWELDO</div>
        <div style={{ font: `800 64px/1.4 ${DISPLAY}`, color: INK, textAlign: "center" }}>{n ? ["15", "30", "15"][n - 1] : "—"}</div>
      </div>
      <Svg>
        <g transform="translate(540 1300)"><Atm screen={t >= EV.s3_balance ? "BALANCE: ???" : "WITHDRAW"} cash={cash} /></g>
        <g transform="translate(860 1420) scale(0.85)"><Person kind="lender" face="smile" /></g>
        <g transform="translate(200 1420) scale(0.85)"><Person kind="migs" face="worried" /></g>
        {Array.from({ length: n }).map((_, i) => <rect key={i} x={790 + (i % 2) * 20} y={1100 - i * 36} width={140} height={34} rx={6} fill="#4ade80" stroke={INK} strokeWidth={4} />)}
        {t >= EV.s3_env ? <g transform={`translate(200 ${1090}) scale(${Math.min(1, pop(t, EV.s3_env, 12))})`}><Envelope thin label="₱ PAKONTI" /></g> : null}
      </Svg>
      <MoneyCard t={t} at={EV.s3_pays[1]} big="− HULOG − INTERES" small="Siya muna ang kumukuha" bar={RED} color={RED} style={{ top: 420, right: 60 }} />
      <RedLabel t={t} at={EV.s3_loop} text="Kinapos ulit → utang ulit" rot={-3} style={{ top: 600, left: 170 }} />
      <Note />
    </AbsoluteFill>
  );
};
// 4 ── the BSP warning
const S4: React.FC<{ t: number }> = ({ t }) => {
  const items = ["Sobrang withdraw", "Identity theft", "Mataas na interes", "Walang kontrata"];
  return (
    <AbsoluteFill>
      <NavyGrid />
      <div style={{ position: "absolute", left: 80, right: 80, top: 400, background: "#fffdf7", border: `6px solid ${INK}`, borderRadius: 30, padding: "30px 40px", boxShadow: "0 12px 0 rgba(0,0,0,.3)" }}>
        <div style={{ display: "inline-block", background: RED, color: "#fff", font: `800 44px ${DISPLAY}`, padding: "8px 24px", borderRadius: 14 }}>⚠ BABALA</div>
        <div style={{ font: `800 58px/1.1 ${DISPLAY}`, color: INK, marginTop: 14 }}>SANGLA-ATM</div>
        <div style={{ font: `700 26px ${DISPLAY}`, color: "#555", marginTop: 6 }}>ayon sa Bangko Sentral ng Pilipinas (BSP)</div>
        {items.map((it, i) => t >= EV.s4_items[i] ? (
          <div key={it} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 20, transform: `translateX(${(1 - Math.min(1, pop(t, EV.s4_items[i], 12))) * -80}px)` }}>
            <div style={{ width: 52, height: 52, borderRadius: 26, background: RED, border: `4px solid ${INK}`, font: `800 34px/44px ${DISPLAY}`, color: "#fff", textAlign: "center" }}>✕</div>
            <div style={{ font: `800 42px ${DISPLAY}`, color: INK, textTransform: "uppercase" }}>{it}</div>
          </div>) : null)}
      </div>
      {t >= EV.s4_note ? <div style={{ position: "absolute", top: 1170, width: "100%", textAlign: "center", font: `700 32px ${DISPLAY}`, color: "#cbd5e1", opacity: prog(t, EV.s4_note, EV.s4_note + 0.3) }}>Hindi man diretsong ilegal…</div> : null}
      <RedLabel t={t} at={EV.s4_huwag} text="Huwag isangla ang card + PIN" rot={-3} style={{ top: 1240, left: 110, fontSize: 46 }} />
    </AbsoluteFill>
  );
};
// 5 ── the card is in his hands
const S5: React.FC<{ t: number }> = ({ t }) => {
  const q = prog(t, EV.s5_q, EV.s5_q + 3);
  return (
    <AbsoluteFill>
      <NavyGrid />
      <Svg>
        <g transform="translate(700 900)">
          <rect x={-170} y={-130} width={340} height={260} rx={24} fill="#374151" stroke={INK} strokeWidth={8} />
          <rect x={-110} y={-60} width={220} height={130} rx={14} fill="#2563eb" stroke={INK} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill="#fff">ATM NI MIGS</text>
          {t >= EV.s5_lock ? <g transform={`translate(0 -150) scale(${Math.min(1, pop(t, EV.s5_lock, 12))})`}><path d="M -40 0 L -40 -40 Q -40 -80 0 -80 Q 40 -80 40 -40 L 40 0" fill="none" stroke={INK} strokeWidth={14} /><rect x={-60} y={-6} width={120} height={90} rx={14} fill="#f59e0b" stroke={INK} strokeWidth={6} /></g> : null}
        </g>
        <g transform="translate(260 1420)"><Person kind="migs" face="worried" /></g>
        {Array.from({ length: Math.floor(q * 12) }).map((_, i) => <text key={i} x={560 + rand(i, 1) * 420} y={1300 - rand(i, 2) * 260} fontFamily={DISPLAY} fontWeight={800} fontSize={60 + rand(i, 3) * 40} fill={YEL} opacity={0.85}>?</text>)}
      </Svg>
      <MoneyCard t={t} at={0.3} big="KONTROL: SIYA" small="Hindi ikaw" bar={RED} color={RED} style={{ top: 400, left: 110 }} />
    </AbsoluteFill>
  );
};
// 6 ── three steps out
const S6: React.FC<{ t: number }> = ({ t }) => {
  const steps = [["#1", "I-dokumento ang lahat", "Bawat bayad · litrato ng resibo at mensahe"], ["#2", "Tawag sa bangko", "I-block / palitan ang card at PIN · nakasulat na payment plan"], ["#3", "I-check sa SEC", "Rehistrado ba? Abusado ang singil? I-report"]];
  return (
    <AbsoluteFill>
      <NavyGrid />
      {steps.map(([n, title, sub], i) => {
        const at = EV.s6_steps[i];
        if (t < at) return null;
        return (
          <div key={n} style={{ position: "absolute", left: 60, right: 60, top: 400 + i * 270, background: "#fffdf7", border: `6px solid ${INK}`, borderRadius: 28, padding: "22px 28px", display: "flex", alignItems: "center", gap: 24, transform: `translateX(${(1 - Math.min(1, pop(t, at, 12))) * -200}px)`, boxShadow: "0 10px 0 rgba(0,0,0,.25)" }}>
            <div style={{ flex: "0 0 104px", height: 104, borderRadius: 52, background: "#16a34a", border: `5px solid ${INK}`, font: `800 50px/94px ${DISPLAY}`, color: "#fff", textAlign: "center" }}>{t >= at + 0.6 ? "✓" : n}</div>
            <div style={{ flex: 1 }}>
              <div style={{ font: `800 44px/1.1 ${DISPLAY}`, color: INK, textTransform: "uppercase" }}>{title}</div>
              <div style={{ font: `700 25px/1.3 ${DISPLAY}`, color: "#555", marginTop: 6 }}>{sub}</div>
            </div>
          </div>
        );
      })}
      {t >= EV.s6_refi ? <div style={{ position: "absolute", top: 1230, left: 60, right: 60, textAlign: "center", background: "rgba(22,163,74,.92)", border: `5px solid ${INK}`, borderRadius: 24, padding: "14px 20px", font: `800 32px/1.25 ${DISPLAY}`, color: "#fff", transform: `scale(${Math.min(1, pop(t, EV.s6_refi, 12))})` }}>Refinance: regulated lender / accredited na kooperatiba + finance unit</div> : null}
    </AbsoluteFill>
  );
};
// 7 ── his card, his pay
const S7: React.FC<{ t: number }> = ({ t }) => {
  const cash = prog(t, EV.s7_cash, EV.s7_cash + 0.8);
  const card = t >= EV.s7_card;
  return (
    <AbsoluteFill>
      <Sunny />
      <Svg>
        <g transform="translate(800 1300)"><Atm screen="SALAMAT, MIGS!" cash={cash} /></g>
        <g transform="translate(560 1420)"><Person kind="migs" face="happy" armUp={0.5} /></g>
        <g transform="translate(220 1420)"><Person kind="lea" face="smile" hold="jio" /><g transform="translate(120 -330)"><Person kind="jio" face="happy" /></g></g>
      </Svg>
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 430, background: `rgba(10,20,48,${0.75 * Math.min(1, (t - EV.s7_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s7_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 36px", font: `800 76px/1.1 ${DISPLAY}`, color: INK }}>IKAW NAMAN?</div>
            <div style={{ font: `800 48px/1.25 ${DISPLAY}`, color: "#fff", marginTop: 30 }}>May kakilala ka bang<br />naka-sangla ang ATM?</div>
            <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 44 }}>
              {[["I-COMMENT", "#fff", INK], ["I-SHARE", "#fff", INK], ["+ FOLLOW", RED, "#fff"]].map(([l, bg, fg]) => <div key={l} style={{ background: bg, border: `5px solid ${INK}`, borderRadius: 40, padding: "14px 26px", font: `800 32px ${DISPLAY}`, color: fg }}>{l}</div>)}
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
    default: return <S7 t={t} />;
  }
};
