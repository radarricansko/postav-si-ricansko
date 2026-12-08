import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out/golem"
sc = stage()
i1 = ice("led1", "#8fd0f5", .6, .12, emit="#2a8ae6", strength=.08); i2 = ice("led2", "#4fa0de", .55, .15, emit="#1a6ac8", strength=.08); i3 = ice("led3", "#1f5fa8", .45, .2, emit="#0f4aa0", strength=.08)
glow = mat("jadro", "#7fe0ff", .2, emit="#38c8ff", strength=2.5); snow = bump(mat("snih", "#f5faff", .55, sss=.15), scale=70, strength=.12)
R = lambda n, loc, sc_, m, seed, **k: rock(n, loc, sc_, m, seed=seed, **k)
R("trup", (0, 0, 2.6), (1.25, .85, 1.0), i2, 1); R("bricho", (0, 0, 1.75), (.85, .65, .6), i2, 2); R("panev", (0, 0, 1.3), (.75, .55, .45), i3, 3)
for s in (-1, 1):
    R("rameno", (s * 1.45, 0, 3.15), (.62, .58, .55), i2, 10 + s); R("paze", (s * 1.8, 0, 2.35), (.4, .42, .6), i1, 20 + s)
    R("predlokti", (s * 1.95, -.15, 1.45), (.5, .5, .7), i2, 30 + s); R("pest", (s * 1.98, -.3, .75), (.58, .58, .5), i3, 40 + s)
    R("stehno", (s * .55, 0, .85), (.46, .46, .6), i2, 50 + s); R("chodidlo", (s * .6, -.2, .25), (.56, .75, .28), i3, 60 + s)
    for k in (-1, 0, 1): spike("prst", (s * 1.98 + k * .3, -.55, .5), (k * .2, -.5, -1), .13, .45, i1, verts=5)
    for k, (dx, dy, h) in enumerate(((0, .1, 1.1), (.3, .25, .8), (-.25, .3, .65))): spike("krystal", (s * 1.45 + s * dx, dy, 3.5), (s * (.3 + dx), dy, 1), .2 - k * .03, h, i1, verts=5)
    E_("oko", (s * .2, -.57, 3.84), (.11, .05, .045), glow, rot=(0, s * .35, 0))
R("hlava", (0, -.12, 3.8), (.52, .46, .45), i3, 5); R("celo", (0, -.44, 4.0), (.5, .18, .1), i3, 6, rot=(.3, 0, 0)); R("celist", (0, -.3, 3.42), (.4, .36, .17), i3, 7)
for x in (-.22, -.07, .07, .22): spike("zub", (x, -.58, 3.52), (0, -.1, 1), .05, .16, i1, verts=5)
for k, (x, y, h, tx) in enumerate(((0, .1, .9, 0), (-.3, .15, .6, -.4), (.3, .15, .6, .4), (0, .35, .7, 0))): spike("koruna", (x, -.12 + y, 4.15), (tx, y, 1), .15, h, i1, verts=5)
for k, (x, z, h) in enumerate(((-.6, 3.2, 1.3), (0, 3.4, 1.6), (.6, 3.2, 1.2), (-.3, 2.6, .9), (.35, 2.5, 1.0))): spike("hrbet", (x, .6, z), (x * .4, 1, .9), .24, h, i2, verts=5)
# jádro v hrudi
E_("jadro", (0, -.78, 2.7), (.24, .14, .24), glow, subs=2)
for k in range(6):
    a = k / 6 * 6.283; spike("okoli", (math.cos(a) * .3, -.8, 2.7 + math.sin(a) * .3), (math.cos(a) * .6, -1, math.sin(a) * .6), .1, .28, i3, verts=4)
L = bpy.data.lights.new("jadro", "POINT"); L.energy = 60; L.color = (.3, .75, 1); lo = bpy.data.objects.new("jadroL", L); link(lo); lo.location = (0, -1.3, 2.7)
# sníh nahoře, střepy kolem
fuse("snih", [((-1.45, 0, 3.62), (.45, .4, .12)), ((1.45, 0, 3.62), (.45, .4, .12)), ((0, 0, 3.55), (.6, .5, .1)), ((-.6, -.25, .5), (.4, .45, .08)), ((.6, -.25, .5), (.4, .45, .08))], snow, voxel=.03, it=5)
rnd = random.Random(7)
for k in range(9):
    a = k / 9 * 6.283 + .3; r = 2.7 + rnd.random() * .5
    rock("strep", (math.cos(a) * r, math.sin(a) * r * .7, 1.5 + rnd.random() * 2.8), (.1 + rnd.random() * .1, .08, .2 + rnd.random() * .15), i1, seed=k, sub=1, jitter=.2, rot=(rnd.random() * 3, rnd.random() * 3, 0))
log("pripraveno")
shoot(OUT, {"telo": ((6.2, -10.5, 4.6), (0, 0, 2.5), 56), "oblicej": ((1.6, -4.6, 4.2), (0, -.3, 3.8), 60)})
