"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/sangla')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_puck'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [('Tuwing sweldo, hindi si Migs ang unang nagwi-withdraw sa sarili niyang ATM.', 'Tuwing sweldo, hindi si Migs ang unang nag [withdraw] sa sarili niyang [A T M.]', 0.35), ('Ibang tao.', 'Ibang tao.', 0.3), ('At may PIN pa siya.', 'At may [pin] pa siya.', 0.35), ("Paano nangyari 'yon?", 'Paano nangyari yon?', 0.25)],
 [('Kapos si Migs ngayong buwan.', 'Kapos si Migs ngayong buwan.', 0.25), ('Kailangan ni Jio ng gamot, may bayarin pa sa bahay.', 'Kailangan ni Jio nang gamot, may bayarin pa sa bahay.', 0.3), ('Tapos may kakilala na nag-alok:', 'Tapos may kakilala na nag alok.', 0.25), ('"Pautangin kita, ngayon din. Walang papeles."', 'Pautangin kita, ngayon din. Walang papeles.', 0.2), ('"Iwan mo lang sa akin ang ATM mo, at ang PIN."', 'Iwan mo lang sa akin ang [A T M] mo, at ang [pin.]', 0.35), ('Ang tawag dito: sangla-ATM.', 'Ang tawag dito. Sangla [A T M.]', 0.25)],
 [('Pagdating ng sweldo, siya na ang nauunang mag-withdraw.', 'Pagdating nang sweldo, siya na ang nauunang mag [withdraw.]', 0.25), ('Ibabawas ang hulog at ang interes.', 'Ibabawas ang hulog at ang interes.', 0.25), ("Ang matitira, ibibigay sa'yo sa sobre.", 'Ang matitira, ibibigay sa iyo sa sobre.', 0.3), ('Hindi mo alam kung magkano talaga ang na-withdraw.', 'Hindi mo alam kung magkano talaga ang na [withdraw.]', 0.2), ('Hindi mo makita ang balance mo.', 'Hindi mo makita ang [balance] mo.', 0.3), ('At kapag kinapos ka ulit, siya rin ang lalapitan mo.', 'At kapag kinapos ka ulit, siya rin ang lalapitan mo.', 0.3), ('Kaya hindi natatapos.', 'Kaya hindi natatapos.', 0.25)],
 [('Binabalaan ito ng Bangko Sentral ng Pilipinas.', 'Binabalaan ito nang Bangko Sentral nang Pilipinas.', 0.3), ('Ayon sa BSP, puwedeng mag-withdraw ang nagpautang nang higit pa sa utang mo.', 'Ayon sa [B S P,] puwedeng mag [withdraw] ang nagpautang nang higit pa sa utang mo.', 0.25), ('Delikado sa identity theft, at sa sobrang taas na interes.', 'Delikado sa [identity theft,] at sa sobrang taas na interes.', 0.25), ('Kadalasan, walang pormal na kontrata, kaya mahirap magreklamo.', 'Kadalasan, walang pormal na kontrata, kaya mahirap magreklamo.', 0.35), ('Hindi man ito diretsong ilegal, malinaw ang payo:', 'Hindi man ito diretsong ilegal, malinaw ang payo.', 0.2), ('huwag isangla ang ATM card at PIN mo.', 'huwag isangla ang [A T M card] at [pin] mo.', 0.25)],
 [('Ang problema, nasa kanya ang card mo.', 'Ang problema, nasa kanya ang [card] mo.', 0.25), ('Siya ang may kontrol sa sweldo mo, hindi ikaw.', 'Siya ang may kontrol sa sweldo mo, hindi ikaw.', 0.35), ('At habang tumatagal, lumalaki ang tingin mong utang,', 'At habang tumatagal, lumalaki ang tingin mong utang,', 0.15), ('pero hindi mo alam kung magkano na talaga.', 'pero hindi mo alam kung magkano na talaga.', 0.25)],
 [('Kung nasa ganitong sitwasyon ka, may paraan.', 'Kung nasa ganitong sitwasyon ka, may paraan.', 0.35), ('Una: i-dokumento ang lahat.', 'Una. I dokumento ang lahat.', 0.2), ('Ilista ang bawat bayad, kunan ng litrato ang resibo at mga mensahe.', 'Ilista ang bawat bayad, kunan nang litrato ang resibo at mga mensahe.', 0.4), ('Pangalawa: tumawag sa bangko mo.', 'Pangalawa. Tumawag sa bangko mo.', 0.2), ('I-block o palitan ang card at PIN, at humingi ng bagong card.', 'I [block] o palitan ang [card] at [pin,] at humingi nang bagong [card.]', 0.25), ('Kausapin ang nagpautang para sa nakasulat na payment plan,', 'Kausapin ang nagpautang para sa nakasulat na [payment plan,]', 0.15), ('dahil may utang ka pa rin, pero sa tamang paraan na babayaran.', 'dahil may utang ka pa rin, pero sa tamang paraan na babayaran.', 0.4), ('Pangatlo: alamin kung rehistrado sa SEC ang nagpautang.', 'Pangatlo. Alamin kung rehistrado sa [S E C] ang nagpautang.', 0.25), ('Kung hindi, o kung abusado ang singil, puwede mo itong i-report sa SEC.', 'Kung hindi, o kung abusado ang singil, puwede mo itong i [report] sa [S E C.]', 0.35), ('At kung kailangan mo ng pang-refinance,', 'At kung kailangan mo nang pang [refinance,]', 0.15), ('lumapit sa regulated na lender o sa accredited na kooperatiba, at kausapin ang finance unit mo.', 'lumapit sa [regulated] na [lender] o sa [accredited] na kooperatiba, at kausapin ang [finance unit] mo.', 0.25)],
 [("Ang ATM card mo, para sa'yo.", 'Ang [A T M card] mo, para sa iyo.', 0.25), ('Hindi pang-sangla.', 'Hindi pang sangla.', 0.4), ('Ikaw naman?', 'Ikaw naman?', 0.25), ('May kakilala ka bang naka-sangla ang ATM?', 'May kakilala ka bang naka sangla ang [A T M?]', 0.25), ("I-share mo 'to sa kanya.", 'I [share] mo ito sa kanya.', 0.25)],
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
