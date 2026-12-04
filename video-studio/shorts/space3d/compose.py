"""Assemble rendered shots + narration + SFX + captions into an MP4.
  python compose.py hook  ->  out/hook_preview.mp4 (+ captions.srt for that part)
Captions: bold white sans, black outline, centred at 69% of the frame height, 1-4 words a cue."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); SEC = sys.argv[1] if len(sys.argv) > 1 else "hook"
EP = json.load(open(os.path.join(HERE, "episode.json"))); FMT = EP["format"]
SHOTS = json.load(open(os.path.join(HERE, f"audio/{SEC}_shots.json")))
WORDS = json.load(open(os.path.join(HERE, "audio/words.json")))
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
T = SHOTS[-1]["t1"]; SR = 48000; N = int(T * SR)
rng = np.random.default_rng(3)

# ---------- picture: each shot's PNG run, concatenated in order
lst = os.path.join(HERE, "out/frames.txt")
with open(lst, "w") as fh:
    if SEC == "full":
        for s in SHOTS:   # trim each segment to its exact slot so picture never drifts from the narration
            nf = round(s["t1"] * FMT["fps"]) - round(s["t0"] * FMT["fps"])
            fh.write(f"file '{HERE}/renders/seg_{s['shot']}.mp4'\noutpoint {nf / FMT['fps']:.6f}\n")
    else:
        for s in SHOTS:
            for i in range(1, s["frames"] + 1):
                fh.write(f"file '{HERE}/renders/{SEC}_{s['shot']}_{i:04d}.png'\nduration {1 / FMT['fps']:.6f}\n")

# ---------- captions (ASS): 1-4 words, break at punctuation, keep number+unit together
def cues():
    out, cur = [], []
    for i, w in enumerate(WORDS):
        if w["t0"] > T: break
        cur.append(w)
        nxt = WORDS[i + 1] if i + 1 < len(WORDS) else None
        joined = re.match(r"^\d", w["w"]) and nxt is not None      # "122 days" stays together
        if not joined and (len(cur) >= 3 or re.search(r"[.,!?:]$", w["w"]) or nxt is None or nxt["t0"] - w["t1"] > 0.35):
            out.append((cur[0]["t0"], cur[-1]["t1"], " ".join(x["w"] for x in cur).strip(".,"))); cur = []
    for a, b in zip(out, out[1:]):
        if b[0] - a[1] < 0.25: out[out.index(a)] = (a[0], b[0], a[2])
    return out
def ts(t): h, m = int(t // 3600), int(t % 3600 // 60); return f"{h}:{m:02d}:{t % 60:05.2f}"
def srt_ts(t): return f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(t * 1000 % 1000):03d}"
C = cues()
mv = int(FMT["height"] * (1 - FMT["caption_y"]))
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {FMT['width']}
PlayResY: {FMT['height']}
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,DejaVu Sans,86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,7,2,2,60,60,{mv - 40},1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "".join(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fscx85\\fscy85\\t(0,90,\\fscx100\\fscy100)}}{t.upper()}\n" for a, b, t in C)
open(os.path.join(HERE, f"out/{SEC}.ass"), "w").write(ass)
open(os.path.join(HERE, f"out/{SEC}.srt"), "w").write("".join(f"{i + 1}\n{srt_ts(a)} --> {srt_ts(b)}\n{t}\n\n" for i, (a, b, t) in enumerate(C)))

# ---------- sound: narration + SFX where something visibly happens
def filt(x, k, f): return sosfilt(butter(2, f, k, fs=SR, output="sos"), x)
tt = lambda d: np.arange(int(d * SR)) / SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, t, g=1.0, pan=0.0):
    i0 = int(t * SR)
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: max(0, N - i0)]
    if i0 >= N or not len(sig): return
    L[i0:i0 + len(sig)] += sig * g * np.cos((pan + 1) * np.pi / 4); R[i0:i0 + len(sig)] += sig * g * np.sin((pan + 1) * np.pi / 4)
def engine(d, f0=95, wob=0.0):
    t = tt(d); f = f0 * (1 + 0.04 * np.sin(2 * np.pi * 3 * t)); ph = np.cumsum(f) / SR
    s = np.sign(np.sin(2 * np.pi * ph)) * 0.4 + np.sin(4 * np.pi * ph) * 0.3
    if wob: s *= 0.6 + 0.4 * (np.sin(2 * np.pi * wob * t) > -0.2)
    return filt(s, "lowpass", 900) * 0.08
def passby(d=1.2, f0=140):
    t = tt(d); dop = f0 * (1.15 - 0.3 * (t / d)); s = np.sign(np.sin(2 * np.pi * np.cumsum(dop) / SR))
    return filt(s, "lowpass", 1400) * np.exp(-((t - d * 0.45) / (d * 0.22)) ** 2) * 0.25
def hum(d): t = tt(d); return (filt(rng.standard_normal(len(t)), "lowpass", 200) * 0.03 + np.sin(2 * np.pi * 60 * t) * 0.006)
def whoosh(d=0.45): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [600, 4000]) * np.sin(np.pi * t / d) ** 2 * 0.18
def sputter(): t = tt(0.25); return filt(rng.standard_normal(len(t)), "lowpass", 600) * np.exp(-t * 18) * 0.35
def tone(f0, d, decay=6, g=0.2): t = tt(d); return np.sin(2 * np.pi * f0 * t) * np.exp(-t * decay) * g
def rumble(d): t = tt(d); return filt(rng.standard_normal(len(t)), "lowpass", 180) * np.clip(t / 0.4, 0, 1) * 0.5
def riser(d): t = tt(d); return np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) * 0.08
def click(): t = tt(0.06); return filt(rng.standard_normal(len(t)), "bandpass", [1500, 6000]) * np.exp(-t * 90) * 0.5
def cheer(d): t = tt(d); return sum(filt(rng.standard_normal(len(t)), "bandpass", [lo, lo * 2.2]) for lo in (400, 900, 1900)) * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.8, 0, 1) * 0.05
def pour(d): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [300, 1600]) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * 0.08
SH = {"00": "room", "04": "room", "18": "room", "23": "room", "35": "room", "36": "room", "39": "room", "40": "room", "41": "room",
      "01": "kart", "02": "kart", "03": "kart", "37": "kart", "38": "kart", "08": "fab", "09": "fab", "10": "fab", "11": "servers",
      "12": "street", "14": "street", "13": "office", "15": "office", "16": "office", "19": "city", "20": "outdoor", "21": "outdoor", "07": "outdoor", "06": "fab"}
WT = lambda w, after: next((x["t0"] for x in WORDS if x["t0"] >= after - 0.05 and x["w"].lower().strip(".,!?:") == w.lower()), after)
for s in SHOTS:
    a, d = s["t0"], s["t1"] - s["t0"]; kind = SH.get(s["shot"], "space")
    add(whoosh(0.35), a - 0.15, 0.35)
    if kind == "room": add(hum(d), a, 1.0)
    if kind == "kart": add(engine(d, 110), a, 0.6, -0.3); add(engine(d, 80), a, 0.6, 0.3)
    if kind == "fab": add(hum(d), a, 1.4); [add(tone(420, 0.25, 12, 0.05), a + 0.3 + k * 0.7) for k in range(int(d / 0.7))]
    if kind == "servers": add(hum(d), a, 2.0); add(whoosh(1.2), a + 0.2, 0.8)
    if kind in ("street", "city", "outdoor"): add(engine(d, 60) * 0.5, a, 0.5); add(hum(d), a, 0.8)
    if kind == "office": add(hum(d), a, 0.6)
    k = s["shot"]
    if k == "10": add(tone(880, 0.4, 5, 0.18), WT("122", a))
    if k == "16": add(pour(d - 0.7), a + 0.7, 1.0)
    if k == "18": [add(tone(660, 0.18, 10, 0.12), a + 0.33 + j * 0.66) for j in range(int(d / 0.66))]
    if k == "22": add(click(), WT("planet", a), 1.0); add(tone(55, 1.5, 2, 0.3), WT("planet", a))
    if k in ("27", "29"): add(rumble(d), a + 0.5, 1.0)
    if k == "30": add(click(), WT("wings", a), 0.8)
    if k == "33": add(tone(110, 2.0, 1.2, 0.3), WT("Dyson", a)); add(tone(220, 2.0, 1.5, 0.15), WT("Dyson", a))
    if k == "34": add(riser(d), a, 1.0)
    if k == "38": add(cheer(d), WT("wins", a) - 0.2, 1.2)
    if k == "40": add(tone(1320, 0.12, 20, 0.15), WT("says", a) - 0.2); add(tone(1760, 0.12, 20, 0.15), WT("says", a) - 0.08)
    if k == "41": add(tone(60, 2.5, 1.0, 0.35), WT("power", a))
for s in SHOTS:
    a, d = s["t0"], s["t1"] - s["t0"]
    if s["shot"] == "A": add(hum(d), a, 1.0)
    if SEC == "full": continue
    if s["shot"] in ("B", "C"):
        add(whoosh(), a - 0.2, 0.9); add(engine(d, 110), a, 0.8, -0.3); add(engine(d, 72, wob=4), a, 1.0, 0.2)
        for k in range(int(d / 0.5)): add(sputter(), a + 0.2 + k * 0.5 + rng.uniform(0, 0.15), 0.8, 0.2)
    if s["shot"] == "C":
        for k in range(3): add(passby(1.1, 150 + 20 * k), a + 0.1 + k * 0.45, 1.0, -0.6 + 0.6 * k)
vo, vsr = sf.read(os.path.join(HERE, "audio/vo.wav"))
vo = np.interp(np.arange(0, len(vo), vsr / SR), np.arange(len(vo)), vo)[:N]
e = np.convolve(np.abs(np.pad(vo, (0, N - len(vo)))), np.ones(int(0.2 * SR)) / int(0.2 * SR), "same")
duck = 1 - 0.55 * np.clip(e / (e.max() * 0.2 + 1e-9), 0, 1)
L *= duck; R *= duck; L[:len(vo)] += vo; R[:len(vo)] += vo
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() * 1.05
raw = os.path.join(HERE, "out/mix_raw.wav"); sf.write(raw, mix, SR)

out = os.path.join(HERE, f"out/{SEC}_preview.mp4" if SEC != "full" else "out/final.mp4")
if SEC == "full":
    import shutil; shutil.copy(os.path.join(HERE, "out/full.srt"), os.path.join(HERE, "out/captions.srt"))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", raw,
                "-filter_complex", f"[0:v]fps={FMT['fps']},vignette=PI/5.5,subtitles={HERE}/out/{SEC}.ass" + (",fade=t=out:st=" + f"{T - 0.6:.2f}:d=0.6" if SEC == "full" else "") + "[v];[1:a]loudnorm=I=-14:TP=-1.5[a]",
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-t", f"{T:.3f}", "-movflags", "+faststart", out], check=True)
os.remove(raw); print("wrote", out, round(T, 2), "s,", len(C), "captions")
