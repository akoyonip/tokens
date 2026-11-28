"""Builds the scene timeline (src/jun/timeline.json) and the full audio mix
(public/jun/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/payslip'), os.path.join(ROOT, 'src/payslip')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))


# ---------- timeline ----------
LEAD = [0.6, 0.5, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4]
TAIL = [0.5, 0.45, 0.45, 0.45, 0.45, 0.55, 0.55, 0.6, 2.8]
scenes, t = [], 0.0
for i, n in enumerate(narr):
    dur = LEAD[i] + n['duration'] + TAIL[i]
    f0, nf = round(t * FPS), round(dur * FPS)
    sents = [{'text': s['text'], 'start': LEAD[i] + s['start'], 'end': LEAD[i] + s['end'],
              'words': [{**w, 'start': LEAD[i] + w['start'], 'end': LEAD[i] + w['end']} for w in s['words']]} for s in n['sentences']]
    scenes.append({'id': i + 1, 'from': f0, 'frames': nf, 'start': f0 / FPS, 'duration': nf / FPS, 'lead': LEAD[i], 'voEnd': LEAD[i] + n['duration'], 'sentences': sents})
    t = (f0 + nf) / FPS
S = lambda i: scenes[i - 1]
st = lambda i, k: S(i)['sentences'][k]['start']
events = {
 's1_title_out': st(1, 2) - 0.2, 's2_gauge': st(2, 0) + 0.3,
 's3_cut': st(3, 2) + 0.2, 's4_cut': st(4, 2) + 0.2, 's5_cut': st(5, 2) + 0.2,
 's6_press': st(6, 2) - 0.15, 's7_out': st(7, 0) + 0.4, 's7_pct': st(7, 1),
 's8_pipe': st(8, 0) + 0.6, 's8_fill': st(8, 1) + 0.6, 's8_cost': st(8, 2) + 0.3,
 's9_end': st(9, 2) - 0.1,
}
total = scenes[-1]['start'] + scenes[-1]['duration']
json.dump({'fps': FPS, 'totalFrames': round(total * FPS), 'scenes': scenes, 'events': events}, open(os.path.join(SRC, 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
# ---------- synthesis helpers ----------
N = int(total * SR) + SR
music, sfx, voice = np.zeros(N), np.zeros(N), np.zeros(N)
def at(buf, sec, x, g=1.0):
    i = int(sec * SR); x = x[:max(0, N - i)]; buf[i:i + len(x)] += x * g
def mx(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, r=None):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: e *= np.exp(-tt(d) / r)
    return e
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
def note(f): return 440 * 2 ** ((f - 69) / 12)
def piano(m, d=2.5, v=1.0):
    x = tt(d); f = note(m)
    s = sum((0.6 / h) * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * x) * np.exp(-x * (1.2 + h * 0.8)) for h in range(1, 7))
    return s * env(d, 0.003) * v
def rhodes(m, d, v=1.0, det=1.0):
    x = tt(d); f = note(m) * det
    return (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 1.6) * (1 + 0.15 * np.sin(2 * np.pi * 4 * x)) * env(d, 0.01) * v
def kick(): x = tt(0.35); return np.sin(2 * np.pi * (45 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 9)
def hat(): return filt(noise(0.06), 'highpass', 7000) * np.exp(-tt(0.06) * 60) * 0.35
def snare(): x = tt(0.2); return (filt(noise(0.2), 'bandpass', [1500, 6000]) * 0.6 + np.sin(2 * np.pi * 190 * x) * 0.4) * np.exp(-x * 22)
def bell(f, d=0.6, v=1): x = tt(d); return (np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.76 * x) + 0.25 * np.sin(2 * np.pi * f * 5.4 * x)) * np.exp(-x * 6) * v
def pad(ms, d, v=1.0, bright=1200):
    x = tt(d); s = sum(sum(np.sin(2 * np.pi * note(m) * (1 + dt) * x + rng.uniform(0, 6)) for dt in (-0.003, 0, 0.004)) for m in ms)
    e = np.minimum(1, np.minimum(x / 1.2, (d - x) / 1.2)); return filt(s * e, 'lowpass', bright) * v / len(ms)


# ---------- music: dark tech ambient ----------
A = lambda i: S(i)['start']; E = lambda i: S(i)['start'] + S(i)['duration']; ev = events
drone = np.zeros(N); x = np.arange(N) / SR
for f, g in [(55, 0.25), (82.4, 0.12), (110, 0.08)]:
    drone += np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 0.07 * x) * 2) * g
drone = filt(drone, 'lowpass', 400) * np.minimum(1, x / 3)
music += drone
BPM = 92; beat = 60 / BPM; arpn = [57, 64, 69, 72, 69, 64, 60, 67]
b, end_m = 0, total - 1.0
start_arp = A(2)
while start_arp + b * beat / 2 < end_m:
    tb = start_arp + b * beat / 2
    if not (A(8) <= tb < A(8) + 1.2):
        m = arpn[b % 8] + (0 if (b // 16) % 2 == 0 else -2)
        at(music, tb, bell(note(m), 0.4, 0.07))
    if b % 4 == 0: at(music, tb, kick(), 0.22)
    b += 1
x9 = tt(S(9)['duration']); at(music, A(9), pad([57, 64, 69, 73], S(9)['duration'], 0.45, 2200) * np.minimum(1, (S(9)['duration'] - x9) / 2))

# ---------- sound effects ----------
def whoosh(d=0.9): x = tt(d); return filt(noise(d), 'bandpass', [300, 2500]) * np.sin(np.pi * x / d) ** 2 * 0.45
def clunk(): x = tt(0.4); return np.sin(2 * np.pi * (70 + 150 * np.exp(-x * 30)) * x) * np.exp(-x * 12) * 0.8 + filt(noise(0.4), 'bandpass', [800, 3000]) * np.exp(-x * 35) * 0.3
def pour(d=1.2):
    x = tt(d); s = filt(noise(d), 'bandpass', [500, 1800]) * 0.2
    for k in range(18): j = int(rng.uniform(0, d - 0.06) * SR); b = np.sin(2 * np.pi * rng.uniform(400, 900) * tt(0.05)) * np.exp(-tt(0.05) * 60) * 0.25; s[j:j + len(b)] += b
    return s * np.sin(np.pi * x / d)
def hiss(d=0.6): x = tt(d); return filt(noise(d), 'highpass', 3000) * np.exp(-x * 4) * 0.35
def slam(): x = tt(0.9); return np.sin(2 * np.pi * (40 + 90 * np.exp(-x * 25)) * x) * np.exp(-x * 5) * 1.2 + filt(noise(0.9), 'lowpass', 900) * np.exp(-x * 14) * 0.6
def ticks(d=0.6):
    s = np.zeros(int(d * SR))
    for k in np.arange(0, d - 0.02, 0.045): j = int(k * SR); c = filt(noise(0.012), 'highpass', 3500) * 0.35; s[j:j + len(c)] += c
    return s
def powerup(d=1.4): x = tt(d); f = 80 + 400 * (x / d) ** 2; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.05) * 0.25 + filt(noise(d), 'bandpass', [1000, 4000]) * (x / d) * 0.15
def chime(): return bell(note(81), 1.5, 0.35)

for i in range(2, 10): at(sfx, A(i) - 0.35, whoosh(0.9), 0.8)
at(sfx, A(2) + ev['s2_gauge'], ticks(0.5))
for i, key in [(3, 's3_cut'), (4, 's4_cut'), (5, 's5_cut')]:
    at(sfx, A(i) + ev[key] - 0.1, clunk()); at(sfx, A(i) + ev[key], pour(1.3)); at(sfx, A(i) + ev[key] + 0.2, ticks(0.4))
at(sfx, A(6) + ev['s6_press'] - 0.5, hiss(0.5)); at(sfx, A(6) + ev['s6_press'], slam()); at(sfx, A(6) + ev['s6_press'] + 0.2, ticks(0.5))
at(sfx, A(7) + ev['s7_out'], chime())
at(sfx, A(8) + ev['s8_pipe'] - 0.3, powerup()); at(sfx, A(8) + ev['s8_fill'], pour(1.6)); at(sfx, A(8) + ev['s8_cost'], ticks(0.6))
at(sfx, A(9) + ev['s9_end'], chime(), 0.7)

# ---------- narration + ducking + master ----------
for s in scenes:
    a, sr = sf.read(os.path.join(PUB, f"vo_{s['id']:02d}.wav")); a = resample_poly(a, SR, sr)
    at(voice, s['start'] + s['lead'], a / (np.abs(a).max() + 1e-9) * 0.9)
presence = filt((np.abs(voice) > 0.02).astype(float), 'lowpass', 3, 1)
duck = 1 - 0.5 * np.clip(presence * 4, 0, 1)
mix = voice + music * duck * 0.8 + sfx * 0.7
mix = mix[:int(total * SR)]; mix = np.tanh(mix * 0.9) / np.tanh(0.9) * 0.95
raw = os.path.join(HERE, 'mix_raw.wav'); sf.write(raw, np.stack([mix, mix], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', os.path.join(PUB, 'mix.wav')], check=True)
os.remove(raw)
print(f'timeline: {len(scenes)} scenes, {total:.2f}s ({round(total*FPS)} frames)')
print('events', {k: round(v, 2) for k, v in events.items()})
