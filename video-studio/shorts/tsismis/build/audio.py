"""Score + SFX for "Ang Toll ng Tsismis", keyed to the timeline beats; narration ducked on top.
Writes out/mix.wav (48 kHz stereo, -14 LUFS)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
TL = json.load(open("/home/user/video-studio/tsismis/web/timeline.json"))
SR = 48000; T = TL["total"] + 0.5; N = int(T * SR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N); ML = np.zeros(N); MR = np.zeros(N)
def add(sig, t, pan=0.0, g=1.0, bus=None):
    i0 = int(t * SR)
    if i0 < 0 or i0 >= N: return
    sig = sig[: N - i0]; lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    a, b = bus or (L, R); a[i0:i0 + len(sig)] += sig * g * lg; b[i0:i0 + len(sig)] += sig * g * rg
def filt(x, k, f, o=2): return sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
tt = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: rng.standard_normal(int(d * SR))
def env(d, a=0.01, r=0.1): t = tt(d); return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)


def pluck(f0, d=1.2, damp=0.994):
    n = int(SR / f0); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = damp * 0.5 * (buf[i % n] + buf[(i + 1) % n])
    return filt(out, "lowpass", 4200) * np.exp(-tt(d) * 1.4)
cache = {}
def note(m, d=1.2):
    if (m, d) not in cache: cache[(m, d)] = pluck(440 * 2 ** ((m - 69) / 12), d)
    return cache[(m, d)]
# ---------- cool-jazz combo, 132 bpm: vibraphone comping, walking pizzicato bass, brushes, flute-ish lead on cues
BPM = 132; beat = 60 / BPM
def vib(m, d=1.6):
    t = tt(d); f = 440 * 2 ** ((m - 69) / 12); trem = 1 + 0.35 * np.sin(2 * np.pi * 5.5 * t)
    s = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 20))
    return s * np.exp(-t * 1.6) * trem * env(d, 0.003, 0.2)
def pizz(m, d):
    t = tt(d); f = 440 * 2 ** ((m - 69) / 12)
    return filt((np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 6), "lowpass", 900) * env(d, 0.004, 0.06)
def brush(d=0.18, g=1): t = tt(d); return filt(noise(d), "bandpass", [2500, 9000]) * np.exp(-t * 18) * 0.05 * g
def swish(d): t = tt(d); return filt(noise(d), "bandpass", [3000, 8000]) * np.sin(np.pi * t / d) ** 2 * 0.025
def ride(): t = tt(0.4); return filt(noise(0.4), "highpass", 6000) * np.exp(-t * 9) * 0.03
vc = {}
def V(m, d=1.6):
    if (m, d) not in vc: vc[(m, d)] = vib(m, d)
    return vc[(m, d)]
# ii-V-I-VI in F with 6/9/maj7 colours
prog = [([55, 58, 62, 65], 43), ([55, 60, 64, 65], 48), ([57, 60, 64, 67], 41), ([57, 61, 64, 67], 50),
        ([58, 62, 65, 69], 46), ([58, 61, 65, 68], 46), ([57, 60, 64, 67], 41), ([55, 58, 62, 64], 48)]
walk = lambda r: [r, r + 4, r + 7, r + 9]
t, bar = 0.9, 0
while t < T - 1.5:
    ch, root = prog[bar % len(prog)]
    for k, m in enumerate(ch): add(V(m), t + k * 0.012, -0.3 + 0.2 * k, 0.05, (ML, MR))
    for k, m in enumerate(ch): add(V(m, 0.8), t + 2.5 * beat + k * 0.01, -0.3 + 0.2 * k, 0.03, (ML, MR))
    for i, m in enumerate(walk(root)): add(pizz(m, beat * 0.95), t + i * beat, 0.1, 0.32, (ML, MR))
    for i in range(4):
        add(swish(beat * 0.9), t + i * beat, -0.2, 1, (ML, MR))
        if i % 2: add(brush(), t + i * beat, 0.2, 1.4, (ML, MR))
    t += 4 * beat; bar += 1
mt = np.arange(N) / SR
# ---------- SFX
def whoosh(d=0.5): t = tt(d); return filt(noise(d), "bandpass", [500, 4000]) * np.sin(np.pi * t / d) ** 2 * 0.15
def thump(g=0.5): t = tt(0.3); return (np.sin(2 * np.pi * (55 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 14) + filt(noise(0.3), "lowpass", 900) * np.exp(-t * 35) * 0.5) * g
def sparkle(base=84):
    out = np.zeros(int(1.4 * SR))
    for k, m in enumerate((base, base + 4, base + 7, base + 12, base + 16)):
        s = note(m, 0.9) * 0.4; i = int(k * 0.07 * SR); out[i:i + len(s)] += s[: len(out) - i]
    return out
def choir(d=2.2):
    t = tt(d); s = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (1 + 0.1 * np.sin(2 * np.pi * 5 * t)) for f in (392, 494, 587, 784))
    return filt(s, "lowpass", 2500) * env(d, 0.3, 0.8) * 0.05
def scratch(): t = tt(0.45); f = 300 + 1200 * np.abs(np.sin(2 * np.pi * 3.5 * t)); return filt(noise(0.45), "bandpass", [400, 3000]) * (0.5 + 0.5 * np.sin(np.cumsum(f) / SR * 2 * np.pi)) * env(0.45, 0.01, 0.1) * 0.35
def horn(f=420, d=0.35): t = tt(d); return filt(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 1.26 * t) * 0.5, "lowpass", 2500) * env(d, 0.01, 0.05) * 0.07
def cheer(d=3.0):
    t = tt(d); s = sum(filt(noise(d), "bandpass", [lo, lo * 2.3]) for lo in (350, 700, 1400, 2600))
    return s * env(d, 0.3, 1.2) * 0.05
def clap(): t = tt(0.08); return filt(noise(0.08), "bandpass", [900, 4000]) * np.exp(-t * 60)
def drumroll(d=1.4):
    out = np.zeros(int(d * SR)); k = 0
    while k * 0.045 < d - 0.05:
        s = filt(noise(0.06), "bandpass", [150, 2500]) * np.exp(-tt(0.06) * 40) * (0.3 + 0.7 * k * 0.045 / d); i = int(k * 0.045 * SR); out[i:i + len(s)] += s; k += 1
    return out * 0.2
def snore(d=1.6): t = tt(d); return filt(noise(d), "lowpass", 500) * np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)) * 0.12
def pen_scratch(d=0.5): t = tt(d); return filt(noise(d), "bandpass", [2500, 6000]) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * env(d, 0.02, 0.1) * 0.06
def cash(): t = tt(0.6); return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((2600, 8), (3900, 10), (5200, 14))) * 0.06)
def flip(): t = tt(0.25); return filt(noise(0.25), "bandpass", [800, 5000]) * np.exp(-t * 12) * 0.2

def kring(g=1.0, f0=2350):
    t = tt(1.0); return sum(np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t * d) * a for r, d, a in ((1, 5, 1), (2.32, 8, 0.5), (3.9, 12, 0.3), (5.4, 16, 0.15))) * 0.09 * g
def church_bell():
    t = tt(4.0); return sum(np.sin(2 * np.pi * 220 * r * t) * np.exp(-t * d) * a for r, d, a in ((0.5, 0.6, 0.8), (1, 0.9, 1), (1.19, 1.2, 0.6), (1.5, 1.4, 0.5), (2.0, 1.8, 0.4), (2.5, 2.5, 0.2))) * 0.07
def heli(d=4.0): t = tt(d); return filt(noise(d), "lowpass", 300) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * t))) * env(d, 0.5, 1.0) * 0.12
def crash(): t = tt(1.4); return (filt(noise(1.4), "lowpass", 1200) * np.exp(-t * 3) + np.sin(2 * np.pi * (50 + 40 * np.exp(-t * 6)) * t) * np.exp(-t * 4) * 0.6) * 0.35
def splash(): t = tt(1.0); return filt(noise(1.0), "bandpass", [600, 5000]) * np.exp(-t * 4) * 0.12
def crackle(): t = tt(0.5); return (filt(noise(0.5), "highpass", 2000) * np.exp(-t * 18) * 0.5 + kring(0.8, 1900)[: len(t)] * np.exp(-t * 10)) * 0.8
def boom(d=2.5): t = tt(d); return np.sin(2 * np.pi * (45 + 15 * np.exp(-t * 2)) * t) * np.exp(-t * 1.6) * 0.35
def murmur(d): return sum(filt(noise(d), "bandpass", [lo, lo * 2.2]) for lo in (300, 650, 1300)) * env(d, 0.4, 0.6) * 0.03


def kling(g=1.0):   # the toll: a coin hits a till bell
    t = tt(1.2); bell = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * d) * a for f, d, a in ((1568, 3, 1), (3136, 5, 0.4), (4700, 8, 0.25), (2350, 4, 0.3)))
    tick = filt(noise(0.05), "highpass", 3000) * np.exp(-tt(0.05) * 80)
    out = bell * 0.11 * g; out[:len(tick)] += tick * 0.2 * g; return out
def pop_(g=0.5): t = tt(0.12); return np.sin(2 * np.pi * (700 - 2500 * t) * t) * np.exp(-t * 30) * 0.2 * g
def stamp():
    s = thump(0.6); s[:4800] += filt(noise(0.1), "lowpass", 2000) * np.exp(-tt(0.1) * 40) * 0.2; return s
def iris(): t = tt(0.4); return filt(noise(0.4), "bandpass", [1500, 6000]) * np.sin(np.pi * t / 0.4) ** 2 * 0.08
def creak(): t = tt(0.5); f = 180 + 120 * t; return filt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 37 * t)), "bandpass", [300, 2500]) * env(0.5, 0.05, 0.1) * 0.03
def jingle(d=1.0):
    out = np.zeros(int(d * SR))
    for k in range(int(d * 14)): s = cash() * rng.uniform(0.3, 0.8); i = int(rng.uniform(0, d - 0.3) * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out
def riser(d=1.0): t = tt(d); return np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / d) ** 2) / SR) * (t / d) * 0.05
def lamp_click():
    s = np.sin(2 * np.pi * 60 * tt(0.4)) * np.exp(-tt(0.4) * 6) * 0.04; s[:1920] += filt(noise(0.04), "bandpass", [1000, 5000]) * np.exp(-tt(0.04) * 90) * 0.4; return s
def ball(): t = tt(0.25); return np.sin(2 * np.pi * (140 - 60 * t) * t) * np.exp(-t * 20) * 0.3
def sting(): return sum(V(m, 2.4) for m in (65, 69, 72, 76)) * 0.9

acc = 0.0
music_mute = []
for sh in TL["shots"]:
    s0, d, sc = acc, sh["dur"], sh["scene"]; b = sh.get("opts", {}).get("beats") or [0]
    B = lambda i: s0 + (b[i] if i < len(b) else 0)
    if sc in ("law", "step1", "step2"): add(stamp(), s0 + d - 0.55, 0, 1); add(iris(), s0 + d - 0.02, 0, 1)
    if sc == "step3": add(iris(), s0 + d - 0.02, 0, 1)
    if sc == "title":
        add(whoosh(0.6), s0, 0, 1); add(sparkle(84), s0 + 0.25, 0, 0.5); add(pop_(), B(1) - 0.1, 0, 1); add(stamp(), B(2) - 0.05, 0, 1); add(sparkle(88), B(2), 0, 0.6)
        music_mute.append((s0 - 1, s0 + 0.9))
    if sc == "law":
        add(whoosh(0.4), B(1) - 0.2, -0.3, 1); add(pop_(), B(1) + 2.2, 0.3, 1); add(sparkle(91), B(1) + 2.2, 0.3, 0.4)
        add(pop_(), B(2) - 0.1, 0.4, 1); add(whoosh(0.5), B(2) + 1.0, 0.3, 1); add(kling(1.0), B(2) + 1.9, 0.4, 1)
    if sc == "step1": add(pop_(), B(1) + 0.1, -0.2, 1); add(pop_(0.7), B(2), 0, 1); add(sparkle(86), B(2), 0, 0.4)
    if sc == "step2":
        pay = B(2) + 0.15; add(pop_(), B(1) + 0.5, 0, 1); add(whoosh(0.5), B(1) + 0.8, -0.2, 1)
        add(kling(1.3), pay, 0, 1); add(creak(), pay + 0.25, 0.2, 1); add(whoosh(0.6), pay + 0.6, 0.3, 1)
    if sc == "step3":
        for i in (1, 2, 3): add(pop_(0.6), B(i) - 0.1, 0, 1); add(pop_(), B(i) + 0.05, 0, 1); add(kling(1.1), B(i) + 0.6, 0.3 * (i - 2), 1)
        add(kling(1.0), B(3) + 2.4, -0.4, 1); add(kling(1.0), B(3) + 2.65, 0.4, 1)
    if sc == "result":
        p1, p2 = B(1) - 0.15, B(2) - 0.15
        add(pop_(), s0 + 0.2, 0, 1); [add(ball(), s0 + 0.6 + k * 1.05, 0.4, 1) for k in range(int((p1 - s0 - 0.8) / 1.05))]
        add(whoosh(0.4), p1 - 0.1, 0, 1); [add(lamp_click(), p1 + 0.6 + k * 0.35, -0.6 + 0.4 * k, 1) for k in range(4)]
        add(whoosh(0.4), p2 - 0.1, 0, 1); add(pop_(), p2 + 0.15, 0, 1); add(jingle(2.5), p2 + 0.3, 0, 1); add(stamp(), p2 + 1.6, 0, 1); add(cheer(2.5), p2 + 1.6, 0, 0.8)
    if sc == "probe":
        add(pop_(), B(1) - 0.05, -0.4, 1)
        for i in (2, 3, 4): add(stamp(), B(i) + 0.15, 0.2, 0.8)
        add(riser(0.8), B(5), 0.3, 1); add(sparkle(89), B(5) + 0.8, 0.3, 0.5); music_mute.append((B(5) - 0.1, s0 + d + 0.2))
    if sc == "twist":
        add(sting(), s0 + 0.05, 0, 1); add(jingle(2.0), s0 + 0.5, 0.2, 0.8); add(stamp(), B(2) + 0.3, 0.3, 1)
        add(kling(1.2), B(3) + 0.3, -0.5, 1); add(kling(1.2), B(4) + 0.3, 0.5, 1)
    if sc == "award":
        add(pop_(), s0 + 0.2, 0, 1); add(cheer(3.0), s0 + 0.3, 0, 1)
        for k in range(45): add(clap(), s0 + 0.3 + rng.uniform(0, 2.8), rng.uniform(-0.8, 0.8), rng.uniform(0.03, 0.08))
        add(drumroll(1.2), B(1) - 1.4, 0, 1); add(sparkle(84), B(1) + 0.1, 0, 0.6); add(cheer(2.5), B(1) + 0.1, 0, 1)
        add(pop_(), B(3) + 0.6, -0.3, 1); add(kling(1.4), s0 + d - 0.6, 0, 1); music_mute.append((B(3) - 0.2, s0 + d - 0.3))
    if sc == "end": add(sting(), s0 + 0.05, 0, 1); add(iris(), s0, 0, 1)
    acc += d
# music level + mutes
mlev = np.full(N, 0.8) * np.clip((T - 0.3 - mt) / 2.0, 0, 1)
for a, b2 in music_mute: mlev *= 1 - np.clip((mt - a) / 0.15, 0, 1) * np.clip((b2 - mt) / 0.3, 0, 1)

vo_path = os.path.join(HERE, "vo.wav")
if os.path.exists(vo_path):
    vo, sr = sf.read(vo_path)
    if vo.ndim > 1: vo = vo.mean(1)
    if sr != SR: vo = np.interp(np.arange(0, len(vo), sr / SR), np.arange(len(vo)), vo)
    vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
    e = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), "same"); duck = 1 - 0.6 * np.clip(e / (e.max() * 0.15 + 1e-9), 0, 1)
    mlev *= duck; L += vo; R += vo
L += ML * mlev; R += MR * mlev
room = rng.standard_normal(int(0.8 * SR)) * np.exp(-tt(0.8) * 7) * 0.01
mix = np.stack([L + fftconvolve(L, room)[:N] * 0.25, R + fftconvolve(R, room)[:N] * 0.25], 1); mix /= np.abs(mix).max() * 1.05
os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
raw = os.path.join(ROOT, "out/mix_raw.wav"); sf.write(raw, mix, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", os.path.join(ROOT, "out/mix.wav")], check=True)
os.remove(raw); print("mix", round(T, 2))
