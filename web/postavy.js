/* Postavy, které přicházejí na vánoční Říčansko (jako Bigfoot). Vlastní low-poly modely z jednoduchých těles, propracované detaily.
   POSTAVY.LIST = seznam (id, jméno, popis, nápad na den); POSTAVY.build(id) vrací skupinu vysokou asi 3 jednotky (nohy na y=0);
   skupina má userData.upd(now) pro oživení (dýchání, houpání rukou, svit očí). */
(function () {
  "use strict";
  const T = window.THREE;
  const MC = {};
  const lam = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); return MC[k] || (MC[k] = new T.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}))); };
  const glow = c => MC["g" + c] || (MC["g" + c] = new T.MeshBasicMaterial({ color: c }));
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const put = (g, geo, m, x, y, z, rx, ry, rz) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const box = (g, w, h, d, c, x, y, z, rx, ry, rz) => put(g, new T.BoxGeometry(w, h, d), lam(c), x, y, z, rx, ry, rz);
  const sph = (g, r, c, x, y, z, sx, sy, sz) => { const o = put(g, new T.SphereGeometry(r, 14, 10), lam(c), x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; };
  const cone = (g, r, h, c, x, y, z, rx, ry, rz, seg) => put(g, new T.ConeGeometry(r, h, seg || 8), lam(c), x, y, z, rx, ry, rz);
  const cyl = (g, r0, r1, h, c, x, y, z, rx, ry, rz, seg) => put(g, new T.CylinderGeometry(r0, r1, h, seg || 10), lam(c), x, y, z, rx, ry, rz);
  const eye = (g, x, y, z, r, c) => put(g, new T.SphereGeometry(r, 10, 8), glow(c || "#ffe45a"), x, y, z);
  const pivot = (g, x, y, z) => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); return p; };
  const UP = new T.Vector3(0, 1, 0);
  /* chlupy / bodliny: kuželíky rozmístěné po elipsoidu a otočené po normále */
  function fur(g, cx, cy, cz, rx, ry, rz, n, len, c, seed, thick, onlyFront) {
    const col = lam(c);
    for (let i = 0; i < n; i++) {
      const u = rnd(seed + i * 3) * 2 - 1, a = rnd(seed + i * 3 + 1) * 6.283, s = Math.sqrt(1 - u * u);
      let nx = s * Math.cos(a), ny = u, nz = s * Math.sin(a); if (onlyFront && nz < -.2) nz = -nz;
      const o = new T.Mesh(new T.ConeGeometry(thick || .06, len * (.7 + rnd(seed + i) * .6), 5), col);
      o.position.set(cx + nx * rx, cy + ny * ry, cz + nz * rz); o.quaternion.setFromUnitVectors(UP, new T.Vector3(nx, ny, nz).normalize());
      o.castShadow = true; g.add(o);
    }
  }
  const hand = (a, y, c, nail, s) => { sph(a, .2 * s, c, 0, y, 0, 1, 1, .9); [-.11, -.04, .04, .11].forEach((x, i) => { box(a, .06 * s, .2 * s, .07 * s, c, x * s, y - .17 * s, .03 * s, .15 - i * .02, 0, x * 1.2); box(a, .05 * s, .06 * s, .05 * s, nail, x * s, y - .29 * s, .04 * s); }); box(a, .07 * s, .16 * s, .07 * s, c, .17 * s, y - .06 * s, .07 * s, 0, 0, -.7); };

    /* ---------- pomocné: hrudkovatý hladký povrch + chlupy v instancích ---------- */
  function blob(rx, ry, rz, x, y, z, o) {
    o = o || {};
    const geo = new T.SphereGeometry(1, 28, 20); geo.scale(rx, ry, rz); geo.computeVertexNormals();
    const p = geo.attributes.position, n = geo.attributes.normal, col = new Float32Array(p.count * 3), sd = o.seed || 1, amp = o.lump == null ? .06 : o.lump;
    const top = new T.Color(o.top || "#3f2a1c"), mid = new T.Color(o.mid || "#5a3e2a"), low = new T.Color(o.low || "#6e4f37"), tmp = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
      const d = (Math.sin(X * 3.1 + sd) * Math.sin(Y * 2.7 + sd * 1.3) + Math.sin(Z * 3.3 + sd * .7) * Math.sin(X * 2.2 + Y * 1.9 + sd)) * .5 * amp;
      p.setXYZ(i, X + nx * d, Y + ny * d, Z + nz * d);
      const t = ny; if (t > 0) tmp.copy(mid).lerp(top, t * .8); else tmp.copy(mid).lerp(low, -t * .9 * (o.belly == null ? 1 : o.belly));
      const k = .9 + (Math.sin(X * 9 + Z * 7 + sd) * .5 + .5) * .2; col[i * 3] = tmp.r * k; col[i * 3 + 1] = tmp.g * k; col[i * 3 + 2] = tmp.b * k;
    }
    geo.setAttribute("color", new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true;
    if (o.parent !== false) (o.parent || null) && o.parent.add(m);
    if (o.fur) furOn(m, geo, o.fur, o.furLen || .3, o.furW || .05, o.furCol || o.mid || "#6b4a32", sd, o.grav == null ? .9 : o.grav, o.furMask);
    return m;
  }
  function furOn(mesh, geo, count, len, w, base, seed, grav, mask) {
    const cg = new T.ConeGeometry(w, len, 4); cg.translate(0, len / 2, 0);
    const im = new T.InstancedMesh(cg, new T.MeshLambertMaterial({ color: "#ffffff" }), count), p = geo.attributes.position, n = geo.attributes.normal, M = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), pos = new T.Vector3(), dir = new T.Vector3(), c = new T.Color(), b = new T.Color(base);
    let k = 0, tries = 0;
    while (k < count && tries < count * 8) {
      tries++; const i = Math.floor(rnd(seed * 17 + tries * 3.7) * p.count);
      const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i); if (mask && !mask(nx, ny, nz, p.getX(i), p.getY(i), p.getZ(i))) continue;
      pos.set(p.getX(i), p.getY(i), p.getZ(i)); dir.set(nx + (rnd(tries + seed) - .5) * .5, ny - grav * .55 + (rnd(tries * 2 + seed) - .5) * .3, nz + (rnd(tries * 3 + seed) - .5) * .5).normalize();
      q.setFromUnitVectors(UP, dir); const sc = .7 + rnd(tries * 5 + seed) * .8; s.set(sc, sc * (.8 + rnd(tries) * .6), sc);
      M.compose(pos, q, s); im.setMatrixAt(k, M);
      const sh = .75 + rnd(tries * 7 + seed) * .5; c.copy(b).multiplyScalar(sh); im.setColorAt(k, c); k++;
    }
    im.count = k; im.castShadow = true; mesh.add(im);
  }
  /* ---------- Bigfoot ---------- */
  function bigfoot() {
    const g = new T.Group(), SKIN = "#c29a7a", NO = { parent: null };
    const add = (par, m) => { par.add(m); return m; };
    const legs = [-1, 1].map((s, i) => {
      const l = pivot(g, s * .42, 1.2, 0);
      add(l, blob(.43, .85, .45, 0, -.55, 0, { seed: 3 + i, lump: .07, fur: 700, furLen: .2, furW: .03 }));
      add(l, blob(.5, .2, .7, 0, -1.08, .22, { seed: 8, top: SKIN, mid: SKIN, low: "#9a7a5e", lump: .03 }));
      [-.28, -.14, 0, .14, .28].forEach((x, k) => add(l, blob(.1 - Math.abs(x) * .1, .1, .12, x, -1.05, .85 - Math.abs(x) * .25, { seed: 20 + k, top: "#d8bfa3", mid: "#d8bfa3", low: "#bba083", lump: 0 })));
      return l;
    });
    const body = pivot(g, 0, 1.95, 0);
    add(body, blob(1.0, 1.2, .82, 0, 0, 0, { seed: 5, lump: .08, fur: 2600, furLen: .26, furW: .034, grav: 1.6 }));
    add(body, blob(.78, .85, .5, 0, -.15, .42, { seed: 6, top: "#8a6445", mid: "#9a7351", low: "#b08a64", lump: .05, fur: 500, furLen: .16, furW: .028, furCol: "#a07650", furMask: (nx, ny, nz) => nz > .2 }));
    add(body, blob(1.2, .4, .75, 0, .8, -.05, { seed: 9, lump: .06, fur: 500, furLen: .2, furW: .03, grav: 1.4 }));              // záda a ramena
    const snow = add(body, blob(1.15, .3, .8, 0, 1.12, -.05, { seed: 11, top: "#ffffff", mid: "#f2f8fc", low: "#dfeaf3", lump: .1 }));
    [-.7, -.25, .3, .72].forEach((x, i) => add(body, blob(.2 + (i % 2) * .05, .15, .2, x, 1.18 + (i % 2) * .05, -.1 + (i % 3) * .12, { seed: 30 + i, top: "#ffffff", mid: "#f4f9fc", low: "#e3edf5", lump: .1 })));
    const head = pivot(body, 0, 1.0, .18);
    add(head, blob(.72, .64, .64, 0, .24, 0, { seed: 14, lump: .05, fur: 900, furLen: .16, furW: .026, furMask: (nx, ny, nz) => nz < .55 }));
    add(head, blob(.48, .42, .32, 0, .12, .48, { seed: 15, top: SKIN, mid: SKIN, low: "#a8826a", lump: .03 }));                            // obličej
    add(head, blob(.46, .05, .16, 0, .45, .56, { seed: 16, top: "#2e1f14", mid: "#3a281a", low: "#2e1f14", lump: .03, fur: 60, furLen: .09, furW: .02 })); // nadočnicový oblouk
    [-1, 1].forEach((s, i) => {
      add(head, blob(.16, .13, .1, s * .2, .29, .62, { seed: 40, top: "#1a1008", mid: "#241709", low: "#1a1008", lump: 0 }));
      const e = add(head, blob(.075, .075, .05, s * .2, .29, .69, { top: "#ffe45a", mid: "#ffdf3d", low: "#ffcc2a", lump: 0 })); e.material = new T.MeshBasicMaterial({ color: "#ffe45a" });
      add(head, blob(.032, .045, .02, s * .2, .29, .735, { top: "#111", mid: "#111", low: "#111", lump: 0 }));
      add(head, blob(.1, .14, .07, s * .6, .25, .02, { seed: 50 + i, lump: .02, fur: 12, furLen: .1 }));                                    // uši
      add(head, blob(.05, .035, .04, s * .07, .08, .74, { top: "#2a1a12", mid: "#2a1a12", low: "#2a1a12", lump: 0 }));                        // nozdry
    });
    add(head, blob(.17, .12, .12, 0, .13, .72, { seed: 18, top: "#a07a60", mid: "#94705a", low: "#7a5a46", lump: .02 }));                   // nos
    const jaw = pivot(head, 0, -.04, .5);
    add(jaw, blob(.32, .1, .22, 0, -.06, .02, { seed: 19, top: "#a8826a", mid: "#a8826a", low: "#8a6a54", lump: .02 }));
    add(jaw, blob(.26, .05, .17, 0, .0, .03, { top: "#4a1410", mid: "#4a1410", low: "#3a0e0a", lump: 0 }));
    [-.15, -.07, .07, .15].forEach(x => cone(jaw, .022, .09, "#f3eedc", x, .06, .12, Math.PI, 0, 0, 5));
    [-.1, .1].forEach(x => cone(head, .03, .1, "#f3eedc", x, -.05, .66, Math.PI, 0, 0, 5));
    const arms = [-1, 1].map((s, i) => {
      const a = pivot(body, s * 1.12, .72, 0);
      add(a, blob(.4, .55, .4, 0, -.38, 0, { seed: 60 + i, lump: .06, fur: 650, furLen: .2, furW: .03 }));
      const fa = pivot(a, 0, -.9, 0);
      add(fa, blob(.34, .7, .34, 0, -.5, .05, { seed: 70 + i, lump: .06, fur: 750, furLen: .2, furW: .03 }));
      const h = pivot(fa, 0, -1.2, .08);
      add(h, blob(.25, .22, .17, 0, -.05, 0, { seed: 80, top: "#7a563b", mid: "#7a563b", low: "#b99273", lump: .03, belly: .5 }));
      [-.14, -.047, .047, .14].forEach((x, k) => { const f = pivot(h, x, -.2, .05); f.rotation.x = -.4 - k % 2 * .1; cyl(f, .045, .035, .26, "#8a6445", 0, -.12, 0, 0, 0, 0, 7); cone(f, .04, .1, "#1e130b", 0, -.28, 0, Math.PI, 0, 0, 6); });
      const th = pivot(h, s * -.2, -.08, .05); th.rotation.z = s * .8; cyl(th, .05, .04, .2, "#8a6445", 0, -.1, 0, 0, 0, 0, 7); cone(th, .04, .1, "#1e130b", 0, -.24, 0, Math.PI, 0, 0, 6);
      return { a, fa };
    });
    g.userData.upd = now => { const t = now * .003; body.rotation.x = .05 + Math.sin(t * 2) * .02; arms[0].a.rotation.x = Math.sin(t) * .45; arms[1].a.rotation.x = -Math.sin(t) * .45; arms[0].a.rotation.z = .12; arms[1].a.rotation.z = -.12; arms[0].fa.rotation.x = -.35 - Math.max(0, Math.sin(t)) * .3; arms[1].fa.rotation.x = -.35 - Math.max(0, -Math.sin(t)) * .3; legs[0].rotation.x = -Math.sin(t) * .3; legs[1].rotation.x = Math.sin(t) * .3; head.rotation.y = Math.sin(t * .6) * .25; jaw.rotation.x = Math.max(0, Math.sin(t * 1.4)) * .25; g.position.y = Math.abs(Math.sin(t)) * .05; };
    return g;
  }

