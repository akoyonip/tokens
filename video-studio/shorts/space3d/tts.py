"""Narration for every line in episode.json (Kokoro am_michael), placed back-to-back with small gaps.
Writes audio/vo.wav, audio/lines.json (line start/end) and audio/words.json (Whisper word times)."""
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from transformers import pipeline
HERE = os.path.dirname(os.path.abspath(__file__)); EP = json.load(open(os.path.join(HERE, "episode.json")))
only = sys.argv[1] if len(sys.argv) > 1 else None        # e.g. "hook" for the preview
K = os.path.expanduser("~/.entire-history-studio/kokoro"); k = Kokoro(K + "/kokoro-v1.0.onnx", K + "/voices-v1.0.bin")
SR = 24000; V = EP["voice"]
SAY = {"122": "one hundred twenty-two", "AI": "A.I."}
def say(s):
    for a, b in SAY.items(): s = re.sub(rf"\b{a}\b", b, s)
    return s
os.makedirs(os.path.join(HERE, "audio"), exist_ok=True)
parts, meta, t = [np.zeros(int(0.4 * SR), np.float32)], [], 0.4
for sec in EP["sections"]:
    if only and sec["id"] != only: continue
    for li, ln in enumerate(sec["lines"]):
        a, _ = k.create(say(ln["text"]), voice=V["voice"], speed=V["speed"], lang="en-us")
        idx = np.where(np.abs(a) > 0.008)[0]; a = a[max(0, idx[0] - 200): idx[-1] + 600].astype(np.float32)
        d = len(a) / SR; meta.append({"section": sec["id"], "line": li, "text": ln["text"], "start": round(t, 3), "end": round(t + d, 3)})
        gap = 0.55 if li == len(sec["lines"]) - 1 else 0.3
        parts += [a, np.zeros(int(gap * SR), np.float32)]; t += d + gap
wav = np.concatenate(parts); wav = wav / np.abs(wav).max() * 0.9
sf.write(os.path.join(HERE, "audio/vo.wav"), wav, SR)
json.dump(meta, open(os.path.join(HERE, "audio/lines.json"), "w"), indent=1)
# word timings: Whisper on each line, words mapped back to the script text
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small")
words = []
for m in meta:
    seg = wav[int(m["start"] * SR): int(m["end"] * SR) + 1]
    import librosa
    seg16 = librosa.resample(seg, orig_sr=SR, target_sr=16000)
    r = asr(seg16, return_timestamps="word", generate_kwargs={"language": "english"})
    ch = [c for c in r["chunks"] if c["timestamp"][0] is not None]
    toks = m["text"].split()
    # distribute script words over whisper word times (same count → 1:1, else proportional)
    if len(ch) == len(toks):
        for w, c in zip(toks, ch): words.append({"w": w, "t0": round(m["start"] + c["timestamp"][0], 3), "t1": round(m["start"] + (c["timestamp"][1] or c["timestamp"][0] + 0.3), 3)})
    else:
        d = m["end"] - m["start"]; wt = [max(2, len(x)) for x in toks]; tot = sum(wt); x = m["start"]
        for w, q in zip(toks, wt): words.append({"w": w, "t0": round(x, 3), "t1": round(x + d * q / tot, 3)}); x += d * q / tot
json.dump(words, open(os.path.join(HERE, "audio/words.json"), "w"), indent=1)
print("vo", round(len(wav) / SR, 2), "s,", len(meta), "lines,", len(words), "words")
