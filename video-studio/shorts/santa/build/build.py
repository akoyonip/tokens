"""Santa pamasko pause-game: writes src/santa/timeline.json (cards + pointing steps) and public/santa/mix.wav (music + sfx)."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
SR, FPS = 48000, 30
rng = np.random.default_rng(3)
# ---- cards: (x, y, denom) in 1080x1920 pixels ----
CARDS = [(150, 470, 20), (410, 470, 1000), (670, 470, 50), (930, 470, 20),
         (130, 660, 100), (130, 840, 20), (130, 1020, 500), (130, 1200, 20),
         (950, 660, 20), (950, 840, 200), (950, 1020, 20), (950, 1200, 1000),
         (150, 1370, 500), (410, 1370, 20), (670, 1370, 100), (930, 1370, 20)]
LINES = ["Pang-ice cream!", "Pang-load!", "Pang-pamasahe!", "Pang-chicharon!", "Pang-fishball!", "Pang-softdrinks!", "Pang-kwek-kwek!", "Pang-taho!"]
# looping pause game: one hop per beat (120 bpm -> 0.5 s), 40 hops = 20 s = 10 bars, seamless
HOP, LOOP = 0.5, 20.0
SMALL = [i for i, c in enumerate(CARDS) if c[2] == 20]
BIG = [i for i, c in enumerate(CARDS) if c[2] >= 500]
hops, cur = [], SMALL[0]
n = int(LOOP / HOP)
for k in range(n):
    if k == n - 1: to = SMALL[0]
    else:
        opts = [i for i in SMALL if i != cur and (k < n - 2 or i != SMALL[0])]
        to = opts[int(rng.integers(len(opts)))]
    via = None
    if k % 4 == 2 and k < n - 1:  # every 4th hop: lunge at a big bill, swerve to a 20
        cx, cy = CARDS[to][0], CARDS[to][1]
        via = min(BIG, key=lambda i: (CARDS[i][0] - cx) ** 2 + (CARDS[i][1] - cy) ** 2)
    hops.append({'t0': round(k * HOP, 3), 'from': cur, 'to': to, 'via': via, 'line': LINES[k % len(LINES)]})
    cur = to
total = LOOP
json.dump({'fps': FPS, 'totalFrames': round(total * FPS), 'cards': [{'x': x, 'y': y, 'd': d} for x, y, d in CARDS], 'hops': hops, 'hop': HOP},
          open(os.path.join(ROOT, 'src/santa/timeline.json'), 'w'), indent=1)
# ---- audio ----
N = int(total * SR) + SR; music, sfx = np.zeros(N), np.zeros(N)
def at(buf, sec, x, g=1.0):
    i = int(sec * SR); x = x[:max(0, N - i)]; buf[i:i + len(x)] += x * g
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005): n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); return e
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
def note(m): return 440 * 2 ** ((m - 69) / 12)
def bell(f, d=0.6, v=1): x = tt(d); return (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.76 * x) + 0.25 * np.sin(2 * np.pi * f * 5.4 * x)) * np.exp(-x * 6) * v
def pluck(m, d=0.3, v=0.3): x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 9) * env(d, 0.002) * v
def kick(): x = tt(0.3); return np.sin(2 * np.pi * (45 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 9)
def jingle(): return sum(np.concatenate([np.zeros(int(k * 0.035 * SR)), bell(rng.uniform(5500, 7500), 0.2, 0.06), np.zeros(int((4 - k) * 0.035 * SR))]) for k in range(5))
BPM = 120; beat = 60 / BPM
CH = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
MEL = [72, 74, 76, 79, 76, 74, 72, None, 69, 72, 74, 76, 74, 72, 71, None]
nb = int(total / (beat / 2))
for b in range(nb):
    tb = b * beat / 2; ch = CH[(b // 8) % 4]
    if b % 2 == 0: [at(music, tb + k * 0.01, pluck(m + 12, 0.28, 0.08)) for k, m in enumerate(ch)]
    if b % 4 == 0: at(music, tb, pluck(ch[0] - 12, 0.4, 0.3)); at(music, tb, kick(), 0.3)
    if b % 2 == 1: at(music, tb, jingle(), 1.0)
    m = MEL[b % len(MEL)]
    if m and b % 2 == 0: at(music, tb, bell(note(m), 0.5, 0.12))
def whoosh(d=0.12): x = tt(d); return filt(noise(d), 'bandpass', [800, 5000]) * np.sin(np.pi * x / d) ** 2 * 0.35
def tick(): return bell(note(96), 0.15, 0.25)
def boing(): x = tt(0.4); return np.sin(2 * np.pi * np.cumsum(200 + 300 * np.sin(2 * np.pi * 10 * x) * np.exp(-x * 5)) / SR) * np.exp(-x * 5) * 0.4
for h in hops:
    at(sfx, h['t0'], whoosh(), 0.6); at(sfx, h['t0'] + (0.25 if h['via'] is not None else 0.1), tick(), 0.8)
    if h['via'] is not None: at(sfx, h['t0'] + 0.1, boing(), 0.7)
mix = music * 0.95 + sfx * 0.45
L = int(total * SR); mix[:N - L] += mix[L:N]; mix = mix[:L]; mix = np.tanh(mix * 0.9) / np.tanh(0.9) * 0.95
raw = os.path.join(HERE, 'mix_raw.wav'); sf.write(raw, np.stack([mix, mix], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', os.path.join(ROOT, 'public/santa/mix.wav')], check=True)
os.remove(raw)
print(f'loop {total:.2f}s, {len(hops)} hops, {sum(h["via"] is not None for h in hops)} swerves; lands:', sorted({CARDS[h["to"]][2] for h in hops}))
