/* ================= Cầu cảng (5 ảnh flycam 11/2026) =================
   Long pile-supported deck (T with the approach trestle): Bến 5 vạn east (wide deck, bulk carrier ORIENTAL BREEZE: black hull, red bottom,
   4 grey deck cranes with red grabs, white side-rolling hatch covers "No smoking"), Bến 3 vạn west (red-deck general cargo ship, yellow cranes,
   cream superstructure aft), blue coasters on the landward face, two tugs at the junction, speedboats by the rock revetment.
   On the deck: mobile harbour crane (white lattice tower, yellow boom, yellow spreader tipping open-top containers of wood chips),
   blue inclined conveyor ship-loader with truck tipping ramp, green hoppers, orange crawler cranes with grabs, WAN HAI open-top container
   trucks, Chenglong wood-chip trucks, a grey Thaco box truck, blue corrugated site hut with the safety slogan, motorbikes, workers. */
function buildWharf() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', cache = {};
  const L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const G = (x, z, rot, parent) => { const g = new THREE.Group(); if (parent) g.position.set(x, 0, z); else g.position.copy(V3(x, 0, z)); g.rotation.y = rot || 0; (parent || scene).add(g); return g; };
  const b = (g, w, h, d, c, x, y, z, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  const cyl = (g, r0, r1, h, c, x, y, z, seg = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const plane = (g, w, h, t, x, y, z, ry, transparent = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry || 0; g.add(m); return m; };
  const lineMat = c => new THREE.LineBasicMaterial({ color: c });
  const R = rng(5150);
  const zS = -946, zNE = -893, zNW = -915, xW = -250, xE = 178, xJ0 = -92.4, xJ1 = -70.4, OV = 2.5;   // deck faces; OV = deck overhang past the land face

  /* ---------- deck edges: concrete lip over a dark under-deck with rows of piles (ảnh: cầu tàu trên cọc) ---------- */
  const pileGeo = new THREE.CylinderGeometry(.42, .42, 1.3, 8), piles = [];
  const edge = (x0, z0, x1, z1, nx, nz, tyres) => {
    const Lg = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / Lg, uz = (z1 - z0) / Lg, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rot = Math.atan2(uz, ux);
    const g = G(cx, cz, rot);                       // local +x along the edge; outward normal = local -z if (nx,nz) is to the left
    const s = (-uz * nx + ux * nz) > 0 ? -1 : 1;    // which local z side is outward
    b(g, Lg + OV * 2, .55, OV + .1, 0xb4b1a8, 0, -.25, s * (OV / 2 - .05), false);             // slab lip
    b(g, Lg + OV * 2, .12, .25, 0xc9c6bd, 0, .02, s * (OV - .12), false);                     // kerb
    b(g, Lg, .85, .2, 0x2a2e30, 0, -.95, s * .12, false);                                      // shadow under the deck
    for (let d = -Lg / 2 + 2; d <= Lg / 2 - 1; d += 5) for (const o of [1.1, OV - .5]) piles.push([cx + ux * d + nx * o, cz + uz * d + nz * o]);
    for (let d = -Lg / 2 + 4; d < Lg / 2 - 2; d += 16) { cyl(g, .28, .38, .55, 0x2a2c2e, d, .28, s * (OV - .7), 10); cyl(g, .45, .45, .12, 0x2a2c2e, d, .6, s * (OV - .7), 10); }   // bollards
    if (tyres) for (let d = -Lg / 2 + 1.5; d < Lg / 2 - 1; d += 3) { const t = new THREE.Mesh(new THREE.TorusGeometry(.42, .17, 6, 12), L(0x161718)); t.position.set(d, -.55, s * (OV + .12)); g.add(t); }
    else for (let d = -Lg / 2 + 6; d < Lg / 2 - 2; d += 12) { b(g, 1.3, 1.5, .9, 0x161718, d, -.55, s * (OV + .4)); b(g, 1.6, .3, 1.0, 0x3a3c3e, d, .1, s * (OV + .3)); }   // cell fenders
  };
  edge(xW, zS, xE, zS, 0, -1, false);                   // berth face, both berths
  edge(xE, zNE, xE, zS, 1, 0, true); edge(xW, zNW, xW, zS, -1, 0, true);
  edge(xJ1, zNE, xE, zNE, 0, 1, true); edge(xW, zNW, xJ0, zNW, 0, 1, true);
  edge(-65.6, -812, xJ1, zNE, 1, 0, true); edge(-89.3, -812, xJ0, zNW, -1, 0, true);   // approach trestle, last ~90 m
  { const im = new THREE.InstancedMesh(pileGeo, L(0x8d8f8c), piles.length), M = new THREE.Matrix4();
    piles.forEach(([x, z], i) => { M.makeTranslation(x, -1.0, -z); im.setMatrixAt(i, M); }); scene.add(im); }
  // railing along the approach trestle (low concrete post + pipe rail on both sides)
  for (const [x0, z0, x1, z1, sgn] of [[-65.6, -812, xJ1, zNE, 1], [-89.3, -812, xJ0, zNW, -1]]) {
    const pts = []; for (let k = 0; k <= 30; k++) { const t = k / 30, x = x0 + (x1 - x0) * t + sgn * .6, z = z0 + (z1 - z0) * t; pts.push(V3(x, .9, z)); }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(0xd8d8d2)));
    const g = G(0, 0, 0); for (let k = 0; k <= 30; k++) { const t = k / 30; b(g, .18, .9, .18, 0xcfcac0, x0 + (x1 - x0) * t + sgn * .6, .45, -(z0 + (z1 - z0) * t), false); }
  }

  /* ---------- rock revetment along the land part of the approach + speedboat basin (ảnh 1, 2) ---------- */
  { const rocks = [], rg = new THREE.DodecahedronGeometry(1, 0);
    const side = (x0, z0, x1, z1, sgn) => { for (let k = 0; k < 110; k++) { const t = R(), o = 1 + R() * 4.5; rocks.push([x0 + (x1 - x0) * t + sgn * o, z0 + (z1 - z0) * t, .7 + R() * 1.1, -1.2 + R() * .9 - o * .12]); } };
    side(-56, -742, -65.6, -812, 1); side(-88.5, -748, -89.3, -812, -1);
    const im = new THREE.InstancedMesh(rg, L(0x8a877f), rocks.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    rocks.forEach(([x, z, s, y], i) => { E.set(R() * 3, R() * 3, R() * 3); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, y, -z), Q, new THREE.Vector3(s, s * .7, s)); im.setMatrixAt(i, M); });
    im.castShadow = true; scene.add(im); }
  /* (v173) parked canos use the detailed CANO model, sitting on the basin water (y -1.3) */
  let cn = 0; const speedboat = (x, z, rot, canopy = 0x2f6fb8) => { const g = G(x, z, rot), C = CANO(cn % 3 === 2 ? 1 : 0, "KH " + (1240 + cn * 7)); cn++; C.g.position.y = -1.3; C.g.scale.setScalar(.92); g.add(C.g); return g; };
  // (v176, ledat) fewer canos in the basin: 6 left
  for (let k = 0; k < 3; k++) speedboat(-58 + k * 4.4, -776.5, Math.PI / 2 + (R() - .5) * .2, k % 3 ? 0x2f6fb8 : 0x22a0c8);
  for (let k = 0; k < 3; k++) speedboat(-56 + k * 4.6, -787.5, -Math.PI / 2 + (R() - .5) * .2, k % 2 ? 0x2f6fb8 : 0xe9e9e4);
  // (v109) ledat: bỏ nhà nhỏ mái xanh dưới băng tải ở gốc cầu dẫn
  // small blue fishing / service boats along the approach (ảnh 5)
  const fboat = (x, z, rot, hull = 0x2a6fb5) => { const g = G(x, z, rot); b(g, 11, 1.6, 3.4, hull, 0, -.4, 0); const bw = cyl(g, 1.7, 1.7, 1.6, hull, 5.6, -.4, 0, 3); bw.scale.set(1.2, 1, 1); b(g, 11.2, .25, 3.5, 0xc7372d, 0, .45, 0, false); b(g, 3.4, 2, 2.8, 0xf0f0ea, -2.5, 1.5, 0); b(g, 3.8, .2, 3.2, 0x2a6fb5, -2.5, 2.6, 0); };
  // (v176, ledat) the small red/blue boats moored along the approach near the tugs were removed

  /* ---------- ship hulls: planform with a fine bow, extruded up ---------- */
  const shape = (Lh, B, bow, xFrom) => { const s = new THREE.Shape(), xs = -Lh / 2, xb = Lh / 2 - bow, hb = B / 2;
    if (xFrom !== undefined) s.moveTo(xFrom, -hb); else { s.moveTo(xs, -hb * .82); s.lineTo(xs + 3, -hb); }
    s.lineTo(xb, -hb); s.quadraticCurveTo(xb + bow * .75, -hb, Lh / 2, 0); s.quadraticCurveTo(xb + bow * .75, hb, xb, hb);
    if (xFrom !== undefined) s.lineTo(xFrom, hb); else { s.lineTo(xs + 3, hb); s.lineTo(xs, hb * .82); } s.closePath(); return s; };
  const hull = (g, Lh, B, bow, y0, y1, c, xFrom) => { const geo = new THREE.ExtrudeGeometry(shape(Lh, B, bow, xFrom), { depth: y1 - y0, bevelEnabled: false, curveSegments: 10 }); geo.rotateX(-Math.PI / 2); geo.translate(0, y0, 0);
    const m = new THREE.Mesh(geo, L(c)); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const rail = (g, Lh, B, bow, y, c = 0xe9e9e4, xFrom) => { const pts = shape(Lh, B, bow, xFrom).getPoints(8).map(p => new THREE.Vector3(p.x, y, -p.y)); pts.push(pts[0].clone()); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(c))); };
  const nameTex = (t, col = "#f4f4f0") => tex(512, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = col; c.font = `800 40px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, w / 2, h / 2 + 2, w - 10); });
  const windowBand = (g, w, d, y, x, c = 0x23303a) => b(g, w + .06, .7, d + .06, c, x, y, 0, false);
  // a lattice truss along local +y (len), w wide; chords + zigzag bracing
  const truss = (parent, len, w, col, step = 1.6) => { const g = new THREE.Group(); parent.add(g); const h = w / 2;
    for (const [x, z] of [[-h, -h], [h, -h], [-h, h], [h, h]]) b(g, .16, len, .16, col, x, len / 2, z, false);
    const p = []; for (let y = 0; y < len - .01; y += step) { const y2 = Math.min(len, y + step);
      p.push(-h, y, -h, h, y2, -h, h, y, h, -h, y2, h, -h, y, h, -h, y2, -h, h, y, -h, h, y2, h); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.add(new THREE.LineSegments(lg, lineMat(col))); return g; };
  // (v130) lattice truss with visible bracing (alpha-tested lattice texture on the 4 faces + solid chords); same frame as truss(): along local +y
  const latCache = {};
  const latMat = (col, rx, ry) => { const k = col; if (!latCache[k]) { const hex = "#" + new THREE.Color(col).getHexString();
      latCache[k] = tex(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = hex; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h - 3); c.lineTo(w, h - 3); c.moveTo(2, h); c.lineTo(w - 2, 0); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, h); c.lineTo(w / 2, h * .5); c.stroke(); }); }
    const t = latCache[k].clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .45, side: THREE.DoubleSide }); };
  const latTruss = (parent, len, w, col, step = 1.6, tip = 1) => { const g = new THREE.Group(); parent.add(g); const h = w / 2, ht = h * tip, cm = L(col), Yv = new THREE.Vector3(0, 1, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const A = new THREE.Vector3(x * h, 0, z * h), Bv = new THREE.Vector3(x * ht, len, z * ht), d = Bv.clone().sub(A);
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(.1, .13, d.length(), 5), cm); ch.position.copy(A).add(Bv).multiplyScalar(.5); ch.quaternion.setFromUnitVectors(Yv, d.normalize()); ch.castShadow = true; g.add(ch); }
    const m = latMat(col, 1, Math.max(1, Math.round(len / step)));
    for (let k = 0; k < 4; k++) { const geo = new THREE.PlaneGeometry(1, len); geo.translate(0, len / 2, 0); const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const f = h + (ht - h) * (pos.getY(i) / len); pos.setX(i, pos.getX(i) * 2 * f); pos.setZ(i, f); } pos.needsUpdate = true; geo.computeVertexNormals();
      const p = new THREE.Mesh(geo, m); p.rotation.y = k * Math.PI / 2; p.castShadow = true; g.add(p); }
    return g; };
  const aim = (g, x, y, z, dx, dy, dz) => { g.position.set(x, y, z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); };
  const grab = (g, c = 0xc8401e) => { const o = new THREE.Group(); g.add(o); for (const s of [-1, 1]) { const hc = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10, 1, false, 0, Math.PI), L(c)); hc.rotation.z = Math.PI / 2; hc.rotation.y = s > 0 ? 0 : Math.PI; hc.position.set(0, -.4, s * .05); hc.castShadow = true; o.add(hc); }
    b(o, .8, 1.4, .8, 0x333333, 0, .9, 0); return o; };
  // ship deck crane: pedestal, house, luffing jib, rope + grab. slew/luff in radians; anim moves the grab
  const deckCrane = (g, x, z, y0, o) => {
    const c = o.col, pd = cyl(g, 1.3, 1.5, o.ped, c, x, y0 + o.ped / 2, z, 14); pd.receiveShadow = true;
    const sl = new THREE.Group(); sl.position.set(x, y0 + o.ped, z); sl.rotation.y = o.slew; g.add(sl);
    b(sl, 4.6, 3.2, 3.6, c, -.6, 1.6, 0); b(sl, 1.5, 1.4, 1.2, 0x2b3a44, 1.3, 2.3, 1.35); b(sl, 1.6, 1.6, 1.25, c, 1.3, 2.3, 1.35);
    const jg = new THREE.Group(); jg.position.set(1.4, 1.2, 0); jg.rotation.z = o.luff; sl.add(jg);
    { const geo = new THREE.BoxGeometry(o.len, 1.5, 1.2, 4, 1, 1); geo.translate(o.len / 2, 0, 0); const pa = geo.attributes.position;
      for (let i = 0; i < pa.count; i++) { const f = 1 - .55 * pa.getX(i) / o.len; pa.setY(i, pa.getY(i) * f); pa.setZ(i, pa.getZ(i) * (1 - .35 * pa.getX(i) / o.len)); } geo.computeVertexNormals();
      const jm = new THREE.Mesh(geo, L(c)); jm.castShadow = true; jg.add(jm); b(jg, o.len * .9, .08, .08, 0x333333, o.len * .45, .78, 0, false);
      const hb = b(jg, 1.0, .9, .8, c, o.len, -.1, 0); cyl(jg, .4, .4, .3, 0x555555, o.len + .2, -.3, 0, 10).rotation.x = Math.PI / 2; }
    b(sl, .5, 3.4, .5, c, -1.6, 4.9, .9); b(sl, .5, 3.4, .5, c, -1.6, 4.9, -.9); b(sl, .6, .5, 2.3, c, -1.6, 6.6, 0);   // A-frame on the house
    b(sl, .06, 1.2, 1.0, 0x2b3a44, 2.12, 2.3, 1.35); b(sl, 1.6, .1, 1.3, c, 1.3, 3.15, 1.35);
    const tipX = 1.4 + Math.cos(o.luff) * o.len, tipY = 1.2 + Math.sin(o.luff) * o.len;
    const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(tipX, tipY, 0), new THREE.Vector3(tipX, 2, 0)]), lineMat(0x222222)); sl.add(rope);
    const gr = grab(sl, o.grab); gr.position.set(tipX, 2, 0);
    for (const dz of [-.3, .3]) sl.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.6, 6.8, dz), new THREE.Vector3(tipX - Math.cos(o.luff) * .5, tipY + .5, dz)]), lineMat(0x333333)));
    const ph = R() * 10; anim.push(t => { const yb = (o.work ? -14 + 12 * (.5 + .5 * Math.sin(t * .25 + ph)) : -tipY + o.rest); gr.position.y = yb + (o.work ? tipY - 2 : 0) + (o.work ? 0 : tipY);
      if (o.work) sl.rotation.y = o.slew + .25 * Math.sin(t * .125 + ph);
      const p = rope.geometry.attributes.position; p.setXYZ(1, tipX, gr.position.y + 1.4, 0); p.needsUpdate = true; });
    return sl;
  };

  /* ---------- ORIENTAL BREEZE: bulk carrier at Bến 5 vạn, bow east (ảnh 1-3) ---------- */
  { const Lh = 190, B = 32, bow = 28, D = 9.5, cx = 92, cz = zS - OV - 1 - B / 2, g = G(cx, cz, 0);
    hull(g, Lh, B, bow, -3, .9, 0x9b2a22); hull(g, Lh, B, bow, .9, D, 0x17191c); hull(g, Lh - .8, B - .8, bow - .4, D, D + .12, 0x80847c);
    hull(g, Lh, B, bow, D, D + 2.6, 0x17191c, Lh / 2 - bow - 6); hull(g, Lh - .8, B - .8, bow - .4, D + 2.6, D + 2.72, 0x80847c, Lh / 2 - bow - 5.6);
    rail(g, Lh - .6, B - .6, bow - .3, D + 1.1); rail(g, Lh - .6, B - .6, bow - .3, D + 3.7, 0xe9e9e4, Lh / 2 - bow - 5.6);
    for (const s of [-1, 1]) { plane(g, 26, 3.2, nameTex("ORIENTAL BREEZE"), Lh / 2 - bow - 8, D - 1.8, s * (B / 2 + .06), s > 0 ? 0 : Math.PI);
      b(g, Lh - bow - 8, .35, .1, 0xe9e9e4, -4, D - .2, s * (B / 2 + .02), false); }
    plane(g, 14, 2, nameTex("ORIENTAL BREEZE"), -Lh / 2 - .05, D - 2, 0, -Math.PI / 2);
    // accommodation aft: 6 white tiers, bridge wings, black funnel with white band + red logo, orange lifeboats
    const xa = -Lh / 2 + 13;
    for (let i = 0; i < 6; i++) { const w = 17 - i * .4, d = B - 5 - (i > 4 ? 0 : i * .3), y = D + 1.3 + i * 2.7; b(g, w, 2.7, d, 0xefefeb, xa, y, 0); windowBand(g, w, d, y + .3, xa); }
    b(g, 5, .4, B + 1, 0xefefeb, xa + 4, D + 15.2, 0); b(g, 4, .3, B - 6, 0x2a2a2a, xa + 2, D + 17.6, 0);
    const fn = b(g, 6, 9, 6.4, 0x141414, xa - 6, D + 19, 0); for (const s of [-1, 1]) { const t = tex(128, 128, (c, w, h) => { c.fillStyle = "#f2f2ee"; c.fillRect(0, 22, w, 84); c.fillStyle = "#cf2a22"; c.beginPath(); c.moveTo(40, 96); c.lineTo(64, 30); c.lineTo(88, 96); c.lineTo(64, 78); c.fill(); });
      plane(g, 5.8, 5.8, t, xa - 6, D + 19.5, s * 3.22, s > 0 ? 0 : Math.PI, false); }
    cyl(g, .25, .25, 7, 0xf2f2ee, xa + 3, D + 21, 0, 6); b(g, 3, .2, .2, 0xf2f2ee, xa + 3, D + 23, 0);       // radar mast
    for (const s of [-1, 1]) { b(g, 7, 2.2, 2.6, 0xf06a1a, xa - 3, D + 6.5, s * (B / 2 - 1.2)); b(g, 7.2, .3, 2.7, 0xf2f2ee, xa - 3, D + 7.7, s * (B / 2 - 1.2), false); }
    cyl(g, .3, .3, 9, 0xe8c23a, Lh / 2 - bow + 2, D + 7, 0, 8);                                                 // fore mast
    // 5 holds with white side-rolling covers ("No smoking"); holds 2 and 4 open (being loaded)
    const nsT = tex(256, 64, (c, w, h) => { c.fillStyle = "#e6e8e6"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8302a"; c.fillRect(60, 14, 136, 36); c.fillStyle = "#fff"; c.font = `700 22px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("No smoking", 128, 33); });
    const x0h = -Lh / 2 + 31, x1h = Lh / 2 - bow - 9, pitch = (x1h - x0h) / 5, hw = B - 12;
    for (let i = 0; i < 5; i++) { const hx = x0h + pitch * (i + .5), open = i === 1 || i === 3;
      b(g, 17, 1.8, hw, 0x7d3427, hx, D + .9, 0);
      if (!open) { for (const s of [-1, 1]) { b(g, 17.6, 1.5, hw / 2, 0xdadcd8, hx, D + 2.5, s * hw / 4); plane(g, 9, 1.4, nsT, hx, D + 2.5, s * (hw / 2 + .03), s > 0 ? 0 : Math.PI, false); } b(g, 17.6, .3, .5, 0xb9bcb8, hx, D + 3.3, 0, false); }
      else { b(g, 16.4, .2, hw - .6, 0x8f7a52, hx, D - .6, 0, false);                                   // wood chips in the hold
        for (const s of [-1, 1]) { b(g, 17.6, 3.6, 1.2, 0xdadcd8, hx, D + 3.6, s * (hw / 2 + .2)); plane(g, 9, 1.6, nsT, hx, D + 3.6, s * (hw / 2 + .82), s > 0 ? 0 : Math.PI, false); } } }
    // 4 grey deck cranes between the holds, red-orange grabs; two working over the open holds
    for (let i = 0; i < 4; i++) { const cxr = x0h + pitch * (i + 1);
      deckCrane(g, cxr, i % 2 ? 4 : -4, D, { col: 0xc9cdcd, ped: 8, len: 25, luff: i === 1 || i === 2 ? .7 : 1.05, slew: i === 1 ? Math.PI - .35 : i === 2 ? .35 : (i === 0 ? 2.3 : .8), work: i === 1 || i === 2, rest: 4, grab: 0xc8401e });
      grab(g).position.set(cxr + 3, D + 1.5, i % 2 ? -10 : 10); }
    // mooring lines to bollards on the wharf
    for (const [lx, wx] of [[Lh / 2 - bow - 2, 186], [Lh / 2 - bow - 6, 176], [-Lh / 2 + 4, -14], [-Lh / 2 + 8, -4], [-20, 70], [20, 104]]) {
      const a = new THREE.Vector3(lx, D + .8, -B / 2).applyMatrix4(g.matrixWorld.compose(g.position, g.quaternion, g.scale));
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, V3(wx, .7, zS - OV + .7)]), lineMat(0xd8d2c0))); }
  }

  /* ---------- general cargo ship with red deck, yellow cranes, cream superstructure (Bến 3 vạn), bow east toward the junction ---------- */
  { const Lh = 150, B = 25, bow = 22, D = 7.5, cx = -164, cz = zS - OV - 1 - B / 2, g = G(cx, cz, 0);
    hull(g, Lh, B, bow, -3, .4, 0x8e2b23); hull(g, Lh, B, bow, .4, D, 0x1b1d20); hull(g, Lh - .8, B - .8, bow - .4, D, D + .12, 0x8e3d2e);
    hull(g, Lh, B, bow, D, D + 2.2, 0x1b1d20, Lh / 2 - bow - 4); hull(g, Lh - .8, B - .8, bow - .4, D + 2.2, D + 2.3, 0x8e3d2e, Lh / 2 - bow - 3.6);
    rail(g, Lh - .6, B - .6, bow - .3, D + 1.1, 0xc9c2b4);
    for (const s of [-1, 1]) plane(g, 16, 2.2, nameTex("CAM RANH STAR"), Lh / 2 - bow - 6, D - 1.4, s * (B / 2 + .06), s > 0 ? 0 : Math.PI);
    const xa = -Lh / 2 + 10;
    for (let i = 0; i < 4; i++) { const w = 14 - i * .5, d = B - 3 - i * .4, y = D + 1.3 + i * 2.6; b(g, w, 2.6, d, 0xe8dbb2, xa, y, 0); windowBand(g, w, d, y + .3, xa, 0x3b3a34); }
    b(g, 4, .35, B + .6, 0xe8dbb2, xa + 3.5, D + 10.9, 0);
    b(g, 4.5, 6, 5, 0xe8dbb2, xa - 4.5, D + 13, 0); for (const s of [-1, 1]) { const t = tex(64, 64, (c) => { c.fillStyle = "#1f5aa8"; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(14, 28, 36, 8); }); plane(g, 3, 3, t, xa - 4.5, D + 14, s * 2.53, s > 0 ? 0 : Math.PI); }
    for (const s of [-1, 1]) b(g, 6, 2, 2.2, 0xf06a1a, xa - 1, D + 5, s * (B / 2 - 1));
    const x0h = -Lh / 2 + 22, x1h = Lh / 2 - bow - 6, pitch = (x1h - x0h) / 5, hw = B - 8;
    for (let i = 0; i < 5; i++) { const hx = x0h + pitch * (i + .5);
      b(g, pitch - 4, 1.8, hw, 0x7e3528, hx, D + .9, 0); b(g, pitch - 4.3, .5, hw - .4, 0x9c4636, hx, D + 2, 0);
      for (let k = -2; k <= 2; k++) b(g, .25, .3, hw - .5, 0x7e3528, hx + k * (pitch - 5) / 4, D + 2.35, 0, false);
      for (const s of [-1, 1]) { b(g, .5, 6, .5, 0xa23a2c, hx - pitch / 2 + 1, D + 3, s * (hw / 2 - 1)); } b(g, .5, .5, hw - 1, 0xa23a2c, hx - pitch / 2 + 1, D + 6, 0); }   // red goalpost frames
    for (let i = 0; i < 4; i++) deckCrane(g, x0h + pitch * (i + 1), (i % 2 ? 1 : -1) * (B / 2 - 3.5), D, { col: 0xe6be3a, ped: 9, len: 22, luff: [.95, .8, 1.15, .75][i], slew: [2.2, 1.9, .5, 1.2][i], work: i === 1, rest: 6, grab: 0xe6be3a });
    deckCrane(g, Lh / 2 - bow - 1, 0, D + 2.2, { col: 0xe6be3a, ped: 7, len: 20, luff: 1.25, slew: 2.8, work: false, rest: 8, grab: 0xe6be3a });
    cyl(g, .3, .3, 10, 0xe9e9e4, xa + 2, D + 15, 0, 6);
    for (const [lx, wx] of [[Lh / 2 - bow - 1, -82], [-Lh / 2 + 4, -244], [0, -160]]) { const a = new THREE.Vector3(lx, D + .8, -B / 2).applyMatrix4(g.matrixWorld.compose(g.position, g.quaternion, g.scale));
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, V3(wx, .7, zS - OV + .7)]), lineMat(0xd8d2c0))); }
  }

  /* ---------- blue coasters on the landward faces (ảnh 1, 5) ---------- */
  const coaster = (x, z, rot, Lh = 72, B = 13, hc = 0x24508f, name) => { const bow = 10, D = 4.4, g = G(x, z, rot);
    hull(g, Lh, B, bow, -3, .2, 0x9a2e26); hull(g, Lh, B, bow, .2, D, hc); hull(g, Lh - .6, B - .6, bow - .3, D, D + .1, 0x56606a); rail(g, Lh - .4, B - .4, bow - .2, D + 1, 0xd8d8d2);
    hull(g, Lh, B, bow, D, D + 1.8, hc, Lh / 2 - bow - 3);
    { const hl = Lh * .58, hb = B - 3, hx = Lh * .04; for (const s of [-1, 1]) { b(g, hl, 1.6, .4, 0x1f3f6f, hx, D + .8, s * (hb / 2)); b(g, .4, 1.6, hb, 0x1f3f6f, hx + s * hl / 2, D + .8, 0); }
      b(g, hl - .4, .2, hb - .4, 0x3a3a36, hx, D - 1.2, 0, false); b(g, hl * .5, .3, hb - 1.2, 0x8a8a86, hx - hl * .15, D - .9, 0, false); }
    b(g, 6, 1.3, B - 3.2, 0x2a5c9c, Lh * .04 + Lh * .29 - 3, D + 2.2, 0);
    const xa = -Lh / 2 + 6; for (let i = 0; i < 3; i++) { const y = D + 1.2 + i * 2.4; b(g, 8 - i, 2.4, B - 2, 0xf0f0ea, xa, y, 0); windowBand(g, 8 - i, B - 2, y + .3, xa); }
    b(g, 2, 3.2, 2, hc, xa - 3.5, D + 8.8, 0); b(g, 2.05, .6, 2.05, 0xc7372d, xa - 3.5, D + 9.6, 0); cyl(g, .18, .18, 5, 0xf2f2ee, xa + 1, D + 10, 0, 6);
    if (name) for (const sd of [-1, 1]) plane(g, 12, 1.6, nameTex(name), Lh / 2 - bow - 4, D + .9, sd * (B / 2 + .06), sd > 0 ? 0 : Math.PI);
    return g; };
  coaster(-209, zNW + OV + 1 + 6.5, Math.PI); coaster(-130, zNW + OV + 1 + 7, Math.PI, 64, 14, 0x2f6a3a, "CAM RANH 09");   // (v71) tàu thêm vào chỗ trống ở mặt bắc Bến 3 vạn
  coaster(58, zNE + OV + 1 + 6.5, 0, 68, 12.5); coaster(138, zNE + OV + 1 + 6.5, Math.PI, 76, 13.5);

  /* ---------- (v174, ảnh ledat) two harbour tugs at the junction: black hulls lined with tyre fenders, dark red bottoms, white superstructures.
     kind 0 = CAM RANH-4 (green deck, deckhouse with portholes and doors, wheelhouse with a band of windows and small clerestory lights,
     railed top with the name board, mast with floodlight + radar dish, red life-raft canisters aft);
     kind 1 = modern ASD tug (full tyre-and-rubber fender belt, big bow fender, H towing staple on the foredeck, tall wheelhouse with large
     slanted windows all round, railed flybridge, tall mast with crossarms and the national flag, silver exhaust stack, orange lifebuoys). ---------- */
  const tyreG = new THREE.TorusGeometry(.42, .2, 6, 12), tyreM = L(0x161718), portG = new THREE.CircleGeometry(.22, 12), portM = L(0x26323c), portRimG = new THREE.RingGeometry(.22, .3, 12), whiteM = L(0xf4f5f3);
  const inst = (g, geo, mat, list) => { const im = new THREE.InstancedMesh(geo, mat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    list.forEach((p, i) => { e.set(p[3] || 0, p[4] || 0, p[5] || 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, one); im.setMatrixAt(i, m4); }); g.add(im); return im; };
  const tugFlagM = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: tex(96, 64, (c, w, h) => { c.fillStyle = "#da251d"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffdd00"; c.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(48 + Math.cos(a) * r, 33 + Math.sin(a) * r); } c.fill(); }) });
  const glassBand = (g, x, y, z, w, h, d) => { b(g, w + .04, h, d + .04, 0x1d2a36, x, y, z, false); };
  const tug = (x, z, rot, kind, name) => { const Lh = 27, B = 9.4, bow = 7, g = G(x, z, rot), WH = 0xf4f5f3;
    hull(g, Lh, B, bow, -2.6, -1.3, 0x7a2a22); hull(g, Lh, B, bow, -1.3, 1.7, 0x1c1d1f); hull(g, Lh - .3, B - .3, bow - .2, 1.7, 2.5, 0x1c1d1f);
    hull(g, Lh - .9, B - .9, bow - .6, 1.6, 1.72, kind ? 0x3a3e42 : 0x2f7a4a); rail(g, Lh - .3, B - .3, bow - .2, 2.52, 0x2a2a2a);
    { const pts = shape(Lh + .5, B + .5, bow + .2).getSpacedPoints(kind ? 54 : 36), up = [], lo = [];
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], ang = Math.atan2(-(q.y - p.y), q.x - p.x);
        up.push([p.x, 1.55, -p.y, 0, ang, 0]); if (kind && i % 2 === 0) lo.push([p.x, .25, -p.y, 0, ang, 0]); }
      inst(g, tyreG, tyreM, up); if (lo.length) inst(g, tyreG, tyreM, lo); }
    if (kind) { for (let k = 0; k < 3; k++) { const f = cyl(g, .55, .55, 5.2, 0x111213, Lh / 2 + .3, .4 + k * 1.05, 0, 12); f.rotation.x = Math.PI / 2; } }   // bow rubber fender
    for (const sz of [-1, 1]) { cyl(g, .28, .28, .9, 0x1c1d1f, 9.5, 2.1, sz * 2.4, 10); cyl(g, .28, .28, .9, 0x1c1d1f, -11.5, 2.1, sz * 3.2, 10); }   // bollards
    if (kind === 0) {
      b(g, 12, 2.8, 7.4, WH, 1.5, 3.1, 0); const ports = [], rims = [];
      for (const sz of [-1, 1]) { for (let k = 0; k < 4; k++) { ports.push([3.6 + k * 1.1, 3.4, sz * 3.72, 0, sz > 0 ? 0 : Math.PI, 0]); rims.push([3.6 + k * 1.1, 3.4, sz * 3.715, 0, sz > 0 ? 0 : Math.PI, 0]); }
        for (const xx of [-1.2, -2.6, -4]) { b(g, .9, 1.6, .05, 0xe6e8e6, xx, 2.75, sz * 3.72, false); glassBand(g, xx, 3.1, sz * 3.73, .3, .6, .02); } }
      inst(g, portG, portM, ports); inst(g, portRimG, whiteM, rims);
      b(g, 13.2, .18, 8.6, WH, 1.4, 4.6, 0); for (const sz of [-1, 1]) { b(g, 13, .06, .06, WH, 1.4, 5.6, sz * 4.25, false); for (let xx = -5; xx <= 7.5; xx += 1.25) b(g, .06, 1, .06, WH, xx, 5.1, sz * 4.25, false); }
      b(g, 6.4, 2.5, 6.2, WH, 3.2, 5.95, 0); glassBand(g, 3.2, 6.2, 0, 6.4, .9, 6.2); b(g, 5.8, .16, 5.6, WH, 3.2, 6.68, 0, false);
      for (let k = 0; k < 7; k++) b(g, .08, .95, 6.25, WH, .4 + k * .93, 6.2, 0, false);
      b(g, 6.8, .2, 6.6, WH, 3.2, 7.3, 0); glassBand(g, 3.2, 6.95, 0, 6.6, .25, 6.4);
      for (const sz of [-1, 1]) { b(g, 6.6, .06, .06, WH, 3.2, 8.4, sz * 3.2, false); for (let xx = 0; xx <= 6.4; xx += 1.07) b(g, .06, 1.1, .06, WH, xx, 7.9, sz * 3.2, false); }
      { const nt = tex(256, 64, (c, w, h) => { c.fillStyle = "#f6f6f2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#999"; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = "#c0262a"; c.font = `800 38px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, w / 2, h / 2 + 2); });
        for (const sz of [-1, 1]) plane(g, 3.2, .8, nt, 4.8, 8.0, sz * 3.25, sz > 0 ? 0 : Math.PI, false); }
      cyl(g, .12, .14, 5, WH, 2.6, 9.9, 0, 8); b(g, .12, .12, 3.2, WH, 2.6, 11.2, 0, false); b(g, .9, .6, .3, 0x2a2c2e, 4.4, 8.0, -2.6); b(g, .7, .5, .06, 0xfff4d0, 4.4, 8.0, -2.45, false);
      { const dish = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), whiteM); dish.rotation.z = -Math.PI / 2; dish.position.set(2.2, 8.9, 1.2); g.add(dish); }
      for (const sz of [-1, 1]) { const rf = cyl(g, .5, .5, 1.6, 0xd03a2a, -6.2, 2.4, sz * 2.6, 12); rf.rotation.z = Math.PI / 2; } b(g, 1.2, .9, .9, 0xc8322b, -3.5, 2.2, 3.1);   // life rafts, red box
      for (const sz of [-1, 1]) { b(g, .3, 1.5, .3, 0xd8dcdc, -1.0, 6.2, sz * 2.4, false); }
      b(g, 2.5, 1.2, 4.0, 0xd0d4d6, -8.8, 2.3, 0); b(g, .6, .6, .6, 0xc8322b, -10, 3.1, 1.2);   // towing winch housing
    } else {
      b(g, 10, 2.6, 7.0, WH, 0, 3.0, 0); for (const sz of [-1, 1]) { glassBand(g, -1.5, 3.3, sz * 3.52, 2.2, .7, .02); glassBand(g, 2.2, 3.3, sz * 3.52, 1.6, .7, .02); }
      b(g, 10.6, .18, 7.8, WH, .2, 4.4, 0); for (const sz of [-1, 1]) { b(g, 10, .06, .06, WH, .2, 5.4, sz * 3.85, false); for (let xx = -4.5; xx <= 5; xx += 1.2) b(g, .06, 1, .06, WH, xx, 4.9, sz * 3.85, false); }
      b(g, 4.6, 1.2, 5.4, WH, 1.2, 5.1, 0);
      { const wh = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.5, 2.2, 8), L(0x1d2a36)); wh.rotation.y = Math.PI / 8; wh.scale.set(1.0, 1, 1.12); wh.position.set(1.2, 6.8, 0); g.add(wh);
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, m = b(g, .12, 2.25, .12, WH, 1.2 + Math.cos(a) * 2.7, 6.8, Math.sin(a) * 2.7 * 1.12, false); m.rotation.z = -Math.cos(a) * .15; m.rotation.x = Math.sin(a) * .15; }
        const rf = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.0, .3, 8), whiteM); rf.rotation.y = Math.PI / 8; rf.scale.z = 1.12; rf.position.set(1.2, 8.05, 0); g.add(rf);
        b(g, 4.2, .35, 5.6, WH, 1.2, 5.85, 0, false); glassBand(g, 1.2, 8.35, 0, 3.6, .25, 4.8); }
      for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; b(g, .06, 1, .06, WH, 1.2 + Math.cos(a) * 2.9, 8.7, Math.sin(a) * 3.2, false); }
      { const pts = []; for (let k = 0; k <= 20; k++) { const a = k * Math.PI / 10; pts.push(new THREE.Vector3(1.2 + Math.cos(a) * 2.9, 9.2, Math.sin(a) * 3.2)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(0xf4f5f3))); }
      cyl(g, .16, .2, 9, WH, .6, 12.6, 0, 8); for (const [y, w] of [[13.2, 3.2], [15.2, 2.2], [16.4, 1.4]]) b(g, .14, .14, w, WH, .6, y, 0, false);
      for (const sz of [-1, 1]) cyl(g, .12, .12, .3, 0xd02020, .6, 13.45, sz * 1.5, 8); cyl(g, .4, .4, .2, WH, 1.4, 11.2, 0, 10);
      { const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), tugFlagM); fl.position.set(-.2, 16.0, 1.2); g.add(fl); const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .75), L(0xe8eef4)); fl2.material = new THREE.MeshLambertMaterial({ color: 0x2a4fa0, side: THREE.DoubleSide }); fl2.position.set(-.1, 14.4, -1.0); g.add(fl2); }
      for (const sz of [-1, 1]) { const st = cyl(g, .38, .42, 4.6, 0xc6ccd0, -2.6, 6.6, sz * 2.6, 12); st.rotation.x = sz * -.12; st.rotation.z = .1; }   // silver exhaust stacks
      for (const sz of [-1, 1]) b(g, .5, 1.9, .5, 0x1c1d1f, 8.2, 2.6, sz * 1.2); b(g, .5, .5, 3.0, 0x1c1d1f, 8.2, 3.5, 0);   // H towing staple
      b(g, 1.4, 1, 1.4, 0x2a2c2e, 6.2, 2.2, 0);                                                                            // bow winch
      for (const [xx, sz] of [[-3, 1], [-3, -1], [4.5, 1]]) { const lb = new THREE.Mesh(new THREE.TorusGeometry(.32, .08, 6, 14), L(0xf26a1b)); lb.position.set(xx, 5.0, sz * 3.9); g.add(lb); }
      b(g, 3, 1.3, 4.5, 0xd0d4d6, -8.5, 2.3, 0); b(g, .8, .8, .8, 0xc8322b, -6.5, 2.1, 2.8);                          // aft winch, red box
    }
    return g; };
  /* (v175, ledat) keep the green Border Guard boat (Biên phòng) inboard as before; the ASD tug alongside it, CAM RANH-4 rafted outboard */
  const bpBoat = (x, z, rot, hullC, band) => { const Lh = 30, B = 10.5, bow = 8, g = G(x, z, rot);
    hull(g, Lh, B, bow, -2.4, .6, hullC); hull(g, Lh, B, bow, .6, 2.6, band); hull(g, Lh + .9, B + .9, bow + .3, .4, 1.3, 0x141414); rail(g, Lh - .3, B - .3, bow - .2, 3.5, 0xf2f2ee);
    b(g, 13, 2.6, 7.2, 0xf3f3ef, 1, 3.9, 0); windowBand(g, 13, 7.2, 4.1, 1); b(g, 6, 2.6, 7.8, 0xf3f3ef, 3, 6.5, 0); windowBand(g, 6, 7.8, 6.9, 3);
    b(g, 6.6, .3, 8.4, band, 3, 7.9, 0, false); cyl(g, .2, .2, 5, 0xf2f2ee, 2, 10.5, 0, 6); b(g, .3, .3, 3.2, 0xf2f2ee, 2, 11.5, 0, false);
    for (const s of [-1, 1]) b(g, 1.6, 3, 1.4, band, -3.5, 6.4, s * 2.2); b(g, 6, .6, 2.4, 0x3a3c3e, -10, 3.2, 0); return g; };
  bpBoat(-50, zNE + OV + 1 + 5.25, 0, 0x262a2c, 0x2e7a56); tug(-48, zNE + OV + 1 + 16.4, Math.PI, 1, ""); tug(-47, zNE + OV + 1 + 27.2, 0, 0, "CAM RANH-4");


  /* ---------- (v170, ảnh ledat) cẩu Gottwald trắng ở Bến 5 vạn: xe cẩu bánh lốp (khung gầm xám nhiều trục bánh, 4 chân chống), bàn xoay với buồng máy xám,
     đối trọng vàng sọc đen-vàng, tháp trắng kiểu chữ A (cột trước đứng + 2 chân sau nghiêng, thang leo đen bên trong), sàn giữa tháp với cabin điều khiển,
     đỉnh tháp có sàn lan can + puly lớn, cần dàn vàng 46 m chân ở cột trước, xi lanh nâng cần vàng/cần piston xám, cáp từ đỉnh tháp ra đầu cần ---------- */
  { const cx = 116, cz = -933, g = G(cx, cz, 0), W = new THREE.MeshLambertMaterial({ color: 0xf5f5f1, emissive: 0x2c2c2a }), Y = 0xf0c020, GR = 0x8d9297, DK = 0x26282a;
    const seg = (par, p0, p1, w, d, c, sh = true) => { const a = new THREE.Vector3(...p0), e = new THREE.Vector3(...p1), m = b(par, w, a.distanceTo(e), d, c, 0, 0, 0, sh);
      m.position.copy(a).add(e).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.clone().sub(a).normalize()); return m; };
    const ribT = tex(256, 128, (c, w, h) => { c.fillStyle = "#8f959a"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(x, 0, 3, h); c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x + 4, 0, 2, h); }
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, h - 10, w, 10); c.fillStyle = "#5d6368"; for (const x of [40, 150]) c.fillRect(x, 50, 30, 60); });
    const hazT = tex(256, 64, (c, w, h) => { c.fillStyle = "#f0c020"; c.fillRect(0, 0, w, h); c.fillStyle = "#141414"; for (let x = -64; x < w + 64; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 16 + h, 0); c.lineTo(x + h, 0); c.fill(); } });
    const ribM = new THREE.MeshLambertMaterial({ map: ribT }), hazM = new THREE.MeshLambertMaterial({ map: hazT });
    // --- undercarriage: long grey portal chassis on rubber-tyred axles, 4 outriggers with pads
    b(g, 15, 1.6, 4.4, GR, 0, 2.0, 0); b(g, 15.2, .25, 4.6, 0x6f7479, 0, 2.9, 0, false); b(g, 6, .8, 6, GR, 0, 2.6, 0);
    for (let x = -6.3; x <= 6.4; x += 1.4) for (const s of [-1, 1]) { const w = cyl(g, .6, .6, .5, 0x1b1c1e, x, .62, s * 1.95, 12); w.rotation.x = Math.PI / 2; }
    b(g, 14, .5, 4.6, 0x5b6065, 0, 1.15, 0, false);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { seg(g, [sx * 5, 2.2, sz * 1.8], [sx * 8.2, .9, sz * 7], .8, .7, GR); b(g, 2.4, .3, 2.4, DK, sx * 8.2, .15, sz * 7); cyl(g, .35, .35, 1.2, 0x9ea4a8, sx * 8.2, .8, sz * 7, 8); }
    b(g, 1.8, 1.6, 1.4, 0x7c8186, 5.6, 3.7, 2.4); seg(g, [4.8, 2.9, 2.2], [6.4, .3, 2.2], .7, .06, 0x55595c, false);   // access stair + box
    cyl(g, 2.6, 2.6, .5, 0x4a4e52, 0, 3.4, 0, 20);                                                                   // slewing ring
    const top = new THREE.Group(); top.position.set(0, 3.65, 0); g.add(top);
    // --- superstructure: machinery house, counterweight, walkway
    { const hm = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.6, 5.2), [L(GR), L(GR), L(0x7f8489), L(GR), ribM, ribM]); hm.position.set(-3.6, 1.8, 0); hm.castShadow = hm.receiveShadow = true; top.add(hm); }
    b(top, 10.2, .25, 5.8, 0x6b7075, -3.4, .1, 0); b(top, 9.6, .15, 5.3, 0x777c81, -3.6, 3.68, 0, false);
    for (let k = 0; k < 3; k++) b(top, 1.1, .5, 1.1, 0x6f7479, -6 + k * 2.2, 4.0, -1.4, false);                     // roof fans
    b(top, 2.6, 2.6, 5.4, Y, -9.6, 2.4, 0); { const hz = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.1, 5.42), [hazM, hazM, L(Y), L(Y), hazM, hazM]); hz.position.set(-9.6, .55, 0); top.add(hz); }
    for (const s of [-1, 1]) { for (let x = -8; x <= 0; x += 1.6) b(top, .05, 1, .05, 0xd8dcdc, x, 4.3, s * 2.55, false); b(top, 8.4, .05, .05, 0xd8dcdc, -4, 4.8, s * 2.55, false); }
    // --- white A-frame tower: front column (two posts), two inclined rear legs, cross beams and braces
    const H = 31, fx = 1.6, rx0 = -6.6, rxT = .2;
    for (const s of [-1, 1]) { seg(top, [fx, 3.6, s * 1.1], [fx - .5, H, s * .8], 1.1, .9, W); seg(top, [rx0, 3.6, s * 1.6], [rxT, H - .6, s * .8], .9, .9, W); }
    for (const y of [9.5, 17.5, 24.5]) { const t = (y - 3.6) / (H - 3.6), xr = rx0 + (rxT - rx0) * t, xf = fx - .5 * t, zz = 1.6 - .8 * t;
      for (const s of [-1, 1]) seg(top, [xr, y, s * zz], [xf, y, s * (1.1 - .3 * t)], .55, .55, W); b(top, .5, .5, 2 * zz + .4, W, xr, y, 0); b(top, .5, .5, 2.4, W, xf, y, 0); }
    for (const s of [-1, 1]) { seg(top, [rx0 + 1.2, 4, s * 1.5], [fx - .2, 9.5, s * 1.05], .4, .4, W); seg(top, [-3.6, 9.5, s * 1.3], [fx - .3, 17.5, s * 1], .4, .4, W); }
    // black ladder flights + landings up inside the tower
    for (let y = 4.4, k = 0; y < H - 1.5; y += 1.7, k++) { const x = -1.2 + (y / H) * 1.2; seg(top, [x - .9, y, (k % 2 ? .45 : -.45)], [x + .7, y + 1.7, (k % 2 ? .45 : -.45)], .32, .08, DK, false); b(top, 1, .06, 1.4, 0x3a3c3e, x + .9, y + 1.7, 0, false); }
    // mid-tower platform with railing, operator cab on the boom side, yellow cabinet on the rear leg
    b(top, 9, .35, 3.6, W, 0, 17.3, 0); for (const s of [-1, 1]) { b(top, 9, .05, .05, W, 0, 18.4, s * 1.8, false); for (let x = -4.4; x <= 4.4; x += 1.1) b(top, .05, 1.1, .05, W, x, 17.9, s * 1.8, false); }
    b(top, 3, 2.5, 2.6, 0x9aa0a5, 4.6, 18.8, -.3); b(top, .06, 1.2, 2.3, 0x24323c, 6.12, 19.3, -.3, false); b(top, 2.6, 1.1, .06, 0x24323c, 4.6, 19.3, -1.62, false); b(top, 3.2, .2, 2.8, 0x6f7479, 4.6, 20.1, -.3, false);
    b(top, 1.3, 2.2, 1.8, Y, -4.2, 13.2, 0); b(top, 1.6, .8, 1.4, 0x9aa0a5, -2.6, 20.4, 0);
    // tower head: railed platform, big rope sheave, light rig
    b(top, 3.6, .35, 3.2, W, .6, H + .2, 0); for (const [x, z] of [[-1.1, -1.5], [2.3, -1.5], [-1.1, 1.5], [2.3, 1.5], [.6, -1.5], [.6, 1.5]]) b(top, .06, 1.2, .06, W, x, H + .9, z, false);
    for (const s of [-1, 1]) b(top, 3.5, .06, .06, W, .6, H + 1.5, s * 1.5, false); b(top, .06, .06, 3, W, -1.1, H + 1.5, 0, false);
    b(top, 1.6, 3.2, 1.3, W, 1.3, H - 1.4, 0); { const sh = cyl(top, 1.3, 1.3, .45, W, 1.9, H - .3, 0, 20); sh.rotation.x = Math.PI / 2; const hb = cyl(top, .35, .35, .6, 0x3a3c3e, 1.9, H - .3, 0, 10); hb.rotation.x = Math.PI / 2; }
    for (const [y, x] of [[H + .6, 2.4], [24, -2.2], [12, 2.3]]) { const fl = b(top, .5, .4, .7, 0x3a3e42, x, y, -1.1, false); b(top, .04, .3, .55, new THREE.MeshLambertMaterial({ color: 0xfff6d8, emissive: 0x8a7f55 }), x + .27, y, -1.1, false); }
    // --- yellow lattice boom from the front column, luffing cylinder, wire ropes to the tower head
    const pivX = 2.6, pivY = 8.8, BLn = 46, ang = .95, ca = Math.cos(ang), sa = Math.sin(ang);
    for (const s of [-1, 1]) b(top, .8, 1.4, .3, W, pivX - .2, pivY, s * 1.3);
    const bm = latTruss(top, BLn, 2.4, Y, 2.2, .45); aim(bm, pivX, pivY, 0, ca, sa, 0);
    const tipX = pivX + ca * BLn, tipY = pivY + sa * BLn;
    { const hd = cyl(top, .7, .7, .9, Y, tipX + .3, tipY + .2, 0, 14); hd.rotation.x = Math.PI / 2; }
    { const f0 = [5.2, 3.8, 0], bx = pivX + ca * 13, by = pivY + sa * 13, mx = f0[0] + (bx - f0[0]) * .55, my = f0[1] + (by - f0[1]) * .55;
      b(top, 1.2, 1, 1.6, GR, 5.2, 3.6, 0); seg(top, f0, [mx, my, 0], .9, .9, Y); seg(top, [mx, my, 0], [bx, by, 0], .42, .42, 0xc9cdd0); b(top, .8, .8, 1.2, Y, bx, by, 0); }
    { const pts = []; for (const z of [-.5, 0, .5]) pts.push(new THREE.Vector3(1.9, H + .9, z), new THREE.Vector3(tipX, tipY + .4, z * .4));
      const rl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lineMat(0x2a2a2a)); top.add(rl); }
    const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(tipX, tipY, 0), new THREE.Vector3(tipX, 0, 0)]), lineMat(0x222222)); top.add(rope);
    const sp = new THREE.Group(); top.add(sp); b(sp, 6, .5, 2.4, Y, 0, 0, 0); b(sp, 6, .5, .3, Y, 0, .2, 1.1); b(sp, 6, .5, .3, Y, 0, .2, -1.1); b(sp, 1.2, 1.2, 1.2, 0x333333, 0, 1.2, 0);
    // swing between the ship's open hold (south) and a container truck on the deck (west), lift and lower
    anim.push(t => { const c = (t * .03) % 1, s = .5 - .5 * Math.cos(c * Math.PI * 2); top.rotation.y = -Math.PI / 2 - s * Math.PI / 2;
      const yy = -3.65 + 3.4 + 4 + 12 * Math.abs(Math.sin(c * Math.PI * 2)); sp.position.set(tipX, yy, 0); const p = rope.geometry.attributes.position; p.setXYZ(1, tipX, yy + 1.4, 0); p.needsUpdate = true; });
  }

  /* ---------- trucks: open-top WAN HAI containers of wood chips, Chenglong wood-chip trucks, Thaco box truck ---------- */
  const tractor = (g, col, zf) => { b(g, 2.5, 2.8, 2.3, col, 0, 2.35, zf + 1.15); b(g, 2.3, 1, .06, 0x1f2a33, 0, 2.95, zf - .01); b(g, 2.55, .45, .5, 0x333638, 0, .85, zf + .15);
    for (const z of [zf + 1.2, zf + 4.4, zf + 5.7]) for (const s of [-1, 1]) { const w = cyl(g, .52, .52, .4, 0x1b1c1e, s * 1.05, .52, z, 12); w.rotation.z = Math.PI / 2; } b(g, 1.2, .5, 5.5, 0x2a2c2e, 0, 1, zf + 3.6); };
  const chipTop = (g, w, l, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, l, 10, 1, false, -Math.PI / 2, Math.PI), L(0xc8a46a)); m.rotation.x = Math.PI / 2; m.scale.set(1, 1, .35); m.position.set(0, y, z); g.add(m); };
  const whT = tex(512, 96, (c, w, h) => { c.fillStyle = "#3a6db0"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; for (let x = 6; x < w; x += 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = "#fff"; c.font = `800 46px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("WAN HAI", w / 2, h / 2 + 2); });
  const contTruck = (x, z, hdg, cabC = 0xf0c81e, chips = true) => { const g = G(x, z, -hdg); tractor(g, cabC, -9.2);
    b(g, 2.3, .3, 12.4, 0x2a2c2e, 0, 1.15, 1.5); for (const z2 of [5.6, 6.9]) for (const s of [-1, 1]) { const w = cyl(g, .52, .52, .4, 0x1b1c1e, s * 1.05, .52, z2, 12); w.rotation.z = Math.PI / 2; }
    b(g, 2.44, 2.5, 12.2, 0x3a6db0, 0, 2.55, 1.5); for (const s of [-1, 1]) plane(g, 12.1, 2.4, whT, s * 1.23, 2.55, 1.5, s * Math.PI / 2, false);
    if (chips) b(g, 2.3, .1, 12, 0xc8a46a, 0, 3.75, 1.5, false); else b(g, 2.3, .1, 12, 0x7a2a22, 0, 3.75, 1.5, false); return g; };
  const chenglong = (x, z, hdg) => { const g = G(x, z, -hdg); tractor(g, 0xeef0f0, -9.2); b(g, 2.6, .25, .06, 0x2a7ab8, 0, 3.4, -9.25, false);
    b(g, 2.5, 2.7, 11.6, 0x8b9196, 0, 2.6, 1.6); for (let k = -5; k <= 5; k++) for (const s of [-1, 1]) b(g, .08, 2.7, .1, 0x6b7176, s * 1.27, 2.6, 1.6 + k * 1.1, false);
    chipTop(g, 2.5, 11.4, 3.95, 1.6); for (const z2 of [5.4, 6.7]) for (const s of [-1, 1]) { const w = cyl(g, .52, .52, .4, 0x1b1c1e, s * 1.05, .52, z2, 12); w.rotation.z = Math.PI / 2; } return g; };
  const thaco = (x, z, hdg) => { const g = G(x, z, -hdg); b(g, 1.9, 1.9, 1.6, 0xe9e9e6, 0, 1.55, -2.6); b(g, 1.8, .8, .06, 0x2b3a44, 0, 1.9, -3.41);
    b(g, 2.1, 2.2, 4.2, 0xb8bcbe, 0, 1.9, .6); b(g, 2.12, .5, 4.2, 0x3a3e42, 0, 3.15, .6); for (const z2 of [-2.4, 1.8]) for (const s of [-1, 1]) { const w = cyl(g, .38, .38, .3, 0x1b1c1e, s * .9, .38, z2, 10); w.rotation.z = Math.PI / 2; } return g; };
  const E = Math.PI / 2, Wd = -Math.PI / 2;
  contTruck(90, -933, Wd); contTruck(100, -906, Wd, 0xf0c81e, false); contTruck(40, -909, Wd, 0xeeeeea);   /* lanes to the ships at z -918..-925 (Bến 5 vạn) and -928..-936 (Bến 3 vạn) kept clear for the moving trucks */
  chenglong(70, -903, Wd); chenglong(-5, -936, E); chenglong(-195, -930, Wd);
  thaco(-4, -907, Wd);

  /* ---------- blue conveyor ship-loader with a truck tipping ramp and hopper (ảnh 2, 3) ---------- */
  { const BL = 0x2f62b8, g = G(0, 0, 0);
    const p0 = [38, -914, 5], p1 = [70, -960, 21];                                  // hopper end -> over the hold of ORIENTAL BREEZE
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], dy = p1[2] - p0[2], len = Math.hypot(dx, dz, dy);
    const cv = truss(g, len, 1.8, BL, 1.8); aim(cv, p0[0], p0[2], -p0[1], dx, dy, -dz);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(1.4, len, .25), L(0xc8a46a)); belt.position.set(0, len / 2, 0); belt.rotation.z = 0; cv.add(belt); belt.position.z = 0; belt.translateX(0);
    { const tw = truss(g, 17, 3, BL, 1.6); const t = .72; aim(tw, p0[0] + dx * t, 0, -(p0[1] + dz * t), 0, 1, 0);
      const tw2 = truss(g, 9, 2, BL, 1.5); aim(tw2, p0[0] + dx * .38 + 2, 0, -(p0[1] + dz * .38), 0, 1, 0); }
    const ch = cyl(g, .9, .6, 6, BL, p1[0] + 1, p1[2] - 3.5, -p1[1], 10);                // downspout into the hold
    b(g, 6, 3, 6, BL, 36, 4.5, 912); for (const [ax, az] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) b(g, .4, 3.2, .4, BL, 36 + ax, 1.6, 912 + az);
    // tipping ramp: platform tilted nose up with a dump truck on it, discharging chips into the hopper
    const rp = new THREE.Group(); rp.position.copy(V3(22, .4, -912)); rp.rotation.z = -.32; scene.add(rp);
    b(rp, 16, .5, 3.6, 0x4c5156, -7, 0, 0); for (const s of [-1, 1]) b(rp, 16, 1.0, .25, 0x2f62b8, -7, .6, s * 1.9);
    const tr = VEH.sinoDump(); tr.g.rotation.y = Math.PI / 2; tr.g.position.set(-8, .3, 0); rp.add(tr.g);
    const pile = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 14), L(0xc8a46a)); pile.position.copy(V3(33, 6.6, -912)); scene.add(pile);
    b(g, 22, .6, 1.4, BL, 54, 1.0, 940);                                              // feeder conveyor along the deck
  }

  /* ---------- crawler cranes with grabs (orange; a tall red one by the west coaster) ---------- */
  /* (v130, ảnh ledat) crawler cranes: Sany SCC (yellow house, red lattice boom, black counterweight stack) and old Hitachi KH
     (yellow-rust house with hazard stripes, black lattice boom, rusty gantry). Track shoes, idlers, A-frame gantry with pendants, boom head sheaves. */
  const shoeT = tex(128, 32, (c, w, h) => { c.fillStyle = "#2a2b2d"; c.fillRect(0, 0, w, h); c.fillStyle = "#3d3f42"; for (let x = 0; x < w; x += 10) c.fillRect(x, 0, 6, h); });
  shoeT.wrapS = THREE.RepeatWrapping; shoeT.repeat.set(5, 1);
  const houseT = {};
  const house = (st) => houseT[st] || (houseT[st] = tex(256, 128, (c, w, h) => { const sany = st === "sany";
    c.fillStyle = sany ? "#f0b81c" : "#d9a020"; c.fillRect(0, 0, w, h);
    if (!sany) { for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,60,20,${Math.random() * .35})`; c.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 30, 4 + Math.random() * 20); }
      for (let x = -40; x < w; x += 28) { c.fillStyle = "#c8322b"; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 14, h); c.lineTo(x + 34, h - 26); c.lineTo(x + 20, h - 26); c.fill(); c.fillStyle = "#f0c020"; } }
    c.fillStyle = "rgba(0,0,0,.35)"; for (let x = 16; x < 90; x += 8) c.fillRect(x, 24, 4, 40);
    c.fillStyle = "#1a1a1a"; c.font = `900 ${sany ? 30 : 34}px ${F}`; c.textAlign = "center"; c.fillText(sany ? "SANY" : "HITACHI", w * .62, 62);
    if (sany) { c.font = `700 14px ${F}`; c.fillText("SCC1800A", w * .3, 100); } }));
  const crawler = (x, z, rot, col, colD, BL, ang, phase, swing) => { const g = G(x, z, rot), sany = col === 0xc8202a, st = sany ? "sany" : "hitachi";
    const boomC = sany ? 0xd8262a : 0x2a2b2d, bodyC = sany ? 0xf0b81c : 0xd9a020, frameC = sany ? 0xd8262a : 0x8a4a28;
    // lower: carbody + 2 crawler tracks with shoes, idlers, rollers
    b(g, 2.6, .8, 3.0, 0x2a2c2e, 0, 1.25, 0);
    for (const s of [-1.75, 1.75]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.15, .95), [new THREE.MeshLambertMaterial({ map: shoeT }), new THREE.MeshLambertMaterial({ map: shoeT }), new THREE.MeshLambertMaterial({ map: shoeT }), new THREE.MeshLambertMaterial({ map: shoeT }), L(0x26272a), L(0x26272a)]);
      tr.position.set(0, .58, s); tr.castShadow = true; g.add(tr);
      for (const dx of [-3.1, 3.1]) { const w = cyl(g, .55, .55, 1.0, 0x1e1f21, dx, .58, s, 14); w.rotation.x = Math.PI / 2; }
      b(g, 5.4, .3, .1, 0x3a3c3e, 0, .8, s + Math.sign(s) * .5); }
    const up = new THREE.Group(); up.position.y = 1.7; g.add(up);
    // house with printed side panels, roof, counterweight
    const hm = new THREE.MeshLambertMaterial({ map: house(st) });
    const hb = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.4, 3.0), [L(bodyC), L(bodyC), L(bodyC), L(0x3a3c3e), hm, hm]); hb.position.set(-1.1, 1.2, 0); hb.castShadow = true; up.add(hb);
    b(up, 5.3, .12, 3.1, sany ? 0x2a2b2d : 0xb8881a, -1.1, 2.46, 0);
    for (let k = 0; k < (sany ? 4 : 2); k++) b(up, 1.3, .55, 3.4, sany ? 0x1e1f21 : 0x7a4a2a, -4.4, .35 + k * .58, 0);   // counterweight slabs
    // cab (front right) with glass, step and railing
    b(up, 1.6, 1.9, 1.15, bodyC, 1.45, 1.3, 1.15); const ws = b(up, .06, 1.1, .95, 0x2b3a44, 2.27, 1.6, 1.15); ws.rotation.z = .12; b(up, 1.3, .06, .9, 0x2b3a44, 1.45, 2.27, 1.15);
    b(up, .06, .9, .9, 0x2b3a44, 1.45, 1.65, 1.73);
    for (const xx of [-3, -1.5, 0]) b(up, .05, .8, .05, 0xe0e0dc, xx, 2.9, -1.5, false); b(up, 3.2, .05, .05, 0xe0e0dc, -1.5, 3.3, -1.5, false);
    // A-frame gantry and boom foot
    const leg1 = b(up, .22, 4.2, .22, frameC, -2.0, 4.3, -1.0); leg1.rotation.z = .35; const leg2 = b(up, .22, 4.2, .22, frameC, -2.0, 4.3, 1.0); leg2.rotation.z = .35;
    const leg3 = b(up, .22, 3.6, .22, frameC, -.4, 4.0, -1.0); leg3.rotation.z = -.25; const leg4 = b(up, .22, 3.6, .22, frameC, -.4, 4.0, 1.0); leg4.rotation.z = -.25;
    b(up, .4, .4, 2.4, frameC, -1.3, 6.2, 0); cyl(up, .45, .45, 2.0, 0x555555, -1.3, 6.2, 0, 10).rotation.x = Math.PI / 2;
    b(up, .9, .7, 2.0, boomC, 1.2, 2.3, 0);
    // boom: tapered lattice, head with sheaves
    const bm = latTruss(up, BL, 1.5, boomC, 1.6, .55); aim(bm, 1.2, 2.3, 0, Math.cos(ang), Math.sin(ang), 0);
    const tipX = 1.2 + Math.cos(ang) * BL, tipY = 2.3 + Math.sin(ang) * BL;
    const hd = b(up, 1.4, .6, .9, boomC, tipX - .2, tipY, 0); hd.rotation.z = ang - Math.PI / 2 + Math.PI / 2;
    for (const dz of [-.25, .25]) { const sv = cyl(up, .45, .45, .12, 0x6a6d70, tipX + .3, tipY - .1, dz, 12); sv.rotation.x = Math.PI / 2; }
    // pendants: gantry top -> boom head (two lines), hoist from drum
    const lm = lineMat(0x2a2a2a); for (const dz of [-.4, .4]) up.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.3, 6.3, dz), new THREE.Vector3(tipX - .3, tipY + .2, dz * .6)]), lm));
    if (sany) { const jib = b(up, 1.4, .5, .5, boomC, -1.3, 6.7, 0); }
    const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(tipX + .3, tipY - .3, 0), new THREE.Vector3(tipX + .3, 5, 0)]), lineMat(0x222222)); up.add(rope);
    const gr = grab(up, sany ? 0x2a2b2d : 0x6b6e70); gr.scale.setScalar(.8);
    anim.push(t => { const c = (t * .04 + phase) % 1; up.rotation.y = swing * Math.sin(c * Math.PI * 2); const yH = 4 + 7 * Math.abs(Math.cos(c * Math.PI * 2)); gr.position.set(tipX + .3, yH, 0);
      const p = rope.geometry.attributes.position; p.setXYZ(1, tipX + .3, yH + 1.5, 0); p.needsUpdate = true; });
    return g; };
  crawler(22, -930, -Math.PI / 2, 0xd45a2a, 0xa8431f, 28, .7, 0, .6); crawler(70, -930, -Math.PI / 2, 0xd45a2a, 0xa8431f, 28, .7, .5, .6);
  crawler(80, -897, Math.PI / 2, 0xd45a2a, 0xa8431f, 18, 1.0, .2, .4);                   // (v84) moved from the site hut (tug berth, no cargo work there) to the east end of the 1st small ship
  crawler(-205, -924, Math.PI / 2, 0xc8202a, 0x9a1820, 38, 1.15, .3, .5);               // tall red crawler crane at the west coaster

  /* ---------- (v71) Bến 3 vạn: 2 cẩu bánh xích bốc đá xuống tàu, xe ben đổ đá thành đống bên cạnh ---------- */
  crawler(-158, -920.5, Math.PI / 2, 0xd45a2a, 0xa8431f, 22, .9, .15, .55);             // boom north, over the hold of CAM RANH 09
  crawler(-108, -941, -Math.PI / 2, 0xc8202a, 0x9a1820, 28, .75, .6, .55);              // boom south, over CAM RANH STAR
  const stoneM = STONE.flatMat("12"), stoneM2 = STONE.flatMat("34");
  let spN = 40; const stonePile = (x, z, r, h) => { scene.add(STONE.pile(x, z, r * 1.05, h, 1.15, 0x8f8f8d, spN % 3 ? "12" : "34", spN++)); };   // (v130) stone.js heap
  // tipping dump truck: cab + chassis, tub hinged at the rear and raised by a ram, stone pouring out the open tailgate
  const tipper = (x, z, hdg, cabC, tubC, tip, ph) => { const g = G(x, z, -hdg); tractor(g, cabC, -8.6);
    b(g, 1.3, .4, 11, 0x2a2c2e, 0, 1.05, -.6); for (const z2 of [3.4, 4.8]) for (const s of [-1, 1]) { const w = cyl(g, .55, .55, .45, 0x1b1c1e, s * 1.05, .55, z2, 12); w.rotation.z = Math.PI / 2; }
    b(g, 2.5, .2, .9, 0x2a2c2e, 0, 1.15, 5.4);                                                  // rear hinge beam
    const tub = new THREE.Group(); tub.position.set(0, 1.6, 5.4); g.add(tub);
    b(tub, 2.5, .25, 9.2, tubC, 0, .12, -4.6); for (const s of [-1, 1]) b(tub, .14, 2.0, 9.2, tubC, s * 1.2, 1.1, -4.6); b(tub, 2.5, 2.3, .2, tubC, 0, 1.2, -9.2); b(tub, 2.5, .4, 1.4, tubC, 0, 2.3, -9.8);
    for (const z2 of [-1.5, -4, -6.5]) for (const s of [-1, 1]) b(tub, .08, 2, .25, 0x2a2c2e, s * 1.28, 1.1, z2, false);
    const gate = b(tub, 2.4, 1.9, .14, tubC, 0, .2, .55); gate.rotation.x = -.9;             // tailgate swung open
    const rest = new THREE.Group(); tub.add(rest); b(rest, 2.2, .6, 3.6, stoneM, 0, .5, -7.0, false);   // stone still sliding in the tub
    const ram = new THREE.Group(); g.add(ram); const rc = cyl(ram, .14, .14, 1, 0x9aa1a6, 0, .5, 0, 8); const rc2 = cyl(ram, .22, .22, .6, 0x4a5156, 0, .3, 0, 8);
    const flow = []; for (let k = 0; k < 10; k++) { const o = b(g, .3 + R() * .3, .25, .3 + R() * .3, k % 2 ? stoneM : stoneM2, (R() - .5) * 1.6, 1, 6, false); flow.push([o, R()]); }
    anim.push(t => { const c = .5 + .5 * Math.sin(t * .12 + ph), th = tip * (.82 + .18 * c); tub.rotation.x = th;
      const fx = 1.6 + .2 * Math.cos(th) + 8.6 * Math.sin(th), fz = 5.4 - 8.6 * Math.cos(th);   // tub front underside, where the ram pushes
      ram.position.set(0, 1.2, -2.2); const dy = fx - 1.2, dz = fz + 2.2, ln = Math.hypot(dy, dz); ram.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, dy, dz).normalize()); rc.scale.y = ln; rc.position.y = ln / 2;
      for (const [o, p] of flow) { const u = (t * .9 + p * 3) % 1; o.position.y = 1.4 - u * 1.2; o.position.z = 6.1 + u * 1.3; o.rotation.x = u * 4; } });
    return g; };
  stonePile(-145.5, -920.5, 4.6, 3.4); tipper(-134.5, -920.5, E, 0xd8341f, 0x4c5a3a, .72, 0);
  stonePile(-100, -920.5, 4.2, 3.0); tipper(-110.8, -920.5, Wd, 0xeef0f0, 0x3a6db0, .62, 2);
  stonePile(-124.5, -941, 4.4, 3.2); tipper(-134.6, -941, Wd, 0xb3261e, 0x5a5f63, .68, 4);
  // (v77) Bến 5 vạn, mặt bắc: cẩu bờ bánh xích bốc đá xuống 2 tàu nhỏ màu xanh, xe ben đổ đá thành đống bên cạnh cẩu
  crawler(44, -897, Math.PI / 2, 0xd45a2a, 0xa8431f, 22, .9, .35, .5);   stonePile(55.5, -897, 4.2, 3.0); tipper(66.5, -897, E, 0xeef0f0, 0x3a6db0, .66, 1);
  stonePile(31, -897.5, 3.8, 2.7); tipper(20, -897.5, Wd, 0xd8341f, 0x4c5a3a, .6, 3);
  crawler(128, -897, Math.PI / 2, 0xc8202a, 0x9a1820, 24, .85, .8, .5); stonePile(139.5, -897, 4.4, 3.2); tipper(150.5, -897, E, 0xb3261e, 0x5a5f63, .7, 5);
  stonePile(115.5, -897.5, 3.6, 2.6); tipper(104.5, -897.5, Wd, 0xf0c81e, 0x4a5a6a, .64, 2.5);

  /* ---------- (v83) văn phòng hiện trường: container 40ft mở mặt trước, đặt ngang hàng Chòi Taluy; bàn làm việc, ghế, bảng kế hoạch, máy lạnh ---------- */
  { const g = G(-24, -896.5, 0), Lc = 12.2, Dc = 2.44, Hc = 2.6;
    const ct = tex(256, 64, (c, w, h) => { c.fillStyle = "#2f7d4f"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(x, 0, 2, h); c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(x + 3, 0, 2, h); } c.fillStyle = "#fff"; c.font = `800 18px ${F}`; c.fillText("CCR", 14, 40); });
    const cm = new THREE.MeshLambertMaterial({ map: ct });
    b(g, Lc, Hc, .08, cm, 0, Hc / 2 + .15, -Dc / 2); for (const e of [-1, 1]) b(g, .08, Hc, Dc, cm, e * Lc / 2, Hc / 2 + .15, 0);
    b(g, Lc + .1, .12, Dc + .1, 0x2a6a42, 0, Hc + .2, 0); b(g, Lc, .15, Dc, 0x6b6e70, 0, .08, 0); b(g, Lc - .2, .04, Dc - .1, 0xc9b48a, 0, .17, 0, false);   // roof, base, wood floor
    for (const x of [-Lc / 2, Lc / 2]) for (const y of [.2, Hc + .1]) b(g, .2, .2, .2, 0x8a6a2a, x, y, Dc / 2);                                          // corner castings
    b(g, Lc, .25, .12, 0x2a6a42, 0, Hc + .03, Dc / 2);                                                                                                  // top rail over the opening
    for (const e of [-1, 1]) { const dr = b(g, Lc * .24, Hc - .1, .06, cm, e * (Lc / 2 - Lc * .12) + e * .9, Hc / 2 + .15, Dc / 2 + 1.2); dr.rotation.y = e * 1.2; }   // front doors folded open
    const aw = b(g, Lc - .6, .06, 2.2, 0xf2f2ee, 0, Hc + .05, Dc / 2 + 1.0); aw.rotation.x = .12; for (const x of [-Lc / 2 + .6, 0, Lc / 2 - .6]) b(g, .08, Hc - .1, .08, 0xb8bcbe, x, (Hc - .1) / 2, Dc / 2 + 2.0);   // awning on posts
    // inside: L desk with 2 monitors, office chairs, filing cabinet, whiteboard with the shipping plan, wall AC
    b(g, 4, .06, .8, 0xc9a77a, -2.5, .95, -.6); for (const x of [-4.3, -.7]) b(g, .06, .8, .7, 0x555555, x, .55, -.6); for (const x of [-3.4, -2]) { b(g, .55, .35, .04, 0x1b1d1f, x, 1.2, -.85); }
    for (const x of [-3.2, -1.6]) { b(g, .5, .08, .5, 0x22262a, x, .6, .1); b(g, .5, .5, .06, 0x22262a, x, .9, .35); cyl(g, .04, .04, .5, 0x777777, x, .35, .1, 6); }
    b(g, .9, 1.4, .5, 0x9aa2a8, 4.6, .87, -.9); b(g, 2.6, .06, 1, 0xd8d5cc, 1.8, .85, -.5); for (const x of [.7, 2.9]) b(g, .06, .7, .9, 0x555555, x, .5, -.5);
    const wb = tex(256, 128, (c, w, h) => { c.fillStyle = "#fbfbf8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#999"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = "#1d4f8f"; c.font = `800 16px ${F}`; c.fillText("KẾ HOẠCH TÀU – CA NGÀY", 12, 24);
      c.strokeStyle = "#b0b0b0"; c.lineWidth = 1; for (let y = 36; y < h - 8; y += 14) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); } c.fillStyle = "#c8202a"; c.font = `600 12px ${F}`; c.fillText("Bến 5 vạn: CAM RANH 09 – đá 1x2", 12, 60); c.fillText("Bến 3 vạn: dăm gỗ – 2 ca", 12, 88); });
    plane(g, 1.9, .95, wb, 1.8, 1.75, -Dc / 2 + .06, 0, false);
    b(g, .9, .3, .22, 0xf4f4f0, -4.6, 2.2, -Dc / 2 + .15);
    b(g, .8, .7, .4, 0xe9e9e4, -Lc / 2 - .35, .5, -.4);                                                                                                // outdoor AC unit
    // standing table outside with drawings, two plastic chairs
    b(g, 1.6, .06, .9, 0xeeeeea, 1.5, 1.05, 3.4); for (const [x, z] of [[.8, 3], [2.2, 3], [.8, 3.8], [2.2, 3.8]]) b(g, .05, 1.05, .05, 0x777777, x, .52, z, false);
    b(g, 1.1, .01, .7, 0xdfe8f2, 1.5, 1.09, 3.4, false); b(g, .5, .5, .5, 0x2f6fb8, -2, .25, 3.8); b(g, .5, .5, .5, 0x2f6fb8, -1, .25, 4.1); }
  /* ---------- blue corrugated site hut with the safety slogan, motorbikes, workers (ảnh 4) ---------- */
  { const g = G(-62, -896.5, 0), ct = tex(256, 128, (c, w, h) => { c.fillStyle = "#5f93c6"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x, 0, 3, h); c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x + 4, 0, 2, h); } });
    const m = new THREE.MeshLambertMaterial({ map: ct }); b(g, 6.5, 2.8, 3.4, m, 0, 1.4, 0); b(g, 6.9, .15, 3.8, 0x8a8f94, 0, 2.88, 0);
    b(g, 1.1, 2.1, .06, 0x6a9acb, -1.5, 1.05, 1.72); b(g, 1.5, .9, .06, 0x2b3a44, 1.2, 1.6, 1.72); const aw = b(g, 1.9, .06, .9, 0xb8bcbe, 1.2, 2.25, 2.1); aw.rotation.x = .3;
    const sl = tex(1024, 96, (c, w, h) => { c.fillStyle = "#2a8fd0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#fff"; c.font = `800 34px ${F}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("AN TOÀN TRONG LAO ĐỘNG SẢN XUẤT LÀ TRÁCH NHIỆM CỦA MỌI NGƯỜI", w / 2, h / 2 + 2, w - 24); });
    b(g, 7.4, .9, .12, 0x2a8fd0, 0, 3.4, 1.0); plane(g, 7.3, .85, sl, 0, 3.4, 1.07, 0, false); for (const dx of [-3, 3]) b(g, .1, .7, .1, 0x8a8f94, dx, 3.0, 1.0, false);
    plane(g, 7.3, .85, sl, 0, 3.4, .93, Math.PI, false); }
  const moto = (x, z, rot, c) => G(x, z, rot).add(SCOOTER.make(SCOOTER.tone(c)));
  const mc = [0x1c1c1c, 0xb3261e, 0x2a2a2a, 0x24508f, 0xd8d8d2, 0x1c1c1c, 0x6b3a2a, 0x2a2a2a, 0x1c1c1c];
  for (let k = 0; k < 9; k++) moto(-67.5 + k * 1.1 + (k > 5 ? 6 : 0), -900.2 - (k > 5 ? 0 : (k % 2) * .4), .25 + (R() - .5) * .3, mc[k]);
  let wk = 0; const worker = (x, z, crouch) => { placeWorker(x, z, R() * 6, crouch ? 1 : [0, 2, 3][wk % 3], wk++); };   // (v169) full crew model (t3d-main placeWorker)
  const workerOld = (x, z, crouch) => { const g = G(x, z, R() * 6); b(g, .48, crouch ? .5 : .75, .32, 0xff7a1a, 0, crouch ? .7 : 1.15, 0); b(g, .42, crouch ? .4 : .8, .28, 0xff7a1a, 0, crouch ? .25 : .4, 0);
    b(g, .5, .06, .34, 0xd8e0e0, 0, crouch ? .8 : 1.2, 0, false); const h = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), L(0xc69373)); h.position.y = crouch ? 1.15 : 1.65; g.add(h);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), L(0xf4f4f0)); hat.position.y = crouch ? 1.22 : 1.72; g.add(hat); };
  for (const [x, z, c] of [[-57, -899.5, 1], [-55.8, -900.2, 0], [-64, -899.6, 0], [92, -929, 0], [96, -937.5, 0], [100, -938, 0], [26, -907.5, 0], [30, -909, 0], [64, -936, 0], [-152, -927, 0], [-118, -925, 0], [-140, -944.5, 0], [-200, -918, 0], [-210, -919, 1], [150, -941, 0]]) worker(x, z, c);
  // trụ đèn cao áp beside Chòi Taluy (ảnh DJI_0739): galvanised pole at the quay edge, level with the middle of the hut; 4 floodlights facing 4 ways + 4 cameras on top
  { const g = G(-67, -894.8, 0), GV = 0xa9b1b6;
    b(g, .9, .5, .9, 0x8a8d88, 0, .25, 0); cyl(g, .22, .36, 16, GV, 0, 8.5, 0, 12); b(g, .7, 1.1, .45, 0x9aa1a6, .5, .75, .5);   // footing, pole, grey cabinet at the base
    b(g, 2.6, .14, .14, GV, 0, 16.2, 0); b(g, .14, .14, 2.6, GV, 0, 16.2, 0); cyl(g, .5, .5, .15, GV, 0, 16.6, 0, 12);
    const lampM = new THREE.MeshLambertMaterial({ color: 0xfff6d8, emissive: 0x8a7f55 });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), l = new THREE.Group(); l.position.set(ca * 1.2, 16.25, sa * 1.2); l.rotation.y = -a; g.add(l);
      b(l, .35, .6, .75, 0x4a5156, .1, -.1, 0); const lens = b(l, .04, .5, .65, lampM, .3, -.1, 0, false); l.rotation.z = -.35;
      const cm = new THREE.Group(); cm.position.set(Math.cos(a + Math.PI / 4) * .45, 16.95, Math.sin(a + Math.PI / 4) * .45); cm.rotation.y = -(a + Math.PI / 4); g.add(cm);   // camera between the lamps
      b(cm, .1, .3, .1, GV, 0, -.15, 0, false); b(cm, .55, .22, .22, 0xf2f2ee, .2, 0, 0, false); b(cm, .04, .14, .14, 0x1a1a1a, .48, 0, 0, false); b(cm, .6, .04, .3, 0xf2f2ee, .2, .13, 0, false); }
    cyl(g, .06, .06, 1.4, GV, 0, 17.4, 0, 6); }   // lightning rod
  // navigation buoy (v178, ledat: middle of the water east of the approach, between the shore, the tugs and Bến 5 vạn)
  { const g = G(40, -822, 0); cyl(g, 1.1, 1.3, 2.2, 0xf2c218, 0, -.3, 0, 12); const c = new THREE.Mesh(new THREE.ConeGeometry(.6, 2.4, 10), L(0xf2c218)); c.position.y = 1.9; g.add(c); b(g, .4, .4, .4, 0x222222, 0, 3.2, 0); }
  /* ---------- 2 trụ đèn trắng ở 2 đầu bến (3 vạn phía tây, 5 vạn phía đông): tháp lattice trắng, vành đèn cao áp + camera trên đỉnh ---------- */
  const mastHead = (x, z) => { const g = G(x, z, 0), WH = 0xf4f4f0, H = 26;
    b(g, 2.6, .6, 2.6, 0x9a9a94, 0, .3, 0); b(g, .8, 1.2, .5, 0xd8dcdc, 1.6, .6, 0);
    const tw = truss(g, H, 1.4, WH, 1.4); tw.position.y = .6;
    for (const y of [5, 11, 17, 23]) b(g, 1.5, .1, 1.5, WH, 0, y, 0, false);
    const ry = H + .6; cyl(g, 1.6, 1.6, .25, WH, 0, ry, 0, 16); cyl(g, 1.7, 1.7, .5, 0xdedede, 0, ry + .5, 0, 16).material = new THREE.MeshLambertMaterial({ color: WH, wireframe: true });
    const lampM = new THREE.MeshLambertMaterial({ color: 0xfff6d8, emissive: 0x9a8f60 });
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, l = new THREE.Group(); l.position.set(Math.cos(a) * 1.8, ry + .9, Math.sin(a) * 1.8); l.rotation.y = -a; g.add(l);
      const hh = new THREE.Group(); hh.rotation.z = -.45; l.add(hh); b(hh, .45, .75, .9, 0x4a5156, 0, 0, 0); b(hh, .05, .62, .78, lampM, .25, 0, 0, false); }
    for (let k = 0; k < 2; k++) { const a = k * Math.PI + Math.PI / 8, cm = new THREE.Group(); cm.position.set(Math.cos(a) * 1.2, ry + 2.2, Math.sin(a) * 1.2); cm.rotation.y = -a; g.add(cm);
      b(cm, .1, .5, .1, WH, 0, -.25, 0, false); b(cm, .6, .25, .25, 0xf2f2ee, .25, 0, 0, false); b(cm, .05, .16, .16, 0x1a1a1a, .56, 0, 0, false); }
    cyl(g, .07, .07, 2.2, WH, 0, ry + 2.6, 0, 6); return g; };
  mastHead(xW + 3.5, (zNW + zS) / 2); mastHead(xE - 3.5, (zNE + zS) / 2);

  /* ---------- (v171, ảnh ledat) cẩu Liebherr vàng ở Bến 3 vạn: cẩu trụ cố định. Trụ tròn vàng loang gỉ (cửa + giấy dán ở chân), vành xoay tối có đèn pha,
     cột thép vuông phía trên với nhà tời + máy lạnh, tang tời; cần dạng hộp vàng thuôn (chữ CAM RANH PORT, giá đèn trên lưng), puly đầu cần,
     xi lanh nâng cần vàng/cần piston xám; 4 sợi cáp xuống móc + khung treo thùng ---------- */
  { const g = G(-176, -939.5, 0), Y = 0xf0b91e, YD = 0xc99a18;
    const seg = (par, p0, p1, w, d, c, sh = true) => { const a = new THREE.Vector3(...p0), e = new THREE.Vector3(...p1), m = b(par, w, a.distanceTo(e), d, c, 0, 0, 0, sh);
      m.position.copy(a).add(e).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.clone().sub(a).normalize()); return m; };
    const pedT = tex(256, 512, (c, w, h) => { c.fillStyle = "#e8b420"; c.fillRect(0, 0, w, h); const r = rng(171);
      for (let k = 0; k < 70; k++) { const x = r() * w, y = r() * h, l = 20 + r() * 120; const gr = c.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(150,90,30,.45)"); gr.addColorStop(1, "rgba(150,90,30,0)"); c.fillStyle = gr; c.fillRect(x, y, 2 + r() * 6, l); }
      for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(235,225,200,${.25 + r() * .3})`; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 9, 0, 7); c.fill(); }
      c.fillStyle = "rgba(90,70,40,.35)"; c.fillRect(0, 0, w, 10); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, 150, w, 6);
      for (const [x, y, ww, hh] of [[40, 440, 26, 40], [74, 432, 30, 48], [110, 446, 22, 30], [150, 438, 28, 44]]) { c.fillStyle = "#f4f4ee"; c.fillRect(x, y, ww, hh); c.fillStyle = "#5c8fc8"; c.fillRect(x + 3, y + hh * .55, ww - 6, hh * .25); c.fillStyle = "#777"; for (let k = 0; k < 4; k++) c.fillRect(x + 3, y + 5 + k * 5, ww - 8, 2); }
      c.fillStyle = "#c9a640"; c.fillRect(200, 430, 30, 82); c.strokeStyle = "#7a5f20"; c.lineWidth = 2; c.strokeRect(200, 430, 30, 82); });
    const boomT = tex(512, 64, (c, w, h) => { c.fillStyle = "#f0b91e"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(140,90,30,.25)"; for (let k = 0; k < 30; k++) c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 8 + Math.random() * 20);
      c.fillStyle = "#4a3a1a"; c.font = `800 26px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CAM RANH PORT", w * .58, h / 2 + 1); c.font = `700 14px ${F}`; c.fillText("LIEBHERR", w * .2, h / 2 + 1); });
    // --- pedestal on its quay footing, door, slewing ring with floodlights
    b(g, 5, .8, 5, 0x8f8f8a, 0, .4, 0); { const pm = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 18.6, 24), new THREE.MeshLambertMaterial({ map: pedT })); pm.position.y = 10.1; pm.castShadow = pm.receiveShadow = true; g.add(pm); }
    cyl(g, 1.95, 1.95, .35, YD, 0, 19.5, 0, 24); cyl(g, 2.05, 2.05, .5, 0x2e3032, 0, 19.95, 0, 24); cyl(g, 1.95, 1.95, .25, 0xd9d9d4, 0, 19.2, 0, 24);
    for (let k = 0; k < 5; k++) { const a = k * 1.25 + .3; b(g, .55, .3, .25, 0xe8e8e2, Math.cos(a) * 2.05, 19.15, Math.sin(a) * 2.05, false); }
    const top = new THREE.Group(); top.position.y = 20.2; g.add(top);
    // --- upper column, machinery house, winch drum, AC unit, walkway
    b(top, 2.8, 6.6, 2.6, Y, -.2, 3.3, 0); b(top, 2.9, .2, 2.7, YD, -.2, 1.0, 0, false);
    b(top, 3.6, 3, 3.2, Y, -2.6, 4.6, 0); b(top, 1.3, 1.2, .5, 0xd8dcde, -2.4, 4.6, 1.85); for (let k = 0; k < 3; k++) b(top, 1.1, .06, .06, 0x9aa0a4, -2.4, 4.25 + k * .3, 2.12, false);   // house + AC unit
    { const dr = cyl(top, .9, .9, 2.4, 0x2e3032, -.4, 6.8, 0, 16); dr.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const f = cyl(top, 1.05, 1.05, .12, Y, -.4, 6.8, s * 1.2, 16); f.rotation.x = Math.PI / 2; } }
    b(top, 4.4, .15, 1, 0x8a8d90, -.8, 1.3, 1.9, false); for (const x of [-2.8, -1.3, .2, 1.4]) b(top, .05, 1, .05, 0xe0e0dc, x, 1.85, 2.38, false); b(top, 4.4, .05, .05, 0xe0e0dc, -.8, 2.35, 2.38, false);
    for (const s of [-1, 1]) b(top, .7, 1.6, .3, YD, 1.1, 6.3, s * 1.1);                                   // boom foot lugs
    // --- tapered box boom
    const pivX = 1.1, pivY = 6.3, BL = 30, ang = .9, ca = Math.cos(ang), sa = Math.sin(ang);
    { const bg = new THREE.CylinderGeometry(.62, 1.15, BL, 4, 1); bg.rotateY(Math.PI / 4); bg.scale(1, 1, .85); const bmM = new THREE.Mesh(bg, L(Y)); bmM.castShadow = true;
      const bmG = new THREE.Group(); top.add(bmG); aim(bmG, pivX, pivY, 0, ca, sa, 0); bmM.position.y = BL / 2; bmG.add(bmM);
      for (const s of [-1, 1]) { const wr = new THREE.Group(); wr.position.set(-.05, BL * .5, s * .555); wr.rotation.x = s * .0105; bmG.add(wr); const pl = plane(wr, BL * .4, .62, boomT, 0, 0, 0, 0, false); pl.rotation.set(0, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI / 2 : -Math.PI / 2); }
      for (let k = 2; k < BL - 1; k += 2.6) { const wv = 1.15 - (1.15 - .62) * k / BL; b(bmG, .06, .06, .7, 0x3a3c3e, -wv * .72 - .25, k, 0, false); b(bmG, .3, .06, .06, 0x3a3c3e, -wv * .72 - .1, k, 0, false); }   // lamp brackets on the back
      { const hd = cyl(bmG, .75, .75, 1.1, YD, -.2, BL + .2, 0, 16); hd.rotation.x = Math.PI / 2; } }
    const tipX = pivX + ca * (BL + .2) + sa * .2, tipY = pivY + sa * (BL + .2) - ca * .2;
    // --- luffing cylinder: barrel from the column front, piston rod to the boom
    { const f0 = [1.6, 1.4, 0], bx = pivX + ca * 9 + sa * .9, by = pivY + sa * 9 - ca * .9, mx = f0[0] + (bx - f0[0]) * .58, my = f0[1] + (by - f0[1]) * .58;
      b(top, 1, .9, 1.4, YD, 1.6, 1.4, 0); seg(top, f0, [mx, my, 0], .62, .62, Y); seg(top, [mx, my, 0], [bx, by, 0], .3, .3, 0xc9cdd0); b(top, .7, .7, 1, YD, bx, by, 0); }
    // --- hoist ropes, hook block, spreader frame with a hanging bin
    const ropes = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, () => new THREE.Vector3())), lineMat(0x222222)); ropes.frustumCulled = false; top.add(ropes);
    const hk = new THREE.Group(); top.add(hk);
    b(hk, 1.1, .5, 1.1, 0x2a2c2e, 0, 2.6, 0); b(hk, .9, .9, .4, YD, 0, 2.0, 0);
    hk.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[0, 1.6, 0], [-1.6, 0, -1.2], [0, 1.6, 0], [1.6, 0, -1.2], [0, 1.6, 0], [-1.6, 0, 1.2], [0, 1.6, 0], [1.6, 0, 1.2]].map(p => new THREE.Vector3(...p))), lineMat(0x2a2a2a)));
    b(hk, 3.4, .25, .25, 0x3a3c3e, 0, 0, -1.2); b(hk, 3.4, .25, .25, 0x3a3c3e, 0, 0, 1.2);
    { const bin = new THREE.Group(); bin.position.y = -2.2; hk.add(bin); b(bin, 3.2, .2, 2.4, 0x4a4d50, 0, 0, 0); for (const s of [-1, 1]) { b(bin, 3.2, 1.1, .12, 0x55585b, 0, .55, s * 1.15); b(bin, .12, 1.1, 2.4, 0x55585b, s * 1.55, .55, 0); }
      hk.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[-1.5, 0, -1.2], [-1.5, -1.1, -1.1], [1.5, 0, -1.2], [1.5, -1.1, -1.1], [-1.5, 0, 1.2], [-1.5, -1.1, 1.1], [1.5, 0, 1.2], [1.5, -1.1, 1.1]].map(p => new THREE.Vector3(...p))), lineMat(0x2a2a2a))); }
    anim.push(t => { const c = (t * .025) % 1; top.rotation.y = -Math.PI / 2 + .9 * Math.sin(c * Math.PI * 2); const yy = -20.2 + 6.5 + 9 * Math.abs(Math.sin(c * Math.PI * 2)); hk.position.set(tipX, yy, 0);
      const p = ropes.geometry.attributes.position; let i = 0; for (const [dx, dz] of [[-.3, -.25], [.3, -.25], [-.3, .25], [.3, .25]]) { p.setXYZ(i++, tipX + dx * .6, tipY, dz * 2); p.setXYZ(i++, tipX + dx, yy + 2.85, dz); } p.needsUpdate = true; });
  }

  /* ================= (v105, ảnh flycam ledat) HỆ THỐNG BĂNG TẢI ĐÁ ra cầu cảng + tàu A CHÂU 18 =================
     White tower hopper on land beside the Đồn Biên phòng (trucks tip stone into its bay) -> covered gallery (white half-round covers on a grey
     steel truss, lattice trestles) climbing out and running along the west edge of the approach -> across the wharf deck to an elevated
     control cabin (container cabin, maroon roof, railed platform) -> open shuttle belt along the berth on wheeled A-frames -> two telescopic
     shiploaders (white tubes) pouring stone into the open holds of the bulk coaster A CHÂU 18 (red hull, blue band, green deck), berthed
     between CAM RANH STAR and the big ship. Belts scroll. */
  { const steel = L(0xb7bec3), steelD = L(0x8f979c), white = L(0xf1f2ef);
    const stoneT = tex(128, 64, (c, w, h) => { c.fillStyle = "#3a3c3e"; c.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { const v = 70 + R() * 90 | 0; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(R() * w, R() * h * .8 + h * .1, 2 + R() * 4, 2 + R() * 3); } c.fillStyle = "#1c1d1f"; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); });
    stoneT.wrapS = stoneT.wrapT = THREE.RepeatWrapping; const belts = [];
    const box = (g, w, h, d, m, x, y, z, rx = 0, rz = 0, sh = false) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx; o.rotation.z = rz; o.castShadow = sh; g.add(o); return o; };
    // trestle: a lattice frame standing on the ground (y 0) up to height top, oriented with yaw
    const trestle = (x, z, top, yaw, w = 2.4) => { const g = G(x, z, yaw); const hw = w / 2;
      for (const s of [-1, 1]) box(g, .28, top, .28, steel, 0, top / 2, s * hw, 0, 0, true);
      for (let y = 2.5; y < top - .5; y += 2.5) box(g, .14, .14, w, steelD, 0, y, 0);
      for (let y = 0; y < top - 2.4; y += 2.5) { const d = Math.hypot(w, 2.5); box(g, .1, d, .1, steelD, 0, y + 1.25, 0, Math.atan2(w, 2.5) * (y / 2.5 % 2 ? 1 : -1)); }
      box(g, .6, .2, w + .6, steel, 0, top, 0); box(g, 1.0, .15, 1.0, steelD, 0, .08, -hw); box(g, 1.0, .15, 1.0, steelD, 0, .08, hw); return g; };
    // gallery between two points [x, z, y(belt level)]: truss below, belt (scrolling stone), white half-round covers, walkway and rail
    const gallery = (a, b2, cover = true, trestleStep = 9, groundY = 0) => { const dx = b2[0] - a[0], dz = b2[1] - a[1], dy = b2[2] - a[2], hz = Math.hypot(dx, dz), Lg = Math.hypot(hz, dy), yaw = Math.atan2(dz, dx);
      const g = new THREE.Group(); g.position.copy(V3(a[0], a[2], a[1])); g.rotation.order = "YZX"; g.rotation.y = yaw; g.rotation.z = Math.atan2(dy, hz); scene.add(g);
      const hw = 1.05, H = 1.3;
      for (const s of [-1, 1]) { box(g, Lg, .16, .16, steel, Lg / 2, -.1, s * hw); box(g, Lg, .16, .16, steel, Lg / 2, -H, s * hw); }
      for (let x = 0; x <= Lg + .01; x += 2.6) { for (const s of [-1, 1]) box(g, .1, H, .1, steelD, x, -H / 2 - .05, s * hw); box(g, .1, .1, 2 * hw, steelD, x, -H, 0); }
      for (let x = 0; x < Lg - 2.6; x += 2.6) for (const s of [-1, 1]) box(g, .08, Math.hypot(2.6, H), .08, steelD, x + 1.3, -H / 2 - .05, s * hw, 0, Math.atan2(2.6, H) * ((x / 2.6) % 2 < 1 ? 1 : -1));
      box(g, Lg, .08, 2 * hw + .2, L(0x9ea5a9), Lg / 2, -.08, 0);   // floor grating
      const bt = stoneT.clone(); bt.needsUpdate = true; bt.repeat.set(Lg / 3, 1); belts.push(bt);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(Lg, .12, 1.0), [L(0x1c1d1f), L(0x1c1d1f), new THREE.MeshLambertMaterial({ map: bt }), L(0x1c1d1f), L(0x1c1d1f), L(0x1c1d1f)]); belt.position.set(Lg / 2, .22, -.35); g.add(belt);
      for (let x = 0; x < Lg; x += 2) box(g, .12, .12, 1.1, steelD, x, .1, -.35);   // idlers
      box(g, Lg, .06, .06, L(0xd8dde0), Lg / 2, 1.0, hw - .05); for (let x = 0; x <= Lg; x += 1.8) box(g, .05, 1.0, .05, L(0xd8dde0), x, .5, hw - .05);   // walkway rail
      if (cover) { const cv = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, Lg, 14, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0xf4f5f2, side: THREE.DoubleSide })); cv.rotation.z = Math.PI / 2; cv.position.set(Lg / 2, .28, -.35); cv.castShadow = true; g.add(cv);
        for (let x = .6; x < Lg; x += 1.2) { const rb = new THREE.Mesh(new THREE.TorusGeometry(.73, .03, 3, 10, Math.PI), L(0xdfe2e0)); rb.rotation.y = Math.PI / 2; rb.position.set(x, .28, -.35); g.add(rb); } }
      // trestles under it (skip the ends where a tower or the hopper carries it)
      if (trestleStep) for (let s = trestleStep; s < hz - 2; s += trestleStep) { const u = s / hz; trestle(a[0] + dx * u, a[1] + dz * u, a[2] + dy * u - H - .1 - groundY, yaw).position.y = groundY; }
      return g; };

    // ---- 1. (v144, ảnh thật + flycam ledat) ĐẦU HẦM BĂNG TẢI ĐÁ HUỲNH NGHIÊM: a raised concrete platform on the water's edge, east of the
    //      road and opposite the line between the Trung tâm khai thác and the Đồn Biên phòng; a ramp climbs onto it from the yard on the north.
    //      On its road side stands the tipping shed: a tall grey steel-framed tunnel open at both ends with strip curtains, light-grey clad
    //      sides stepping down and sloping toward the road; dump trucks drive up, back into it, tip their stone into the pit and drive off.
    //      Rubble-stone retaining wall with a red brick parapet and red/white striped concrete blocks, coloured flags; a grey container
    //      office under a green canopy roof at the east end; the conveyor leaves from the south side of the shed.
    { const PH = 1.8, PX0 = -47, PX1 = -9, PZ0 = -734, PZ1 = -708, RX0 = -44.5, RX1 = -37.5, RZ1 = -690, E0 = -20, E1 = -12, RAMPS = [[RX0, RX1], [E0, E1]];   // platform + ramp on the road side (ramp foot at RZ1)
      const SX = -41.5, SZ = -724, W0 = G(0, 0, 0), S = (w, h, d, m, x, y, z, sh = true) => box(W0, w, h, d, m, x, y, -z, 0, 0, sh);
      const hAt = (x, z) => { for (const [a0, a1] of RAMPS) if (x > a0 && x < a1 && z > PZ1 && z < RZ1) return PH * (RZ1 - z) / (RZ1 - PZ1); return (x > PX0 && x < PX1 && z > PZ0 && z < PZ1) ? PH : 0; };
      const concT = tex(256, 256, (c, w, h) => { c.fillStyle = "#c9c6bf"; c.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { const v = 150 + R() * 70 | 0; c.fillStyle = `rgba(${v},${v - 2},${v - 6},.5)`; c.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 3); }
        c.strokeStyle = "rgba(90,88,84,.35)"; c.lineWidth = 1; for (let k = 0; k < 7; k++) { c.beginPath(); let x = R() * w, y = R() * h; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (R() - .5) * 60; y += (R() - .5) * 60; c.lineTo(x, y); } c.stroke(); } });
      concT.wrapS = concT.wrapT = THREE.RepeatWrapping; concT.repeat.set(6, 4);
      const concM = new THREE.MeshLambertMaterial({ map: concT });
      const rubT = tex(256, 64, (c, w, h) => { c.fillStyle = "#6d6a63"; c.fillRect(0, 0, w, h); for (let k = 0; k < 160; k++) { const v = 90 + R() * 80 | 0; c.fillStyle = `rgb(${v},${v - 3},${v - 8})`; c.beginPath(); c.ellipse(R() * w, R() * h, 5 + R() * 9, 4 + R() * 6, R() * 3, 0, 7); c.fill(); } });
      rubT.wrapS = THREE.RepeatWrapping; rubT.repeat.set(8, 1);
      const rubM = new THREE.MeshLambertMaterial({ map: rubT });
      const brickT = tex(128, 32, (c, w, h) => { c.fillStyle = "#a8452f"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(230,200,170,.45)"; for (let y = 0; y < h; y += 8) { c.fillRect(0, y, w, 1); for (let x = (y / 8) % 2 ? 8 : 0; x < w; x += 16) c.fillRect(x, y, 1, 8); } });
      brickT.wrapS = THREE.RepeatWrapping;
      const brick = (l, x, z, rotY, y = PH) => { const t = brickT.clone(); t.needsUpdate = true; t.repeat.set(l / 1.4, 1); const m = new THREE.Mesh(new THREE.BoxGeometry(l, .55, .28), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y + .27, -z); m.rotation.y = rotY; m.castShadow = true; W0.add(m); };
      const stripeT = tex(128, 64, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#d8322b"; for (let x = -h; x < w + h; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 16 + h * .5, 0); c.lineTo(x + h * .5, 0); c.closePath(); c.fill(); } });
      const stripeM = new THREE.MeshLambertMaterial({ map: stripeT });
      const block = (x, z, rotY, y = PH) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .5, .45), [stripeM, stripeM, L(0xe8e6e0), L(0xb9b6ae), stripeM, stripeM]); m.position.set(x, y + .25, -z); m.rotation.y = rotY; m.castShadow = true; W0.add(m); };
      // platform body, top, ramp
      { const t = new THREE.Mesh(new THREE.BoxGeometry(PX1 - PX0, PH, PZ1 - PZ0), [L(0x8d8b86), L(0x8d8b86), concM, L(0x8d8b86), rubM, rubM]); t.position.set((PX0 + PX1) / 2, PH / 2, -(PZ0 + PZ1) / 2); t.receiveShadow = true; t.castShadow = true; W0.add(t); }
      S(PX1 - PX0 + .6, PH * .55, .5, rubM, (PX0 + PX1) / 2, PH * .27, PZ0 - .2);                                           // rubble toe on the water side
      for (const [RX0, RX1] of RAMPS) { const len = Math.hypot(RZ1 - PZ1, PH), r = new THREE.Mesh(new THREE.BoxGeometry(RX1 - RX0, .5, len), concM); r.position.set((RX0 + RX1) / 2, PH / 2 - .22, -(PZ1 + RZ1) / 2); r.rotation.x = -Math.atan2(PH, RZ1 - PZ1); r.receiveShadow = true; W0.add(r);
        for (const x of [RX0 - .15, RX1 + .15]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.3, .5, len), brickM2()); k.position.set(x, PH / 2 + .05, -(PZ1 + RZ1) / 2); k.rotation.x = r.rotation.x; W0.add(k); } }
      function brickM2() { const t = brickT.clone(); t.needsUpdate = true; t.repeat.set(1, 6); return new THREE.MeshLambertMaterial({ map: t }); }
      for (const [RX0, RX1] of RAMPS) { S(.6, PH, .6, L(0x9a9790), RX0 - .3, PH / 2, PZ1 + .3); S(.6, PH, .6, L(0x9a9790), RX1 + .3, PH / 2, PZ1 + .3); }
      // concrete wall under the shed on the road side (lighter, smooth), plinth along the road
      S(.5, PH + .2, 16, L(0xb4b2ac), PX0 - .2, PH / 2, SZ + 1);
      // brick parapets with striped blocks: along the water edge, the north edge west of the ramp, the east end; blocks on the ramp's top corners
      brick(PX1 - PX0 - 2, (PX0 + PX1) / 2 + 1, PZ0 + .2, 0); for (let x = PX0 + 2.5; x < PX1 - 1; x += 3.2) block(x, PZ0 + .2, 0, PH + .55);
      for (const [a, c] of [[RX1, E0], [E1, PX1]]) { brick(c - a - 1.2, (a + c) / 2, PZ1 - .2, 0); for (let x = a + 1.5; x < c - 1; x += 3.2) block(x, PZ1 - .2, 0, PH + .55); }
      for (let z = PZ0 + 2; z < PZ1 - 1; z += 3.4) block(PX1 - .3, z, Math.PI / 2);
      for (const [RX0, RX1] of RAMPS) for (let z = PZ1 + 1; z < RZ1 - 1; z += 2.6) { block(RX0 + .4, z, Math.PI / 2, hAt(RX0 + .5, z)); block(RX1 - .4, z, Math.PI / 2, hAt(RX1 - .5, z)); }
      // coloured bunting flags on bamboo poles along the edges (flycam)
      { const FC = [0x1f2f9a, 0x8fe23a, 0xf2c21e, 0xf06a9a, 0xf0642a, 0x2a3fb8, 0xf5a3c8];
        [[-44, PZ0 + .6], [-35, PZ0 + .6], [-26, PZ0 + .6], [-17, PZ0 + .6], [RX0 + .5, -703], [RX1 - .3, -705], [E1 - .3, -703], [E0 + .4, -705], [-31.8, -712]].forEach(([x, z], k) => {
          const y0 = hAt(x, z); cyl(W0, .03, .04, 3.2, 0xc8a46a, x, y0 + 1.6, -z, 5); const f = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), new THREE.MeshLambertMaterial({ color: FC[k % FC.length], side: THREE.DoubleSide })); f.position.set(x + .45, y0 + 2.85, -z); f.rotation.y = R() * .8; W0.add(f); }); }
      // ---- tipping shed (local x = site east; opening to the platform at +x, back to the road at -x)
      { const g = new THREE.Group(); g.position.copy(V3(SX, PH, SZ)); scene.add(g);
        const HL = 4.5, HW = 3.1, H = 12, frame = L(0x5d646b), inner = L(0x4a5057), clad = L(0xdfe2e2);
        const sideT = tex(256, 256, (c, w, h) => { c.fillStyle = "#dfe2e2"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x, 0, 2, h); c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(x + 4, 0, 2, h); } });
        sideT.wrapS = sideT.wrapT = THREE.RepeatWrapping; sideT.repeat.set(3, 3);
        const prof = new THREE.Shape(); prof.moveTo(-HL, 0); prof.lineTo(HL, 0); prof.lineTo(HL, H); prof.lineTo(1.2, H); prof.lineTo(1.2, H - 1.4); prof.lineTo(-HL, H - 4.2); prof.closePath();
        for (const s of [-1, 1]) { const geo = new THREE.ExtrudeGeometry(prof, { depth: .16, bevelEnabled: false }); const m = new THREE.Mesh(geo, [new THREE.MeshLambertMaterial({ map: sideT }), clad]); m.position.set(0, 0, s * HW - .08); m.castShadow = true; m.receiveShadow = true; g.add(m);
          const gi = new THREE.Mesh(new THREE.ShapeGeometry(prof), new THREE.MeshLambertMaterial({ color: 0x4f565d, side: THREE.DoubleSide })); gi.position.set(0, 0, s * (HW - .14)); g.add(gi); }   // dark inner lining
        // roof: flat over the front, sloping down over the back; dark ceiling
        { const r1 = new THREE.Mesh(new THREE.BoxGeometry(HL - 1.2, .18, 2 * HW + .3), L(0x9aa1a6)); r1.position.set((HL + 1.2) / 2, H + .09, 0); g.add(r1);
          const sl = Math.hypot(HL + 1.2, 2.8), r2 = new THREE.Mesh(new THREE.BoxGeometry(sl, .18, 2 * HW + .3), L(0x9aa1a6)); r2.position.set((1.2 - HL) / 2, H - 1.4 - 1.4 + .09, 0); r2.rotation.z = Math.atan2(2.8, HL + 1.2); g.add(r2);
          b(g, 2 * HL - .2, .1, 2 * HW - .3, inner, 0, H - 4.4, 0, false); }
        // steel portal frames at both ends (big boxed columns + deep top beam), mid columns along the sides
        for (const xe of [HL, -HL]) { const top = xe > 0 ? H : H - 4.2; for (const s of [-1, 1]) b(g, .45, top, .5, frame, xe, top / 2, s * (HW - .1)); b(g, .45, 1.0, 2 * HW, frame, xe, top - 2.6, 0); b(g, .3, .3, 2 * HW, frame, xe, top - .2, 0); }
        for (const x of [-1.5, 1.5]) for (const s of [-1, 1]) b(g, .3, H - 2, .3, frame, x, (H - 2) / 2, s * (HW - .25), false);
        // strip curtains (PVC) hanging in both openings above truck height
        { const cm = new THREE.MeshLambertMaterial({ color: 0xd7d9cf, transparent: true, opacity: .82, side: THREE.DoubleSide });
          for (const xe of [HL - .3]) { const top = xe > 0 ? H - 3.2 : H - 5.8; for (let z = -HW + .5; z < HW - .3; z += .62) { const len = top - 3.9 + R() * .5, st = new THREE.Mesh(new THREE.PlaneGeometry(.55, len), cm); st.position.set(xe + (R() - .5) * .1, top - len / 2, z); st.rotation.y = Math.PI / 2 + (R() - .5) * .25; g.add(st); } } }
        // back (road side) closed with clad sheeting, as in the photos
        { const bw = new THREE.Mesh(new THREE.BoxGeometry(.14, H - 4.2, 2 * HW), [clad, clad, clad, clad, clad, clad]); bw.material = new THREE.MeshLambertMaterial({ map: sideT }); bw.position.set(-HL - .05, (H - 4.2) / 2, 0); bw.castShadow = true; g.add(bw); b(g, .05, H - 4.4, 2 * HW - .3, L(0x4f565d), -HL + .1, (H - 4.4) / 2, 0, false); }
        // pit grating on the floor, floodlights on the front columns, small yellow "CÔNG TRÌNH" board
        b(g, 2 * HL - 1.6, .06, 2 * HW - 1, L(0x2f3337), -.4, .04, 0, false);
        for (const s of [-1, 1]) { b(g, .4, .3, .35, L(0x2a2d31), HL + .35, 6.5, s * (HW - .2), false); b(g, .05, .26, .3, L(0xf4f4e6), HL + .56, 6.5, s * (HW - .2), false); }
        { const st = tex(256, 192, (c, w, h) => { c.fillStyle = "#f2c21e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7a3a12"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#b5161c"; c.textAlign = "center"; c.font = "800 34px sans-serif"; c.fillText("CÔNG TRÌNH", w / 2, 50); c.fillStyle = "#1f3f9a"; c.font = "700 18px sans-serif"; ["HỆ THỐNG BĂNG TẢI ĐÁ", "HUỲNH NGHIÊM", "CẢNG CAM RANH"].forEach((t, k) => c.fillText(t, w / 2, 90 + k * 28)); });
          const p = new THREE.Mesh(new THREE.PlaneGeometry(.9, .68), new THREE.MeshLambertMaterial({ map: st })); p.position.set(HL + .25, 2.2, HW + .02); g.add(p); }
                }
      // (v149, ảnh thật ledat) feeder belt out of the pit: leaves the shed low through the south wall (sealed), climbs under a ribbed white
      // half-round cover on a grey frame to a transfer box with a blue drive motor and drops onto the tail of the first conveyor section
      { const z0 = -726.6, z1 = -732.8, y0 = PH + .35, y1 = 4.3, fx = -42.7, Lf = Math.hypot(z0 - z1, y1 - y0);
        const g = new THREE.Group(); g.position.copy(V3(fx, y0, z0)); g.rotation.order = "YZX"; g.rotation.y = -Math.PI / 2; g.rotation.z = Math.atan2(y1 - y0, z0 - z1); scene.add(g);
        const ribT = tex(256, 32, (c, w, h) => { c.fillStyle = "#eef0ec"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(0,0,0,.13)"; c.fillRect(x, 0, 3, h); } }); ribT.wrapS = THREE.RepeatWrapping; ribT.repeat.set(Lf / 1.2, 1);
        const cv = new THREE.Mesh(new THREE.CylinderGeometry(.78, .78, Lf, 18, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ map: ribT, side: THREE.DoubleSide })); cv.rotation.z = Math.PI / 2; cv.position.set(Lf / 2, .55, 0); cv.castShadow = true; g.add(cv);
        for (const s of [-1, 1]) { b(g, Lf, .32, .1, L(0xc3c7c9), Lf / 2, .45, s * .8); b(g, Lf, .12, .12, L(0xa9aeb1), Lf / 2, .2, s * .7, false); }
        b(g, Lf, .08, 1.1, L(0x26282b), Lf / 2, .45, 0, false);   // belt
        b(g, 1.4, 1.1, 1.7, L(0xc3c7c9), Lf - .2, .85, 0); b(g, .9, .9, 1.2, L(0x9aa0a4), Lf + .3, -.2, 0);   // transfer head + drop chute
        cyl(g, .28, .28, .5, 0x2f6fb8, Lf - .3, .7, 1.05, 12); b(g, .45, .35, .3, L(0x2f6fb8), Lf - .8, .7, 1.05, false);   // blue drive motor + gearbox
        b(g, 1.2, .2, 2.0, L(0x8d9499), 0, .25, 0, false);   // tail boot at the wall
        for (const u of [.45, .8]) { const x = u * Lf, h = y0 + (y1 - y0) * u - PH; const lg = b(g, .14, h, .14, L(0xb4b8bb), x, -h / 2 + .2, .75); lg.rotation.z = -g.rotation.z; const lg2 = b(g, .14, h, .14, L(0xb4b8bb), x, -h / 2 + .2, -.75); lg2.rotation.z = -g.rotation.z; } }
      // ---- container office under a green canopy between the two ramps (ledat v146), motorbikes, wheelbarrow
      { const cx = -27, cz = -711.2, g = new THREE.Group(); g.position.copy(V3(cx, PH, cz)); scene.add(g);
        const ribT = tex(128, 64, (c, w, h) => { c.fillStyle = "#e4e7e8"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { c.fillStyle = "rgba(0,0,0,.09)"; c.fillRect(x, 0, 4, h); } }); ribT.wrapS = THREE.RepeatWrapping; ribT.repeat.set(6, 1);
        b(g, 6.06, 2.6, 2.44, new THREE.MeshLambertMaterial({ map: ribT }), 0, 1.4, 0); b(g, 6.1, .1, 2.5, L(0xc9cdd0), 0, .1, 0, false);
        b(g, .9, 2.0, .05, L(0x2f9fd8), -2.1, 1.15, 1.24, false); for (const x of [-.4, 1.4]) { b(g, 1.1, 1.0, .05, L(0x2f9fd8), x, 1.7, 1.24, false); for (let k = 0; k < 5; k++) b(g, .03, 1.0, .07, L(0x9aa1a6), x - .45 + k * .22, 1.7, 1.26, false); }
        b(g, .7, .55, .3, L(0xf0f0ee), 3.2, 2.2, .3, false);   // AC unit on the end wall
        const rf = b(g, 9.4, .08, 4.8, L(0x2f8a6a), .2, 3.75, .3); rf.rotation.x = .07; for (let x = -4.4; x < 4.8; x += .35) b(g, .06, .05, 4.8, L(0x267a5c), .2 + x, 3.8, .3, false);
        for (const [x, z] of [[-4.3, 2.4], [4.6, 2.4], [-4.3, -1.8], [4.6, -1.8]]) b(g, .1, 3.7, .1, L(0x6f777c), x, 1.85, z);
        SCOOTER.park(g, -.2, -2.0, Math.PI / 2 + .1, SCOOTER.tone(5)); SCOOTER.park(g, -3.6, -2.1, Math.PI / 2 - .2, SCOOTER.tone(41)); }
      // a worker in a reflective uniform and white helmet guiding the trucks at the shed mouth
      { const p = new THREE.Group(); p.position.copy(V3(SX + 5.5, PH, SZ - 4.6)); p.rotation.y = -1.2; scene.add(p);
        box(p, .5, .75, .32, L(0x8b8a72), 0, 1.15, 0, 0, 0, true); box(p, .52, .1, .34, L(0xd8e85a), 0, 1.25, 0); box(p, .42, .82, .28, L(0x7d7c66), 0, .41, 0); cyl(p, .16, .16, .3, 0xc69373, 0, 1.68, 0, 10); cyl(p, .2, .17, .14, 0xf4f4f4, 0, 1.87, 0, 10); }
      // ---- dump trucks: queue in the yard, climb the ramp, turn on the platform, BACK into the shed, tip, drive off down the ramp (one at a time)
      { const segs = [[[-22, -660], [-30, -672], [-38, -682], [-41, -690], [-41, -709], [-39, -716], [-33, -721.5], [-26, -726], [-19, -728]], [[-19, -728], [-27, -727.3], [-33, -724.6], [SX + 1.6, SZ]],
          [[SX + 1.6, SZ], [-32, SZ], [-25, -721.5], [-19, -716], [-16, -709], [-16, -690], [-14, -678], [-6, -668], [4, -662]]].map((p, k) => smoothPath(p, k === 1 ? 4 : 3.2));
        const REV = [false, true, false], off = [0, segs[0].total, segs[0].total + segs[1].total], tot = off[2] + segs[2].total;
        const segOf = D => { D = ((D % tot) + tot) % tot; const k = D < off[1] ? 0 : D < off[2] ? 1 : 2; return [k, D - off[k]]; };
        const poseAt = D => { const [k, d] = segOf(D), q = segs[k].pose(d, 5.6); return { x: q.x, z: q.z, h: REV[k] ? q.h + Math.PI : q.h, fx: q.fx * (REV[k] ? -1 : 1), fz: q.fz * (REV[k] ? -1 : 1) }; };
        const L0 = segs[0].total, L1 = segs[1].total, L2 = segs[2].total, T0 = L0 / 3, T1 = L1 / 1.3, TT = 13, T2 = L2 / 3.2, N = 5;
        // (v155, ledat) longer, gentler ramps (18 m) and a stream of dump trucks in different colours: each one comes in from the yard, climbs
        // the road-side ramp, backs into the shed, tips, leaves down the yard-side ramp and drives off. The next truck sets off only once the
        // one before has come down off the platform, so there is never more than one truck on the platform and none ever meet.
        let dOff = L2; for (let d = 0; d < L2; d += .25) { if (segs[2].at(d)[1] > RZ1 + 1) { dOff = d; break; } }
        let uOff = 1; for (let u = 0; u <= 1; u += .002) { const e = u * u * (3 - 2 * u); if (e * L2 >= dOff) { uOff = u; break; } }
        const SLOT = T0 + T1 + TT + uOff * T2 + 2, CYC = N * SLOT;
        // deterministic timetable (no collisions): each truck drives up, backs in, tips, drives off and waits its turn in the yard; the two trucks are
        // half a cycle apart, so only one is ever on the platform and only one waits at the yard stop at a time
        const ease = u => u * u * (3 - 2 * u), stoneM = STONE.flatMat("12"), trucks = [], COLS = [0xd9541e, 0x2f6fb8];
        // (v147, ledat) KAMAZ-style orange 6x4 dump truck from the photos: cab-over with sloped windscreen, black sun visor, grille with
        // slats, bumper lights and yellow plate, mirrors, steps, exhaust stack; chassis rails, fuel tank, front axle + tandem rear with dual
        // tyres and silver hubs; ribbed tipper body with yellow stripe, cab protector, tarp roll, tailgate, telescopic ram that extends when tipping.
        const glassM = new THREE.MeshLambertMaterial({ color: 0x1c2730 }), tyreM = L(0x18191b), hubM = L(0xb9bdc0), blk = L(0x222428), chrome = L(0x9aa0a6);
        const tyreG = new THREE.CylinderGeometry(.55, .55, .36, 16), hubG = new THREE.CylinderGeometry(.27, .27, .38, 10);
        const wheel = (p, x, z) => { const w = new THREE.Mesh(tyreG, tyreM); w.rotation.z = Math.PI / 2; w.position.set(x, .55, z); p.add(w); const h = new THREE.Mesh(hubG, hubM); h.rotation.z = Math.PI / 2; h.position.set(x, .55, z); p.add(h); };
        const cabProf = new THREE.Shape(); cabProf.moveTo(2.4, 1.2); cabProf.lineTo(4.38, 1.2); cabProf.lineTo(4.38, 2.4); cabProf.lineTo(4.2, 3.38); cabProf.lineTo(3.95, 3.6); cabProf.lineTo(2.4, 3.62); cabProf.closePath();
        const cabG = new THREE.ExtrudeGeometry(cabProf, { depth: 2.44, bevelEnabled: false }); cabG.rotateY(-Math.PI / 2); cabG.translate(1.22, 0, 0);   // shape x -> body z
        const ram = new THREE.CylinderGeometry(.09, .12, 1, 8); ram.translate(0, .5, 0);
        const ribTex = col => tex(128, 64, (c, w, h) => { c.fillStyle = "#" + new THREE.Color(col).getHexString(); c.fillRect(0, 0, w, h); c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(0, h - 6, w, 6); c.fillStyle = col === 0xe8b41e ? "#1d1f22" : "#f2c21e"; c.fillRect(0, 40, w, 5); });
        for (let k = 0; k < N; k++) { const g = new THREE.Group(); g.rotation.order = "YXZ"; g.userData.dyn = true; scene.add(g); const body = new THREE.Group(); g.add(body);
          const TC = [0xe06a22, 0xe8b41e, 0xc8261e, 0x2f6fb8, 0x2f8a4a][k % 5], OR = L(TC), ORd = L(new THREE.Color(TC).multiplyScalar(.8).getHex());
          // chassis, axles, wheels, guards
          for (const x of [-.48, .48]) box(body, .22, .3, 8.4, blk, x, .98, -.1);
          box(body, 2.5, .3, .25, blk, 0, .95, -4.3); for (const x of [-1, 1]) box(body, .3, .14, .06, L(0xc8261e), x, 1.0, -4.44);   // rear bumper + tail lights
          for (const z of [2.9, -1.55, -2.95]) box(body, 1.9, .16, .16, blk, 0, .55, z);
          for (const s of [-1, 1]) { wheel(body, s * 1.06, 2.9); for (const z of [-1.55, -2.95]) { wheel(body, s * .82, z); wheel(body, s * 1.2, z); }
            box(body, .5, .08, 1.5, OR, s * 1.08, 1.2, 2.9, 0, 0, false); box(body, .5, .5, .06, ORd, s * 1.08, .98, 2.15);   // front wing + splash flap
            box(body, .55, .06, 2.7, blk, s * 1.05, 1.18, -2.25); box(body, .55, .55, .04, blk, s * 1.05, .9, -3.68); }       // rear guards + mud flaps
          { const ft = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.3, 12), chrome); ft.rotation.x = Math.PI / 2; ft.position.set(-.95, .9, .9); body.add(ft); }
          box(body, .5, .45, .7, blk, .95, .95, .9);   // battery box
          // cab
          { const cab = new THREE.Mesh(cabG, OR); cab.castShadow = true; body.add(cab);
            const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .9), glassM); ws.position.set(0, 2.92, 4.3); ws.rotation.x = -.18; body.add(ws);
            box(body, .06, .92, .04, OR, 0, 2.92, 4.32, -.18);   // centre pillar
            box(body, 2.5, .12, .42, blk, 0, 3.45, 4.32, .25); // sun visor
            for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .75), glassM); sw.position.set(s * 1.225, 2.9, 3.55); sw.rotation.y = s * Math.PI / 2; body.add(sw);
              box(body, .05, .9, .05, blk, s * 1.25, 1.95, 3.3); box(body, .32, .06, .5, blk, s * 1.15, 1.05, 3.55);   // door handle bar, step
              box(body, .55, .05, .05, blk, s * 1.45, 2.95, 4.15); box(body, .08, .48, .26, blk, s * 1.72, 2.85, 4.15); }   // mirrors
            box(body, 1.9, .65, .05, blk, 0, 1.95, 4.41); for (let y = 1.7; y < 2.25; y += .13) box(body, 1.8, .03, .03, L(0x5a5e63), 0, y, 4.44);   // grille + slats
            const lg = new THREE.Mesh(new THREE.CircleGeometry(.1, 12), new THREE.MeshLambertMaterial({ color: 0x2f6fb8 })); lg.position.set(0, 2.38, 4.39); body.add(lg);
            box(body, 2.5, .32, .22, L(0x3a3d42), 0, 1.15, 4.45, 0, 0, true);   // bumper
            for (const s of [-1, 1]) { box(body, .32, .16, .04, L(0xfff3c4), s * .95, 1.18, 4.57); box(body, .14, .1, .04, L(0xf29a1e), s * 1.18, 1.18, 4.57); }
            box(body, .52, .14, .03, L(0xf2c21e), 0, 1.1, 4.57);   // yellow plate
            for (const x of [-.6, -.2, .2, .6]) box(body, .12, .06, .06, L(0xf29a1e), x, 3.66, 3.9);   // roof marker lights
            cyl(body, .07, .07, 1.7, 0x2a2c30, 1.05, 3.0, 2.28, 8); cyl(body, .2, .2, .6, 0x3a3d42, -1.0, 3.0, 2.3, 10); }   // exhaust stack, air filter
          // tipper body (pivot at the rear of the chassis)
          const bed = new THREE.Group(); bed.position.set(0, 1.18, -4.3); body.add(bed);
          { const side = new THREE.MeshLambertMaterial({ map: ribTex(TC) });
            box(bed, 2.0, .2, 6.0, blk, 0, .02, 3.0); box(bed, 2.42, .14, 6.0, OR, 0, .2, 3.0);
            for (const s of [-1, 1]) { box(bed, .1, 1.3, 6.0, side, s * 1.2, .9, 3.0, 0, 0, true); box(bed, .16, .14, 6.06, ORd, s * 1.23, 1.56, 3.0);
              for (let z = .5; z < 5.8; z += 1.0) box(bed, .07, 1.25, .1, ORd, s * 1.27, .9, z); }
            box(bed, 2.42, 1.75, .12, OR, 0, 1.05, 6.0, 0, 0, true); box(bed, 2.42, .08, .75, OR, 0, 1.9, 6.35);   // front wall + cab protector
            box(bed, 2.42, 1.3, .1, ORd, 0, .9, .02); box(bed, 2.5, .12, .14, blk, 0, 1.56, .02);                 // tailgate
            const tarp = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 2.3, 10), L(0xbab3a2)); tarp.rotation.z = Math.PI / 2; tarp.position.set(0, 2.05, 5.75); bed.add(tarp); }
          const load = STONE.load(2.25, 5.6, .3, .65, "12", 60 + k, 0x7d8186); load.position.set(0, 1.25, 3.0); bed.add(load);
          const rm = new THREE.Mesh(ram, chrome); rm.position.set(0, 1.0, 1.85); rm.scale.y = .3; body.add(rm);
          const pour = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 8), stoneM); pour.position.set(0, .7, -4.9); pour.visible = false; body.add(pour);
          trucks.push({ g, bed, load, pour, rm, ph: k * CYC / N }); }
        anim.push(t => { for (const T of trucks) { let s = ((t + T.ph) % CYC + CYC) % CYC, D, e = -1;
            if (s < T0) D = L0 * ease(s / T0); else if ((s -= T0) < T1) D = off[1] + L1 * ease(s / T1); else if ((s -= T1) < TT) { D = off[2] - .01; e = s; }
            else if ((s -= TT) < T2) D = off[2] + L2 * ease(s / T2); else { D = 0; s = 99; }
            T.g.visible = s !== 99;
            T.bed.rotation.x = e < 0 ? 0 : e < 3 ? -.75 * e / 3 : e < 10 ? -.75 : -.75 * (13 - e) / 3; T.pour.visible = e > 2 && e < 10;
            { const a = T.bed.rotation.x, ty = 1.18 - 5.75 * Math.sin(a), tz = -4.3 + 5.75 * Math.cos(a), dy = ty - 1.0, dz = tz - 1.85; T.rm.scale.y = Math.max(.3, Math.hypot(dy, dz)); T.rm.rotation.x = Math.atan2(dz, dy); }
            T.load.visible = e < 0 ? D < off[2] || s === 99 && ((t + T.ph) % CYC) > CYC - 30 : e < 6;
            const q = poseAt(D), hf = hAt(q.x + q.fx * 2.8, q.z + q.fz * 2.8), hb = hAt(q.x - q.fx * 2.8, q.z - q.fz * 2.8);
            T.g.position.copy(V3(q.x, (hf + hb) / 2, q.z)); T.g.rotation.y = Math.PI - q.h; T.g.rotation.x = -Math.atan2(hf - hb, 5.6); } }); } }   // end hopper block
    // ---- 2. covered gallery: hopper top -> east edge of the approach -> along the approach to the wharf
    // (v107b, ảnh flycam) route = the port road's centre line offset 8 m to the EAST (just outside the kerb, water side of the speedboat basin):
    //   low out of the hopper's base, climbing gently along the road edge and the approach, then straight on across the wharf deck to the cabin
    { const P = SITE.portRoad, pts = []; const off = 8.3;   /* (v162) just outside the widened road */
      const segOff = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [dz / l * -off * -1, -dx / l * off * -1]; };
      for (let k = 0; k < P.length; k++) { if (P[k][1] > -735 || P[k][1] < -900) continue; const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); pts.push([P[k][0] - dz / l * off, P[k][1] + dx / l * off]); }
      const last = pts[pts.length - 1]; pts.push([last[0], -932]);
      const route = [[-42.7, -732.6]].concat(pts), H0 = 2.4, H1 = 8.0; let tot = 0; const cum = [0]; for (let k = 1; k < route.length; k++) { tot += Math.hypot(route[k][0] - route[k - 1][0], route[k][1] - route[k - 1][1]); cum.push(tot); }
      const yOf = k => { const u = cum[k] / tot; return u < .08 ? H0 + (6.4 - H0) * u / .08 : 6.4 + (H1 - 6.4) * (u - .08) / .92; };
      /* (v116, ảnh flycam ledat) the land run is a chain of separate portable conveyor sections: each a white tube over a light truss,
         climbing gently, its head carried on a wheeled A-frame and dropping onto the tail of the next, lower section, whose tail rides on a
         small wheeled stand. Sections meet at slight angles where the road bends, so the line can be moved and re-laid. */
      const nR = route.length - 1, landLen = cum[nR - 1], SEG = 27, nSeg = Math.max(1, Math.round(landLen / SEG)), sl = landLen / nSeg;
      const along = d => { let k = 1; while (k < nR - 1 && cum[k] < d) k++; const u = (d - cum[k - 1]) / (cum[k] - cum[k - 1]); return [route[k - 1][0] + (route[k][0] - route[k - 1][0]) * u, route[k - 1][1] + (route[k][1] - route[k - 1][1]) * u]; };
      const tubeM = new THREE.MeshLambertMaterial({ color: 0xf2f3f0 }), wheelM = L(0x1b1c1e), hubM = L(0x8d9499);
      const wheelPair = (g, y, half, r = .42) => { for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .3, 14), wheelM); w.rotation.x = Math.PI / 2; w.position.set(0, r, s * half); g.add(w); const h = new THREE.Mesh(new THREE.CylinderGeometry(r * .45, r * .45, .32, 8), hubM); h.rotation.x = Math.PI / 2; h.position.copy(w.position); g.add(h); }
        box(g, .14, .14, half * 2, steelD, 0, r, 0); };   // axle
      // wheeled A-frame: legs splay out to an axle with two road wheels; top = underside of the truss
      const aFrame = (x, z, top, yaw, half = 1.45) => { const g = G(x, z, yaw);
        for (const s of [-1, 1]) { const dz = half - .75, l = Math.hypot(top - .5, dz); box(g, .16, l, .16, steel, 0, .5 + (top - .5) / 2, s * (.75 + dz / 2), Math.atan2(dz, top - .5) * s, 0, true); }
        box(g, .2, .2, 1.8, steel, 0, top, 0); box(g, .12, .12, half * 1.6, steelD, 0, top * .45, 0); box(g, .16, .16, half * 2, steelD, 0, .5, 0);
        const ram = box(g, .1, top * .55, .1, L(0xc9cfd3), .5, top * .5, 0, 0, -.35); wheelPair(g, 0, half); return g; };
      const tailStand = (x, z, top, yaw) => { const g = G(x, z, yaw); for (const s of [-1, 1]) box(g, .14, top - .4, .14, steel, 0, .4 + (top - .4) / 2, s * .8, 0, 0, true); box(g, .18, .18, 1.9, steel, 0, top, 0); wheelPair(g, 0, 1.1, .32); return g; };
      const section = (a, b2) => { const dx = b2[0] - a[0], dz = b2[1] - a[1], dy = b2[2] - a[2], hz = Math.hypot(dx, dz), Lg = Math.hypot(hz, dy), yaw = Math.atan2(dz, dx);
        const g = new THREE.Group(); g.position.copy(V3(a[0], a[2], a[1])); g.rotation.order = "YZX"; g.rotation.y = yaw; g.rotation.z = Math.atan2(dy, hz); scene.add(g);
        const hw = .55, Ht = .85;   // light truss under the tube
        for (const s of [-1, 1]) { box(g, Lg, .12, .12, steel, Lg / 2, -.05, s * hw); box(g, Lg - 1, .12, .12, steel, Lg / 2, -Ht, s * hw); }
        for (let x = .5; x <= Lg - .4; x += 2.2) { for (const s of [-1, 1]) box(g, .07, Ht, .07, steelD, x, -Ht / 2, s * hw); box(g, .07, .07, 2 * hw, steelD, x, -Ht, 0); }
        for (let x = .5; x < Lg - 2.6; x += 2.2) for (const s of [-1, 1]) box(g, .05, Math.hypot(2.2, Ht), .05, steelD, x + 1.1, -Ht / 2, s * hw, 0, Math.atan2(2.2, Ht) * ((x / 2.2 | 0) % 2 ? 1 : -1));
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, Lg, 16), tubeM); tb.rotation.z = Math.PI / 2; tb.position.set(Lg / 2, .62, 0); tb.castShadow = true; g.add(tb);
        for (let x = 1.5; x < Lg; x += 3) { const rb = new THREE.Mesh(new THREE.TorusGeometry(.64, .035, 4, 14), L(0xd9dcda)); rb.rotation.y = Math.PI / 2; rb.position.set(x, .62, 0); g.add(rb); }
        for (const x of [0, Lg]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, .25, 16), L(0xc9cdcb)); cap.rotation.z = Math.PI / 2; cap.position.set(x, .62, 0); g.add(cap); }
        // head: drum housing and a short drop chute onto the next section
        box(g, 1.4, 1.5, 1.5, L(0xe4e6e3), Lg + .3, .55, 0, 0, 0, true); box(g, .9, 1.1, 1.1, L(0x8d9499), Lg + .5, -.6, 0);
        // tail: hopper box that catches the stone from the section above
        box(g, 1.6, .9, 1.6, L(0xe4e6e3), .6, 1.35, 0, 0, 0, true);
        return { yaw, hz }; };
      let tailY = H0, prevHead = null;
      for (let i = 0; i < nSeg; i++) {
        const d0 = i * sl - (i ? 1.6 : 0), d1 = (i + 1) * sl - (i === nSeg - 1 ? 0 : 1.6);   // each section starts just under the head of the one before
        const p0 = along(Math.max(0, d0)), p1 = along(d1), headY = i === nSeg - 1 ? yOf(nR - 1) : tailY + 1.7;
        const a = [p0[0], p0[1], tailY], b2 = [p1[0], p1[1], headY], { yaw, hz } = section(a, b2);
        const ux = (b2[0] - a[0]) / hz, uz = (b2[1] - a[1]) / hz;
        aFrame(b2[0] - ux * 3.2, b2[1] - uz * 3.2, headY - (headY - tailY) * 3.2 / hz - .95, yaw);
        if (i) tailStand(a[0] + ux * 1.2, a[1] + uz * 1.2, tailY + (headY - tailY) * 1.2 / hz - .95, yaw);
        tailY = headY - 1.25; }
      for (let k = nR; k < route.length; k++) { const a = [route[k - 1][0], route[k - 1][1], yOf(k - 1)], b2 = [route[k][0], route[k][1], yOf(k)]; const lastSeg = true; gallery(a, b2, true, 0);
        if (lastSeg) {   // (v113) across the wharf deck where trucks pass: only the two outer legs, the middle two removed
          const dx = b2[0] - a[0], dz = b2[1] - a[1], hz = Math.hypot(dx, dz), yaw = Math.atan2(dz, dx);
          for (const s of [9, Math.floor((hz - 2) / 9) * 9]) { const u = s / hz; trestle(a[0] + dx * u, a[1] + dz * u, a[2] + (b2[2] - a[2]) * u - 1.4, yaw); } }
        trestle(a[0], a[1], a[2] - 1.4, Math.atan2(b2[1] - a[1], b2[0] - a[0]), 2.6); }
      window.CONV_END = route[route.length - 1]; }
    // ---- 3. control cabin on a lattice tower at the end of the gallery
    { const cx = CONV_END[0], cz = CONV_END[1] - 3.2, top = 8.4, g = G(cx, cz, 0);
      for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) box(g, .3, top, .3, steel, x, top / 2, z, 0, 0, true);
      for (let y = 2; y < top; y += 2.2) for (const [w, d, x, z] of [[3.6, .12, 0, -1.8], [3.6, .12, 0, 1.8], [.12, 3.6, -1.8, 0], [.12, 3.6, 1.8, 0]]) box(g, w, .12, d, steelD, x, y, z);
      for (let y = 0; y < top - 2; y += 2.2) for (const s of [-1, 1]) { box(g, .08, Math.hypot(3.6, 2.2), .08, steelD, 0, y + 1.1, s * 1.8, 0, Math.atan2(3.6, 2.2) * (y / 2.2 % 2 < 1 ? 1 : -1)); }
      box(g, 6.4, .2, 6.4, L(0xa9b0b4), 0, top, 0, 0, 0, true);   // grated platform
      for (const [w, d, x, z] of [[6.4, .05, 0, -3.2], [6.4, .05, 0, 3.2], [.05, 6.4, -3.2, 0], [.05, 6.4, 3.2, 0]]) { box(g, w, .05, d, L(0xd8dde0), x, top + 1.05, z); box(g, w, .05, d, L(0xd8dde0), x, top + .55, z); }
      box(g, 3.6, 2.6, 2.4, L(0xdfe5ea), .4, top + 1.4, .3, 0, 0, true); box(g, 3.8, .14, 2.6, L(0x9c4a4f), .4, top + 2.78, .3, 0, 0, true);   // container cabin, maroon roof
      box(g, 3.2, 1.0, .05, L(0x24323d), .4, top + 1.6, 1.53); box(g, .05, 1.0, 1.6, L(0x24323d), 2.22, top + 1.6, .3);   // windows
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshBasicMaterial({ color: 0xd8261f })); sg.position.set(-1.6, top - 1.6, 1.82); g.add(sg); }
    // ---- 4. open shuttle belt along the berth on wheeled A-frames, fed from under the cabin
    gallery([CONV_END[0], CONV_END[1] - 6, 7.6], [CONV_END[0] + 4, -941.2, 4.8], true, 0);
    const SB0 = [-84, -941.2, 4.8], SB1 = [-20, -941.2, 4.8];
    { const g = gallery(SB0, SB1, false, 0);
      for (let x = SB0[0] + 4; x < SB1[0]; x += 8) { const t = G(x, SB0[1], 0); for (const s of [-1, 1]) { box(t, .22, 3.6, .22, steel, s * 1.0, 1.85, -1.3, 0, s * .22); box(t, .22, 3.6, .22, steel, s * 1.0, 1.85, 1.3, 0, s * .22); }
        box(t, 2.6, .16, .16, steelD, 0, 3.5, -1.3); box(t, 2.6, .16, .16, steelD, 0, 3.5, 1.3); box(t, 3.0, .18, 2.8, steelD, 0, .5, 0);
        for (const sx of [-1.4, 1.4]) for (const sz of [-1.3, 1.3]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .25, 10), L(0x1b1c1e)); w.rotation.x = Math.PI / 2; w.position.set(sx, .3, sz); t.add(w); } } }
    // ---- 5. the bulk coaster A CHÂU 18 (bow east), two open holds
    const SH = { Lh: 72, B: 13, bow: 10, D: 3.3 }, scx = -49, scz = zS - OV - 1 - SH.B / 2;
    { const { Lh, B, bow, D } = SH, g = G(scx, scz, 0);
      hull(g, Lh, B, bow, -3, 1.9, 0xb23a2a); hull(g, Lh, B, bow, 1.9, 2.7, 0x1f4fa0); hull(g, Lh, B, bow, 2.7, D, 0x2f8a4a); hull(g, Lh - .6, B - .6, bow - .3, D, D + .08, 0x3a9a58);
      rail(g, Lh - .3, B - .3, bow - .2, D + .9, 0x2f8a4a);
      const brown = L(0x9b6a52), coam = L(0x2f8a4a), holds = [[-19.5, 1], [3, 23]];
      for (const [x0, x1] of holds) { const w = x1 - x0, xc = (x0 + x1) / 2, hb = B / 2 - 1.2;
        box(g, w, .1, 2 * hb, brown, xc, D + .1, 0); for (const s of [-1, 1]) { box(g, w, 1.6, .3, coam, xc, D + .8, s * hb); box(g, w - .2, 1.5, .05, brown, xc, D + .8, s * (hb - .17)); }
        for (const s of [-1, 1]) { box(g, .3, 1.6, 2 * hb, coam, xc + s * w / 2, D + .8, 0); box(g, .05, 1.5, 2 * hb - .4, brown, xc + s * (w / 2 - .17), D + .8, 0); } }
      for (const [x, n] of [[-23, 5], [25.5, 4]]) for (let k = 0; k < n; k++) box(g, .5, 2.6, B - 3, L(0x9aa0a4), x + (k - n / 2) * .55, D + 1.3, 0, 0, 0, true);   // stacked hatch covers
      // accommodation aft: white tiers, dark window bands, maroon roof, mast with flag
      box(g, 9, 2.8, 11, white, -31, D + 1.4, 0, 0, 0, true); box(g, 7, 2.5, 10, white, -31.6, D + 4.05, 0, 0, 0, true); box(g, 5, 2.2, 11.6, white, -31.2, D + 6.4, 0, 0, 0, true);
      box(g, 9.06, .6, 11.06, L(0x26323c), -31, D + 2, 0); box(g, 5.06, .7, 11.66, L(0x26323c), -31.2, D + 6.6, 0); box(g, 5.6, .18, 12.2, L(0x8f3c42), -31.2, D + 7.6, 0, 0, 0, true); box(g, 7.4, .15, 10.4, L(0x3d7fc0), -31.6, D + 5.35, 0);
      const ms = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 5, 6), L(0xe9e9e4)); ms.position.set(-31, D + 10, 0); g.add(ms);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .9), new THREE.MeshLambertMaterial({ color: 0xda251d, side: THREE.DoubleSide })); fl.position.set(-31.8, D + 12, 0); g.add(fl);
      box(g, 3, 1.2, 4, L(0x3a9a58), 30, D + .6, 0); for (const z of [-2.5, 2.5]) { const wn = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1, 10), L(0x2f6f4a)); wn.rotation.x = Math.PI / 2; wn.position.set(28, D + .6, z); g.add(wn); }
      for (const s of [-1, 1]) plane(g, 9, 1.2, nameTex("A CHÂU 18"), Lh / 2 - bow - 3, 2.3, s * (B / 2 + .06), s > 0 ? 0 : Math.PI);
      // stone piles growing under the spouts
      for (const x of [-9, 13]) { const p = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.0, 14), L(0x55585a)); p.position.set(x, D + 1.1, -1.5); g.add(p); }
      for (let k = 0; k < 4; k++) { const wx = scx - Lh / 2 + 8 + k * 18; scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(wx, D + .8, scz + B / 2), V3(wx + (k % 2 ? 4 : -4), .7, zS - OV + .7)]), lineMat(0xd8d2c0))); } }
    // ---- 6. two telescopic shiploaders on wheeled bases, white tube arms out over the holds, spouts down, stone streaming
    for (const lx of [scx - 9, scx + 13]) { const bz = -942.8, g = G(lx, bz, 0);
      box(g, 3.2, 1.0, 2.6, L(0xc9ced1), 0, 1.1, 0, 0, 0, true); for (const sx of [-1.2, 1.2]) for (const sz of [-1.2, 1.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .35, 12), L(0x1b1c1e)); w.rotation.x = Math.PI / 2; w.position.set(sx, .45, sz); g.add(w); }
      box(g, 1.2, 3.4, 1.2, L(0xc9ced1), 0, 3.0, 0, 0, 0, true);
      const tipZ = scz - 1.5 - bz, tipY = 11, a = new THREE.Vector3(0, 4.6, 0), b3 = new THREE.Vector3(0, tipY, -tipZ), d = b3.clone().sub(a), Lr = d.length();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, Lr, 14), white); arm.position.copy(a.clone().add(b3).multiplyScalar(.5)); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); arm.castShadow = true; g.add(arm);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.6), white); hd.position.set(0, tipY + .2, -tipZ); g.add(hd);
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, tipY - 5.4, 12), white); sp.position.set(0, (tipY + 5.4) / 2 - .4, -tipZ); sp.castShadow = true; g.add(sp);
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(.22, .45, 1.6, 8), L(0x4a4c4e)); stream.position.set(0, 4.5, -tipZ); g.add(stream);
      anim.push(t => { stream.scale.x = stream.scale.z = 1 + .12 * Math.sin(t * 9 + lx); }); }
    anim.push(t => { for (const bt of belts) bt.offset.x = -(t * .55) % 1; });
  }
}

