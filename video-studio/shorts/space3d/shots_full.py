# All shots of the full episode. exec()'d by build.py (shares its helpers).
# One Blender scene per shot; shot k runs from its line's start (minus a lead) to the next shot.
import random

def bounds():
    L = LINES; out = []
    starts = [0.0] + [l["start"] - 0.12 for l in L[1:]]
    for i in range(len(L)):
        t0 = starts[i]; t1 = starts[i + 1] if i + 1 < len(L) else L[-1]["end"] + 1.6
        out.append((t0, t1))
    return out

# ------------------------------------------------------------------ reusable bits
def rex_char(coll, scale=1.0): return character(coll, "rex", "4d535e", "quiff", "2a2420", "rocket_pin", scale)
def dana_char(coll, scale=1.0): return character(coll, "dana", "1f9e95", "bob", "15161a", "glasses", scale)
def worker(coll, name, outfit, hair="cap", scale=1.0, hair_col="2b2622"): return character(coll, name, outfit, hair, hair_col, None, scale)
def cam_move(cam, tgt, n, p0, p1, l0, l1, lin=False):
    key(cam, 1, location=Vector(p0)); key(cam, n, location=Vector(p1)); key(tgt, 1, location=Vector(l0)); key(tgt, n, location=Vector(l1))
    for o in (cam, tgt):
        for fc in o.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = "LINEAR" if lin else "BEZIER"
def show_between(o, f_on, f_off=None):
    o.hide_render = True; o.keyframe_insert("hide_render", frame=max(1, f_on - 1))
    o.hide_render = False; o.keyframe_insert("hide_render", frame=f_on)
    if f_off:
        o.hide_render = True; o.keyframe_insert("hide_render", frame=f_off)
    o.hide_render = f_on > 1
def pop_in(o, f, s=1.0):
    key(o, max(1, f - 1), scale=Vector((0.001, 0.001, 0.001))); key(o, f + 5, scale=Vector((s * 1.12,) * 3)); key(o, f + 9, scale=Vector((s,) * 3))
def emit_key(m, frame, val):
    b = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]; b.default_value = val; b.keyframe_insert("default_value", frame=frame)
def smile(ch, frame, big=False):
    m = ch["mouth"]
    key(m, frame - 3, scale=m.scale.copy(), rotation_euler=m.rotation_euler.copy())
    key(m, frame + 6, scale=Vector((m.scale.x * (1.5 if big else 1.25), m.scale.y, m.scale.z * (2.2 if big else 1.0))), rotation_euler=Euler((0, 0, 0)))
def surprised(ch, frame):
    for e in ch["eyes"]: key(e, frame - 3, scale=e.scale.copy()); key(e, frame + 5, scale=Vector((e.scale.x * 1.5, e.scale.y, e.scale.z * 1.6)))
    for b in ch["brows"]: key(b, frame - 3, location=b.location.copy()); key(b, frame + 5, location=Vector((b.location.x, b.location.y, b.location.z + 0.08)))
    m = ch["mouth"]; key(m, frame - 3, scale=m.scale.copy()); key(m, frame + 5, scale=Vector((m.scale.x * 0.8, m.scale.y, m.scale.z * 4.5)))
def glance(ch, frame, ang=0.5, hold=40):
    h = ch["face"]
    key(h, frame - 4, location=h.location.copy()); key(h, frame + 3, location=h.location + Vector((ang * 0.08, 0, 0)))
    key(h, frame + hold, location=h.location + Vector((ang * 0.08, 0, 0))); key(h, frame + hold + 6, location=h.location.copy())
def room_scene(name, n, step, rex_at=(0, -1.2, 0), dana_at=None, rex_rot=0.12):
    sc, coll = new_scene(name, n)
    globe, ring = command_room(coll, step)
    key(ring, 1, rotation_euler=Euler((1.25, 0.25, 0))); key(ring, n, rotation_euler=Euler((1.25, 0.25, 0.012 * n)))
    rex = rex_char(coll); rex["root"].location = rex_at; rex["root"].rotation_euler = (0, 0, rex_rot)
    dana = None
    if dana_at:
        dana = dana_char(coll); dana["root"].location = dana_at; dana["root"].rotation_euler = (0, 0, -0.3)
    light(coll, "AREA", (-1.5, -3.5, 2.6), 180, (1, 0.93, 0.85), 2, (0.9, 0, -0.4))
    return sc, coll, rex, dana
def ground(coll, col, size=60, rough=0.9): return prim("plane", coll, (0, 0, 0), (size, size, 1), m=mat("g_" + col, hexc(col), rough=rough))
def box(coll, loc, dims, col, bevel=0.04, emit=0.0): return prim("cube", coll, loc, (dims[0] / 2, dims[1] / 2, dims[2] / 2), m=mat("b_" + col + str(emit), hexc(col), emit=emit), bevel=bevel)
def sign(coll, s, loc, size, col="ffffff", emit=1.0, rot=(math.pi / 2, 0, 0)): return text3d(coll, s, loc, size, mat("s_" + col + str(emit), hexc(col), emit=emit), rot=rot)
def chip_obj(coll, loc, s=1.0):
    root = empty(coll, "chip", loc)
    b = box(coll, loc, (1.0 * s, 1.0 * s, 0.12 * s), "2f3440"); parent(b, root)
    d = box(coll, (loc[0], loc[1], loc[2] + 0.07 * s), (0.6 * s, 0.6 * s, 0.04 * s), "b7c1cf", emit=0.0); parent(d, root)
    for i in range(8):
        for sx in (-1, 1):
            p = box(coll, (loc[0] + sx * 0.56 * s, loc[1] - 0.42 * s + i * 0.12 * s, loc[2]), (0.12 * s, 0.05 * s, 0.03 * s), "d8b45a", bevel=0.0); parent(p, root)
    return root
def server_rack(coll, loc, h=2.2, rot=0.0):
    r = box(coll, loc[:2] + (h / 2,), (0.9, 0.7, h), "1b1f2a"); r.rotation_euler.z = rot
    leds = []
    for k in range(9):
        led = prim("cube", coll, (loc[0] + (0.36 if rot == 0 else -0.36) * 0, loc[1] - 0.36 if rot == 0 else loc[1] + 0.36, 0.25 + k * 0.22), (0.3, 0.005, 0.015),
                   m=mat(random.choice(["led_g", "led_b", "led_g2"]), random.choice([hexc("3dff8a"), hexc("3dc5ff"), hexc("2fd47a")]), emit=3.0))
        leds.append(led)
    return r
def satellite(coll, loc, s=1.0, wings_open=1.0):
    root = empty(coll, "sat", loc)
    body = box(coll, loc, (0.9 * s, 0.9 * s, 1.1 * s), "d9dde5"); parent(body, root)
    led = prim("uv_sphere", coll, (loc[0], loc[1] - 0.46 * s, loc[2] + 0.3 * s), (0.06 * s,) * 3, m=mat("satled", hexc("3dc5ff"), emit=6)); parent(led, root)
    wings = []
    for sx in (-1, 1):
        piv = empty(coll, "wingpiv", (loc[0] + sx * 0.45 * s, loc[1], loc[2])); parent(piv, root)
        w = prim("cube", coll, (loc[0] + sx * 1.6 * s, loc[1], loc[2]), (1.1 * s, 0.03 * s, 0.5 * s), m=mat("panel", hexc("1f3f8f"), rough=0.25), bevel=0.01)
        parent(w, piv); wings.append(piv)
    return root, wings
def sun(coll, loc, r=6.0, power=4000):
    s = prim("uv_sphere", coll, loc, (r, r, r), m=mat("sun", hexc("ffcf5a"), emit=12), segments=48, ring_count=24)
    light(coll, "POINT", loc, power * 50, (1, 0.9, 0.7))
    return s
