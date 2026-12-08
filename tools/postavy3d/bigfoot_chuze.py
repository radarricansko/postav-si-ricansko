import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out/bigfoot"
VAR = "A"          # A = tvář ve stínu srsti, B = opičí tvář
CAMS = os.environ.get("CAMS", "telo").split(",")
sc = stage(int(os.environ.get("W", 520)), int(os.environ.get("H", 640)))
for o in list(bpy.data.objects):
    if getattr(o, "is_shadow_catcher", False): bpy.data.objects.remove(o)      # bez stínové plochy: kolem postavy nesmí být obdélník
PH = float(os.environ.get("PH", 0)); TAU = 2 * math.pi
A = math.sin(TAU * PH); Cc = math.cos(TAU * PH); BOB = .07 * abs(Cc)
MODE = os.environ.get("MODE", "chuze")       # chuze = chůze, zlost = stojí, dupe a mává rukama nad hlavou
if MODE == "zlost": BOB = .1 * abs(Cc)
def leg(s):
    if MODE == "zlost": return (0, .2 * max(0, Cc * s))
    a = A * s; return (-.5 * a, .24 * max(0, Cc * s))          # (dy, dz) kotníku: dopředu je -y
def armx(s):                                                    # zlost: (dx, dy, dz) zápěstí
    w = math.sin(TAU * PH * 2 + (0 if s < 0 else 1.6)); return (-s * (.25 + .25 * w), -.35, 2.75 + .3 * w + BOB)
def arm(s):  a = -A * s; return (-.55 * a, .1 * abs(a) + BOB)
_snap = lambda: set(o.name for o in bpy.data.objects)
def _mv(before, dy, dz, dx=0, flip=None):
    from mathutils import Matrix
    for o in bpy.data.objects:
        if o.name in before: continue
        if flip:      # otočit ruku vzhůru kolem zápěstí
            P = Vector(flip); o.matrix_world = Matrix.Translation(P) @ Matrix.Rotation(math.pi, 4, "X") @ Matrix.Translation(-P) @ o.matrix_world
        o.location.x += dx; o.location.y += dy; o.location.z += dz

FUR = "#3a2618"; FC = ("#2a1a10", "#5e3e27")
skin = mat("kuze", "#4a3426", .55, sss=.05); dark = mat("tmava", "#150d08", .85)
eye_m = mat("oko", "#ffe45a", .3, emit="#ffc61a", strength=5); tooth = mat("zub", "#f3eedc", .35); nail = mat("nehet", "#120b06", .4)
J = [(0, 0, 1.55, .55, .45), (0, 0, 2.25, .85, .6), (0, 0, 2.95, 1.0, .72), (0, -.05, 3.45, .5, .45),
     (-.42, 0, 1.4, .36, .34), (-.46, -.05, .8, .32, .3), (-.46, 0, .3, .26, .26), (-.46, -.2, .2, .2, .22),
     (.42, 0, 1.4, .36, .34), (.46, -.05, .8, .32, .3), (.46, 0, .3, .26, .26), (.46, -.2, .2, .2, .22),
     (-1.15, 0, 3.0, .44, .44), (-1.7, -.1, 2.1, .38, .38), (-1.82, -.3, 1.35, .3, .3), (-1.82, -.36, .98, .3, .22),
     (1.15, 0, 3.0, .44, .44), (1.7, -.1, 2.1, .38, .38), (1.82, -.3, 1.35, .3, .3), (1.82, -.36, .98, .3, .22)]
E = [(0, 1), (1, 2), (2, 3), (0, 4), (4, 5), (5, 6), (6, 7), (0, 8), (8, 9), (9, 10), (10, 11), (2, 12), (12, 13), (13, 14), (14, 15), (2, 16), (16, 17), (17, 18), (18, 19)]
J = [list(j) for j in J]
for i in (0, 1, 2, 3, 12, 16): J[i][2] += BOB
J[2][1] -= .06; J[3][1] -= .1                                            # mírný předklon
for s_, (hip, knee, ank, toe) in ((-1, (4, 5, 6, 7)), (1, (8, 9, 10, 11))):
    dy, dz = leg(s_); J[knee][1] += dy * .55; J[knee][2] += dz * .6; J[ank][1] += dy; J[ank][2] += dz; J[toe][1] += dy; J[toe][2] += dz
