"""News-bed mix for PhNews24: original pulsing synth score, whoosh per story move, tick per card, VO ducking. -> public/ph24/mix.wav"""
import json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
SR = 48000; TL = json.load(open(os.path.join(ROOT, "src/ph24/timeline.json"))); DUR = 99.0; N = int(DUR * SR)
rng = np.random.default_rng(24)
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, k, f, o=2): return sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def note(m): return 440 * 2 ** ((m - 69) / 12)
def at(b, s, x, g=1.0):
    i = int(s * SR); n = min(len(x), len(b) - i)
    if i >= 0 and n > 0: b[i:i + n] += x[:n] * g
def env(d, a=.005, r=.05):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, min(n - 1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
mus = np.zeros(N); sfx = np.zeros(N)
BPM = 112; B = 60 / BPM; BAR = 4 * B
ROOTS = [45, 45, 41, 43]                      # A A F G (minor, news-tension)
t = 0; bar = 0
while t < DUR:
    r = ROOTS[bar % 4]
    for j in range(8):                        # 8th-note pulse bass
        x = tt(B / 2); f = note(r - 12)
        s_ = (np.sign(np.sin(2 * np.pi * f * x)) * 0.5 + np.sin(2 * np.pi * f * x)) * np.exp(-x * 7)
        at(mus, t + j * B / 2, filt(s_, "lowpass", 700) * 0.35)
    x = tt(BAR + .4); pad = sum(np.sin(2 * np.pi * note(m) * x * k) for m in (r + 12, r + 15, r + 19) for k in (.997, 1.003)) / 6
    at(mus, t, filt(pad, "lowpass", 1500) * env(BAR + .4, .4, .4) * 0.35)
    for j in range(4):
        x = tt(.3); at(mus, t + j * B, np.sin(2 * np.pi * (50 + 70 * np.exp(-x * 30)) * x) * np.exp(-x * 9) * (0.55 if j % 2 == 0 else 0.3))
        hx = tt(.05); at(mus, t + j * B + B / 2, filt(rng.standard_normal(len(hx)), "highpass", 7000) * np.exp(-hx * 70) * 0.18)
        if j % 2: sx = tt(.18); at(mus, t + j * B, filt(rng.standard_normal(len(sx)), "bandpass", [1500, 6000]) * np.exp(-sx * 25) * 0.18)
    t += BAR; bar += 1
def whoosh(d=.55): x = tt(d); return filt(rng.standard_normal(len(x)), "bandpass", [300, 3500]) * np.sin(np.pi * x / d) ** 2 * 0.4
def tick(): x = tt(.12); return np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 60) * 0.35 + np.sin(2 * np.pi * 2700 * x) * np.exp(-x * 80) * 0.15
def boom(): x = tt(1.0); return np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 18)) * x) * np.exp(-x * 4) * 0.9
at(sfx, 0.05, boom(), 0.8)
for s in TL["stories"]:
    at(sfx, s["start"] - 0.55, whoosh(), 0.8)
    at(sfx, s["start"] + 0.05, tick(), 0.7)
    if s["stat"]: at(sfx, s["start"] - 0.05, boom(), 0.35)
at(sfx, TL["outro"]["start"] - 0.5, whoosh(.8), 0.8)
vo, vsr = sf.read(os.path.join(ROOT, "public/ph24/vo.wav")); vo = resample_poly(vo, SR, vsr)[:N]; vo = np.pad(vo, (0, N - len(vo)))
e = np.convolve(np.abs(vo), np.ones(int(.08 * SR)) / int(.08 * SR), mode="same")
duck = 1 - .55 * np.clip(e / (e.max() * .25 + 1e-9), 0, 1); duck = np.convolve(duck, np.ones(int(.15 * SR)) / int(.15 * SR), mode="same")
mix = mus * .35 * duck + sfx * .45 + vo * 1.0
fade = np.ones(N); nf = int(1.2 * SR); fade[-nf:] = np.linspace(1, 0, nf); mix *= fade
raw = os.path.join(HERE, "raw.wav"); sf.write(raw, np.stack([mix, mix], 1), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", os.path.join(ROOT, "public/ph24/mix.wav")], check=True)
os.remove(raw); print("mix ok")
