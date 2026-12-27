/* ================= (v127) KHO BÃI DACINCO (ảnh flycam ledat): goods yard, containers, crawler crane, warehouse, fence, trees ================= */
function buildDacinco() {
  const D = DAC, g = new THREE.Group(); scene.add(g);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const box = (x0, x1, y0, y1, z0, z1, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), typeof m === "object" && m.isMaterial ? m : L(m)); o.position.copy(V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const rb = (x, z, w, h, d, y, rot, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m.isMaterial ? m : L(m)); o.position.copy(V3(x, y + h / 2, z)); o.rotation.y = rot; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const ribTex = (base) => canvasTex(128, 64, (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 6) { c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(x, 0, 2, H); c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(x + 3, 0, 1, H); }
    for (let i = 0; i < 25; i++) { c.fillStyle = `rgba(110,60,30,${Math.random() * .25})`; c.fillRect(Math.random() * W, Math.random() * H, 3 + Math.random() * 12, 2 + Math.random() * 8); } });
  const tinTex = (base) => canvasTex(128, 128, (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 8) { c.fillStyle = "rgba(0,0,0,.13)"; c.fillRect(x, 0, 3, H); } }, [6, 1]);

  /* ---- warehouse along the port road: white low-pitched roof, grey walls, green lean-to on the road side and at the north end ---- */
  { const [x0, x1, z0, z1] = D.wh, H = 6.2, xm = (x0 + x1) / 2, rise = 1.4;
    box(x0, x1, 0, H, z0, z1, new THREE.MeshLambertMaterial({ map: ribTex("#c9ccc8") }));
    const roofM = new THREE.MeshLambertMaterial({ map: tinTex("#f1f2ee"), side: THREE.DoubleSide }), half = (x1 - x0) / 2 + .6, ang = Math.atan2(rise, half);
    for (const sd of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(half, rise), z1 - z0 + 1.2), roofM); r.rotation.x = -Math.PI / 2; r.rotation.y = sd * ang; r.position.copy(V3(xm + sd * half / 2, H + rise / 2, (z0 + z1) / 2)); r.rotation.order = "YXZ"; r.rotation.set(-Math.PI / 2, 0, 0); r.rotateY(sd * ang); r.castShadow = true; g.add(r); }
    const gable = new THREE.Shape([new THREE.Vector2(-half + .6, 0), new THREE.Vector2(half - .6, 0), new THREE.Vector2(0, rise)]);
    for (const z of [z0, z1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(gable), L(0xc9ccc8)); m.position.copy(V3(xm, H, z)); g.add(m); }
    for (let z = z0 + 6; z < z1 - 6; z += 12) box(x0 - .05, x0 + .05, 0, 4.2, z - 2, z + 2, 0x4b545a);   // roll-up doors on the yard side
    const greenM = new THREE.MeshLambertMaterial({ map: tinTex("#5fae8a") });
    const [l0, l1] = D.whLean; box(l0, l1, 3.9, 4.1, z0, z1, greenM); for (let z = z0; z <= z1; z += 6) box(l1 - .15, l1, 0, 3.9, z - .08, z + .08, 0x6e767a);
    box(l0, l1 - .2, 0, 3, z0 + 4, z0 + 20, 0xd8dcd8); box(l0, l1 - .2, 0, 3, z1 - 18, z1 - 6, 0xb7c0c4);   // rooms under the lean-to
    const [a0, a1] = D.whAnnex; box(x0, l1, 0, 3.6, a0, a1, 0xe4e4de); box(x0 - .4, l1 + .4, 3.6, 3.8, a0 - .4, a1 + .4, greenM);   // office annex at the north end
    for (let x = x0 + 2; x < l1 - 2; x += 3.2) box(x, x + 1.4, 1.1, 2.4, a1 + .02, a1 + .08, 0x5b7c94);   // windows facing the depot road
  }
  /* ---- containers (corrugated texture per colour), some stacked two high ---- */
  const contM = {}; const cm = c => contM[c] || (contM[c] = new THREE.MeshLambertMaterial({ map: ribTex(c) }));
  for (const [x, z, r, c, Lc, tiers] of D.cont) for (let t = 0; t < tiers; t++) { const col = t ? ["#2f6fb8", "#a8adb0", "#8a3b2a"][(Math.abs(x) | 0) % 3] : c; rb(x, z, Lc, 2.59, 2.44, t * 2.59, r, cm(col)); }
  /* ---- small sheds at the back ---- */
  for (const [x0, x1, z0, z1, roof] of D.sheds) { box(x0, x1, 0, 2.9, z1, z0, 0xd9dcd6); box(x0 - .5, x1 + .5, 2.9, 3.1, z1 - .5, z0 + .5, new THREE.MeshLambertMaterial({ map: tinTex("#" + roof.toString(16).padStart(6, "0")) })); }
  /* ---- crawler crane: tracks, house, tall lattice boom ---- */
  { const [cx, cz, rot] = D.crane, c = new THREE.Group(); c.position.copy(V3(cx, 0, cz)); c.rotation.y = rot; g.add(c);
    const yel = L(0xe6a817), dk = L(0x2a2a28);
    for (const s of [-1.9, 1.9]) box(-3.2, 3.2, 0, 1.1, s - .5, s + .5, dk, c);
    box(-2.6, 2.6, 1.1, 3.4, -1.6, 1.6, yel, c); box(1.2, 2.6, 3.4, 5, -1.6, -.2, 0x9fb6c4, c); box(-3.8, -2.4, 1.3, 3.6, -1.5, 1.5, dk, c);   // house, cab, counterweight
    const boomL = 38, ang = 1.25, lat = new THREE.Group(); lat.position.set(1.6, 2.6, 0); lat.rotation.z = ang; c.add(lat);
    for (const [y, z] of [[-.5, -.5], [-.5, .5], [.5, -.5], [.5, .5]]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(boomL, .12, .12), yel); ch.position.set(boomL / 2, y, z); lat.add(ch); }
    for (let s = 0; s < boomL; s += 1.6) { const d = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.4, .06), yel); d.position.set(s, 0, (s / 1.6 | 0) % 2 ? .5 : -.5); d.rotation.z = .6; lat.add(d); }
    const tip = new THREE.Vector3(boomL, 0, 0).applyEuler(new THREE.Euler(0, 0, ang)).add(new THREE.Vector3(1.6, 2.6, 0));
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, tip.y - 4), dk); rope.position.set(tip.x, (tip.y + 4) / 2, 0); c.add(rope);
    box(tip.x - .4, tip.x + .4, 3.4, 4.2, -.4, .4, 0xd8322b, c); }
  /* ---- goods: jumbo bags, cable reels, steel frames, drums, pallets ---- */
  const bagM = L(0xeeeeea), bagG = new THREE.BoxGeometry(1.1, 1.1, 1.1);
  for (const [x, z] of D.bags) { const o = new THREE.Mesh(bagG, bagM); o.position.copy(V3(x, .55, z)); o.rotation.y = x; o.scale.y = .9 + (Math.abs(z * 7) % 1) * .3; o.castShadow = true; g.add(o); }
  for (const [x, z, r] of D.reels) { const o = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .9, 14), L(0x8a6a44)); o.rotation.set(Math.PI / 2, 0, r); o.position.copy(V3(x, 1, z)); o.castShadow = true; g.add(o); }
  for (const [x, z, r] of D.steel) { for (let k = 0; k < 3; k++) rb(x, z, 7, .25, .25, .1 + k * .26, r, L(0x7a4a32)); rb(x, z, 6.6, .6, 1.6, 0, r, L(0x5a3a2a)).scale.y = .4; }
  { const R = rng(1272); const drumG = new THREE.CylinderGeometry(.3, .3, .9, 10);
    for (let k = 0; k < 40; k++) { const x = -100 - R() * 14, z = -300 - R() * 14, o = new THREE.Mesh(drumG, L([0x2f6fb8, 0x2f6fb8, 0xc8382e, 0x2f8f4f][k % 4])); o.position.copy(V3(x, .45, z)); g.add(o); }
    for (let k = 0; k < 14; k++) { const x = -44 - R() * 8, z = -382 - R() * 12; rb(x, z, 1.2, .15 + R() * .9, 1, 0, R(), L(0x9a7a52)); }   // pallets
    for (let k = 0; k < 18; k++) { const x = -60 - R() * 60, z = -296 - R() * 80, w = 1 + R() * 3; rb(x, z, w, .3 + R() * .8, w * (.5 + R()), 0, R() * 3, L([0x6e6e6a, 0x8a5a3a, 0xe0832f, 0x3a5a7a][k % 4])); } }
  /* ---- dark green mesh fence on concrete footing along both roads ---- */
  { const postM = L(0x2f4a3a), meshM = new THREE.MeshLambertMaterial({ color: 0x2f6a4a, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false });
    const run = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(dz, dx);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.6), meshM); m.position.copy(V3((a[0] + b[0]) / 2, 1.1, (a[1] + b[1]) / 2)); m.rotation.y = ry; g.add(m);
      rb((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, len, .3, .2, 0, ry, L(0xbdb8aa));
      for (let t = 0; t <= len; t += 3) rb(a[0] + dx / len * t, a[1] + dz / len * t, .08, 2, .08, 0, ry, postM); };
    const F = D.fenceDepot, G = D.fencePort;
    run([F.x0, F.z], [F.gate[0], F.z]); run([F.gate[1], F.z], [F.x1, F.z]); run([G.x, G.z0], [G.x, G.z1]); }
}
