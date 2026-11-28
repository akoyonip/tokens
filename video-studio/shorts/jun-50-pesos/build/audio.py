"""Builds the scene timeline (src/jun/timeline.json) and the full audio mix
(public/jun/mix.wav): narration + synthesized music + sound effects, ducked and loudness-normalized."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
PUB, SRC = os.path.join(ROOT, 'public/jun'), os.path.join(ROOT, 'src/jun')
os.makedirs(SRC, exist_ok=True)
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
narr = json.load(open(os.path.join(HERE, 'narration.json')))

# ---------- timeline ----------
LEAD = [0.25, 0.5, 0.3, 0.35, 0.35, 0.3, 0.3, 0.35, 0.9, 0.4]
TAIL = [0.45, 0.3, 0.45, 0.3, 0.35, 0.35, 0.7, 0.6, 0.8, 3.0]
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
st = lambda i, k: S(i)['sentences'][k]['start']  # scene-relative sentence start
events = {  # scene-relative seconds, used by both audio and visuals
 's1_slam': st(1, 2), 's2_phone': 1.0, 's3_burst': st(3, 1) + 0.3, 's3_freeze': st(3, 3) - 0.35,
 's4_drain': 0.2, 's4_payslip': st(4, 2), 's5_msg': st(5, 1) - 0.1, 's5_seen': st(5, 1) + 1.0, 's5_typing': st(5, 1) + 1.4,
 's5_sent': st(5, 2), 's6_stamp': st(6, 1), 's6_apps': [st(6, 0) + 0.2, st(6, 2), st(6, 3), st(6, 4)],
 's7_rings': [st(7, 3) + k * 0.32 for k in range(6)], 's7_cut': S(7)['duration'] - 0.5,
 's8_keys': st(8, 1) + 0.2, 's8_ride': st(8, 2), 's9_flips': [0.05, 0.25, 0.45, 0.65], 's9_slam': st(9, 1),
 's10_down': 0.15, 's10_light': 1.2, 's10_call': st(10, 2) - 0.3, 's10_card': S(10)['voEnd'] - 0.6,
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
def lofi(t0, t1, det=1.0, bpm=84, lp=3500, g=1.0):
    beat = 60 / bpm; chords = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]
    seg = np.zeros(int((t1 - t0) * SR) + SR); b = 0
    while b * beat < t1 - t0:
        tb = b * beat; i = int(tb * SR)
        def put(x, gg=1.0, off=0):
            j = i + int(off * SR); x = x[:max(0, len(seg) - j)]; seg[j:j + len(x)] += x * gg
        if b % 4 == 0:
            for m in chords[(b // 4) % 4]: put(rhodes(m, beat * 4, 0.22, det))
            put(rhodes(chords[(b // 4) % 4][0] - 24, beat * 4, 0.5, det))
        if b % 4 in (0, 2) or b % 8 == 7: put(kick(), 0.7)
        if b % 4 in (1, 3): put(snare(), 0.35)
        put(hat(), 0.5); put(hat(), 0.3, beat * 0.58)
        b += 1
    seg += filt(noise(len(seg) / SR), 'bandpass', [800, 4000]) * (rng.random(len(seg)) > 0.9985) * 0.4  # vinyl crackle
    seg = filt(seg, 'lowpass', lp); n = int((t1 - t0) * SR); seg = seg[:n]
    seg[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR)); at(music, t0, seg, g)

A = lambda i: S(i)['start']; E = lambda i: S(i)['start'] + S(i)['duration']
at(music, 0, filt(noise(1.0), 'lowpass', 200) * env(1.0, 0.4) * 0.0)  # (silence in the cold open)
lofi(A(2), A(3) + events['s3_freeze'], g=0.55)
lofi(A(4), E(4), det=0.94, bpm=72, lp=1400, g=0.5)
x = tt(S(5)['duration']); at(music, A(5), np.sin(2 * np.pi * 55 * x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 2 * x))) * filt(np.ones_like(x), 'lowpass', 5) * 0.5)
d6 = S(6)['duration']; x = tt(d6); fr = 55 * 2 ** (x / d6)
saw = sum(np.sin(2 * np.pi * np.cumsum(fr * h) / SR) / h for h in range(1, 8)); at(music, A(6), filt(saw, 'lowpass', 900) * (x / d6) * 0.35)
tk = 0.5; tpos = 0.0
while tpos < d6: at(music, A(6) + tpos, filt(noise(0.015), 'highpass', 3000) * 0.5); tpos += tk; tk = max(0.18, tk * 0.94)
at(music, A(7), pad([38, 41, 44, 45], S(7)['duration'] - 0.5, 0.8, 600))
at(music, A(8) + 0.1, piano(57, 3.5, 0.5)); at(music, A(8) + 2.4, piano(52, 3.0, 0.35))
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; d10 = S(10)['duration']; step = d10 / 4
for ci, ch in enumerate(prog):
    for ni, m in enumerate(ch + [ch[0] + 12]): at(music, A(10) + 0.3 + ci * step + ni * step / 4, piano(m, 2.5, 0.28))
    at(music, A(10) + 0.3 + ci * step, piano(ch[0] - 12, 3.0, 0.35))
at(music, A(10), pad([48, 55, 60, 64], d10, 0.5, 2500) * np.minimum(1, tt(d10) / 3))

# ---------- sound effects ----------
def coin_spin(d=1.6):
    x = tt(d); rate = 6 + 30 * (x / d) ** 2; ph = np.cumsum(rate) / SR
    return bell(3200, d, 1) * 0 + np.sin(2 * np.pi * 2600 * x) * (0.5 + 0.5 * np.sin(2 * np.pi * ph)) * np.exp(-x * 0.6) * 0.25
def land(): return mx(bell(2400, 0.8, 0.6), bell(3900, 0.5, 0.3))
def boom(): x = tt(1.8); return np.sin(2 * np.pi * (30 + 50 * np.exp(-x * 5)) * x) * np.exp(-x * 2.2) * 1.2 + filt(noise(1.8), 'lowpass', 300) * np.exp(-x * 6) * 0.5
def chime(): s = np.zeros(int(0.9 * SR)); [s.__setitem__(slice(int(k * .09 * SR), None), s[int(k * .09 * SR):] + bell(note(m), 0.9 - k * .09, .5)[:len(s) - int(k * .09 * SR)]) for k, m in enumerate([84, 88, 91, 96])]; return s
def jackpot():
    s = np.zeros(int(2.2 * SR))
    for k, m in enumerate([72, 76, 79, 84, 76, 79, 84, 88, 91, 96]): j = int(k * 0.08 * SR); b = bell(note(m), 1.0, 0.45); s[j:j + len(b)] += b[:len(s) - j]
    for k in range(25): j = int(rng.uniform(0.3, 2.0) * SR); b = bell(rng.uniform(2500, 4200), 0.25, 0.25); s[j:j + len(b)] += b[:len(s) - j]
    return s
def scratch(): x = tt(0.45); return filt(noise(0.45), 'bandpass', [300, 3000]) * np.abs(np.sin(2 * np.pi * 7 * x)) * np.exp(-x * 4) * 0.9
def whoosh(d=0.8): x = tt(d); e = np.sin(np.pi * x / d) ** 2; return filt(noise(d), 'bandpass', [400, 2500]) * e * 0.6
def pop(f=880): x = tt(0.12); return np.sin(2 * np.pi * f * (1 + x * 4) * x) * np.exp(-x * 35) * 0.6
def typing(d=1.0):
    s = np.zeros(int(d * SR))
    for k in np.arange(0, d - 0.05, 0.11): j = int((k + rng.uniform(0, .03)) * SR); c = filt(noise(0.02), 'highpass', 2000) * np.exp(-tt(0.02) * 200) * 0.4; s[j:j + len(c)] += c
    return s
def ding(): return mx(bell(note(91), 1.2, 0.6), bell(note(96), 1.0, 0.3))
def stamp(): x = tt(0.5); return np.sin(2 * np.pi * (60 + 120 * np.exp(-x * 40)) * x) * np.exp(-x * 12) * 1.1 + filt(noise(0.5), 'lowpass', 1500) * np.exp(-x * 25) * 0.5
def ring(f1, f2, d=1.6):
    x = tt(d); on = (np.sin(2 * np.pi * 2.5 * x) > 0); return (np.sin(2 * np.pi * f1 * x) + np.sin(2 * np.pi * f2 * x)) * on * 0.18
def keys(): s = np.zeros(int(0.7 * SR)); [s.__setitem__(slice(int(o * SR), int(o * SR) + int(.3 * SR)), s[int(o * SR):int(o * SR) + int(.3 * SR)] + bell(rng.uniform(3000, 5200), 0.3, 0.35)) for o in (0, .05, .12, .2, .26)]; return s
def engine(d=3.5):
    x = tt(d); f = 38 + 6 * np.sin(2 * np.pi * 0.7 * x); ph = np.cumsum(f) / SR
    s = sum(np.sign(np.sin(2 * np.pi * ph * h)) / h for h in (1, 2, 3)); return filt(s, 'lowpass', 700) * np.exp(-x * 0.9) * 0.35
def flip(): return filt(noise(0.12), 'bandpass', [1500, 6000]) * np.exp(-tt(0.12) * 30) * 0.7
def heartbeat(): x = tt(0.25); return np.sin(2 * np.pi * 50 * x) * np.exp(-x * 18) * 0.9
def thump(): x = tt(0.3); return np.sin(2 * np.pi * 90 * x) * np.exp(-x * 25) * 0.7
def street(d):
    s = filt(np.cumsum(noise(d)) / 300, 'lowpass', 400); s = s / (np.abs(s).max() + 1e-9) * 0.12
    x = tt(1.2); horn = np.sin(2 * np.pi * 410 * x) * env(1.2, 0.05, 0.4) * 0.05; j = int(d * 0.55 * SR); s[j:j + len(horn)] += horn[:len(s) - j]
    return s

ev = events
at(sfx, A(1) + 0.05, coin_spin(1.5)); at(sfx, A(1) + 1.5, land()); at(sfx, A(1) + ev['s1_slam'], boom())
at(sfx, A(2), street(S(2)['duration'] + S(3)['duration'])); [at(sfx, A(2) + ev['s2_phone'] + k * 0.22, pop(1200 + k * 200), 0.4) for k in range(3)]; at(sfx, A(2) + ev['s2_phone'] + 0.9, chime())
at(sfx, A(3) + ev['s3_burst'], jackpot()); at(sfx, A(3) + ev['s3_freeze'], scratch())
at(sfx, A(4) + ev['s4_drain'], jackpot()[::-1] * 0.6); at(sfx, A(4) + ev['s4_payslip'] - 0.2, whoosh(0.9))
at(sfx, A(5) + ev['s5_msg'], pop(700)); at(sfx, A(5) + ev['s5_seen'], pop(1100), 0.5); at(sfx, A(5) + ev['s5_typing'], typing(0.9)); at(sfx, A(5) + ev['s5_sent'], ding())
at(sfx, A(6) + ev['s6_stamp'], stamp()); [at(sfx, A(6) + a + k * 0.12, pop(600 + 150 * k)) for i, a in enumerate(ev['s6_apps']) for k in range(2 ** i if i < 3 else 4)]
fr = [(480, 620), (350, 440), (660, 880), (520, 700), (400, 500), (750, 950)]
for k, r in enumerate(ev['s7_rings']): at(sfx, A(7) + r, ring(*fr[k], d=max(0.3, ev['s7_cut'] - r)))
at(sfx, A(8) + ev['s8_keys'], keys()); at(sfx, A(8) + ev['s8_ride'], engine(min(3.5, S(8)['duration'] - ev['s8_ride'] + 0.3)))
[at(sfx, A(9) + f, flip()) for f in ev['s9_flips']]; at(sfx, A(9) + ev['s9_slam'], boom(), 0.9)
hb = A(9) + ev['s9_slam'] + 1.2
while hb < E(9) - 0.2: at(sfx, hb, heartbeat()); at(sfx, hb + 0.28, heartbeat(), 0.6); hb += 1.05
at(sfx, A(10) + ev['s10_down'], thump()); at(sfx, A(10) + ev['s10_call'], ring(440, 480, 1.2), 0.6)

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
