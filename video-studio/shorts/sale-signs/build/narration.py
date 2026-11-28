"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/sale')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_michael'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [('This sign just cost you money.', '[This sign just cost you money.]', 0.3)],
 [('Not because the price is fake.', '[Not because the price is fake.]', 0.25), ('Because of the number above it.', '[Because of the number above it.]', 0.3)],
 [('That crossed-out price is an anchor.', '[That crossed out price is an anchor.]', 0.3), ('Your brain compares to it, instead of asking if you need the thing.', '[Your brain compares to it, instead of asking if you need the thing.]', 0.3)],
 [('You walked in for socks.', '[You walked in for socks.]', 0.3)],
 [('Then the clock.', '[Then the clock.]', 0.3), ('"Ends in three hours."', '[Ends in three hours.]', 0.3), ('Suddenly, waiting feels like losing.', '[Suddenly, waiting feels like losing.]', 0.3)],
 [('Spend ₱300 more to save ₱99 on shipping.', '[Spend three hundred pesos more, to save ninety nine on shipping.]', 0.3), ('You just paid ₱200 to "save."', '[You just paid two hundred, to save.]', 0.3)],
 [('And that middle size?', '[And that middle size?]', 0.25), ("It's there to make the biggest one look like a steal.", "[It's there to make the biggest one look like a steal.]", 0.3)],
 [('Your receipt says you saved ₱1,240.', '[Your receipt says you saved twelve hundred and forty pesos.]', 0.3)],
 [("But you spent almost ₱3,000 on things that weren't on your list.", "[But you spent almost three thousand pesos, on things that weren't on your list.]", 0.35), ("Saving isn't paying less than the tag.", "[Saving isn't paying less than the tag.]", 0.2), ("It's spending less than the plan.", "[It's spending less than the plan.]", 0.3)],
 [('Write the list before the store.', '[Write the list before the store.]', 0.35), ('Ask: would I buy this at full price?', '[Ask. Would I buy this at full price?]', 0.4), ('And wait a day.', '[And wait a day.]', 0.3)],
 [('The best discount is the thing you never bought.', '[The best discount is the thing you never bought.]', 0.2)],
]

def to_phonemes(tts):
    out = []
    for m in re.finditer(r'\[([^\]]+)\]|([^\[]+)', tts):
        en, tl = m.group(1), m.group(2)
        txt, lang = (en, 'en-us') if en else (tl, 'id')
        if not txt.strip(): continue
        out.append(phonemize(txt.strip(), language=lang, backend='espeak', preserve_punctuation=True, with_stress=True).strip())
    return ' '.join(out)

def trim(a, thr=.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 480] if len(idx) else a

data = []
for si, scene in enumerate(SCENES):
    parts, sents, t = [], [], 0.0
    for disp, tts, pause in scene:
        a, sr = k.create(to_phonemes(tts), voice=VOICE, speed=SPEED, is_phonemes=True)
        assert sr == SR; a = trim(a); dur = len(a) / SR
        words = disp.split(); w = np.array([len(re.sub(r'\W', '', x)) + 1.5 for x in words], float)
        edges = np.concatenate([[0], np.cumsum(w) / w.sum()]) * dur
        sents.append({'text': disp, 'start': t, 'end': t + dur,
                      'words': [{'text': x, 'start': t + edges[i], 'end': t + edges[i + 1]} for i, x in enumerate(words)]})
        parts += [a, np.zeros(int(SR * pause))]; t += dur + pause
    a = np.concatenate(parts).astype(np.float32)
    sf.write(os.path.join(PUB, f'vo_{si+1:02d}.wav'), a, SR)
    data.append({'scene': si + 1, 'duration': len(a) / SR, 'sentences': sents})
    print(f'scene {si+1}: {len(a)/SR:.2f}s')
json.dump(data, open(os.path.join(HERE, 'narration.json'), 'w'), indent=1, ensure_ascii=False)
print('total speech', round(sum(d['duration'] for d in data), 2), 's')
