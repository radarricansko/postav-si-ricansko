/* Opevnění obce: plot → zeď → věž → hrad → vánoční pevnost. Vede se po obvodu obce a s růstem obce se staví znovu (refreshTown).
   OPEVNENI.build({THREE, points:[[x,z]…], center:[x,z], gates:[[x,z]…], level:1..5, snow:0|1}) → THREE.Group (osvětlená síť + zářící síť).
   Souřadnice jsou místní (jako t.dyn). Nic nezávisí na hře kromě THREE (r128). */
(function () {
  const C = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const COL = {
    wood: C(0xb88a55), woodDark: C(0x7a5430), picket: C(0xf2eee6), stone: C(0xb9b6ae), stoneDark: C(0x8e8b84), stoneLight: C(0xd2cfc6), base: C(0x77746d),
    snow: C(0xf6fafd), roof: C(0xb83a30), roofDark: C(0x8a2a24), gold: C(0xffc83d), red: C(0xc8312f), white: C(0xf4f1ea), win: C(0x2a2f3a), flag: C(0xd9382f),
    light: C(0xffe08a), lightRed: C(0xff6a5a), lightGreen: C(0x8dffa0), wall5a: C(0xd9d6cf), wall5b: C(0xc0453f), wood2: C(0x5b3b22),
  };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const jit = (c, h) => mul(c, 0.9 + 0.2 * h);
  const hash = (i) => { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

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
    h = h.map(([x, z]) => { const dx = x - center[0], dz = z - center[1], d = Math.hypot(dx, dz) || 1; return [x + dx / d * margin, z + dz / d * margin]; });
    for (let k = 0; k < 2; k++) { const n = []; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; n.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } h = n; }
    const out = []; let carry = 0;
    for (let i = 0; i < h.length; i++) {
      const a = h[i], b = h[(i + 1) % h.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let t = carry; while (t < L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; } carry = t - L;
    }
    return out;
  }

  /* ---------- sběrač trojúhelníků: každé těleso má střed, podle něj se otočí plochy ven ---------- */
  function Mesher() {
    const P = [], K = [], I = []; let n = 0, cur = [0, 0, 0];
    const tri = (a, b, c, col) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const gx = (a[0] + b[0] + c[0]) / 3 - cur[0], gy = (a[1] + b[1] + c[1]) / 3 - cur[1], gz = (a[2] + b[2] + c[2]) / 3 - cur[2];
      if (nx * gx + ny * gy + nz * gz < 0) { const t = b; b = c; c = t; }
      for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); K.push(col[0], col[1], col[2]); }
      I.push(n, n + 1, n + 2); n += 3;
    };
    const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
    // kvádr: střed základny (cx,cy,cz), délka sx podél yaw, výška sy, šířka sz
    const box = (cx, cy, cz, sx, sy, sz, yaw, col, colTop) => {
      cur = [cx, cy + sy / 2, cz];
      const c = Math.cos(yaw), s = Math.sin(yaw), hx = sx / 2, hz = sz / 2;
      const m = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
      const v = [m(-hx, 0, -hz), m(hx, 0, -hz), m(hx, 0, hz), m(-hx, 0, hz), m(-hx, sy, -hz), m(hx, sy, -hz), m(hx, sy, hz), m(-hx, sy, hz)];
      quad(v[0], v[1], v[5], v[4], mul(col, .86)); quad(v[1], v[2], v[6], v[5], mul(col, .7)); quad(v[2], v[3], v[7], v[6], mul(col, .92)); quad(v[3], v[0], v[4], v[7], mul(col, .7));
      quad(v[4], v[5], v[6], v[7], colTop || mul(col, 1.1));
    };
    const prism = (cx, cy, cz, r, h, seg, col, colTop, r2) => {
      cur = [cx, cy + h / 2, cz]; r2 = r2 == null ? r : r2;
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, k = .7 + .3 * Math.cos((a0 + a1) / 2 - 0.8);
        quad([cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r], [cx + Math.cos(a1) * r2, cy + h, cz + Math.sin(a1) * r2], [cx + Math.cos(a0) * r2, cy + h, cz + Math.sin(a0) * r2], jit(mul(col, k), hash(i + cx)));
        tri([cx, cy + h, cz], [cx + Math.cos(a0) * r2, cy + h, cz + Math.sin(a0) * r2], [cx + Math.cos(a1) * r2, cy + h, cz + Math.sin(a1) * r2], colTop || col);
      }
    };
    const cone = (cx, cy, cz, r, h, seg, col, col2) => {
      cur = [cx, cy + h * .33, cz];
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, k = .72 + .28 * Math.cos((a0 + a1) / 2 - 0.8), cc = col2 && i % 2 ? col2 : col;
        tri([cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r], [cx, cy + h, cz], mul(cc, k));
      }
    };
    return { box, prism, cone, geometry: (THREE) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }, count: () => I.length / 3 };
  }

  const SPEC = {
    1: { name: 'Plot', step: 2.4, margin: 9 },
    2: { name: 'Zeď', step: 3.6, margin: 10 },
    3: { name: 'Věž', step: 3.6, margin: 11 },
    4: { name: 'Hrad', step: 3.6, margin: 12 },
    5: { name: 'Vánoční pevnost', step: 3.6, margin: 13 },
  };

  function build(o) {
    const THREE = o.THREE, level = Math.max(0, Math.min(5, o.level | 0)), grp = new THREE.Group();
    if (!level || !o.points || o.points.length < 3) return grp;
    const sp = SPEC[level], pts = obvod(o.points, o.center || [0, 0], sp.margin, sp.step), M = Mesher(), G = Mesher(), snow = o.snow ? 1 : 0;
    if (pts.length < 6) return grp;
    const gates = o.gates || [], gateR = level >= 4 ? 10 : 8, N = pts.length;
    const inGate = (x, z) => gates.some(g => Math.hypot(g[0] - x, g[1] - z) < gateR);
    const cap = (c) => (snow ? COL.snow : c);
    const towerEvery = level === 3 ? 11 : level === 4 ? 9 : level === 5 ? 8 : 0;
    const towerAt = (x, z, i) => {
      const r = level === 3 ? 1.9 : level === 4 ? 2.4 : 2.7, th = level === 3 ? 6.2 : level === 4 ? 7.6 : 9;
      M.prism(x, 0, z, r * 1.12, 0.9, 12, COL.base, COL.stoneDark);                                            // podezdívka
      M.prism(x, 0.9, z, r, th - 0.9, 12, level === 5 ? COL.wall5a : COL.stone, COL.stoneDark);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + hash(i) * 6; M.box(x + Math.cos(a) * r * 0.98, 3.2 + (k % 2) * 1.6, z + Math.sin(a) * r * 0.98, .55, .9, .55, -a, COL.win); }   // okénka
      M.prism(x, th, z, r * 1.2, .5, 12, COL.stoneDark, cap(COL.stoneLight));                                  // římsa
      const rh = level === 3 ? 3.4 : level === 4 ? 4.4 : 5.2;
      M.cone(x, th + .5, z, r * 1.3, rh, 12, snow ? COL.snow : COL.roof, snow ? COL.stoneLight : level === 5 ? COL.white : COL.roofDark);
      if (level >= 4) { M.box(x, th + .5 + rh, z, .12, 1.9, .12, 0, COL.woodDark); M.box(x + .55, th + .5 + rh + 1.0, z, 1.1, .7, .06, 0, COL.flag); }   // stožár s praporkem
      if (level === 5) { G.box(x, th + .5 + rh + 1.9, z, .9, .9, .9, .8, COL.gold); G.box(x, th + .5 + rh + 1.9, z, .9, .9, .9, 2.4, COL.gold); }  // zářící hvězda
    };
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), yaw = Math.atan2(dz, dx), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, hh = hash(i);
      if (inGate(mx, mz)) continue;
      if (level === 1) {
        // laťový plot: sloupky, dvě příčky a špičaté latě
        M.box(a[0], 0, a[1], .55, 2.2, .55, -yaw, COL.woodDark, cap(COL.wood));
        M.box(mx, .55, mz, len, .26, .2, -yaw, COL.wood2); M.box(mx, 1.45, mz, len, .26, .2, -yaw, COL.wood2);
        const np = Math.max(2, Math.round(len / .62));
        for (let k = 0; k < np; k++) {
          const t = (k + .5) / np, px = a[0] + dx * t, pz = a[1] + dz * t, hgt = 1.55 + .25 * hash(i * 17 + k);
          M.box(px, 0, pz, .34, hgt, .12, -yaw, jit(COL.picket, hash(k + i * 3)));
          M.cone(px, hgt, pz, .24, .45, 4, snow ? COL.snow : COL.picket);
        }
        if (snow) M.box(mx, 2.15, mz, len, .14, .34, -yaw, COL.snow);
      } else {
        const h = level === 2 ? 2.6 : level === 3 ? 3.2 : level === 4 ? 4.2 : 4.8, w = level === 2 ? 1.1 : level === 3 ? 1.3 : level === 4 ? 1.6 : 1.8;
        const body = level === 5 ? (i % 2 ? COL.wall5b : COL.wall5a) : jit(COL.stone, hh);
        M.box(mx, 0, mz, len + .12, .9, w + .3, -yaw, COL.base, COL.stoneDark);                                       // podezdívka
        M.box(mx, .9, mz, len + .12, h - .9, w, -yaw, body, COL.stoneDark);                                           // tělo zdi
        M.box(mx, h, mz, len + .12, .35, w + .35, -yaw, COL.stoneDark, cap(COL.stoneLight));                          // čepice
        if (i % 3 === 0) M.box(mx, 0, mz, .9, h * .94, w + .8, -yaw + 1.5708, jit(COL.stoneDark, hh));                // opěrák
        if (level >= 4) for (const s of [-1, 1]) { if (i % 2) continue; const px = mx + Math.sin(yaw) * s * w * .42, pz = mz + Math.cos(yaw) * s * w * .42; M.box(px, h + .35, pz, len * .55, .85, .5, -yaw, jit(COL.stone, hh), cap(COL.stoneLight)); }   // cimbuří
        if (level === 5) {                                                                                         // světelné řetězy
          const lc = i % 3 === 0 ? COL.lightRed : i % 3 === 1 ? COL.light : COL.lightGreen;
          G.box(mx - Math.sin(yaw) * (w * .6), h + .5, mz - Math.cos(yaw) * (w * .6), len * .9, .22, .22, -yaw, lc);
          for (let k = 0; k < 3; k++) { const t = (k + .5) / 3; G.box(a[0] + dx * t, h - .45, a[1] + dz * t, .3, .3, .3, 0, COL.light); }
        }
        if (level === 3 && i % 4 === 2) M.box(mx, 1.2, mz, .08, 1.2, .6, 0, COL.flag);                                // prapor
      }
      if (towerEvery && i % towerEvery === 0) towerAt(a[0], a[1], i);
    }
    // brány: dva sloupy (u hradu věže) a nadvratí
    if (level >= 2) for (const g of gates) {
      let bi = 0, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p[0] - g[0], p[1] - g[1]); if (d < bd) { bd = d; bi = i; } });
      const p0 = pts[(bi + N - 2) % N], p1 = pts[(bi + 2) % N], tl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, tx = (p1[0] - p0[0]) / tl, tz = (p1[1] - p0[1]) / tl, yaw = Math.atan2(tz, tx);
      const off = level >= 4 ? 5.2 : 4.2, h = level === 2 ? 3.6 : level === 3 ? 4.4 : 7;
      for (const s of [-1, 1]) {
        const px = g[0] + tx * off * s, pz = g[1] + tz * off * s;
        if (level >= 4) towerAt(px, pz, bi + s);
        else { M.box(px, 0, pz, 1.7, h, 1.7, -yaw, COL.stone, cap(COL.stoneLight)); M.box(px, h, pz, 2.2, .4, 2.2, -yaw, COL.stoneDark, cap(COL.stoneLight)); }
      }
      M.box(g[0], h - 1.0, g[1], off * 2, 1.0, 1.6, -yaw, level === 5 ? COL.wall5b : COL.stone, cap(COL.stoneLight));      // nadvratí
      if (level >= 3) M.box(g[0], h, g[1], 3, 1.1, .3, -yaw, COL.gold, COL.gold);                                          // štít
    }
    const lit = new THREE.Mesh(M.geometry(THREE), new THREE.MeshLambertMaterial({ vertexColors: true }));
    lit.castShadow = true; lit.receiveShadow = true; lit.userData.tmp = 1; lit.userData.fort = level; grp.add(lit);
    if (G.count()) { const glow = new THREE.Mesh(G.geometry(THREE), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); glow.userData.tmp = 1; glow.renderOrder = 3; grp.add(glow); }
    grp.userData.trojuhelniku = M.count() + G.count(); grp.userData.obvod = N;
    return grp;
  }
  (typeof window !== 'undefined' ? window : globalThis).OPEVNENI = { build, obvod, SPEC, COL };
  if (typeof module !== 'undefined') module.exports = { build, obvod, SPEC, COL };
})();
