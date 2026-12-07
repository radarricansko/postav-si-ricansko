/* Vylepšení obce proti mrazu – 3D modely.
   DOPL.build({town, ids, u, spot, road, snow}) vrací skupinu (souřadnice obce), DOPL.update(now) animuje (plameny, kouř, světýlka, hvězdy).
   u = šířka domku ve světových jednotkách (podle ní se škálují budky a postavy).
   ids: bundy (obchod Free bundy), zatepleni (jiná fasáda domků – řeší hra), ohen (kouř z komínů), svarak (stánek),
        svetla (světýlka na domcích), freza (sněhová rolba na silnici), kamna (táborák na návsi), duch (betlém + hvězdy nad obcí). */
(function () {
  "use strict";
  const T = window.THREE;
  const D = { uT: { value: 0 }, uScale: { value: 700 } };
  const reg = new Set();
  const lam = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const bas = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  const MC = {}; const mat = c => MC[c] || (MC[c] = lam(c));
  const emi = c => MC["e" + c] || (MC["e" + c] = bas(c));
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function box(g, w, h, d, c, x, y, z, ry, m) {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m || mat(c)); o.position.set(x, y + h / 2, z); if (ry) o.rotation.y = ry;
    o.castShadow = true; o.receiveShadow = true; o.userData.tmp = 1; g.add(o); return o;
  }
  function cyl(g, r0, r1, h, c, x, y, z, seg, m) {
    const o = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg || 10), m || mat(c)); o.position.set(x, y + h / 2, z);
    o.castShadow = true; o.userData.tmp = 1; g.add(o); return o;
  }
  function ball(g, r, c, x, y, z, m) { const o = new T.Mesh(new T.SphereGeometry(r, 10, 8), m || mat(c)); o.position.set(x, y, z); o.castShadow = true; o.userData.tmp = 1; g.add(o); return o; }

  /* ---------- textury ---------- */
  let TEX = null;
  function tex() {
    if (TEX) return TEX;
    const mk = (n, fn) => { const c = document.createElement("canvas"); c.width = c.height = n; fn(c.getContext("2d"), n); const t = new T.CanvasTexture(c); return t; };
    TEX = {
      soft: mk(64, (g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.35, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, n, n); }),
      star: mk(64, (g, n) => {
        const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(.25, "rgba(255,240,170,.35)"); r.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = r; g.fillRect(0, 0, n, n);
        g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, q = i % 2 ? n * .06 : n * .46; g.lineTo(n / 2 + Math.cos(a) * q, n / 2 + Math.sin(a) * q); } g.closePath(); g.fill();
      }),
    };
    return TEX;
  }
  function signTex(l1, l2, bg, fg) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 64px Inter,Arial,sans-serif"; g.fillText(l1, 256, 56);
    let f = 44; do { g.font = "800 " + f + "px Inter,Arial,sans-serif"; f -= 2; } while (g.measureText(l2).width > 460 && f > 16);
    g.fillText(l2, 256, 118);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  }

  /* ---------- body se světlem ---------- */
  const bulbMat = () => new T.ShaderMaterial({
    uniforms: { uT: D.uT, uScale: D.uScale, uMap: { value: tex().soft } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: "attribute float aSize;attribute float aPh;attribute vec3 color;uniform float uT;uniform float uScale;varying vec3 vC;void main(){float tw=.55+.45*sin(uT*2.6+aPh*6.283);vC=color*tw;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(64.,aSize*uScale/-mv.z);}",
    fragmentShader: "uniform sampler2D uMap;varying vec3 vC;void main(){float a=texture2D(uMap,gl_PointCoord).a;gl_FragColor=vec4(vC*a,a);}",
  });
  const starMat = () => new T.ShaderMaterial({
    uniforms: { uT: D.uT, uScale: D.uScale, uMap: { value: tex().star } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: "attribute float aSize;attribute float aPh;attribute vec3 color;uniform float uT;uniform float uScale;varying vec3 vC;void main(){float tw=.35+.65*pow(.5+.5*sin(uT*1.7+aPh*6.283),2.);vC=color*tw;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(96.,aSize*uScale/-mv.z);}",
    fragmentShader: "uniform sampler2D uMap;varying vec3 vC;void main(){vec4 t=texture2D(uMap,gl_PointCoord);gl_FragColor=vec4(vC*t.a,t.a);}",
  });
  const smokeMat = rise => new T.ShaderMaterial({
    uniforms: { uT: D.uT, uScale: D.uScale, uMap: { value: tex().soft }, uRise: { value: rise } }, transparent: true, depthWrite: false,
    vertexShader: "attribute float aSize;attribute float aPh;uniform float uT;uniform float uScale;uniform float uRise;varying float vA;void main(){float t=fract(uT*.22+aPh);vec3 p=position;p.y+=t*uRise;p.x+=t*uRise*.35;p.z+=t*uRise*.18+sin(t*5.+aPh*20.)*uRise*.04;vA=smoothstep(0.,.1,t)*(1.-t)*.95;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(80.,aSize*(.6+t*1.6)*uScale/-mv.z);}",
    fragmentShader: "uniform sampler2D uMap;varying float vA;void main(){float a=texture2D(uMap,gl_PointCoord).a*vA;gl_FragColor=vec4(vec3(.82,.84,.88),a);}",
  });
  function points(pos, col, size, ph, mat) {
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    if (col) g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.setAttribute("aSize", new T.Float32BufferAttribute(size, 1)); g.setAttribute("aPh", new T.Float32BufferAttribute(ph, 1));
    const p = new T.Points(g, mat); p.frustumCulled = false; p.userData.tmp = 1; return p;
  }

  /* ---------- modely ---------- */
  function shop(u, name) {            // 🧥 obchod „FREE BUNDY <obec>“
    const g = new T.Group(); const W = 1.25 * u, Dp = .85 * u, H = .72 * u;
    box(g, W, .06 * u, Dp * 1.25, "#9a9488", 0, 0, .1 * u);
    box(g, W, H, Dp, "#f1ead9", 0, .06 * u, 0);
    box(g, W + .22 * u, .1 * u, Dp + .3 * u, "#b3342f", 0, H + .06 * u, 0);
    // markýza s pruhy
    for (let i = 0; i < 8; i++) box(g, W / 8, .05 * u, .38 * u, i % 2 ? "#ffffff" : "#c8312f", -W / 2 + W / 16 + i * W / 8, .5 * u, Dp / 2 + .17 * u);
    // výloha a dveře
    box(g, W * .42, .34 * u, .02 * u, "#9fd0e8", -W * .22, .2 * u, Dp / 2 + .01 * u);
    box(g, W * .2, .5 * u, .02 * u, "#7a5430", W * .28, .06 * u, Dp / 2 + .015 * u);
    // ceduli s textem
    const st = signTex("FREE BUNDY", name.toUpperCase(), "#ffffff", "#c8312f");
    const sg = new T.Mesh(new T.PlaneGeometry(W * .92, W * .92 * 160 / 512), new T.MeshBasicMaterial({ map: st, side: T.DoubleSide }));
    sg.position.set(0, H + .06 * u + .27 * u, Dp / 2 + .09 * u); sg.userData.tmp = 1; g.add(sg);
    box(g, .04 * u, .3 * u, .04 * u, "#7a5430", -W * .43, H + .06 * u, Dp / 2 + .08 * u); box(g, .04 * u, .3 * u, .04 * u, "#7a5430", W * .43, H + .06 * u, Dp / 2 + .08 * u);
    // stojan s bundami před obchodem
    box(g, W * .7, .03 * u, .03 * u, "#6b6e75", 0, .62 * u, Dp / 2 + .62 * u);
    [-1, 1].forEach(s => box(g, .03 * u, .62 * u, .03 * u, "#6b6e75", s * W * .35, 0, Dp / 2 + .62 * u));
    const JC = ["#e0572b", "#2f5fb8", "#f2c230", "#2e8b57", "#c8312f", "#7c3aed", "#ec6aa1"];
    for (let i = 0; i < 7; i++) { const x = -W * .31 + i * W * .1033; const j = box(g, .075 * u, .2 * u, .035 * u, JC[i], x, .42 * u, Dp / 2 + .62 * u); box(g, .1 * u, .05 * u, .04 * u, JC[i], x, .55 * u, Dp / 2 + .62 * u); void j; }
    return g;
  }
  function stall(u) {                  // 🍷 stánek se svařákem
    const g = new T.Group(); const W = .8 * u;
    box(g, W, .05 * u, W * .75, "#7a5430", 0, 0, 0);
    box(g, W, .48 * u, .06 * u, "#8a5e36", 0, .05 * u, -W * .34);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => box(g, .05 * u, .78 * u, .05 * u, "#6b4a2e", a * W * .46, .05 * u, b * W * .34));
    box(g, W, .22 * u, W * .2, "#a06a3a", 0, .05 * u, W * .26);     // pult
    for (let i = 0; i < 6; i++) box(g, W / 6, .04 * u, W * .9, i % 2 ? "#ffffff" : "#c8312f", -W / 2 + W / 12 + i * W / 6, .83 * u, 0, 0).rotation.z = 0;
    box(g, W * 1.02, .05 * u, W * .06, "#b3342f", 0, .8 * u, W * .45);
    cyl(g, .12 * u, .12 * u, .17 * u, "#6a2a3a", 0, .27 * u, W * .26 - .02 * u, 12);              // kotlík
    [-.25, -.09, .09, .25].forEach(x => cyl(g, .035 * u, .03 * u, .06 * u, "#f1ead9", x * W, .27 * u, W * .36, 8));
    const st = signTex("SVAŘÁK", "zdarma pro všechny", "#2b1b12", "#ffd37a");
    const sg = new T.Mesh(new T.PlaneGeometry(W * .8, W * .8 * 160 / 512), new T.MeshBasicMaterial({ map: st, side: T.DoubleSide })); sg.position.set(0, .93 * u + .08 * u, W * .45); g.add(sg); sg.userData.tmp = 1;
    // pára
    const p = [], ph = [], sz = []; for (let i = 0; i < 6; i++) { p.push((rnd(i) - .5) * .06 * u, .5 * u, W * .26 + (rnd(i + 9) - .5) * .06 * u); ph.push(i / 6); sz.push(.14 * u); }
    g.add(points(p, null, sz, ph, smokeMat(.55 * u)));
    return g;
  }
  function campfire(u) {               // 🪵 táborák na návsi
    const g = new T.Group(); const fl = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; box(g, .12 * u, .08 * u, .1 * u, "#8c8a86", Math.cos(a) * .3 * u, 0, Math.sin(a) * .3 * u, -a); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI; const l = box(g, .5 * u, .06 * u, .06 * u, "#5a3a22", 0, .06 * u + (i % 2) * .05 * u, 0, a); l.rotation.z = (i % 2 ? .12 : -.1); }
    const cols = ["#ff7a1a", "#ffb02e", "#ffe27a"]; const hs = [.62, .5, .34];
    cols.forEach((c, k) => { for (let j = 0; j < (k ? 2 : 3); j++) { const a = j / 3 * 6.28 + k; const f = new T.Mesh(new T.ConeGeometry(.12 * u * (1 - k * .25), hs[k] * u, 7), emi(c)); f.position.set(Math.cos(a) * .08 * u * (1 - k * .4), .1 * u + hs[k] * u / 2, Math.sin(a) * .08 * u * (1 - k * .4)); f.userData.tmp = 1; f.userData.ph = j + k * 3; f.userData.h = hs[k] * u; g.add(f); fl.push(f); } });
    const gl = new T.Sprite(new T.SpriteMaterial({ map: tex().soft, color: "#ff8a2a", blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .4 })); gl.scale.set(1.1 * u, 1.1 * u, 1); gl.position.y = .45 * u; g.add(gl);
    // jiskry
    const p = [], c = [], sz = [], ph = []; for (let i = 0; i < 14; i++) { p.push((rnd(i) - .5) * .25 * u, .3 * u, (rnd(i + 3) - .5) * .25 * u); c.push(1, .7, .25); sz.push(.07 * u); ph.push(i / 14); }
    const sm = smokeMat(1.2 * u); sm.blending = T.AdditiveBlending; sm.fragmentShader = "uniform sampler2D uMap;varying float vA;void main(){float a=texture2D(uMap,gl_PointCoord).a*vA*2.;gl_FragColor=vec4(vec3(1.,.62,.2)*a,a);}"; g.add(points(p, null, sz, ph, sm));
    g.userData.upd = now => { fl.forEach(f => { const q = 1 + .22 * Math.sin(now * .014 + f.userData.ph * 2.3) + .1 * Math.sin(now * .031 + f.userData.ph); f.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); f.position.y = .1 * u + f.userData.h * q / 2; }); gl.material.opacity = .36 + .08 * Math.sin(now * .02); };
    return g;
  }
  function plow(u) {                   // 🚜 sněhová rolba
    const g = new T.Group(); const L = 1.15 * u;
    [-1, 1].forEach(s => { box(g, L, .13 * u, .13 * u, "#2b2d33", 0, 0, s * .2 * u); cyl(g, .08 * u, .08 * u, .12 * u, "#44464d", L / 2, .0, s * .2 * u, 10).rotation.x = Math.PI / 2; });
    box(g, L * .8, .22 * u, .4 * u, "#f2b21a", 0, .1 * u, 0);
    box(g, L * .36, .26 * u, .34 * u, "#f6c342", -L * .12, .3 * u, 0);
    box(g, L * .3, .15 * u, .36 * u, "#9fd0e8", -L * .12, .38 * u, 0);
    box(g, .04 * u, .06 * u, .06 * u, "#222", L * .42, .33 * u, 0);
    // radlice
    const bl = box(g, .08 * u, .24 * u, .72 * u, "#d8571e", L * .56, .08 * u, 0); bl.rotation.y = .38;
    box(g, .04 * u, .06 * u, .72 * u, "#9aa0a6", L * .6, .3 * u, 0).rotation.y = .38;
    const bc = new T.Mesh(new T.SphereGeometry(.05 * u, 8, 6), bas("#ff9a1a")); bc.position.set(-L * .18, .64 * u, 0); bc.userData.tmp = 1; g.add(bc);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: tex().soft, color: "#ffa21a", blending: T.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(.5 * u, .5 * u, 1); gl.position.copy(bc.position); g.add(gl);
    g.userData.upd = now => { const o = (Math.sin(now * .008) > 0) ? 1 : .15; gl.material.opacity = o; bc.visible = o > .5; };
    return g;
  }
  function nativity(u) {               // 🎅 betlém
    const g = new T.Group(); const W = 1.05 * u;
    box(g, W * 1.25, .04 * u, W, "#cdb97a", 0, 0, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(g, .06 * u, .62 * u, .06 * u, "#6b4a2e", a * W * .5, .04 * u, b * W * .4));
    box(g, W, .6 * u, .04 * u, "#8a6a3e", 0, .04 * u, -W * .42);
    // střecha ze slámy
    [-1, 1].forEach(s => { const r = box(g, W * 1.2, .05 * u, W * .62, "#d8b85a", 0, .72 * u, s * W * .25); r.rotation.x = s * .45; r.position.y += .0; });
    // jesle + Ježíšek
    box(g, .24 * u, .1 * u, .13 * u, "#7a5430", 0, .04 * u, .08 * u); ball(g, .045 * u, "#f3d2b3", 0, .17 * u, .08 * u); box(g, .17 * u, .035 * u, .1 * u, "#f1ead9", 0, .13 * u, .08 * u);
    // Marie a Josef
    cyl(g, .01 * u, .09 * u, .27 * u, "#2f5fb8", -.28 * u, .04 * u, .12 * u, 10); ball(g, .052 * u, "#f3d2b3", -.28 * u, .34 * u, .12 * u);
    cyl(g, .01 * u, .09 * u, .3 * u, "#8a5e36", .3 * u, .04 * u, .1 * u, 10); ball(g, .052 * u, "#f3d2b3", .3 * u, .37 * u, .1 * u);
    // ovečka a oslík
    box(g, .17 * u, .1 * u, .1 * u, "#f4f4f0", -.18 * u, .04 * u, .38 * u); ball(g, .045 * u, "#2b2b2b", -.28 * u, .13 * u, .38 * u);
    box(g, .2 * u, .13 * u, .09 * u, "#8f8a82", .2 * u, .04 * u, .4 * u); box(g, .06 * u, .09 * u, .07 * u, "#8f8a82", .32 * u, .12 * u, .4 * u);
    // hvězda nad betlémem
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex().star, color: "#ffe9a0", blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 })); sp.scale.set(.5 * u, .5 * u, 1); sp.position.set(0, 1.35 * u, 0); g.add(sp);
    g.userData.upd = now => { const s = .5 + .05 * Math.sin(now * .004); sp.scale.set(s * u, s * u, 1); sp.position.y = 1.35 * u + Math.sin(now * .002) * .04 * u; };
    return g;
  }

  /* ---------- stavba pro celou obec ---------- */
  function build(o) {
    const root = new T.Group(); root.userData.tmp = 1;
    const ids = o.ids || [], u = (o.u || 9) * .68, t = o.town, lm = t.lm, name = t.name;
    const has = id => ids.indexOf(id) >= 0;
    const upds = [];
    const put = (obj, p, faceLm, y) => { obj.position.set(p.x, y || 0, p.z); if (faceLm) obj.rotation.y = Math.atan2(lm.x - p.x, lm.z - p.z); root.add(obj); if (obj.userData.upd) upds.push(obj.userData.upd); return obj; };
    const sp = o.spots || {};
    const pad = (p, r) => {            // dlážděná plošinka + cestička k návsi
      const pg = new T.Group(); const pl = new T.Mesh(new T.CylinderGeometry(r, r * 1.04, .12, 16), mat("#b9b5aa")); pl.position.set(p.x, .06, p.z); pl.receiveShadow = true; pl.userData.tmp = 1; pg.add(pl);
      const dx = lm.x - p.x, dz = lm.z - p.z, L = Math.hypot(dx, dz), len = Math.max(0, L - lm.r - 2 - r * .6);
      if (len > 1) { const st = new T.Mesh(new T.BoxGeometry(2.4, .1, len), mat("#aaa699")); st.position.set(p.x + dx / L * (r * .6 + len / 2), .05, p.z + dz / L * (r * .6 + len / 2)); st.rotation.y = Math.atan2(dx, dz); st.receiveShadow = true; st.userData.tmp = 1; pg.add(st); }
      root.add(pg);
    };
    if (has("kamna")) { const a = (lm.ry || 0) + 3.6, r = lm.r + 3.2; put(campfire(u * 1.75), { x: lm.x + Math.cos(a) * r, z: lm.z + Math.sin(a) * r }, false, .05); }
    if (has("bundy") && sp.bundy) { pad(sp.bundy, 1.05 * u); put(shop(u, name), sp.bundy, true, .1); }
    if (has("svarak") && sp.svarak) { pad(sp.svarak, .75 * u); put(stall(u), sp.svarak, true, .1); }
    if (has("duch")) {
      if (sp.duch) { pad(sp.duch, .95 * u); put(nativity(u), sp.duch, true, .1); }
      // hvězdičky nad obcí
      const R = Math.max(30, (t.R || 60) * .9), n = Math.min(70, 18 + Math.round(R / 5)), pos = [], col = [], sz = [], ph = [];
      for (let i = 0; i < n; i++) { const a = rnd(i * 3) * 6.283, r = Math.sqrt(rnd(i * 3 + 1)) * R; pos.push(lm.x + Math.cos(a) * r, 2.2 * u + rnd(i * 3 + 2) * 2.4 * u, lm.z + Math.sin(a) * r); const k = rnd(i + 40); col.push(1, .9 + k * .1, .6 + k * .4); sz.push((.22 + rnd(i + 70) * .24) * u); ph.push(rnd(i + 90)); }
      root.add(points(pos, col, sz, ph, starMat()));
    }
    if (has("freza") && o.road) { const r = o.road(); if (r) { const g = put(plow(u), r, false, .12); g.rotation.y = r.ang; } }
    // světýlka a kouř na domcích
    if (o.houses && o.houses.length && (has("svetla") || has("ohen"))) {
      const hw = o.hw || u * .8, hd = o.hd || u * .8, hh = o.hh || u * .6;
      const LP = [], LC = [], LS = [], LH = [], SP = [], SS = [], SH = [];
      const pal = [[1, .25, .2], [1, .85, .3], [.4, .8, 1], [.5, 1, .5], [1, .55, .9]];
      o.houses.forEach((h, i) => {
        const ca = Math.cos(h.ry), sa = Math.sin(h.ry);
        if (has("svetla")) {
          const nb = 16, ey = hh * .58;
          for (let k = 0; k < nb; k++) {
            const q = k / nb * 4; const side = Math.floor(q), f = q - side; let lx, lz;
            if (side === 0) { lx = -hw / 2 + f * hw; lz = hd / 2; } else if (side === 1) { lx = hw / 2; lz = hd / 2 - f * hd; } else if (side === 2) { lx = hw / 2 - f * hw; lz = -hd / 2; } else { lx = -hw / 2; lz = -hd / 2 + f * hd; }
            LP.push(h.x + lx * ca - lz * sa, ey + Math.sin(k * 1.7) * .02 * u, h.z + lx * sa + lz * ca);
            const c = pal[(k + i) % pal.length]; LC.push(c[0], c[1], c[2]); LS.push(.32 * u); LH.push(rnd(i * 31 + k));
          }
        }
        if (has("ohen")) {
          const cx = hw * .22, cz = -hd * .2;
          for (let k = 0; k < 3; k++) { SP.push(h.x + cx * ca - cz * sa, hh * 1.02, h.z + cx * sa + cz * ca); SS.push(.42 * u); SH.push((k / 3 + rnd(i * 7)) % 1); }
        }
      });
      if (LP.length) root.add(points(LP, LC, LS, LH, bulbMat()));
      if (SP.length) root.add(points(SP, null, SS, SH, smokeMat(2.2 * u)));
    }
    root.userData.upd = now => upds.forEach(f => f(now));
    reg.add(root);
    return root;
  }
  function update(now) {
    D.uT.value = now * .001;
    reg.forEach(r => { if (!r.parent) { reg.delete(r); return; } r.userData.upd && r.userData.upd(now); });
  }
  function setView(cam, renderer) { D.cam = cam; D.ren = renderer; }
  function tickScale() { if (D.cam && D.ren) D.uScale.value = D.ren.domElement.height / (2 * Math.tan(D.cam.fov * Math.PI / 360)); }
  window.DOPL = { build, update: now => { tickScale(); update(now); }, setView };
})();
