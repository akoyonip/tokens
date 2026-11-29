"""Builds the scene timeline (src/jun/timeline.json) and the full audio mix
(public/jun/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/parrot-tl'), os.path.join(ROOT, 'src/parrot-tl')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))



# ---------- timeline ----------
LEAD = [0.9, 0.5, 0.5, 0.5, 0.5, 0.5]
TAIL = [0.7, 0.6, 0.6, 0.7, 4.2, 3.4]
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
 's1_clock': 0.2, 's1_shout': st(1, 1) - 0.05,
 's2_bell': st(2, 0) + 0.2, 's2_cage': st(2, 1),
 's3_whistle': st(3, 1) + 0.6, 's3_door': st(3, 2), 's3_night': st(3, 3),
 's4_ring': st(4, 0), 's4_folder': st(4, 1), 's4_photo': st(4, 3),
 's5_knock': st(5, 0) + 0.7, 's5_open': st(5, 0) + 1.9, 's5_whistle': S(5)['voEnd'] + 0.2,
 's6_flips': [st(6, 0) + 0.4 + k * 0.35 for k in range(4)], 's6_call': st(6, 1) + 0.8, 's6_card': st(6, 2) - 0.1,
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

WARM = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
SONG = [(76, .5), (79, .5), (81, 1.0), (79, .5), (76, .5), (74, 1.0), (72, .5), (74, .5), (76, 1.5)]
def whistle(gain=0.32, tempo=0.55):
    out = []
    for m, d in SONG:
        x = tt(d * tempo); f = note(m + 12) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * x))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) + filt(noise(d * tempo), 'bandpass', [note(m + 12) * 0.9, note(m + 12) * 1.1]) * 0.15
        out.append(s * env(d * tempo, 0.03) * np.minimum(1, (d * tempo - x) * 12) * gain)
    return np.concatenate(out)
bed(A(1), E(2), WARM, 0.75, drums=False)
bed(A(3), E(3), WARM, 0.6, drums=False)
x4 = tt(S(4)['duration']); at(music, A(4), pad([57, 60, 64], S(4)['duration'], 0.5, 900))
for k, m in enumerate([69, 67, 64, 62, 60]): at(music, A(4) + 0.4 + k * S(4)['duration'] / 5, piano(m, 2.5, 0.22))
at(music, A(5), pad([60, 64, 67], S(5)['duration'], 0.45, 1500))
at(music, A(5) + ev['s5_whistle'] + 0.3, pad([60, 64, 67, 72], 4.0, 0.7, 2600))
x6 = tt(S(6)['duration']); at(music, A(6), pad([60, 64, 67, 72], S(6)['duration'], 0.55, 2600) * np.minimum(1, (S(6)['duration'] - x6) / 2))
bed(A(6), E(6) - 2.2, WARM, 0.75, drums=False)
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


def chime5(): return mx2(*[np.concatenate([np.zeros(int(k * 0.42 * SR)), bell(note(76), 1.4, 0.35)]) for k in range(6)])
def squawk():
    x = tt(0.5); f = 900 + 500 * np.sin(2 * np.pi * 7 * x) * np.exp(-x * 3)
    return filt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + noise(0.5) * 0.2, 'bandpass', [600, 3500]) * env(0.5, 0.01) * np.exp(-x * 4) * 0.35
def clink(): return bell(2800, 0.4, 0.3)
def knock(): x = tt(0.12); return np.sin(2 * np.pi * 180 * x) * np.exp(-x * 40) * 0.8 + filt(noise(0.12), 'lowpass', 1500) * np.exp(-x * 50) * 0.4
def ringphone(d=1.4): x = tt(d); return (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)) * (np.sin(2 * np.pi * 2 * x) > 0) * 0.08
def creak(): x = tt(0.6); return filt(np.sign(np.sin(2 * np.pi * np.cumsum(120 + 60 * np.sin(2 * np.pi * 3 * x)) / SR)), 'bandpass', [300, 1500]) * env(0.6, 0.05) * 0.12
def paper(): return filt(noise(0.3), 'bandpass', [1500, 6000]) * np.exp(-tt(0.3) * 10) * 0.4
at(sfx, A(1) + ev['s1_clock'], chime5(), 0.6); at(sfx, A(1) + ev['s1_shout'], squawk()); at(sfx, A(1) + ev['s1_shout'] + 0.15, clink())
at(sfx, A(2) + ev['s2_bell'], ding(), 0.5); at(sfx, A(2) + ev['s2_cage'], clink(), 0.6)
at(sfx, A(3) + ev['s3_whistle'], whistle(0.22, 0.4)); at(sfx, A(3) + ev['s3_door'], creak()); at(sfx, A(3) + ev['s3_night'], click(), 0.6)
at(sfx, A(4) + ev['s4_ring'], ringphone()); at(sfx, A(4) + ev['s4_folder'], paper()); at(sfx, A(4) + ev['s4_photo'], whoosh(0.8), 0.4)
[at(sfx, A(5) + ev['s5_knock'] + k * 0.28, knock()) for k in range(3)]; at(sfx, A(5) + ev['s5_open'], creak()); at(sfx, A(5) + ev['s5_whistle'], whistle(0.34, 0.6))
[at(sfx, A(6) + f, paper(), 0.6) for f in ev['s6_flips']]; at(sfx, A(6) + ev['s6_call'], ding(), 0.6); at(sfx, A(6) + ev['s6_call'] + 0.5, squawk(), 0.6); at(sfx, A(6) + ev['s6_card'], pop(800))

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
