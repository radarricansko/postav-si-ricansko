import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out/kapr"
sc = stage()
def fishmat():
    m = mat("supiny", "#c98a2e", .28); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); mr = nt.nodes.new("ShaderNodeMapRange"); ramp = nt.nodes.new("ShaderNodeValToRGB")
    mr.inputs["From Min"].default_value = -.8; mr.inputs["From Max"].default_value = .85
    el = ramp.color_ramp.elements; el[0].position = 0; el[0].color = (*hex2rgb("#f0e2b4"), 1); el[1].position = 1; el[1].color = (*hex2rgb("#3d4a2a"), 1)
    e = el.new(.3); e.color = (*hex2rgb("#d99a32"), 1); e = el.new(.7); e.color = (*hex2rgb("#8a6a2a"), 1)
    nt.links.new(tc.outputs["Object"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], mr.inputs["Value"]); nt.links.new(mr.outputs[0], ramp.inputs[0]); mul = nt.nodes.new("ShaderNodeVectorMath"); mul.operation = "MULTIPLY"; sh = nt.nodes.new("ShaderNodeMapRange"); sh.inputs["From Min"].default_value = .15; sh.inputs["From Max"].default_value = .75; sh.inputs["To Min"].default_value = 1.0; sh.inputs["To Max"].default_value = .45
    vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 6.5; nt.links.new(vor.outputs["Distance"], sh.inputs["Value"]); nt.links.new(ramp.outputs[0], mul.inputs[0]); nt.links.new(sh.outputs[0], mul.inputs[1]); nt.links.new(mul.outputs[0], b.inputs["Base Color"]); bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 1.0
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"]); nt.links.new(vor.outputs["Distance"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"]); return m
scales = fishmat(); fin = bump(mat("ploutev", "#c4521c", .4, sss=.2), scale=25, strength=.3); lip = mat("pysk", "#d9a07a", .35, sss=.1)
white = mat("belmo", "#f4f1e8", .2); iris = mat("duhovka", "#d01414", .2, emit="#ff1a10", strength=3); black = mat("cerna", "#050505", .2); tooth = mat("zub", "#f6f2e2", .3); dk = mat("oboci", "#2c351d", .5)
before = set(bpy.data.objects)
# ryba naležato (hlava k -Y), pak se celá zvedne
fuse("telo", [((0, 0, 0), (.68, 1.5, .9)), ((0, -1.1, 0), (.58, .62, .74)), ((0, 1.5, 0), (.22, .55, .36)), ((0, -.2, -.35), (.5, 1.0, .55))], scales, voxel=.03, it=6)
fuse("hrbet", [((0, .1, .86), (.045, .85, .38)), ((0, -.35, .8), (.04, .35, .3))], fin, voxel=.02, it=2)
fuse("ocas", [((0, 2.15, .38), (.045, .5, .42)), ((0, 2.15, -.38), (.045, .5, .42)), ((0, 1.85, 0), (.07, .3, .25))], fin, voxel=.02, it=2)
fuse("rit", [((0, .9, -.75), (.04, .3, .22))], fin, voxel=.02, it=2)
for s in (-1, 1):
    E_("prsni", (s * .74, -.45, -.35), (.06, .34, .24), fin, rot=(.3, s * .5, s * .5), subs=2)
    E_("oko", (s * .42, -1.4, .28), (.18, .18, .18), white, subs=2)
    E_("duhovka", (s * .42 + s * .06, -1.4 - .12, .28), (.09, .09, .09), iris)
    E_("zornice", (s * .42 + s * .085, -1.4 - .165, .28), (.045, .045, .045), black)
    E_("oboci", (s * .4, -1.47, .47), (.24, .15, .07), dk, rot=(.2, -s * .55, 0), subs=2)
    skin_body("vous", [(s * .26, -1.7, -.22, .03, .03), (s * .42, -1.88, -.5, .022, .022), (s * .46, -1.8, -.9, .012, .012)], [(0, 1), (1, 2)], "#000", subs=2, bump=0, material=lip)
    skin_body("vous2", [(s * .12, -1.76, -.32, .022, .022), (s * .16, -1.9, -.55, .014, .014), (s * .2, -1.85, -.75, .01, .01)], [(0, 1), (1, 2)], "#000", subs=2, bump=0, material=lip)
E_("tlama", (0, -1.66, -.08), (.3, .16, .26), mat("tl", "#4a0d10", .4), subs=2)
torus("pysky", (0, -1.72, -.08), .27, .08, lip, rot=(math.pi / 2, 0, 0), scale=(1, 1, .92))
for x in (-.16, -.055, .055, .16):
    cone("zub", (x, -1.76, .1), .05, .2, "#000", rot=(math.pi, 0, 0), verts=8, material=tooth); cone("zub", (x * .9, -1.76, -.27), .045, .17, "#000", verts=8, material=tooth)
group(list(set(bpy.data.objects) - before), (0, 0, 1.75), (math.radians(-15), 0, 0))
# nohy a plovací blány
legm = mat("noha", "#b05a1e", .45)
for s in (-1, 1):
    skin_body("noha", [(s * .3, -.3, 1.2, .2, .2), (s * .38, -.42, .65, .13, .13), (s * .38, -.3, .2, .1, .1)], [(0, 1), (1, 2)], "#000", subs=2, bump=.02, bump_scale=.3, material=legm)
    fuse("blana", [((s * .38, -.6, .08), (.09, .4, .065)), ((s * .38 - .22, -.54, .07), (.075, .34, .055)), ((s * .38 + .22, -.54, .07), (.075, .34, .055)), ((s * .38, -.46, .05), (.3, .32, .035))], fin, voxel=.02, it=3)
log("pripraveno")
shoot(OUT, {"telo": ((5.5, -8.5, 3.2), (0, 0, 1.6), 56), "oblicej": ((2.0, -5.6, 2.9), (0, -1.3, 2.2), 60)})
