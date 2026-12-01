import json, os, re, difflib
import numpy as np, soundfile as sf, librosa
from transformers import pipeline
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
lines = json.load(open(os.path.join(HERE, "lines.json")))
a, sr = sf.read(os.path.join(ROOT, "public/ph24/vo.wav"))
a16 = librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000)
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="cpu")
norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
out = []
for ln in lines:
    off = max(0, ln["start"] - 0.05)
    seg = a16[int(off * 16000): int((ln["end"] + 0.1) * 16000)]
    r = asr({"raw": seg, "sampling_rate": 16000}, return_timestamps="word", generate_kwargs={"language": "english"})
    rec = [(c["timestamp"][0], c["timestamp"][1] or c["timestamp"][0] + 0.2, c["text"].strip()) for c in r["chunks"] if c["timestamp"][0] is not None]
    ap = ln["text"].split(); an = [norm(x) for x in ap]; rn = [norm(x[2]) for x in rec]
    times = [None] * len(ap)
    for b in difflib.SequenceMatcher(None, an, rn, autojunk=False).get_matching_blocks():
        for j in range(b.size): times[b.a + j] = rec[b.b + j]
    s0 = off + (rec[0][0] if rec else 0); e1 = off + (rec[-1][1] if rec else ln["end"] - ln["start"])
    known = [(-1, s0, s0)] + [(i, off + t[0], off + t[1]) for i, t in enumerate(times) if t] + [(len(ap), e1, e1)]
    res = {}
    for (ia, sa, ea), (ib, sb, eb) in zip(known, known[1:]):
        if ia >= 0: res[ia] = (sa, ea)
        gap = list(range(ia + 1, ib))
        if gap:
            w = np.array([len(an[g]) + 1.5 for g in gap]); e0, e2 = ea, max(sb, ea + 0.05 * len(gap))
            ed = e0 + np.concatenate([[0], np.cumsum(w) / w.sum()]) * (e2 - e0)
            for q, g in enumerate(gap): res[g] = (ed[q], ed[q + 1])
    for i, x in enumerate(ap): out.append({"line": ln["id"], "word": x, "start": round(res[i][0], 3), "end": round(res[i][1], 3)})
    print(ln["id"], f"{sum(t is not None for t in times)}/{len(ap)}", "|", r["text"][:70])
for i in range(1, len(out)):
    if out[i]["start"] < out[i - 1]["start"] + 0.03: out[i]["start"] = round(out[i - 1]["start"] + 0.03, 3)
json.dump(out, open(os.path.join(HERE, "../../../src/ph24/words.json"), "w"), indent=0)
