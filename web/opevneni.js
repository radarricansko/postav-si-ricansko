/* Opevnění obce: plot → zeď → věž → hrad → vánoční pevnost. Vede se po obvodu obce a s růstem obce se staví znovu (refreshTown).
   OPEVNENI.build({THREE, points:[[x,z]…], center:[x,z], gates:[[x,z]…], level:1..5, snow:0..1}) → THREE.Group (jedna síť, vertexColors).
   Souřadnice jsou místní (jako t.dyn). Nic nezávisí na hře kromě THREE (r128). */
(function () {
  const COL = {
    wood: [0.52, 0.36, 0.2], woodDark: [0.38, 0.26, 0.15], stone: [0.62, 0.62, 0.6], stoneDark: [0.46, 0.46, 0.46], snow: [0.96, 0.98, 1],
    roof: [0.72, 0.16, 0.14], gold: [1, 0.78, 0.25], red: [0.78, 0.14, 0.14], white: [0.95, 0.95, 0.95], green: [0.12, 0.45, 0.22], light: [1, 0.9, 0.5],
  };

  /* ---------- obvod: konvexní obal parcel, odsazený ven a vyhlazený ---------- */
  function hull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  function obvod(points, center, margin, step) {
    if (!points.length) return [];
    let h = hull(points);
    if (h.length < 3) return [];
    // odsazení od středu ven (hrubé, ale pro skoro kulatý obal stačí) a Chaikin vyhlazení
    h = h.map(([x, z]) => { const dx = x - center[0], dz = z - center[1], d = Math.hypot(dx, dz) || 1; return [x + dx / d * margin, z + dz / d * margin]; });
    for (let k = 0; k < 2; k++) { const n = []; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; n.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } h = n; }
    // rovnoměrné body po obvodu
    const out = []; let carry = 0;
    for (let i = 0; i < h.length; i++) {
      const a = h[i], b = h[(i + 1) % h.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let t = carry; while (t < L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; } carry = t - L;
    }
    return out;
  }

  /* ---------- sběrač trojúhelníků ---------- */
  function Mesher() {
    const P = [], C = [], I = []; let n = 0;
    const tri = (a, b, c, col) => { for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); C.push(col[0], col[1], col[2]); } I.push(n, n + 1, n + 2); n += 3; };
    const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
    // kvádr se středem základny (cx,cy,cz), rozměry (sx podél směru yaw, sy výška, sz napříč), natočený kolem Y
    const box = (cx, cy, cz, sx, sy, sz, yaw, col, colTop) => {
      const c = Math.cos(yaw), s = Math.sin(yaw), hx = sx / 2, hz = sz / 2;
      const m = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
      const v = [m(-hx, 0, -hz), m(hx, 0, -hz), m(hx, 0, hz), m(-hx, 0, hz), m(-hx, sy, -hz), m(hx, sy, -hz), m(hx, sy, hz), m(-hx, sy, hz)];
      const shade = k => [col[0] * k, col[1] * k, col[2] * k];
      quad(v[0], v[1], v[5], v[4], shade(.86)); quad(v[1], v[2], v[6], v[5], shade(.78)); quad(v[2], v[3], v[7], v[6], shade(.86)); quad(v[3], v[0], v[4], v[7], shade(.78));
      quad(v[4], v[5], v[6], v[7], colTop || col);
    };
    const prism = (cx, cy, cz, r, h, seg, col, colTop) => {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, x0 = cx + Math.cos(a0) * r, z0 = cz + Math.sin(a0) * r, x1 = cx + Math.cos(a1) * r, z1 = cz + Math.sin(a1) * r;
        const k = .75 + .25 * Math.cos((a0 + a1) / 2 - 0.8);
        quad([x0, cy, z0], [x1, cy, z1], [x1, cy + h, z1], [x0, cy + h, z0], [col[0] * k, col[1] * k, col[2] * k]);
        tri([cx, cy + h, cz], [x0, cy + h, z0], [x1, cy + h, z1], colTop || col);
      }
    };
    const cone = (cx, cy, cz, r, h, seg, col) => {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, k = .8 + .2 * Math.cos((a0 + a1) / 2 - 0.8);
        tri([cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r], [cx, cy + h, cz], [col[0] * k, col[1] * k, col[2] * k]);
      }
    };
    return { box, prism, cone, geometry: THREE => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }, count: () => I.length / 3 };
  }

  /* ---------- úrovně ---------- */
  const SPEC = {
    1: { name: 'Plot', step: 3.2, margin: 9 },
    2: { name: 'Zeď', step: 4, margin: 10 },
    3: { name: 'Věž', step: 4, margin: 11 },
    4: { name: 'Hrad', step: 4, margin: 12 },
    5: { name: 'Vánoční pevnost', step: 4, margin: 13 },
  };

  function build(o) {
    const THREE = o.THREE, level = Math.max(0, Math.min(5, o.level | 0)), grp = new THREE.Group();
    if (!level || !o.points || o.points.length < 3) return grp;
    const sp = SPEC[level], pts = obvod(o.points, o.center || [0, 0], sp.margin, sp.step), M = Mesher(), snow = o.snow == null ? 0 : o.snow;
    if (pts.length < 6) return grp;
    const gates = o.gates || [], gateR = level >= 4 ? 11 : 8;
    const inGate = (x, z) => gates.some(g => Math.hypot(g[0] - x, g[1] - z) < gateR);
    const N = pts.length, topSnow = c => (snow > .15 ? COL.snow : c);
    let towerEvery = level === 3 ? 12 : level === 4 ? 10 : level === 5 ? 8 : 0;   // věž po tolika úsecích
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), yaw = Math.atan2(dz, dx), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if (inGate(mx, mz)) continue;
      if (level === 1) {
        // sloupky a dvě laťky
        M.box(a[0], 0, a[1], .8, 2.3, .8, yaw, COL.woodDark, topSnow(COL.wood));
        M.box(mx, .6, mz, len, .4, .3, -yaw, COL.wood); M.box(mx, 1.4, mz, len, .4, .3, -yaw, COL.wood);
        if (snow > .15) M.box(mx, 1.8, mz, len, .12, .4, -yaw, COL.snow);
      } else {
        const h = level === 2 ? 2.4 : level === 3 ? 3 : level === 4 ? 4 : 4.8, w = level === 2 ? 1 : level === 3 ? 1.2 : level === 4 ? 1.5 : 1.7;
        const cl = level === 5 && i % 2 ? COL.white : level === 5 ? COL.red : COL.stone;
        M.box(mx, 0, mz, len + .1, h, w, -yaw, cl, topSnow(COL.stoneDark));
        if (level >= 4) { // cimbuří
          for (const s of [-1, 1]) { const px = mx + Math.cos(yaw + 1.5708) * s * w * .38, pz = mz - Math.sin(yaw + 1.5708) * s * w * .38; if (i % 2 === 0) M.box(px, h, pz, len * .5, .9, .5, -yaw, COL.stoneDark, topSnow(COL.stone)); }
        }
        if (level === 5 && i % 2 === 0) M.box(mx, h + .1, mz, len * .6, .22, .22, -yaw, COL.light);   // světelný řetěz
      }
      if (towerEvery && i % towerEvery === 0) {
        const r = level === 3 ? 1.9 : level === 4 ? 2.4 : 2.8, th = level === 3 ? 6 : level === 4 ? 7.5 : 9.5;
        M.prism(a[0], 0, a[1], r, th, 10, level === 5 ? COL.white : COL.stone, topSnow(COL.stoneDark));
        M.cone(a[0], th, a[1], r * 1.25, level === 3 ? 3 : 4.2, 10, topSnow(level === 5 ? COL.red : COL.roof));
        if (level === 5) { M.prism(a[0], th + 4.2, a[1], .12, 1.6, 4, COL.gold); M.box(a[0], th + 5.6, a[1], .9, .9, .9, .8, COL.gold); }
      }
    }
    // brány: dva sloupky po stranách každé cesty
    if (level >= 2) for (const g of gates) {
      const dx = g[0] - (o.center ? o.center[0] : 0), dz = g[1] - (o.center ? o.center[1] : 0), d = Math.hypot(dx, dz) || 1, nx = -dz / d, nz = dx / d, off = gateR * .85, h = level === 2 ? 3.6 : level === 3 ? 4.4 : 6.2;
      for (const s of [-1, 1]) { M.prism(g[0] + nx * s * off, 0, g[1] + nz * s * off, level >= 4 ? 1.8 : 1.1, h, 8, level === 5 ? COL.red : COL.stone, topSnow(COL.stoneDark)); if (level >= 4) M.cone(g[0] + nx * s * off, h, g[1] + nz * s * off, 2.3, 3, 8, topSnow(COL.roof)); }
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const mesh = new THREE.Mesh(M.geometry(THREE), mat);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.tmp = 1; mesh.userData.fort = level;
    grp.add(mesh); grp.userData.trojuhelniku = M.count(); grp.userData.obvod = pts.length;
    return grp;
  }
  (typeof window !== "undefined" ? window : globalThis).OPEVNENI = { build, obvod, SPEC, COL };
  if (typeof module !== "undefined") module.exports = { build, obvod, SPEC, COL };
})();