for s_, (sh, el, wr, ha) in ((-1, (12, 13, 14, 15)), (1, (16, 17, 18, 19))):
    if MODE == "zlost":
        dx, dy, dz = armx(s_); J[el][0] += s_ * .25; J[el][1] -= .15; J[el][2] += 1.25 + BOB
        J[wr][0] += dx; J[wr][1] += dy; J[wr][2] += dz; J[ha][0] += dx; J[ha][1] += dy - .1; J[ha][2] += dz + .75
    else:
        dy, dz = arm(s_); J[el][1] += dy * .5; J[el][2] += BOB; J[wr][1] += dy; J[wr][2] += dz; J[ha][1] += dy; J[ha][2] += dz
J = [tuple(j) for j in J]
body = skin_body("telo", J, E, FUR, subs=2, bump=.07, bump_scale=1.2); bake(body); log("telo")
vgroup(body, "srst", lambda c: 0 if c.z < .3 else (.15 if (c.z < 1.12 and abs(c.x) > 1.5) else 1))
fur(body, 6000, .36, FC, children=22, vgroup="srst", clump=.35)

_b = _snap()
# --- hlava
hx, hy, hz = 0, -.12, 3.92
head = ell("hlava", (hx, hy, hz), (.68, .64, .66), FUR, subs=2, material=mat("hl", FUR)); bake(head)
vgroup(head, "h", lambda c: 0 if (c.y < -.15 and abs(c.x) < .56 and -.6 < c.z < .42) else 1)
fur(head, 1300, .17, FC, children=14, vgroup="h", name="furh", clump=.3)
if VAR == "A":      # tvář schovaná ve stínu srsti: svítící oči, tesáky
    ell("tvar", (0, hy - .42, hz - .05), (.42, .36, .42), "#000", material=dark)
    E_("oboci", (0, hy - .72, hz + .17), (.4, .12, .07), dark)
    for s in (-1, 1):
        E_("oko", (s * .17, hy - .76, hz + .04), (.1, .05, .06), eye_m, rot=(0, s * .35, 0))
        E_("zornice", (s * .16, hy - .805, hz + .035), (.025, .015, .045), nail)
        cone("tesak", (s * .15, hy - .76, hz - .22), .035, .16, "#fff", material=tooth, verts=10)
    E_("nos", (0, hy - .8, hz - .1), (.1, .07, .07), mat("nos", "#2e1f15", .4))
    E_("pusa", (0, hy - .74, hz - .3), (.22, .07, .07), mat("p", "#3a0f0c", .5))
    for x in (-.07, 0, .07): cone("zub", (x, hy - .79, hz - .27), .02, .07, "#fff", material=tooth, rot=(math.pi, 0, 0), verts=8)
else:               # opičí tvář z jednoho kusu: nadočnicový val, čenich, líce, brada
    fuse("tvar", [((0, hy - .3, hz - .06), (.44, .36, .46)), ((0, hy - .56, hz + .16), (.46, .16, .11)), ((0, hy - .6, hz - .24), (.3, .24, .2)),
                  ((-.27, hy - .46, hz - .08), (.16, .14, .18)), ((.27, hy - .46, hz - .08), (.16, .14, .18)), ((0, hy - .56, hz - .42), (.2, .16, .1)),
                  ((0, hy - .8, hz - .13), (.13, .1, .09))], skin, voxel=.02, it=5)
    for s in (-1, 1):
        E_("jamka", (s * .19, hy - .6, hz + .03), (.1, .06, .07), dark)
        E_("oko", (s * .19, hy - .64, hz + .03), (.06, .04, .05), eye_m)
        E_("zornice", (s * .19, hy - .675, hz + .03), (.02, .012, .03), nail)
        E_("nozdra", (s * .05, hy - .885, hz - .16), (.028, .02, .022), dark)
        cone("tesak", (s * .14, hy - .8, hz - .27), .03, .13, "#fff", material=tooth, verts=10)
    E_("pusa", (0, hy - .8, hz - .31), (.21, .05, .035), mat("p", "#2a0b09", .5))
