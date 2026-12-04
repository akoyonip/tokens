"""Blender build for the vertical 3D explainer (Blender 4.0, Eevee).
  blender -b -P build.py -- --section hook --out renders/hook --res 1.0 [--save episode.blend]
Each shot is its own Blender scene (shared character/prop library); episode.json + audio/lines.json
drive timing, so editing the script and rerunning tts.py + this file rebuilds the episode."""
import bpy, bmesh, json, math, os, sys
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(k, d=None):
    return argv[argv.index(k) + 1] if k in argv else d
SECTION, OUT, RES, SAVE = arg("--section", "hook"), arg("--out", os.path.join(HERE, "renders")), float(arg("--res", "1.0")), arg("--save")
FPS = 30
LINES = json.load(open(os.path.join(HERE, "audio/lines.json")))
WORDS = json.load(open(os.path.join(HERE, "audio/words.json")))
CUR_T0 = [0.0]
def word_t(w, after=None):
    after = CUR_T0[0] - 0.05 if after is None else after
    for x in WORDS:
        if x["t0"] >= after and x["w"].lower().strip(".,!?") == w.lower(): return x["t0"]
    raise KeyError(w)
F = lambda sec: int(round(sec * FPS))

# ---------------------------------------------------------------- materials
_mats = {}
def mat(name, rgb, emit=0.0, rough=0.55):
    if name in _mats: return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1); b.inputs["Emission Strength"].default_value = emit
    _mats[name] = m; return m
def hexc(h): h = h.lstrip("#"); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
WHITE, INK = hexc("f4f1ea"), hexc("1d1f26")

def link(o, coll):
    for c in o.users_collection: c.objects.unlink(o)
    coll.objects.link(o); return o
def prim(kind, coll, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), m=None, bevel=0.0, smooth=True, **kw):
    getattr(bpy.ops.mesh, f"primitive_{kind}_add")(location=loc, rotation=rot, **kw)
    o = bpy.context.active_object; o.scale = scale
    if m: o.data.materials.append(m)
    if smooth and kind in ("uv_sphere", "cylinder", "torus"): bpy.ops.object.shade_smooth()
    if bevel:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bevel; b.segments = 3
    return link(o, coll)
def empty(coll, name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); o.location = loc; coll.objects.link(o); return o
def parent(child, par):
    child.parent = par; child.matrix_parent_inverse = par.matrix_world.inverted(); return child
def text3d(coll, s, loc, size=0.5, m=None, rot=(math.pi / 2, 0, 0), extrude=0.02, align="CENTER"):
    cu = bpy.data.curves.new("t", "FONT"); cu.body = s; cu.size = size; cu.extrude = extrude; cu.align_x = align
    f = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    if os.path.exists(f): cu.font = bpy.data.fonts.load(f, check_existing=True)
    o = bpy.data.objects.new("text", cu); o.location = loc; o.rotation_euler = rot; coll.objects.link(o)
    if m: o.data.materials.append(m)
    return o

