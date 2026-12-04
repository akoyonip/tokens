"""Lay the picked sentences on the film clock, scene by scene.
Each scene: lead-in, sentences separated by gaps (longer after '?' / '!' / '...'), tail.
Writes build/vo.wav (48k, polished), timeline.json (shots + beats + word cues)."""
import os, sys, json, re, subprocess, numpy as np, soundfile as sf, librosa
SPEED = 1.0
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lines import LINES
OUT_TL = "/home/user/lineart-test/examples/presidente/timeline.json"
LEAD = {"hook": 0.6, "years": 0.3, "twist": 1.4, "endCard": 0.5}
TAIL = {"twist": 1.6, "ending": 2.2, "endCard": 1.6, "junjun": 1.0, "years": 1.2}
GAP = 0.28
SR0, SR = 16000, 48000
shots, cues, vo_parts, t = [], [], [], 0.0
for i, (scene, sents) in enumerate(LINES):
    lead = LEAD.get(scene, 0.35); x = t + lead; beats = []
    for j, s in enumerate(sents):
        a, _ = sf.read(os.path.join(HERE, f"sent_ov/{i:02d}_{j:02d}.wav")); a = librosa.effects.time_stretch(a.astype(np.float32), rate=SPEED)
        beats.append(round(x - t, 3)); vo_parts.append((x, a))
        d = len(a) / SR0
        # word cues: split the sentence's time by syllable-ish weight
        words = s.split(); wts = [max(2, len(re.sub(r"[^A-Za-z]", "", w))) for w in words]; tot = sum(wts); y = x + 0.05
        for w, k in zip(words, wts):
            wd = (d - 0.1) * k / tot; cues.append({"t0": round(y, 3), "t1": round(y + wd, 3), "text": w.strip(",.:").upper() if w.isupper() else w.strip(",:")}); y += wd
        x += d + GAP + (0.25 if re.search(r"[?!]$|\.\.\.$", s) else 0)
    dur = round(x - GAP - t + TAIL.get(scene, 0.6), 3)
    if scene == "stage" or scene == "twist" or scene == "ending":
        shots.append({"scene": "stage", "dur": dur, "opts": {"mode": scene, "beats": beats}})
    else:
        shots.append({"scene": scene, "dur": dur, "opts": {"beats": beats}})
    t += dur
for a, b in zip(cues, cues[1:]):
    if b["t0"] - a["t1"] < 0.35: a["t1"] = b["t0"]
    else: a["t1"] += 0.2
out = np.zeros(int((t + 1) * SR))
for x, a in vo_parts:
    a = np.interp(np.arange(0, len(a), SR0 / SR), np.arange(len(a)), a); i0 = int(x * SR); out[i0:i0 + len(a)] += a
raw = os.path.join(HERE, "vo_raw48.wav"); sf.write(raw, out / np.abs(out).max() * 0.9, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
  "highpass=f=75,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3000:t=q:w=1.2:g=1.5,equalizer=f=5500:t=q:w=1.5:g=-3,"
  "deesser=i=0.4,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=4,aecho=0.8:0.5:22:0.12,loudnorm=I=-16:TP=-1.5",
  "-ar", "48000", os.path.join(HERE, "vo.wav")], check=True)
json.dump({"shots": shots, "cues": cues, "total": round(t, 3)}, open(OUT_TL, "w"), indent=1, ensure_ascii=False)
print("total", round(t, 2)); [print(s["scene"], s.get("opts", {}).get("mode", ""), s["dur"]) for s in shots]