def space_scene(name, n):
    sc, coll = new_scene(name, n, world=(0.004, 0.005, 0.012))
    sc.eevee.bloom_intensity = 0.08
    random.seed(len(name))
    st = mat("star", (1, 1, 1), emit=6)
    for i in range(180):
        a, b = random.uniform(0, 2 * math.pi), random.uniform(-1, 1)
        rr = 220; x, y, z = rr * math.cos(a) * math.sqrt(1 - b * b), rr * math.sin(a) * math.sqrt(1 - b * b), rr * b
        prim("uv_sphere", coll, (x, y, z), (0.25,) * 3, m=st, segments=6, ring_count=4)
    return sc, coll
def earth(coll, loc, r, night=False):
    e = prim("uv_sphere", coll, loc, (r, r, r), m=mat("earth_n" if night else "earth", hexc("0c1630") if night else hexc("2a6fd6")), segments=64, ring_count=32)
    if not night:
        random.seed(5)
        for i in range(14):
            a, b = random.uniform(0, 6.28), random.uniform(-0.8, 0.8)
            p = (loc[0] + r * math.cos(a) * math.sqrt(1 - b * b), loc[1] + r * math.sin(a) * math.sqrt(1 - b * b), loc[2] + r * b)
            prim("uv_sphere", coll, p, (r * 0.35, r * 0.35, r * 0.12), m=mat("land", hexc("3f9a52")), segments=16, ring_count=8).rotation_euler = (b, a, 0)
    return e
def rocket(coll, loc, s=1.0):
    root = empty(coll, "rocket", loc)
    b = prim("cylinder", coll, (loc[0], loc[1], loc[2] + 3 * s), (0.55 * s, 0.55 * s, 3 * s), m=mat("rocket", hexc("eef0f4")), vertices=32); parent(b, root)
    c = prim("cone", coll, (loc[0], loc[1], loc[2] + 6.9 * s), (0.55 * s, 0.55 * s, 0.9 * s), m=mat("pod", hexc("1b1f2a")), vertices=32); parent(c, root)
    parent(sign(coll, "CALDER", (loc[0], loc[1] - 0.56 * s, loc[2] + 4 * s), 0.35 * s, "1b1f2a", 0.0, rot=(math.pi / 2, 0, 0)), root)
    fl = prim("cone", coll, (loc[0], loc[1], loc[2] - 1.0 * s), (0.5 * s, 0.5 * s, 1.2 * s), rot=(math.pi, 0, 0), m=mat("flame", hexc("ff9a2a"), emit=15), vertices=24); parent(fl, root)
    return root, fl

def arrays(o, *specs):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for name, count, off in specs:
        a = o.modifiers.new(name, "ARRAY"); a.count = count; a.use_relative_offset = False; a.use_constant_offset = True; a.constant_offset_displace = off
    return o
