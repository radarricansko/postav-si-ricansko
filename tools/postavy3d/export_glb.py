# Vyveze postavu jako 3D model (.glb) pro hru: části těla jsou samostatné uzly s otočným bodem v kloubu, hýbe s nimi hra.
#   python3 export_glb.py snehulak ../../web/postavy3d/snehulak.glb
import sys, os, re, math, random
JM, GLB_OUT = sys.argv[1], os.path.abspath(sys.argv[2]); sys.argv = [sys.argv[0], "/tmp/_x/x"]
os.environ["NOGROUND"] = "1"; os.environ.setdefault("PREVIEW", "1")
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), JM + ".py")).read()
src = re.sub(r"\nshoot\(.*", "\n_exp()\n", src, flags=re.S)
HLAVA_S = ("hlava", "oko", "zhar", "oboci", "mrkev", "tlama", "zub", "krempa", "valec", "paska")
RUKA_G = ("paze", "predlokti", "pest", "prst"); NOHA_G = ("stehno", "chodidlo"); HLAVA_G = ("hlava", "celist", "celo", "koruna", "oko", "zub")
def skupina(n, c):
    L = "L" if c.x < 0 else "R"
    if JM == "snehulak":
        if n.startswith("vetev"): return "ruka_" + L, ((-.7 if c.x < 0 else .7), 0, 2.5)
        if n.startswith(HLAVA_S): return "hlava", (0, 0, 2.6)
        if n.startswith("zavej"): return "zavej", (0, 0, 0)
    if JM == "kapr":
        if n.startswith("ocas"): return "ocas", (0, 1.3, 1.2)
        if n.startswith("noha") or n.startswith("blana"): return "noha_" + L, (c.x if n.startswith("noha") else (-.33 if c.x < 0 else .33), -.36, 1.15)
    if JM == "golem":
        if n.startswith(RUKA_G): return "ruka_" + L, ((-1.4 if c.x < 0 else 1.4), 0, 3.1)
        if n.startswith(NOHA_G): return "noha_" + L, ((-.5 if c.x < 0 else .5), 0, 1.3)
        if n.startswith(HLAVA_G): return "hlava", (0, 0, 3.5)
    if JM == "bigfoot":
        if abs(c.x) > 1.0 and c.z < 3.0: return "ruka_" + L, ((-1.15 if c.x < 0 else 1.15), 0, 3.05)
        if c.z < 1.0: return "noha_" + L, ((-.5 if c.x < 0 else .5), 0, 1.55)
    return "telo", (0, 0, 0)
