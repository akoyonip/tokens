#!/usr/bin/env python3
"""Video preflight: the measurable half of the checklist.
usage: check.py video.mp4 [--reel | --wide] [--out DIR]
Prints PASS/WARN/FAIL per check and writes DIR/contact.jpg (one frame every ~4 s) for the human/visual half."""
import sys, os, re, json, subprocess, argparse
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--wide", action="store_true"); ap.add_argument("--out", default=None)
a = ap.parse_args(); V = a.video; OUT = a.out or os.path.join(os.path.dirname(os.path.abspath(V)), "preflight"); os.makedirs(OUT, exist_ok=True)
run = lambda *c: subprocess.run(c, capture_output=True, text=True)
res = []
def rep(level, name, msg): res.append((level, name, msg)); print(f"{level:4} {name:16} {msg}")

p = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", V).stdout)
vs = [s for s in p["streams"] if s["codec_type"] == "video"]; au = [s for s in p["streams"] if s["codec_type"] == "audio"]
dur = float(p["format"]["duration"]); size = int(p["format"]["size"]) / 1e6
v = vs[0]; w, h = v["width"], v["height"]; fps = eval(v["r_frame_rate"])
want = (1920, 1080) if a.wide else (1080, 1920)
rep("PASS" if (w, h) == want else "FAIL", "format", f"{w}x{h} (want {want[0]}x{want[1]}), {fps:.2f} fps, {v['codec_name']}/{v.get('pix_fmt')}")
rep("PASS" if v.get("pix_fmt") == "yuv420p" and v["codec_name"] == "h264" else "WARN", "codec", "h264 yuv420p plays everywhere" if v.get("pix_fmt") == "yuv420p" else "re-encode to h264 yuv420p")
rep("PASS" if fps >= 23.9 else "WARN", "fps", f"{fps:.2f}")
rep("PASS" if 5 <= dur <= (180 if not a.wide else 1800) else "WARN", "duration", f"{dur:.1f} s" + ("" if a.wide or dur <= 180 else " (long for a Reel: check the platform limit)"))
rep("PASS" if size < 95 else "WARN", "file size", f"{size:.1f} MB" + (" (>95 MB: too big for a GitHub push; raise CRF)" if size >= 95 else ""))
if not au: rep("FAIL", "audio", "no audio stream")
else:
    e = run("ffmpeg", "-nostats", "-i", V, "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    rep("PASS" if -16 <= I <= -12.5 else "WARN", "loudness", f"{I} LUFS (Reels/Shorts target -14)")
    rep("PASS" if TP <= -0.9 else "FAIL", "true peak", f"{TP} dBTP (must be ≤ -1)")
    s = run("ffmpeg", "-nostats", "-i", V, "-af", "silencedetect=n=-45dB:d=1.2", "-f", "null", "-").stderr
    sil = [(float(x), float(y)) for x, y in zip(re.findall(r"silence_start: (-?[\d.]+)", s), re.findall(r"silence_end: ([\d.]+)", s))]
    mid = [(x, y) for x, y in sil if x > 0.5 and y < dur - 0.5]
    rep("PASS" if not mid else "WARN", "dead air", "none" if not mid else ", ".join(f"{x:.1f}-{y:.1f}s" for x, y in mid))
b = run("ffmpeg", "-nostats", "-i", V, "-vf", "blackdetect=d=0.4:pix_th=0.06", "-an", "-f", "null", "-").stderr
bl = [(float(x), float(y)) for x, y in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", b)]
bad = [(x, y) for x, y in bl if x > 0.3 and y < dur - 1.5]
rep("PASS" if not bad else "WARN", "black frames", "none mid-film" if not bad else ", ".join(f"{x:.1f}-{y:.1f}s" for x, y in bad))
rep("PASS" if not bl or bl[0][0] > 0.1 else "WARN", "first frame", "picture from frame 1 (the feed thumbnail)" if not bl or bl[0][0] > 0.1 else "opens on black: the feed shows a black tile")
f = run("ffmpeg", "-nostats", "-i", V, "-vf", "freezedetect=n=0.002:d=2.5", "-an", "-f", "null", "-").stderr
fr = [(float(x), float(y)) for x, y in zip(re.findall(r"freeze_start: ([\d.]+)", f), re.findall(r"freeze_end: ([\d.]+)", f))]
rep("PASS" if not fr else "WARN", "frozen picture", "none ≥2.5 s" if not fr else ", ".join(f"{x:.1f}-{y:.1f}s" for x, y in fr) + " (fine if it is a deliberate hold)")
step = max(2.0, dur / 30)
run("ffmpeg", "-v", "error", "-y", "-i", V, "-vf", f"fps=1/{step:.2f},scale={216 if not a.wide else 384}:-2,tile=6x5", "-frames:v", "1", os.path.join(OUT, "contact.jpg"))
run("ffmpeg", "-v", "error", "-y", "-ss", "0", "-i", V, "-frames:v", "1", os.path.join(OUT, "frame0.jpg"))
n = {k: sum(1 for r in res if r[0] == k) for k in ("PASS", "WARN", "FAIL")}
print(f"\n{n['PASS']} pass · {n['WARN']} warn · {n['FAIL']} fail   → look at {OUT}/contact.jpg and frame0.jpg for the visual checks in SKILL.md")
sys.exit(1 if n["FAIL"] else 0)
