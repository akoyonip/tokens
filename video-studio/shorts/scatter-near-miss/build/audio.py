"""Builds the scene timeline (src/jun/timeline.json) and the full audio mix
(public/jun/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/scatter'), os.path.join(ROOT, 'src/scatter')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))


# ---------- timeline ----------
LEAD = [0.9, 0.4, 0.6, 0.3, 0.35, 0.3, 0.3, 0.3]
TAIL = [0.5, 0.35, 0.5, 0.45, 0.4, 0.5, 0.45, 2.8]
scenes, t = [], 0.0
for i, n in enumerate(narr):
    dur = LEAD[i] + n['duration'] + TAIL[i]
    f0, nf = round(t * FPS), round(dur * FPS)
    sents = [{'text': s['text'], 'start': LEAD[i] + s['start'], 'end': LEAD[i] + s['end'],
              'words': [{**w, 'start': LEAD[i] + w['start'], 'end': LEAD[i] + w['end']} for w in s['words']]} for s in n['sentences']]
    scenes.append({'id': i + 1, 'from': f0, 'frames': nf, 'start': f0 / FPS, 'duration': nf / FPS, 'lead': LEAD[i],
                   'voEnd': LEAD[i] + n['duration'], 'sentences': sents})
    t = (f0 + nf) / FPS
S = lambda i: scenes[i - 1]
st = lambda i, k: S(i)['sentences'][k]['start']
def word(i, k, w):  # start of the first word containing w in sentence k of scene i
    return next(x['start'] for x in S(i)['sentences'][k]['words'] if w in x['text'].lower())
press = word(4, 1, 'pagpindot')
events = {
 's1_stops': [0.55, st(1, 0) + 0.75, st(1, 2) - 0.12], 's1_slow': st(1, 1),
 's2_taps': [st(2, 1) + k * 0.55 for k in range(4)],
 's3_stop': st(3, 2) + 1.2,
 's4_press': press, 's4_card': press + 0.08, 's4_stamp': press + 0.75, 's4_stop': st(4, 2) + 0.9,
 's5_glow': st(5, 1),
 's6_marks': [st(6, 0), st(6, 1), st(6, 2)], 's6_spent': st(6, 3),
 's7_reset': st(7, 1), 's7_badge': st(7, 2),
 's8_power': st(8, 2) - 0.1, 's8_room': st(8, 3) - 0.5, 's8_card': st(8, 3),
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


# ---------- music ----------
A = lambda i: S(i)['start']; E = lambda i: S(i)['start'] + S(i)['duration']; ev = events
def arp(t0, t1, root=60, rate=8.0, g=0.3, lp=5000, accel=0.0):
    pat = [0, 4, 7, 12, 7, 4, 0, 7]; tp, k = 0.0, 0; seg_len = t1 - t0
    while tp < seg_len:
        at(music, t0 + tp, bell(note(root + pat[k % 8] + (12 if (k // 16) % 2 else 0)), 0.25, g))
        k += 1; tp += 1 / (rate * (1 + accel * tp / max(seg_len, 1e-3)))
def casino_bass(t0, t1, root=36, g=0.4):
    x = tt(t1 - t0); s = np.sin(2 * np.pi * note(root) * x) * (0.6 + 0.4 * (np.sin(2 * np.pi * 4 * x) > 0)); at(music, t0, filt(s, 'lowpass', 300) * g)
arp(A(1), A(1) + ev['s1_stops'][2], 64, 7, 0.22); casino_bass(A(1), A(1) + ev['s1_stops'][2], 40, 0.35)
arp(A(2), E(2), 60, 6, 0.12, 2500); casino_bass(A(2), E(2), 36, 0.25)
at(music, A(3), pad([45, 52, 57], S(3)['duration'], 0.6, 700))
x = tt(S(4)['duration']); at(music, A(4), np.sin(2 * np.pi * 55 * x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 2 * x))) * 0.4)
at(music, A(5), pad([60, 64, 67, 71], S(5)['duration'], 0.55, 3000))
arp(A(6), E(6), 62, 6, 0.2, 5000, accel=2.5); casino_bass(A(6), E(6), 38, 0.35)
at(music, A(7), pad([57, 64, 69], S(7)['duration'], 0.5, 2000))
at(music, A(8), pad([38, 45, 50], ev['s8_power'] + 0.3, 0.6, 500))
prog_ = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; d8 = E(8) - (A(8) + ev['s8_room']); step = d8 / 4
for ci, ch in enumerate(prog_):
    for ni, m in enumerate(ch + [ch[0] + 12]): at(music, A(8) + ev['s8_room'] + ci * step + ni * step / 4, piano(m, 2.5, 0.26))
    at(music, A(8) + ev['s8_room'] + ci * step, piano(ch[0] - 12, 3.0, 0.33))

# ---------- sound effects ----------
def reel_spin(d, rate=22):
    x = tt(d); return filt(noise(d), 'bandpass', [600, 3000]) * (0.5 + 0.5 * (np.sin(2 * np.pi * rate * x) > 0.6)) * 0.22
def clunk(): x = tt(0.3); return np.sin(2 * np.pi * (90 + 200 * np.exp(-x * 50)) * x) * np.exp(-x * 20) * 0.9 + filt(noise(0.3), 'lowpass', 2500) * np.exp(-x * 40) * 0.4
def rise(): s = np.zeros(int(0.8 * SR)); [s.__setitem__(slice(int(k * .07 * SR), None), s[int(k * .07 * SR):] + bell(note(m), 0.8 - k * .07, .4)[:len(s) - int(k * .07 * SR)]) for k, m in enumerate([76, 79, 83, 88])]; return s
def slow_ticks(d, r0=14, r1=2):
    s = np.zeros(int(d * SR)); tp = 0.0
    while tp < d - 0.03:
        c = filt(noise(0.02), 'highpass', 2500) * np.exp(-tt(0.02) * 180) * 0.5; j = int(tp * SR); s[j:j + len(c)] += c[:len(s) - j]
        tp += 1 / (r0 + (r1 - r0) * tp / d)
    return s
def wahwah():
    out = []
    for k, (m, d) in enumerate([(55, .35), (54, .35), (53, .35), (52, .9)]):
        x = tt(d); f = note(m) * (1 + (0.015 * np.sin(2 * np.pi * 6 * x) if k == 3 else 0)); ph = np.cumsum(f) / SR
        s = sum(np.sin(2 * np.pi * ph * h) / h for h in range(1, 6)); out.append(filt(s, 'lowpass', 1200) * env(d, 0.02) * np.minimum(1, (d - x) * 8) * 0.35)
    return np.concatenate(out)
def tap(): return filt(noise(0.03), 'bandpass', [1500, 5000]) * np.exp(-tt(0.03) * 150) * 0.5
def click(): x = tt(0.08); return np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 80) * 0.6
def whoosh(d=0.6): x = tt(d); return filt(noise(d), 'bandpass', [400, 3000]) * np.sin(np.pi * x / d) ** 2 * 0.6
def stamp(): x = tt(0.5); return np.sin(2 * np.pi * (60 + 120 * np.exp(-x * 40)) * x) * np.exp(-x * 12) * 1.1 + filt(noise(0.5), 'lowpass', 1500) * np.exp(-x * 25) * 0.5
def sparkle(): s = np.zeros(int(1.2 * SR)); [s.__setitem__(slice(int(o * SR), int(o * SR) + int(.4 * SR)), s[int(o * SR):int(o * SR) + int(.4 * SR)] + bell(rng.uniform(2000, 4000), 0.4, 0.2)) for o in np.linspace(0, 0.7, 9)]; return s
def coin(): return bell(rng.uniform(2600, 3600), 0.3, 0.35)
def power_down(d=1.4):
    x = tt(d); f = 220 * np.exp(-x * 2.2); ph = np.cumsum(f) / SR
    return filt(sum(np.sin(2 * np.pi * ph * h) / h for h in range(1, 6)), 'lowpass', 1500) * np.exp(-x * 1.5) * 0.5
def heartbeat(): x = tt(0.25); return np.sin(2 * np.pi * 50 * x) * np.exp(-x * 18) * 0.9

s1 = ev['s1_stops']
at(sfx, A(1), reel_spin(s1[1] + 0.05)); at(sfx, A(1) + s1[1], reel_spin(s1[2] - s1[1], 12) * np.linspace(1, 0.4, int((s1[2] - s1[1]) * SR)))
for k in (0, 1): at(sfx, A(1) + s1[k], clunk()); at(sfx, A(1) + s1[k] + 0.05, rise(), 0.7 + 0.3 * k)
at(sfx, A(1) + ev['s1_slow'], slow_ticks(s1[2] - ev['s1_slow'])); at(sfx, A(1) + s1[2], clunk()); at(sfx, A(1) + s1[2] + 0.15, wahwah())
for tp in ev['s2_taps']: at(sfx, A(2) + tp, tap()); at(sfx, A(2) + tp + 0.02, reel_spin(0.45), 0.5)
at(sfx, A(3), whoosh(0.9)); at(sfx, A(3) + 0.4, slow_ticks(ev['s3_stop'] - 0.4, 6, 0.8)); at(sfx, A(3) + ev['s3_stop'], clunk())
hb = A(3) + 1.0
while hb < A(3) + ev['s3_stop']: at(sfx, hb, heartbeat(), 0.6); hb += 0.9
at(sfx, A(4) + ev['s4_press'], click()); at(sfx, A(4) + ev['s4_press'], reel_spin(ev['s4_stop'] - ev['s4_press']))
at(sfx, A(4) + ev['s4_card'], whoosh(0.5)); at(sfx, A(4) + ev['s4_stamp'], stamp()); at(sfx, A(4) + ev['s4_stop'], clunk())
at(sfx, A(5) + ev['s5_glow'] - 0.1, sparkle()); at(sfx, A(5) + ev['s5_glow'], whoosh(1.0), 0.5)
d6 = S(6)['duration']; tp, gap = 0.2, 0.9
while tp < d6 - 0.2:
    at(sfx, A(6) + tp, click(), 0.6); at(sfx, A(6) + tp, reel_spin(min(gap, 0.5)), 0.6); at(sfx, A(6) + tp + 0.1, coin(), 0.6); tp += gap; gap = max(0.12, gap * 0.82)
at(sfx, A(7) + ev['s7_reset'], whoosh(0.7)); at(sfx, A(7) + ev['s7_badge'], bell(note(84), 1.2, 0.5))
at(sfx, A(8) + ev['s8_power'], power_down())

# ---------- narration + ducking + master ----------
for s in scenes:
    a, sr = sf.read(os.path.join(PUB, f"vo_{s['id']:02d}.wav")); a = resample_poly(a, SR, sr)
    at(voice, s['start'] + s['lead'], a / (np.abs(a).max() + 1e-9) * 0.9)
presence = filt((np.abs(voice) > 0.02).astype(float), 'lowpass', 3, 1)
duck = 1 - 0.55 * np.clip(presence * 4, 0, 1)
mix = voice + music * duck * 0.8 + sfx * 0.75
mix = mix[:int(total * SR)]; mix = np.tanh(mix * 0.9) / np.tanh(0.9) * 0.95
raw = os.path.join(HERE, 'mix_raw.wav'); sf.write(raw, np.stack([mix, mix], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', os.path.join(PUB, 'mix.wav')], check=True)
os.remove(raw)
print(f'timeline: {len(scenes)} scenes, {total:.2f}s ({round(total*FPS)} frames)'); [print(f"  scene {s['id']}: {s['start']:.2f}s +{s['duration']:.2f}s") for s in scenes]
print('events', {k: (round(v, 2) if isinstance(v, float) else [round(x, 2) for x in v]) for k, v in events.items()})
