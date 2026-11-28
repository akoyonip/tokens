"""Builds the scene timeline (src/jun/timeline.json) and the full audio mix
(public/jun/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/sale'), os.path.join(ROOT, 'src/sale')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))


# ---------- timeline ----------
LEAD = [0.55, 0.3, 0.3, 0.5, 0.3, 0.3, 0.6, 0.6, 0.3, 0.3, 0.4]
TAIL = [0.35, 0.35, 0.5, 0.45, 0.4, 0.5, 0.45, 0.5, 0.45, 0.5, 2.4]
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
def word(i, k, w): return next(x['start'] for x in S(i)['sentences'][k]['words'] if w in x['text'].lower())
events = {
 's1_stamp': 0.45, 's2_flip': 0.15, 's2_push': st(2, 1), 's3_seesaw': st(3, 0) + 0.7, 's3_gray': word(3, 1, 'instead'),
 's4_card': st(4, 0) + 0.15, 's4_tag': st(4, 0) + 0.9, 's5_timer': st(5, 0) + 0.25, 's5_eyes': st(5, 2),
 's6_add': word(6, 0, 'more') - 0.1, 's6_fill': word(6, 0, 'more') + 0.25, 's6_fee': word(6, 0, 'shipping'), 's6_sticker': st(6, 1) + 0.3,
 's7_cups': [0.1, 0.25, 0.4], 's7_decoy': word(7, 0, 'middle'), 's7_spot': word(7, 1, 'biggest'),
 's8_print': 0.1, 's8_saved': word(8, 0, 'saved'), 's9_stamp': word(9, 0, 'spent'), 's9_circle': word(9, 0, 'list') + 0.2, 's9_deflate': st(9, 1),
 's10_rules': [st(10, 0), st(10, 1), st(10, 2)], 's11_peel': 0.2, 's11_bin': 1.1, 's11_text': st(11, 0) + 0.2, 's11_exit': S(11)['voEnd'] + 0.1,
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


# ---------- music: soft explainer pulse ----------
A = lambda i: S(i)['start']; E = lambda i: S(i)['start'] + S(i)['duration']; ev = events
BPM = 100; beat = 60 / BPM
def pluck(m, d=0.35, v=0.3):
    x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 9) * env(d, 0.003) * v
def bed(t0, t1, chords, g=1.0, pulse=True, drums=True):
    b = 0
    while t0 + b * beat < t1 - 0.05:
        tb = t0 + b * beat; ch = chords[(b // 8) % len(chords)]
        if b % 8 == 0: at(music, tb, pad(ch, min(8 * beat, t1 - tb) + 0.4, 0.5 * g, 1400))
        if pulse:
            at(music, tb, pluck(ch[0] - 12, 0.4, 0.45 * g)); at(music, tb + beat / 2, pluck(ch[(b % 3) + 0] , 0.3, 0.16 * g))
        if drums:
            if b % 4 in (0, 2): at(music, tb, kick(), 0.45 * g)
            if b % 4 in (1, 3): at(music, tb, snare(), 0.18 * g)
            at(music, tb + beat / 2, hat(), 0.35 * g)
        b += 1
MIN = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
bed(A(1) + ev['s1_stamp'], E(1), MIN[:1], 0.7, drums=False)
bed(A(2), E(8), MIN, 1.0)
bed(A(9), E(9), [[45, 52, 57]], 0.8, pulse=True, drums=False)
bed(A(10), E(10), MIN, 1.0)
x = tt(S(11)['duration']); at(music, A(11), pad([60, 64, 67, 72], S(11)['duration'], 0.6, 2600) * np.minimum(1, (S(11)['duration'] - x) / 1.5))
for k, m in enumerate([72, 76, 79, 84]): at(music, A(11) + ev['s11_text'] + k * 0.18, piano(m, 2.0, 0.22))

# ---------- sound effects ----------
def mx2(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def stamp(): x = tt(0.5); return np.sin(2 * np.pi * (55 + 120 * np.exp(-x * 40)) * x) * np.exp(-x * 11) * 1.1 + filt(noise(0.5), 'lowpass', 1500) * np.exp(-x * 25) * 0.5
def whoosh(d=0.5): x = tt(d); return filt(noise(d), 'bandpass', [400, 3000]) * np.sin(np.pi * x / d) ** 2 * 0.6
def flip(): return filt(noise(0.12), 'bandpass', [1500, 6000]) * np.exp(-tt(0.12) * 30) * 0.7
def clunk(): x = tt(0.4); return np.sin(2 * np.pi * (80 + 160 * np.exp(-x * 30)) * x) * np.exp(-x * 12) * 0.9
def chime(): return mx2(bell(note(88), 1.2, 0.4), np.concatenate([np.zeros(int(0.18 * SR)), bell(note(84), 1.2, 0.4)]))
def step(): x = tt(0.08); return filt(noise(0.08), 'lowpass', 900) * np.exp(-x * 60) * 0.5
def tick(): return filt(noise(0.02), 'highpass', 3000) * np.exp(-tt(0.02) * 200) * 0.5
def pop(f=900): x = tt(0.12); return np.sin(2 * np.pi * f * (1 + x * 4) * x) * np.exp(-x * 35) * 0.6
def buzzer(): x = tt(0.35); return filt(np.sign(np.sin(2 * np.pi * 110 * x)), 'lowpass', 900) * env(0.35, 0.01) * np.minimum(1, (0.35 - x) * 20) * 0.25
def fill(d=0.5): x = tt(d); f = 400 + 900 * x / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 * env(d, 0.02)
def spot(): x = tt(0.6); return np.sin(2 * np.pi * 70 * x) * np.exp(-x * 9) * 0.8 + filt(noise(0.6), 'highpass', 4000) * np.exp(-x * 6) * 0.15
def printer(d):
    x = tt(d); return filt(noise(d), 'bandpass', [1200, 3500]) * (0.6 + 0.4 * (np.sin(2 * np.pi * 28 * x) > 0)) * 0.18 * env(d, 0.05)
def ding(): return mx2(bell(note(91), 1.2, 0.5), bell(note(96), 1.0, 0.3))
def hiss(d=1.0): x = tt(d); return filt(noise(d), 'bandpass', [2000, 7000]) * np.exp(-x * 2) * 0.35 + np.sin(2 * np.pi * np.cumsum(300 * np.exp(-x * 2)) / SR) * np.exp(-x * 2.5) * 0.15
def crumple(): s = np.zeros(int(0.6 * SR)); [s.__setitem__(slice(int(o * SR), int(o * SR) + int(.05 * SR)), s[int(o * SR):int(o * SR) + int(.05 * SR)] + filt(noise(0.05), 'highpass', 1500) * 0.5) for o in np.linspace(0, 0.5, 14)]; return s

at(sfx, A(1) + ev['s1_stamp'], stamp()); at(sfx, A(1) + ev['s1_stamp'] + 0.05, hiss(0.5), 0.6)
at(sfx, A(2) + ev['s2_flip'], flip()); at(sfx, A(2) + ev['s2_flip'], whoosh(0.4)); at(sfx, A(2) + ev['s2_push'], whoosh(0.7), 0.6)
at(sfx, A(3) + ev['s3_seesaw'], clunk())
at(sfx, A(4), chime(), 0.7); [at(sfx, A(4) + 0.3 + k * 0.32, step()) for k in range(8)]
at(sfx, A(5) + ev['s5_timer'], pop(700)); tp, gap = ev['s5_timer'] + 0.3, 0.5
while tp < S(5)['duration'] - 0.2: at(sfx, A(5) + tp, tick()); tp += gap; gap = max(0.17, gap * 0.93)
at(sfx, A(6) + ev['s6_add'], pop(800)); at(sfx, A(6) + ev['s6_fill'], fill(0.5)); at(sfx, A(6) + ev['s6_fee'], pop(1200)); at(sfx, A(6) + ev['s6_sticker'], buzzer())
[at(sfx, A(7) + c, pop(600 + 200 * k)) for k, c in enumerate(ev['s7_cups'])]; at(sfx, A(7) + ev['s7_decoy'], flip()); at(sfx, A(7) + ev['s7_spot'], spot())
at(sfx, A(8) + ev['s8_print'], printer(ev['s8_saved'] - ev['s8_print'] + 0.2)); at(sfx, A(8) + ev['s8_saved'] + 0.1, ding())
at(sfx, A(9) + ev['s9_stamp'], stamp()); at(sfx, A(9) + ev['s9_circle'], whoosh(0.4), 0.5); at(sfx, A(9) + ev['s9_deflate'], hiss(1.2))
[at(sfx, A(10) + r, stamp(), 0.7) for r in ev['s10_rules']]
at(sfx, A(11) + ev['s11_peel'], flip()); at(sfx, A(11) + ev['s11_bin'], crumple())

# ---------- narration + ducking + master ----------
for s in scenes:
    a, sr = sf.read(os.path.join(PUB, f"vo_{s['id']:02d}.wav")); a = resample_poly(a, SR, sr)
    at(voice, s['start'] + s['lead'], a / (np.abs(a).max() + 1e-9) * 0.9)
presence = filt((np.abs(voice) > 0.02).astype(float), 'lowpass', 3, 1)
duck = 1 - 0.55 * np.clip(presence * 4, 0, 1)
mix = voice + music * duck * 0.75 + sfx * 0.75
mix = mix[:int(total * SR)]; mix = np.tanh(mix * 0.9) / np.tanh(0.9) * 0.95
raw = os.path.join(HERE, 'mix_raw.wav'); sf.write(raw, np.stack([mix, mix], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', os.path.join(PUB, 'mix.wav')], check=True)
os.remove(raw)
print(f'timeline: {len(scenes)} scenes, {total:.2f}s ({round(total*FPS)} frames)')
print('events', {k: (round(v, 2) if isinstance(v, float) else [round(x, 2) for x in v]) for k, v in events.items()})