/* ---------- Světlokrad: zloděj světýlek (originál) ---------- */
  function svetlokrad() {
    const g = new T.Group(), SK = "#6e5d82", CL = "#2a1e3a", CL2 = "#3d2c52", RED = "#d94a4a";
    const lL = pivot(g, -.2, .95, 0), lR = pivot(g, .2, .95, 0);
    [lL, lR].forEach(l => { cyl(l, .11, .09, .95, CL, 0, -.47, 0, 0, 0, 0, 8); box(l, .22, .08, .24, "#17101f", 0, -.55, 0); cyl(l, .15, .17, .3, "#17101f", 0, -.8, .02, 0, 0, 0, 8); box(l, .28, .1, .52, "#0e0a14", 0, -.95, .13); box(l, .1, .06, .06, "#d8c35a", 0, -.8, .17); });
    const body = pivot(g, 0, 1.0, 0); body.rotation.x = .3;
    put(body, new T.CylinderGeometry(.34, .5, 1.25, 9), lam(CL), 0, .6, 0); put(body, new T.CylinderGeometry(.5, .36, .22, 9), lam(CL2), 0, .05, 0);
    box(body, .52, .16, .5, "#17101f", 0, .3, 0); box(body, .12, .14, .08, "#d8c35a", 0, .3, .26);
    ["#ff5a4d", "#ffe07a", "#7dd3ff", "#9dff9a", "#ff8ad6", "#ffe07a"].forEach((c, i) => eye(body, -.22 + i * .09, .4, .27, .035, c));
    box(body, .84, .14, .56, RED, 0, 1.12, 0); box(body, .84, .05, .56, "#fff", 0, 1.12, 0); box(body, .17, .75, .5, RED, .28, .7, .02); box(body, .17, .05, .5, "#fff", .28, .55, .02); box(body, .17, .05, .5, "#fff", .28, .78, .02);
    const head = pivot(body, 0, 1.55, .1); head.rotation.x = -.25; sph(head, .38, SK, 0, 0, 0, 1, 1.05, 1);
    [-1, 1].forEach(s => cone(head, .1, .5, SK, s * .45, .05, -.02, 0, 0, -s * 1.15, 5));
    cone(head, .52, .95, CL, 0, .6, -.06, -.28, 0, 0, 10); cyl(head, .5, .5, .1, CL2, 0, .2, 0, 0, 0, 0, 12); sph(head, .09, "#ffe07a", .1, 1.0, -.38);
    box(head, .56, .06, .1, "#14101d", 0, .12, .33, 0, 0, .14); eye(head, -.13, .06, .32, .07, "#fff35a"); eye(head, .13, .06, .32, .07, "#fff35a"); box(head, .08, .08, .04, "#111", -.13, .06, .38); box(head, .08, .08, .04, "#111", .13, .06, .38);
    cone(head, .075, .36, SK, 0, -.05, .45, Math.PI / 2, 0, 0, 6); box(head, .34, .05, .05, "#150f1d", 0, -.2, .35); [-.1, 0, .1].forEach(x => cone(head, .025, .08, "#f5f5f0", x, -.17, .37, Math.PI, 0, 0, 4));
    const aL = pivot(body, -.46, 1.0, 0), aR = pivot(body, .46, 1.0, 0);
    [aL, aR].forEach(a => { cyl(a, .09, .07, .9, CL, 0, -.45, 0, 0, 0, 0, 8); sph(a, .13, CL2, 0, 0, 0); sph(a, .1, SK, 0, -.95, 0); [-.06, -.02, .02, .06].forEach(x => cone(a, .02, .22, SK, x, -1.1, .02, 0, 0, x * 2, 4)); });
    const lantern = pivot(aL, 0, -1.0, .1); box(lantern, .22, .26, .22, "#2b2b30", 0, -.15, 0); put(lantern, new T.BoxGeometry(.16, .18, .16), glow("#ffd86a"), 0, -.15, 0); cone(lantern, .16, .1, "#2b2b30", 0, .0, 0, 0, 0, 0, 4);
    const sack = pivot(body, 0, .95, -.58); sph(sack, .66, "#8b6a3d", 0, 0, 0, 1, 1.15, .95); cone(sack, .2, .34, "#8b6a3d", 0, .78, 0, 0, 0, 0, 8); cyl(sack, .21, .21, .06, "#4a3320", 0, .62, 0, 0, 0, 0, 10);
    const cols = ["#ff5a4d", "#ffe07a", "#7dd3ff", "#9dff9a", "#ff8ad6"]; const bulbs = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; bulbs.push(put(sack, new T.SphereGeometry(.07, 8, 6), glow(cols[i % 5]), Math.cos(a) * .55, Math.sin(a * 1.3) * .45 + .15, -.42 + Math.sin(a) * .32)); }
    for (let i = 0; i < 9; i++) { const k = i / 8; put(body, new T.SphereGeometry(.045, 6, 5), glow(cols[i % 5]), -.4 + k * .8, 1.0 - Math.sin(k * 3.14) * .2, .3); }
    g.userData.upd = now => { const t = now * .004; body.rotation.x = .3 + Math.sin(t) * .04; aL.rotation.x = -.5 + Math.sin(t * 1.6) * .3; aR.rotation.x = -.9 - Math.sin(t * 1.6) * .35; head.rotation.y = Math.sin(t * .8) * .35; lantern.rotation.z = Math.sin(t * 1.3) * .2; bulbs.forEach((b, i) => { b.visible = Math.sin(t * 2 + i * 1.7) > -.55; }); };
    return g;
  }

  /* ---------- Zlý trpaslík ---------- */
  function trpaslik() {
    const g = new T.Group(), SK = "#d49a7a", RD = "#8a2828", BR = "#6b4a2e";
    const lL = pivot(g, -.22, .62, 0), lR = pivot(g, .22, .62, 0);
    [lL, lR].forEach(l => { cyl(l, .14, .12, .5, "#3a3e5a", 0, -.25, 0, 0, 0, 0, 8); box(l, .38, .22, .66, "#2a1a10", 0, -.55, .1); box(l, .4, .06, .68, "#17100a", 0, -.66, .1); box(l, .12, .1, .04, "#d8c35a", 0, -.4, .28); [-.1, .1].forEach(x => box(l, .05, .24, .05, "#17100a", x, -.4, .26)); });
    sph(g, .6, RD, 0, 1.12, 0, 1, 1.05, .92); sph(g, .5, "#a33232", 0, 1.1, .2, 1, 1, .6); box(g, .94, .15, .74, "#2b1b10", 0, .93, 0); box(g, .22, .22, .06, "#e2c04a", 0, .93, .37);
    [0, 1, 2].forEach(i => sph(g, .045, "#e2c04a", 0, 1.2 + i * .16, .55 - i * .02)); sph(g, .62, "#5a2020", 0, 1.38, -.12, 1.1, .7, .8);
    const head = pivot(g, 0, 1.78, .02); sph(head, .4, SK, 0, 0, 0, 1, 1.02, 1); sph(head, .1, "#c9805f", 0, -.02, .4); [-1, 1].forEach(s => sph(head, .11, SK, s * .4, -.02, 0, .6, 1.1, .8));
    sph(head, .52, "#17110d", 0, -.38, .14, 1.05, 1.3, .7); fur(head, 0, -.42, .12, .5, .6, .3, 26, .22, "#17110d", 900, .07, true); [-.2, .2].forEach(x => { cyl(head, .04, .02, .34, "#17110d", x, -.8, .22, 0, 0, 0, 5); sph(head, .06, "#e2c04a", x, -.98, .22); });
    box(head, .56, .12, .1, "#17110d", 0, .13, .34); box(head, .3, .05, .06, "#17110d", 0, -.12, .42);
    cone(head, .55, 1.4, "#c8312f", 0, .92, -.05, -.18, 0, 0, 12); sph(head, .14, "#fff", 0, 1.68, -.22); box(head, .92, .14, .78, "#fff", 0, .28, 0); box(head, .2, .22, .04, "#e2c04a", .2, .75, .36, -.1, 0, 0);
    eye(head, -.15, .12, .34, .07, "#ff3b2e"); eye(head, .15, .12, .34, .07, "#ff3b2e"); box(head, .2, .05, .05, "#17110d", -.15, .24, .36, 0, 0, -.5); box(head, .2, .05, .05, "#17110d", .15, .24, .36, 0, 0, .5);
    const aL = pivot(g, -.66, 1.42, 0), aR = pivot(g, .66, 1.42, 0);
    [aL, aR].forEach(a => { cyl(a, .12, .1, .75, RD, 0, -.38, 0, 0, 0, 0, 8); sph(a, .16, RD, 0, 0, 0); box(a, .26, .12, .26, "#fff", 0, -.7, 0); sph(a, .14, SK, 0, -.82, 0); [-.06, 0, .06].forEach(x => box(a, .04, .12, .05, SK, x, -.92, .04)); });
    const pick = pivot(aR, 0, -.85, 0); cyl(pick, .05, .05, 1.7, BR, 0, .2, 0, 0, 0, 0, 7); box(pick, 1.1, .13, .13, "#8aa3b8", 0, 1.0, 0); cone(pick, .11, .42, "#bcd8ea", .7, 1.0, 0, 0, 0, -Math.PI / 2, 6); cone(pick, .11, .42, "#bcd8ea", -.7, 1.0, 0, 0, 0, Math.PI / 2, 6); [0, .25, .5].forEach(y => box(pick, .08, .05, .08, "#3a2a1c", 0, -.3 + y, 0));
    const lan = pivot(aL, 0, -.95, .1); cyl(lan, .02, .02, .5, "#555", 0, .2, 0); put(lan, new T.BoxGeometry(.18, .22, .18), glow("#ffd86a"), 0, -.1, 0); box(lan, .22, .04, .22, "#2b2b30", 0, .02, 0); box(lan, .22, .04, .22, "#2b2b30", 0, -.22, 0);
    const pack = pivot(g, 0, 1.15, -.55); box(pack, .7, .8, .3, "#6b4a2e", 0, 0, 0); box(pack, .74, .2, .34, "#4a3320", 0, .3, 0); cyl(pack, .08, .08, .8, "#8a8a8a", .1, -.5, -.05, 0, 0, Math.PI / 2, 6);
    g.userData.upd = now => { const t = now * .005; aR.rotation.x = -1.1 + Math.sin(t) * .7; aL.rotation.x = Math.sin(t + 1.5) * .4; head.rotation.z = Math.sin(t * .5) * .08; lan.rotation.z = Math.sin(t * 1.5) * .15; g.position.y = Math.abs(Math.sin(t * .5)) * .05; };
    return g;
  }

  /* ---------- Zlý sněhulák ---------- */
  function snehulak() {
    const g = new T.Group(), W = "#f4f8fb", W2 = "#e1ecf4";
    const B = pivot(g, 0, 0, 0); sph(B, .9, W, 0, .88, 0, 1, .95, 1); fur(B, 0, .88, 0, .9, .85, .9, 18, .14, W2, 50, .12);
    const M = pivot(g, 0, 1.8, 0); sph(M, .64, W, 0, 0, 0); const H = pivot(g, 0, 2.62, 0); sph(H, .46, W, 0, 0, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; cone(B, .11, .6, "#9bd3f2", Math.cos(a) * .78, 1.25, Math.sin(a) * .78, Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0, 5); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .3; cone(M, .09, .45, "#9bd3f2", Math.cos(a) * .6, .25, Math.sin(a) * .6, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1, 5); }
    box(M, .5, .34, .12, "#16110d", 0, -.12, .6); [-.2, -.07, .07, .2].forEach(x => cone(M, .05, .14, "#fff", x, .03, .66, Math.PI, 0, 0, 4)); [-.2, -.07, .07, .2].forEach(x => cone(M, .05, .14, "#fff", x, -.27, .66, 0, 0, 0, 4));
    eye(H, -.18, .1, .4, .08, "#ff3b2e"); eye(H, .18, .1, .4, .08, "#ff3b2e"); box(H, .24, .05, .06, "#111", -.18, .24, .44, 0, 0, -.5); box(H, .24, .05, .06, "#111", .18, .24, .44, 0, 0, .5);
    cone(H, .075, .66, "#ff8a1a", 0, -.03, .64, Math.PI / 2, 0, 0, 7); for (let i = 0; i < 3; i++) box(H, .13 - i * .02, .015, .13 - i * .02, "#d46a0a", 0, -.03, .42 + i * .1);
    for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 1.5; put(H, new T.SphereGeometry(.04, 6, 5), lam("#111"), Math.sin(a) * .34, -.22 - Math.abs(a) * .08, .38); }
    cyl(H, .66, .66, .07, "#111", 0, .42, 0, 0, 0, 0, 14); cyl(H, .33, .36, .6, "#111", 0, .72, 0, 0, 0, 0, 12); cyl(H, .37, .37, .1, "#a3201f", 0, .55, 0, 0, 0, 0, 12); box(H, .12, .14, .04, "#e2c04a", 0, .55, .37);
    const sc = pivot(M, 0, .45, 0); cyl(sc, .62, .66, .2, "#a3201f", 0, 0, 0, 0, 0, 0, 14); cyl(sc, .64, .64, .06, "#fff", 0, .06, 0, 0, 0, 0, 14); const tail = box(sc, .2, .8, .08, "#a3201f", .3, -.5, .56, 0, 0, .15); box(sc, .2, .06, .09, "#fff", .3, -.8, .56, 0, 0, .15);
    const aL = pivot(M, -.6, .2, 0), aR = pivot(M, .6, .2, 0);
    [aL, aR].forEach((a, i) => { const s = i ? 1 : -1; cyl(a, .05, .035, 1.5, "#5a3d22", s * .72, -.1, 0, 0, 0, -s * 1.05, 6); [[.55, .22, .8], [.85, 0, -.5], [1.15, -.2, .6]].forEach(([d, y, an]) => cyl(a, .025, .015, .38, "#5a3d22", s * (.2 + d * .6), y + .1, 0, 0, 0, -s * (1.05 + an * .5), 5)); [-.2, .2].forEach(k => cone(a, .04, .3, "#9bd3f2", s * (1.15 + k * .3), .22 + k * .3, 0, 0, 0, -s * .7, 4)); });
    g.userData.upd = now => { const t = now * .004; aL.rotation.z = Math.sin(t) * .3 + .1; aR.rotation.z = -Math.sin(t + 1) * .3 - .1; M.rotation.y = Math.sin(t * .7) * .3; H.rotation.z = Math.sin(t * 1.3) * .08; tail.rotation.z = .15 + Math.sin(t * 2) * .12; g.position.y = Math.abs(Math.sin(t * .8)) * .15; };
    return g;
  }

  /* ---------- Obří kapr ---------- */
  function kapr() {
    const g = new T.Group(), OR = "#c9852e", OR2 = "#b0763a", BL = "#5a6a58", BE = "#eadaa8", DK = "#9a5c1a";
    const lL = pivot(g, -.3, .8, 0), lR = pivot(g, .3, .8, 0);
    [lL, lR].forEach(l => { cyl(l, .09, .07, .75, "#b36a2a", 0, -.37, 0, 0, 0, 0, 7); [-.16, 0, .16].forEach(x => { box(l, .09, .07, .42, "#b36a2a", x, -.75, .2, 0, x * .6, 0); cone(l, .045, .12, "#8a4f1a", x * 1.3, -.75, .47, Math.PI / 2, 0, 0, 4); }); });
    const bd = pivot(g, 0, 1.5, 0); bd.rotation.x = -.2; sph(bd, 1.0, OR, 0, 0, 0, .64, 1.02, 1.45); sph(bd, .82, BE, 0, -.2, .1, .56, .8, 1.15);
    [-1, 1].forEach(s => { for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const o = put(bd, new T.TorusGeometry(.12, .03, 4, 8), lam((r + c) % 2 ? DK : "#a96a20"), s * .63, .5 - c * .3 + (r % 2) * .15, -.75 + r * .3, 0, Math.PI / 2, 0); o.scale.set(1, 1, .5); } });
    box(bd, .08, 1.1, .85, BL, 0, 1.12, -.15, .2, 0, 0); for (let i = 0; i < 5; i++) box(bd, .03, 1.0 - i * .1, .03, "#3a4a38", 0, 1.05 - i * .04, -.5 + i * .18, .2, 0, 0);
    const head = pivot(bd, 0, .1, .88); sph(head, .56, OR2, 0, 0, .25, .66, .86, 1.0); [-1, 1].forEach(s => { sph(head, .18, "#fff", s * .33, .22, .57); eye(head, s * .35, .22, .72, .1, "#c00"); box(head, .34, .06, .07, "#220", s * .35, .38, .7, 0, 0, s * .5); cyl(head, .1, .1, .05, DK, s * .4, -.05, .25, 0, 0, Math.PI / 2, 8); });
    const mouth = pivot(head, 0, -.2, .78); box(mouth, .54, .14, .32, "#6b1c1c", 0, -.06, 0); [-.2, -.1, 0, .1, .2].forEach(x => cone(mouth, .035, .14, "#fff", x, .1, .1, Math.PI, 0, 0, 4)); [-1, 1].forEach(s => cyl(mouth, .015, .01, .6, "#eadaa8", s * .28, -.2, .1, 1.0, 0, s * .35, 4));
    const tail = pivot(bd, 0, -.05, -1.4); [-1, 1].forEach(s => put(tail, new T.ConeGeometry(.5, 1.0, 4), lam(OR2), 0, s * .38, -.4, -Math.PI / 2, 0, s * .5).scale.set(.3, 1, 1.2)); box(tail, .06, .2, .5, DK, 0, 0, -.1);
    const fL = pivot(bd, -.64, 0, .25), fR = pivot(bd, .64, 0, .25); [fL, fR].forEach(f => { box(f, .06, .55, .65, "#b36a2a", 0, -.25, 0); [-.2, 0, .2].forEach(z => box(f, .08, .5, .03, DK, 0, -.25, z)); });
    g.userData.upd = now => { const t = now * .006; mouth.rotation.x = Math.max(0, Math.sin(t)) * .5; tail.rotation.y = Math.sin(t) * .5; bd.rotation.z = Math.sin(t * .5) * .1; fL.rotation.z = .5 + Math.sin(t * 1.4) * .3; fR.rotation.z = -.5 - Math.sin(t * 1.4) * .3; g.position.y = Math.abs(Math.sin(t * .5)) * .1; };
    return g;
  }

  /* ---------- Ledový golem ---------- */
  function golem() {
    const g = new T.Group(), IC = (c, o) => lam(c, Object.assign({ transparent: true, opacity: .9 }, o || {}));
    const ice = (gr, w, h, d, c, x, y, z, rx, ry, rz) => put(gr, new T.BoxGeometry(w, h, d), IC(c || "#9fd6f2"), x, y, z, rx, ry, rz);
    const crys = (gr, r, h, x, y, z, rx, ry, rz, c) => put(gr, new T.ConeGeometry(r, h, 5), IC(c || "#e6f8ff"), x, y, z, rx, ry, rz);
    const lL = pivot(g, -.36, 1.05, 0), lR = pivot(g, .36, 1.05, 0);
    [lL, lR].forEach(l => { ice(l, .56, 1.05, .56, "#8ccbea", 0, -.52, 0, 0, .1, 0); ice(l, .7, .22, .8, "#7ab8da", 0, -1.04, .06); ice(l, .4, .4, .4, "#a9dcf5", 0, -.2, .1, .3, .5, .2); [-.2, .2].forEach(x => crys(l, .08, .3, x, -1.2, .4, Math.PI / 2, 0, 0, "#d6f2ff")); });
    ice(g, 1.7, 1.3, 1.0, "#a9dcf5", 0, 1.78, 0, 0, .05, 0); ice(g, 1.3, .9, .8, "#bfe6f8", 0, 2.7, 0, 0, .3, 0); ice(g, 1.1, .5, .9, "#8ccbea", 0, 1.2, 0, 0, -.1, 0);
    [-.7, -.2, .3, .75].forEach((x, i) => crys(g, .17, .8 + i % 2 * .4, x, 3.35 + (i % 2) * .1, -.15, -.15, i, (i - 1.5) * .15)); [-.9, .9].forEach((x, i) => crys(g, .22, .9, x, 3.25, 0, 0, i, x * .5));
    [[-.5, 1.9], [.4, 2.2], [.1, 1.5], [-.2, 2.6]].forEach(([x, y], i) => box(g, .5, .03, .02, "#5d9fd0", x, y, .52, 0, 0, i * .8 + .3));
    const head = pivot(g, 0, 3.2, .1); ice(head, .78, .66, .66, "#c9ecfb", 0, .15, 0); ice(head, .5, .22, .2, "#8ccbea", 0, .02, .35); eye(head, -.2, .2, .34, .09, "#4aa8ff"); eye(head, .2, .2, .34, .09, "#4aa8ff"); box(head, .44, .07, .05, "#2d6fb0", 0, -.02, .35); [-.15, 0, .15].forEach(x => cone(head, .04, .1, "#fff", x, -.08, .36, Math.PI, 0, 0, 4));
    crys(head, .14, .6, 0, .72, 0, 0, 0, 0); crys(head, .1, .4, -.28, .6, 0, 0, 0, .4); crys(head, .1, .4, .28, .6, 0, 0, 0, -.4);
    const aL = pivot(g, -1.02, 2.5, 0), aR = pivot(g, 1.02, 2.5, 0);
    [aL, aR].forEach((a, i) => { ice(a, .5, .5, .5, "#b4e2f7", 0, 0, 0, .3, .3, 0); ice(a, .44, 1.3, .44, "#98d0ee", 0, -.8, 0); ice(a, .74, .66, .74, "#b4e2f7", 0, -1.65, 0); [-1, 0, 1].forEach(k => cone(a, .07, .34, "#e6f8ff", k * .22, -2.08, .2, Math.PI, 0, 0, 4)); crys(a, .09, .5, (i ? 1 : -1) * .4, -.1, 0, 0, 0, (i ? -1 : 1) * .9); });
    const core = put(g, new T.SphereGeometry(.24, 10, 8), glow("#7fd3ff"), 0, 1.85, .5); const halo = put(g, new T.SphereGeometry(.4, 10, 8), new T.MeshBasicMaterial({ color: "#7fd3ff", transparent: true, opacity: .25, depthWrite: false }), 0, 1.85, .5);
    const orbs = [0, 1, 2, 3, 4].map(i => put(g, new T.OctahedronGeometry(.12 + i % 2 * .05), IC("#d6f2ff"), 0, 0, 0));
    g.userData.upd = now => { const t = now * .003; aL.rotation.x = Math.sin(t) * .4; aR.rotation.x = -Math.sin(t) * .4; lL.rotation.x = -Math.sin(t) * .2; lR.rotation.x = Math.sin(t) * .2; core.scale.setScalar(1 + .25 * Math.sin(now * .008)); halo.scale.setScalar(1 + .3 * Math.sin(now * .008)); head.rotation.y = Math.sin(t * .5) * .3; orbs.forEach((o, i) => { const a = now * .0012 + i * 1.26; o.position.set(Math.cos(a) * 1.7, 2.2 + Math.sin(a * 1.7 + i) * .6, Math.sin(a) * 1.7); o.rotation.set(a, a * 1.3, 0); }); };
    return g;
  }

  const LIST = [
    { id: "bigfoot", jmeno: "Bigfoot", popis: "Obří chlupatý tvor ze sněžných lesů. Napadne obec, kterou lidé vyberou hlasováním.", fn: bigfoot, den: "11. 12. a 15. 12." },
    { id: "svetlokrad", jmeno: "Světlokrad", popis: "Hrbatý zloděj vánočních světýlek s plným pytlem. Bere světýlka a obec zhasne.", fn: svetlokrad, den: "12. 12." },
    { id: "trpaslik", jmeno: "Zlý trpaslík", popis: "Vousatý trpaslík s kramlí a lucernou. Rozbíjí led pod domy a podkopává zdi.", fn: trpaslik, den: "13. 12." },
    { id: "snehulak", jmeno: "Zlý sněhulák", popis: "Rozzuřený sněhulák s ledovými bodlinami a tlamou v hrudi. Rozšiřuje mráz na celou obec.", fn: snehulak, den: "14. 12." },
    { id: "kapr", jmeno: "Obří kapr", popis: "Vánoční kapr, který vylezl z vany. Pomsta za všechny Štědré večery.", fn: kapr, den: "16. 12." },
    { id: "golem", jmeno: "Ledový golem", popis: "Obr z ledu s modrým jádrem a krystaly. Přichází při apokalypse a zamrazí vše.", fn: golem, den: "17. 12." },
  ];
  window.POSTAVY = { LIST, build: id => { const d = LIST.find(x => x.id === id); if (!d) return null; const g = d.fn(); g.userData.id = id; return g; } };
})();
