"""Original satellite-style texture of the Philippines from the PSGC province polygons (MIT data, see fiesta/build/geo).
Same projection as src/fiesta/map.json: x=(lon-121.8)*cos(12.5deg)*100, y=-(lat-12.5)*100. Writes public/ph24/map.jpg + src/ph24/mapmeta.json"""
import glob, json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
LAT0, LON0, K = 12.5, 121.8, 100.0; CL = math.cos(math.radians(LAT0))
PXU = 3.2                                   # pixels per map unit
LONA, LONB, LATA, LATB = 115.2, 128.6, 3.6, 21.9
x0, x1 = (LONA - LON0) * CL * K, (LONB - LON0) * CL * K; y0, y1 = -(LATB - LAT0) * K, -(LATA - LAT0) * K
W, H = int((x1 - x0) * PXU), int((y1 - y0) * PXU)
print("raster", W, H)
mask = Image.new("L", (W, H), 0); dr = ImageDraw.Draw(mask)
for f in glob.glob(os.path.join(ROOT, "shorts/fiesta/build/geo/*.json")):
    for ft in json.load(open(f))["features"]:
        g = ft["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for poly in polys:
            for ri, ring in enumerate(poly):
                pts = [(((lon - LON0) * CL * K - x0) * PXU, (-(lat - LAT0) * K - y0) * PXU) for lon, lat, *_ in ring]
                if len(pts) > 2: dr.polygon(pts, fill=255 if ri == 0 else 0)
m = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
rng = np.random.default_rng(42)
def fbm(oct=7, base=6, pers=0.55, seed=0):
    r = np.random.default_rng(seed); out = np.zeros((H, W), np.float32); amp = 1; tot = 0
    for o in range(oct):
        n = base * 2 ** o; gh, gw = max(2, int(n * H / max(W, H))), max(2, int(n * W / max(W, H)))
        g = r.random((gh, gw)).astype(np.float32)
        up = np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), np.float32)
        out += up * amp; tot += amp; amp *= pers
    return out / tot
land = m > 0.5
dist_sea = ndimage.distance_transform_edt(~land) / PXU      # map units from coast (sea side)
dist_land = ndimage.distance_transform_edt(land) / PXU      # inland distance
e = fbm(8, 5, 0.55, 1)
elev = np.clip((e - 0.35) * 1.6 + np.clip(dist_land / 60, 0, 1) * 0.55, 0, 1)
# land colours: lowland green -> forest -> highland brown, with dry tan patches
lowg = np.array([92, 118, 62]); forest = np.array([46, 72, 40]); high = np.array([112, 98, 70]); tan = np.array([150, 136, 96])
t1 = np.clip(elev * 1.6, 0, 1)[..., None]; t2 = np.clip((elev - 0.6) * 2.5, 0, 1)[..., None]
col = lowg * (1 - t1) + forest * t1; col = col * (1 - t2) + high * t2
dry = np.clip((fbm(6, 9, 0.5, 3) - 0.62) * 4, 0, 1)[..., None] * 0.5
col = col * (1 - dry) + tan * dry
# hillshade
gy, gx = np.gradient(elev * 60)
shade = np.clip(0.75 + (-gx * 0.6 - gy * 0.8) * 0.9, 0.45, 1.25)[..., None]
col = col * shade * (0.9 + 0.2 * fbm(5, 40, 0.5, 5)[..., None])
# sea: shallow turquoise near coast -> deep navy
shallow = np.array([46, 120, 150]); mid = np.array([22, 62, 120]); deep = np.array([8, 22, 60])
ds = dist_sea[..., None]
sea = shallow * np.exp(-ds / 6) + mid * (1 - np.exp(-ds / 6)) * np.exp(-ds / 60) + deep * (1 - np.exp(-ds / 60))
sea = sea * (0.92 + 0.12 * fbm(5, 12, 0.5, 7)[..., None])
img = sea * (1 - m[..., None]) + col * m[..., None]
# coast highlight line
coast = np.clip(1 - np.abs(dist_sea - 0.6) / 0.8, 0, 1) * (~land)
img = img + coast[..., None] * np.array([40, 60, 50]) * 0.6
# thin clouds
c = np.clip((fbm(7, 4, 0.6, 11) - 0.58) * 3.2, 0, 1) * (0.55 + 0.45 * fbm(5, 25, 0.5, 13))
img = img * (1 - c[..., None] * 0.75) + np.array([236, 238, 240]) * c[..., None] * 0.75
img = np.clip(img, 0, 255).astype(np.uint8)
Image.fromarray(img).save(os.path.join(ROOT, "public/ph24/map.jpg"), quality=86)
json.dump({"x0": x0, "y0": y0, "pxu": PXU, "w": W, "h": H}, open(os.path.join(ROOT, "src/ph24/mapmeta.json"), "w"))
Image.fromarray(img).resize((W // 8, H // 8)).save(os.path.join(HERE, "map_preview.jpg"))
print("ok", os.path.getsize(os.path.join(ROOT, "public/ph24/map.jpg")) // 1024, "KB")
