"""All Presidente sentences in the cloned DJ voice (OmniVoice, language 'fil').
One take per sentence; if Whisper's match is weak, one more seed. Resumable.
Writes ../build/sent_ov/NN_MM.wav (16 kHz) + ../build/sent_ov.json"""
import os, sys, re, json, difflib, time, torch, numpy as np, soundfile as sf, librosa
from omnivoice import OmniVoice
from transformers import pipeline
B = "/home/user/video-studio/tsismis/build"; sys.path.insert(0, B)
from lines import LINES
REF_TEXT = "O, gising pa ang mga sawi? 12 midnight na, Kabarkada, and you're still here with me. Chill ka lang muna diyan, kape-kape muna tayo habang nakikinig sa mga 'hugot' niyo tonight. I'm here for you, 'wag kang mag-alala."
m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
prompt = m.create_voice_clone_prompt(ref_audio="/home/user/video-studio/presidente/ov/dj_ref.wav", ref_text=REF_TEXT) if hasattr(m, "create_voice_clone_prompt") else None
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small")
norm = lambda s: re.sub(r"[^a-z ]", "", s.lower().replace("-", " "))
# light spelling help only where the model needs it
FIX = {"basketball": "basketbol", "Taxpayer": "Tax payer", "court": "kort"}
def prep(s):
    for a, b in FIX.items(): s = s.replace(a, b)
    return s
os.makedirs(f"{B}/sent_ov", exist_ok=True)
jp = f"{B}/sent_ov.json"; res = json.load(open(jp)) if os.path.exists(jp) else {}
for i, (_, sents) in enumerate(LINES):
    for j, s in enumerate(sents):
        key = f"{i:02d}_{j:02d}"
        if key in res: continue
        best = None
        for seed in (1, 2):
            t0 = time.time()
            kw = {"voice_clone_prompt": prompt} if prompt is not None else {"ref_audio": "/home/user/video-studio/presidente/ov/dj_ref.wav", "ref_text": REF_TEXT}
            a = m.generate(text=prep(s), language="fil", seed=seed, **kw)[0].squeeze().float().numpy()
            a16 = librosa.resample(a, orig_sr=24000, target_sr=16000)
            hyp = asr(a16, generate_kwargs={"language": "tagalog", "task": "transcribe"})["text"]
            sc = difflib.SequenceMatcher(None, norm(hyp), norm(s)).ratio()
            if best is None or sc > best[0]: best = (sc, a16, seed, hyp)
            print(key, seed, round(sc, 2), round(time.time() - t0), "s |", hyp, flush=True)
            if sc >= 0.85: break
        sf.write(f"{B}/sent_ov/{key}.wav", best[1], 16000)
        res[key] = {"text": s, "score": round(best[0], 3), "seed": best[2], "hyp": best[3], "dur": round(len(best[1]) / 16000, 3)}
        json.dump(res, open(jp, "w"), indent=1, ensure_ascii=False)
