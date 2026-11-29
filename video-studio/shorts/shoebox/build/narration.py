"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/shoebox')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_puck'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [('Noong taong 2000, isang pitong taong gulang na batang lalaki sa Idaho, Amerika, ang nag-impake ng regalo sa isang shoebox.', 'Noong taong dalawang libo, isang pitong taong gulang na batang lalaki sa [Idaho,] Amerika, ang nag impake nang regalo sa isang [shoebox.]', 0.35),
  ('Hindi niya alam, ang kahong iyon pala ang magdadala sa kanya sa magiging asawa niya.', 'Hindi niya alam, ang kahong iyon pala ang magdadala sa kanya sa magiging asawa niya.', 0.3)],
 [('Tyrel Wolfe ang pangalan niya.', '[Tyrel Wolfe] ang pangalan niya.', 0.3),
  ('Kasama ang mga magulang, nilagyan niya ang kahon ng gamit sa eskuwela, toiletries, at maliliit na laruan.', 'Kasama ang mga magulang, nilagyan niya ang kahon nang gamit sa eskwela, [toiletries,] at maliliit na laruan.', 0.3),
  ('Isinama rin niya ang litrato niya, nakasuot ng pang-cowboy, at ang address nila.', 'Isinama rin niya ang litrato niya, nakasuot nang pang [cowboy,] at ang [address] nila.', 0.3)],
 [('Libu-libong milya ang layo, sa Quezon City, natanggap ito ng isang batang babae sa graduation ng Vacation Bible School.', 'Libu libong milya ang layo, sa Kesón Siti, natanggap ito nang isang batang babae sa [graduation] nang [Vacation Bible School.]', 0.3),
  ('Joana Marchan ang pangalan niya.', 'Juana Marchan ang pangalan niya.', 0.3),
  ('Sumulat siya ng pasasalamat.', 'Sumulat siya nang pasasalamat.', 0.25),
  ('Pero ayon sa mga ulat, hindi ito nakarating.', 'Pero ayon sa mga ulat, hindi ito nakarating.', 0.3),
  ('Kaya itinago na lang niya ang litrato at ang address.', 'Kaya itinago na lang niya ang litrato at ang [address.]', 0.3)],
 [('At hindi lang si Joana ang nabago ng kahong iyon.', 'At hindi lang si Juana ang nabago nang kahong iyon.', 0.3),
  ('Ayon sa kanilang kuwento, ang tatay niya, makalipas ang araw na iyon, ay naging pastor.', 'Ayon sa kanilang kwento, ang tatay niya, makalipas ang araw na iyon, ay naging pastor.', 0.3)],
 [('Lumipas ang siyam na taon.', 'Lumipas ang siyam na taon.', 0.3),
  ('Hinanap ni Joana sa Facebook ang pangalan sa likod ng litrato.', 'Hinanap ni Juana sa [Facebook] ang pangalan sa likod nang litrato.', 0.25),
  ('Isang resulta lang, sa Idaho.', 'Isang resulta lang, sa [Idaho.]', 0.3),
  ('Nag-send siya ng friend request.', 'Nag [send] siya nang [friend request.]', 0.3),
  ('Pero hindi ito pinansin ni Tyrel.', 'Pero hindi ito pinansin ni [Tyrel.]', 0.25),
  ('Hindi niya kilala ang pangalan.', 'Hindi niya kilala ang pangalan.', 0.3)],
 [('Pagkalipas ng dalawang taon, sinubukan ulit ni Joana.', 'Pagkalipas nang dalawang taon, sinubukan ulit ni Juana.', 0.3),
  ('Sa pagkakataong ito, nagtanong si Tyrel: paano mo ako nakilala?', 'Sa pagkakataong ito, nagtanong si [Tyrel.] Paano mo ako nakilala?', 0.3),
  ('Doon nagsimula ang lahat.', 'Doon nagsimula ang lahat.', 0.25),
  ('Mga mensahe, video call, at isang lumang litrato ng batang cowboy.', 'Mga mensahe, [video call,] at isang lumang litrato nang batang [cowboy.]', 0.3)],
 [('Noong 2013, lumipad si Tyrel papuntang Maynila para makilala si Joana at ang pamilya niya.', 'Noong dalawang libo at labing tatlo, lumipad si [Tyrel] papuntang Maynila para makilala si Juana at ang pamilya niya.', 0.3),
  ('At bago umuwi, hiningi niya sa tatay ni Joana ang pahintulot na pakasalan ang anak nito.', 'At bago umuwi, hiningi niya sa tatay ni Juana ang pahintulot na pakasalan ang anak nito.', 0.3)],
 [('Oktubre 5, 2014, ikinasal sila sa rantso ng pamilya Wolfe sa Idaho.', 'Oktubre singko, dalawang libo at labing apat, ikinasal sila sa rantso nang pamilya [Wolfe] sa [Idaho.]', 0.3),
  ('Labing-apat na taon matapos ang isang shoebox.', 'Labing apat na taon matapos ang isang [shoebox.]', 0.35),
  ('Ang hiling nila sa mga bisita: magdala ng shoebox para sa ibang bata.', 'Ang hiling nila sa mga bisita. Magdala nang [shoebox] para sa ibang bata.', 0.3),
  ('At hanggang ngayon, tuwing Pasko, nag-iimpake pa rin sila ng shoebox, kasama ang sulat na nagkukuwento ng kanilang istorya.', 'At hanggang ngayon, tuwing Pasko, nag iimpake pa rin sila nang [shoebox,] kasama ang sulat na nagkukwento nang kanilang istorya.', 0.35),
  ('Ikaw, anong maliit na regalo ang naibigay mo na baka nagbago ng buhay ng iba?', 'Ikaw, anong maliit na regalo ang naibigay mo na baka nagbago nang buhay nang iba?', 0.25),
  ("I-comment mo.", 'I [comment] mo.', 0.3)],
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
