import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out/snehulak"
sc = stage()
snow = bump(mat("snih", "#f5faff", .55, sss=.15), scale=70, strength=.12); coal = mat("uhli", "#0c0c0e", .7); ember = mat("zhar", "#ff3b1e", .3, emit="#ff2a10", strength=14)
icem = ice("led", "#a8dcf7", .8, .1, emit="#5ab4ff", strength=.25); twig = mat("vetev", "#3e2a18", .8); red = bump(mat("sala", "#b3201e", .8), scale=120, strength=.35); felt = mat("klobouk", "#0e0e12", .9)
# koule
lumpy(E_("spodek", (0, 0, .9), (1.0, 1.0, .92), snow, subs=2), .2, 1.0)
lumpy(E_("stred", (0, 0, 2.1), (.72, .72, .68), snow, subs=2), .14, .8)
lumpy(E_("hlava", (0, -.03, 3.0), (.52, .52, .5), snow, subs=2), .07, .6)
fuse("zavej", [((0, 0, .05), (1.25, 1.2, .14)), ((.9, -.4, .05), (.5, .4, .12)), ((-.8, .5, .05), (.55, .45, .13)), ((-.6, -.8, .04), (.4, .35, .1))], snow, voxel=.04, it=6)
# obličej
for s in (-1, 1):
    rock("oko", (s * .19, -.47, 3.1), (.09, .07, .09), coal, seed=3 + s, jitter=.2)
    E_("zhar", (s * .19, -.535, 3.095), (.04, .02, .04), ember)
    cyl("oboci", (s * .2, -.53, 3.24), .028, .32, "#000", rot=(0, math.pi / 2 - s * .5, 0), verts=8, material=twig)
cone("mrkev", (0, -.8, 3.0), .09, .62, "#000", rot=(math.pi / 2, 0, 0), verts=14, material=bump(mat("mrkev", "#f07a14", .6), scale=30, strength=.3))
E_("tlama", (0, -.44, 2.78), (.3, .13, .14), mat("tl", "#0a0608", .9))
for x in (-.16, -.055, .055, .16):
    spike("zub", (x, -.52, 2.9), (0, 0, -1), .04, .14, icem); spike("zub", (x + .05, -.53, 2.66), (0, 0, 1), .035, .12, icem)
for z, y in ((2.3, -.7), (2.0, -.72)): rock("knoflik", (0, y, z), (.075, .05, .075), coal, seed=int(z * 10), jitter=.2)
# klobouk (nakřivo)
hat = [cyl("krempa", (0, 0, .03), .5, .05, "#000", material=felt, verts=32), cyl("valec", (0, 0, .36), .32, .62, "#000", material=felt, verts=32), cyl("paska", (0, 0, .13), .335, .13, "#000", material=mat("paska", "#b3201e", .6), verts=32)]
group(hat, (0, -.03, 3.42), (.12, .14, 0))
# šála
torus("sala", (0, 0, 2.66), .53, .13, red, scale=(1, 1, 1.1))
slab("cip", (.34, -.6, 2.32), (.16, .035, .32), red, rot=(-.22, 0, -.08)); slab("cip2", (.2, -.62, 2.42), (.13, .03, .2), red, rot=(-.2, 0, .25))
for k in range(5): slab("trasen", (.22 + k * .06, -.675, 1.97), (.018, .015, .06), red, rot=(-.22, 0, -.08), bevel=.008)
# větvové ruce
for s in (-1, 1):
    J = [(s * .6, 0, 2.3, .075, .075), (s * 1.3, -.2, 2.7 + s * .1, .055, .055), (s * 1.8, -.3, 3.3 + s * .1, .045, .045), (s * 2.0, -.35, 3.75, .028, .028), (s * 2.2, -.3, 3.5, .028, .028), (s * 1.62, -.38, 3.72, .028, .028), (s * 1.3, -.1, 3.15, .025, .025)]
    skin_body("vetev", J, [(0, 1), (1, 2), (2, 3), (2, 4), (2, 5), (1, 6)], "#000", subs=2, bump=.03, bump_scale=.25, material=twig)
# ledové bodliny na zádech a bocích
for i, a in enumerate(range(-25, 210, 26)):
    d = (math.cos(math.radians(a)), math.sin(math.radians(a)), .55); n = Vector(d).normalized()
    spike("bodlina", (n.x * .9, n.y * .9, .9 + n.z * .85), d, .16, .75 + (i % 2) * .3, icem)
for i, a in enumerate((40, 90, 140)):
    d = (math.cos(math.radians(a)), math.sin(math.radians(a)), .7); n = Vector(d).normalized()
    spike("bodlina", (n.x * .65, n.y * .65, 2.1 + n.z * .62), d, .12, .6 + (i % 2) * .25, icem)
log("pripraveno")
shoot(OUT, {"telo": ((5, -8.5, 3.8), (0, 0, 2.0), 56), "oblicej": ((1.3, -3.8, 3.3), (0, -.3, 3.0), 60)})
