import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out/bigfoot.png"
sc = reset(); setup_render(int(900*PREVIEW**.5), int(1100*PREVIEW**.5), int(os.environ.get("SAMPLES", 48))); world("#c9deef", 1.1); lights(); ground()

FUR = "#3a2618"
skin = mat("kuze", "#b58f72", .6, sss=.1); dark = mat("tmava", "#2b1c12", .8)
# --- kostra těla: (x,y,z,rx,ry); facing -Y
J = [(0, 0, 1.55, .55, .45),     #0 pánev
     (0, 0, 2.25, .85, .6),      #1 hrudník dole
     (0, 0, 2.95, 1.0, .72),     #2 hrudník nahoře
     (0, -.05, 3.45, .5, .45),   #3 krk
     (-.42, 0, 1.4, .36, .34), (-.46, -.05, .8, .32, .3), (-.46, 0, .22, .24, .26), (-.46, -.5, .1, .2, .3),      #4-7 levá noha
     (.42, 0, 1.4, .36, .34), (.46, -.05, .8, .32, .3), (.46, 0, .22, .24, .26), (.46, -.5, .1, .2, .3),         #8-11 pravá noha
     (-1.15, 0, 3.0, .44, .44), (-1.7, -.1, 2.1, .38, .38), (-1.82, -.3, 1.35, .3, .3), (-1.82, -.36, .98, .3, .22),  #12-15 levá ruka
     (1.15, 0, 3.0, .44, .44), (1.7, -.1, 2.1, .38, .38), (1.82, -.3, 1.35, .3, .3), (1.82, -.36, .98, .3, .22)]    #16-19 pravá ruka
E = [(0, 1), (1, 2), (2, 3), (0, 4), (4, 5), (5, 6), (6, 7), (0, 8), (8, 9), (9, 10), (10, 11), (2, 12), (12, 13), (13, 14), (14, 15), (2, 16), (16, 17), (17, 18), (18, 19)]
body = skin_body("telo", J, E, FUR, subs=2, bump=.07, bump_scale=1.2)
bake(body); log("telo")
vgroup(body, "srst", lambda c: 0 if c.z < .32 else (.15 if (c.z < 1.12 and abs(c.x) > 1.15) else (.5 if c.y < -.5 and c.z > 2.0 and abs(c.x) < .75 else 1)))
fur(body, 9000, .36, ("#2a1a10", "#5e3e27"), children=16, vgroup="srst", clump=.5)

# --- hlava
hx, hy, hz = 0, -.12, 3.92
head = ell("hlava", (hx, hy, hz), (.66, .6, .62), FUR, subs=2, material=mat("hl", FUR))
bake(head) if False else None
face = ell("oblicej", (0, hy - .38, hz - .08), (.46, .3, .44), "#b58f72", material=skin)
brow = ell("oboci", (0, hy - .52, hz + .2), (.48, .13, .07), "#2b1c12", material=dark)
for s in (-1, 1):
    ell("jamka", (s * .2, hy - .53, hz + .06), (.14, .09, .1), "#150d07", material=mat("j", "#150d07", .9))
    ell("oko", (s * .2, hy - .6, hz + .06), (.085, .06, .085), "#ffe45a", material=mat("oko", "#ffe45a", .3, emit="#ffd22a", strength=14), subs=1)
    ell("zornice", (s * .2, hy - .645, hz + .06), (.028, .02, .04), "#000", material=mat("zo", "#000"), subs=1)
    ell("ucho", (s * .66, hy + .02, hz - .02), (.09, .14, .16), "#b58f72", material=skin, subs=1)
    ell("nozdra", (s * .06, hy - .7, hz - .22), (.035, .03, .03), "#1a0e08", material=mat("n", "#1a0e08"), subs=1)
ell("nos", (0, hy - .68, hz - .12), (.15, .12, .13), "#a07a60", material=mat("nos", "#9a7357", .5))
ell("pusa", (0, hy - .6, hz - .36), (.27, .1, .09), "#6b2a22", material=mat("p", "#5a1e18", .5))
for x in (-.12, -.04, .04, .12):
    cone("zub", (x, hy - .66, hz - .31), .022, .09, "#f3eedc", rot=(math.pi, 0, 0), verts=8)
for s in (-1, 1):
    cone("tesak", (s * .16, hy - .66, hz - .43), .028, .12, "#f3eedc", rot=(0, 0, 0), verts=8)
# srst na hlavě (jen záda a vršek)
hm = head; bake(hm)
vgroup(hm, "h", lambda c: 0 if (c.y < hy - .2 or c.z < hz - .2) else 1)
fur(hm, 2200, .17, ("#2a1a10", "#5e3e27"), children=12, vgroup="h", name="furh", clump=.3)
# --- ruce: prsty
for s in (-1, 1):
    for k, dx in enumerate((-.17, -.06, .06, .17)):
        cyl("prst", (s * 1.82 + dx, -.46, .74), .05, .3, "#6e4c34", rot=(math.radians(-14), 0, 0), verts=10)
        cone("dráp", (s * 1.82 + dx, -.5, .55), .042, .12, "#1e130b", rot=(math.pi + math.radians(-14), 0, 0), verts=8)
    cyl("palec", (s * 1.82 - s * .27, -.4, .9), .06, .26, "#6e4c34", rot=(0, math.radians(s * 40), math.radians(s * 30)), verts=10)
# --- nohy: prsty
for s in (-1, 1):
    for k, dx in enumerate((-.2, -.1, 0, .1, .2)):
        ell("prst", (s * .46 + dx, -.78 + abs(dx) * .3, .08), (.07, .09, .06), "#c9a98a", material=skin, subs=1)
# --- sníh na ramenou a hlavě
snow = mat("snih", "#ffffff", .4, sss=.3, emit="#dfefff", strength=.6)
for (x, y, z, sx, sy, sz) in ((-.75, .05, 3.7, .75, .6, .3), (.75, .05, 3.7, .75, .6, .3), (-1.25, 0, 3.4, .4, .38, .16), (1.25, 0, 3.4, .4, .38, .16), (0, .1, 4.5, .45, .4, .16), (-.3, 0, 3.7, .3, .3, .12), (.35, .05, 3.65, .3, .3, .12)):
    ell("snih", (x, y, z), (sx, sy, sz), "#fff", material=snow, subs=2)
log("pripraveno")
camera((5.5, -8.5, 4.2), (0, 0, 2.0), lens=62)
render(OUT)
