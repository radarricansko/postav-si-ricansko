/* Postavy, které přicházejí na vánoční Říčansko (jako Bigfoot). Vlastní low-poly modely z jednoduchých těles.
   POSTAVY.LIST = seznam (id, jméno, popis, nápad na den); POSTAVY.build(id) vrací skupinu vysokou asi 3 jednotky (nohy na y=0);
   skupina má userData.upd(now) pro oživení (dýchání, houpání rukou, svit očí). */
(function () {
  "use strict";
  const T = window.THREE;
  const MC = {};
  const lam = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); return MC[k] || (MC[k] = new T.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}))); };
  const glow = c => MC["g" + c] || (MC["g" + c] = new T.MeshBasicMaterial({ color: c }));
  const put = (g, geo, m, x, y, z, rx, ry, rz) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const box = (g, w, h, d, c, x, y, z, rx, ry, rz) => put(g, new T.BoxGeometry(w, h, d), lam(c), x, y, z, rx, ry, rz);
  const sph = (g, r, c, x, y, z, sx, sy, sz) => { const o = put(g, new T.SphereGeometry(r, 12, 9), lam(c), x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; };
  const cone = (g, r, h, c, x, y, z, rx, ry, rz, seg) => put(g, new T.ConeGeometry(r, h, seg || 8), lam(c), x, y, z, rx, ry, rz);
  const cyl = (g, r0, r1, h, c, x, y, z, rx, ry, rz) => put(g, new T.CylinderGeometry(r0, r1, h, 9), lam(c), x, y, z, rx, ry, rz);
  const eye = (g, x, y, z, r, c) => put(g, new T.SphereGeometry(r, 8, 6), glow(c || "#ffe45a"), x, y, z);
  const pivot = (g, x, y, z) => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); return p; };
  const arm = (g, side, y, len, w, c, hand) => { const p = pivot(g, side * 0.0, y, 0); return p; };

  /* ---------- Bigfoot ---------- */
  function bigfoot() {
    const g = new T.Group(), F = "#6b4a32", F2 = "#8a6445", S = "#e9f2f8";
    const legL = pivot(g, -.28, 1.15, 0), legR = pivot(g, .28, 1.15, 0);
    [legL, legR].forEach((l, i) => { box(l, .42, 1.15, .45, F, 0, -.55, 0); box(l, .5, .18, .7, "#3b2a1c", 0, -1.1, .12); });
    sph(g, .8, F, 0, 1.75, 0, 1, 1.15, .85); sph(g, .55, F2, 0, 1.6, .38, 1, 1.1, .5);                // trup a světlejší bříško
    sph(g, .62, S, 0, 2.55, -.05, 1.5, .3, 1.1);                                                         // sníh na ramenou
    const head = pivot(g, 0, 2.5, .12); sph(head, .56, F, 0, .3, 0, 1.05, 1.0, 1); sph(head, .38, "#b99273", 0, .22, .42, 1, .9, .55);
    box(head, .66, .1, .12, "#2b1d12", 0, .42, .48); eye(head, -.16, .34, .54, .06); eye(head, .16, .34, .54, .06); box(head, .26, .07, .05, "#3b1810", 0, .08, .6);
    const aL = pivot(g, -.95, 2.4, 0), aR = pivot(g, .95, 2.4, 0);
    [aL, aR].forEach((a, i) => { sph(a, .34, F, 0, 0, 0); box(a, .3, 1.5, .32, F, 0, -.8, 0); sph(a, .3, F2, 0, -1.6, 0); });
    g.userData.upd = now => { const t = now * .003; aL.rotation.x = Math.sin(t) * .5; aR.rotation.x = -Math.sin(t) * .5; aL.rotation.z = .12; aR.rotation.z = -.12; legL.rotation.x = -Math.sin(t) * .35; legR.rotation.x = Math.sin(t) * .35; head.rotation.y = Math.sin(t * .6) * .25; g.position.y = Math.abs(Math.sin(t)) * .06; };
    return g;
  }
  /* ---------- Světlokrad: zloděj světýlek (originál místo cizí postavy) ---------- */
  function svetlokrad() {
    const g = new T.Group(), SK = "#6a5a7e", CL = "#241a33";
    const lL = pivot(g, -.18, .95, 0), lR = pivot(g, .18, .95, 0);
    [lL, lR].forEach(l => { box(l, .2, .95, .22, CL, 0, -.47, 0); box(l, .26, .12, .5, "#111", 0, -.94, .12); });
    const body = pivot(g, 0, 1.0, 0); body.rotation.x = .28;                                              // shrbený
    put(body, new T.CylinderGeometry(.34, .5, 1.2, 9), lam(CL), 0, .6, 0);
    box(body, .8, .12, .5, "#d94a4a", 0, 1.08, .0); box(body, .18, .8, .52, "#d94a4a", .25, .65, 0.01);   // pruhovaný šál
    box(body, .74, .1, .52, "#ffffff", 0, .96, 0);
    const head = pivot(body, 0, 1.4, .1); head.rotation.x = -.2; sph(head, .36, SK, 0, 0, 0, 1, 1.05, 1);
    cone(head, .5, .85, CL, 0, .55, -.05, -.25, 0, 0, 9);                                                // špičatá kapuce
    box(head, .5, .06, .1, "#14101d", 0, .1, .3, 0, 0, .12); eye(head, -.13, .08, .31, .06, "#fff35a"); eye(head, .13, .08, .31, .06, "#fff35a");
    cone(head, .07, .32, SK, 0, -.05, .42, Math.PI / 2, 0, 0, 6); put(head, new T.BoxGeometry(.3, .04, .04), lam("#150f1d"), 0, -.18, .34);
    const aL = pivot(body, -.45, 1.05, 0), aR = pivot(body, .45, 1.05, 0);
    [aL, aR].forEach(a => { box(a, .14, .9, .14, CL, 0, -.45, 0); sph(a, .12, SK, 0, -.95, 0); cone(a, .05, .3, SK, 0, -1.1, .05, 0, 0, 0, 5); });
    const sack = pivot(body, 0, .9, -.55); sph(sack, .6, "#8b6a3d", 0, 0, 0, 1, 1.15, .9); cone(sack, .18, .3, "#8b6a3d", 0, .72, 0, 0, 0, 0, 7);
    const cols = ["#ff5a4d", "#ffe07a", "#7dd3ff", "#9dff9a", "#ff8ad6"]; const bulbs = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const b = put(sack, new T.SphereGeometry(.07, 6, 5), glow(cols[i % 5]), Math.cos(a) * .5, Math.sin(a * 1.3) * .4 + .2, -.4 + Math.sin(a) * .28); bulbs.push(b); }
    g.userData.upd = now => { const t = now * .004; body.rotation.x = .28 + Math.sin(t) * .04; aL.rotation.x = -.6 + Math.sin(t * 1.6) * .35; aR.rotation.x = -.9 - Math.sin(t * 1.6) * .35; head.rotation.y = Math.sin(t * .8) * .35; bulbs.forEach((b, i) => { b.visible = Math.sin(t * 2 + i * 1.7) > -.55; }); };
    return g;
  }
  /* ---------- Zlý trpaslík ---------- */
  function trpaslik() {
    const g = new T.Group(), SK = "#d49a7a";
    const lL = pivot(g, -.2, .6, 0), lR = pivot(g, .2, .6, 0);
    [lL, lR].forEach(l => { box(l, .28, .5, .3, "#3a3e5a", 0, -.25, 0); box(l, .34, .2, .6, "#2a1a10", 0, -.56, .1); });
    sph(g, .55, "#8a2828", 0, 1.1, 0, 1, 1.05, .9); box(g, .9, .14, .7, "#2b1b10", 0, .95, 0); box(g, .2, .2, .06, "#e2c04a", 0, .95, .34);   // kabátek, opasek, spona
    const head = pivot(g, 0, 1.7, 0); sph(head, .38, SK, 0, 0, 0); sph(head, .08, "#c9805f", 0, -.02, .38);
    sph(head, .45, "#151515", 0, -.35, .12, 1, 1.15, .65); box(head, .5, .1, .1, "#151515", 0, .15, .33, 0, 0, 0);   // vous a vous
    cone(head, .5, 1.3, "#c8312f", 0, .85, -.05, -.15, 0, 0, 10); sph(head, .13, "#fff", 0, 1.55, -.18);          // špičatá čepice s bambulí
    box(head, .8, .12, .7, "#fff", 0, .3, 0);
    eye(head, -.14, .12, .33, .06, "#ff3b2e"); eye(head, .14, .12, .33, .06, "#ff3b2e"); box(head, .16, .04, .04, "#151515", -.14, .22, .35, 0, 0, -.5); box(head, .16, .04, .04, "#151515", .14, .22, .35, 0, 0, .5);
    const aL = pivot(g, -.62, 1.4, 0), aR = pivot(g, .62, 1.4, 0);
    [aL, aR].forEach(a => { box(a, .2, .75, .22, "#8a2828", 0, -.38, 0); sph(a, .14, SK, 0, -.78, 0); });
    const pick = pivot(aR, 0, -.78, .0); cyl(pick, .045, .045, 1.5, "#6b4a2e", 0, .1, 0); box(pick, 1, .12, .12, "#8aa3b8", 0, .85, 0); cone(pick, .1, .35, "#bcd8ea", .6, .85, 0, 0, 0, -Math.PI / 2, 6); cone(pick, .1, .35, "#bcd8ea", -.6, .85, 0, 0, 0, Math.PI / 2, 6);
    g.userData.upd = now => { const t = now * .005; aR.rotation.x = -1.1 + Math.sin(t) * .7; aL.rotation.x = Math.sin(t + 1.5) * .4; head.rotation.z = Math.sin(t * .5) * .08; g.position.y = Math.abs(Math.sin(t * .5)) * .05; };
    return g;
  }
  /* ---------- Čert ---------- */
  function cert() {
    const g = new T.Group(), RD = "#a3201f", BK = "#1b1214";
    const lL = pivot(g, -.22, 1.0, 0), lR = pivot(g, .22, 1.0, 0);
    [lL, lR].forEach(l => { box(l, .24, .8, .26, BK, 0, -.4, 0); cone(l, .17, .3, "#0e0809", 0, -.92, .1, Math.PI / 2, 0, 0, 5); });
    cyl(g, .3, .42, 1.1, RD, 0, 1.55, 0); sph(g, .26, "#c33", 0, 1.9, .1, 1.5, .8, .7);
    const head = pivot(g, 0, 2.3, 0); sph(head, .34, RD, 0, 0, 0, 1, 1.1, 1);
    [-1, 1].forEach(s => { cone(head, .09, .55, "#f1e8d4", s * .24, .42, 0, 0, 0, -s * .35, 6); cone(head, .12, .32, RD, s * .4, .12, 0, 0, 0, -s * 1.3, 6); });
    eye(head, -.13, .08, .3, .06, "#ffe45a"); eye(head, .13, .08, .3, .06, "#ffe45a"); box(head, .3, .05, .05, "#220", 0, -.12, .32); put(head, new T.ConeGeometry(.04, .2, 5), lam("#f5f5f0"), -.1, -.17, .3); put(head, new T.ConeGeometry(.04, .2, 5), lam("#f5f5f0"), .1, -.17, .3);
    sph(head, .1, RD, 0, -.38, .22); cone(head, .06, .5, RD, 0, -.55, .12, .5, 0, 0, 4);                // špičatý knír-bradka
    const aL = pivot(g, -.5, 2.05, 0), aR = pivot(g, .5, 2.05, 0);
    [aL, aR].forEach(a => { box(a, .16, .85, .16, RD, 0, -.43, 0); sph(a, .12, BK, 0, -.9, 0); });
    const chain = pivot(aL, 0, -.9, .0); for (let i = 0; i < 6; i++) put(chain, new T.TorusGeometry(.07, .02, 5, 8), lam("#9aa0a6"), 0, -i * .11, i % 2 ? .0 : .03, i % 2 ? Math.PI / 2 : 0, 0, 0);
    const fork = pivot(aR, 0, -.9, 0); cyl(fork, .035, .035, 1.7, "#4a3320", 0, .2, 0); [-.14, 0, .14].forEach(x => cone(fork, .04, .35, "#aab3bd", x, 1.2, 0, 0, 0, 0, 5)); box(fork, .34, .05, .05, "#aab3bd", 0, 1.03, 0);
    const tail = pivot(g, 0, 1.2, -.4); tail.rotation.x = -.6; cyl(tail, .04, .02, 1.0, RD, 0, -.1, -.1, .5, 0, 0); cone(tail, .1, .22, BK, 0, .38, -.4, -.5, 0, 0, 3);
    const sack = pivot(g, 0, 1.7, -.5); sph(sack, .5, "#7a5a3a", 0, 0, 0, 1, 1.1, .8);
    g.userData.upd = now => { const t = now * .004; aR.rotation.x = -.5 + Math.sin(t) * .25; aL.rotation.x = -.2 + Math.sin(t + 1) * .3; chain.rotation.x = Math.sin(t * 1.4) * .5; tail.rotation.z = Math.sin(t * 1.8) * .5; head.rotation.y = Math.sin(t * .7) * .3; };
    return g;
  }
  /* ---------- Zlý sněhulák ---------- */
  function snehulak() {
    const g = new T.Group();
    const B = pivot(g, 0, 0, 0); sph(B, .85, "#f4f8fb", 0, .85, 0); const M = pivot(g, 0, 1.75, 0); sph(M, .62, "#f4f8fb", 0, 0, 0); const H = pivot(g, 0, 2.55, 0); sph(H, .45, "#f4f8fb", 0, 0, 0);
    eye(H, -.17, .1, .38, .07, "#ff3b2e"); eye(H, .17, .1, .38, .07, "#ff3b2e"); box(H, .2, .04, .05, "#111", -.17, .22, .42, 0, 0, -.5); box(H, .2, .04, .05, "#111", .17, .22, .42, 0, 0, .5);
    cone(H, .07, .6, "#ff8a1a", 0, -.02, .6, Math.PI / 2, 0, 0, 6);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.3; put(H, new T.SphereGeometry(.035, 5, 4), lam("#111"), Math.sin(a) * .3, -.2 - Math.cos(a) * .12 + .12, .38); }
    box(H, .88, .06, .88, "#111", 0, .4, 0); cyl(H, .3, .3, .55, "#111", 0, .45, 0); box(H, .62, .08, .62, "#a3201f", 0, .52, 0);
    for (let i = 0; i < 3; i++) put(M, new T.SphereGeometry(.07, 6, 5), lam("#111"), 0, .22 - i * .24, .6);
    const aL = pivot(M, -.55, .2, 0), aR = pivot(M, .55, .2, 0);
    [aL, aR].forEach((a, i) => { const s = i ? 1 : -1; cyl(a, .04, .03, 1.3, "#5a3d22", s * .65, .0, 0, 0, 0, -s * 1.1); [-.25, .1].forEach(k => cone(a, .035, .25, "#9bd3f2", s * (.95 + k * .3), .3 + k * .35, 0, 0, 0, -s * .6, 4)); });    // ledové bodliny
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; cone(B, .1, .55, "#9bd3f2", Math.cos(a) * .7, 1.15, Math.sin(a) * .7, Math.sin(a) * .9, 0, -Math.cos(a) * .9, 5); }
    g.userData.upd = now => { const t = now * .004; aL.rotation.z = Math.sin(t) * .3 + .1; aR.rotation.z = -Math.sin(t + 1) * .3 - .1; M.rotation.y = Math.sin(t * .7) * .3; H.rotation.z = Math.sin(t * 1.3) * .08; g.position.y = Math.abs(Math.sin(t * .8)) * .15; };
    return g;
  }
  /* ---------- Obří kapr (vánoční tradice naruby) ---------- */
  function kapr() {
    const g = new T.Group(), OR = "#c9852e", BL = "#5a6a58", BE = "#e9d9a8";
    const lL = pivot(g, -.28, .75, 0), lR = pivot(g, .28, .75, 0);
    [lL, lR].forEach(l => { box(l, .16, .7, .16, "#b36a2a", 0, -.35, 0); box(l, .34, .1, .55, "#b36a2a", 0, -.72, .15); });
    const bd = pivot(g, 0, 1.45, 0); bd.rotation.x = -.2; sph(bd, 1.0, OR, 0, 0, 0, .62, 1.0, 1.4); sph(bd, .8, BE, 0, -.18, .12, .55, .8, 1.1);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) put(bd, new T.TorusGeometry(.16, .035, 4, 8), lam("#9a5c1a"), (c - 1) * .26 + (r % 2) * .13, .55 - r * .34, -.52 + r * .02, 0, Math.PI / 2, 0).scale.set(1, 1, .5);
    box(bd, .06, 1.0, .5, BL, 0, 1.08, -.1);                                                          // hřbetní ploutev
    const head = pivot(bd, 0, .15, .85); sph(head, .55, "#b0763a", 0, 0, .25, .65, .85, 1.0);
    [-1, 1].forEach(s => { sph(head, .17, "#fff", s * .31, .2, .55); eye(head, s * .33, .2, .7, .09, "#c00"); box(head, .3, .05, .06, "#220", s * .33, .36, .68, 0, 0, s * .45); });
    const mouth = pivot(head, 0, -.18, .75); box(mouth, .5, .12, .3, "#6b1c1c", 0, -.05, 0); [-.18, -.06, .06, .18].forEach(x => cone(mouth, .035, .13, "#fff", x, .1, .08, Math.PI, 0, 0, 4)); put(mouth, new T.CylinderGeometry(.015, .015, .5, 4), lam("#e9d9a8"), -.28, -.2, .1, 1, 0, .3);
    const tail = pivot(bd, 0, -.05, -1.35); tail.rotation.y = 0; put(tail, new T.ConeGeometry(.55, .9, 4), lam("#b0763a"), 0, 0, -.35, -Math.PI / 2, 0, 0).scale.set(.35, 1, 1.4);
    const fL = pivot(bd, -.62, .1, .2), fR = pivot(bd, .62, .1, .2); [fL, fR].forEach((f, i) => { box(f, .08, .5, .6, "#b36a2a", 0, -.2, 0); });
    g.userData.upd = now => { const t = now * .006; mouth.rotation.x = Math.max(0, Math.sin(t)) * .5; tail.rotation.y = Math.sin(t) * .45; bd.rotation.z = Math.sin(t * .5) * .1; fL.rotation.z = .5 + Math.sin(t * 1.4) * .3; fR.rotation.z = -.5 - Math.sin(t * 1.4) * .3; g.position.y = Math.abs(Math.sin(t * .5)) * .1; };
    return g;
  }
  /* ---------- Ledový golem ---------- */
  function golem() {
    const g = new T.Group(), IC = (c, o) => lam(c, Object.assign({ transparent: true, opacity: .88 }, o || {}));
    const ice = (gr, w, h, d, c, x, y, z, rx, ry, rz) => put(gr, new T.BoxGeometry(w, h, d), IC(c || "#9fd6f2"), x, y, z, rx, ry, rz);
    const lL = pivot(g, -.32, 1.0, 0), lR = pivot(g, .32, 1.0, 0);
    [lL, lR].forEach(l => { ice(l, .5, 1.0, .5, "#8ccbea", 0, -.5, 0); ice(l, .62, .2, .7, "#7ab8da", 0, -1.0, .06); });
    ice(g, 1.5, 1.2, .9, "#a9dcf5", 0, 1.65, 0); ice(g, 1.1, .8, .7, "#bfe6f8", 0, 2.55, 0, 0, .3, 0);
    [-.5, 0, .5].forEach((x, i) => put(g, new T.ConeGeometry(.16, .7 + i % 2 * .3, 4), IC("#d6f2ff"), x, 3.1 + (i % 2) * .1, -.1, 0, i, 0));
    const head = pivot(g, 0, 3.1, .1); ice(head, .7, .6, .6, "#c9ecfb", 0, .1, 0); eye(head, -.18, .15, .31, .08, "#4aa8ff"); eye(head, .18, .15, .31, .08, "#4aa8ff"); box(head, .38, .06, .05, "#2d6fb0", 0, -.08, .31);
    cone(head, .12, .5, "#e6f8ff", 0, .6, 0, 0, 0, 0, 4);
    const aL = pivot(g, -.95, 2.4, 0), aR = pivot(g, .95, 2.4, 0);
    [aL, aR].forEach((a, i) => { ice(a, .42, 1.3, .42, "#98d0ee", 0, -.7, 0); ice(a, .66, .6, .66, "#b4e2f7", 0, -1.55, 0); [-1, 0, 1].forEach(k => cone(a, .06, .3, "#e6f8ff", k * .2, -1.95, .2, Math.PI, 0, 0, 4)); });
    const core = put(g, new T.SphereGeometry(.2, 8, 6), glow("#7fd3ff"), 0, 1.8, .46);
    g.userData.upd = now => { const t = now * .003; aL.rotation.x = Math.sin(t) * .4; aR.rotation.x = -Math.sin(t) * .4; lL.rotation.x = -Math.sin(t) * .2; lR.rotation.x = Math.sin(t) * .2; core.scale.setScalar(1 + .25 * Math.sin(now * .008)); head.rotation.y = Math.sin(t * .5) * .3; };
    return g;
  }

  const LIST = [
    { id: "bigfoot", jmeno: "Bigfoot", popis: "Obří chlupatý tvor ze sněžných lesů. Napadne obec, kterou lidé vyberou hlasováním.", fn: bigfoot, den: "11. 12. a 15. 12." },
    { id: "svetlokrad", jmeno: "Světlokrad", popis: "Hrbatý zloděj vánočních světýlek s plným pytlem. Bere světýlka a obec zhasne.", fn: svetlokrad, den: "12. 12." },
    { id: "trpaslik", jmeno: "Zlý trpaslík", popis: "Vousatý trpaslík s kramlí. Rozbíjí led pod domy a podkopává zdi.", fn: trpaslik, den: "13. 12." },
    { id: "cert", jmeno: "Čert", popis: "Řetězy, vidle a pytel. Odnáší lidi z obcí, které se nepřipravily.", fn: cert, den: "14. 12." },
    { id: "snehulak", jmeno: "Zlý sněhulák", popis: "Rozzuřený sněhulák s ledovými bodlinami. Rozšiřuje mráz na celou obec.", fn: snehulak, den: "16. 12." },
    { id: "kapr", jmeno: "Obří kapr", popis: "Vánoční kapr, který vylezl z vany. Pomsta za všechny Štědré večery.", fn: kapr, den: "16. 12." },
    { id: "golem", jmeno: "Ledový golem", popis: "Obr z ledu s modrým jádrem. Přichází při apokalypse a zamrazí vše.", fn: golem, den: "17. 12." },
  ];
  window.POSTAVY = { LIST, build: id => { const d = LIST.find(x => x.id === id); if (!d) return null; const g = d.fn(); g.userData.id = id; return g; } };
})();
