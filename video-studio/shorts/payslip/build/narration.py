"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/payslip')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_michael'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [('Every payday, ₱30,000 goes into a machine.', '[Every payday, thirty thousand pesos goes into a machine.]', 0.35), ('And something smaller comes out.', '[And something smaller comes out.]', 0.3), ("Let's go inside.", "[Let's go inside.]", 0.3)],
 [('Your gross salary enters here.', '[Your gross salary enters here.]', 0.3), ('₱30,000. Then it passes four chambers.', '[Thirty thousand. Then it passes four chambers.]', 0.3)],
 [('Chamber one: SSS.', '[Chamber one. S S S.]', 0.25), ('Five percent of your salary credit.', '[Five percent of your salary credit.]', 0.25), ('₱1,500, for your pension, sickness and maternity.', '[Fifteen hundred pesos, for your pension, sickness, and maternity.]', 0.3)],
 [('Chamber two: PhilHealth.', '[Chamber two. Phil Health.]', 0.25), ('Two and a half percent.', '[Two and a half percent.]', 0.2), ('₱750, for hospital bills.', '[Seven hundred fifty, for hospital bills.]', 0.3)],
 [('Chamber three: Pag-IBIG.', '[Chamber three. Pag ibig.]', 0.25), ('Two percent, but capped.', '[Two percent, but capped.]', 0.2), ('Just ₱200, for savings and housing loans.', '[Just two hundred, for savings and housing loans.]', 0.3)],
 [('Then the big press: income tax.', '[Then the big press. Income tax.]', 0.3), ("It only taxes what's left, and only above about ₱20,800 a month.", "[It only taxes what's left, and only above about twenty thousand eight hundred a month.]", 0.25), ('Another ₱1,008.', '[Another thousand and eight.]', 0.3)],
 [('What comes out: ₱26,542.', '[What comes out. Twenty six thousand, five hundred forty two.]', 0.3), ('About 88 percent.', '[About eighty eight percent.]', 0.3)],
 [("But there's a second pipe you never see.", "[But there's a second pipe you never see.]", 0.3), ('Your employer adds its own share: almost ₱4,000 more.', '[Your employer adds its own share. Almost four thousand more.]', 0.3), ('So you cost the company about ₱34,000.', '[So you cost the company about thirty four thousand.]', 0.3)],
 [("Most of that gap isn't lost.", "[Most of that gap isn't lost.]", 0.25), ("It's your pension, your hospital cover, your housing fund.", "[It's your pension, your hospital cover, your housing fund.]", 0.35), ('Read your payslip. Know your machine.', '[Read your payslip. Know your machine.]', 0.3)],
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
