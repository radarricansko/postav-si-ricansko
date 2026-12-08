# Společné pomůcky pro modelování postav v Blenderu (bpy). Spuštění: python3 bigfoot.py
import bpy, bmesh, math, random, os, time
PREVIEW = float(os.environ.get("PREVIEW", "1"))   # 1 = plná kvalita, .3 = rychlý náhled
T0 = time.time()
def log(*a): print("[%5.1fs]" % (time.time() - T0), *a, flush=True)
from mathutils import Vector

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene

def mat(name, color, rough=.7, emit=None, strength=3, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hex2rgb(color), 1); b.inputs["Roughness"].default_value = rough
    if sss: b.inputs["Subsurface Weight"].default_value = sss
    if emit:
        b.inputs["Emission Color"].default_value = (*hex2rgb(emit), 1); b.inputs["Emission Strength"].default_value = strength
    return m

def hex2rgb(h):
    h = h.lstrip("#"); h = "".join(c*2 for c in h) if len(h)==3 else h; r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c ** 2.2
    return f(r), f(g), f(b)

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o); 
    if parent: o.parent = parent
    return o

def smooth(o, level=2):
    for p in o.data.polygons: p.use_smooth = True
    if level:
        m = o.modifiers.new("sub", "SUBSURF"); m.levels = level; m.render_levels = level
    return o

def ell(name, loc, scale, color, subs=2, rot=(0, 0, 0), material=None, seg=32, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale; o.rotation_euler = rot
    bpy.ops.object.transform_apply(scale=True, rotation=False)
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(material or mat(name, color)); 
    if subs:
        m = o.modifiers.new("sub", "SUBSURF"); m.levels = subs; m.render_levels = subs
    return o

def cone(name, loc, r, h, color, rot=(0, 0, 0), material=None, verts=12, r2=0):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(material or mat(name, color)); return o

def cyl(name, loc, r, h, color, rot=(0, 0, 0), material=None, verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(material or mat(name, color)); return o

def skin_body(name, joints, edges, color, subs=2, bump=.06, bump_scale=1.4, material=None):
    """joints: [(x,y,z,rx,ry)], edges: [(i,j)]"""
    me = bpy.data.meshes.new(name); me.from_pydata([(j[0], j[1], j[2]) for j in joints], edges, [])
    o = bpy.data.objects.new(name, me); link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    sk = o.modifiers.new("skin", "SKIN"); sk.use_smooth_shade = True; sk.branch_smoothing = .8
    bpy.ops.object.mode_set(mode="OBJECT")
    lay = me.skin_vertices[0].data if me.skin_vertices else None
    if lay is None:
        bpy.ops.object.modifier_add(type="SKIN"); lay = me.skin_vertices[0].data
    for i, j in enumerate(joints):
        lay[i].radius = (j[3], j[4])
    lay[0].use_root = True
    s = o.modifiers.new("sub", "SUBSURF"); s.levels = subs; s.render_levels = subs
    t = bpy.data.textures.new(name + "_n", "CLOUDS"); t.noise_scale = bump_scale; t.noise_depth = 2
    d = o.modifiers.new("lump", "DISPLACE"); d.texture = t; d.strength = bump; d.mid_level = .5
    o.data.materials.append(material or mat(name, color))
    return o

def world(sky="#bcd8ee", strength=1.0):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    n = w.node_tree.nodes["Background"]; n.inputs[0].default_value = (*hex2rgb(sky), 1); n.inputs[1].default_value = strength

def lights():
    s = bpy.data.lights.new("sun", "SUN"); s.energy = 4.5; s.color = (1, .93, .82); s.angle = .08
    o = bpy.data.objects.new("sun", s); link(o); o.rotation_euler = (math.radians(50), math.radians(8), math.radians(-35))
    r = bpy.data.lights.new("rim", "AREA"); r.energy = 350; r.size = 4; r.color = (.7, .85, 1)
    ro = bpy.data.objects.new("rim", r); link(ro); ro.location = (4, 4, 4); ro.rotation_euler = (math.radians(55), 0, math.radians(135))
    f = bpy.data.lights.new("fill", "AREA"); f.energy = 160; f.size = 6; f.color = (1, .9, .85)
    fo = bpy.data.objects.new("fill", f); link(fo); fo.location = (-4, -5, 2); fo.rotation_euler = (math.radians(80), 0, math.radians(-40))

def ground():
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); g = bpy.context.active_object
    g.is_shadow_catcher = True; return g

def camera(loc, target, lens=70):
    c = bpy.data.cameras.new("c"); c.lens = lens; o = bpy.data.objects.new("c", c); link(o); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o; return o

def setup_render(w=900, h=1100, samples=48):
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = samples
    sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Filmic" if "Filmic" in [x.identifier for x in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Standard"
    sc.cycles.max_bounces = 4; sc.render.threads_mode="FIXED"; sc.render.threads=2

def render(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)

def fur(obj, count, length, colors, children=18, vgroup=None, rough=.3, name="fur", radius=.02, clump=.25, gravity=.0):
    obj.modifiers.new(name, "PARTICLE_SYSTEM")
    ps = obj.particle_systems[-1]; st = ps.settings; st.type = "HAIR"; st.count = max(200, int(count * PREVIEW)); st.hair_length = length
    st.hair_step = 5; st.use_advanced_hair = True
    st.child_type = "INTERPOLATED"; st.child_percent = 3; st.rendered_child_count = max(2, int(children * PREVIEW))
    st.child_radius = .07; st.clump_factor = clump; st.roughness_1 = .03; st.roughness_2 = .02; st.roughness_endpoint = .02; st.child_length = .9
    st.root_radius = 1; st.tip_radius = .25; st.radius_scale = radius
    if hasattr(st, "brownian_factor"): st.brownian_factor = .06
    st.effector_weights.gravity = gravity
    if vgroup: ps.vertex_group_density = vgroup
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); h = nt.nodes.new("ShaderNodeBsdfHairPrincipled"); h.parametrization = "COLOR"
    h.inputs["Roughness"].default_value = rough; h.inputs["Radial Roughness"].default_value = .4
    inf = nt.nodes.new("ShaderNodeHairInfo"); ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*hex2rgb(colors[0]), 1); ramp.color_ramp.elements[1].color = (*hex2rgb(colors[1]), 1)
    nt.links.new(inf.outputs["Random"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], h.inputs["Color"]); nt.links.new(h.outputs[0], out.inputs[0])
    obj.data.materials.append(m); ps.settings.material = len(obj.data.materials)
    return ps

