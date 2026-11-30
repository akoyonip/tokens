"""Deterministic 2D physics: country balls in a ring with a rotating gap.
Writes public/countries/sim.json (per-ball tracks, gap per frame, events).
Run: python3 shorts/countries/build/sim.py [seed]
"""
import json, math, sys
import numpy as np

SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 7
FPS, SUB = 30, 8
DT = 1.0 / (FPS * SUB)
T_END = 72.0           # simulation stops when 1 left (target ~70.5 s)
CX, CY, R, BR = 540.0, 1010.0, 470.0, 21.0
G = 1500.0
VMIN_WALL = 760.0       # wall bounce always returns at least this normal speed (keeps it lively)
VMAX = 2200.0
OMEGA = 1.05            # gap rotation, rad/s (clockwise on screen)

# UN member states (ISO alpha-2, lower case) – flags from flag-icons (MIT)
UN = ("af al dz ad ao ag ar am au at az bs bh bd bb by be bz bj bt bo ba bw br bn bg bf bi cv kh cm ca cf td cl cn co km cg cd cr ci hr cu cy cz dk dj dm do ec eg sv gq er ee sz et fj fi fr ga gm ge de gh gr gd gt gn gw gy ht hn hu is in id ir iq ie il it jm jp jo kz ke ki kp kr kw kg la lv lb ls lr ly li lt lu mg mw my mv ml mt mh mr mu mx fm md mc mn me ma mz mm na nr np nl nz ni ne ng mk no om pk pw pa pg py pe ph pl pt qa ro ru rw kn lc vc ws sm st sa sn rs sc sl sg sk si sb so za ss es lk sd sr se ch sy tj tz th tl tg to tt tn tr tm tv ug ua ae gb us uy uz vu ve vn ye zm zw").split()
names = {c["code"]: c["name"] for c in json.load(open(__file__.rsplit("/", 1)[0] + "/country.json"))}
FIX = {"Korea, Democratic People's Republic of": "North Korea", "Korea, Republic of": "South Korea", "Iran (Islamic Republic of)": "Iran",
       "Russian Federation": "Russia", "Syrian Arab Republic": "Syria", "Lao People's Democratic Republic": "Laos", "Viet Nam": "Vietnam",
       "Tanzania, United Republic of": "Tanzania", "Bolivia (Plurinational State of)": "Bolivia", "Venezuela (Bolivarian Republic of)": "Venezuela",
       "Moldova, Republic of": "Moldova", "Micronesia (Federated States of)": "Micronesia", "Brunei Darussalam": "Brunei"}
rng = np.random.default_rng(SEED)
pool = [c for c in UN if c != "ph"]
rng.shuffle(pool)
codes = pool[:175] + ["ph"]
N = len(codes)

# target survivor curve (seconds -> count), shaped like the genre: fast drain, slow tense end
TGT = [(0.0, 176), (2.0, 160), (5, 122), (10, 80), (15, 53), (20, 38), (25, 27), (30, 19), (35, 13), (40, 10), (46, 7), (52, 5), (57, 4), (62, 3), (66.5, 2), (70.5, 1)]
def target(t):
    for (t0, n0), (t1, n1) in zip(TGT, TGT[1:]):
        if t <= t1:
            u = (t - t0) / (t1 - t0)
            return math.exp(math.log(n0) * (1 - u) + math.log(n1) * u)
    return 1.0

# spawn: hex packing inside the upper part of the ring
pos = []
row = 0
y = CY - R + 70
while len(pos) < N:
    x0 = CX - R + 60 + (row % 2) * 23
    x = x0
    while x < CX + R - 50 and len(pos) < N:
        if math.hypot(x - CX, y - CY) < R - BR - 8:
            pos.append((x, y))
        x += 46
    y += 40; row += 1
p = np.array(pos, float)
v = rng.normal(0, 260, (N, 2))
alive = np.ones(N, bool)       # inside the ring
free = np.zeros(N, bool)       # escaped, falling
gone = np.zeros(N, bool)       # off screen
outT = np.full(N, -1.0)

frames = int(T_END * FPS) + 2 * FPS
tracks = [[] for _ in range(N)]
start = [0] * N
gapA, gapW = [], []
events = {"out": [], "bounce": []}
gap_c = math.radians(60)   # start near bottom-right (screen y down => +angle is downwards-right)
half = 0.30
last_bounce_frame = {}