# ------------------------------------------------------------------ the shots
def S_hook0(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, _ = room_scene("s00_room", n, 0)
    cam, tgt = camera(coll, (0.35, -4.4, 0.75), (0, -1.2, 1.5), 32); cam_move(cam, tgt, n, (0.35, -4.4, 0.75), (0.25, -3.35, 0.95), (0, -1.2, 1.5), (0, -1.2, 1.55))
    brow_raise(rex, F(word_t("metaphorical") - t0), 0, 0.05, 40); return sc
def S_track_over(t0, t1): return shot_track_overhead(t0, t1)[0]
def S_track_side(t0, t1): return shot_track_side(t0, t1)
def S_hook3(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s03_fuel", n, world=(0.35, 0.6, 0.95)); track_world(coll)
    ks = [kart(coll, lab, col, out) for lab, col, out in KARTS[:3]]
    chipm = mat("chipglow", hexc("3dc5ff"), emit=4)
    puffs = []
    for fr in range(1, n + 1, 2):
        tt = (fr - 1) / FPS
        for i, (k, d) in enumerate(ks):
            k.location = (-6 + tt * 3.2 - i * 3.2, -5.5 + (0.6 if i % 2 else -0.6), 0); k.rotation_euler = (0, 0, math.pi / 2 + math.pi)
            k.keyframe_insert("location", frame=fr); k.keyframe_insert("rotation_euler", frame=fr)
    for j in range(40):    # glowing chip "exhaust"
        c = prim("cube", coll, (0, 0, 0), (0.08, 0.08, 0.02), m=chipm, bevel=0.0)
        i = j % 3; ph = j / 40.0
        for fr in (1, n):
            tt = (fr - 1) / FPS; kx = -6 + tt * 3.2 - i * 3.2
            c.location = (kx - 1.3 - ((tt * 2 + ph * 3) % 3), -5.5 + (0.6 if i % 2 else -0.6) + random.uniform(-0.2, 0.2), 0.3 + random.uniform(0, 0.4))
            c.keyframe_insert("location", frame=fr)
    cam, tgt = camera(coll, (-8, -9.5, 0.6), (-6, -5.5, 0.5), 28)
    cam_move(cam, tgt, n, (-8, -9.5, 0.6), (-8 + (n / FPS) * 3.2, -9.5, 0.8), (-6, -5.5, 0.5), (-6 + (n / FPS) * 3.2, -5.5, 0.5), lin=True)
    return sc
def S_chips0(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, _ = room_scene("s04_chip_palm", n, 1)
    key(rex["arms"]["r"], 1, rotation_euler=Euler((0, 0, 0))); key(rex["arms"]["r"], 12, rotation_euler=Euler((-1.4, 0, 0)))
    c = chip_obj(coll, (0.38, -1.75, 1.28), 0.18); key(c, 1, rotation_euler=Euler((0, 0, 0))); key(c, n, rotation_euler=Euler((0, 0, 4)))
    cam, tgt = camera(coll, (1.6, -4.2, 1.6), (0.2, -1.5, 1.4), 40); cam_move(cam, tgt, n, (1.7, -4.4, 1.6), (1.3, -3.7, 1.5), (0.2, -1.5, 1.45), (0.3, -1.6, 1.35))
    return sc
def S_chips1(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s05_macro", n, world=(0.01, 0.01, 0.02))
    chip_obj(coll, (0, 0, 0), 6)
    random.seed(2); tr = mat("trace", hexc("ffd56a"), emit=2.5); cityb = mat("cityb", hexc("c3ccd9"))
    for i in range(60):   # circuit "city"
        x, y = random.uniform(-1.6, 1.6), random.uniform(-1.6, 1.6)
        prim("cube", coll, (x, y, 0.62), (random.uniform(0.04, 0.16), random.uniform(0.04, 0.16), random.uniform(0.02, 0.12)), m=cityb, bevel=0.0)
    for i in range(30):
        x = random.uniform(-1.7, 1.7); prim("cube", coll, (x, 0, 0.6), (0.006, 1.7, 0.004), m=tr, bevel=0.0)
        y = random.uniform(-1.7, 1.7); prim("cube", coll, (0, y, 0.6), (1.7, 0.006, 0.004), m=tr, bevel=0.0)
    light(coll, "AREA", (0, -3, 6), 600, (1, 1, 1), 6, (0.4, 0, 0))
    cam, tgt = camera(coll, (0, -9, 9), (0, 0, 0.5), 35); cam_move(cam, tgt, n, (0, -9, 9), (0.3, -1.2, 1.1), (0, 0, 0.5), (0.3, 0.6, 0.6))
    return sc
def S_chips2(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s06_millions", n, world=(0.03, 0.035, 0.05))
    ground(coll, "2a2f3a")
    for row in range(-8, 9):
        box(coll, (row * 1.6, 0, 0.4), (1.0, 120, 0.2), "3c4250", bevel=0.0)
        ch = box(coll, (row * 1.6, -60, 0.55), (0.6, 0.6, 0.08), "2f3440", bevel=0.0); arrays(ch, ("y", 160, (0, 0.75, 0)))
        cap = box(coll, (row * 1.6, -60, 0.6), (0.36, 0.36, 0.03), "d8b45a", emit=0.6, bevel=0.0); arrays(cap, ("y", 160, (0, 0.75, 0)))
        for o in (ch, cap):
            key(o, 1, location=o.location.copy()); key(o, n, location=o.location + Vector((0, 1.5, 0)))
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
    light(coll, "SUN", (0, 0, 10), 2.5, (1, 0.97, 0.92), rot=(0.5, 0.2, 0.3))
    cam, tgt = camera(coll, (0.4, -6, 1.2), (0, -3, 0.5), 35); cam_move(cam, tgt, n, (0.3, -4, 1.0), (0, -18, 20), (0, -2, 0.5), (0, 6, 0))
    return sc
def factory_ext(coll):
    ground(coll, "7c8a6a")
    box(coll, (0, 0, 0.02), (40, 60, 0.04), "8d929c", bevel=0.0)
    box(coll, (0, 6, 3), (22, 14, 6), "e6e9ee", bevel=0.2)
    box(coll, (0, 6, 6.2), (20, 12, 0.4), "c9ced6")
    for x in range(-8, 9, 4): box(coll, (x, 6, 6.8), (1.4, 1.4, 1.0), "a9b0bb")
    sign(coll, "CALDER FAB 1", (0, -1.05, 4.6), 1.1, "1b2440", 0.0)
    door = box(coll, (0, -1.02, 1.3), (3.2, 0.1, 2.6), "2a3550", bevel=0.02)
    for i in range(12): box(coll, (-14 + (i % 6) * 2.4, -10 - (i // 6) * 4, 0.45), (1.6, 3.2, 0.9), random.choice(["e64a3b", "3b7be6", "f4f1ea", "2a2a30"]), bevel=0.2)
    light(coll, "SUN", (0, 0, 20), 3.0, (1, 0.96, 0.9), rot=(0.7, 0.1, 0.6))
def S_chips3(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s07_factory", n, world=(0.45, 0.65, 0.95)); random.seed(7); factory_ext(coll)
    f_dive = F(word_t("builds") - t0)
    cam, tgt = camera(coll, (6, -2, 26), (0, 6, 4), 30)
    key(cam, 1, location=Vector((6, 0, 30))); key(cam, f_dive, location=Vector((3, -6, 18))); key(cam, n, location=Vector((0, -6.5, 2.2)))
    key(tgt, 1, location=Vector((0, 6, 3))); key(tgt, n, location=Vector((0, -1, 2.4)))
    return sc
def fab_interior(coll, n, yellow=True):
    box(coll, (0, 0, -0.02), (30, 60, 0.04), "f2f2ee", bevel=0.0)
    box(coll, (0, 30, 4), (30, 0.2, 8), "e9e4c9"); [box(coll, (sx * 15, 0, 4), (0.2, 60, 8), "e9e4c9") for sx in (-1, 1)]
    box(coll, (0, 0, 8), (30, 60, 0.2), "fff7d6", emit=0.0)
    for y in range(-24, 28, 6):
        for sx in (-1, 1):
            box(coll, (sx * 4, y, 1.0), (3, 4, 2.0), "d9dde5", bevel=0.08)
            win = box(coll, (sx * 2.45, y, 1.2), (0.05, 2.4, 0.9), "5bc2ff", emit=1.0)
            base = prim("cylinder", coll, (sx * 2.0, y + 2.6, 0.2), (0.3, 0.3, 0.2), m=mat("arm_b", hexc("ff7a1a")), vertices=16)
            arm = box(coll, (sx * 2.0, y + 2.6, 1.0), (0.18, 0.18, 1.4), "ff7a1a", bevel=0.05)
            piv = empty(coll, "piv", (sx * 2.0, y + 2.6, 0.3)); parent(arm, piv)
            key(piv, 1, rotation_euler=Euler((0, 0.5 * sx, 0))); key(piv, n, rotation_euler=Euler((0, -0.5 * sx, 2.0)))
    for i in range(8):
        w = worker(coll, f"suit{i}", "f4f4f4", "cap", 0.8, "f4f4f4"); w["root"].location = (random.choice([-1, 1]) * random.uniform(0.6, 1.4), -20 + i * 6, 0)
        w["root"].rotation_euler = (0, 0, random.uniform(-1, 1))
    for y in range(-24, 28, 8): light(coll, "AREA", (0, y, 7.6), 600, (1, 0.9, 0.55) if yellow else (1, 1, 1), 6, (0, 0, 0))
def S_chips4(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s08_fab", n, world=(0.6, 0.55, 0.35)); random.seed(8); fab_interior(coll, n)
    cam, tgt = camera(coll, (0, -28, 1.6), (0, -10, 1.2), 30); cam_move(cam, tgt, n, (0, -28, 1.6), (0, -6, 1.8), (0, -10, 1.2), (0, 14, 1.0))
    return sc
def S_chips5(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s09_years", n, world=(0.6, 0.55, 0.35)); random.seed(9); fab_interior(coll, n)
    dana = dana_char(coll); dana["root"].location = (0, -20, 0)
    tab = box(coll, (0.35, -20.6, 1.05), (0.9, 0.05, 0.62), "1a1f2e", bevel=0.03)
    sign(coll, "3 YEARS", (0.35, -20.64, 1.02), 0.2, "ff5a46", 2.0)
    key(tab, 1, scale=Vector((0.12, 0.025, 0.09))); key(tab, 10, scale=Vector((0.45, 0.025, 0.31)))
    brow_raise(dana, F(word_t("years") - t0), 1, 0.06, 40)
    cam, tgt = camera(coll, (0.4, -23.5, 1.5), (0.05, -20.3, 1.45), 40); cam_move(cam, tgt, n, (0.5, -23.8, 1.5), (0.3, -23.0, 1.55), (0.05, -20.3, 1.45), (0.05, -20.3, 1.5))
    return sc
def S_chips6(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s10_122", n, world=(0.6, 0.55, 0.35)); random.seed(10); fab_interior(coll, n)
    board = box(coll, (0, -14, 3.2), (6, 0.2, 2.6), "111520", bevel=0.05)
    f_hit = F(word_t("122") - t0)
    vals = ["1", "9", "27", "48", "71", "96", "113", "122 DAYS"]
    for i, v in enumerate(vals):
        t = sign(coll, v, (0, -14.12, 2.75), 1.1 if i < 7 else 1.0, "ffd23a" if i == 7 else "5dffa3", 2.5)
        fon = 1 + int(i * (f_hit - 1) / 7); foff = 1 + int((i + 1) * (f_hit - 1) / 7) if i < 7 else None
        show_between(t, fon, foff)
    cam, tgt = camera(coll, (0, -22, 2.2), (0, -14, 3.0), 30); cam_move(cam, tgt, n, (0, -22, 2.2), (0, -20, 2.5), (0, -14, 3.0), (0, -14, 3.1))
    return sc
def S_chips7(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s11_servers", n, world=(0.005, 0.006, 0.01)); random.seed(11)
    box(coll, (0, 20, -0.02), (8, 70, 0.04), "1c1f27", bevel=0.0)
    box(coll, (0, 20, 3.2), (8, 70, 0.1), "0e1016", bevel=0.0)
    for y in range(-10, 56):
        for sx in (-1, 1): server_rack(coll, (sx * 1.3, y * 0.95, 0), 2.4)
    for y in range(-8, 56, 6): light(coll, "AREA", (0, y, 3.0), 120, (0.5, 0.75, 1), 1.5)
    door_l = box(coll, (-0.7, -12, 1.3), (1.4, 0.1, 2.6), "3a4150"); door_r = box(coll, (0.7, -12, 1.3), (1.4, 0.1, 2.6), "3a4150")
    key(door_l, 1, location=Vector((-0.7, -12, 1.3))); key(door_l, 16, location=Vector((-2.2, -12, 1.3)))
    key(door_r, 1, location=Vector((0.7, -12, 1.3))); key(door_r, 16, location=Vector((2.2, -12, 1.3)))
    cam, tgt = camera(coll, (0, -16, 1.4), (0, 0, 1.2), 26); cam_move(cam, tgt, n, (0, -16, 1.4), (0, 40, 1.3), (0, 0, 1.2), (0, 60, 1.2), lin=True)
    return sc
def street(coll, billboard="CALDER AI", night=False):
    ground(coll, "3b3f48")
    for sx in (-1, 1): box(coll, (sx * 5, 0, 0.1), (3, 120, 0.2), "a4a9b3", bevel=0.0)
    random.seed(13)
    for y in range(-50, 60, 7):
        for sx in (-1, 1):
            h = random.uniform(6, 16); col = random.choice(["d9c7b0", "b8c4d6", "e6dccb", "9aa7b8"])
            box(coll, (sx * 10, y, h / 2), (8, 6, h), col, bevel=0.1)
            bb = box(coll, (sx * 6.0, y, h * 0.7), (0.15, 4.5, 2.2), "111520", bevel=0.03); bb.rotation_euler.z = 0
            sign(coll, billboard, (sx * 5.9, y, h * 0.7 - 0.25), 0.6, "3dc5ff", 3.0, rot=(math.pi / 2, 0, -sx * math.pi / 2))
    light(coll, "SUN", (0, 0, 20), 1.0 if night else 3.0, (1, 0.95, 0.9), rot=(0.8, 0.1, 0.5))
def S_every0(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s12_street", n, world=(0.45, 0.65, 0.95)); street(coll)
    rex = rex_char(coll); rex["root"].location = (0, 0, 0)
    for i in range(14):
        w = worker(coll, f"walker{i}", random.choice(["e64a3b", "3b7be6", "f0b429", "8a4ae6"]), random.choice(["cap", "quiff", "bob"]), 1.0)
        w["root"].location = (random.choice([-1, 1]) * random.uniform(3.8, 5.6), random.uniform(-30, 30), 0.2); w["root"].rotation_euler = (0, 0, random.choice([0, math.pi]))
        key(w["root"], 1, location=w["root"].location.copy()); key(w["root"], n, location=w["root"].location + Vector((0, 3 if w["root"].rotation_euler.z == 0 else -3, 0)))
    cam, tgt = camera(coll, (0, -6, 3), (0, 0, 1.4), 30); cam_move(cam, tgt, n, (0, -6, 2.2), (0, -14, 30), (0, 0, 1.4), (0, 10, 0))
    return sc
def office(coll):
    box(coll, (0, 0, -0.02), (14, 14, 0.04), "8b7f72", bevel=0.0); box(coll, (0, 4, 2.5), (14, 0.2, 5), "dfe6ee")
    box(coll, (0, 3.9, 2.8), (3.0, 0.05, 1.8), "9fd3ff", emit=0.8)
    desk = box(coll, (0, 0, 0.75), (2.6, 1.2, 0.08), "a8784e")
    for sx in (-1, 1): box(coll, (sx * 1.2, 0, 0.37), (0.08, 1.0, 0.74), "6a4a32")
    mon = box(coll, (0, 0.35, 1.25), (1.3, 0.06, 0.8), "111520"); scr = box(coll, (0, 0.31, 1.25), (1.2, 0.02, 0.7), "e9f1ff", emit=0.6)
    light(coll, "AREA", (0, -3, 4), 500, (1, 0.97, 0.92), 5, (0.6, 0, 0))
def S_every1(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s13_emails", n, world=(0.5, 0.5, 0.55)); office(coll)
    w = worker(coll, "clerk", "e64a3b", "quiff"); w["root"].location = (0, -1.0, 0.2); w["root"].rotation_euler = (0, 0, math.pi)
    key(w["root"], 1, rotation_euler=Euler((0, 0, math.pi))); key(w["root"], 18, rotation_euler=Euler((-0.25, 0, math.pi)))
    tm = mat("typing", hexc("2a3550"))
    for i in range(6):
        ln = prim("cube", coll, (-0.5, 0.29, 1.5 - i * 0.1), (0.001, 0.005, 0.015), m=tm, bevel=0.0)
        f0 = int(i * n / 7); key(ln, max(1, f0), scale=Vector((0.001, 0.005, 0.015)), location=Vector((-0.5, 0.29, 1.5 - i * 0.1)))
        key(ln, f0 + 10, scale=Vector((0.5, 0.005, 0.015)), location=Vector((0.0, 0.29, 1.5 - i * 0.1)))
    cam, tgt = camera(coll, (1.6, -3.4, 1.8), (0, 0.2, 1.2), 32); cam_move(cam, tgt, n, (1.6, -3.4, 1.8), (1.1, -2.6, 1.7), (0, 0.2, 1.2), (0, 0.2, 1.2))
    return sc
def car_obj(coll, loc, col="f0b429", label="CALDER TAXI"):
    root = empty(coll, "car", loc)
    b = box(coll, (loc[0], loc[1], loc[2] + 0.6), (1.8, 4.0, 0.7), col, bevel=0.25); parent(b, root)
    c = box(coll, (loc[0], loc[1] + 0.2, loc[2] + 1.2), (1.6, 2.2, 0.6), "cfe8ff", bevel=0.2); parent(c, root)
    for x in (-0.9, 0.9):
        for y in (-1.3, 1.3):
            wh = prim("cylinder", coll, (loc[0] + x, loc[1] + y, loc[2] + 0.35), (0.35, 0.35, 0.15), rot=(0, math.pi / 2, 0), m=mat("tyre", hexc("15161a")), vertices=20); parent(wh, root)
    t = sign(coll, label, (loc[0] - 0.92, loc[1], loc[2] + 0.62), 0.25, "1b1f2a", 0.0, rot=(math.pi / 2, 0, -math.pi / 2)); parent(t, root)
    return root
def S_every2(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s14_taxi", n, world=(0.45, 0.65, 0.95)); street(coll)
    car = car_obj(coll, (1.6, -12, 0))
    p = worker(coll, "rider", "8a4ae6", "bob", 0.55); p["root"].location = (1.95, -11.2, 0.8); parent(p["root"], car)
    key(p["arms"]["l"], 1, rotation_euler=Euler((0, 0, 0))); key(p["arms"]["l"], 10, rotation_euler=Euler((0, 2.6, 0)))
    for fr, a in ((14, 2.3), (20, 2.8), (26, 2.3), (32, 2.8)): key(p["arms"]["l"], fr, rotation_euler=Euler((0, a, 0)))
    key(car, 1, location=Vector((1.6, -12, 0))); key(car, n, location=Vector((1.6, 4, 0)))
    for fc in car.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
    cam, tgt = camera(coll, (-3, -4, 1.4), (1.6, -6, 1.0), 30); cam_move(cam, tgt, n, (-3, -4, 1.4), (-3, -2, 1.4), (1.6, -8, 1.0), (1.6, 2, 1.0))
    return sc
def S_every3(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s15_meeting", n, world=(0.5, 0.5, 0.55)); office(coll)
    tbl = prim("cylinder", coll, (0, -1, 0.75), (1.8, 1.8, 0.05), m=mat("tbl", hexc("a8784e")), vertices=48)
    bub = mat("bubble", hexc("ffffff"), emit=1.5)
    for i in range(6):
        a = i * math.pi / 3; x, y = 2.3 * math.cos(a), -1 + 2.3 * math.sin(a)
        ch = box(coll, (x, y, 0.5), (0.6, 0.6, 1.0), "2a3550"); ch.rotation_euler.z = a
        lp = box(coll, (x * 0.62, -1 + (y + 1) * 0.62, 0.92), (0.5, 0.35, 0.3), "111520"); lp.rotation_euler.z = a + math.pi / 2
        b = prim("uv_sphere", coll, (x * 0.62, -1 + (y + 1) * 0.62, 1.45), (0.18, 0.04, 0.12), m=bub)
        for k in range(0, n, 24): key(b, k + 1 + (i * 4) % 24, scale=Vector((0.001,) * 3)); key(b, k + 6 + (i * 4) % 24, scale=Vector((0.18, 0.04, 0.12)))
    cam, tgt = camera(coll, (0, -6.5, 4.2), (0, -1, 0.8), 30); cam_move(cam, tgt, n, (0.5, -6.5, 4.2), (-0.5, -5.8, 3.4), (0, -1, 0.8), (0, -1, 0.8))
    return sc
def S_every4(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s16_coffee", n, world=(0.5, 0.45, 0.4)); office(coll)
    box(coll, (0, 0.6, 0.9), (4, 1.2, 0.1), "e6dccb")
    cup = prim("cylinder", coll, (-0.2, 0.4, 1.05), (0.12, 0.12, 0.14), m=mat("cup", hexc("ffffff")), vertices=24)
    piv = empty(coll, "robot", (0.8, 0.9, 0.95)); arm = box(coll, (0.8, 0.9, 1.6), (0.15, 0.15, 1.2), "c9ced6"); parent(arm, piv)
    pot = box(coll, (0.8, 0.9, 2.25), (0.3, 0.3, 0.35), "333844"); parent(pot, piv)
    key(piv, 1, rotation_euler=Euler((0, 0, 0))); key(piv, 18, rotation_euler=Euler((0, -0.75, 0)))
    f_bad = F(word_t("Badly") - t0)
    stream = prim("cylinder", coll, (0.3, 0.9, 1.4), (0.03, 0.03, 0.45), m=mat("coffee", hexc("4a2a12"), rough=0.2), vertices=12)
    show_between(stream, 20)
    puddle = prim("cylinder", coll, (0.3, 0.9, 0.96), (0.01, 0.01, 0.005), m=mat("coffee", hexc("4a2a12")), vertices=32)
    key(puddle, 20, scale=Vector((0.01, 0.01, 0.005))); key(puddle, n, scale=Vector((0.9, 0.6, 0.005)))
    dana = dana_char(coll); dana["root"].location = (-1.4, -0.4, 0); dana["root"].rotation_euler = (0, 0, -0.3)
    key(dana["head"], 1, rotation_euler=Euler((0, 0, -1.0))); key(dana["head"], f_bad - 4, rotation_euler=Euler((0, 0, -1.0))); key(dana["head"], f_bad + 3, rotation_euler=Euler((0, 0, 0.25)))
    cam, tgt = camera(coll, (-0.4, -4.2, 1.5), (-0.2, 0.3, 1.2), 30); cam_move(cam, tgt, n, (-0.4, -4.2, 1.5), (-0.8, -3.3, 1.5), (-0.2, 0.3, 1.2), (-0.8, 0, 1.3))
    return sc
def S_every5(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s17_billions", n, world=(0.01, 0.012, 0.025))
    ground(coll, "0e1220")
    ph = box(coll, (-54, -72, 0.05), (0.32, 0.6, 0.04), "3dc5ff", emit=4.0, bevel=0.0); arrays(ph, ("x", 120, (0.9, 0, 0)), ("y", 120, (0, 1.2, 0)))
    cam, tgt = camera(coll, (0.0, -1.4, 1.2), (0.0, 0.0, 0.0), 35); cam_move(cam, tgt, n, (0.0, -1.0, 1.0), (0, -60, 90), (0.0, 0.0, 0.0), (0, 0, 0))
    return sc
def S_room_step(name, step, red=False):
    def build(t0, t1):
        n = F(t1 - t0) + 1; sc, coll, rex, dana = room_scene(name, n, step, (-1.6, -0.6, 0), (3.6, 0.6, 0.0), 0.35)
        if red:
            w = prim("cube", coll, (2.9, 4.72, 2.92 - 3 * 0.24 + 0.05), (1.05, 0.02, 0.11), m=mat("warnred", hexc("ff3b3b"), emit=0.0))
            emit_key(_mats["warnred"], 1, 0.0)
            for k, fr in enumerate(range(10, n, 10)): emit_key(_mats["warnred"], fr, 3.0 if k % 2 == 0 else 0.4)
        cam, tgt = camera(coll, (0.4, -5.5, 2.0), (1.2, 3.0, 2.2), 28); cam_move(cam, tgt, n, (0.4, -5.5, 2.0), (1.4, -2.8, 2.2), (1.2, 3.0, 2.2), (2.6, 4.7, 2.5))
        return sc
    return build
def city_night(coll, n, dim_from=None):
    ground(coll, "0b0d14"); random.seed(19)
    blocks = []
    for gx in range(-8, 9):
        for gy in range(-8, 9):
            if abs(gx) <= 1 and abs(gy) <= 1: continue
            h = random.uniform(1, 6); b = box(coll, (gx * 3, gy * 3, h / 2), (2, 2, h), "1a1e2a", bevel=0.05)
            m = mat(f"win{(gx + gy) % 5}", hexc("ffd48a"), emit=2.5)
            wv = prim("cube", coll, (gx * 3, gy * 3 - 1.01, h * 0.6), (0.8, 0.01, h * 0.35), m=m, bevel=0.0); blocks.append(wv)
    dc = box(coll, (0, 0, 1.2), (6, 6, 2.4), "1b1f2a"); box(coll, (0, -3.01, 1.2), (5, 0.02, 1.6), "3dc5ff", emit=5.0, bevel=0.0)
    if dim_from is not None:
        for k in range(5): emit_key(_mats[f"win{k}"], 1, 2.5); emit_key(_mats[f"win{k}"], dim_from + k * 12, 2.5); emit_key(_mats[f"win{k}"], dim_from + k * 12 + 6, 0.0)
    light(coll, "SUN", (0, 0, 20), 0.15, (0.6, 0.7, 1.0), rot=(0.6, 0.1, 0.5))
def S_every7(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s19_nightcity", n, world=(0.005, 0.007, 0.02)); city_night(coll, n, F(word_t("hypothetical") - t0) - 40)
    cam, tgt = camera(coll, (0, -40, 34), (0, 0, 0), 30); cam_move(cam, tgt, n, (0, -40, 34), (6, -30, 26), (0, 0, 0), (0, 0, 0))
    return sc
def S_every8(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s20_homes", n, world=(0.45, 0.65, 0.95)); ground(coll, "7c9a6a")
    box(coll, (-4, 4, 2), (6, 6, 4), "d9dde5"); sign(coll, "DATA CENTER", (-4, 0.95, 3.0), 0.55, "1b2440", 0.0)
    for k in range(4): prim("cylinder", coll, (2 + k * 2.5, 4, 2.5), (0.06, 0.06, 2.5), m=mat("pole", hexc("6a4a32")), vertices=8)
    hm = mat("house", hexc("e6dccb")); rm = mat("roof", hexc("c94f3a"))
    f_h = F(word_t("homes") - t0); random.seed(20)
    for i in range(48):
        x, y = 1 + (i % 8) * 1.1, -6 + (i // 8) * 1.3
        h = prim("cube", coll, (x, y, 0.3), (0.35, 0.4, 0.3), m=hm); r = prim("cone", coll, (x, y, 0.85), (0.5, 0.55, 0.3), m=rm, vertices=4)
        r.rotation_euler.z = math.pi / 4; f = 6 + int(i * (f_h - 6) / 48)
        for o, s in ((h, (0.35, 0.4, 0.3)), (r, (0.5, 0.55, 0.3))): key(o, 1, scale=Vector((0.001,) * 3)); key(o, f, scale=Vector((0.001,) * 3)); key(o, f + 5, scale=Vector(s))
    light(coll, "SUN", (0, 0, 20), 3.0, rot=(0.7, 0.1, 0.5))
    cam, tgt = camera(coll, (2, -16, 9), (1, 0, 1), 30); cam_move(cam, tgt, n, (2, -16, 9), (3, -13, 7), (0, 0, 1), (2, 0, 1))
    return sc
def S_every9(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s21_thousands", n, world=(0.5, 0.62, 0.8)); ground(coll, "b0a080", 200)
    d = box(coll, (-60, -20, 1.2), (5, 4, 2.4), "d9dde5", bevel=0.0); arrays(d, ("x", 24, (8, 0, 0)), ("y", 30, (0, 8, 0)))
    light(coll, "SUN", (0, 0, 20), 3.0, rot=(0.7, 0.1, 0.5))
    cam, tgt = camera(coll, (0, -40, 12), (0, 40, 0), 26); cam_move(cam, tgt, n, (0, -40, 10), (0, -40, 40), (0, 40, 0), (0, 120, 0))
    return sc
def S_every10(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s22_earthdark", n)
    e = earth(coll, (0, 0, 0), 10, night=True)
    lm = mat("citylights", hexc("ffd48a"), emit=8); random.seed(22)
    for i in range(260):
        a, b = random.uniform(-2.2, 0.6), random.uniform(-0.7, 0.7)
        prim("uv_sphere", coll, (10.02 * math.cos(a) * math.sqrt(1 - b * b), 10.02 * math.sin(a) * math.sqrt(1 - b * b), 10.02 * b), (0.08,) * 3, m=lm, segments=6, ring_count=4)
    f_off = F(word_t("planet") - t0)
    emit_key(lm, 1, 8.0); emit_key(lm, f_off - 1, 8.0); emit_key(lm, f_off + 1, 0.0)
    light(coll, "SUN", (0, 0, 0), 0.6, (0.6, 0.7, 1.0), rot=(0.2, -1.2, 0))
    cam, tgt = camera(coll, (10, -26, 6), (0, 0, 0), 35); cam_move(cam, tgt, n, (10, -26, 6), (6, -24, 4), (0, 0, 0), (0, 0, 0))
    return sc
def S_space0(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, _ = room_scene("s23_lookup", n, 4, (-4.2, 3.6, 0), None, math.pi)
    key(rex["head"], 1, rotation_euler=Euler((0, 0, 0))); key(rex["head"], 12, rotation_euler=Euler((0, 0, 0))); key(rex["head"], 26, rotation_euler=Euler((-0.45, 0, 0)))
    cam, tgt = camera(coll, (-3.2, 2.0, 0.6), (-4.2, 3.6, 1.6), 30); cam_move(cam, tgt, n, (-3.0, 1.6, 0.5), (-3.3, 2.2, 0.6), (-4.2, 3.6, 1.6), (-4.3, 3.9, 2.4))
    return sc
def moon_set(coll, n, panels=True, earth_sky=True):
    ground(coll, "8d8d8d", 200); random.seed(24)
    cm = mat("crater", hexc("6f6f6f"))
    for i in range(40):
        x, y = random.uniform(-60, 60), random.uniform(-20, 80); r = random.uniform(0.8, 4)
        prim("torus", coll, (x, y, 0.0), (1, 1, 0.25), m=cm, major_radius=r, minor_radius=r * 0.18)
    if panels:
        p = box(coll, (-24, 4, 0.8), (1.8, 1.0, 0.05), "1f3f8f", bevel=0.0); arrays(p, ("x", 24, (2.2, 0, 0)), ("y", 30, (0, 1.6, 0)))
    if earth_sky: earth(coll, (40, 260, 70), 18)
def S_space1(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s24_moon", n); moon_set(coll, n)
    light(coll, "SUN", (0, 0, 20), 4.0, rot=(1.1, 0.2, 0.4))
    for i in range(3):
        rv = box(coll, (-6 + i * 4, -4, 0.4), (1.2, 1.8, 0.6), "d9dde5", bevel=0.15)
        key(rv, 1, location=Vector((-6 + i * 4, -6, 0.4))); key(rv, n, location=Vector((-6 + i * 4, 2, 0.4)))
    cam, tgt = camera(coll, (0, -18, 3), (0, 8, 1), 28); cam_move(cam, tgt, n, (0, -18, 3.0), (0, -14, 8), (0, 8, 1), (0, 14, 0))
    return sc
def S_space2(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s25_sunarc", n); moon_set(coll, n, earth_sky=False)
    s = light(coll, "SUN", (0, 0, 20), 4.0, rot=(1.3, 0, -1.2))
    key(s, 1, rotation_euler=Euler((1.3, 0, -1.2))); key(s, n, rotation_euler=Euler((1.3, 0, 1.2)))
    sb = prim("uv_sphere", coll, (0, 0, 0), (4, 4, 4), m=mat("sundisc", hexc("fff0c0"), emit=20))
    key(sb, 1, location=Vector((-150, 200, 30))); key(sb, n // 2, location=Vector((0, 220, 110))); key(sb, n, location=Vector((150, 200, 30)))
    cam, tgt = camera(coll, (0, -22, 4), (0, 20, 12), 22); cam_move(cam, tgt, n, (0, -22, 4), (0, -20, 4), (0, 20, 14), (0, 20, 14))
    return sc
def S_space3(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s26_dust", n); moon_set(coll, n, panels=False)
    light(coll, "SUN", (0, 0, 20), 4.0, rot=(1.1, 0.2, 0.4))
    mach = box(coll, (0, 2, 1.2), (3, 2, 2.4), "d9dde5", bevel=0.1); box(coll, (0, 0.98, 1.6), (1.6, 0.04, 0.6), "3dc5ff", emit=3.0)
    rv = box(coll, (-4, 1, 0.45), (1.4, 2.2, 0.7), "e0b13c", bevel=0.15)
    key(rv, 1, location=Vector((-6, 1, 0.45))); key(rv, n // 2, location=Vector((-2.4, 1, 0.45)))
    for i in range(4):
        pn = box(coll, (1.6 + i * 0.1, -0.2, 0.15), (1.6, 1.0, 0.05), "1f3f8f", bevel=0.01)
        f = 20 + i * int((n - 30) / 4); key(pn, 1, location=Vector((0, 1.0, 0.3))); key(pn, f, location=Vector((0, 1.0, 0.3))); key(pn, f + 12, location=Vector((3.0 + i * 1.8, -1.6, 0.15)))
    cam, tgt = camera(coll, (2, -9, 3.5), (0, 1, 1), 28); cam_move(cam, tgt, n, (3, -9, 3.5), (0, -8, 3.0), (0, 1, 1), (0, 1, 1))
    return sc
def S_space4(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s27_launch", n, world=(0.95, 0.55, 0.45)); ground(coll, "b9a58a", 200)
    box(coll, (0, 0, 0.5), (12, 12, 1.0), "8d929c", bevel=0.1)
    for sx in (-1, 1): box(coll, (sx * 3.2, 2, 7), (1.0, 1.0, 14), "c94f3a", bevel=0.05)
    r, fl = rocket(coll, (0, 0, 1.0))
    f_go = F(word_t("orbit") - t0)
    key(fl, 1, scale=Vector((0.001,) * 3)); key(fl, f_go - 12, scale=Vector((0.3,) * 3)); key(fl, f_go, scale=Vector((1.3, 1.3, 2.0)))
    key(r, f_go, location=Vector((0, 0, 1.0))); key(r, n, location=Vector((0, 0, 1.0 + 0.5 * ((n - f_go) / FPS) ** 2 * 6)))
    light(coll, "SUN", (0, 0, 20), 2.5, (1, 0.8, 0.6), rot=(1.25, 0, 0.9))
    cam, tgt = camera(coll, (6, -26, 2), (0, 0, 6), 30); cam_move(cam, tgt, n, (6, -26, 2), (4, -24, 2.5), (0, 0, 6), (0, 0, 16))
    return sc
def S_space5(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s28_orbit", n)
    earth(coll, (0, 0, 0), 6); sun(coll, (-120, 0, 0), 10, 6000); light(coll, "SUN", (0, 0, 0), 4.0, (1, 0.95, 0.85), rot=(0, -1.5708, 0))
    ring = prim("torus", coll, (0, 0, 0), (1, 1, 1), rot=(0, math.pi / 2, 0), m=mat("orbitline", hexc("ffd23a"), emit=2), major_radius=9.5, minor_radius=0.03)
    piv = empty(coll, "orbitpiv", (0, 0, 0)); s, w = satellite(coll, (0, 0, 9.5), 0.6); parent(s, piv)
    key(piv, 1, rotation_euler=Euler((0, 0, 0))); key(piv, n, rotation_euler=Euler((2 * math.pi * 0.8, 0, 0)))
    cam, tgt = camera(coll, (-30, -24, 8), (0, 0, 0), 30); cam_move(cam, tgt, n, (-30, -24, 8), (-26, -22, 10), (0, 0, 0), (0, 0, 0))
    return sc
def S_space6(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = new_scene("s29_launches", n, world=(0.25, 0.4, 0.75)); ground(coll, "b9a58a", 200)
    for k in range(5):
        x = -24 + k * 12; box(coll, (x, 30, 0.5), (8, 8, 1.0), "8d929c", bevel=0.1)
        r, fl = rocket(coll, (x, 30, 1.0)); fgo = 8 + k * int((n - 20) / 5)
        key(fl, 1, scale=Vector((0.001,) * 3)); key(fl, fgo, scale=Vector((1.3, 1.3, 2.0)))
        key(r, fgo, location=Vector((x, 30, 1.0))); key(r, min(n, fgo + 45), location=Vector((x, 30, 40)))
    tower = box(coll, (14, 8, 5), (2.5, 2.5, 10), "2a3550"); f_cnt = F(word_t("hour") - t0)
    for i, v in enumerate(["LAUNCHES: 1", "LAUNCHES: 8", "LAUNCHES: 24", "LAUNCHES: 8,760"]):
        t = sign(coll, v, (14, 6.7, 8.5), 0.55, "5dffa3", 2.5, rot=(math.pi / 2, 0, 0))
        show_between(t, 1 + i * max(1, f_cnt // 4), (1 + (i + 1) * max(1, f_cnt // 4)) if i < 3 else None)
    light(coll, "SUN", (0, 0, 20), 2.5, rot=(0.9, 0, 0.9))
    cam, tgt = camera(coll, (10, -20, 4), (0, 30, 10), 28); cam_move(cam, tgt, n, (10, -20, 4), (6, -18, 5), (0, 30, 10), (0, 30, 20))
    return sc
def S_space7(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s30_sat", n)
    s, w = satellite(coll, (0, 0, 0), 1.0)
    f_w = F(word_t("wings") - t0)
    for i, piv in enumerate(w):
        sx = -1 if i == 0 else 1
        key(piv, 1, rotation_euler=Euler((0, 0, sx * 1.5))); key(piv, max(2, f_w - 10), rotation_euler=Euler((0, 0, sx * 1.5))); key(piv, f_w + 6, rotation_euler=Euler((0, 0, 0)))
    key(s, 1, rotation_euler=Euler((0, 0, -0.4))); key(s, n, rotation_euler=Euler((0, 0, 0.3)))
    sun(coll, (-200, 400, 60), 12, 30000)
    light(coll, "SUN", (0, 0, 0), 3.0, (1, 0.95, 0.85), rot=(1.0, 0.3, 0.6))
    cam, tgt = camera(coll, (0.6, -5.5, 0.8), (0, 0, 0), 30); cam_move(cam, tgt, n, (0.6, -5.5, 0.8), (0.4, -4.8, 0.5), (0, 0, 0), (0, 0, 0))
    return sc
def S_space8(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s31_row", n)
    for i in range(-10, 11): satellite(coll, (i * 4.2, 0, 0), 1.0)
    light(coll, "SUN", (0, 0, 0), 3.0, (1, 0.95, 0.85), rot=(1.0, 0.3, 0.6))
    cam, tgt = camera(coll, (0.4, -5, 0.6), (0, 0, 0), 30); cam_move(cam, tgt, n, (0.4, -5, 0.6), (0, -40, 6), (0, 0, 0), (0, 0, 0))
    return sc
def sat_mesh(coll, s=0.5):
    parts = [box(coll, (0, 0, 0), (0.9 * s, 0.9 * s, 1.1 * s), "d9dde5")]
    for sx in (-1, 1): parts.append(prim("cube", coll, (sx * 1.6 * s, 0, 0), (1.1 * s, 0.03 * s, 0.5 * s), m=mat("panel", hexc("1f3f8f"), rough=0.25)))
    for p in parts:
        for md in list(p.modifiers): p.modifiers.remove(md)
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); return parts[0]
def swarm(coll, R=40, sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=R, location=(0, 0, 0)); sh = link(bpy.context.active_object, coll)
    sh.instance_type = "VERTS"; sh.show_instancer_for_render = False; sh.use_instance_vertices_rotation = True
    sm = sat_mesh(coll, 0.9); sm.parent = sh
    return sh
def S_space9(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s32_shell", n)
    sun(coll, (0, 0, 0), 14, 80000); sh = swarm(coll, 40, 4)
    key(sh, 1, rotation_euler=Euler((0, 0, 0))); key(sh, n, rotation_euler=Euler((0, 0, 0.4)))
    f_sun = F(word_t("Sun") - t0)
    cam, tgt = camera(coll, (0, -46, 4), (0, 0, 0), 30)
    key(cam, 1, location=Vector((2, -44, 3))); key(cam, f_sun, location=Vector((10, -110, 30))); key(cam, n, location=Vector((20, -150, 50)))
    key(tgt, 1, location=Vector((0, 0, 0)))
    return sc
def S_space10(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s33_dyson", n)
    sun(coll, (0, 0, 0), 14, 80000); sh = swarm(coll, 40, 4)
    key(sh, 1, rotation_euler=Euler((0, 0, 0))); key(sh, n, rotation_euler=Euler((0, 0, 0.3)))
    t = sign(coll, "DYSON SWARM", (0, -60, -26), 6.0, "ffffff", 3.0); pop_in(t, F(word_t("Dyson") - t0))
    cam, tgt = camera(coll, (20, -150, 50), (0, 0, -6), 30); cam_move(cam, tgt, n, (20, -150, 50), (8, -135, 30), (0, 0, -6), (0, 0, -10))
    return sc
def S_space11(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s34_energy", n)
    sun(coll, (0, 0, 0), 14, 80000); sh = swarm(coll, 40, 4)
    key(sh, 1, rotation_euler=Euler((0, 0, 0.3))); key(sh, n, rotation_euler=Euler((0, 0, 0.6)))
    box(coll, (0, -48, 0), (3, 0.5, 30), "1b1f2a", bevel=0.2)
    bar = box(coll, (0, -48.4, -14), (2.2, 0.2, 1.0), "5dffa3", emit=3.0, bevel=0.05)
    f_s = F(word_t("second") - t0)
    key(bar, 1, scale=Vector((1.1, 0.1, 0.01)), location=Vector((0, -48.4, -14))); key(bar, f_s, scale=Vector((1.1, 0.1, 14.5)), location=Vector((0, -48.4, 0)))
    key(bar, n, scale=Vector((1.1, 0.1, 24)), location=Vector((0, -48.4, 9.5)))
    sign(coll, "HUMANITY: ALL OF HISTORY", (0, -48.6, -17), 1.2, "ffd23a", 2.0)
    cam, tgt = camera(coll, (8, -80, 2), (0, -48, 0), 30); cam_move(cam, tgt, n, (8, -80, 2), (4, -74, 4), (0, -48, 0), (0, -48, 3))
    return sc
def S_pay0(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, dana = room_scene("s35_ticked", n, 7, (-0.8, -1.4, 0), (1.2, -1.6, 0), 0.35)
    key(dana["head"], 1, rotation_euler=Euler((0, 0, 0))); f = F(word_t("ticked") - t0); key(dana["head"], f, rotation_euler=Euler((0.25, 0, 0))); key(dana["head"], f + 8, rotation_euler=Euler((0, 0, 0)))
    cam, tgt = camera(coll, (0.4, -5.5, 2.0), (1.2, 3.0, 2.2), 28); cam_move(cam, tgt, n, (1.4, -2.8, 2.2), (0.4, -5.5, 2.0), (2.6, 4.7, 2.5), (0.6, 2.0, 1.6))
    return sc
def S_pay1(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, dana = room_scene("s36_glance", n, 7, (-0.8, -1.4, 0), (0.6, -2.2, 0.0), 0.35)
    dana["root"].rotation_euler = (0, 0, 0)
    key(dana["head"], 1, rotation_euler=Euler((0, 0, -2.2))); key(dana["head"], 14, rotation_euler=Euler((0, 0, -2.2)))
    f = F(word_t("Then", after=t0) - t0); key(dana["head"], f, rotation_euler=Euler((0, 0, -2.2))); key(dana["head"], f + 10, rotation_euler=Euler((0, 0, 0.9)))
    cam, tgt = camera(coll, (0.2, -5.0, 1.6), (0.6, -2.2, 1.5), 45); cam_move(cam, tgt, n, (0.2, -5.0, 1.6), (0.3, -4.4, 1.6), (0.6, -2.2, 1.5), (0.6, -2.2, 1.55))
    return sc
def sun_track(coll, n, rex_first=True, finish=None):
    sun(coll, (0, 0, 0), 8, 40000)
    tr = prim("torus", coll, (0, 0, 0), (1, 1, 0.08), m=mat("ringtrack", hexc("3c3f47"), emit=0.0), major_radius=20, minor_radius=1.6)
    prim("torus", coll, (0, 0, 0.14), (1, 1, 0.1), m=mat("lane", hexc("f4f1ea")), major_radius=20, minor_radius=0.05)
    ks = [kart(coll, lab, col, out) for lab, col, out in KARTS[:3]]
    rexk, rexd = kart(coll, "CALDER AI", "8a8f99", "4d535e", "quiff", "2a2420", "rocket_pin")
    for fr in range(1, n + 1, 2):
        tt = (fr - 1) / FPS
        for i, (k, d) in enumerate(ks):
            a = 0.2 - i * 0.18 + tt * 0.22; k.location = (20 * math.cos(a), 20 * math.sin(a), 0.2); k.rotation_euler = (0, 0, a + math.pi)
            k.keyframe_insert("location", frame=fr); k.keyframe_insert("rotation_euler", frame=fr)
        a = 0.35 + tt * 0.42; rexk.location = (20 * math.cos(a), 20 * math.sin(a), 0.2); rexk.rotation_euler = (0, 0, a + math.pi)
        rexk.keyframe_insert("location", frame=fr); rexk.keyframe_insert("rotation_euler", frame=fr)
    return rexk, rexd
def S_pay2(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s37_sunrace", n); rexk, rexd = sun_track(coll, n)
    light(coll, "SUN", (0, 0, 0), 2.5, (1, 0.95, 0.85), rot=(1.0, 0.3, 0.6))
    cam, tgt = camera(coll, (0, -24, 4), (20, 0, 0.5), 30)
    for fr in range(1, n + 1, 3):
        tt = (fr - 1) / FPS; a = 0.35 + tt * 0.42
        key(cam, fr, location=Vector((26 * math.cos(a - 0.22), 26 * math.sin(a - 0.22), 4.5)))
        key(tgt, fr, location=Vector((19 * math.cos(a + 0.05), 19 * math.sin(a + 0.05), 0.8)))
    return sc
def S_pay3(t0, t1):
    n = F(t1 - t0) + 1; sc, coll = space_scene("s38_finish", n); rexk, rexd = sun_track(coll, n)
    aw = 0.35 + 0.42 * (word_t("wins") - t0)            # Rex crosses the line on "wins"
    fx, fy = 20 * math.cos(aw), 20 * math.sin(aw)
    arch = empty(coll, "finish", (fx, fy, 0)); arch.rotation_euler.z = aw
    for o in (box(coll, (fx, fy, 0.3), (3.6, 0.3, 0.05), "f4f1ea", bevel=0.0), box(coll, (fx, fy, 3.0), (4.2, 0.3, 0.4), "e64a3b"),
              box(coll, (fx - 2.0, fy, 1.5), (0.2, 0.2, 3.0), "e64a3b"), box(coll, (fx + 2.0, fy, 1.5), (0.2, 0.2, 3.0), "e64a3b")):
        parent(o, arch)
    t = sign(coll, "FINISH", (fx, fy - 0.2, 2.9), 0.5, "ffffff", 1.0); parent(t, arch)
    arch.rotation_euler.z = aw + math.pi / 2 - math.pi / 2
    ca = aw - 0.25
    cam, tgt = camera(coll, (23 * math.cos(ca), 23 * math.sin(ca), 2.0), (fx, fy, 1.2), 30)
    light(coll, "SUN", (0, 0, 0), 3.0, (1, 0.95, 0.85), rot=(1.0, 0.3, 0.6))
    return sc
def S_pay4(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, dana = room_scene("s39_smile", n, 7)
    smile(rex, F(word_t("smiles") - t0))
    cam, tgt = camera(coll, (0.25, -3.1, 1.6), (0, -1.2, 1.55), 45); cam_move(cam, tgt, n, (0.25, -3.3, 1.6), (0.2, -2.8, 1.6), (0, -1.2, 1.55), (0, -1.2, 1.55))
    return sc
def screen_room(name, n, msg_on=None):
    sc, coll, rex, dana = room_scene(name, n, 7, (0, -1.6, 0), None, math.pi)
    scr = box(coll, (0, 4.7, 4.6), (4.4, 0.1, 1.6), "0e1428", bevel=0.05)
    sm = mat("screen_glow", hexc("29e3ff"), emit=0.0); face = prim("cube", coll, (0, 4.62, 4.6), (2.1, 0.01, 0.72), m=sm)
    emit_key(sm, 1, 0.2)
    return sc, coll, rex, sm
def S_pay5(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, sm = screen_room("s40_screen", n)
    f = F(word_t("says") - t0); emit_key(sm, max(1, f - 14), 0.2); emit_key(sm, f - 6, 3.0)
    sign(coll, "CALDER AI ONLINE", (0, 4.6, 4.45), 0.32, "0e1428", 0.0)
    key(rex["root"], 1, rotation_euler=Euler((0, 0, math.pi))); key(rex["root"], n, rotation_euler=Euler((0.12, 0, math.pi)))
    cam, tgt = camera(coll, (0.6, -4.8, 1.2), (0, 3, 3.0), 28); cam_move(cam, tgt, n, (0.6, -4.8, 1.2), (0.4, -3.6, 1.4), (0, 3, 3.0), (0, 3, 3.4))
    return sc
def S_pay6(t0, t1):
    n = F(t1 - t0) + 1; sc, coll, rex, dana = room_scene("s41_morepower", n, 7, (0, -1.2, 0), None, 0.0)
    surprised(rex, F(word_t("power") - t0))
    blk = prim("plane", coll, (0, -2.55, 1.6), (2, 2, 1), rot=(math.pi / 2, 0, 0), m=mat("black", (0, 0, 0)))
    show_between(blk, n - 18)
    cam, tgt = camera(coll, (0.2, -3.0, 1.55), (0, -1.2, 1.6), 50); cam_move(cam, tgt, n, (0.2, -3.0, 1.55), (0.12, -2.65, 1.58), (0, -1.2, 1.6), (0, -1.2, 1.62))
    return sc

ORDER = [S_hook0, None, S_track_side, S_hook3,  # line 1 handled with hook0/over split
         S_chips0, S_chips1, S_chips2, S_chips3, S_chips4, S_chips5, S_chips6, S_chips7,
         S_every0, S_every1, S_every2, S_every3, S_every4, S_every5, S_room_step("s18_power", 3, red=True), S_every7, S_every8, S_every9, S_every10,
         S_space0, S_space1, S_space2, S_space3, S_space4, S_space5, S_space6, S_space7, S_space8, S_space9, S_space10, S_space11,
         S_pay0, S_pay1, S_pay2, S_pay3, S_pay4, S_pay5, S_pay6]

def build_full(only=None):
    B = bounds(); shots = []
    cut1 = word_t("literal") - 0.12
    plan = [("00", S_hook0, B[0][0], cut1), ("01", S_track_over, cut1, B[1][1])]
    for i in range(2, len(LINES)): plan.append((f"{i:02d}", ORDER[i], B[i][0], B[i][1]))
    for k, fn, a, b in plan:
        if only and k not in only: continue
        random.seed(int(k)); CUR_T0[0] = a; sc = fn(a, b); shots.append((k, sc, a, b))
        print("built", k, sc.name, sc.frame_end, flush=True)
    return shots
