"""Kokoro (offline) narration: intro, one festival name per province, outro.
Writes public/fiesta/vo.wav and src/fiesta/timeline.json (all times in seconds).
"""
import json, os, re, sys
import numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from festivals import F
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
K = os.path.expanduser("~/.entire-history-studio/kokoro"); k = Kokoro(K + "/kokoro-v1.0.onnx", K + "/voices-v1.0.bin")
VOICE, SR = "am_puck", 24000

INTRO = ("Isang fiesta bawat probinsya, mula Batanes hanggang Sulu!", 1.15)
OUTRO = ("Ilan dito ang napuntahan mo na? Ano ang fiesta sa bayan mo? I [comment] mo!", 1.05)
QUESTION = "Ano ang fiesta rito?"


def ph(tts):
    out = []
    for m in re.finditer(r"\[([^\]]+)\]|([^\[]+)", tts):
        en, tl = m.group(1), m.group(2)
        txt, lang = (en, "en-us") if en else (tl, "id")
        if txt.strip():
            out.append(phonemize(txt.strip(), language=lang, backend="espeak", preserve_punctuation=True, with_stress=True).strip())
    return " ".join(out)


def say(tts, speed):
    a, sr = k.create(ph(tts), voice=VOICE, speed=speed, is_phonemes=True)
    assert sr == SR
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 200): idx[-1] + 400].astype(np.float32)


LEAD = 0.5
parts, t = [np.zeros(int(LEAD * SR), np.float32)], LEAD
a = say(*INTRO); intro = {"start": t, "end": t + len(a) / SR}
parts += [a, np.zeros(int(0.55 * SR), np.float32)]; t += len(a) / SR + 0.55
items = []
for i, (prov, fest, town, tts) in enumerate(F):
    if fest is None:
        a = say(f"{tts} {QUESTION}", 1.1)
        slot = len(a) / SR + 0.35
    else:
        a = say(tts + "!", 1.2)
        slot = max(0.78, len(a) / SR + 0.14)
    items.append({"i": i, "start": round(t, 3), "end": round(t + slot, 3), "speech": round(len(a) / SR, 3)})
    pad = np.zeros(int(slot * SR) - len(a), np.float32) if int(slot * SR) > len(a) else np.zeros(0, np.float32)
    parts += [a, pad]; t += max(slot, len(a) / SR)
t += 0.5; parts.append(np.zeros(int(0.5 * SR), np.float32))
zoomout = round(t, 3)
t += 1.2; parts.append(np.zeros(int(1.2 * SR), np.float32))
a = say(*OUTRO); outro = {"start": round(t, 3), "end": round(t + len(a) / SR, 3)}
parts += [a, np.zeros(int(1.8 * SR), np.float32)]; t += len(a) / SR + 1.8
wav = np.concatenate(parts)
sf.write(os.path.join(ROOT, "public/fiesta/vo.wav"), wav, SR)
tl = {"fps": 30, "duration": round(len(wav) / SR, 3), "intro": intro, "items": items, "zoomout": zoomout, "outro": outro}
json.dump(tl, open(os.path.join(ROOT, "src/fiesta/timeline.json"), "w"), indent=1)
print("total", round(len(wav) / SR, 2), "s; items end", items[-1]["end"], "; avg slot", round((items[-1]["end"] - items[0]["start"]) / len(items), 2))
