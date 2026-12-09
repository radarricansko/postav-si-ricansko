# Rozpohybování hotové postavy: spustí skript postavy, těsně před focením pootočí části těla podle pravidel a vyfotí jeden snímek.
#   NOGROUND=1 PH=0.25 POHYB=chuze KAM=p34 python3 animuj.py snehulak /tmp/x/f03.png      (DUMP=1 vypíše části a skončí)
import sys, os, re, json, math
JM, OUT = sys.argv[1], sys.argv[2]; sys.argv = [sys.argv[0], OUT]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), JM + ".py")).read()
src = re.sub(r"\nshoot\(.*", "\n_anim()\n", src, flags=re.S)
def _anim():
    import bpy
    from mathutils import Vector, Matrix
    G = globals()
    obs = [o for o in bpy.data.objects if o.type == "MESH" and not getattr(o, "is_shadow_catcher", False)]
    for o in list(obs):      # velké volné kusy ledu kolem golema do krajiny nepatří
        if o.name.startswith("strep") and max(o.dimensions) > 1.5: obs.remove(o); bpy.data.objects.remove(o)
    def info(o):
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; lo = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb))); hi = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
        return (lo + hi) / 2, hi - lo, lo, hi
    if os.environ.get("DUMP"):
        for o in obs:
            c, s, lo, hi = info(o); print("OBJ %-14s c=(%.2f %.2f %.2f) s=(%.2f %.2f %.2f)" % (o.name, c.x, c.y, c.z, s.x, s.y, s.z))
        return
    PH = float(os.environ.get("PH", 0)); T = 2 * math.pi * PH; POHYB = os.environ.get("POHYB", "chuze")
    def rot(o, pivot, axis, ang):
        P = Vector(pivot); o.matrix_world = Matrix.Translation(P) @ Matrix.Rotation(ang, 4, axis) @ Matrix.Translation(-P) @ o.matrix_world
    def mv(o, d): o.matrix_world = Matrix.Translation(Vector(d)) @ o.matrix_world
    for o in obs:
        c, s, lo, hi = info(o)
        for pred, fn in PRAVIDLA[JM](POHYB, T): 
            if pred(o.name, c, s): fn(o, c, s, rot, mv)
    KAM = {"p34": G["CAM_P34"], "predek": G["CAM_PREDEK"], "zada": G["CAM_ZADA"]}[os.environ.get("KAM", "p34")]
    G["camera"](*KAM); G["render"](OUT)
S, C = math.sin, math.cos
HLAVA_S = ("hlava", "oko", "zhar", "oboci", "mrkev", "tlama", "zub", "krempa", "valec", "paska")
def snehulak(P, T):
    zl = P == "zlost"
    return [
     (lambda n, c, s: True, lambda o, c, s, rot, mv: rot(o, (0, 0, 0), "Y", (.04 if zl else .09) * S(T))),                      # kolébání celého těla
     (lambda n, c, s: n.startswith("vetev") and c.x < 0, lambda o, c, s, rot, mv: rot(o, (-.7, 0, 2.5), "Y", (.45 + .4 * S(2 * T)) if zl else .3 * S(T))),
     (lambda n, c, s: n.startswith("vetev") and c.x > 0, lambda o, c, s, rot, mv: rot(o, (.7, 0, 2.5), "Y", -(.45 + .4 * S(2 * T + 1.7)) if zl else .3 * S(T))),
     (lambda n, c, s: n.startswith(HLAVA_S), lambda o, c, s, rot, mv: rot(o, (0, 0, 2.6), "X", (.14 * S(2 * T) - .06) if zl else .05 * S(2 * T))),
    ]
