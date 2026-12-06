"""Chiptune score + SFX for "Ang Five-Minute Rule", keyed to the same beats/word cues as film.js.
Original melodies (pulse lead, triangle bass, noise drums, echo). Writes out/mix.wav (48 kHz stereo, -14 LUFS)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
TL = json.load(open(os.path.join(ROOT, "web/timeline.json")))
SR = 48000; T = TL["total"] + 0.5; N = int(T * SR)
rng = np.random.default_rng(5)
L = np.zeros(N); R = np.zeros(N); ML = np.zeros(N); MR = np.zeros(N)
def add(sig, t, pan=0.0, g=1.0, bus=None):
    i0 = int(t * SR)
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: N - i0]; lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    a, b = bus or (L, R); a[i0:i0 + len(sig)] += sig * g * lg; b[i0:i0 + len(sig)] += sig * g * rg
def filt(x, k, f, o=2): return sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(d, a=0.005, r=0.05): t = tt(d); return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)
def pulse(m, d, duty=0.25, vib=0.0):
    t = tt(d); ph = np.cumsum(hz(m) * (1 + vib * np.sin(2 * np.pi * 6 * t) * np.clip(t / 0.15 - 1, 0, 1))) / SR
    return np.where((ph % 1) < duty, 1.0, -1.0) * env(d, 0.003, 0.03)
def tri(m, d): t = tt(d); ph = (hz(m) * t) % 1; return (4 * np.abs(ph - 0.5) - 1) * env(d, 0.003, 0.02)
def nz(d, dec=30, hp=None):
    s = rng.uniform(-1, 1, int(d * SR)); s = np.repeat(s[::4], 4)[: int(d * SR)]  # crunchy 12 kHz noise
    s = s * np.exp(-tt(d) * dec); return filt(s, "highpass", hp) if hp else s
def sweep(f0, f1, d, duty=0.5): t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = np.cumsum(f) / SR; return np.where(ph % 1 < duty, 1.0, -1.0) * env(d, 0.002, 0.02)
def arp(ms, step=0.06, d=0.12, duty=0.25):
    out = np.zeros(int((len(ms) * step + d) * SR))
    for k, m in enumerate(ms): s = pulse(m, d, duty); i = int(k * step * SR); out[i:i + len(s)] += s
    return out
def echo(x, dt=0.19, fb=0.35, n=3):
    k = int(dt * SR); out = np.zeros(len(x) + n * k); out[:len(x)] += x
    for j in range(1, n + 1): out[j * k:j * k + len(x)] += x * fb ** j
    return out

# ---------- music: sections with their own tune ----------
def mallet(m, d):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 18)) * np.exp(-t * 5) * env(d, 0.002, 0.04)
def snap(): t = tt(0.06); return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 120) + rng.uniform(-1, 1, len(t)) * np.exp(-t * 200) * 0.6) * 0.5
def song(t0, t1, kind):
    if t1 - t0 < 0.5: return
    if kind == "game":       # bright overworld, C major, 140 bpm
        bpm, chords = 140, [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]
        motif = [[0, 2, 1, 2, 0, None, 2, 1], [0, 1, 2, 1, 0, None, 1, None], [2, 1, 0, 1, 2, 2, None, 0], [1, None, 2, 1, 0, 1, 2, None]]
        lead_oct, hat = 12, True
    elif kind == "mystery":  # A minor, slower, sparse
        bpm, chords = 104, [(45, [57, 60, 64]), (41, [57, 60, 65]), (40, [56, 59, 64]), (45, [57, 60, 64])]
        motif = [[0, None, None, 1, None, None, 2, None], [1, None, None, 0, None, None, None, None], [2, None, 1, None, 0, None, None, None], [0, None, None, None, None, None, None, None]]
        lead_oct, hat = 12, False
    else:                    # "tense": driving ostinato in D minor
        bpm, chords = 150, [(38, [62, 65, 69]), (38, [62, 65, 70]), (36, [60, 64, 67]), (37, [61, 64, 69])]
        motif = [[0, 1, 0, 2, 0, 1, 0, 2]] * 4
        lead_oct, hat = 0, True
    e8 = 60 / bpm / 2; t, bar = t0, 0
    while t < t1 - 0.2:
        root, ch = chords[bar % 4]; mo = motif[bar % 4]
        for i in range(8):
            ti = t + i * e8
            if ti > t1: break
            add(tri(root + (12 if i % 2 else 0), e8 * 0.9), ti, 0, 0.22, (ML, MR))
            m = mo[i]
            if m is not None: add(echo(mallet(ch[m] + lead_oct, e8 * 2.5), 0.19, 0.25), ti, -0.15, 0.16, (ML, MR))
            if kind != "mystery" and i % 2 == 0: [add(mallet(n, 0.3), ti + q * 0.03, 0.35, 0.035, (ML, MR)) for q, n in enumerate(ch)]
            if hat: add(nz(0.04, 90, 6000), ti, 0.2, 0.05 if i % 2 else 0.03, (ML, MR))
            if kind != "mystery" and i in (0, 4): add(np.sin(2 * np.pi * np.cumsum(120 * np.exp(-tt(0.15) * 25) + 45) / SR) * np.exp(-tt(0.15) * 18), ti, 0, 0.22, (ML, MR))
            if kind != "mystery" and i in (2, 6): add(nz(0.12, 25), ti, 0, 0.09, (ML, MR))
        t += 8 * e8; bar += 1

# ---------- SFX (all synthesized) ----------
blip = lambda m=84: pulse(m, 0.05, 0.5) * 0.6
def pop(): return sweep(300, 900, 0.08) * 0.5
def land(): return (sweep(220, 80, 0.12) * 0.5 + nz(0.12, 40) * 0.3)
def fall(d=0.35): return sweep(1600, 400, d, 0.5) * 0.25
def tick(): return pulse(96, 0.025, 0.5) * 0.35
def timer_on(): return arp([84, 91], 0.05, 0.06, 0.5) * 0.5
def item_get(): return echo(arp([72, 76, 79, 84, 79, 84, 88], 0.08, 0.14), 0.12, 0.3)
def confirm(): return arp([79, 84], 0.05, 0.08, 0.5) * 0.7
def dash(): return sweep(200, 1200, 0.25, 0.5) * 0.25 + nz(0.25, 8, 2000)[:12000] * 0.15
def whack(): return nz(0.15, 25) * 0.7 + sweep(160, 60, 0.15) * 0.6
def zip_ff(d=0.7): t = tt(d); f = 300 * (8 ** (t / d)) * (1 + 0.25 * np.sign(np.sin(2 * np.pi * 24 * t))); ph = np.cumsum(f) / SR; return np.where(ph % 1 < 0.5, 1.0, -1.0) * env(d, 0.01, 0.05) * 0.18
def buzzer(): return (pulse(40, 0.5, 0.5) + pulse(41, 0.5, 0.5)) * 0.25
def game_over(): return echo(np.concatenate([pulse(m, 0.18, 0.5) for m in (72, 67, 64)] + [pulse(60, 0.5, 0.5)]) * 0.35, 0.15, 0.3)
def stage(): return echo(arp([60, 64, 67, 72, 67, 72, 76, 79], 0.07, 0.12), 0.1, 0.3)
def combo(): return echo(arp([79, 83, 86, 91, 86, 91], 0.06, 0.1), 0.1, 0.3)
def level_up(): return echo(np.concatenate([arp([67, 71, 74, 79], 0.07, 0.08), arp([72, 76, 79, 84], 0.07, 0.08), pulse(84, 0.5, 0.25, 0.01)]), 0.12, 0.3)
def thud(): return sweep(90, 40, 0.18) * 0.6
def alert(): return arp([88, 93], 0.06, 0.08, 0.5) * 0.6
def glint(): return arp([96, 100, 103], 0.03, 0.05, 0.125) * 0.4
def sting(): return echo(np.concatenate([pulse(50, 0.12, 0.5), np.zeros(int(0.05 * SR)), pulse(50, 0.12, 0.5), np.zeros(int(0.05 * SR)), pulse(53, 0.6, 0.5, 0.01)]) * 0.35, 0.2, 0.35)
def step_snd(): return nz(0.04, 60, 300) * 0.25
def gulp(): return sweep(500, 150, 0.12, 0.5) * 0.4
def slide(): return nz(0.18, 6, 1500) * 0.12

def wt(si0, s0, j, word=None):
    cs = [c for c in TL["cues"] if c["s"] == si0 + j]
    k = next((c for c in cs if word and word in c["text"].lower()), cs[0]); return k["t0"]
def send(si0, j): return TL["sents"][si0 + j]["t1"]
def seg(t, a, b): return min(1, max(0, (t - a) / (b - a)))

acc, si0, sections = 0.0, 0, []
mute = []
for sh in TL["shots"]:
    s0, d, sc = acc, sh["dur"], sh["scene"]; b = [s0 + x for x in sh["opts"]["beats"]]
    W = lambda j, w=None: wt(si0, s0, j, w); E = lambda j: send(si0, j)
    if sc == "title":
        add(blip(72), s0 + 0.02); add(thud(), s0 + 0.5); f = b[2] + 0.7; add(fall(), f); add(land(), f + 0.35); add(timer_on(), f + 0.5)
        for k in range(1, 8): add(tick(), f + 0.5 + k, 0.3, 0.6)
        sections.append((s0, s0 + d, "game"))
    if sc == "world":
        add(fall(0.45), b[0] + 0.5); add(land(), b[0] + 0.95); tA = W(0, "timer"); add(timer_on(), tA)
        tGO = max(W(2, "over"), b[2] + 0.9); t = tA; k = 0
        while t < tGO: add(tick(), t, 0.3, 0.5); k += 1; t = tA + k * (0.5 if t < b[2] else 0.12)
        add(buzzer(), tGO); add(game_over(), tGO + 0.1)
        sections.append((s0, tGO, "game")); mute.append((tGO - 0.05, s0 + d + 0.2))
    if sc == "family":
        for i in range(4): add(pop(), b[0] + 0.3 + i * 0.22, -0.4 + 0.27 * i)
        for i in range(1, 5): add(blip(79), b[i] - 0.1, 0.2); add(confirm(), b[i] + 0.05, 0.2)
        sections.append((s0, s0 + d, "game"))
    if sc == "battle":
        tF = W(0, "lumpia") + 0.2; tRun = b[1] - 0.1; tGot = b[1] + 0.5
        add(fall(), tF); add(land(), tF + 0.35); add(timer_on(), tF + 0.35); add(blip(76), tF + 0.6)
        for k in range(1, 4): add(tick(), tF + 0.35 + k, 0.3, 0.6)
        add(confirm(), tRun - 0.3); add(dash(), tRun); add(blip(88), tGot); add(item_get(), b[2] - 0.1)
        sections.append((s0, s0 + d, "game"))
    if sc == "escalate":
        add(stage(), s0 + 0.1)
        for i in (1, 2, 3): add(slide(), b[i] - 0.1)
        add(confirm(), b[1] - 0.1 + 1.4); add(confirm(), b[2] - 0.1 + 0.9)
        th = W(3, "ibato"); add(dash() * 0.6, th); add(whack(), th + 0.45); add(blip(60), th + 0.5)
        add(combo(), E(3) + 0.15)
        sections.append((s0, s0 + d, "game"))
    if sc == "problem":
        f0 = b[1] + 0.2; fast = W(1, "bumibilis"); go = fast + 0.7
        add(fall(), f0); add(land(), f0 + 0.35); add(timer_on(), f0 + 0.4); add(tick(), f0 + 1.4); add(zip_ff(0.7), fast); add(buzzer(), go)
        for w in ("adobo", "lechon"): t0 = W(2, w) - 0.4; add(fall(), t0); add(land(), t0 + 0.35); add(zip_ff(0.5), t0 + 0.4); add(buzzer() * 0.7, t0 + 0.9)
        add(thud(), b[3] - 0.1); add(game_over(), b[3])
        sections.append((s0, s0 + d, "mystery"))
    if sc == "probe":
        for k in range(int(d / 0.9)): add(thud() * 0.4, s0 + 0.3 + k * 0.9); add(thud() * 0.25, s0 + 0.48 + k * 0.9)
        add(glint(), b[0] + 1.8, 0.5); add(alert(), E(0) + 0.3)
        sections.append((s0, s0 + d, "mystery"))
    if sc == "twist":
        add(sting(), s0 + 0.05); add(blip(76), b[0] + 0.3); tP = b[1] + 0.2; tGO = W(2, "ligtas") - 0.2; tWk = b[3] - 0.1
        add(blip(96), tP); add(zip_ff(max(0.4, tGO - tP - 0.2)), tP + 0.2); add(buzzer(), tGO)
        for k in range(5): add(step_snd(), tWk + k * 0.16)
        add(gulp(), tWk + 0.7)
        for k in range(6): add(step_snd(), tWk + 0.9 + k * 0.16, 0.5)
        sections.append((s0 + 1.2, s0 + d, "tense"))
    if sc == "ending":
        add(level_up(), s0 + 0.25); add(blip(91), s0 + 0.9); add(blip(91), s0 + 1.2); add(blip(91), s0 + 1.6); add(glint(), E(1) + 0.35, 0.3)
        sections.append((s0 + 1.8, s0 + d, "game"))
    if sc == "end":
        add(game_over(), s0 + 0.1); add(blip(84), s0 + 0.7)
    acc += d; si0 += len(sh["opts"]["beats"])

for a, b2, k in sections: song(a, b2, k)
acc2 = 0.0
for sh in TL["shots"][:-1]:
    acc2 += sh["dur"]
    for k in range(10): add(snap(), acc2 - 0.28 + k * 0.05 + rng.uniform(0, 0.02), rng.uniform(-0.7, 0.7), rng.uniform(0.25, 0.5))
mt = np.arange(N) / SR
mlev = np.full(N, 0.8) * np.clip((T - 0.3 - mt) / 1.0, 0, 1)
for a, b2 in mute: mlev *= 1 - np.clip((mt - a) / 0.05, 0, 1) * np.clip((b2 - mt) / 0.2, 0, 1)
vo_path = os.path.join(HERE, "vo.wav")
if os.path.exists(vo_path):
    vo, sr = sf.read(vo_path)
    if vo.ndim > 1: vo = vo.mean(1)
    if sr != SR: vo = np.interp(np.arange(0, len(vo), sr / SR), np.arange(len(vo)), vo)
    vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
    e = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), "same"); duck = 1 - 0.55 * np.clip(e / (e.max() * 0.15 + 1e-9), 0, 1)
    mlev *= duck; L += vo * 1.1; R += vo * 1.1
ML = filt(ML, "lowpass", 7000); MR = filt(MR, "lowpass", 7000)
L += ML * mlev; R += MR * mlev
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() * 1.05
os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
raw = os.path.join(ROOT, "out/mix_raw.wav"); sf.write(raw, mix, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", os.path.join(ROOT, "out/mix3d.wav")], check=True)
os.remove(raw); print("mix", round(T, 2))
