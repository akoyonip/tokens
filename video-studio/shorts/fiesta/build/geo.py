"""Province polygons -> projected SVG paths (map units: 100 px per degree of latitude).
Writes src/fiesta/map.json. Data: faeldon/philippines-json-maps (MIT), PSGC 2026-3q boundaries.
"""
import glob, json, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from festivals import F, JOIN

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
LAT0, LON0, K = 12.5, 121.8, 100.0
CL = math.cos(math.radians(LAT0))


def proj(lon, lat):
    return ((lon - LON0) * CL * K, -(lat - LAT0) * K)


feats = {}
for f in glob.glob(os.path.join(HERE, "geo/*.json")):
    for ft in json.load(open(f))["features"]:
        name = ft["properties"]["adm2_en"]
        if name.startswith("NCR"):
            name = "NCR"
        g = ft["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        feats.setdefault(name, []).extend(polys)

out, order = [], [p for p, *_ in F]
missing = [p for p in order if p not in feats]
assert not missing, missing
extra = [n for n in feats if n not in order and n not in JOIN]
assert not extra, extra


def path_and_stats(polys):
    d, area, cx, cy = [], 0.0, 0.0, 0.0
    xs, ys = [], []
    for poly in polys:
        for ri, ring in enumerate(poly):
            pts = [proj(*pt[:2]) for pt in ring]
            # drop near-duplicate points (< 0.15 map px)
            keep = [pts[0]]
            for p in pts[1:]:
                if abs(p[0] - keep[-1][0]) + abs(p[1] - keep[-1][1]) > 0.15:
                    keep.append(p)
            if len(keep) < 3:
                continue
            d.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in keep) + "Z")
            if ri == 0:
                a = 0.0; sx = sy = 0.0
                for (x0, y0), (x1, y1) in zip(keep, keep[1:] + keep[:1]):
                    c = x0 * y1 - x1 * y0; a += c; sx += (x0 + x1) * c; sy += (y0 + y1) * c
                a /= 2
                if abs(a) > 1e-6:
                    area += abs(a); cx += sx / (6 * a) * abs(a); cy += sy / (6 * a) * abs(a)
                xs += [p[0] for p in keep]; ys += [p[1] for p in keep]
    return "".join(d), area, (cx / area, cy / area), (min(xs), min(ys), max(xs), max(ys))


def biggest_poly_centroid(polys):
    """label anchor: centroid of the largest single polygon (keeps labels off the sea for island provinces)"""
    best = None
    for poly in polys:
        _, a, c, _ = path_and_stats([poly])
        if best is None or a > best[0]:
            best = (a, c)
    return best[1]


for i, (prov, fest, town, tts) in enumerate(F):
    polys = list(feats[prov])
    join = [k for k, v in JOIN.items() if v == prov]
    d, area, c, bb = path_and_stats(polys)
    jd = "".join(path_and_stats(feats[j])[0] for j in join)
    anchor = biggest_poly_centroid(polys)
    out.append({"i": i, "prov": prov, "fest": fest, "town": town, "d": d + jd,
                "c": [round(anchor[0], 1), round(anchor[1], 1)], "bb": [round(v, 1) for v in bb],
                "area": round(area)})

allx = [v for o in out for v in (o["bb"][0], o["bb"][2])]
ally = [v for o in out for v in (o["bb"][1], o["bb"][3])]
meta = {"lat0": LAT0, "lon0": LON0, "k": K, "bounds": [min(allx), min(ally), max(allx), max(ally)]}
json.dump({"meta": meta, "provinces": out}, open(os.path.join(ROOT, "src/fiesta/map.json"), "w"), separators=(",", ":"))
print(len(out), "provinces; bounds", [round(v) for v in meta["bounds"]],
      "size KB", os.path.getsize(os.path.join(ROOT, "src/fiesta/map.json")) // 1024)
