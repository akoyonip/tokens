"""Turns the ElevenLabs takes (public/aspin/chN_<take>.mp3) into vo_0N.wav + narration.json.
Sentence timings come from the real pauses in each take; word timings are spread within each sentence."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../../public/parrot-tl')
TAKES = os.environ.get('TAKES', 'aaaaaa')  # one letter per chapter
CH = [
 ["Tuwing alas-sais ng umaga, may sinisigaw si Kiko na pangalang walang nakakakilala sa bahay na ito.", "Ramon!"],
 ["Inampon ng pamilya Dela Cruz si Kiko mula sa isang rescue center, tatlong buwan na ang nakalipas.", "Dumating siya na may kulungan, isang supot ng buto, at isang salita."],
 ["Tapos, dumating ang mga palatandaan.", "Tuwing hapon, sumisipol siya ng isang lumang kanta ng pag-ibig.", "Tuwing may aalis, sinasabi niya, ingat ka, Ramon.", "At tuwing gabi: good night, mahal."],
 ["Kaya tinawagan ni Ana ang rescue center.", "Ang unang may-ari ni Kiko: si Lola Celia, walumpu't dalawang taong gulang.", "Pumanaw ang asawa niyang si Ramon noong isang taon, at bawal ang alagang hayop sa bago niyang apartment.", "Sa loob ng tatlumpung taon, binabati ni Ramon si Kiko tuwing umaga.", "At hindi tumigil si Kiko sa pagbati pabalik."],
 ["Nang Linggong iyon, kumatok sila sa pinto niya.", "Tinitigan siya ni Kiko, at sinipol ang kanta ng pag-ibig."],
 ["Ngayon, binibisita ni Kiko si Lola Celia tuwing Linggo.", "At tuwing alas-sais ng umaga, kapag tinatawag niya si Ramon, si Lola na ang sumasagot.", "Ikaw, sino kaya ang tatawagin ng alaga mo?", "I-comment mo sa ibaba."],
]
SR = 24000
CUTS = {1: [1]}  # manual sentence cut (gap index) where the largest-gap rule picks a mid-sentence pause
def load(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def speech_spans(a, thr_db=-38, min_gap=0.22):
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
for ci, sents in enumerate(CH):
    a = load(os.path.join(PUB, f'ch{ci + 1}_{TAKES[ci]}.mp3'))
    spans = speech_spans(a)
    s0, s1 = spans[0][0], spans[-1][1]
    a = a[max(0, int((s0 - 0.08) * SR)): int((s1 + 0.25) * SR)]
    spans = [[x - s0 + 0.08, y - s0 + 0.08] for x, y in speech_spans(a)]
    # group speech spans into len(sents) sentences: cut at the largest gaps
    gaps = sorted(range(len(spans) - 1), key=lambda k: spans[k + 1][0] - spans[k][1], reverse=True)[:len(sents) - 1]
    cuts = sorted(CUTS.get(ci + 1, gaps)); groups, st = [], 0
    for c in cuts: groups.append((spans[st][0], spans[c][1])); st = c + 1
    groups.append((spans[st][0], spans[-1][1]))
    if len(groups) != len(sents):  # fallback: proportional over whole take
        tot = sum(sum(wts(w) for w in s.split()) for s in sents); t = spans[0][0]; L = spans[-1][1] - spans[0][0]; groups = []
        for s in sents: d = L * sum(wts(w) for w in s.split()) / tot; groups.append((t, t + d)); t += d
    out = []
    for (g0, g1), s in zip(groups, sents):
        ws = s.split(); w = np.array([wts(x) for x in ws]); e = g0 + np.concatenate([[0], np.cumsum(w) / w.sum()]) * (g1 - g0)
        out.append({'text': s, 'start': g0, 'end': g1, 'words': [{'text': x, 'start': e[k], 'end': e[k + 1]} for k, x in enumerate(ws)]})
    sf.write(os.path.join(PUB, f'vo_{ci + 1:02d}.wav'), a, SR)
    data.append({'scene': ci + 1, 'duration': len(a) / SR, 'sentences': out})
    print(f"ch{ci + 1}: {len(a) / SR:.2f}s, {len(spans)} speech spans -> {len(sents)} sentences")
json.dump(data, open(os.path.join(HERE, 'narration.json'), 'w'), indent=1, ensure_ascii=False)
