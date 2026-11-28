"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/scatter')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_puck'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [("Dalawang scatter.", "Dalawang [scatter.]", .35), ("Isa na lang…", "Isa na lang,", .95), ("Muntik na naman.", "Muntik na naman.", .25)],
 [("Kilala mo 'tong feeling.", "Kilala mo itong [feeling.]", .3), ("\"Isang spin pa. Malapit na 'ko.\"", "Isang [spin] pa. Malapit na ako.", .3)],
 [("Pero panoorin natin nang dahan-dahan.", "Pero panoorin natin nang dahan dahan.", .25), ("Ang pangatlong reel, bumabagal…", "Ang pangatlong [reel,] bumabagal,", .45), ("tapos titigil sa mismong taas ng linya.", "tapos titigil sa mismong taas nang linya.", .3)],
 [("Hindi 'yan aksidente.", "Hindi yan aksidente.", .3), ("Sa online slot, desidido na ang resulta pagpindot mo pa lang ng spin.", "Sa [online slot,] desidido na ang resulta pagpindot mo pa lang nang [spin.]", .3), ("Ang pagbagal? Palabas lang.", "Ang pagbagal? Palabas lang.", .3)],
 [("Pero sa utak mo, iba ang dating.", "Pero sa utak mo, iba ang dating.", .25), ("Ang \"muntik na,\" parang panalo.", "Ang muntik na, parang panalo.", .25), ("Kaya gusto mo ulit.", "Kaya gusto mo ulit.", .3)],
 [("Isang spin.", "Isang [spin.]", .3), ("Sampu.", "Sampu.", .3), ("Isang daan.", "Isang daan.", .35), ("Bawat \"muntik na,\" may bayad.", "Bawat muntik na, may bayad.", .3)],
 [("Ang \"muntik na\" ay hindi senyales na malapit ka na.", "Ang muntik na ay hindi senyales na malapit ka na.", .25), ("Bawat spin, bagong simula.", "Bawat [spin,] bagong simula.", .2), ("Parehong tsansa.", "Parehong tsansa.", .3)],
 [("Kaya sa susunod na makita mo ang dalawang scatter…", "Kaya sa susunod na makita mo ang dalawang [scatter,]", .5), ("hindi ikaw ang malapit manalo.", "hindi ikaw ang malapit manalo.", .35), ("Sila.", "Sila.", .7), ("Kung hirap ka nang tumigil, tumawag sa 1553. Libre.", "Kung hirap ka nang tumigil, tumawag sa [one five five three.] Libre.", .2)],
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
