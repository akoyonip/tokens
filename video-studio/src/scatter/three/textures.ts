import { makeTex, rr, text } from "../../jun/three/tex";

export const N_SYM = 10;
export const SCATTER = 0;
const SYMS: [string, string][] = [["SCATTER", "#ffd23f"], ["A", "#ff4d6d"], ["7", "#ff3030"], ["K", "#4dabff"], ["Q", "#b06bff"], ["BAR", "#38e07b"], ["J", "#ff9f1c"], ["♦", "#3fd0ff"], ["10", "#ff6bd6"], ["♣", "#38e07b"]];

const drawScatter = (c: CanvasRenderingContext2D, s: number) => {
  // gold star badge + label
  c.save();
  c.shadowColor = "#ffb300"; c.shadowBlur = 18;
  c.fillStyle = "#ffd23f"; c.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.2 : s * 0.42, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r - s * 0.08); }
  c.closePath(); c.fill(); c.restore();
  c.strokeStyle = "#a35b00"; c.lineWidth = 5; c.stroke();
  text(c, "SCATTER", 0, s * 0.38, 900, s * 0.2, "#fff2b0");
};

/** Reel strip: N_SYM cells around the circumference, each drawn rotated to read upright on a horizontal-axis reel. */
export const reelTex = () =>
  makeTex("reel", N_SYM * 150, 200, (c) => {
    c.fillStyle = "#fffaf0"; c.fillRect(0, 0, N_SYM * 150, 200);
    for (let i = 0; i < N_SYM; i++) {
      c.save();
      c.translate(i * 150 + 75, 100);
      c.rotate(Math.PI / 2);
      c.fillStyle = i % 2 ? "#fff6e0" : "#fffdf6"; c.fillRect(-100, -75, 200, 150);
      const [s, col] = SYMS[i];
      if (i === SCATTER) drawScatter(c, 170);
      else text(c, s, 0, 4, 900, s.length > 2 ? 58 : 96, col);
      c.restore();
    }
  });

export const marqueeTex = (s: string, on: boolean) =>
  makeTex(`marq-${s}-${on}`, 1024, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, on ? "#7a1fd1" : "#1d0b30"); g.addColorStop(1, on ? "#3b0a73" : "#0e0518");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); if (on) { c.shadowColor = "#ffd23f"; c.shadowBlur = 30; }
    text(c, s, w / 2, h / 2 + 6, 900, 130, on ? "#ffe066" : "#3a2a4a"); c.restore();
  });

export const cardTex = () =>
  makeTex("result-card", 512, 700, (c, w, h) => {
    c.fillStyle = "#f7f1e1"; rr(c, 0, 0, w, h, 30); c.fill();
    c.strokeStyle = "#b08d57"; c.lineWidth = 10; rr(c, 14, 14, w - 28, h - 28, 22); c.stroke();
    text(c, "RESULTA", w / 2, 110, 900, 80, "#3b2a12");
    c.fillStyle = "#3b2a12"; c.fillRect(70, 170, w - 140, 6);
    ["★", "★", "✗"].forEach((s, i) => text(c, s, 120 + i * 136, 320, 900, 110, i < 2 ? "#e0a800" : "#d62828"));
    text(c, "TALO", w / 2, 470, 900, 96, "#d62828");
    text(c, "Desidido sa pagpindot.", w / 2, 590, 700, 34, "#6b5a3a");
  });

export const badgeTex = (s: string, bg: string) =>
  makeTex(`badge-${s}-${bg}`, 512, 160, (c, w, h) => {
    c.fillStyle = bg; rr(c, 0, 0, w, h, 40); c.fill();
    text(c, s, w / 2, h / 2 + 4, 900, 64, "#fff");
  });

/** Phone game screen: reels showing scatter, scatter, near-miss */
export const phoneSlot = (step: number, miss: boolean) =>
  makeTex(`pslot-${step}-${miss}`, 360, 720, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3b0a73"); g.addColorStop(1, "#12021f");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { c.fillStyle = (i + step) % 3 === 0 ? "#ffe066" : "#6d2fb3"; c.beginPath(); c.arc(30 + i * 23, 60, 7, 0, 7); c.fill(); }
    text(c, "SCATTER", W / 2, 120, 900, 46, "#ffd23f");
    for (let r = 0; r < 3; r++) {
      const x = 28 + r * 104; rr(c, x, 180, 96, 240, 16); c.fillStyle = "#fffaf0"; c.fill();
      const mid = r < 2 || !miss ? "★" : ["A", "K", "7", "Q"][step % 4];
      text(c, ["7", "K", "A"][(r + step) % 3], x + 48, 215, 900, 36, "#888");
      text(c, mid, x + 48, 300, 900, 70, mid === "★" ? "#e0a800" : "#c0392b");
      text(c, r === 2 && miss ? "★" : ["Q", "J", "10"][(r + step) % 3], x + 48, 385, 900, r === 2 && miss ? 50 : 36, r === 2 && miss ? "#e0a800" : "#888");
    }
    c.strokeStyle = "#ff3b3b"; c.lineWidth = 4; c.beginPath(); c.moveTo(20, 300); c.lineTo(W - 20, 300); c.stroke();
    if (miss) text(c, "MUNTIK NA!", W / 2, 490, 900, 48, "#ff5edb");
    rr(c, 60, 570, W - 120, 80, 40); c.fillStyle = "#ff2fa8"; c.fill(); text(c, "SPIN", W / 2, 610, 900, 40, "#fff");
  });
