import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out/bigfoot"
VAR = os.environ.get("VARIANT", "A")          # A = tvář ve stínu srsti, B = opičí tvář
CAMS = os.environ.get("CAMS", "telo").split(",")
sc = reset(); setup_render(int(900 * PREVIEW ** .5), int(1100 * PREVIEW ** .5), int(os.environ.get("SAMPLES", 48))); world("#c9deef", 1.1); lights(); ground()

FUR = "#3a2618"; FC = ("#2a1a10", "#5e3e27")
skin = mat("kuze", "#4a3426", .55, sss=.05); dark = mat("tmava", "#150d08", .85)
eye_m = mat("oko", "#ffe45a", .3, emit="#ffc61a", strength=5); tooth = mat("zub", "#f3eedc", .35); nail = mat("nehet", "#120b06", .4)
J = [(0, 0, 1.55, .55, .45), (0, 0, 2.25, .85, .6), (0, 0, 2.95, 1.0, .72), (0, -.05, 3.45, .5, .45),
     (-.42, 0, 1.4, .36, .34), (-.46, -.05, .8, .32, .3), (-.46, 0, .3, .26, .26), (-.46, -.2, .2, .2, .22),
     (.42, 0, 1.4, .36, .34), (.46, -.05, .8, .32, .3), (.46, 0, .3, .26, .26), (.46, -.2, .2, .2, .22),
     (-1.15, 0, 3.0, .44, .44), (-1.7, -.1, 2.1, .38, .38), (-1.82, -.3, 1.35, .3, .3), (-1.82, -.36, .98, .3, .22),
     (1.15, 0, 3.0, .44, .44), (1.7, -.1, 2.1, .38, .38), (1.82, -.3, 1.35, .3, .3), (1.82, -.36, .98, .3, .22)]
E = [(0, 1), (1, 2), (2, 3), (0, 4), (4, 5), (5, 6), (6, 7), (0, 8), (8, 9), (9, 10), (10, 11), (2, 12), (12, 13), (13, 14), (14, 15), (2, 16), (16, 17), (17, 18), (18, 19)]
body = skin_body("telo", J, E, FUR, subs=2, bump=.07, bump_scale=1.2); bake(body); log("telo")
vgroup(body, "srst", lambda c: 0 if c.z < .3 else (.15 if (c.z < 1.12 and abs(c.x) > 1.5) else 1))
fur(body, 9000, .36, FC, children=40, vgroup="srst", clump=.35)

# --- hlava
hx, hy, hz = 0, -.12, 3.92
head = ell("hlava", (hx, hy, hz), (.68, .64, .66), FUR, subs=2, material=mat("hl", FUR)); bake(head)
vgroup(head, "h", lambda c: 0 if (c.y < -.3 and abs(c.x) < .4 and -.5 < c.z < .26) else 1)
fur(head, 2600, .2, FC, children=40, vgroup="h", name="furh", clump=.3)
def E_(name, loc, scale, m, rot=(0, 0, 0)): return ell(name, loc, scale, "#000", subs=1, material=m, rot=rot)
if VAR == "A":      # tvář schovaná ve stínu srsti: svítící oči, tesáky
    ell("tvar", (0, hy - .3, hz - .05), (.42, .36, .42), "#000", material=dark)
    E_("oboci", (0, hy - .6, hz + .17), (.4, .12, .07), dark)
    for s in (-1, 1):
        E_("oko", (s * .17, hy - .63, hz + .04), (.1, .05, .06), eye_m, rot=(0, s * .35, 0))
        E_("zornice", (s * .16, hy - .675, hz + .035), (.025, .015, .045), nail)
        cone("tesak", (s * .15, hy - .64, hz - .22), .035, .16, "#fff", material=tooth, verts=10)
    E_("nos", (0, hy - .68, hz - .1), (.1, .07, .07), mat("nos", "#2e1f15", .4))
    E_("pusa", (0, hy - .62, hz - .3), (.22, .07, .07), mat("p", "#3a0f0c", .5))
    for x in (-.07, 0, .07): cone("zub", (x, hy - .67, hz - .27), .02, .07, "#fff", material=tooth, rot=(math.pi, 0, 0), verts=8)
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
# --- ruce
for s in (-1, 1):
    for dx in (-.17, -.06, .06, .17):
        cyl("prst", (s * 1.82 + dx, -.46, .74), .05, .3, "#000", rot=(math.radians(-14), 0, 0), verts=10, material=skin)
        cone("drap", (s * 1.82 + dx, -.5, .55), .042, .12, "#000", rot=(math.pi + math.radians(-14), 0, 0), verts=8, material=nail)
    cyl("palec", (s * 1.82 - s * .27, -.4, .9), .06, .26, "#000", rot=(0, math.radians(s * 40), math.radians(s * 30)), verts=10, material=skin)
# --- chodidla z jednoho kusu, prsty srostlé s nohou, nehty
for s in (-1, 1):
    parts = [((s * .46, -.3, .15), (.27, .5, .15)), ((s * .46, -.68, .13), (.31, .22, .13))]
    for i, dx in enumerate((-.23, -.115, 0, .115, .23)):
        big = 1.35 if dx * s < -.2 else 1
        ty = -.93 + abs(dx) * .45
        parts.append(((s * .46 + dx, ty, .1), (.07 * big, .13 * big, .075 * big)))
        E_("nehet", (s * .46 + dx, ty - .1 * big, .13), (.045 * big, .04, .03), nail)
    fuse("chodidlo", parts, skin, voxel=.02, it=4)
# --- sníh: nízké hrudky slité dohromady
fuse("snih", [((-.8, .05, 3.6), (.5, .42, .15)), ((.8, .05, 3.6), (.5, .42, .15)), ((-1.25, 0, 3.42), (.3, .3, .11)), ((1.25, 0, 3.42), (.3, .3, .11)),
              ((0, .05, hz + .64), (.36, .34, .1)), ((-.5, .1, 3.68), (.25, .25, .12))], mat("snih", "#f4f9ff", .45, sss=.2), voxel=.03, it=6)
log("pripraveno")
VIEW = {"telo": ((5.5, -8.5, 4.2), (0, 0, 2.0), 62), "oblicej": ((1.5, -4.2, 4.3), (0, -.3, 3.85), 60), "nohy": ((2.4, -4.6, 1.3), (0, -.4, .45), 70)}
for c in CAMS:
    loc, tg, lens = VIEW[c]; camera(loc, tg, lens); render(f"{OUT}_{VAR}_{c}.png"); log("hotovo", c)
