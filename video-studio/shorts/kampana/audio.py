"""Score + SFX for "Ang Kampana", keyed to the timeline beats; narration ducked on top.
Writes out/mix.wav (48 kHz stereo, -14 LUFS)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
TL = json.load(open("/home/user/lineart-test/examples/kampana/timeline.json"))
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

# ---------- plucked "ukulele" + soft bass, bouncy I–V–vi–IV in G, 104 bpm
def pluck(f0, d=1.2, damp=0.994):
    n = int(SR / f0); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = damp * 0.5 * (buf[i % n] + buf[(i + 1) % n])
    return filt(out, "lowpass", 4200) * np.exp(-tt(d) * 1.4)
cache = {}
def note(m, d=1.2):
    if (m, d) not in cache: cache[(m, d)] = pluck(440 * 2 ** ((m - 69) / 12), d)
    return cache[(m, d)]
def bass(m, d):
    t = tt(d); f0 = 440 * 2 ** ((m - 69) / 12); return np.sin(2 * np.pi * f0 * t) * np.exp(-t * 3) * env(d, 0.005, 0.05)
beat = 60 / 92
prog = [[50, 54, 57, 62], [45, 49, 52, 57], [47, 50, 54, 59], [43, 47, 50, 55]]
strum = [0, 0.5, 1.5, 2, 2.5, 3.5]  # beats in the bar
t, bar = 0.4, 0
while t < T - 2:
    ch = prog[bar % 4]
    for k, s in enumerate(strum):
        for j, m in enumerate(ch): add(note(m + 12), t + s * beat + j * 0.012, -0.2 + 0.1 * j, 0.09 if k % 2 else 0.12, (ML, MR))
    add(bass(ch[0] - 12, beat * 1.8), t, 0, 0.35, (ML, MR)); add(bass(ch[0] - 12, beat * 1.8), t + 2 * beat, 0, 0.3, (ML, MR))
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

acc = 0.0
music_mute = []
for sh in TL["shots"]:
    s0, d, sc = acc, sh["dur"], sh["scene"]; o = sh.get("opts", {}); b = o.get("beats", [0] * 8)
    B = lambda i: s0 + (b[i] if i < len(b) else 0)
    if sc == "hook": add(church_bell(), s0 + 0.1, 0, 1); add(kring(1.3), B(1) + 1.6, 0.2, 1); add(kring(1.0), B(1) + 1.9, 0.2, 1); add(thump(0.4), B(2), 0, 1)
    if sc == "town":
        add(kring(1.2), B(0) + 0.9, -0.5, 1); add(kring(1.2, 2600), B(1) + 0.9, 0, 1)
        for k in range(3): add(kring(1.3, 2100), B(2) + 0.9 + k * 0.7, 0.5, 1)
        add(murmur(d), s0, 0, 0.6)
    if sc == "isko":
        for i in (2, 4): music_mute.append((B(i) - 0.1, B(i) + 1.3))
        add(boom(1.2), B(2), 0, 0.3)
    if sc == "fame":
        add(cheer(d - 0.4), s0 + 0.2, 0, 1)
        for i in (2, 3, 4): add(thump(0.6), B(i), 0, 1); add(sparkle(81 + i * 2), B(i) + 0.05, 0, 0.5)
    if sc == "promise":
        for i in (1, 4): music_mute.append((B(i) - 0.1, B(i) + 1.1))
        add(cheer(2.5), B(2), 0, 1)
        for k in range(50): add(clap(), B(2) + rng.uniform(0, 2.4), rng.uniform(-0.8, 0.8), rng.uniform(0.03, 0.08))
    if sc == "strange":
        for k in range(4): add(thump(0.5), B(1) + 0.4 + k * 0.35, rng.uniform(-0.4, 0.4), 0.8)
        add(crash(), B(2) + 0.2, 0, 1); add(splash(), B(2) + 0.6, 0, 1); add(heli(d - B(3) + s0), B(3), 0.4, 1)
    if sc == "fall":
        add(whoosh(0.5), B(0) + 2.2, 0, 1); add(thump(0.7), B(0) + 2.6, 0, 1); add(crackle(), B(1), 0.2, 1.4)
        add(murmur(d - B(2) + s0), B(2), 0, 1); music_mute.append((B(1) - 0.2, s0 + d + 0.3))
    if sc == "twist":
        music_mute.append((s0, s0 + d)); add(boom(3.0), s0 + 0.1, 0, 1); add(kring(0.0001), s0, 0, 0)
    if sc == "ending": add(sparkle(79), B(4) + 1.2, 0, 0.5)
    if sc == "endCard": add(kring(1.3), s0 + 0.6, 0, 1); add(thump(0.4), B(1), 0, 1)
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
