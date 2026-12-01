"""English VO with Kokoro am_michael (free, offline). One clip per line; writes public/ph24/vo.wav + build/lines.json"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from stories import S, INTRO, OUTRO
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
K = os.path.expanduser("~/.entire-history-studio/kokoro"); k = Kokoro(K + "/kokoro-v1.0.onnx", K + "/voices-v1.0.bin")
SR = 24000
SAY = {"Duterte's": "Dootertehs", "Duterte": "Dooterteh", "amihan": "ah-mee-hahn", "Batanes": "Bah-tah-ness", "Visayas": "Vee-sah-yahs",
       "Phivolcs": "Fee-volks", "EDSA": "E. D. S. A.", "Davao": "Dah-vow", "Liwasang": "Lee-wah-sung", "Pangasinan": "Pahng-gah-see-nahn",
       "Pasko": "Pahs-ko", "Gitagum": "Ghee-tah-goom", "Misamis": "Me-sah-miss", "Isabela": "Ee-sah-bella", "Cagayan": "Kah-gah-yahn"}
def say(t):
    for a_, b_ in SAY.items(): t = t.replace(a_, b_)
    a, sr = k.create(t, voice="am_michael", speed=1.18, lang="en-us")
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 200): idx[-1] + 500].astype(np.float32)
lines = [("intro", INTRO)] + [(s["id"], s["vo"]) for s in S] + [("outro", OUTRO)]
parts, t, meta = [np.zeros(int(0.3 * SR), np.float32)], 0.3, []
for i, (sid, txt) in enumerate(lines):
    a = say(txt); d = len(a) / SR
    meta.append({"id": sid, "text": txt, "start": round(t, 3), "end": round(t + d, 3)})
    gap = 0.45 if sid == "intro" else 0.28
    parts += [a, np.zeros(int(gap * SR), np.float32)]; t += d + gap
parts.append(np.zeros(int(1.2 * SR), np.float32)); t += 1.2
wav = np.concatenate(parts); wav = wav / np.abs(wav).max() * 0.9
sf.write(os.path.join(ROOT, "public/ph24/vo.wav"), wav, SR)
json.dump(meta, open(os.path.join(HERE, "lines.json"), "w"), indent=1)
print("vo", round(t, 2), "s")
