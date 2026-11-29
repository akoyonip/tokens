"""Turns the ElevenLabs takes (public/aspin/chN_<take>.mp3) into vo_0N.wav + narration.json.
Sentence timings come from the real pauses in each take; word timings are spread within each sentence."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/rosas')
TAKES = os.environ.get('TAKES', 'aaaaaa')  # one letter per chapter
CH = [
 ["Tuwing Linggo, alas-otso ng umaga, bumibili si Lolo Andres ng isang pulang rosas.", "Isa lang.", "Palagi."],
 ["Si Liza ang may-ari ng maliit na flower shop sa kanto.", "Limang taon na niyang binebentahan si Lolo.", "Hindi siya nagtatanong.", "Alam na niya kung para kanino iyon: sa yumaong asawa."],
 ["Pero may mga bagay na hindi tugma.", "Hindi siya bumibili ng kandila.", "Lagi siyang nakaplantsa, mabango, at suklay na suklay ang buhok.", "At bago umalis, lagi niyang binubulong:", "\"Magandang umaga, binibini. Ako si Andres.\""],
 ["Isang Linggo, naiwan ni Lolo ang wallet niya sa counter.", "Hinabol siya ni Liza.", "Pero hindi siya papunta sa sementeryo.", "Pumasok siya sa isang maliit na bahay, na puno ng rosas ang bakod."],
 ["Sa bintana, nakita ni Liza si Lola Elena.", "Buhay.", "May Alzheimer's siya, at hindi na niya kilala ang sarili niyang asawa.", "Kaya tuwing Linggo, nagpapakilala si Lolo, na parang unang beses.", "\"Magandang umaga, binibini. Ako si Andres. Para sa'yo ito.\"", "Ngumiti si Lola.", "\"Ang guwapo mo naman. May asawa ka na ba?\"", "\"Meron,\" sagot ni Lolo.", "\"Ikaw.\""],
 ["Limampung taon na silang kasal.", "Pero tuwing Linggo, nililigawan siya ulit ni Lolo.", "At tuwing Linggo, oo ulit ang sagot niya.", "Ngayon, tuwing Linggo, may nakahanda nang isang rosas sa counter ni Liza.", "Libre.", "Ikaw, hanggang kailan mo kayang manligaw?", "I-comment mo sa ibaba."],
]
SR = 24000
CUTS = {}  # manual sentence cut (gap index) where the largest-gap rule picks a mid-sentence pause
def load(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def speech_spans(a, thr_db=-38, min_gap=0.12):
    hop = int(0.01 * SR); fr = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2) + 1e-12) for i in range(0, len(a) - hop, hop)])
    on = 20 * np.log10(fr) > thr_db; spans = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            spans.append([i / 100, j / 100]); i = j
        else: i += 1
    merged = []
    for s in spans:
        if merged and s[0] - merged[-1][1] < min_gap: merged[-1][1] = s[1]
        else: merged.append(s)
    return [s for s in merged if s[1] - s[0] > 0.08]
def wts(w): return len(re.sub(r"[^\w]", '', w)) + 1.5
data = []
# word timings come from ElevenLabs Scribe transcripts of each take (words{N}.json, relative to the raw mp3)
for ci, sents in enumerate(CH):
    a = load(os.path.join(PUB, f'ch{ci + 1}_{TAKES[ci]}.mp3'))
    tw = [w for w in json.load(open(os.path.join(HERE, f'words{ci + 1}.json')))['words'] if w.get('type', 'word') == 'word']
    toks = [w for x in sents for w in x.split()]
    assert len(tw) == len(toks), (ci + 1, len(tw), len(toks))
    spans = speech_spans(a); s0 = max(0.0, min(spans[0][0], tw[0]['start']) - 0.08); s1 = max(spans[-1][1], tw[-1]['end'])
    a = a[int(s0 * SR): int((s1 + 0.25) * SR)]
    out, k = [], 0
    for x in sents:
        ws = x.split(); seg = tw[k:k + len(ws)]; k += len(ws)
        words = [{'text': t, 'start': w['start'] - s0, 'end': w['end'] - s0} for t, w in zip(ws, seg)]
        out.append({'text': x, 'start': words[0]['start'], 'end': words[-1]['end'], 'words': words})
    sf.write(os.path.join(PUB, f'vo_{ci + 1:02d}.wav'), a, SR)
    data.append({'scene': ci + 1, 'duration': len(a) / SR, 'sentences': out})
    print(f"ch{ci + 1}: {len(a) / SR:.2f}s, {len(tw)} words")
json.dump(data, open(os.path.join(HERE, 'narration.json'), 'w'), indent=1, ensure_ascii=False)
