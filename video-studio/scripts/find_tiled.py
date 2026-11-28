# Flags frames whose image repeats vertically every 1/5 of the height (tiled-capture glitch).
import subprocess, sys, numpy as np
W, H = 108, 192
p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
fr = np.frombuffer(p, np.uint8).reshape(-1, H, W).astype(float)
bad = []
for i, f in enumerate(fr):
    a, b = f[2:36], f[40:74]  # rows ~1/5 apart
    if f.std() > 8 and np.abs(a - b).mean() < 6 and np.abs(f[2:36] - f[78:112]).mean() < 6: bad.append(i)
print(len(fr), "frames;", len(bad), "tiled:", bad[:40], "..." if len(bad) > 40 else "")
