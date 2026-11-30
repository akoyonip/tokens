"""Original fiesta-band style score + map sfx, mixed under the Kokoro narration.
Writes public/fiesta/mix.wav (-14 LUFS).
"""
import json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
SR = 48000
TL = json.load(open(os.path.join(ROOT, "src/fiesta/timeline.json")))
MAP = json.load(open(os.path.join(ROOT, "src/fiesta/map.json")))
DUR = TL["duration"]; N = int(DUR * SR)
rng = np.random.default_rng(3)


def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def note(m): return 440 * 2 ** ((m - 69) / 12)
def env(d, a=0.005, r=0.05):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, min(n - 1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def at(buf, sec, x, g=1.0):
    i = int(sec * SR)
    if 0 <= i < len(buf):
        n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g


def brass(m, d, v=1.0):
    x = tt(d); f = note(m)
    s = sum((1 / h) * np.sin(2 * np.pi * f * h * x * (1 + 0.002 * np.sin(2 * np.pi * 5 * x))) for h in range(1, 7))
    return filt(s, "lowpass", 2600) * env(d, 0.03, 0.06) * v * 0.35
def tuba(m, d, v=1.0):
    x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x)) * env(d, 0.02, 0.05) * np.exp(-x * 2) * v * 0.6
def marimba(m, d=0.35, v=1.0):
    x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 30)) * np.exp(-x * 11) * v
def snare(v=1.0): x = tt(0.18); return (filt(noise(0.18), "bandpass", [1500, 6500]) * 0.7 + 0.3 * np.sin(2 * np.pi * 190 * x)) * np.exp(-x * 24) * v
def kick(v=1.0): x = tt(0.3); return np.sin(2 * np.pi * (48 + 80 * np.exp(-x * 30)) * x) * np.exp(-x * 10) * v
def cymbal(v=1.0): x = tt(1.2); return filt(noise(1.2), "highpass", 5000) * np.exp(-x * 3) * v * 0.35
def whoosh(d): x = tt(d); return filt(noise(d), "bandpass", [400, 3500]) * np.sin(np.pi * x / d) ** 2 * 0.4
def crowd(d):
    x = tt(d); s = sum(filt(noise(d), "bandpass", [lo, lo * 2]) * (0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(.4, 1.1) * x + rng.uniform(0, 6))) for lo in (500, 900, 1700))
    return s * env(d, 0.3, 1.2) * 0.3


mus = np.zeros(N); sfx = np.zeros(N)
# --- score: 124 bpm, I-IV-V-I in F major (oom-pah tuba, offbeat brass stabs, snare), melody on marimba
BPM = 124; B = 60 / BPM; BAR = 4 * B
ROOTS = [41, 46, 48, 41]                      # F Bb C F
CHORD = {41: [65, 69, 72], 46: [65, 70, 74], 48: [64, 67, 72]}
MEL = [[77, 76, 77, 81, 79, 77, 76, 74], [74, 77, 82, 81, 79, 77, 76, 77], [76, 79, 84, 82, 81, 79, 77, 76], [77, 81, 79, 77, 72, 74, 76, 77]]
start = 0.15; t = start; bar = 0
end_music = DUR - 0.3
while t < end_music:
    k = bar % 4; r = ROOTS[k]
    for i in range(4):
        tb = t + i * B
        if tb > end_music: break
        at(mus, tb, tuba(r - 12 if i % 2 == 0 else r - 5, B * 0.8), 1.0)       # oom
        at(mus, tb + B / 2, sum(brass(m, B * 0.35) for m in CHORD[r]), 0.6)      # pah
        at(mus, tb, kick(0.55 if i % 2 == 0 else 0.3))
        if i % 2 == 1: at(mus, tb, snare(0.45))
        at(mus, tb + B * 0.75, snare(0.12))
    if bar % 8 >= 4:   # melody every other phrase so the voice has room
        for j, m in enumerate(MEL[k]):
            at(mus, t + j * B / 2, marimba(m, 0.4, 0.22))
    t += BAR; bar += 1

# intro + outro flourishes
at(mus, 0.05, cymbal(0.8))
for i, m in enumerate([65, 69, 72, 77]): at(mus, 0.1 + i * 0.09, brass(m, 0.5, 0.9))
o = TL["outro"]["start"] - 0.6
at(sfx, TL["zoomout"], whoosh(1.2), 0.6)
at(mus, o, cymbal(1.0))
for i, m in enumerate([65, 69, 72, 77, 81]): at(mus, o + i * 0.1, brass(m, 1.2, 0.9))
at(sfx, o + 0.2, crowd(DUR - o - 0.2), 1.0)

# sfx: a bright pop as each province lights up (pentatonic, climbing), whoosh on long hops
PENTA = [72, 74, 77, 79, 81, 84, 86, 89]
P = MAP["provinces"]
for j, it in enumerate(TL["items"]):
    at(sfx, it["start"], marimba(PENTA[j % len(PENTA)], 0.3, 0.32))
    if j:
        a, c = P[j - 1]["c"], P[j]["c"]
        if np.hypot(c[0] - a[0], c[1] - a[1]) > 160:
            at(sfx, it["start"] - 0.35, whoosh(0.4), 0.5)

# voice (24 kHz -> 48 kHz), duck the music under it
vo, vsr = sf.read(os.path.join(ROOT, "public/fiesta/vo.wav"))
vo = resample_poly(vo, SR, vsr)[:N]; vo = np.pad(vo, (0, N - len(vo)))
envv = np.convolve(np.abs(vo), np.ones(int(0.08 * SR)) / int(0.08 * SR), mode="same")
duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.25 + 1e-9), 0, 1)
duck = np.convolve(duck, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
mix = mus * 0.42 * duck + sfx * 0.55 + vo * 1.0
fade = np.ones(N); nf = int(1.0 * SR); fade[-nf:] = np.linspace(1, 0, nf); mix *= fade
mix = np.tanh(mix * 0.95) / 0.95
raw = os.path.join(HERE, "raw.wav"); sf.write(raw, np.stack([mix, mix], 1), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", os.path.join(ROOT, "public/fiesta/mix.wav")], check=True)
print("mix ok", round(DUR, 1), "s")
