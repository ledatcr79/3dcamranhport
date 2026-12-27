/* ================= CÔNG TY TNHH THỰC PHẨM MÃI TÍN – EVERTRUST FOODS CO.,LTD (ETF) (Google Street View 7/2026) =================
   Office side of Nguyễn Trọng Kỷ, past the truck yard and the side street (street3). Frame MT (world.js): x along the road
   away from the port office, z inward; the lot is the wedge between the road and the side street.
   Low cold-storage plant (white walls with blue bands, pale roof with vents, loading bays), white/blue-pillar fence,
   beige guard house, steel sliding gate, big blue-framed name wall, flag poles, 2-storey blue-glass office, blue-roofed shed
   behind a green panel fence, transformer poles at the corner. */
function buildMaiTin() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const root = new THREE.Group(); root.position.copy(V3(MT.A[0], 0, MT.A[1])); root.rotation.y = Math.atan2(MT.u[1], MT.u[0]);
  root.scale.z = Math.sign(MT.n[0] * MT.u[1] - MT.n[1] * MT.u[0]) || 1; scene.add(root);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const b = (w, h, d, c, x, y, z, p = root, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const cyl = (r0, r1, h, c, x, y, z, p = root, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), L(c)); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const tex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.anisotropy = 4; return t; };
  const face = (w, h, t, x, y, z, ry = Math.PI, tr = false) => { if (root.scale.z < 0) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; } const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, transparent: tr })); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };
  const R = rng(1717), FZ = MT.FZ, sx = z => MT.k * z + MT.e;          // side-street fence line x(z)

  // yard paving
  { const sh = new THREE.Shape(); sh.moveTo(sx(FZ), FZ); sh.lineTo(MT.X1, FZ); sh.lineTo(MT.X1, MT.Z1); sh.lineTo(sx(MT.Z1), MT.Z1); sh.closePath();
    const g = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ color: 0xc9c6bd, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }));
    g.rotation.x = Math.PI / 2; g.position.y = .03; g.receiveShadow = true; root.add(g); }

  /* ---------- fence: low white wall, light-blue pillars, steel bars; along the road and down the side street ---------- */
  const PB = 0x8fc3e6;
  const bars = (x0, z0, x1, z1, solid) => { const Lg = Math.hypot(x1 - x0, z1 - z0), g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0); root.add(g);
    b(Lg, .6, .25, 0xf2f2ee, 0, .3, 0, g, false);
    if (solid) { b(Lg, 1.4, .12, 0x2f8a6a, 0, 1.3, 0, g); b(Lg, .25, .14, 0x2a6fb5, 0, .72, 0, g, false); }
    else { for (let t = -Lg / 2 + .1; t < Lg / 2; t += .2) b(.04, 1.4, .04, 0x9aa1a6, t, 1.3, 0, g, false); b(Lg, .06, .06, 0x9aa1a6, 0, 2.0, 0, g, false); }
    const n = Math.max(1, Math.round(Lg / 4)); for (let k = 0; k <= n; k++) b(.5, 2.3, .5, PB, -Lg / 2 + Lg * k / n, 1.15, 0, g); };
  const GX0 = 30.5, GX1 = 40.5;                                   // gate opening
  bars(sx(FZ) + .3, FZ, 23.5, FZ); bars(sx(FZ) + .3, FZ, sx(MT.Z1), MT.Z1);
  bars(53, FZ, 66, FZ); bars(66, FZ, 98, FZ, true); bars(98, FZ, MT.X1, FZ);

  // guard house (beige, blue corner posts, barred window, flat white roof)
  { const g = new THREE.Group(); g.position.set(27, 0, FZ + 2.6); root.add(g);
    b(6.4, 2.9, 4.4, 0xe9d9a8, 0, 1.45, 0, g); b(7.2, .35, 5.2, 0xf2f2ee, 0, 3.05, 0, g);
    for (const [x, z] of [[-3.2, -2.2], [3.2, -2.2]]) b(.5, 2.9, .5, PB, x, 1.45, z, g);
    b(3, 1.3, .06, 0x3e5566, -.4, 1.7, -2.23, g, false); for (let k = -6; k <= 6; k++) b(.04, 1.3, .08, 0x6f8fb5, -.4 + k * .24, 1.7, -2.25, g, false);
    b(1, 2.1, .06, 0x8a9aa0, 2.4, 1.05, -2.23, g, false); }
  // gate pillars + steel sliding gate + the house number plate
  for (const x of [GX0 - .6, GX1 + .6]) { b(1.1, 3.2, 1.1, 0xf2f2ee, x, 1.6, FZ); b(1.3, .2, 1.3, 0xe6e6e2, x, 3.3, FZ, root, false); }
  { const gT = tex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#c9b79a"; g.fillRect(0, 4, w, 8); g.fillRect(0, h - 26, w, 22); for (let x = 2; x < w; x += 9) g.fillRect(x, 4, 3, h - 10); });
    const m = face(GX1 - GX0, 1.9, gT, (GX0 + GX1) / 2, 1.0, FZ + .2, Math.PI, true); m.material.alphaTest = .3; }
  { const nT = tex(64, 48, (g, w, h) => { g.fillStyle = "#2a5fb0"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `800 30px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("17", w / 2, h / 2 + 2); }); face(.5, .36, nT, GX0 - .6, 1.9, FZ - .57); }

  /* ---------- name wall (right of the gate) ---------- */
  { const sT = tex(1400, 300, (g, w, h) => { g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2448a8"; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = "#3f8fd0"; g.beginPath(); g.arc(120, 112, 52, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(120, 112, 16 + k * 12, Math.PI * .2, Math.PI * 1.3); g.stroke(); }
      g.fillStyle = "#2448a8"; g.font = `italic 600 22px ${F}`; g.textAlign = "center"; g.fillText("Evertrust Foods", 120, 196);
      g.textBaseline = "middle"; g.font = `900 78px ${F}`; g.fillText("CÔNG TY TNHH THỰC PHẨM MÃI TÍN", 760, 92, 1060);
      g.fillStyle = "#d8322b"; g.fillRect(300, 152, 54, 36); g.fillStyle = "#f6d23a"; g.font = `900 26px ${F}`; g.fillText("★", 327, 171);
      g.fillStyle = "#fff"; g.fillRect(1180, 152, 54, 36); g.strokeStyle = "#ccc"; g.lineWidth = 2; g.strokeRect(1180, 152, 54, 36); g.fillStyle = "#d8322b"; g.beginPath(); g.arc(1207, 170, 11, 0, 7); g.fill();
      g.fillStyle = "#2448a8"; g.font = `800 54px ${F}`; g.fillText("EVERTRUST FOODS CO.,LTD (ETF)", 765, 172, 780);
      g.font = `700 26px ${F}`; g.fillText("ĐC: 17 NGUYỄN TRỌNG KỶ - P. CAM LINH - TP. CAM RANH - TỈNH KHÁNH HÒA", 700, 246, 1080); });
    b(12.6, 3.0, .6, 0xe9e7df, 47.4, 1.5, FZ + .1); face(12.2, 2.6, sT, 47.4, 1.6, FZ - .22);
    b(12.8, .25, .8, 0xf2f2ee, 47.4, 3.1, FZ + .1, root, false); }

  /* ---------- transformer poles + sign at the corner ---------- */
  for (const [x, z] of [[13, FZ + 2], [17, FZ + 2]]) { cyl(.17, .24, 11, 0xbfbab0, x, 5.5, z, root, 8); b(.12, .12, 3.2, 0x8a9298, x, 9.6, z, root, false); }
  b(4.6, .2, 1.4, 0x6f777c, 15, 4.2, FZ + 2); for (const x of [14, 16]) { b(1.1, 1.5, .9, 0x8a9298, x, 5.1, FZ + 2); }
  b(.1, 2.6, .1, 0x777777, 9, 1.3, FZ - .35, root, false); { const s = new THREE.Mesh(new THREE.CircleGeometry(.4, 20), L(0x2a5fb0)); s.position.set(9, 2.5, FZ - .3); s.rotation.y = Math.PI; root.add(s); const r = b(.8, .1, .02, 0xd8322b, 9, 2.5, FZ - .35, root, false); r.rotation.z = .785; const r2 = b(.8, .1, .02, 0xd8322b, 9, 2.5, FZ - .35, root, false); r2.rotation.z = -.785; }   /* (v162) sign + hydrant back to the fence: the road is wider */

  /* ---------- cold-storage plant: long low hall, white walls with blue bands, pale roof with vents, loading bays ---------- */
  { const x0 = 50, x1 = 118, z0 = 30, z1 = 72, H = 8.5, W = x1 - x0, D = z1 - z0;
    const wT = (len) => tex(1024, 256, (g, w, h) => { g.fillStyle = "#f2f4f6"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a8fd6"; for (const y of [.42, .62, .82]) g.fillRect(0, h * y, w, h * .08);
      g.fillStyle = "#dfe3e6"; for (let x = 0; x < w; x += w / (len / 6)) g.fillRect(x, 0, 2, h); });
    const hall = b(W, H, D, 0xf2f4f6, (x0 + x1) / 2, H / 2, (z0 + z1) / 2);
    face(W, H, wT(W), (x0 + x1) / 2, H / 2, z0 - .03); face(D, H, wT(D), x0 - .03, H / 2, (z0 + z1) / 2, -Math.PI / 2);
    // roof: low pitched, pale grey, ridge vents
    for (const s of [-1, 1]) { const r = b(W + 1.2, .2, D / 2 + .8, 0xdfe4e8, (x0 + x1) / 2, H + .9, (z0 + z1) / 2 + s * D / 4, root); r.rotation.x = s * .09; }
    for (let x = x0 + 4; x < x1 - 2; x += 7) for (const z of [z0 + 6, z0 + D / 2, z1 - 6]) { b(.9, .6, .9, 0xf4f4f4, x, H + 1.8 + (z === z0 + D / 2 ? .3 : 0), z, root, false); b(1.2, .12, 1.2, 0xc8ccd0, x, H + 2.15 + (z === z0 + D / 2 ? .3 : 0), z, root, false); }
    // loading bays with dock shelters on the front face
    for (const x of [x0 + 10, x0 + 16, x0 + 22]) { b(3.6, 3.6, .1, 0xb9bec2, x, 2.6, z0 - .08, root, false); b(4.4, 4.4, .5, 0x2a2e30, x, 2.6, z0 - .3, root, false); b(3.4, 3.4, .55, 0xe6e9ec, x, 2.6, z0 - .32, root, false); b(4.8, .9, 2, 0xc9c6bd, x, .45, z0 - 1, root, false); }
    b(5, 4.6, 3, 0x8a9aa0, x0 + 4.5, 2.3, z0 - 1.5); b(1, 2.1, .06, 0xf2f2ee, x0 + 4.5, 1.05, z0 - 3.03, root, false);   // entrance porch
    for (const x of [x0 + 30, x0 + 36, x0 + 42]) b(3, 3.2, .08, 0x6f8fb5, x, 1.6, z0 - .05, root, false);                     // roller doors
    b(1.6, 1.4, 1.2, 0x9aa1a6, x1 - 6, 6.8, z0 - .6); b(1.6, 1.4, 1.2, 0x9aa1a6, x1 - 9, 6.8, z0 - .6);                         // condensers on brackets
    // reefer box truck at a bay
    { const t = new THREE.Group(); t.position.set(x0 + 16, 0, z0 - 7); t.rotation.y = -Math.PI / 2; root.add(t); b(7, 2.8, 2.5, 0xf6f6f2, 0, 2.4, 0, t); b(2.2, 2.4, 2.4, 0x2a5fb0, 4.7, 1.9, 0, t); b(8.6, .3, 1.1, 0x2a2c2e, .9, .9, 0, t, false);
      for (const x of [-2.5, -1.3, 4.6]) for (const s of [-1.05, 1.05]) { const w = cyl(.5, .5, .38, 0x1b1c1e, x, .5, s, t, 12); w.rotation.x = Math.PI / 2; } }
  }

  /* ---------- 2-storey office (blue frame + glass) with a long blue-roofed shed in front, behind the green panel fence ---------- */
  { const x0 = 80, x1 = 104, z0 = 17, z1 = 27, H = 7.4;
    b(x1 - x0, H, z1 - z0, 0xe9eef2, (x0 + x1) / 2, H / 2, (z0 + z1) / 2);
    const gT = tex(1024, 320, (g, w, h) => { g.fillStyle = "#3a7fd0"; g.fillRect(0, 0, w, h); g.fillStyle = "#b7d3ea"; for (let x = 0; x < w; x += 64) for (const y of [24, 176]) g.fillRect(x + 6, y, 52, 120); g.fillStyle = "#f2f4f6"; g.fillRect(0, 150, w, 16); });
    face(x1 - x0, H, gT, (x0 + x1) / 2, H / 2, z0 - .03); b(x1 - x0 + .6, .4, z1 - z0 + .6, 0xf2f4f6, (x0 + x1) / 2, H + .2, (z0 + z1) / 2);
    b(3.6, 7, 3.6, 0xf2f4f6, x0 - 1.8, 3.5, z0 + 3); for (let y = .6; y < 7; y += .7) b(3.7, .08, .08, 0x9aa1a6, x0 - 1.8, y, z0 + 1.2, root, false);   // stair tower
    const rf = b(30, .15, 4.6, 0x2a8ad6, 82, 3.1, FZ + 2.8); rf.rotation.x = -.08; for (let x = 68; x <= 96; x += 4) for (const z of [FZ + .9, FZ + 4.8]) b(.12, 3, .12, 0x9aa1a6, x, 1.5, z, root, false);
    for (let k = 0; k < 14; k++) { const m = new THREE.Group(); m.position.set(69 + k * 1.9, 0, FZ + 3); root.add(m); b(.3, .7, 1.5, [0x222222, 0x8b2a22, 0x2c3e66, 0xb8b8b8][k % 4], 0, .5, 0, m); }
  }
  // flag poles behind the fence (Vietnam + company flags)
  for (let k = 0; k < 6; k++) { const x = 55 + k * 2.2; cyl(.05, .07, 10, 0xdadada, x, 5, FZ + 6, root, 6); const c = k === 5 ? 0xd8322b : [0xf4f4f4, 0xe8eef8, 0x9fc6ea][k % 3]; b(1.6, 1.05, .03, c, x + .82, 9.4, FZ + 6, root, false); }
  // trees and palms along the front
  const tree = (x, z, s) => NATURE.tree(root, x, z, s * .8);   // (v121) realistic tree
  tree(21, FZ - 2.2, 1.1); tree(60, FZ - 2.4, 1); tree(96, FZ - 2.4, 1.1); tree(24, FZ + 12, .9);
  for (const [x, z] of [[52, FZ + 4], [68, FZ + 8], [106, FZ + 5]]) { const t = new THREE.Group(); t.position.set(x, 0, z); root.add(t); cyl(.14, .2, 5.5, 0x9a8a6e, 0, 2.75, 0, t, 7);
    for (let k = 0; k < 8; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(2.6, .05, .5), L(0x4f8a3a)); f.geometry.translate(1.3, 0, 0); f.position.set(0, 5.5, 0); f.rotation.set(0, k * .8, -.4); t.add(f); } }
  // red-white post + fire hydrant at the corner, a guard walking at the gate
  b(.16, 2.6, .16, 0xd8322b, sx(FZ) + 5, 1.3, FZ - .5, root, false); for (let y = .3; y < 2.6; y += .6) b(.18, .3, .18, 0xf4f4f0, sx(FZ) + 5, y, FZ - .5, root, false);
  cyl(.18, .2, .7, 0xd8322b, sx(FZ) + 9, .35, FZ - .4, root, 10);
  { const p = new THREE.Group(); p.position.set(35.5, 0, FZ + 4); root.add(p); b(.46, .72, .3, 0x5b8fd0, 0, 1.15, 0, p); b(.42, .8, .28, 0x2a3a5a, 0, .4, 0, p); cyl(.16, .16, .32, 0xc69373, 0, 1.68, 0, p, 10); }
}