def _exp():
    import bpy, bmesh
    from mathutils import Vector
    sc = bpy.context.scene
    obs = [o for o in bpy.data.objects if o.type == "MESH" and not getattr(o, "is_shadow_catcher", False)]
    for o in list(obs):
        if JM == "golem" and o.name.startswith("strep") and max(o.dimensions) > 1.5: obs.remove(o); bpy.data.objects.remove(o)
    dg = bpy.context.evaluated_depsgraph_get()
    hot = []
    for o in obs:                                         # modifikátory natvrdo, bez částicových chlupů
        for m in list(o.modifiers):
            if m.type == "PARTICLE_SYSTEM": o.modifiers.remove(m)
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        n = bpy.data.objects.new(o.name, me); n.matrix_world = o.matrix_world.copy(); sc.collection.objects.link(n); hot.append(n)
    for o in obs: bpy.data.objects.remove(o)
    def sel(lst, act=None):
        bpy.ops.object.select_all(action="DESELECT")
        for o in lst: o.select_set(True)
        bpy.context.view_layer.objects.active = act or lst[0]
    sel(hot); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if JM == "bigfoot":                                   # tělo je jeden kus: paže a nohy odříznout, ať jdou hýbat
        telo = max(hot, key=lambda o: o.dimensions.x * o.dimensions.y * o.dimensions.z)          # tělo = největší kus (chodidla mají víc plošek, ale jsou malá)
        # chlupy: trojúhelníkové chomáče po povrchu těla
        bm = bmesh.new(); bm.from_mesh(telo.data); bm.faces.ensure_lookup_table(); random.seed(3)
        col = bm.loops.layers.color.new("Col"); nove = []
        for f in list(bm.faces):
            for l in f.loops: l[col] = (.30, .17, .08, 1)
        for f in random.sample(list(bm.faces), min(len(bm.faces), 9000)):
            c = f.calc_center_median(); nrm = f.normal
            if c.z > 3.75 and c.y < -.45: continue                     # obličej bez chlupů
            d = (nrm * .75 + Vector((0, 0, -.55)) + Vector((random.uniform(-.3, .3), random.uniform(-.3, .3), 0))).normalized(); L = random.uniform(.22, .4)
            t = nrm.cross(d); t = (t.normalized() if t.length > 1e-4 else Vector((1, 0, 0))) * random.uniform(.05, .085)
            vs = [bm.verts.new(c + t), bm.verts.new(c - t), bm.verts.new(c + d * L)]; nf = bm.faces.new(vs); k = random.uniform(.75, 1.35)
            for l in nf.loops: l[col] = (.36 * k, .2 * k, .1 * k, 1)
            nf.loops[2][col] = (.55 * k, .34 * k, .18 * k, 1)
        bm.to_mesh(telo.data); bm.free()
        for i, (nm, test) in enumerate((("r_L", lambda c: c.x < -1.0 and c.z < 3.0), ("r_R", lambda c: c.x > 1.0 and c.z < 3.0), ("n_L", lambda c: c.z < 1.55 and c.x < 0), ("n_R", lambda c: c.z < 1.55 and c.x >= 0))):
            sel([telo]); bpy.ops.object.mode_set(mode="EDIT"); bm = bmesh.from_edit_mesh(telo.data)
            bpy.ops.mesh.select_mode(type="FACE"); nsel = 0
            for f in bm.faces: f.select_set(False)
            for f in bm.faces:
                if test(f.calc_center_median()): f.select_set(True); nsel += 1
            bm.select_flush(True); bmesh.update_edit_mesh(telo.data)
            if nsel: bpy.ops.mesh.separate(type="SELECTED")
            bpy.ops.object.mode_set(mode="OBJECT")
        hot = [o for o in bpy.data.objects if o.type == "MESH"]
    grp = {}
    for o in hot:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; c = sum(bb, Vector()) / 8
        g, piv = skupina(o.name, c); grp.setdefault(g, [piv, []])[1].append(o)
    celkem = 0
    for g, (piv, lst) in grp.items():
        sel(lst); 
        if len(lst) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = g; o.data.name = g
        cil = {"telo": 14000, "hlava": 6000}.get(g, 3500); n = len(o.data.polygons)
        if n > cil and JM != "bigfoot": m = o.modifiers.new("d", "DECIMATE"); m.ratio = cil / n; bpy.ops.object.modifier_apply(modifier="d")
        if JM == "bigfoot" and g == "telo" and n > 60000: pass
        sc.cursor.location = Vector(piv); bpy.ops.object.origin_set(type="ORIGIN_CURSOR"); celkem += len(o.data.polygons)
        for p in o.data.polygons: p.use_smooth = JM != "golem"
    BARVY = {"supiny": (.42, .36, .12, 1), "telo": (.3, .17, .085, 1), "kuze": (.2, .12, .08, 1), "hl": (.26, .15, .075, 1)}
    for m in bpy.data.materials:
        if m.use_nodes and m.name.split(".")[0] in BARVY:
            for nd in m.node_tree.nodes:
                if nd.type == "BSDF_PRINCIPLED":
                    bc = nd.inputs["Base Color"]
                    for l in list(bc.links): m.node_tree.links.remove(l)
                    bc.default_value = BARVY[m.name.split(".")[0]]
    for m in bpy.data.materials:                          # led a sklo: ve hře neprůhledné, jen světlejší
        if m.use_nodes:
            for nd in m.node_tree.nodes:
                if nd.type == "BSDF_PRINCIPLED":
                    for k in ("Transmission Weight", "Transmission", "Subsurface Weight", "Subsurface"):
                        if k in nd.inputs:
                            try: nd.inputs[k].default_value = 0
                            except Exception: pass
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=GLB_OUT, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
    print("GLB", JM, {g: len(bpy.data.objects[g].data.polygons) for g in grp}, celkem, os.path.getsize(GLB_OUT))
exec(compile(src, JM + ".py", "exec"), globals())
