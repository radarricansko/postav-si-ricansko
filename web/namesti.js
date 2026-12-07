/* Velký vánoční strom uprostřed Říčanska (dříve Náměstí sjednocení).
   Stejné rozhraní jako dřív: NAMESTI.build({scene,x,z,scale,towns:[jména],signTex}) ; NAMESTI.setPlaque(jméno, textura, šedě) ; NAMESTI.update(now)
   Na stromě visí ozdoba s erbem každé obce (setPlaque), světýlka blikají, na špičce svítí hvězda. */
(function () {
  "use strict";
  const T = window.THREE;
  const H = 26, HZ = 26;                       // poloosy plochy kolem stromu (hra podle nich uvolní silnice a les)
  const N = { group: null, plaques: {}, figure: null, H, HZ };
  const lam = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const bas = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c, fog: true }, o || {}));
  const M = {
    trunk: lam("#6b4a2e"), needles: ["#1f6b3a", "#25783f", "#1a5e34", "#2b8447", "#1f6b3a", "#25783f"].map(c => lam(c)),
    snow: lam("#f4f9fc"), snowD: lam("#dbe8f1"), stone: lam("#bdb8ac"), wood: lam("#7a5430"), plaza: lam("#e8f0f5", { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    rim: lam("#c7d2da", { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    gold: new T.MeshStandardMaterial({ color: "#f5c431", metalness: .6, roughness: .3, emissive: "#ffb000", emissiveIntensity: .55 }),
    star: bas("#fff0a8"), red: lam("#c8312f"), blue: lam("#2f5fb8"), green: lam("#2e8b57"), white: lam("#f1efe8"),
  };
  const BULB = [bas("#ff5a4d"), bas("#ffe07a"), bas("#7dd3ff"), bas("#9dff9a")];
  const mesh = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const rnd = (i) => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };

  function starGeo(R, r, depth) {
    const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g;
  }

  function tree(towns) {
    const G = new T.Group(), TIERS = 6, H0 = 5, tierH = 8.6;
    G.add(mesh(new T.CylinderGeometry(2.1, 2.7, 9, 14), M.trunk, 0, 4.5, 0));
    const tiers = [];
    for (let k = 0; k < TIERS; k++) {
      const r = 15.5 - k * 2.45, y = H0 + k * 5.9, h = tierH;
      const cone = mesh(new T.ConeGeometry(r, h, 18), M.needles[k], 0, y + h / 2, 0); G.add(cone);
      const cap = mesh(new T.ConeGeometry(r * .8, h * .5, 18), M.snow, 0, y + h * .73, 0); cap.scale.set(1, 1, 1); G.add(cap);   // sníh na větvích
      const skirt = mesh(new T.CylinderGeometry(r * .62, r * .98, .55, 18), M.snowD, 0, y + .28, 0); G.add(skirt);
      tiers.push({ r, y, h });
    }
    const topY = H0 + (TIERS - 1) * 5.9 + tierH;
    // hvězda na špičce
    const star = mesh(starGeo(2.9, 1.25, .8), M.star, 0, topY + 2.1, 0); star.castShadow = false; G.add(star); N.star = star;
    const halo = new T.Mesh(new T.SphereGeometry(3.2, 12, 10), new T.MeshBasicMaterial({ color: "#ffe9a0", transparent: true, opacity: .22, depthWrite: false })); halo.position.y = topY + 2.1; G.add(halo); N.halo = halo;
    const lt = new T.PointLight("#ffd9a0", .9, 60); lt.position.y = topY - 6; G.add(lt); N.light = lt;
    // světelné řetězy: spirála světýlek kolem celého stromu (4 barvy, blikají po skupinách)
    const sg = new T.SphereGeometry(.36, 6, 5), groups = [[], [], [], []];
    const n = 260; for (let i = 0; i < n; i++) {
      const t = i / n, ang = t * Math.PI * 2 * 7.5, y = H0 + 1.5 + t * (topY - H0 - 3), k = Math.min(TIERS - 1, Math.floor((y - H0) / 5.9)), tt = tiers[Math.max(0, k)];
      const frac = Math.max(0.05, 1 - (y - tt.y) / tt.h), r = tt.r * frac * 1.0 + .35;
      groups[i % 4].push([Math.cos(ang) * r, y, Math.sin(ang) * r]);
    }
    N.bulbs = groups.map((arr, gi) => { const im = new T.InstancedMesh(sg, BULB[gi].clone(), arr.length); im.userData.base = BULB[gi].color.clone(); const m4 = new T.Matrix4(); arr.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); }); im.frustumCulled = false; G.add(im); return im; });
    // ozdoby s erby obcí (plaketa = rovná plocha čelem ven) a barevné koule
    const names = towns && towns.length ? towns : Array.from({ length: 52 }, (_, i) => "obec" + i);
    names.forEach((nm, i) => {
      const t = (i + .5) / names.length, y = H0 + 2.4 + t * (topY - H0 - 6.5), k = Math.min(TIERS - 1, Math.floor((y - H0) / 5.9)), tt = tiers[Math.max(0, k)];
      const frac = Math.max(.12, 1 - (y - tt.y) / tt.h), r = tt.r * frac + .9, ang = i * 2.399963;     // zlatý úhel: rovnoměrně kolem
      const pl = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, side: T.DoubleSide, depthWrite: false }));
      pl.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r); pl.rotation.y = -ang + Math.PI / 2; pl.userData.plaque = nm;
      const ring = mesh(new T.TorusGeometry(1.2, .1, 6, 20), M.gold, pl.position.x, y, pl.position.z); ring.rotation.y = pl.rotation.y; ring.castShadow = false; G.add(ring);
      G.add(pl); N.plaques[nm] = pl;
    });
    const ballMats = [M.red, M.blue, M.gold, M.white, M.green], bg = new T.SphereGeometry(.7, 10, 8);
    for (let i = 0; i < 90; i++) {
      const t = rnd(i), y = H0 + 1.2 + t * (topY - H0 - 4), k = Math.min(TIERS - 1, Math.floor((y - H0) / 5.9)), tt = tiers[Math.max(0, k)], frac = Math.max(.1, 1 - (y - tt.y) / tt.h), r = tt.r * frac * (.88 + rnd(i + 7) * .2), a = rnd(i + 3) * 6.283;
      const b = mesh(bg, ballMats[i % ballMats.length], Math.cos(a) * r, y, Math.sin(a) * r); b.castShadow = false; G.add(b);
    }
    return G;
  }

  function gifts() {
    const G = new T.Group(), cols = [M.red, M.blue, M.green, M.gold, M.white];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + rnd(i) * .5, r = 15 + rnd(i + 5) * 3.5, s = 1.5 + rnd(i + 9) * 1.7;
      const b = mesh(new T.BoxGeometry(s, s * .85, s), cols[i % 5], Math.cos(a) * r, s * .43, Math.sin(a) * r); b.rotation.y = rnd(i + 2) * 3; G.add(b);
      const rb = mesh(new T.BoxGeometry(s * 1.02, s * .87, s * .22), cols[(i + 2) % 5], b.position.x, s * .43, b.position.z); rb.rotation.y = b.rotation.y; rb.castShadow = false; G.add(rb);
      const rb2 = mesh(new T.BoxGeometry(s * .22, s * .87, s * 1.02), cols[(i + 2) % 5], b.position.x, s * .43, b.position.z); rb2.rotation.y = b.rotation.y; rb2.castShadow = false; G.add(rb2);
    }
    return G;
  }

  function plaza(opts) {
    const G = new T.Group(), P = window.MODELS && window.MODELS.p;
    const disc = new T.Mesh(new T.CircleGeometry(H * 1.0, 48), M.plaza); disc.rotation.x = -Math.PI / 2; disc.position.y = .1; disc.receiveShadow = true; G.add(disc);
    const rimS = new T.Shape(); rimS.absarc(0, 0, H + .9, 0, Math.PI * 2, false); const hole = new T.Path(); hole.absarc(0, 0, H + .1, 0, Math.PI * 2, true); rimS.holes.push(hole);
    const rim = new T.Mesh(new T.ExtrudeGeometry(rimS, { depth: .3, bevelEnabled: false }), M.rim); rim.rotation.x = -Math.PI / 2; rim.receiveShadow = true; G.add(rim);
    G.add(tree(opts.towns)); G.add(gifts());
    // lucerničky a lavičky po obvodu
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, r = H - 1.5;
      const post = mesh(new T.CylinderGeometry(.14, .14, 3.2, 6), M.wood, Math.cos(a) * r, 1.6, Math.sin(a) * r); G.add(post);
      const lamp = mesh(new T.SphereGeometry(.5, 8, 6), BULB[1], Math.cos(a) * r, 3.4, Math.sin(a) * r); lamp.castShadow = false; G.add(lamp);
      if (i % 2) { const bn = mesh(new T.BoxGeometry(2.2, .25, .7), M.wood, Math.cos(a + .12) * (r - 1.6), .6, Math.sin(a + .12) * (r - 1.6)); bn.rotation.y = -a - .12 + Math.PI / 2; G.add(bn); }
    }
    if (opts.signTex) { const s = new T.Mesh(new T.PlaneGeometry(6, 1.5), new T.MeshBasicMaterial({ map: opts.signTex, transparent: true })); s.position.set(0, 3, H + 1.5); G.add(s); }
    return G;
  }

  N.build = function (opts) {
    if (N.group && N.group.parent) N.group.parent.remove(N.group);
    N.plaques = {}; const G = plaza(opts);
    G.position.set(opts.x || 0, 0, opts.z || 0); G.scale.setScalar(opts.scale || 1); N.scale = opts.scale || 1; opts.scene.add(G); N.group = G; return G;
  };
  N.setPlaque = function (name, texture, gray) { const pl = N.plaques[name]; if (!pl) return; pl.material.map = texture; pl.material.color.set(gray ? "#8a8a8a" : "#ffffff"); pl.material.needsUpdate = true; };
  N.update = function (now) {
    if (N.star) { N.star.rotation.y = now * .0008; const s = 1 + Math.sin(now * .004) * .06; N.star.scale.setScalar(s); if (N.halo) N.halo.material.opacity = .18 + Math.sin(now * .004) * .06; }
    if (N.bulbs) N.bulbs.forEach((im, i) => { const v = .55 + .45 * Math.sin(now * .003 + i * 1.7); im.material.color.copy(im.userData.base).multiplyScalar(.3 + v * .7); });
  };
  window.NAMESTI = N;
})();