# ---------------------------------------------------------------- character rig
def character(coll, name, outfit, hair="quiff", hair_col="2b2622", accessory=None, scale=1.0):
    """Big round white head, simple face, oval torso, thin dark limbs, rounded feet.
    Returns dict of parts; root faces -Y (towards a camera on -Y)."""
    root = empty(coll, name)
    S = scale
    head = prim("uv_sphere", coll, (0, 0, 1.55 * S), (0.5 * S, 0.47 * S, 0.5 * S), m=mat("skin", WHITE, rough=0.4), segments=40, ring_count=24)
    parent(head, root)
    face = empty(coll, name + "_face", (0, 0, 1.55 * S)); parent(face, head)
    ink = mat("ink", INK, rough=0.3)
    eyes = []
    for sx in (-1, 1):
        e = prim("uv_sphere", coll, (sx * 0.15 * S, -0.44 * S, 1.6 * S), (0.045 * S, 0.02 * S, 0.06 * S), m=ink, segments=16, ring_count=8)
        eyes.append(parent(e, face))
    brows = []
    for sx in (-1, 1):
        b = prim("cube", coll, (sx * 0.15 * S, -0.45 * S, 1.73 * S), (0.075 * S, 0.012 * S, 0.014 * S), m=ink, bevel=0.01 * S)
        brows.append(parent(b, face))
    mouth = prim("cube", coll, (0, -0.47 * S, 1.42 * S), (0.07 * S, 0.012 * S, 0.012 * S), m=ink, bevel=0.01 * S)
    parent(mouth, face)
    hc = mat("hair_" + hair_col, hexc(hair_col), rough=0.6)
    if hair == "quiff":
        h = prim("uv_sphere", coll, (0, 0.04 * S, 1.86 * S), (0.46 * S, 0.44 * S, 0.22 * S), m=hc); parent(h, head)
        q = prim("uv_sphere", coll, (0, -0.2 * S, 2.0 * S), (0.3 * S, 0.22 * S, 0.14 * S), rot=(0.5, 0, 0), m=hc); parent(q, head)
    elif hair == "bob":
        h = prim("uv_sphere", coll, (0, 0.05 * S, 1.66 * S), (0.54 * S, 0.5 * S, 0.44 * S), m=hc); parent(h, head)
        fr = prim("uv_sphere", coll, (0, -0.3 * S, 1.86 * S), (0.42 * S, 0.16 * S, 0.1 * S), m=hc); parent(fr, head)
    elif hair == "cap":
        h = prim("uv_sphere", coll, (0, 0, 1.82 * S), (0.5 * S, 0.48 * S, 0.3 * S), m=hc); parent(h, head)
        v = prim("cube", coll, (0, -0.5 * S, 1.86 * S), (0.3 * S, 0.18 * S, 0.02 * S), m=hc, bevel=0.02 * S); parent(v, head)
    torso = prim("uv_sphere", coll, (0, 0, 0.78 * S), (0.3 * S, 0.24 * S, 0.38 * S), m=mat("out_" + outfit, hexc(outfit)), segments=32, ring_count=16)
    parent(torso, root)
    limbs = {}
    for side, sx in (("l", -1), ("r", 1)):
        leg = prim("cylinder", coll, (sx * 0.12 * S, 0, 0.24 * S), (0.035 * S, 0.035 * S, 0.24 * S), m=ink, vertices=12)
        foot = prim("uv_sphere", coll, (sx * 0.12 * S, -0.05 * S, 0.03 * S), (0.08 * S, 0.12 * S, 0.05 * S), m=ink, segments=16, ring_count=8)
        arm_piv = empty(coll, f"{name}_arm_{side}", (sx * 0.3 * S, 0, 1.0 * S)); parent(arm_piv, root)
        arm = prim("cylinder", coll, (sx * 0.34 * S, 0, 0.76 * S), (0.028 * S, 0.028 * S, 0.24 * S), rot=(0, sx * 0.12, 0), m=ink, vertices=12)
        hand = prim("uv_sphere", coll, (sx * 0.37 * S, 0, 0.52 * S), (0.05 * S, 0.05 * S, 0.05 * S), m=ink, segments=12, ring_count=8)
        parent(leg, root); parent(foot, root); parent(arm, arm_piv); parent(hand, arm_piv)
        limbs[side] = arm_piv
    if accessory == "rocket_pin":
        p = prim("cone", coll, (0.14 * S, -0.24 * S, 0.98 * S), (0.03 * S, 0.03 * S, 0.06 * S), m=mat("orange", hexc("ff7a1a"), emit=0.6), vertices=8); parent(p, torso)
    if accessory == "glasses":
        for sx in (-1, 1):
            g = prim("torus", coll, (sx * 0.15 * S, -0.47 * S, 1.6 * S), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=ink, major_radius=0.085 * S, minor_radius=0.008 * S); parent(g, face)
    if accessory == "tablet":
        t = prim("cube", coll, (0.3 * S, -0.22 * S, 0.7 * S), (0.13 * S, 0.01 * S, 0.17 * S), rot=(0.3, 0, 0), m=mat("tablet", hexc("1a1f2e"), emit=0.0), bevel=0.01); parent(t, limbs["r"])
    return {"root": root, "head": head, "face": face, "brows": brows, "eyes": eyes, "mouth": mouth, "arms": limbs, "torso": torso}