/* ================= (v173, ảnh ledat) CANO: white GRP launch with a lofted deep-V hull (dark rub rail, two dark side stripes, grey antifouling),
   stainless bow rails, two styles: 0 = passenger cano (long cabin with a window band and sloped windscreen, teal bow deck, orange life rings,
   flag mast, plate number), 1 = cabin launch (short cabin with 3-pane windscreen, roof grab rails, light mast with red/blue/orange beacons and a
   searchlight, grey bow seats, black outboard motor). Waterline at local y 0, front = +x. ================= */
const CANO = (() => {
  const mc = {}, M = (c, o) => mc[c + (o ? "e" : "")] || (mc[c + (o ? "e" : "")] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {})));
  const bx = (g, w, h, d, c, x, y, z, sh = false) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? M(c) : c); o.position.set(x, y, z); o.castShadow = sh; g.add(o); return o; };
  const cy = (g, r0, r1, h, c, x, y, z, seg = 8) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof c === "number" ? M(c) : c); o.position.set(x, y, z); g.add(o); return o; };
  const pole = (g, p0, p1, r, c) => { const a = new THREE.Vector3(...p0), e = new THREE.Vector3(...p1), m = cy(g, r, r, a.distanceTo(e), c, 0, 0, 0, 5); m.position.copy(a).add(e).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.sub(a).normalize()); return m; };
  const X0 = -4.2, X1 = 4.4, LEN = X1 - X0, YB = -.6, YT = 1.4;
  const hb = x => { const t = Math.min(1, Math.max(0, (x - X0) / LEN)); return Math.max(.04, 1.3 * (t > .52 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - .52) / .48, 2))) : 1)); };
  const sh = x => { const t = (x - X0) / LEN; return .78 + .3 * Math.pow(Math.max(0, (t - .55) / .45), 1.5); };
  const kl = x => { const t = (x - X0) / LEN; return -.52 + .62 * Math.pow(Math.max(0, (t - .72) / .28), 1.4); };
  const sec = (x, a) => [hb(x) * Math.pow(Math.cos(a), .35), sh(x) + (kl(x) - sh(x)) * (1 - Math.cos(a))];
  const hullG = (() => { const N = 32, Mm = 8, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const x = X0 + LEN * i / N; for (let j = 0; j <= 2 * Mm; j++) { const sd = j <= Mm ? 1 : -1, u = j <= Mm ? j / Mm : (2 * Mm - j) / Mm, [z, y] = sec(x, u * Math.PI / 2); pos.push(x, y, sd * z); uv.push(i / N, (y - YB) / (YT - YB)); } }
    const W = 2 * Mm + 1; for (let i = 0; i < N; i++) for (let j = 0; j < 2 * Mm; j++) { const a = i * W + j, b = a + W; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const transG = (() => { const pts = []; for (let j = 0; j <= 8; j++) { const [z, y] = sec(X0, j / 8 * Math.PI / 2); pts.push(new THREE.Vector2(z, y)); } for (let j = 8; j >= 0; j--) { const [z, y] = sec(X0, j / 8 * Math.PI / 2); pts.push(new THREE.Vector2(-z, y)); }
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts)); g.rotateY(-Math.PI / 2); g.translate(X0, 0, 0); return g; })();
  const deckG = (() => { const pts = []; for (let x = X0 + .05; x <= X1 - .4; x += .2) pts.push(new THREE.Vector2(x, hb(x) - .1)); for (let x = X1 - .4; x >= X0 + .05; x -= .2) pts.push(new THREE.Vector2(x, -(hb(x) - .1)));
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts)); g.rotateX(Math.PI / 2); return g; })();
  const hullT = (stripes) => { const c = document.createElement("canvas"); c.width = 16; c.height = 256; const g = c.getContext("2d"), Y = y => 256 - (y - YB) / (YT - YB) * 256;
    g.fillStyle = "#f6f7f6"; g.fillRect(0, 0, 16, 256); g.fillStyle = "#c9cdd0"; g.fillRect(0, Y(-.02), 16, 256); g.fillStyle = "#2c3034"; g.fillRect(0, Y(.86), 16, Y(.74) - Y(.86));
    if (stripes) { g.fillStyle = stripes; g.fillRect(0, Y(.5), 16, Y(.44) - Y(.5)); g.fillRect(0, Y(.36), 16, Y(.33) - Y(.36)); }
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }); };
  const HT = [hullT("#1f6fb5"), hullT("#3a3e42")];
  const glass = M(0x1d2a36), white = M(0xf6f7f6), steel = M(0xc8ced2), teal = M(0x2ec4b6), seat = M(0x6b7177);
  const flagT = (() => { const c = document.createElement("canvas"); c.width = 48; c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#da251d"; g.fillRect(0, 0, 48, 32); g.fillStyle = "#ffdd00"; g.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 4.5 : 11, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(24 + Math.cos(a) * r, 17 + Math.sin(a) * r); } g.fill(); return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }); })();
  const plateT = no => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#1f4fa0"; g.font = "800 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(no, 128, 34); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }); };
  const rails = (g, xa, xb, y) => { for (const s of [-1, 1]) { const pts = []; for (let x = xa; x <= xb + .01; x += .25) pts.push([x, sh(x) + y, s * (hb(x) - .12)]);
      for (let k = 0; k < pts.length - 1; k++) pole(g, pts[k], pts[k + 1], .025, steel); for (let k = 0; k < pts.length; k += 3) pole(g, [pts[k][0], sh(pts[k][0]), pts[k][2]], pts[k], .02, steel); } };
  return function canoModel(style, no) {
    const g = new THREE.Group();
    { const h = new THREE.Mesh(hullG, HT[style]); h.castShadow = true; g.add(h); g.add(new THREE.Mesh(transG, HT[style])); const d = new THREE.Mesh(deckG, M(0xe9ecec)); d.position.y = .5; g.add(d); }
    let flag = null;
    if (style === 0) {
      bx(g, 4.6, 1.2, 2.25, white, -1.1, 1.1, 0, true); bx(g, 4.9, .14, 2.45, white, -1.2, 1.76, 0);
      for (const s of [-1, 1]) { bx(g, 3.6, .42, .03, glass, -1.25, 1.22, s * 1.13); for (let k = 0; k < 6; k++) bx(g, .06, .44, .04, white, -2.95 + k * .68, 1.22, s * 1.14); }
      { const ws = bx(g, .05, .85, 2.0, glass, 1.45, 1.15, 0); ws.rotation.z = .55; const fr = bx(g, .7, .1, 2.25, white, 1.55, .62, 0); }
      bx(g, 2.4, .02, 2.0 * .9, teal, 2.6, .52, 0); for (const s of [-1, 1]) pole(g, [1.6, .53, s * .35], [3.8, .53, s * .1], .03, white);   // teal bow deck with white chevron
      rails(g, 1.6, 3.9, .45);
      for (const [x, z] of [[-.6, -.55], [-2.2, .55]]) { const lr = new THREE.Mesh(new THREE.TorusGeometry(.32, .09, 6, 14), M(0xf26a1b)); lr.rotation.x = Math.PI / 2; lr.position.set(x, 1.9, z); g.add(lr); }
      cy(g, .035, .035, 1.6, white, -3.2, 2.6, 0, 5); flag = new THREE.Mesh(new THREE.PlaneGeometry(.6, .4), flagT); flag.position.set(-3.52, 3.15, 0); g.add(flag);
      cy(g, .22, .22, .25, white, -2.6, 1.95, -.5, 10); bx(g, .9, .14, .14, M(0xdddddd), -2.6, 2.15, -.5);   // radar dome + antenna bar
      for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .35), plateT(no)); p.position.set(.2, 1.55, s * 1.135); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    } else {
      bx(g, 3.0, 1.35, 2.2, white, -.4, 1.17, 0, true); bx(g, 3.6, .16, 2.5, white, -.55, 1.92, 0);
      { const ws = bx(g, .05, .85, 1.9, glass, 1.2, 1.3, 0); ws.rotation.z = .25; for (const z of [-.33, .33]) { const m = bx(g, .07, .9, .07, white, 1.21, 1.3, z); m.rotation.z = .25; } }
      for (const s of [-1, 1]) { bx(g, 1.0, .55, .03, glass, .45, 1.35, s * 1.1); bx(g, .9, .55, .03, glass, -.9, 1.35, s * 1.1); pole(g, [-1.8, 2.05, s * .8], [.6, 2.05, s * .8], .025, steel); }
      cy(g, .05, .05, 1.1, white, -1.4, 2.5, 0, 6); bx(g, .06, .06, .7, white, -1.4, 2.75, 0);
      for (const [z, c] of [[-.32, 0x2050e0], [.32, 0xf08a20], [0, 0xe02020]]) cy(g, .09, .09, .16, M(c, { emissive: c }), -1.4, z ? 2.86 : 3.12, z, 8);
      { const sl = cy(g, .13, .13, .18, M(0x222222), .55, 2.12, -.75, 10); sl.rotation.z = Math.PI / 2; }
      for (const s of [-1, 1]) { bx(g, .8, .35, .55, seat, 2.0, .7, s * .6); bx(g, .8, .5, .12, seat, 2.0, .9, s * .92); }
      rails(g, 1.4, 4.0, .5);
      bx(g, .35, .95, .5, M(0x151617), -4.45, .4, 0, true); bx(g, .55, .55, .6, M(0x151617), -4.5, 1.05, 0, true); bx(g, .3, .7, .14, M(0x2a2c2e), -4.35, -.15, 0);   // outboard motor
      flag = new THREE.Mesh(new THREE.PlaneGeometry(.5, .33), flagT); flag.position.set(-1.68, 2.85, 0); g.add(flag);
    }
    return { g, flag };
  };
})();

