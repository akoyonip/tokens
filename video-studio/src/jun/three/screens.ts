import { makeTex, rr, text } from "./tex";

const W = 360, H = 720;
const statusBar = (c: CanvasRenderingContext2D, dark = true) => {
  text(c, "9:41", 40, 26, 700, 20, dark ? "#fff" : "#111", "left");
  c.fillStyle = dark ? "#fff" : "#111";
  rr(c, W - 70, 16, 40, 18, 5); c.fill();
};
const SYMS = [["7", "#ff3b3b"], ["★", "#ffd23f"], ["♦", "#3fd0ff"], ["♣", "#38e07b"], ["$", "#ffd23f"]];

/** Slot-machine game screen. step varies the reels/lights; win shows the jackpot. */
export const slotScreen = (step: number, win = false, balance = "₱50") =>
  makeTex(`slot-${step}-${win}-${balance}`, W, H, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#2b0a4a"); g.addColorStop(1, "#0d0220");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    statusBar(c);
    // marquee lights
    for (let i = 0; i < 14; i++) {
      c.fillStyle = (i + step) % 3 === 0 ? "#ffe066" : "#7a3db8";
      c.beginPath(); c.arc(30 + i * 23, 80, 7, 0, Math.PI * 2); c.fill();
    }
    text(c, win ? "JACKPOT!" : "LUCKY SPIN", W / 2, 130, 900, win ? 46 : 38, win ? "#ffd23f" : "#ff5edb");
    // reels
    for (let r = 0; r < 3; r++) {
      const x = 30 + r * 104;
      rr(c, x, 190, 92, 210, 16); c.fillStyle = "#fff8e7"; c.fill();
      for (let k = 0; k < 3; k++) {
        const [s, col] = win ? SYMS[0] : SYMS[(r * 2 + k + step * (r + 1)) % SYMS.length];
        text(c, s, x + 46, 225 + k * 70, 900, k === 1 ? 62 : 44, col);
      }
    }
    c.strokeStyle = "#ffd23f"; c.lineWidth = 4; c.beginPath(); c.moveTo(22, 295); c.lineTo(W - 22, 295); c.stroke();
    if (win) text(c, "+₱3,000", W / 2, 470, 900, 64, "#38e07b");
    else text(c, "BALANCE  " + balance, W / 2, 470, 800, 28, "#d9c8ff");
    rr(c, 60, 560, W - 120, 80, 40); c.fillStyle = win ? "#38e07b" : "#ff2fa8"; c.fill();
    text(c, win ? "COLLECT" : "SPIN", W / 2, 600, 900, 40, "#fff");
  });

/** Chat with cousin. stage: 1 bubble, 2 seen, 3 typing, 4 money sent */
export const chatScreen = (stage: number, dots = 0) =>
  makeTex(`chat-${stage}-${dots}`, W, H, (c) => {
    c.fillStyle = "#f2f3f7"; c.fillRect(0, 0, W, H);
    statusBar(c, false);
    c.fillStyle = "#fff"; c.fillRect(0, 44, W, 76);
    c.fillStyle = "#6c8cff"; c.beginPath(); c.arc(50, 82, 24, 0, 7); c.fill();
    text(c, "M", 50, 83, 900, 24, "#fff");
    text(c, "Cuz Mark", 88, 72, 800, 24, "#111", "left");
    text(c, "Active now", 88, 98, 600, 16, "#3aa55c", "left");
    if (stage >= 1) {
      rr(c, 70, 160, 270, 116, 26); c.fillStyle = "#3b82f6"; c.fill();
      text(c, "Cuz, pa-utang muna po", 88, 196, 700, 21, "#fff", "left");
      text(c, "Babayaran ko next week.", 88, 238, 700, 21, "#fff", "left");
      if (stage >= 2) text(c, "Seen", 330, 292, 600, 15, "#888", "right");
    }
    if (stage === 3) {
      rr(c, 20, 320, 110, 56, 28); c.fillStyle = "#e3e5ea"; c.fill();
      for (let i = 0; i < 3; i++) { c.fillStyle = i === dots % 3 ? "#555" : "#aaa"; c.beginPath(); c.arc(50 + i * 25, 348, 8, 0, 7); c.fill(); }
    }
    if (stage >= 4) {
      rr(c, 20, 320, 250, 150, 24); c.fillStyle = "#fff"; c.fill();
      c.strokeStyle = "#38c172"; c.lineWidth = 3; c.stroke();
      text(c, "✓ Money sent", 40, 352, 800, 20, "#2f9e5e", "left");
      text(c, "₱10,000", 40, 400, 900, 46, "#111", "left");
      text(c, "Bayaran mo ha.", 40, 446, 600, 18, "#666", "left");
    }
    rr(c, 16, H - 70, W - 32, 50, 25); c.fillStyle = "#fff"; c.fill();
    text(c, "Message…", 40, H - 45, 600, 18, "#aaa", "left");
  });

