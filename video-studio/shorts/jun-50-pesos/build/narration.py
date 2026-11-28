"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/jun')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_puck'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [("Fifty pesos.", "[Fifty pesos.]", .35), ("Isang taon.", "Isang taon.", .35), ("Kalahating milyon na utang.", "Kalahating milyon na utang.", .2)],
 [("Delivery rider si Jun.", "[Delivery rider] si Jun.", .2), ("Habang naghihintay ng order, nag-try siya ng online casino.", "Habang naghihintay nang [order,] nag [try] siya nang [online casino.]", .3), ("\"Fifty pesos lang naman. Pampalipas oras.\"", "[Fifty pesos] lang naman. Pampalipas oras.", .2)],
 [("Month two.", "[Month two.]", .2), ("Nanalo siya ng three thousand.", "Nanalo siya nang [three thousand.]", .15), ("\"Ang dali pala!\"", "Ang dali pala!", .7), ("Ito ang pinaka-delikadong panalo ng buhay niya.", "Ito ang pinaka delikadong panalo nang buhay niya.", .2)],
 [("Month three.", "[Month three.]", .2), ("Natalo 'yung panalo.", "Natalo yung panalo.", .2), ("Tapos pati sweldo.", "Tapos pati sweldo.", .3), ("Sabi niya, \"Babawiin ko lang.\"", "Sabi niya, babawiin ko lang.", .2)],
 [("Month four.", "[Month four.]", .25), ("\"Pa-utang muna, cuz.\"", "Pa utang muna, [cuz.]", .35), ("Ten thousand.", "[Ten thousand.]", .3)],
 [("Online lending app.", "[Online lending app.]", .15), ("Approved in five minutes.", "[Approved in five minutes.]", .3), ("Para bayaran 'yung isa, nag-loan sa pangalawa.", "Para bayaran yung isa, nag [loan] sa pangalawa.", .2), ("Tapos pangatlo.", "Tapos pangatlo.", .1), ("Tapos pang-apat.", "Tapos pang apat.", .2)],
 [("Month seven.", "[Month seven.]", .2), ("Hindi na siya ang tinatawagan.", "Hindi na siya ang tinatawagan.", .25), ("Ang tinatawagan na…", "Ang tinatawagan na,", .45), ("ang mga contacts niya.", "ang mga [contacts] niya.", .2), ("Pati boss niya.", "Pati [boss] niya.", .3)],
 [("Month eight.", "[Month eight.]", .2), ("Sinangla niya ang motor.", "Sinangla niya ang motor.", .25), ("'Yung mismong pinagkakakitaan niya.", "Yung mismong pinagkakakitaan niya.", .3)],
 [("Month twelve.", "[Month twelve.]", .3), ("Five hundred thousand pesos.", "[Five hundred thousand pesos.]", .4), ("Walang trabaho.", "Walang trabaho.", .2), ("Hindi na siya kinakausap ng pamilya.", "Hindi na siya kinakausap nang pamilya.", .4), ("Lahat…", "Lahat,", .55), ("nagsimula sa fifty pesos.", "nagsimula sa [fifty pesos.]", .3)],
 [("Hindi kahinaan ang humingi ng tulong.", "Hindi kahinaan ang humingi nang tulong.", .3), ("Kung ikaw 'to, o kakilala mo,", "Kung ikaw ito, o kakilala mo,", .1), ("tumawag sa 1553.", "tumawag sa [one five five three.]", .3), ("Libre. Kahit anong oras.", "Libre. Kahit anong oras.", .3), ("I-share mo 'to sa taong kailangang makarinig nito.", "I share mo ito sa taong kailangang makarinig nito.", .2)],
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