for s in (-1, 1): E_("ucho", (s * .68, hy + .02, hz - .02), (.07, .12, .15), skin)
_mv(_b, -.1, BOB)
# --- ruce: dlaň a prsty z jednoho kusu, drápy
for s in (-1, 1):
    _b = _snap()
    hx_ = s * 1.82
    parts = [((hx_, -.38, .9), (.22, .13, .2)), ((hx_ - s * .22, -.44, .84), (.07, .07, .13)), ((hx_ - s * .27, -.5, .7), (.055, .06, .1))]
    cone("drap", (hx_ - s * .29, -.55, .58), .04, .12, "#000", rot=(math.pi + .3, 0, 0), verts=8, material=nail)
    for i, dx in enumerate((-.15, -.05, .05, .15)):
        L = 1 - abs(dx) * 1.2
        parts += [((hx_ + dx, -.44, .7), (.058, .065, .13)), ((hx_ + dx, -.52, .52 + (1 - L) * .1), (.05, .058, .12 * L)), ((hx_ + dx, -.62, .4 + (1 - L) * .12), (.043, .07, .07))]
        cone("drap", (hx_ + dx, -.72, .33 + (1 - L) * .12), .036, .14, "#000", rot=(math.pi - 1.0, 0, 0), verts=8, material=nail)
    fuse("ruka", parts, skin, voxel=.018, it=4)
    if MODE == "zlost": dx, dy, dz = armx(s); _mv(_b, dy, dz + .0, dx, flip=(s * 1.82, -.3, 1.35))
    else: _mv(_b, *arm(s))
# --- chodidla z jednoho kusu, prsty srostlé s nohou, nehty
for s in (-1, 1):
    _b = _snap()
    parts = [((s * .46, -.3, .15), (.27, .5, .15)), ((s * .46, -.68, .13), (.31, .22, .13))]
    for i, dx in enumerate((-.23, -.115, 0, .115, .23)):
        big = 1.35 if dx * s < -.2 else 1
        ty = -.93 + abs(dx) * .45
        parts.append(((s * .46 + dx, ty, .1), (.07 * big, .13 * big, .075 * big)))
        E_("nehet", (s * .46 + dx, ty - .1 * big, .13), (.045 * big, .04, .03), nail)
    fuse("chodidlo", parts, skin, voxel=.02, it=4)
    _mv(_b, *leg(s))
_b = _snap()
# --- sníh: nízké hrudky slité dohromady
fuse("snih", [((-.8, .05, 3.6), (.5, .42, .15)), ((.8, .05, 3.6), (.5, .42, .15)), ((-1.25, 0, 3.42), (.3, .3, .11)), ((1.25, 0, 3.42), (.3, .3, .11)),
              ((0, .05, hz + .64), (.36, .34, .1)), ((-.5, .1, 3.68), (.25, .25, .12))], mat("snih", "#f4f9ff", .45, sss=.2), voxel=.03, it=6)
_mv(_b, -.06, BOB)
log("pripraveno")
CV = {"p34": ((6.6, -8.2, 4.6), (0, -.2, 2.05), 50), "zada": ((-5.2, 9.0, 4.6), (0, .2, 2.05), 50), "predek": ((1.2, -10.5, 2.4), (0, 0, 2.55), 50)}[os.environ.get("CAMV", "p34")]
camera(*CV); render(OUT); log("hotovo")