/** Lending-app card (shown on floating panels) */
export const loanCard = (i: number) =>
  makeTex(`loan-${i}`, 400, 520, (c, w, h) => {
    const hues = ["#ff3b6b", "#ff8a00", "#a855f7", "#14b8a6", "#ef4444", "#eab308", "#3b82f6", "#ec4899"];
    const col = hues[i % hues.length];
    c.fillStyle = "#14101f"; c.fillRect(0, 0, w, h);
    c.fillStyle = col; c.fillRect(0, 0, w, 120);
    text(c, ["QuickCash", "PeraAgad", "LoanKo", "InstaPera", "FastUtang", "CashNow", "MabilisLoan", "EZPera"][i % 8], w / 2, 60, 900, 44, "#fff");
    text(c, "LOAN #" + (i + 1), w / 2, 175, 800, 30, "#bbb");
    text(c, "₱" + (12 + ((i * 7) % 15)) + ",000", w / 2, 250, 900, 64, "#fff");
    text(c, "DUE IN 7 DAYS", w / 2, 330, 800, 30, "#ffcf33");
    rr(c, 40, 390, w - 80, 80, 18); c.fillStyle = "#ff2d2d"; c.fill();
    text(c, i % 2 ? "OVERDUE" : "PAY NOW", w / 2, 430, 900, 40, "#fff");
  });

/** Incoming call screen for a contact */
export const callScreen = (name: string, lit: boolean) =>
  makeTex(`call-${name}-${lit}`, W, H, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, lit ? "#1f3b5c" : "#0b0f18"); g.addColorStop(1, lit ? "#0e1a2b" : "#05070c");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (!lit) return;
    c.fillStyle = "#3b5b85"; c.beginPath(); c.arc(W / 2, 200, 70, 0, 7); c.fill();
    text(c, name[0], W / 2, 202, 900, 70, "#fff");
    text(c, name, W / 2, 330, 900, 48, "#fff");
    text(c, "Tumatawag…", W / 2, 385, 600, 24, "#a8c0e0");
    c.fillStyle = "#ef4444"; c.beginPath(); c.arc(90, 600, 40, 0, 7); c.fill();
    c.fillStyle = "#22c55e"; c.beginPath(); c.arc(W - 90, 600, 40, 0, 7); c.fill();
  });

/** Outgoing call to the helpline */
export const helpScreen = () =>
  makeTex(`help`, W, H, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1d4d3a"); g.addColorStop(1, "#0c2219");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    statusBar(c);
    text(c, "Tumatawag…", W / 2, 170, 600, 26, "#b7f5d2");
    text(c, "1553", W / 2, 260, 900, 110, "#fff");
    text(c, "Crisis Hotline", W / 2, 345, 700, 26, "#d4f7e5");
    text(c, "Libre · 24/7", W / 2, 385, 600, 22, "#9be8c0");
    c.fillStyle = "#ef4444"; c.beginPath(); c.arc(W / 2, 600, 44, 0, 7); c.fill();
  });

export const offScreen = () => makeTex("off", 8, 8, (c) => { c.fillStyle = "#050505"; c.fillRect(0, 0, 8, 8); });

export const payslipTex = () =>
  makeTex("payslip", 300, 400, (c, w, h) => {
    c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, w, h);
    text(c, "PAYSLIP", w / 2, 50, 900, 34, "#222");
    text(c, "Jun D. — Rider", w / 2, 92, 600, 18, "#666");
    for (let i = 0; i < 5; i++) { c.fillStyle = "#ddd"; c.fillRect(30, 130 + i * 30, w - 60, 10); }
    text(c, "SWELDO", 30, 320, 800, 24, "#222", "left");
    text(c, "₱15,000", w - 30, 320, 900, 30, "#1a7f37", "right");
  });

export const coinFace = () =>
  makeTex("coin", 256, 256, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2);
    g.addColorStop(0, "#ffe9a3"); g.addColorStop(0.7, "#e9b23c"); g.addColorStop(1, "#b07d18");
    c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.strokeStyle = "#a8741a"; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, w / 2, 108, 0, 7); c.stroke();
    text(c, "₱50", w / 2, w / 2 + 4, 900, 76, "#8a5a0e");
  });

export const signTex = (s: string, bg: string, fg: string) =>
  makeTex(`sign-${s}`, 512, 128, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    text(c, s, w / 2, h / 2 + 4, 900, 72, fg);
  });

export const windowsTex = (seed: number) =>
  makeTex(`win-${seed}`, 128, 256, (c, w, h) => {
    c.fillStyle = "#1c1426"; c.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 10; y += 28) for (let x = 12; x < w - 10; x += 28) {
      const r = Math.abs(Math.sin(x * 12.9 + y * 78.2 + seed * 37.7)) % 1;
      c.fillStyle = r > 0.55 ? "#ffcf7a" : "#2c2238"; c.fillRect(x, y, 16, 18);
    }
  });
