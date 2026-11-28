"""Builds the scene timeline (src/jun/timeline.json) and the full audio mix
(public/jun/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/sangla'), os.path.join(ROOT, 'src/sangla')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))



# ---------- timeline ----------
LEAD = [0.6, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4]
TAIL = [0.45, 0.5, 0.5, 0.5, 0.45, 0.5, 3.0]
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
 's1_cash': 0.5, 's1_who': st(1, 1), 's1_pin': st(1, 2),
 's2_lender': st(2, 2), 's2_cash': st(2, 3) + 0.3, 's2_hand': st(2, 4) + 0.5, 's2_label': st(2, 5),
 's3_pays': [st(3, 0), st(3, 1), st(3, 2)], 's3_env': st(3, 2) + 0.4, 's3_balance': st(3, 4), 's3_loop': st(3, 5),
 's4_items': [st(4, 1), st(4, 2) + 0.1, st(4, 2) + 1.4, st(4, 3)], 's4_note': st(4, 4), 's4_huwag': st(4, 5),
 's5_lock': 0.4, 's5_q': st(5, 2),
 's6_steps': [st(6, 1), st(6, 3), st(6, 7)], 's6_refi': st(6, 9),
 's7_cash': 0.6, 's7_card': st(7, 2) - 0.2,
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


# ---------- music: bouncy storytelling bed ----------
A = lambda i: S(i)['start']; E = lambda i: S(i)['start'] + S(i)['duration']; ev = events
BPM = 108; beat = 60 / BPM
def pluck(m, d=0.3, v=0.3):
    x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x) + 0.15 * np.sin(6 * np.pi * f * x)) * np.exp(-x * 10) * env(d, 0.002) * v
MAJ = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
MIN = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]
def bed(t0, t1, chords, g=1.0, drums=True, strum=True):
    b = 0
    while t0 + b * beat / 2 < t1 - 0.05:
        tb = t0 + b * beat / 2; ch = chords[(b // 8) % len(chords)]
        if strum and b % 2 == 0: [at(music, tb + k * 0.012, pluck(m + 12, 0.35, 0.12 * g)) for k, m in enumerate(ch)]
        if strum and b % 2 == 1 and b % 4 == 3: [at(music, tb + k * 0.012, pluck(m + 12, 0.25, 0.07 * g)) for k, m in enumerate(ch)]
        if b % 4 == 0: at(music, tb, pluck(ch[0] - 12, 0.5, 0.35 * g))
        if drums:
            if b % 4 == 0: at(music, tb, kick(), 0.4 * g)
            if b % 4 == 2: at(music, tb, snare(), 0.18 * g)
            at(music, tb, hat(), 0.25 * g)
        b += 1

bed(A(1), E(2), MIN, 0.75, drums=False)
bed(A(3), E(3), MIN, 0.9)
at(music, A(4), pad([45, 52, 57], S(4)['duration'] + S(5)['duration'], 0.7, 600))
bed(A(6), E(6), MAJ, 1.0)
x7 = tt(S(7)['duration']); at(music, A(7), pad([60, 64, 67, 72], S(7)['duration'], 0.5, 2500) * np.minimum(1, (S(7)['duration'] - x7) / 2))
bed(A(7), E(7) - 2.0, MAJ, 0.6, drums=False)
# ---------- sound effects ----------
def mx2(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def stamp(): x = tt(0.5); return np.sin(2 * np.pi * (55 + 120 * np.exp(-x * 40)) * x) * np.exp(-x * 11) * 1.1 + filt(noise(0.5), 'lowpass', 1500) * np.exp(-x * 25) * 0.5
def scratch(): x = tt(0.45); return filt(noise(0.45), 'bandpass', [300, 3000]) * np.abs(np.sin(2 * np.pi * 7 * x)) * np.exp(-x * 4) * 0.8
def pop(f=900): x = tt(0.12); return np.sin(2 * np.pi * f * (1 + x * 4) * x) * np.exp(-x * 35) * 0.6
def kaching(): return mx2(bell(note(88), 0.8, 0.4), np.concatenate([np.zeros(int(0.08 * SR)), bell(note(93), 0.9, 0.35)]))
def thud(): x = tt(0.8); return np.sin(2 * np.pi * (38 + 80 * np.exp(-x * 20)) * x) * np.exp(-x * 5) * 1.2 + filt(noise(0.8), 'lowpass', 600) * np.exp(-x * 12) * 0.5
def click(): x = tt(0.08); return np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 80) * 0.5
def rain(d):
    s = filt(noise(d), 'bandpass', [1500, 7000]) * 0.08
    for k in range(int(d * 25)): j = int(rng.uniform(0, d - 0.02) * SR); dr = filt(noise(0.01), 'highpass', 3000) * 0.15; s[j:j + len(dr)] += dr[:len(s) - j]
    return s * env(d, 0.6)
def scribble(): x = tt(0.7); return filt(noise(0.7), 'bandpass', [2000, 6000]) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * x)) * 0.2
def ding(): return bell(note(91), 1.0, 0.45)
def ping(): return bell(note(96), 0.4, 0.3)
def buzzer(): x = tt(0.4); return filt(np.sign(np.sin(2 * np.pi * 110 * x)), 'lowpass', 900) * env(0.4, 0.01) * np.minimum(1, (0.4 - x) * 20) * 0.25
def whoosh(d=0.6): x = tt(d); return filt(noise(d), 'bandpass', [400, 3000]) * np.sin(np.pi * x / d) ** 2 * 0.5
def drain(d=1.4): x = tt(d); return np.sin(2 * np.pi * np.cumsum(500 * np.exp(-x * 1.5)) / SR) * 0.12 * env(d, 0.05)
def coin(): return bell(rng.uniform(2600, 3600), 0.3, 0.3)


def beep(): x = tt(0.09); return np.sin(2 * np.pi * 1400 * x) * env(0.09, 0.005) * 0.35
def dispense(d=1.0): x = tt(d); return filt(noise(d), 'bandpass', [600, 3000]) * (0.5 + 0.5 * (np.sin(2 * np.pi * 18 * x) > 0)) * 0.22 * env(d, 0.05)
def paper(): return filt(noise(0.25), 'bandpass', [1500, 6000]) * np.exp(-tt(0.25) * 12) * 0.5
def lockclick(): return mx2(click(), np.concatenate([np.zeros(int(0.06 * SR)), click()]))
at(sfx, A(1), rain(S(1)['duration']), 0.6); [at(sfx, A(1) + 0.1 + k * 0.12, beep()) for k in range(4)]; at(sfx, A(1) + ev['s1_cash'] + 0.4, dispense()); at(sfx, A(1) + ev['s1_who'], scratch(), 0.6)
at(sfx, A(2) + ev['s2_cash'], kaching()); at(sfx, A(2) + ev['s2_hand'], whoosh(0.5)); at(sfx, A(2) + ev['s2_label'], stamp(), 0.8)
for p in ev['s3_pays']: [at(sfx, A(3) + p + k * 0.1, beep(), 0.7) for k in range(3)]; at(sfx, A(3) + p + 0.4, dispense(0.8))
at(sfx, A(3) + ev['s3_env'], paper()); at(sfx, A(3) + ev['s3_balance'], buzzer())
[at(sfx, A(4) + it, stamp(), 0.6) for it in ev['s4_items']]; at(sfx, A(4) + ev['s4_huwag'], thud())
at(sfx, A(5) + ev['s5_lock'], lockclick())
[at(sfx, A(6) + s, stamp(), 0.7) for s in ev['s6_steps']]; at(sfx, A(6) + ev['s6_refi'], ding(), 0.6)
[at(sfx, A(7) + ev['s7_cash'] + k * 0.12, beep(), 0.6) for k in range(3)]; at(sfx, A(7) + ev['s7_cash'] + 0.5, dispense()); at(sfx, A(7) + ev['s7_card'], pop(800))
# ---------- narration + ducking + master ----------
for s in scenes:
    a, sr = sf.read(os.path.join(PUB, f"vo_{s['id']:02d}.wav")); a = resample_poly(a, SR, sr)
    at(voice, s['start'] + s['lead'], a / (np.abs(a).max() + 1e-9) * 0.9)
presence = filt((np.abs(voice) > 0.02).astype(float), 'lowpass', 3, 1)
duck = 1 - 0.5 * np.clip(presence * 4, 0, 1)
mix = voice + music * duck * 0.75 + sfx * 0.7
mix = mix[:int(total * SR)]; mix = np.tanh(mix * 0.9) / np.tanh(0.9) * 0.95
raw = os.path.join(HERE, 'mix_raw.wav'); sf.write(raw, np.stack([mix, mix], 1).astype(np.float32), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', os.path.join(PUB, 'mix.wav')], check=True)
os.remove(raw)
print(f'timeline: {len(scenes)} scenes, {total:.2f}s ({round(total*FPS)} frames)')