/* ================= (v100) THUYỀN ĐÁNH CÁ chạy qua lại trên biển quanh cầu cảng (ledat) =================
   Vietnamese wooden fishing boats: blue hull with red waterline band and a raised bow, white wheelhouse aft, mast with a red flag,
   net piles and floats on deck, a white wake. Each follows a slow loop (ellipse) in open water clear of the wharf and the berthed ships,
   bobbing and rolling gently. */
function buildFishingBoats() {
  const FAR2 = 520 * 520;   // (v173) boats far from the camera are hidden (saves draw calls on phones)
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const bx = (g, w, h, d, c, x, y, z, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; g.add(o); return o; };
  const wakeT = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr;
    g.beginPath(); g.moveTo(26, 0); g.lineTo(38, 0); g.lineTo(64, 256); g.lineTo(0, 256); g.fill(); return new THREE.CanvasTexture(c); })();
  /* (v173, ảnh ledat) detailed Vietnamese fishing boat: lofted wooden hull with a high sweeping bow (blue topsides, white boot stripe, red bottom,
     grey gunwale cap), transom stern, raised foredeck, two-tier white wheelhouse with blue roofs and window bands, a row of squid-lamp bulbs,
     tall blue/white foremast with banded lantern top and cross-arm, blue derrick boom, red flags with the yellow star, bunting from the masthead
     to the wheelhouse mast, blue basket boat (thúng chai), hatch covers, net pile with floats, bamboo poles, bow spray and wake. Front = +x. */
  const X0 = -4.6, X1 = 5.0, hb = x => { const t = clamp((x - X0) / (X1 - X0), 0, 1); return Math.max(.05, 1.55 * Math.min(1, .86 + .5 * t) * (t > .5 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - .5) / .5, 2))) : 1)); };
  const sheer = x => { const t = (x - X0) / (X1 - X0); return 1.0 + 1.25 * Math.pow(Math.max(0, (t - .55) / .45), 2) + .12 * Math.max(0, (.12 - t) / .12); };
  const keel = x => { const t = (x - X0) / (X1 - X0); return -.95 + .55 * Math.pow(Math.max(0, (t - .72) / .28), 1.5) + .25 * Math.max(0, (.08 - t) / .08); };
  const YB = -1.0, YT = 2.4;
  const HULLG = (() => { const N = 40, M = 10, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N, b = hb(x), top = sheer(x), bot = keel(x);
      for (let j = 0; j <= 2 * M; j++) { const side = j <= M ? 1 : -1, u = j <= M ? j / M : (2 * M - j) / M, a = u * Math.PI / 2;
        const z = side * b * Math.pow(Math.cos(a), .55), y = top + (bot - top) * (1 - Math.cos(a)) * 1.0 + (bot - top) * 0 ; pos.push(x, u === 1 ? bot : y, z); uv.push(i / N, ((u === 1 ? bot : y) - YB) / (YT - YB)); } }
    const W = 2 * M + 1; for (let i = 0; i < N; i++) for (let j = 0; j < 2 * M; j++) { const a = i * W + j, b2 = a + W; idx.push(a, b2, a + 1, b2, b2 + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const hullMat = {}, hullM = col => hullMat[col] || (hullMat[col] = (() => { const c = document.createElement("canvas"); c.width = 16; c.height = 256; const g = c.getContext("2d"), Y = y => 256 - (y - YB) / (YT - YB) * 256;
    g.fillStyle = "#" + new THREE.Color(col).getHexString(); g.fillRect(0, 0, 16, 256); g.fillStyle = "#b8282a"; g.fillRect(0, Y(.02), 16, 256); g.fillStyle = "#f2f2ee"; g.fillRect(0, Y(.12), 16, Y(.02) - Y(.12));
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, Y(.75), 16, 3); const t = new THREE.CanvasTexture(c); return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); })());
  const capM = L(0x9aa0a4), deckM = L(0x8a6a4a), whiteM = L(0xf4f4f0), glassM = L(0x1f2c38);
  const deckG = (() => { const pts = []; for (let x = X0 + .05; x <= 4.2; x += .2) pts.push(new THREE.Vector2(x, hb(x) - .12)); for (let x = 4.2; x >= X0 + .05; x -= .2) pts.push(new THREE.Vector2(x, -(hb(x) - .12)));
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts)); g.rotateX(Math.PI / 2); return g; })();
  const capG = (() => { const pos = [], idx = []; let n = 0; for (const s of [1, -1]) { for (let i = 0; i <= 40; i++) { const x = X0 + (X1 - X0) * i / 40, b = hb(x) * s, y = sheer(x); pos.push(x, y + .07, b, x, y + .07, b - s * .16, x, y - .05, b + s * .03); }
      for (let i = 0; i < 40; i++) { const a = n + i * 3, c = a + 3; idx.push(a, c, a + 1, c, c + 1, a + 1, a, a + 2, c, c, a + 2, c + 2); } n += 41 * 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const transomG = (() => { const pts = []; for (let j = 0; j <= 10; j++) { const a = j / 10 * Math.PI / 2; pts.push(new THREE.Vector2(hb(X0) * Math.pow(Math.cos(a), .55), sheer(X0) + (keel(X0) - sheer(X0)) * (1 - Math.cos(a)))); }
    for (let j = 10; j >= 0; j--) { const a = j / 10 * Math.PI / 2; pts.push(new THREE.Vector2(-hb(X0) * Math.pow(Math.cos(a), .55), sheer(X0) + (keel(X0) - sheer(X0)) * (1 - Math.cos(a)))); }
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts)); g.rotateY(-Math.PI / 2); g.translate(X0, 0, 0); return g; })();
  const flagM = (() => { const c = document.createElement("canvas"); c.width = 96; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#da251d"; g.fillRect(0, 0, 96, 64); g.fillStyle = "#ffdd00"; g.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(48 + Math.cos(a) * r, 33 + Math.sin(a) * r); } g.fill(); return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }); })();
  const sprayT = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.25, "rgba(255,255,255,.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 64); g.quadraticCurveTo(40, 0, 128, 40); g.lineTo(128, 64); g.fill(); return new THREE.CanvasTexture(c); })();
  const bulbG = new THREE.SphereGeometry(.09, 6, 4), bulbM = new THREE.MeshLambertMaterial({ color: 0xfffbe8, emissive: 0x77705a });
  const cyl = (g, r0, r1, h, c, x, y, z, seg = 8) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); g.add(o); return o; };
  const pole = (g, p0, p1, r, c) => { const a = new THREE.Vector3(...p0), e = new THREE.Vector3(...p1), m = cyl(g, r, r, a.distanceTo(e), c, 0, 0, 0, 6); m.position.copy(a).add(e).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.sub(a).normalize()); return m; };
  const BUNT = [0xda251d, 0xf2c21c, 0x2a8a4a, 0x2a6fb5, 0xf4f4f0, 0xe07a2a];
  const boat = (hull, cabin, s) => { const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.scale.setScalar(s); const BL = 0x2a7fd0;
    { const h = new THREE.Mesh(HULLG, hullM(hull)); h.castShadow = true; g.add(h); g.add(new THREE.Mesh(capG, capM)); g.add(new THREE.Mesh(transomG, hullM(hull))); const d = new THREE.Mesh(deckG, deckM); d.position.y = .62; g.add(d); }
    bx(g, 1.2, .14, hb(3.7) * 1.7, 0x8a6a4a, 3.7, 1.25, 0, false); bx(g, .1, .62, hb(3.1) * 1.8, hull, 3.1, .95, 0, false);                         // raised foredeck + its front wall
    for (const sz of [-1, 1]) { const an = bx(g, .35, .45, .08, 0x2a2a2a, 4.3, 1.55, sz * (hb(4.3) + .02), false); an.rotation.x = sz * .1; }        // anchors
    bx(g, .5, .5, .5, 0x3a3c3e, 4.4, 2.15, 0, false);                                                                                                // windlass bitt
    // wheelhouse: lower cabin + upper bridge, blue roofs, window bands, railings, squid-lamp bulbs
    bx(g, 3.1, 1.45, 2.5, cabin, -2.45, 1.35, 0); bx(g, 3.5, .14, 2.95, BL, -2.45, 2.12, 0);
    for (const sz of [-1, 1]) { bx(g, 2.5, .5, .04, glassM, -2.35, 1.55, sz * 1.27, false); for (let k = 0; k < 4; k++) bx(g, .06, .5, .05, cabin, -3.4 + k * .7, 1.55, sz * 1.28, false); }
    bx(g, .04, .5, 2.0, glassM, -.88, 1.55, 0, false); bx(g, .04, 1.1, .7, 0x4a6a8a, -.88, 1.15, .7, false);
    bx(g, 2.1, 1.1, 2.1, cabin, -2.2, 2.75, 0); bx(g, 2.5, .12, 2.5, BL, -2.15, 3.36, 0); bx(g, .04, .45, 1.8, glassM, -1.14, 2.9, 0, false); for (const sz of [-1, 1]) bx(g, 1.6, .4, .04, glassM, -2.2, 2.9, sz * 1.06, false);
    bx(g, .9, .5, .9, BL, -3.6, 2.45, -.6);                                                                                                            // blue tank / locker on the cabin roof
    for (const sz of [-1, 1]) { for (let x = -3.9; x <= -1; x += .58) bx(g, .04, .5, .04, 0xf4f4f0, x, 2.45, sz * 1.4, false); bx(g, 3, .04, .04, 0xf4f4f0, -2.45, 2.7, sz * 1.4, false); }
    for (const sz of [-1, 1]) for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(bulbG, bulbM); b.position.set(-3.9 + k * .38, 1.98, sz * 1.38); g.add(b); }
    // masts, flags, boom, stays, bunting
    cyl(g, .085, .1, 2.6, BL, 2.5, 1.9, 0); cyl(g, .07, .085, 3.0, 0xf4f4f0, 2.5, 4.7, 0);
    bx(g, .12, .12, 1.6, 0xf4f4f0, 2.5, 5.6, 0, false); for (const sz of [-1, 1]) bx(g, .25, .25, .25, 0x3a3c3e, 2.5, 5.75, sz * .7, false);
    [[0xf4f4f0, 6.25], [0xda251d, 6.42], [0xf2c21c, 6.56], [0xf4f4f0, 6.7]].forEach(([c, y]) => cyl(g, .16, .16, .15, c, 2.5, y, 0, 10)); cyl(g, .02, .02, .7, 0x333333, 2.5, 7.1, 0, 4);
    pole(g, [2.5, 2.6, 0], [-.9, 3.3, 0], .06, BL); bx(g, 1.4, .08, .08, 0xb7c2c8, 1.8, 3.15, 0, false);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .73), flagM); flag.position.set(1.95, 7.05, 0); g.add(flag);
    cyl(g, .045, .05, 1.6, 0xf4f4f0, -2.6, 4.2, 0); const flag2 = new THREE.Mesh(new THREE.PlaneGeometry(.8, .53), flagM); flag2.position.set(-3.0, 4.7, 0); g.add(flag2);
    { const P = [[2.5, 6.9, 0, 4.9, 1.9, 0], [2.5, 6.0, 0, -.9, 3.36, 1.0], [2.5, 6.0, 0, -.9, 3.36, -1.0], [2.5, 5.6, .7, 2.6, sheer(2.6), hb(2.6)], [2.5, 5.6, -.7, 2.6, sheer(2.6), -hb(2.6)]], pts = [];
      for (const p of P) pts.push(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Vector3(p[3], p[4], p[5])); g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x555555 }))); }
    { const a = new THREE.Vector3(2.5, 6.9, 0), e = new THREE.Vector3(-2.6, 4.9, 0), n = 14, tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([-.09, 0, 0, .09, 0, 0, 0, -.22, 0], 3));
      for (let k = 1; k < n; k++) { const f = k / n, p = a.clone().lerp(e, f); p.y -= Math.sin(f * Math.PI) * .45; const m = new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: BUNT[k % BUNT.length], side: THREE.DoubleSide })); m.position.copy(p); m.rotation.y = Math.PI / 2; g.add(m); }
      const pts = []; for (let k = 0; k <= n; k++) { const f = k / n, p = a.clone().lerp(e, f); p.y -= Math.sin(f * Math.PI) * .45; pts.push(p); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x777777 }))); }
    // deck gear: basket boat, hatch covers, net pile with floats, bamboo poles
    { const tb = new THREE.Mesh(new THREE.SphereGeometry(.75, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), L(0x2f86c8)); tb.rotation.x = Math.PI; tb.scale.y = .45; tb.position.set(.9, 1.0, .2); tb.rotation.z = .15; g.add(tb);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.75, .05, 4, 16), L(0x1f5f98)); rim.rotation.x = Math.PI / 2; rim.position.set(.9, 1.0, .2); g.add(rim); }
    for (const [x, z] of [[-.3, -.6], [-.3, .6], [1.7, -.55]]) { bx(g, .8, .14, .8, BL, x, .7, z, false); bx(g, .6, .04, .6, 0x5a7a92, x, .78, z, false); }
    bx(g, 1.0, .4, 1.0, 0x2f5f3a, 1.8, .85, .6, false); for (let k = 0; k < 4; k++) bx(g, .2, .2, .2, k % 2 ? 0xf2a33a : 0xf4f4f0, 1.5 + k * .22, 1.12, .4 + (k % 2) * .35, false);
    pole(g, [3.4, 1.4, 1.2], [-3.8, 2.3, 1.7], .035, 0xc8a46a); pole(g, [3.4, 1.4, -1.1], [-3.8, 2.3, -1.8], .035, 0xc8a46a); pole(g, [2.3, 1.2, .9], [-1, 1.95, 1.45], .03, 0xb89458);
    // bow spray + wake
    const sp = []; for (const sz of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.1), new THREE.MeshBasicMaterial({ map: sprayT, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide })); m.position.set(3.0, .5, sz * (hb(3.2) + .15)); m.rotation.y = sz * .18; g.add(m); sp.push(m); }
    const wk = new THREE.Mesh(new THREE.PlaneGeometry(5 * s, 18 * s), new THREE.MeshBasicMaterial({ map: wakeT, transparent: true, depthWrite: false })); wk.rotation.x = -Math.PI / 2; wk.rotation.z = Math.PI / 2; wk.position.set(-12 * s, .06, 0); root.add(wk);
    g.children.forEach(c => { c.position.y -= .05; }); scene.add(root); const B = { root, g, flag, flag2, sp }; (window.FISHBOATS = window.FISHBOATS || []).push(B); return B; };
  // loops in open water (site coords): [cx, cz, rx, rz, speed m/s, direction, phase]
  const LOOPS = [[-215, -840, 75, 20, 3.2, 1, 0], [95, -846, 70, 16, 2.8, -1, 2], [0, -1035, 330, 26, 4.0, 1, 1], [-60, -1130, 260, 45, 3.5, -1, 4],
    [305, -905, 38, 95, 3.0, 1, 3], [-345, -925, 36, 85, 3.0, -1, 5], [210, -1080, 120, 40, 3.6, 1, 2.5]];
  const HULL = [0x2a6fb5, 0x2f8a6a, 0x1f5fa0, 0x2a6fb5, 0x3a7fc0, 0x2f8a6a, 0x1f5fa0], CAB = [0xf4f4f0, 0xe8e2cf, 0xf4f4f0, 0xd9e6ee, 0xf4f4f0, 0xe8e2cf, 0xf4f4f0];
  LOOPS.forEach(([cx, cz, rx, rz, v, dir, ph], k) => { const B = boat(HULL[k], CAB[k], k % 3 === 2 ? 1.15 : 1), w = dir * v / ((rx + rz) / 2);
    anim.push(t => { const a = ph + w * t, x = cx + rx * Math.cos(a), z = cz + rz * Math.sin(a), dx = -rx * Math.sin(a) * w, dz = rz * Math.cos(a) * w;
      B.root.position.copy(V3(x, -1.3, z)); B.root.rotation.y = Math.atan2(dz, dx); B.root.visible = B.root.position.distanceToSquared(camera.position) < FAR2; if (!B.root.visible) return;
      B.g.position.y = .12 * Math.sin(t * 1.6 + k); B.g.rotation.x = .05 * Math.sin(t * 1.1 + k * 2); B.g.rotation.z = .025 * Math.sin(t * 1.4 + k);
      B.flag.rotation.y = .3 * Math.sin(t * 4 + k); B.flag2.rotation.y = .3 * Math.sin(t * 4.4 + k); }); });
  // (v103) ledat: thêm tàu đánh cá cỡ lớn (~22 m) cho dễ nhìn: same boat ×2.4 plus outrigger booms, a second mast and a big name number on the bow
  const BIG = [[-120, -1075, 210, 32, 4.2, 1, .5, 0x1f5fa0, "KH-90123-TS"], [160, -1160, 230, 40, 4.6, -1, 2.2, 0x2a6fb5, "KH-91568-TS"],
    [-330, -1020, 60, 120, 3.8, 1, 4.1, 0x2f8a6a, "KH-90877-TS"], [350, -1000, 55, 110, 3.8, -1, 1.3, 0x1f5fa0, "KH-92045-TS"]];
  BIG.forEach(([cx, cz, rx, rz, v, dir, ph, hull, no], k) => { const B = boat(hull, 0xf4f4f0, 2.4), w = dir * v / ((rx + rz) / 2);
        for (const s of [-1, 1]) { const bm = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, 5.5, 5), L(0x7a5a3a)); bm.position.set(2.5, 4.4, s * 2.1); bm.rotation.x = s * -1.0; B.g.add(bm); }
    const nt = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 48; const g = c.getContext("2d"); g.fillStyle = "#ffffff"; g.font = "800 34px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(no, 128, 26); return new THREE.CanvasTexture(c); })();
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .68), new THREE.MeshBasicMaterial({ map: nt, transparent: true })); p.position.set(1.6, .75, s * (hb(1.6) + .03)); if (s < 0) p.rotation.y = Math.PI; B.g.add(p); }
    anim.push(t => { const a = ph + w * t, x = cx + rx * Math.cos(a), z = cz + rz * Math.sin(a), dx = -rx * Math.sin(a) * w, dz = rz * Math.cos(a) * w;
      B.root.position.copy(V3(x, -1.3, z)); B.root.rotation.y = Math.atan2(dz, dx); B.root.visible = B.root.position.distanceToSquared(camera.position) < FAR2; if (!B.root.visible) return;
      B.g.position.y = .2 * Math.sin(t * 1.2 + k); B.g.rotation.x = .035 * Math.sin(t * .9 + k * 2); B.g.rotation.z = .018 * Math.sin(t * 1.1 + k);
      B.flag.rotation.y = .3 * Math.sin(t * 4 + k); B.flag2.rotation.y = .3 * Math.sin(t * 4.4 + k); }); });
  // (v173, ledat) canos running round the wharf: fast loops in open water clear of the berthed ships, planing bow-up with spray and a long wake
  const CLOOPS = [[45, -822, 50, 10, 8.5, 1, 0, 0, "KH 1088"], [-40, -995, 175, 12, 10, -1, 1.5, 1, "KH 1194"], [200, -830, 42, 20, 9, 1, 3, 0, "KH 1284"], [-300, -830, 40, 16, 8, -1, 4.5, 1, "KH 1302"]];
  CLOOPS.forEach(([cx, cz, rx, rz, v, dir, ph, st, no], k) => { const root = new THREE.Group(), C = CANO(st, no); root.add(C.g); scene.add(root); (window.CANOS = window.CANOS || []).push({ root });
    const wk = new THREE.Mesh(new THREE.PlaneGeometry(6, 26), new THREE.MeshBasicMaterial({ map: wakeT, transparent: true, depthWrite: false })); wk.rotation.x = -Math.PI / 2; wk.rotation.z = Math.PI / 2; wk.position.set(-16.5, .05, 0); root.add(wk);
    for (const sz of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), new THREE.MeshBasicMaterial({ map: sprayT, transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide })); m.position.set(2.2, .25, sz * 1.45); m.rotation.y = sz * .25; root.add(m); }
    const w = dir * v / ((rx + rz) / 2);
    anim.push(t => { const a = ph + w * t, x = cx + rx * Math.cos(a), z = cz + rz * Math.sin(a), dx = -rx * Math.sin(a) * w, dz = rz * Math.cos(a) * w;
      root.position.copy(V3(x, -1.3, z)); root.rotation.y = Math.atan2(dz, dx); root.visible = root.position.distanceToSquared(camera.position) < FAR2; if (!root.visible) return;
      C.g.position.y = .15 + .06 * Math.sin(t * 3 + k); C.g.rotation.z = .07 + .02 * Math.sin(t * 2.3 + k); C.g.rotation.x = -dir * .06 + .02 * Math.sin(t * 1.7 + k);   // planing: bow up, banked into the turn
      if (C.flag) C.flag.rotation.y = .4 * Math.sin(t * 7 + k); }); });
}
