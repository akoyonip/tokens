"""Taglish narration with Kokoro (offline). Tagalog words use Indonesian phonemes
(same spelling-to-sound rules); English words in [brackets] use en-us.
Writes public/jun/vo_XX.wav per scene and build/narration.json with sentence + word timings."""
import json, os, re, numpy as np, soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/pnp')
K = os.path.expanduser('~/.entire-history-studio/kokoro'); k = Kokoro(K + '/kokoro-v1.0.onnx', K + '/voices-v1.0.bin')
VOICE, SPEED, SR = os.environ.get('VOICE', 'am_puck'), float(os.environ.get('SPEED', '1.0')), 24000

# Each scene: list of (display caption text, tts text, pause-after seconds)
SCENES = [
 [('Si Pat. Migs Santos.', 'Si [Patrolman] Migs Santos.', 0.3), ('Pulis. May asawa, may isang anak.', 'Pulis. May asawa, may isang anak.', 0.35), ('₱31,151 ang basic pay niya kada buwan…', '[thirty one thousand, one hundred fifty one,] ang [basic pay] niya kada buwan,', 0.3), ('pero limang libo na lang ang natitira sa payslip niya.', 'pero limang libo na lang ang natitira sa [payslip] niya.', 0.35), ("Paano nangyari 'yon?", 'Paano nangyari yon?', 0.25)],
 [('Patrolman ang ranggo ni Migs, ang entry-level na ranggo sa PNP.', '[Patrolman] ang ranggo ni Migs, ang [entry level] na ranggo sa [P N P.]', 0.3), ('Ngayong 2026, ₱31,151 ang basic pay niya.', 'Ngayong [twenty twenty six,] [thirty one thousand, one hundred fifty one,] ang [basic pay] niya.', 0.25), ('May dagdag pang subsistence allowance na ₱350 kada araw, at PERA.', 'May dagdag pang [subsistence allowance] na [three hundred fifty] kada araw, at pera.', 0.3), ('Sa unang tingin, okay na.', 'Sa unang tingin, [okay] na.', 0.3), ('Pero tatlo silang umaasa diyan: si Migs, si Misis Lea, at ang dalawang taong gulang na si Jio.', 'Pero tatlo silang umaasa diyan. Si Migs, si Misis Lea, at ang dalawang taong gulang na si Jio.', 0.3), ('Gatas, diaper, upa, pamasahe, padala sa probinsya.', 'Gatas, [diaper,] upa, pamasahe, padala sa probinsya.', 0.25)],
 [('Isang gabi, nilagnat si Jio.', 'Isang gabi, nilagnat si Jio.', 0.25), ('Kailangan ng pera, agad.', 'Kailangan nang pera, agad.', 0.3), ('Kaya nag-salary loan si Migs sa isang accredited na lending institution.', 'Kaya nag [salary loan] si Migs sa isang [accredited] na [lending institution.]', 0.25), ('Awtomatikong kaltas sa sahod.', 'Awtomatikong kaltas sa sahod.', 0.3), ('Madali. Walang pila. Hindi mo pa nga mararamdaman.', 'Madali. Walang pila. Hindi mo pa nga mararamdaman.', 0.35), ("'Yan ang bitag.", 'Yan ang bitag.', 0.3), ('Kasi kapag madali ang utang, madali ring umulit.', 'Kasi kapag madali ang utang, madali ring umulit.', 0.25)],
 [('Loan number two: pambili ng motor.', '[Loan number two.] Pambili nang motor.', 0.25), ('Loan number three: pang-renovate ng bahay.', '[Loan number three.] Pang [renovate] nang bahay.', 0.25), ('Loan number four: pambayad sa loan number one.', '[Loan number four.] Pambayad sa [loan number one.]', 0.35), ('Isa-isang nadadagdag ang kaltas, hanggang tumama sa pader: limang libong piso.', 'Isa isang nadadagdag ang kaltas, hanggang tumama sa pader. Limang libong piso.', 0.35), ("'Yan ang minimum na net take-home pay ng empleyado ng gobyerno, ayon sa General Appropriations Act.", 'Yan ang [minimum] na [net take home pay] nang empleyado nang gobyerno, ayon sa [General Appropriations Act.]', 0.3), ('Hindi na puwedeng bumaba diyan ang sahod mo, kaya wala nang bagong loan na puwedeng ikaltas sa payroll.', 'Hindi na puwedeng bumaba diyan ang sahod mo, kaya wala nang bagong [loan] na puwedeng ikaltas sa [payroll.]', 0.25)],
 [('Pero ito ang hindi alam ng marami:', 'Pero ito ang hindi alam nang marami.', 0.2), ('kapag hindi na kayang ikaltas ang buong hulog, hindi nawawala ang utang.', 'kapag hindi na kayang ikaltas ang buong hulog, hindi nawawala ang utang.', 0.3), ('Naiipon. Lumalaki.', 'Naiipon. Lumalaki.', 0.35), ("At habang nakatingin ka sa payslip na 'okay pa naman',", 'At habang nakatingin ka sa [payslip] na, [okay] pa naman,', 0.15), ('tahimik na lumalaki ang hindi mo nakikita.', 'tahimik na lumalaki ang hindi mo nakikita.', 0.25)],
 [('Dito pumapasok ang tukso: online lending app.', 'Dito pumapasok ang tukso. [Online lending app.]', 0.3), ('Mabilis ang approve, pero sobrang taas ng interes,', 'Mabilis ang [approve,] pero sobrang taas nang interes,', 0.15), ('at minsan, pati mga contacts mo, tine-text na.', 'at minsan, pati mga [contacts] mo, tine [text] na.', 0.3), ("Meron pang 'sangla-ATM', kung saan ibibigay mo ang ATM card mo bilang kolateral.", 'Meron pang sangla [A T M,] kung saan ibibigay mo ang [A T M card] mo bilang kolateral.', 0.3), ("Pareho 'yan binabalaan ng mga awtoridad.", 'Pareho yan binabalaan nang mga awtoridad.', 0.3), ('Huwag.', 'Huwag.', 0.25)],
 [('Kaya paano makaalis?', 'Kaya paano makaalis?', 0.35), ('Una: i-audit ang payslip.', 'Una. I [audit] ang [payslip.]', 0.25), ('Ilista lahat ng loan: magkano ang hulog, at kailan matatapos.', 'Ilista lahat nang [loan.] Magkano ang hulog, at kailan matatapos.', 0.2), ('Itanong sa finance unit kung may maling kaltas.', 'Itanong sa [finance unit] kung may maling kaltas.', 0.4), ('Pangalawa: huwag nang magpatong.', 'Pangalawa. Huwag nang magpatong.', 0.25), ('Kung kailangan, makipag-usap sa accredited na lender tungkol sa restructuring o consolidation,', 'Kung kailangan, makipag usap sa [accredited] na [lender] tungkol sa [restructuring] o [consolidation,]', 0.15), ('isang loan na mas mababa ang hulog, hindi sa bagong app.', 'isang [loan] na mas mababa ang hulog, hindi sa bagong [app.]', 0.4), ('Pangatlo: mag-aral at magplano.', 'Pangatlo. Mag aral at magplano.', 0.25), ('Sumali sa financial literacy seminars ng PNP,', 'Sumali sa [financial literacy seminars] nang [P N P,]', 0.15), ('gumawa ng budget kasama si misis,', 'gumawa nang [budget] kasama si misis,', 0.15), ('at magtabi kahit maliit para sa emergency fund.', 'at magtabi kahit maliit para sa [emergency fund.]', 0.3), ('Para sa susunod na lagnat ni Jio, may pera na, hindi utang.', 'Para sa susunod na lagnat ni Jio, may pera na, hindi utang.', 0.25)],
 [('Hindi kahinaan ang umutang.', 'Hindi kahinaan ang umutang.', 0.3), ('Pero dapat ikaw ang may hawak ng sahod mo, hindi ang loan.', 'Pero dapat ikaw ang may hawak nang sahod mo, hindi ang [loan.]', 0.4), ('Ikaw naman?', 'Ikaw naman?', 0.25), ('Ilan ang loan sa payslip mo? I-comment mo.', 'Ilan ang [loan] sa [payslip] mo? I [comment] mo.', 0.25)],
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
