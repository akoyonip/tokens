"""Builds the scene timeline (src/rosas/timeline.json) and the full audio mix
(public/rosas/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/rosas'), os.path.join(ROOT, 'src/rosas')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))



# ---------- timeline ----------
LEAD = [0.6, 0.5, 0.5, 0.5, 0.6, 0.5]
TAIL = [0.6, 0.6, 0.7, 0.8, 2.8, 3.6]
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
wd = lambda i, k, j: S(i)['sentences'][k]['words'][j]['start']
events = {
 's1_drop': 0.05, 's1_tag': st(1, 1), 's1_flips': [st(1, 2) - 0.2 + k * 0.22 for k in range(3)], 's1_take': st(1, 2) + 0.3,
 's2_sign': 0.3, 's2_wrap': st(2, 1), 's2_shh': st(2, 2), 's2_thought': st(2, 3),
 's3_card': st(3, 0) + 0.3, 's3_c1': st(3, 1), 's3_c2': wd(3, 2, 2), 's3_c3': wd(3, 2, 3), 's3_c4': wd(3, 2, 5), 's3_ribbon': st(3, 3), 's3_whisper': st(3, 4),
 's4_wallet': wd(4, 0, 6), 's4_run': st(4, 1), 's4_sign': st(4, 2), 's4_house': st(4, 3), 's4_count': wd(4, 3, 8),
 's5_alive': st(5, 1), 's5_fog': st(5, 2), 's5_intro': st(5, 3), 's5_bow': st(5, 4), 's5_smile': st(5, 5), 's5_q': st(5, 6), 's5_meron': st(5, 7), 's5_ikaw': st(5, 8),
 's6_then': st(6, 1), 's6_oo': st(6, 2), 's6_counter': st(6, 3), 's6_libre': st(6, 4), 's6_card': st(6, 5) - 0.1,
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


# ---------- music: music-box waltz ----------
A = lambda i: S(i)['start']; E = lambda i: S(i)['start'] + S(i)['duration']; ev = events
def mbox(m, d=1.2, v=0.25): x = tt(d); f = note(m); return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * f * 3.01 * x) + 0.12 * np.sin(2 * np.pi * f * 5.4 * x)) * np.exp(-x * 3.2) * env(d, 0.002) * v
THEME = [76, 79, 84, 83, 79, 76, 74, 77, 81, 79, 77, 74, 72, 76, 79, 77, 76, 74, 72, 74, 76, 72, None, None]
CH = [[48, 55, 64], [53, 57, 65], [55, 59, 62], [48, 55, 64]]
BEAT = 60 / 84
def waltz(t0, t1, g=1.0, melody=True):
    b = 0
    while t0 + b * BEAT < t1 - 0.1:
        tb = t0 + b * BEAT; ch = CH[(b // 6) % 4]
        if b % 3 == 0: at(music, tb, mbox(ch[0], 1.6, 0.16 * g))
        else: [at(music, tb + k * 0.015, mbox(m, 0.8, 0.06 * g)) for k, m in enumerate(ch[1:])]
        if melody:
            m = THEME[b % len(THEME)]
            if m: at(music, tb, mbox(m + 12, 1.4, 0.2 * g))
        b += 1
waltz(A(1), E(2), 0.9)
waltz(A(3), E(3), 0.7)
at(music, A(4), pad([45, 52, 57], S(4)['duration'] - 2.4, 0.45, 700))
for k, m in enumerate([69, 68, 64]): at(music, A(4) + 0.5 + k * 2.2, piano(m, 2.5, 0.18))
waltz(A(5) + 0.2, A(5) + ev['s5_ikaw'] - 0.3, 0.55, melody=True)
at(music, A(5) + ev['s5_ikaw'], piano(72, 4.0, 0.5)); at(music, A(5) + ev['s5_ikaw'] + 0.02, piano(79, 4.0, 0.3)); at(music, A(5) + ev['s5_ikaw'] + 0.04, piano(64, 4.0, 0.3))
x6 = tt(S(6)['duration']); at(music, A(6), pad([48, 55, 64, 72], S(6)['duration'], 0.5, 2400) * np.minimum(1, (S(6)['duration'] - x6) / 2))
waltz(A(6), E(6) - 1.6, 1.0)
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


def rosedrop(): return mx2(thud() * 0.35, paper() * 0.8)
def spray(): x = tt(0.35); return filt(noise(0.35), 'highpass', 4000) * np.exp(-x * 9) * 0.35
def step(): x = tt(0.09); return filt(noise(0.09), 'lowpass', 900) * np.exp(-x * 45) * 0.6
def paper(): return filt(noise(0.3), 'bandpass', [1500, 6000]) * np.exp(-tt(0.3) * 10) * 0.4
def creak(): x = tt(0.6); return filt(np.sign(np.sin(2 * np.pi * np.cumsum(120 + 60 * np.sin(2 * np.pi * 3 * x)) / SR)), 'bandpass', [300, 1500]) * env(0.6, 0.05) * 0.12
def shopbell(): return mx2(bell(note(88), 0.9, 0.3), np.concatenate([np.zeros(int(0.11 * SR)), bell(note(91), 0.9, 0.25)]))
at(sfx, A(1) + ev['s1_drop'], rosedrop(), 0.8); at(sfx, A(1) + ev['s1_tag'], pop(700), 0.6)
[at(sfx, A(1) + f, paper(), 0.7) for f in ev['s1_flips']]
at(sfx, A(2) + ev['s2_sign'], shopbell(), 0.7); at(sfx, A(2) + ev['s2_wrap'], paper(), 0.8); at(sfx, A(2) + ev['s2_wrap'] + 0.3, paper(), 0.6); at(sfx, A(2) + ev['s2_thought'], whoosh(0.7), 0.35)
at(sfx, A(3) + ev['s3_card'], paper(), 0.6)
for k in ('s3_c1', 's3_c2', 's3_c3', 's3_c4'): at(sfx, A(3) + ev[k], pop(1000 if k != 's3_c1' else 500), 0.6)
at(sfx, A(3) + ev['s3_c3'] + 0.05, spray(), 0.8); at(sfx, A(3) + ev['s3_ribbon'], ping(), 0.4)
at(sfx, A(4) + ev['s4_wallet'], thud(), 0.35)
[at(sfx, A(4) + ev['s4_run'] + k * 0.18, step(), 0.7) for k in range(int((ev['s4_house'] - ev['s4_run']) / 0.18))]
at(sfx, A(4) + ev['s4_sign'], buzzer(), 0.5); at(sfx, A(4) + ev['s4_house'] + 0.2, creak(), 0.9)
at(sfx, A(5) + ev['s5_alive'], ping(), 0.5); at(sfx, A(5) + ev['s5_bow'], pop(600), 0.4)
at(sfx, A(6) + 0.3, whoosh(0.6), 0.35); at(sfx, A(6) + ev['s6_oo'], ding(), 0.4); at(sfx, A(6) + ev['s6_counter'], shopbell(), 0.6); at(sfx, A(6) + ev['s6_libre'], pop(900), 0.6); at(sfx, A(6) + ev['s6_card'], pop(800))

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
