"""Original score + ASMR sfx for CountrySurvival, driven by sim.json events.
Run: python3 shorts/countries/build/audio.py
"""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR, FPS, DUR = 48000, 30, 80.0
rng = np.random.default_rng(5)
sim = json.load(open("public/countries/sim.json"))
EV = sim["events"]; END = EV["endFrame"] / FPS; W0 = (EV["endFrame"] + 12) / FPS
outs = EV["out"]
t10 = next(f for f, b, n in outs if n == 10) / FPS
t2 = next(f for f, b, n in outs if n == 2) / FPS

def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def note(m): return 440 * 2 ** ((m - 69) / 12)
def at(buf, sec, x, g=1.0):
    i = int(sec * SR)
    if i < 0 or i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
def env(d, a=0.005, r=0.05):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e

def epiano(m, d, v=1.0):
    x = tt(d); f = note(m)
    return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * 4)) * np.exp(-x * 1.6) * env(d, 0.004, 0.08) * v
def pad(ms, d, v=1.0):
    x = tt(d); s = sum(np.sin(2 * np.pi * note(m) * x * dt) for m in ms for dt in (0.997, 1.003))
    return filt(s, "lowpass", 1400) * env(d, 0.8, 0.8) * v / len(ms)
def bass(m, d, v=1.0): x = tt(d); return np.sin(2 * np.pi * note(m) * x) * env(d, 0.01, 0.05) * v
def kick(): x = tt(0.35); return np.sin(2 * np.pi * (45 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 9)
def hat(): return filt(noise(0.05), "highpass", 7500) * np.exp(-tt(0.05) * 70) * 0.3
def snap(): x = tt(0.18); return filt(noise(0.18), "bandpass", [1200, 5000]) * np.exp(-x * 28) * 0.5
def tock(f): x = tt(0.07); return np.sin(2 * np.pi * f * x) * np.exp(-x * 90) + 0.3 * np.sin(2 * np.pi * f * 2.4 * x) * np.exp(-x * 140)
def pop(m): x = tt(0.16); f = note(m); return (np.sin(2 * np.pi * f * (1 + 1.5 * x) * x) * np.exp(-x * 30) + 0.4 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * 50)) * 0.6
def whoosh(d): x = tt(d); return filt(noise(d), "bandpass", [300, 4000]) * (x / d) ** 2 * 0.5
def boom(): x = tt(1.6); return np.sin(2 * np.pi * (36 + 70 * np.exp(-x * 14)) * x) * np.exp(-x * 2.6) * 1.1 + filt(noise(1.6), "lowpass", 500) * np.exp(-x * 7) * 0.4
def bell(m, d=1.5, v=1.0): x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 3)) * np.exp(-x * 2.2) * v
def crowd(d):
    x = tt(d); s = sum(filt(noise(d), "bandpass", [lo, lo * 2.2]) * (0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(0.3, 1.2) * x + rng.uniform(0, 6))) for lo in (500, 900, 1600))
    return s * env(d, 0.25, 1.8) * 0.35
def clap(): x = tt(0.12); return filt(noise(0.12), "bandpass", [900, 3500]) * np.exp(-x * 40)

N = int(DUR * SR)
mus = np.zeros(N); sfx = np.zeros(N)

# --- score: 100 bpm, chords Fmaj7 - Am7 - Dm7 - Bbmaj7 (one bar each), intensity follows the drama
BPM = 100; B = 60 / BPM; BAR = 4 * B
CH = [[53, 57, 60, 64], [57, 60, 64, 67], [50, 53, 57, 60], [46, 50, 53, 57]]
ROOT = [41, 45, 38, 46 - 12]
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
bar = 0; t = 0.0
while t < W0 - 0.05:
    k = bar % 4; lvl = 0 if t < t10 else (1 if t < t2 else 2)
    d = min(BAR, W0 - t)
    at(mus, t, pad(CH[k], d + 0.6, 0.55 if lvl < 2 else 0.75))
    for i in range(8):                       # e-piano arpeggio in 8ths
        tt0 = t + i * B / 2
        if tt0 < W0 - 0.1: at(mus, tt0, epiano(CH[k][ARP[i]] + 12, 0.6, 0.18 if lvl == 0 else 0.22))
    for i in range(4):
        tb = t + i * B
        if tb >= W0 - 0.05: break
        if lvl == 2:                         # final duel: heartbeat
            if i in (0, 2): at(mus, tb, kick(), 0.85); at(mus, tb + 0.18, kick(), 0.5)
        else:
            if i in (0, 2) or (lvl == 1 and i == 3): at(mus, tb, kick(), 0.6 if lvl == 0 else 0.75)
            if i in (1, 3): at(mus, tb, snap(), 0.35)
            at(mus, tb + B / 2, hat(), 0.5 if lvl == 0 else 0.7)
            if lvl == 1: at(mus, tb, hat(), 0.4)
        if lvl >= 1: at(mus, tb, bass(ROOT[k], B * 0.9, 0.3))
    t += BAR; bar += 1

# --- winner: fanfare chord + bells + crowd + claps
FAN = [53, 57, 60, 65, 69, 72]
at(mus, W0, pad(FAN, DUR - W0, 1.1))
for i, m in enumerate([72, 76, 79, 84]): at(mus, W0 + 0.35 + i * 0.13, bell(m, 2.0, 0.35))
for i in range(int((DUR - W0 - 1.5) / BAR) + 1):
    tb = W0 + 1.2 + i * BAR
    for j in range(4): at(mus, tb + j * B, kick(), 0.7); at(mus, tb + j * B + B / 2, hat(), 0.6)
    for j, m in enumerate([72, 76, 79, 76, 77, 81, 84, 79]): at(mus, tb + j * B / 2, epiano(m, 0.5, 0.22))
at(sfx, W0 + 0.3, crowd(DUR - W0 - 0.3), 1.0)
for i in range(70): at(sfx, W0 + 0.4 + rng.uniform(0, 5.5), clap(), rng.uniform(0.08, 0.2))
at(sfx, W0, boom(), 0.8)

# --- sfx from the sim
for f, v in EV["bounce"]:
    s = f / FPS
    if s < W0: at(sfx, s + rng.uniform(0, 0.02), tock(rng.uniform(900, 1500)), 0.05 + 0.08 * v)
PENTA = [72, 74, 77, 79, 81, 84, 86]
for j, (f, b, n) in enumerate(outs):
    s = f / FPS
    g = 0.35 if n > 30 else 0.5
    at(sfx, s, pop(PENTA[j % len(PENTA)]), g)
at(sfx, t10 - 0.9, whoosh(0.9), 0.5); at(sfx, t10, boom(), 0.6)
at(sfx, t2 - 0.9, whoosh(0.9), 0.5); at(sfx, t2, boom(), 0.8)
at(sfx, END - 1.0, whoosh(1.0), 0.6)

# duck the music slightly under dense early pops, then mix
mix = mus * 0.55 + sfx
mix = np.tanh(mix * 0.9) / 0.9
fade = np.ones(N); nf = int(1.2 * SR); fade[-nf:] = np.linspace(1, 0, nf)
mix *= fade
st = np.stack([mix, mix], 1)
sf.write("shorts/countries/build/raw.wav", st, SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "shorts/countries/build/raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "public/countries/mix.wav"], check=True)
print("t10", round(t10, 2), "t2", round(t2, 2), "end", round(END, 2), "W0", round(W0, 2))