def kapr(P, T):
    zl = P == "zlost"
    return [
     (lambda n, c, s: True, lambda o, c, s, rot, mv: rot(o, (0, 0, 1.6), "Z", .1 * S(T))),
     (lambda n, c, s: n.startswith("ocas"), lambda o, c, s, rot, mv: rot(o, (0, c.y - s.y * .5 if c.y > 0 else c.y + s.y * .5, c.z), "Z", .45 * S(T + 1.2))),
     (lambda n, c, s: n.startswith("noha") and c.x < 0, lambda o, c, s, rot, mv: (rot(o, (c.x, c.y, c.z + s.z * .5), "X", (.2 if zl else .5) * S(T)), mv(o, (0, 0, .12 * max(0, C(T)))))),
     (lambda n, c, s: n.startswith("noha") and c.x > 0, lambda o, c, s, rot, mv: (rot(o, (c.x, c.y, c.z + s.z * .5), "X", -(.2 if zl else .5) * S(T)), mv(o, (0, 0, .12 * max(0, -C(T)))))),
     (lambda n, c, s: n.startswith("vous"), lambda o, c, s, rot, mv: rot(o, (c.x * .5, c.y, c.z + s.z * .4), "Y", .3 * S(2 * T + c.x))),
     (lambda n, c, s: n.startswith("blana") or n.startswith("hrbet"), lambda o, c, s, rot, mv: rot(o, (0, c.y, c.z - s.z * .5), "Y", .14 * S(2 * T))),
    ] + ([(lambda n, c, s: True, lambda o, c, s, rot, mv: rot(o, (0, 1.2, 0.4), "X", -(.24 + .1 * S(2 * T))))] if zl else [])       # zlost: vzepne se
RUKA_G = ("paze", "predlokti", "pest", "prst"); NOHA_G = ("stehno", "chodidlo"); HLAVA_G = ("hlava", "celist", "celo", "koruna", "oko", "zub")
def golem(P, T):
    zl = P == "zlost"
    return [
     (lambda n, c, s: True, lambda o, c, s, rot, mv: rot(o, (0, 0, 0), "Y", .05 * S(T))),
     (lambda n, c, s: n.startswith(RUKA_G) and c.x < 0, lambda o, c, s, rot, mv: rot(o, (-1.4, 0, 3.1), "Y", 2.65 + .25 * S(2 * T)) if zl else rot(o, (-1.4, 0, 3.1), "X", .5 * S(T))),
     (lambda n, c, s: n.startswith(RUKA_G) and c.x > 0, lambda o, c, s, rot, mv: rot(o, (1.4, 0, 3.1), "Y", -(2.65 + .25 * S(2 * T + 1.5))) if zl else rot(o, (1.4, 0, 3.1), "X", -.5 * S(T))),
     (lambda n, c, s: n.startswith(NOHA_G) and c.x < 0, lambda o, c, s, rot, mv: (rot(o, (c.x, 0, 1.3), "X", 0 if zl else -.4 * S(T)), mv(o, (0, 0, .16 * max(0, S(T) if zl else C(T)))))),
     (lambda n, c, s: n.startswith(NOHA_G) and c.x > 0, lambda o, c, s, rot, mv: (rot(o, (c.x, 0, 1.3), "X", 0 if zl else .4 * S(T)), mv(o, (0, 0, .16 * max(0, -S(T) if zl else -C(T)))))),
     (lambda n, c, s: n.startswith(HLAVA_G), lambda o, c, s, rot, mv: rot(o, (0, 0, 3.5), "X", .08 * S(2 * T) - (.14 if zl else 0))),
    ]
GOLEM = {"rameno": 3.6, "hlava": 3.9, "paze": 1.25, "kycle": 1.6}
PRAVIDLA = {"snehulak": snehulak, "kapr": kapr, "golem": golem}
KAMERY = {"snehulak": (((5.6, -8.6, 4.2), (0, 0, 2.0), 50), ((0.8, -10.5, 2.6), (0, 0, 2.2), 50), ((-5.0, 9.0, 4.4), (0, 0, 2.0), 50)),
          "kapr": (((6.0, -8.6, 3.8), (0, 0, 1.7), 50), ((0.8, -10.5, 2.2), (0, 0, 1.9), 50), ((-5.4, 9.2, 4.0), (0, 0, 1.7), 50)),
          "golem": (((7.4, -11.8, 5.4), (0, 0, 2.6), 50), ((1.0, -15.5, 3.0), (0, 0, 3.3), 50), ((-6.8, 12.4, 5.4), (0, 0, 2.6), 50))}
CAM_P34, CAM_PREDEK, CAM_ZADA = KAMERY[JM]
os.environ.setdefault("NOGROUND", "1")
exec(compile(src, JM + ".py", "exec"), globals())
