"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/tandang')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_puck'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [('Tatlong araw nang hindi tumitilaok si Kulas.', 'Tatlong araw nang hindi tumitilaok si Kulas.', 0.4),
  ('At dahil doon, late ang buong barangay.', 'At dahil doon, [late] ang buong barangay.', 0.3)],
 [('Si Kulas ang tandang ni Mang Ben, ang opisyal na alarm clock ng Barangay San Roque.', 'Si Kulas ang tandang ni Mang Ben, ang opisyal na [alarm clock] nang Barangay San Roke.', 0.3),
  ('Pero ngayon, nakatulala lang siya sa bakod.', 'Pero ngayon, nakatulala lang siya sa bakod.', 0.45),
  ('May eyebags.', 'May [eyebags.]', 0.3)],
 [('Nag-panic si Mang Ben.', 'Nag [panic] si Mang Ben.', 0.3),
  ('Tinawag niya ang beterinaryo: "Normal po lahat."', 'Tinawag niya ang beterinaryo. Normal po lahat.', 0.3),
  ('Ang albularyo: "Nausog \'yan."', 'Ang albularyo. Nausog yan.', 0.3),
  ('Pati si Father, binasbasan si Kulas.', 'Pati si [Father,] binasbasan si Kulas.', 0.45),
  ('Wala pa rin.', 'Wala pa rin.', 0.3)],
 [('Isang gabi, sinilip ni Mang Ben ang kulungan.', 'Isang gabi, sinilip ni Mang Ben ang kulungan.', 0.45),
  ('Wala si Kulas.', 'Wala si Kulas.', 0.3),
  ('Nasa bintana pala ng kapitbahay, nanonood ng K-drama.', 'Nasa bintana pala nang kapitbahay, nanonood nang [K drama.]', 0.4),
  ('Episode 14.', '[Episode fourteen.]', 0.4),
  ('Umiiyak.', 'Umiiyak.', 0.3)],
 [('Pero hindi aksidente iyon.', 'Pero hindi aksidente iyon.', 0.3),
  ('Si Aling Mercy, ang kapitbahay, sinasadyang iharap ang TV sa bintana.', 'Si Aling [Mercy,] ang kapitbahay, sinasadyang iharap ang [T V] sa bintana.', 0.3),
  ('Night shift kasi siya sa call center.', '[Night shift] kasi siya sa [call center.]', 0.3),
  ('At tuwing alas-kuwatro, kakatulog pa lang niya, ginigising siya ni Kulas.', 'At tuwing alas kwatro, kakatulog pa lang niya, ginigising siya ni Kulas.', 0.3)],
 [('Nag-usap ang dalawa.', 'Nag usap ang dalawa.', 0.3),
  ('Kasunduan: alas-siyete na tumitilaok si Kulas.', 'Kasunduan. Alas siyete na tumitilaok si Kulas.', 0.3),
  ('Ang buong barangay, bumili ng alarm clock.', 'Ang buong barangay, bumili nang [alarm clock.]', 0.45),
  ('Pero tuwing alas-kuwatro, may tumitilaok pa rin sa kanto.', 'Pero tuwing alas kwatro, may tumitilaok pa rin sa kanto.', 0.7),
  ('Si Mang Ben.', 'Si Mang Ben.', 0.4),
  ('Na-miss daw niya.', 'Na [miss] daw niya.', 0.5),
  ('Ikaw, sino ang alarm clock sa bahay ninyo?', 'Ikaw, sino ang [alarm clock] sa bahay ninyo?', 0.25),
  ('I-comment mo.', 'I [comment] mo.', 0.3)],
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