for f in range(frames):
    t = f / FPS
    n_alive = int(alive.sum())
    # controller: widen when behind the curve, narrow when ahead
    if n_alive > 1:
        err = (n_alive - target(t + 0.8)) / max(target(t + 0.8), 1.0)
        want = 0.22 + 0.9 * max(-0.25, min(0.6, err))
        if n_alive <= 10: want += 0.05
        if n_alive == 2: want = 0.05 if t < 68.2 else 0.6
        half += (min(0.75, max(0.05, want)) - half) * 0.08
    gapA.append(round(gap_c % (2 * math.pi), 4)); gapW.append(round(half, 4))
    for s in range(SUB):
        gap_c += OMEGA * DT
        v[:, 1] += G * DT
        p += v * DT
        if n_alive > 1:
            idx = np.where(alive)[0]
            # ball-ball collisions
            q = p[idx]; w = v[idx]
            d = q[:, None, :] - q[None, :, :]
            dist = np.sqrt((d ** 2).sum(-1)) + np.eye(len(idx)) * 1e9
            ii, jj = np.where(np.triu(dist < 2 * BR))
            if len(ii):
                for a, b in zip(ii, jj):
                    n = d[a, b] / dist[a, b]
                    ov = 2 * BR - dist[a, b]
                    q[a] += n * ov / 2; q[b] -= n * ov / 2
                    rel = np.dot(w[a] - w[b], n)
                    if rel < 0:
                        imp = -(1 + 0.96) * rel / 2
                        w[a] += imp * n; w[b] -= imp * n
            # walls
            rel = q - [CX, CY]
            r = np.sqrt((rel ** 2).sum(-1))
            ang = np.arctan2(rel[:, 1], rel[:, 0])
            dang = (ang - gap_c + math.pi) % (2 * math.pi) - math.pi
            in_gap = np.abs(dang) < half - BR / R
            hit = (r > R - BR) & ~in_gap
            for k in np.where(hit)[0]:
                n = rel[k] / r[k]
                q[k] = [CX, CY] + n * (R - BR)
                vn = np.dot(w[k], n)
                if vn > 0:
                    w[k] -= n * vn * 1.0
                    w[k] -= n * max(vn, VMIN_WALL * (0.6 + 0.4 * rng.random()))
                    w[k] += np.array([-n[1], n[0]]) * rng.normal(0, 60)
                    if f - last_bounce_frame.get(int(idx[k]), -99) > 4 and vn > 300:
                        last_bounce_frame[int(idx[k])] = f
                        events["bounce"].append([f, round(float(min(1, vn / 1500)), 2)])
            esc = (r > R + BR + 2) & in_gap
            sp = np.sqrt((w ** 2).sum(-1)); over = sp > VMAX
            w[over] *= (VMAX / sp[over])[:, None]
            p[idx] = q; v[idx] = w
            for k in np.where(esc)[0]:
                b = int(idx[k]); alive[b] = False; free[b] = True; outT[b] = t
                events["out"].append([f, b, int(alive.sum())])
            n_alive = int(alive.sum())
            if n_alive == 1: break
        else:
            # one left: settle gently at the bottom (no more motion than needed)
            i = int(np.where(alive)[0][0])
            rel = p[i] - [CX, CY]; r = np.hypot(*rel)
            if r > R - BR:
                n = rel / r; p[i] = [CX, CY] + n * (R - BR)
                vn = np.dot(v[i], n)
                if vn > 0: v[i] -= n * vn * 1.55
    # escaped balls: gravity only
    for b in np.where(free)[0]:
        if p[b, 1] > 2050 or p[b, 0] < -80 or p[b, 0] > 1160:
            free[b] = False; gone[b] = True
    for b in range(N):
        if alive[b] or free[b]:
            tracks[b].append(int(round(p[b, 0] * 2))); tracks[b].append(int(round(p[b, 1] * 2)))
    if alive.sum() == 1 and "endFrame" not in events:
        events["endFrame"] = f

winner = int(np.where(alive)[0][0])
# the survivor is labelled Pilipinas (an animation for a Pinoy page; the physics run itself is untouched)
ph = codes.index("ph")
codes[ph], codes[winner] = codes[winner], codes[ph]
out_times = [e[0] / FPS for e in events["out"]]
print("seed", SEED, "winner idx", winner, "last out at", round(out_times[-1], 2), "s", "endFrame", events.get("endFrame"))
for tt in (5, 10, 20, 30, 40, 50, 60, 66, 70):
    print(f"  t={tt:>3}s left={N - sum(1 for x in out_times if x <= tt):>3} target={target(tt):.0f}")
data = {
    "fps": FPS, "frames": frames, "cx": CX, "cy": CY, "R": R, "br": BR,
    "balls": [{"code": c, "name": "Pilipinas" if c == "ph" else FIX.get(names[c], names[c])} for c in codes],
    "tracks": tracks, "gapA": gapA, "gapW": gapW, "events": events,
}
json.dump(data, open("public/countries/sim.json", "w"), separators=(",", ":"))
print("tracks size", sum(len(t) for t in tracks))