def vgroup(obj, name, fn):
    vg = obj.vertex_groups.new(name=name)
    for v in obj.data.vertices:
        vg.add([v.index], max(0, min(1, fn(v.co))), "REPLACE")
    return vg

def bake(o):
    """Aplikuje modifikátory (skin, subsurf, displace) a vrátí běžnou síť, na které jde dělat vlasy a skupiny vrcholů."""
    bpy.ops.object.select_all(action="DESELECT"); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target="MESH"); 
    for p in o.data.polygons: p.use_smooth = True
    return o

def fuse(name, parts, material, voxel=.025, it=6):
    """Slije elipsoidy [(loc, scale)] do jedné hladké organické sítě (voxel remesh + vyhlazení)."""
    objs = [ell(name, loc, sc, "#000", subs=0, material=material) for loc, sc in parts]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.factor = .8; s.iterations = it
    return bake(o)

# ---------- další pomůcky (sníh, led, kameny, bodliny, scéna) ----------
def lumpy(o, strength=.08, scale=1.0):
    t = bpy.data.textures.new(o.name + "_l", "CLOUDS"); t.noise_scale = scale; t.noise_depth = 2
    d = o.modifiers.new("lump", "DISPLACE"); d.texture = t; d.strength = strength; d.mid_level = .5; return o

def bump(m, kind="NOISE", scale=40, strength=.2):
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; tc = nt.nodes.new("ShaderNodeTexCoord")
    tx = nt.nodes.new("ShaderNodeTexVoronoi" if kind == "VORONOI" else "ShaderNodeTexNoise"); tx.inputs["Scale"].default_value = scale
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = strength
    nt.links.new(tc.outputs["Object"], tx.inputs["Vector"]); nt.links.new(tx.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"]); return m

def ice(name, color="#bfe8ff", trans=.85, rough=.12, emit=None, strength=.3):
    m = mat(name, color, rough, emit=emit, strength=strength); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Transmission Weight"].default_value = trans; b.inputs["IOR"].default_value = 1.31; return m

def rock(name, loc, scale, material, seed=0, sub=2, jitter=.13, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; r = random.Random(seed)
    for v in o.data.vertices: v.co *= 1 + (r.random() - .5) * 2 * jitter
    o.scale = scale; o.data.materials.append(material); return o

def spike(name, base, d, r, h, material, verts=6):
    d = Vector(d).normalized(); loc = Vector(base) + d * h / 2
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0, depth=h, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = Vector((0, 0, 1)).rotation_difference(d).to_euler(); o.data.materials.append(material); return o

def torus(name, loc, R, r, material, rot=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=48, minor_segments=16)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(material); return o

def stage(w=900, h=1100):
    sc = reset(); setup_render(int(w * PREVIEW ** .5), int(h * PREVIEW ** .5), int(os.environ.get("SAMPLES", 48)))
    sc.cycles.max_bounces = 8; sc.cycles.transmission_bounces = 8; world("#c9deef", 1.1); lights()
    if not os.environ.get("NOGROUND"): ground()      # NOGROUND=1: bez stínové plochy (postava do krajiny, kolem ní nesmí být obdélník)
    return sc

def shoot(out, views):
    for c in os.environ.get("CAMS", "telo").split(","):
        loc, tg, lens = views[c]; camera(loc, tg, lens); render(f"{out}_{c}.png"); log("hotovo", c)

def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new("skupina", None); link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = rot; return e

def E_(name, loc, scale, m, rot=(0, 0, 0), subs=1): return ell(name, loc, scale, "#000", subs=subs, material=m, rot=rot)

def slab(name, loc, scale, material, rot=(0, 0, 0), bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=2, location=loc, rotation=rot); o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True, rotation=False)
    b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(material); return o