def brow_raise(ch, frame, which=0, up=0.06, hold=30):
    b = ch["brows"][which]; z0 = b.location.z
    for fr, z, r in ((frame - 4, z0, 0), (frame, z0 + up, -0.25 if which == 0 else 0.25), (frame + hold, z0 + up, -0.25 if which == 0 else 0.25), (frame + hold + 6, z0, 0)):
        b.location.z = z; b.rotation_euler.y = r
        b.keyframe_insert("location", frame=fr); b.keyframe_insert("rotation_euler", frame=fr)

# ---------------------------------------------------------------- scene helpers
def new_scene(name, frames, world=(0.02, 0.025, 0.05)):
    sc = bpy.data.scenes.new(name); bpy.context.window.scene = sc
    sc.render.engine = "BLENDER_EEVEE"; sc.render.fps = FPS
    sc.render.resolution_x, sc.render.resolution_y = int(1080 * RES), int(1920 * RES)
    sc.frame_start, sc.frame_end = 1, frames
    e = sc.eevee; e.use_gtao = True; e.gtao_distance = 0.6; e.use_bloom = True; e.bloom_intensity = 0.04; e.use_soft_shadows = True
    e.taa_render_samples = 24; e.shadow_cube_size = "1024"; e.shadow_cascade_size = "2048"
    w = bpy.data.worlds.new(name + "_w"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*world, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.0; sc.world = w
    sc.view_settings.view_transform = "Filmic"; sc.view_settings.look = "Medium High Contrast"
    return sc, sc.collection
def camera(coll, loc, look, lens=35):
    cd = bpy.data.cameras.new("cam"); cd.lens = lens; cd.sensor_width = 24
    c = bpy.data.objects.new("cam", cd); c.location = loc; coll.objects.link(c)
    tgt = empty(coll, "cam_target", look)
    tr = c.constraints.new("TRACK_TO"); tr.target = tgt; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
    bpy.context.scene.camera = c; return c, tgt
def key(o, frame, **props):
    for k, v in props.items():
        setattr(o, k, v); o.keyframe_insert(k, frame=frame)
def light(coll, kind, loc, energy, color=(1, 1, 1), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new("l", kind); ld.energy = energy; ld.color = color
    if kind == "AREA": ld.size = size
    if kind == "SUN": ld.angle = 0.15
    o = bpy.data.objects.new("l", ld); o.location = loc; o.rotation_euler = rot; coll.objects.link(o); return o
def ease_all(o):
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = "BEZIER"; kp.easing = "AUTO"

# ---------------------------------------------------------------- sets
def command_room(coll, board_step=0):
    navy, navy2 = mat("navy", hexc("1b2440")), mat("navy2", hexc("141b33"))
    prim("cube", coll, (0, 0, -0.05), (8, 8, 0.05), m=navy2)                                  # floor
    prim("cube", coll, (0, 5, 3), (8, 0.1, 3.2), m=navy)                                      # back wall
    for sx in (-1, 1): prim("cube", coll, (sx * 6, 0, 3), (0.1, 8, 3.2), m=navy)
    pink = mat("pink_win", hexc("ff8fb8"), emit=3.0)
    for x in (-4.2, 4.2):
        prim("cube", coll, (x, 4.88, 3.2), (1.0, 0.02, 1.5), m=pink)
        prim("cube", coll, (x, 4.86, 3.2), (0.03, 0.02, 1.5), m=navy)
    # the globe + ring
    g = prim("uv_sphere", coll, (0, 1.2, 1.6), (0.95, 0.95, 0.95), m=mat("globe", hexc("29e3ff"), emit=2.2), segments=48, ring_count=24)
    gw = prim("uv_sphere", coll, (0, 1.2, 1.6), (0.97, 0.97, 0.97), m=mat("globe_grid", hexc("0b6f8a"), emit=0.6), segments=18, ring_count=10, smooth=False)
    wf = gw.modifiers.new("wf", "WIREFRAME"); wf.thickness = 0.012
    ring = prim("torus", coll, (0, 1.2, 1.6), (1, 1, 1), rot=(1.25, 0.25, 0), m=mat("ring", hexc("ffd23a"), emit=1.5), major_radius=1.35, minor_radius=0.035)
    prim("cylinder", coll, (0, 1.2, 0.3), (0.6, 0.6, 0.3), m=mat("plinth", hexc("2a355c")), vertices=48)
    # the plan board
    prim("cube", coll, (2.9, 4.82, 2.4), (1.35, 0.05, 1.15), m=mat("board", hexc("0e1428")), bevel=0.03)
    text3d(coll, "THE PLAN", (2.9, 4.74, 3.25), 0.24, mat("board_title", hexc("ffd23a"), emit=1.0))
    steps = ["1 CHIPS", "2 FACTORY", "3 EVERYWHERE", "4 POWER?", "5 MOON", "6 ORBIT", "7 SUN"]
    for i, s in enumerate(steps):
        on = i < board_step
        text3d(coll, ("✓ " if on else "   ") + s, (1.75, 4.74, 2.92 - i * 0.24), 0.15,
               mat("board_on" if on else "board_off", hexc("5dffa3") if on else hexc("5b6b9a"), emit=0.9 if on else 0.2), align="LEFT")
    light(coll, "AREA", (0, -2, 5), 400, (0.75, 0.82, 1.0), 6, (0.4, 0, 0))
    light(coll, "POINT", (0, 1.2, 1.6), 120, (0.3, 0.95, 1.0))
    return g, ring

def ellipse_annulus(coll, rx, ry, w, m, z=0.01, n=96):
    me = bpy.data.meshes.new("track"); bm = bmesh.new()
    outer = [bm.verts.new(((rx + w) * math.cos(2 * math.pi * i / n), (ry + w) * math.sin(2 * math.pi * i / n), z)) for i in range(n)]
    inner = [bm.verts.new(((rx - w) * math.cos(2 * math.pi * i / n), (ry - w) * math.sin(2 * math.pi * i / n), z)) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((outer[i], outer[j], inner[j], inner[i]))
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("track", me); coll.objects.link(o); o.data.materials.append(m); return o

def kart(coll, label, col, driver_outfit, driver_hair="cap", hair_col="2b2622", acc=None):
    root = empty(coll, "kart_" + label); root.scale = (1.5, 1.5, 1.5)
    body = prim("cube", coll, (0, 0, 0.28), (0.45, 0.8, 0.14), m=mat("kart_" + col, hexc(col), rough=0.35), bevel=0.08); parent(body, root)
    nose = prim("cube", coll, (0, -0.85, 0.24), (0.3, 0.2, 0.08), m=mat("kart_" + col, hexc(col)), bevel=0.06); parent(nose, root)
    for x in (-0.52, 0.52):
        for y in (-0.55, 0.55):
            wh = prim("cylinder", coll, (x, y, 0.18), (0.18, 0.18, 0.08), rot=(0, math.pi / 2, 0), m=mat("tyre", hexc("15161a"), rough=0.8), vertices=20); parent(wh, root)
    tag = text3d(coll, label, (0, 0.82, 0.32), 0.17, mat("kart_label", hexc("ffffff"), emit=0.8), rot=(math.pi / 2, 0, math.pi))
    parent(tag, root)
    d = character(coll, "drv_" + label, driver_outfit, driver_hair, hair_col, acc, scale=0.55)
    d["root"].location = (0, 0.1, 0.18); parent(d["root"], root)
    return root, d

# ---------------------------------------------------------------- shots (hook)
def shot_rex_closeup(t0, t1):
    n = F(t1 - t0) + 1
    sc, coll = new_scene("hook_A_room", n)
    command_room(coll, 0)
    rex = character(coll, "rex", "4d535e", "quiff", "2a2420", "rocket_pin")
    rex["root"].location = (0, -1.2, 0); rex["root"].rotation_euler = (0, 0, 0.12)
    cam, tgt = camera(coll, (0.35, -4.4, 0.75), (0, -1.2, 1.5), 32)
    key(cam, 1, location=Vector((0.35, -4.4, 0.75))); key(cam, n, location=Vector((0.25, -3.35, 0.95)))
    ease_all(cam)
    # dry acting: tiny head tilt; one brow goes up on "metaphorical"
    key(rex["head"], 1, rotation_euler=Euler((0, 0, 0))); key(rex["head"], n, rotation_euler=Euler((0, 0.06, 0.05)))
    brow_raise(rex, F(word_t("metaphorical") - t0), 0, 0.05, 40)
    light(coll, "AREA", (-1.5, -3.5, 2.6), 180, (1, 0.93, 0.85), 2, (0.9, 0, -0.4))
    return sc

KARTS = [("NEURA", "e64a3b", "e64a3b"), ("OMNIX", "3b7be6", "3b7be6"), ("DEEPLY", "8a4ae6", "8a4ae6"), ("BYTEFORGE", "2fbf71", "2fbf71"), ("PROMPTA", "f0b429", "f0b429")]
def track_world(coll):
    prim("plane", coll, (0, 0, 0), (40, 40, 1), m=mat("grass", hexc("5aa35a"), rough=0.9))
    ellipse_annulus(coll, 9, 5.5, 1.4, mat("asphalt", hexc("3c3f47"), rough=0.85))
    ellipse_annulus(coll, 9, 5.5, 0.04, mat("lane", hexc("f4f1ea"), rough=0.6), z=0.02)
    for sgn in (-1, 1): ellipse_annulus(coll, 9, 5.5 + sgn * 1.45, 0.06, mat("kerb", hexc("e64a3b")), z=0.03)
    # start/finish + pit lane + grandstand blocks
    prim("cube", coll, (0, -5.5, 0.03), (0.15, 1.4, 0.02), m=mat("finish", hexc("f4f1ea")))
    prim("cube", coll, (0, -9.2, 0.02), (6, 0.9, 0.02), m=mat("pit", hexc("4d515c")))
    for i in range(8):
        prim("cube", coll, (-7 + i * 2, 9.5, 0.4 + (i % 2) * 0.1), (0.9, 0.9, 0.4), m=mat("stand", hexc("dfe3ea")), bevel=0.05)
    sun = light(coll, "SUN", (0, 0, 10), 3.2, (1, 0.97, 0.9), rot=(0.6, 0.2, 0.4))
    return sun
def place_on_track(o, u, z=0.0, lane=0.0):
    a = 2 * math.pi * u; rx, ry = 9 + lane, 5.5 + lane
    x, y = rx * math.cos(a), ry * math.sin(a)
    tx, ty = -rx * math.sin(a), ry * math.cos(a)               # tangent (counter-clockwise travel)
    o.location = (x, y, z); o.rotation_euler = (0, 0, math.atan2(ty, tx) - math.pi / 2 + math.pi)
def shot_track_overhead(t0, t1):
    n = F(t1 - t0) + 1
    sc, coll = new_scene("hook_B_track", n, world=(0.35, 0.6, 0.95))
    track_world(coll)
    karts = [kart(coll, lab, col, out) for lab, col, out in KARTS]
    rexk, rexd = kart(coll, "CALDER AI", "8a8f99", "4d535e", "quiff", "2a2420", "rocket_pin")
    for fr in range(1, n + 1, 2):
        tt = (fr - 1) / FPS
        for i, (k, d) in enumerate(karts):
            place_on_track(k, 0.68 - i * 0.03 + tt * 0.07, 0, lane=(-0.5 if i % 2 else 0.5)); k.keyframe_insert("location", frame=fr); k.keyframe_insert("rotation_euler", frame=fr)
        place_on_track(rexk, 0.62 + tt * 0.02, 0.03 * math.sin(tt * 40), lane=0.0)            # last, sputtering
        rexk.keyframe_insert("location", frame=fr); rexk.keyframe_insert("rotation_euler", frame=fr)
    # smoke puffs behind Rex's kart
    cam, tgt = camera(coll, (-2, -15, 15), (-4, -4.5, 0), 26)
    key(cam, 1, location=Vector((1.5, -15, 15))); key(cam, n, location=Vector((-1.5, -14, 13))); ease_all(cam)
    return sc, rexk
def shot_track_side(t0, t1):
    n = F(t1 - t0) + 1
    sc, coll = new_scene("hook_C_side", n, world=(0.35, 0.6, 0.95))
    track_world(coll)
    rexk, rexd = kart(coll, "CALDER AI", "8a8f99", "4d535e", "quiff", "2a2420", "rocket_pin")
    others = [kart(coll, lab, col, out) for lab, col, out in KARTS[:3]]
    dana = character(coll, "dana", "1f9e95", "bob", "15161a", "glasses")
    dana["root"].location = (1.2, -7.6, 0.02); dana["root"].rotation_euler = (0, 0, 0)
    # straight along the bottom of the track (y = -5.5): Rex crawls +x, others overtake
    for fr in range(1, n + 1):
        tt = (fr - 1) / FPS
        rexk.location = (-2.5 + tt * 1.6, -5.5, 0.03 * abs(math.sin(tt * 35))); rexk.rotation_euler = (0, 0, math.pi / 2 + math.pi)
        rexk.keyframe_insert("location", frame=fr); rexk.keyframe_insert("rotation_euler", frame=fr)
        for i, (k, d) in enumerate(others):
            k.location = (-14 - i * 4 + tt * (9 + i), -5.5 + (0.55 if i % 2 else -0.55), 0); k.rotation_euler = (0, 0, math.pi / 2 + math.pi)
            k.keyframe_insert("location", frame=fr); k.keyframe_insert("rotation_euler", frame=fr)
    cam, tgt = camera(coll, (-2.5, -12.5, 1.2), (-2.5, -5.5, 0.6), 30)
    for fr in (1, n):
        tt = (fr - 1) / FPS
        key(cam, fr, location=Vector((-2.5 + tt * 1.6, -12.5, 1.4))); key(tgt, fr, location=Vector((-2.2 + tt * 1.6, -5.5, 0.7)))
    for o in (cam, tgt):
        for fc in o.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
    # Dana's single raised eyebrow on "losing"; she turns her head to camera
    brow_raise(dana, F(word_t("losing") - t0), 1, 0.06, 45)
    key(dana["head"], 1, rotation_euler=Euler((0, 0, 0.8)))
    key(dana["head"], F(word_t("losing") - t0) - 6, rotation_euler=Euler((0, 0, 0.8)))
    key(dana["head"], F(word_t("losing") - t0) + 2, rotation_euler=Euler((0, 0, 0.0)))
    return sc

def build_hook():
    L = [l for l in LINES if l["section"] == "hook"]
    cut1 = word_t("literal") - 0.12                 # clean cut lands the joke on "literal"
    cut2 = word_t("now") + 0.1
    end = L[2]["end"] + 0.9
    return [("A", shot_rex_closeup(0.0, cut1), 0.0, cut1), ("B", shot_track_overhead(cut1, cut2)[0], cut1, cut2), ("C", shot_track_side(cut2, end), cut2, end)]

# ---------------------------------------------------------------- main
for s in list(bpy.data.scenes): pass
if SECTION == "full":
    exec(open(os.path.join(HERE, "shots_full.py")).read())
    _only = arg("--only"); _only = _only.split(",") if _only else None
    shots = build_full(_only)
else:
    shots = build_hook()
if bpy.data.scenes.get("Scene"): bpy.data.scenes.remove(bpy.data.scenes["Scene"])
json.dump([{"shot": k, "scene": sc.name, "t0": round(a, 3), "t1": round(b, 3), "frames": sc.frame_end} for k, sc, a, b in shots],
          open(os.path.join(HERE, f"audio/{SECTION}_shots.json"), "w"), indent=1)
if SAVE: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, SAVE))
if "--render" in argv:
    for k, sc, a, b in shots:
        bpy.context.window.scene = sc
        seg = os.path.join(OUT, f"seg_{k}.mp4")
        if os.path.exists(seg) and "--force" not in argv: continue
        sc.eevee.taa_render_samples = int(arg("--samples", "24"))
        fdir = os.path.join(OUT, f"f_{k}"); os.makedirs(fdir, exist_ok=True)
        sc.render.filepath = os.path.join(fdir, "f_")
        sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 93
        bpy.ops.render.render(animation=True, scene=sc.name)
        import subprocess, shutil
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(fdir, "f_%04d.jpg"),
                        "-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", seg], check=True)
        shutil.rmtree(fdir); print("SEG", k, flush=True)
print("BUILD OK", [(k, sc.frame_end) for k, sc, a, b in shots])
