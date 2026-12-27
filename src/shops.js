/* ================= Nguyễn Trọng Kỷ, office side, from the fuel station down to the port gate (Google Street View 2025–2026) =================
   In order: Xưởng cơ khí (Công ty CP DVHH Cảng Cam Ranh), transformer poles, Rửa xe bọt tuyết Minh Đạt, Cắt tóc nam Vin Vin,
   Tạp hóa Kim Ngân, houses with green shutters, Hớt tóc Duy Nam (thuê xe máy, nhận giặt), Café take away / Tiệm Kà Fê,
   (street2 junction), Hớt tóc (orange sign), Quán cơm Ba Lành, a row of low shops (Cam Ranh Travel, spa, cơm – phở) up to the port gate.
   Frame: office frame (along a, inward i) turned slightly to follow the road (SHOPS in world.js): x = a − SHOPS.a0, z = inward from the shop fronts. */
function buildShops() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', S = '"Times New Roman", Georgia, serif';
  const u = SITE.officeU, n = SITE.officeN, G0 = SITE.officeGate;
  const root = new THREE.Group(); root.position.copy(V3(G0[0], 0, G0[1])); root.rotation.y = Math.atan2(u[1], u[0]);
  root.scale.z = Math.sign(n[0] * u[1] - n[1] * u[0]) || 1; scene.add(root);
  const sg = new THREE.Group(); sg.position.set(SHOPS.a0, 0, SHOPS.i0); sg.rotation.y = SHOPS.rot; root.add(sg);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const b = (w, h, d, c, x, y, z, p = sg, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const cyl = (r0, r1, h, c, x, y, z, p = sg, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), L(c)); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const tex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.anisotropy = 4; return t; };
  const face = (w, h, t, x, y, z, ry = Math.PI, tr = false, p = sg) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, transparent: tr })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); if (tr) m.material.alphaTest = .3; return m; };
  const R = rng(4848);
  // generic sign texture: background, lines of [text, colour, size, font weight, italic]
  const sign = (w, h, bg, lines, border) => tex(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12); }
    g.textAlign = "center"; g.textBaseline = "middle"; for (const [t, c, s, y, x = W / 2, f = F, wgt = 900] of lines) { g.fillStyle = c; g.font = `${wgt} ${s}px ${f}`; g.fillText(t, x, y, W - 20); } });
  const shutter = (w, h, c) => tex(128, 128, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2); });
  const tin = (x0, x1, z0, z1, y, c = 0x9aa1a6, slope = .08) => { const r = b(x1 - x0, .08, z1 - z0, c, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.x = -slope; for (let x = x0 + .3; x < x1; x += .5) b(.05, .06, z1 - z0, 0x7d8489, x, y + .06, (z0 + z1) / 2, sg, false).rotation.x = -slope; return r; };
  const post = (x, z, h, c = 0x8a9298) => b(.12, h, .12, c, x, h / 2, z, sg, false);
  const moto = (x, z, rot, c) => SCOOTER.park(sg, x, z, rot, SCOOTER.tone(c));
  const pot = (x, z, s = 1) => { cyl(.22 * s, .17 * s, .35 * s, 0xe9e7df, x, .18 * s, z); const f = new THREE.Mesh(new THREE.SphereGeometry(.38 * s, 7, 5), L(0x4f8a3e)); f.position.set(x, .6 * s, z); sg.add(f); };
  const person = (x, z, c) => { const p = new THREE.Group(); p.position.set(x, 0, z); sg.add(p); b(.46, .72, .3, c, 0, 1.15, 0, p); b(.42, .8, .28, 0x2a3a5a, 0, .4, 0, p); cyl(.16, .16, .32, 0xc69373, 0, 1.68, 0, p, 10); };
  const tree = (x, z, s = 1) => NATURE.tree(sg, x, z, s * .78);   // (v121) realistic tree
  const standee = (x, z, w, h, t, ry = Math.PI + .3) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry - Math.PI; sg.add(g); b(w + .06, h + .06, .05, 0xf2f2ee, 0, h / 2 + .2, 0, g); face(w, h, t, 0, h / 2 + .2, -.04, Math.PI, false, g); };
  const X = a => a - SHOPS.a0;                                   // along → local x

  // pavement strip along the whole row
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(X(268) - X(111), 4), new THREE.MeshLambertMaterial({ color: 0xc8c3b6, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set((X(111) + X(268)) / 2, .03, -1.6); g.receiveShadow = true; sg.add(g); }

  /* 1 ---------- XƯỞNG CƠ KHÍ (v143, ảnh ledat chụp từ cây xăng): the frontage is set back in line with the fuel station's yellow side wall
     (i ≈ 11): next to the station's last pink pillar a white sheet-steel sliding gate with mesh above (yellow mobile mesh barrier in front),
     a pink pillar, a small grille gate, then the beige wall carrying the big billboard, slanting forward to the road by the power poles.
     A wide open concrete forecourt lies between the road and the gate. Tin workshop behind, Vietnamese flag on its roof, lattice radio mast. ---------- */
  { const GZ = 10.0, gx0 = X(112.2), gx1 = X(116.8), px = X(117.2), sx1 = X(119.4), wx1 = X(137);
    const PINK = 0xe79aa0, BEIGE = 0xe6d6a8;
    // white sheet-steel sliding gate, mesh panel above, between the fuel station's pillar and a pink pillar
    const SL = -3.4, GZb = GZ + .45;   // (v188, ledat's photo) the sheet gate stands slid open to the right, the gateway is wide open
    b(gx1 - gx0, 1.75, .08, 0xd8dadb, (gx0 + gx1) / 2 + SL, .95, GZb); b(gx1 - gx0, .08, .1, 0xb9bdbf, (gx0 + gx1) / 2 + SL, 1.85, GZb);
    for (let x = gx0 + 1.15; x < gx1 - .2; x += 1.15) b(.05, 1.75, .1, 0xc9cdcf, x + SL, .95, GZb - .02, sg, false);
    { const mT = tex(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#cfd3d4"; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.lineWidth = 1.5; for (let x = -h; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); } });
      face(gx1 - gx0, .9, mT, (gx0 + gx1) / 2 + SL, 2.3, GZb, Math.PI, true); }
    b(.7, 2.8, .7, PINK, px, 1.4, GZ);
    // small grille gate with a lattice bottom between the pink pillar and the wall
    { const gT = tex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#d9dcdc"; g.fillRect(0, 0, w, 6); g.fillRect(0, h * .7, w, 5); g.fillRect(0, h - 6, w, 6); for (let x = 2; x < w; x += 10) g.fillRect(x, 0, 3, h * .7);
        g.strokeStyle = "#d9dcdc"; g.lineWidth = 4; for (let k = 0; k < 3; k++) { const cx = 22 + k * 42, cy = h * .85; g.beginPath(); g.moveTo(cx - 14, cy); g.lineTo(cx, cy - 12); g.lineTo(cx + 14, cy); g.lineTo(cx, cy + 12); g.closePath(); g.stroke(); } });
      face(sx1 - px - .4, 2.1, gT, (px + sx1) / 2 + .1, 1.1, GZ, Math.PI, true); }
    // beige wall: from the grille gate corner, slanting forward to the road edge by the power poles
    const W0 = [wx1, .2], W1 = [sx1, GZ], wdx = W1[0] - W0[0], wdz = W1[1] - W0[1], wL = Math.hypot(wdx, wdz), wg = new THREE.Group();
    wg.position.set(W0[0], 0, W0[1]); wg.rotation.y = Math.atan2(-wdz, wdx); sg.add(wg);   // local x along the wall (road end -> gate corner), local +z = forecourt / road side
    { const sT = tex(1024, 128, (g, w, h) => { g.fillStyle = "#e9e2b8"; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${90 + R() * 40},${100 + R() * 30},70,${.05 + R() * .14})`; g.fillRect(R() * w, R() * h * .6, 2 + R() * 18, 6 + R() * 40); }
        g.fillStyle = "rgba(70,90,50,.35)"; g.fillRect(0, h - 14, w, 14); g.strokeStyle = "rgba(60,55,45,.85)"; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .62, 0); g.lineTo(w * .66, h * .25); g.lineTo(w * .71, h * .45); g.lineTo(w * .8, h * .7); g.lineTo(w * .86, h); g.stroke(); g.beginPath(); g.moveTo(w * .66, h * .25); g.lineTo(w * .74, h * .05); g.stroke(); });
      b(wL, 2.6, .3, new THREE.MeshLambertMaterial({ map: sT }), wL / 2, 1.3, 0, wg); }
    b(.6, 2.7, .6, BEIGE, wL, 1.35, 0, wg);
    b(.3, 2.6, 16, BEIGE, gx0, 1.3, GZ + 8); b(.3, 2.6, 26, BEIGE, wx1, 1.3, 13);   // side walls back to the workshop
    const bT = tex(1400, 640, (g, w, h) => { g.fillStyle = "#f6f7fa"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f3f9a"; g.fillRect(0, h - 70, w, 70);
      g.fillStyle = "#e0262b"; g.font = `italic 900 64px ${F}`; g.textAlign = "left"; g.fillText("cms", 48, 84); g.strokeStyle = "#e0262b"; g.lineWidth = 6; g.beginPath(); g.arc(70, 60, 34, 2.2, 5.2); g.stroke(); g.fillStyle = "#1f3f9a"; g.fillRect(40, 96, 170, 10);
      g.fillStyle = "#2a4fb8"; g.font = `800 40px ${F}`; g.textAlign = "center"; g.fillText("CÔNG TY CPDVHH CẢNG CAM RANH", 800, 70);
      g.fillStyle = "#e0262b"; g.font = `900 150px ${F}`; g.lineWidth = 10; g.strokeStyle = "#fff"; g.strokeText("XƯỞNG CƠ KHÍ", 760, 210); g.fillText("XƯỞNG CƠ KHÍ", 760, 210);
      g.fillStyle = "#1f3f9a"; g.font = `800 30px ${F}`; g.textAlign = "left";
      ["GIA CÔNG VÀ CHẾ TẠO CƠ KHÍ", "SỬA CHỮA XE Ô TÔ - XE CƠ GIỚI", "SỬA CHỮA ĐỘNG CƠ HỘP SỐ GHE, TÀU BIỂN", "BẤM ỐNG THỦY LỰC 24/7 ÉP THỦY LỰC", "VỚT TAMBUA TÁN BỔ THẮNG"].forEach((t, k) => g.fillText(t, 330, 300 + k * 46));
      const engine = (x, y, w2, h2, c) => { g.fillStyle = c; g.fillRect(x, y + h2 * .25, w2, h2 * .6); g.fillStyle = "#2d4a40"; for (let k = 0; k < 6; k++) g.fillRect(x + 10 + k * (w2 - 20) / 6, y + h2 * .1, (w2 - 30) / 7, h2 * .2);
        g.fillStyle = "#9fb0a8"; g.fillRect(x + 8, y + h2 * .32, w2 - 16, 8); g.fillStyle = "#1c2a24"; g.beginPath(); g.arc(x + w2 * .2, y + h2 * .7, h2 * .2, 0, 7); g.fill(); g.fillRect(x + w2 * .3, y + h2 * .85, w2 * .6, h2 * .12); };
      engine(50, 140, 230, 160, "#4f6f64"); engine(60, 350, 230, 190, "#2f6a4e");
      g.fillStyle = "#1c1c1c"; g.fillRect(1180, 225, 190, 26); for (let k = 0; k < 6; k++) g.fillRect(1185 + k * 30, 220, 20, 8);   // excavator
      g.fillStyle = "#f2c81e"; g.fillRect(1220, 160, 110, 62); g.fillStyle = "#3a4a5a"; g.fillRect(1290, 170, 34, 30); g.strokeStyle = "#f2c81e"; g.lineWidth = 16; g.beginPath(); g.moveTo(1240, 170); g.lineTo(1215, 100); g.lineTo(1170, 150); g.stroke(); g.fillStyle = "#1c1c1c"; g.font = `900 22px ${F}`; g.fillText("KOMATSU", 1250, 210);
      g.fillStyle = "#c0262b"; g.beginPath(); g.moveTo(1080, 470); g.lineTo(1385, 455); g.lineTo(1350, 535); g.lineTo(1110, 540); g.closePath(); g.fill(); g.fillStyle = "#1f2f4a"; g.beginPath(); g.moveTo(1070, 430); g.lineTo(1390, 420); g.lineTo(1385, 470); g.lineTo(1080, 478); g.closePath(); g.fill();   // bulk carrier
      g.fillStyle = "#e9eef2"; g.fillRect(1100, 400, 250, 20); g.fillRect(1320, 360, 40, 44); for (let k = 0; k < 5; k++) { g.fillStyle = "#5a6a7a"; g.fillRect(1110 + k * 42, 404, 30, 12); }
      g.fillStyle = "#fff"; g.font = `800 30px ${F}`; g.textAlign = "left"; g.fillText("ĐC: 29 NGUYỄN TRỌNG KỶ - PHƯỜNG CAM LINH", 40, h - 32); g.textAlign = "right"; g.fillText("ĐT: 0986 673 729 - 0943 611 579", w - 40, h - 32); });
    // billboard over the gate end of the wall, its lower edge just above the wall top, face to the road
    { const bw = 8.6, bh = 3.9, cx = wL - .9 - bw / 2, cy = 1.55 + bh / 2;
      b(bw + .2, bh + .2, .16, 0xdedede, cx, cy, .2, wg); face(bw, bh, bT, cx, cy, .29, 0, false, wg);
      for (const x of [cx - bw / 2 + .6, cx, cx + bw / 2 - .6]) { b(.1, bh - 1, .1, 0x777777, x, 2.6 + (bh - 1) / 2, -.2, wg, false); b(.08, .08, .3, 0x777777, x, cy + bh / 2 - .4, -.05, wg, false); } }
    // shrubs and weeds along the road end of the wall
    for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.5 + R() * .4, 7, 5), L(R() < .5 ? 0x4f7a3a : 0x3f6a30)); s.position.set(1.5 + k * 1.3, .35, .7); s.scale.y = .7; wg.add(s); }
    // tin workshop + office behind the frontage, a small tree in the yard, flag on the roof, tall lattice radio mast behind
    // (v188) the new big steel canopy: white columns and white lattice trusses, a low gable roof, ridge running back from the gate
    { const c0 = X(110.6), c1 = X(127.4), z0 = GZ + 2.6, z1 = GZ + 26, EH = 6.4, RH = 7.8, cx = (c0 + c1) / 2, hw = (c1 - c0) / 2, sl = Math.atan2(RH - EH, hw), Ls = Math.hypot(hw, RH - EH);
      const trT = tex(256, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f4f6f7"; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4); g.strokeStyle = "#f4f6f7"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 16) { g.moveTo(x, 2); g.lineTo(x + 8, h - 2); g.lineTo(x + 16, 2); } g.stroke(); });
      trT.wrapS = THREE.RepeatWrapping;
      for (const sd of [-1, 1]) { const r = b(Ls + .4, .1, z1 - z0 + .6, 0xd3d7da, cx + sd * hw / 2, (EH + RH) / 2 + .1, (z0 + z1) / 2); r.rotation.z = -sd * sl;
        for (const z of [z0 - .3, z1 + .3]) { const t2 = trT.clone(); t2.needsUpdate = true; t2.repeat.set(Ls / 2, 1); const f = face(Ls, .7, t2, cx + sd * hw / 2, (EH + RH) / 2 - .35, z, Math.PI, true); f.rotation.z = sd * sl * (z < z1 ? 1 : -1); f.castShadow = false; }
        { const t3 = trT.clone(); t3.needsUpdate = true; t3.repeat.set((z1 - z0) / 2, 1); const f = face(z1 - z0, .6, t3, cx + sd * hw, EH - .3, (z0 + z1) / 2, sd * Math.PI / 2, true); f.castShadow = false; }
        for (let z = z0; z <= z1 + .01; z += (z1 - z0) / 4) b(.25, EH, .25, 0xeef0f1, cx + sd * hw, EH / 2, z); }
      b(.12, .12, z1 - z0, 0xeef0f1, cx, RH, (z0 + z1) / 2, sg, false); }
    // older low tin shed on the left of the yard (the workshop proper), dark inside, machines under it
    for (const x of [X(127.8), X(135.6)]) for (const z of [GZ + 2.5, 24]) post(x, z, 4.2, 0x6f777c);
    tin(X(127.6), wx1 - .5, GZ + 2, 24.5, 4.3, 0x8f969a, .08);
    b(3, 1.4, 1.5, 0x4a6f8a, X(124), .7, 17); b(2.2, 1.8, 1.4, 0x2f7a4a, X(127.5), .9, 19); b(1.6, 1.0, 1.0, 0xe8a21e, X(131), .5, 15);
    tree(X(119.8), GZ + 1.6, .55);
    { cyl(.04, .05, 4, 0xd9dde0, X(121), 6.9, GZ + 4); const ft = tex(96, 64, (g, w, h) => { g.fillStyle = "#da251d"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffcd00"; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 21, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a)); } g.fill(); });
      face(1.2, .8, ft, X(121) + .62, 8.4, GZ + 4, Math.PI); }
    { const mx = X(129), mz = 34, H = 34; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const l = cyl(.05, .07, H, 0xc9ccce, mx + Math.cos(a) * .45, H / 2, mz + Math.sin(a) * .45, sg, 5); l.castShadow = false; }
      for (let y = 2; y < H; y += 2.5) b(.95, .05, .95, 0xbfc2c4, mx, y, mz, sg, false);
      for (const [dx, dz] of [[14, 0], [-14, 0], [0, 14], [0, -12]]) { const g2 = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(mx, H * .8, mz), new THREE.Vector3(mx + dx, 0, mz + dz)]); sg.add(new THREE.Line(g2, new THREE.LineBasicMaterial({ color: 0x777777 }))); } }
    { const t = new THREE.Group(); t.position.set(X(130), 0, 20); t.rotation.y = .1; sg.add(t);           // concrete mixer truck parked inside the yard
      b(2.4, 2.6, 2.5, 0xf2f2ee, 3.4, 2.0, 0, t); b(.06, 1.0, 2.2, 0x22313b, 4.62, 2.5, 0, t, false); b(8.6, .35, 1.2, 0x2a2c2e, 0, .95, 0, t, false);
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 5.2, 16), L(0xe9e9e4)); dr.rotation.z = Math.PI / 2 + .12; dr.position.set(-.8, 2.5, 0); dr.castShadow = true; t.add(dr);
      for (const x of [3.2, -1.6, -3.0]) for (const z of [-1.1, 1.1]) { const w = cyl(.5, .5, .38, 0x1b1c1e, x, .5, z, t, 12); w.rotation.x = Math.PI / 2; } }
    // wide concrete forecourt from the road to the gate, a few puddles
    { const dT = tex(256, 256, (g, w, h) => { g.fillStyle = "#a08c72"; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${60 + R() * 120},${55 + R() * 100},${45 + R() * 80},.35)`; g.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); } }); dT.wrapS = dT.wrapT = THREE.RepeatWrapping; dT.repeat.set(4, 4);
      const yd = new THREE.Mesh(new THREE.PlaneGeometry(X(128) - gx0 + 2, 18), new THREE.MeshLambertMaterial({ map: dT, polygonOffset: true, polygonOffsetFactor: -3 })); yd.rotation.x = -Math.PI / 2; yd.position.set((gx0 + X(128)) / 2 - 1, .036, GZ + 9.5); yd.receiveShadow = true; sg.add(yd);
      const fc = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - gx0 + 2, GZ + 1), new THREE.MeshLambertMaterial({ map: dT, polygonOffset: true, polygonOffsetFactor: -3 })); fc.rotation.x = -Math.PI / 2; fc.position.set((gx0 + wx1) / 2 - 1, .035, GZ / 2 - .5); fc.receiveShadow = true; sg.add(fc);
      for (const [x, z, s] of [[X(121), 3, 2.2], [X(126), 5.5, 1.6], [X(116), 6.5, 1.2]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(s, 14), new THREE.MeshPhongMaterial({ color: 0x6f6252, shininess: 60, polygonOffset: true, polygonOffsetFactor: -4 })); p.rotation.x = -Math.PI / 2; p.scale.set(1, .5, 1); p.position.set(x, .04, z); sg.add(p); } }
    person(X(118.2), GZ - 2.2, 0xff7a1a);
    { const f = new THREE.Group(); f.position.set(X(121.5), 0, GZ + 6); f.rotation.y = .3; sg.add(f);   // yellow-green forklift
      const fy = L(0xc9cf7a); b(1.4, 1.0, 2.4, fy, 0, .9, 0, f); b(1.3, .7, .8, fy, 0, 1.4, .9, f); for (const sx of [-.65, .65]) { b(.08, 2.0, .08, 0x2a2c2e, sx, 2.2, -.3, f, false); b(.08, .08, 2.0, 0x2a2c2e, sx, 3.2, .3, f, false).rotation.x = .1; }
      for (const sx of [-.15, .15]) b(.1, 2.3, .14, 0x3a3c3e, sx, 1.2, -1.35, f, false); for (const sx of [-.2, .2]) b(.1, .06, 1.1, 0x3a3c3e, sx, .1, -1.85, f, false);
      for (const [x, z, r] of [[-.75, -.7, .45], [.75, -.7, .45], [-.7, .9, .35], [.7, .9, .35]]) { const w = cyl(r, r, .3, 0x1b1c1e, x, r, z, f, 12); w.rotation.z = Math.PI / 2; } }
    { const t = new THREE.Group(); t.position.set(X(114.4), 0, GZ + 7.5); sg.add(t);   // Foton dump truck facing the gate, headlights on
      b(2.1, 1.9, 1.6, 0x1f2630, 0, 1.75, -2.4, t); b(1.9, .8, .05, 0x2a3844, 0, 2.2, -3.22, t, false); b(2.2, 1.4, 4.0, 0x6f5a3a, 0, 1.6, .6, t); b(2.2, .3, 6.2, 0x2a2c2e, 0, .7, -.4, t, false);
      for (const sx of [-.75, .75]) { const hl = b(.3, .18, .05, 0xfff3c0, sx, 1.15, -3.23, t, false); hl.material = new THREE.MeshBasicMaterial({ color: 0xfff6d0 }); }
      for (const z of [-2.2, 1.0, 2.0]) for (const sx of [-1, 1]) { const w = cyl(.45, .45, .3, 0x1b1c1e, sx * 1.0, .45, z, t, 12); w.rotation.z = Math.PI / 2; } }
    { const p = new THREE.Group(); p.position.set(X(118.5), 0, GZ + 15); p.rotation.y = Math.PI / 2 - .2; sg.add(p);   // concrete pump truck, boom folded
      b(2.3, 2.2, 2.0, 0xf2f2ee, 3.6, 1.9, 0, p); b(8.8, .4, 2.2, 0x2a2c2e, -.4, .9, 0, p, false); b(5.6, .9, 2.0, 0x8fb04a, -.8, 1.6, 0, p);
      for (let k = 0; k < 3; k++) b(7.2 - k * .6, .35, .35, 0x9fc04a, -.6 + k * .2, 2.4 + k * .4, -.4 + k * .4, p); for (const x of [3.3, -1.5, -3.0]) for (const sz of [-1.1, 1.1]) { const w = cyl(.5, .5, .36, 0x1b1c1e, x, .5, sz, p, 12); w.rotation.x = Math.PI / 2; } }
    { const hp = new THREE.Mesh(new THREE.ConeGeometry(11, 7, 14), L(0x9d9c98)); hp.scale.set(1.3, 1, .7); hp.position.set(X(120), 3.3, GZ + 34); hp.castShadow = true; hp.receiveShadow = true; sg.add(hp); }   // grey crushed-stone heap behind the yard
    window.CMSPT = [0, -12].map(z => { const m = new THREE.Object3D(); m.position.set(X(121), 0, z === 0 ? GZ : z); sg.add(m); return m; });
  }
  // transformer on two concrete poles + meter boxes
  { const x = X(138.5); for (const d of [-.9, .9]) cyl(.17, .25, 10, 0xbfbab0, x + d, 5, -.6, sg, 8); b(2.4, .15, .9, 0x6f777c, x, 4.4, -.6); b(1.4, 1.6, .9, 0x8a9298, x, 5.3, -.6); b(1.6, .3, .2, 0xd8322b, x, 5.6, -1.1, sg, false);
    b(1.2, .9, .4, 0xdcdcd6, x - 1.6, 1.6, .1); b(.9, .9, .4, 0xdcdcd6, x + 1.6, 1.4, .1); }

  /* 2 ---------- Rửa xe bọt tuyết Minh Đạt + plant stall under a tin awning ---------- */
  { const x0 = X(140.2), x1 = X(146.4);
    b(x1 - x0, 3.2, 7, 0xe9e5da, (x0 + x1) / 2, 1.6, 7); tin(x0 - .2, x1 + .2, -1, 3.6, 2.9, 0x8a8f93);
    for (const x of [x0, x1]) post(x, -.9, 2.8, 0x6f777c);
    cyl(.55, .55, 1.4, 0xd9dcde, X(142), .75, .8, sg, 14).rotation.z = Math.PI / 2;
    b(1.6, .8, .6, 0x8a6b3c, X(144.5), .4, .8); for (let k = 0; k < 5; k++) pot(X(143.6) + k * .45, .6, .7);
    const mT = sign(256, 300, "#1c1c1c", [["RỬA XE", "#f6d23a", 46, 60], ["BỌT TUYẾT", "#f6d23a", 40, 112], ["MINH ĐẠT", "#f6d23a", 50, 176, 128, F, 900], ["0988 895 989", "#fff", 24, 250]]);
    standee(X(140.6), -1.4, .9, 1.1, mT); post(X(140.9), -1.2, 2.5, 0xd8322b);
  }
  /* 3 ---------- Cắt tóc nam Vin Vin: low tin-roof stall, black/yellow signs ---------- */
  { const x0 = X(146.6), x1 = X(152.4);
    b(x1 - x0, 2.6, 6, 0xd9d4c6, (x0 + x1) / 2, 1.3, 5.5); tin(x0 - .3, x1 + .3, -.6, 3.2, 2.7, 0x7d6a58, .12);
    for (const x of [x0, x1]) post(x, -.5, 2.6, 0x5b4a3a);
    b(1.6, 2, .06, 0x2a4f8a, X(149.2), 1.1, 2.48, sg, false); b(1.4, 2, .06, 0x2b3a44, X(151), 1.1, 2.48, sg, false);
    const vT = sign(320, 240, "#141414", [["CẮT TÓC NAM", "#f6d23a", 32, 40], ["Vin Vin", "#f6d23a", 74, 116, 160, S, 900], ["CẠO MẶT - RÁY TAI", "#fff", 22, 182], ["0929 290 804", "#f6d23a", 20, 214]]);
    b(2.2, 1.6, .1, 0x141414, X(147.6), 3.6, -.3); face(2.1, 1.5, vT, X(147.6), 3.6, -.36); post(X(147.6), -.3, 2.9, 0x333333);
    standee(X(146.9), -1.4, .7, 1.2, sign(160, 280, "#f4f4f0", [["CẮT", "#141414", 46, 50], ["TÓC", "#141414", 46, 110], ["NAM", "#141414", 46, 170], ["Vin Vin", "#c8352b", 30, 236]]));
    pot(X(150), -.3, 1); pot(X(151.5), -.2, .8);
  }
  /* 4 ---------- TẠP HÓA KIM NGÂN: 2 storeys, white shop front with two yellow signs, grey metal-clad upper floor with balcony ---------- */
  { const x0 = X(152.8), x1 = X(163.4), W = x1 - x0, xc = (x0 + x1) / 2;
    b(W, 3.4, 12, 0xf4f4f0, xc, 1.7, 6.3); b(W, 3.6, 10, 0xb9c3cc, xc, 5.4, 7.6);
    for (let x = x0 + .2; x < x1; x += .35) b(.04, 3.5, .04, 0x9aa5ae, x, 5.4, 2.58, sg, false);
    b(W + .4, .25, 2.6, 0xf2f2ee, xc, 3.5, 1.4); for (let x = x0 + .3; x < x1; x += .22) b(.03, 1, .03, 0x3a3e42, x, 4.1, .2, sg, false); b(W, .05, .05, 0x3a3e42, xc, 4.6, .2, sg, false);
    tin(x0 - .4, x1 + .4, 1, 8.8, 7.5, 0x5f8f6a, .07); b(1.3, 2.1, .06, 0x3b4650, xc - 2.2, 4.9, 2.57, sg, false); b(1.3, 2.1, .06, 0x3b4650, xc + 2.2, 4.9, 2.57, sg, false);
    const kT = sign(800, 140, "#f6d23a", [["TẠP HÓA", "#1f4f9a", 36, 30], ["Kim Ngân", "#d8322b", 74, 86, 400, S, 900], ["25 NGUYỄN TRỌNG KỶ - PHƯỜNG CAM LINH - KHÁNH HÒA", "#1f4f9a", 18, 128]], "#1f4f9a");
    for (const s of [-1, 1]) face(W / 2 - .2, 1.1, kT, xc + s * W / 4, 2.85, -.05);
    b(1.8, 2.4, .06, 0x6a8090, xc - 1.6, 1.2, .27, sg, false); b(1.8, 2.4, .06, 0x6a8090, xc + 2.6, 1.2, .27, sg, false);
    for (let k = 0; k < 4; k++) b(.25, 1.6 - k * .1, .6, [0xd8322b, 0x2f8a4a, 0xf6d23a, 0x2a5fb0][k], xc - 2.6 + k * .3, .8, .8, sg, false);
    { const um = new THREE.Mesh(new THREE.ConeGeometry(1.4, .5, 10), L(0xf4f4f0)); um.position.set(xc - 3.4, 2.4, -.9); sg.add(um); cyl(.03, .03, 2.2, 0x777777, xc - 3.4, 1.1, -.9); }
    moto(xc + 1.2, -.5, .2, 0xf4f4f0); b(.5, .5, .5, 0x2a4f9a, xc - 1, .25, -.4); b(.5, .5, .5, 0x2a4f9a, xc - .3, .25, -.4);
    cyl(.18, .18, .6, 0x3fa0d8, xc + 3.6, .3, -.2);
  }
  /* 5 ---------- plain houses with green rolling shutters ---------- */
  for (const [a0, a1, h, c] of [[163.8, 168.8, 3.6, 0xeceae4], [169, 174.2, 3.4, 0xdcdedf], [174.4, 177, 3.3, 0xe6e2d6]]) {
    const x0 = X(a0), x1 = X(a1); b(x1 - x0, h, 10, c, (x0 + x1) / 2, h / 2, 5.2); b(x1 - x0 + .2, .25, 1.4, 0xd0d0cc, (x0 + x1) / 2, h - .4, -.4);
    face(x1 - x0 - 1, 2.6, shutter(4, 3, "#3f8a62"), (x0 + x1) / 2, 1.35, .17); }
  b(.6, 4.6, .2, 0xc8352b, X(169), 2.3, .1, sg, false); b(.6, 4.6, .2, 0xc8352b, X(174.3), 2.3, .1, sg, false);
  post(X(165), -1.3, 2.6, 0xd8322b); standee(X(167.5), -1.1, .9, 1.0, sign(200, 220, "#fff", [["Nhận", "#1f4f9a", 40, 60], ["xử lý", "#1f4f9a", 40, 120], ["xe", "#d8322b", 50, 180]]));

  /* 6 ---------- plain houses with green shutters where the old Duy Nam / café stood (v176: those two moved next to Ba Lành, as in ledat's photos) ---------- */
  for (const [a0, a1, h, c] of [[177.2, 182.2, 3.5, 0xe2ddd2], [182.4, 186.8, 3.3, 0xdcdedf], [187, 191.2, 3.6, 0xe9e5da]]) {
    const x0 = X(a0), x1 = X(a1); b(x1 - x0, h, 10, c, (x0 + x1) / 2, h / 2, 5.2); b(x1 - x0 + .2, .25, 1.4, 0xd0d0cc, (x0 + x1) / 2, h - .4, -.4);
    face(x1 - x0 - 1, 2.6, shutter(4, 3, "#3f8a62"), (x0 + x1) / 2, 1.35, .17); }
  /* street2 junction: no buildings between a 191.5 and 198.5 */

  // (v176) helpers for the Ba Lành / Duy Nam block
  const glass = new THREE.MeshPhongMaterial({ color: 0x9fb4bf, shininess: 90, specular: 0x666666 });
  const flame = (x, z, s = 1, nFl = 18) => {                       // phượng: umbrella crown, trunk wrapped in white cord, a few orange blossom clusters
    NATURE.tree(sg, x, z, s, { kind: "shade", col: 0x3f7a30 });
    for (let k = 0; k < 6; k++) { const r = cyl(.27 * s, .27 * s, .05, 0xf2f2ee, x, (.6 + k * .32) * s, z, sg, 10); r.rotation.z = (k % 2 ? .25 : -.25); r.castShadow = false; }
    for (let k = 0; k < nFl; k++) { const a = R() * 6.28, rr = (1.2 + R() * 2.4) * s, f = new THREE.Mesh(new THREE.SphereGeometry((.12 + R() * .1) * s, 5, 4), L(R() < .5 ? 0xe2521e : 0xf06a24));
      f.position.set(x + Math.cos(a) * rr, (4.6 + R() * 1.4) * s, z + Math.sin(a) * rr); sg.add(f); } };
  const seated = (x, z, c, ry = Math.PI) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; sg.add(p);
    b(.44, .62, .28, c, 0, .82, 0, p); b(.4, .18, .5, 0x2a2e33, 0, .5, -.18, p); b(.36, .48, .14, 0x2a2e33, 0, .25, -.4, p); cyl(.15, .15, .3, 0xb98563, 0, 1.3, 0, p, 10); b(.12, .4, .14, 0xb98563, .26, .82, -.12, p, false); b(.12, .4, .14, 0xb98563, -.26, .82, -.12, p, false); };
  const gas = (x, z, c) => { cyl(.16, .16, .52, c, x, .3, z, sg, 12); cyl(.06, .08, .1, 0x8a8f93, x, .62, z, sg, 8); cyl(.13, .13, .06, 0x6f777c, x, .03, z, sg, 10); };
  const rock = (x, z, s = 1) => { const r = b(.5 * s, .28 * s, .35 * s, 0xcfcac0, x, .14 * s, z); r.rotation.y = R() * 3; };
  const fold = (w, h) => tex(128, 128, (g, W, H) => { g.fillStyle = "#3a3026"; g.fillRect(0, 0, W, H); g.strokeStyle = "#b8955a"; g.lineWidth = 3; for (let x = 0; x < W; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    g.lineWidth = 2; for (let y = 6; y < H; y += 16) for (let x = 0; x < W; x += 20) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 8); g.lineTo(x + 20, y); g.stroke(); } });
  const stain = (base, n = 40) => tex(256, 128, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let k = 0; k < n; k++) { g.fillStyle = `rgba(60,60,50,${.04 + R() * .1})`; const x = R() * W; g.fillRect(x, R() * H * .4, 2 + R() * 6, 10 + R() * 60); } g.fillStyle = "rgba(60,60,50,.18)"; g.fillRect(0, 0, W, 6); });

  /* 8 ---------- QUÁN CƠM BA LÀNH (v176, ledat's photos): 2-storey pale green house, taller grey-white stair block on the left, stepped green pediment,
     2 white-framed + 2 brown timber-shutter windows and an AC unit upstairs, full-width turquoise balustrade balcony, green tin awning over the big
     dark-green sign; blue door, vent grille, brown timber door, white pots of plants, grey stone table with two benches, a motorbike ---------- */
  { const x0 = X(216), x1 = X(231), W = x1 - x0, xc = (x0 + x1) / 2, GR = 0xc6dbb0, GR2 = 0xb3cc9c, FZ = .4;
    const grT = stain("#c6dbb0", 30), gyT = stain("#d6d6cf", 70), grM = new THREE.MeshLambertMaterial({ map: grT }), gyM = new THREE.MeshLambertMaterial({ map: gyT });
    b(W, 3.6, 12, GR, xc, 1.8, FZ + 6);                                                   // ground floor
    b(W, 3.4, 10.6, grM, xc, 5.3, FZ + 6.7); b(W + .1, .25, 10.8, GR2, xc, 7.1, FZ + 6.7);  // upper floor + roof slab
    b(5.4, 2.0, 7, gyM, x1 - 2.7, 8.2, FZ + 5.5); b(5.6, .2, 7.2, 0xc8c8c0, x1 - 2.7, 9.25, FZ + 5.5); b(1.2, .8, 1.2, 0xb9b9b0, x1 - .9, 9.7, FZ + 7);   // stair block + tank
    b(3.2, 2.2, 6, gyM, x0 + 1.6, 8.3, FZ + 7);                                           // grey stained block at the right end
    { const pc = x1 - 10.6; b(8.4, .45, .35, GR, pc, 7.45, FZ + 1.45); b(5.2, .45, .35, GR, pc, 7.9, FZ + 1.45); b(2.0, .45, .35, GR, pc, 8.35, FZ + 1.45); b(8.6, .1, .45, GR2, pc, 7.2, FZ + 1.45, sg, false); }
    // upstairs windows
    const wT = tex(96, 128, (g, w, h) => { g.fillStyle = "#f4f4f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#4d5a62"; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) g.fillRect(10 + i * 40, 10 + j * 38, 34, 32); });
    const sT = tex(96, 128, (g, w, h) => { g.fillStyle = "#5a2a1e"; g.fillRect(0, 0, w, h); g.fillStyle = "#43200f"; for (let y = 8; y < h; y += 9) { g.fillRect(6, y, 38, 3); g.fillRect(52, y, 38, 3); } g.fillRect(46, 0, 4, h); });
    for (const x of [x1 - 3.4, x1 - 6.4]) face(1.25, 1.55, wT, x, 5.4, FZ + 1.37);
    for (const x of [x1 - 9.6, x1 - 12.3]) face(1.25, 1.65, sT, x, 5.4, FZ + 1.37);
    b(.85, .55, .3, 0xeeeeea, x1 - 4.9, 6.45, FZ + 1.2); b(.6, .4, .05, 0x9aa1a6, x1 - 4.9, 6.45, FZ + 1.04, sg, false);
    // balcony: slab, turquoise balusters, rail, end posts
    b(W + .2, .25, 2.4, 0xdfe7d2, xc, 3.72, FZ + .2); const TQ = 0x63c9b4;
    { const n = Math.floor(W / .26), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .08, .72, 6), L(TQ), n), m4 = new THREE.Matrix4();
      for (let k = 0; k < n; k++) { m4.makeTranslation(x0 + .15 + k * .26, 4.22, FZ - .9); im.setMatrixAt(k, m4); } sg.add(im); }
    b(W + .2, .14, .3, TQ, xc, 4.64, FZ - .9); b(W + .2, .12, .3, TQ, xc, 3.9, FZ - .9, sg, false);
    for (let x = x0; x <= x1 + .01; x += W / 6) b(.26, .8, .3, TQ, x, 4.24, FZ - .9, sg, false);
    // green corrugated awning + big dark-green sign hanging under the balcony
    tin(x0 - .2, x1 + .6, FZ - 2.0, FZ - .9, 3.32, 0x3f8f6a, .22);
    const blT = tex(1600, 170, (g, w, h) => { g.fillStyle = "#1f4a3c"; g.fillRect(0, 0, w, h); g.fillStyle = "#eef2ea"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `800 58px ${F}`; g.fillText("QUÁN CƠM", 190, 92); g.font = `900 118px ${S}`; g.fillText("BA LÀNH", 680, 96);
      g.font = `800 40px ${F}`; g.fillText("CƠM PHẦN - CƠM DĨA - PHỞ", 1200, 52, 440); g.fillText("(WIFI)", 1500, 52, 110); g.fillText("BÁNH MÌ BÒ KHO - BÁNH MÌ HEO QUAY", 1300, 122, 560); });
    b(W - .2, 1.0, .1, 0x1f4a3c, xc - .2, 2.72, FZ - .82); face(W - .3, .96, blT, xc - .2, 2.72, FZ - .88);
    // ground-floor openings
    const blue = tex(64, 128, (g, w, h) => { g.fillStyle = "#2a5fa8"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f4a86"; g.fillRect(w / 2 - 1, 0, 2, h); for (let y = 10; y < h; y += 30) { g.fillRect(4, y, w / 2 - 8, 22); g.fillRect(w / 2 + 4, y, w / 2 - 8, 22); } });
    face(2.0, 2.2, blue, x1 - 3.6, 1.1, FZ - .03);
    face(1.1, .45, sign(128, 48, "#f4f4f0", []), x1 - 6.9, 2.1, FZ - .03); for (let k = 0; k < 6; k++) b(.9, .03, .02, 0xb8b8b0, x1 - 6.9, 1.95 + k * .06, FZ - .05, sg, false);
    const brown = tex(96, 128, (g, w, h) => { g.fillStyle = "#5a2e22"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3e1d14"; g.lineWidth = 3; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.strokeRect(6 + i * 30, 6 + j * 40, 24, 34); });
    face(2.6, 2.4, brown, x1 - 10.4, 1.2, FZ - .03);
    face(2.2, 2.4, fold(), x0 + 1.6, 1.2, FZ - .03);
    // plants: a row of white pots, some tall palms
    for (let k = 0; k < 10; k++) { const x = x1 - .3 - k * .62 - (k > 5 ? 5.6 : 0); pot(x, FZ - 1.2 + (k % 2) * .25, .75 + R() * .35); }
    for (const x of [x1 - .9, x1 - 2.4, x1 - 8.5]) { cyl(.24, .19, .4, 0xe9e7df, x, .2, FZ - .6); const p = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.7, 7), L(0x3f7f34)); p.position.set(x, 1.25, FZ - .6); p.rotation.x = Math.PI; sg.add(p); }
    // grey stone table with two benches
    { const tx = x1 - 7.4, tz = FZ - .7; cyl(.12, .2, .7, 0x8f918c, tx, .35, tz, sg, 8); cyl(.42, .42, .07, 0x9a9c97, tx, .72, tz, sg, 12);
      for (const d of [-1, 1]) { b(.45, .45, .4, 0x8f918c, tx + d * .9, .22, tz); b(.08, .5, .4, 0x8f918c, tx + d * 1.12, .7, tz, sg, false); } }
    moto(x1 - 5.2, FZ - 1.0, 1.45, 0x2a2e30);
    tree(x1 + 1.4, -1.8, .95);
    window.SHOPPTS = window.SHOPPTS || {}; const m = new THREE.Object3D(); m.position.set(xc, 9.5, FZ - 1); sg.add(m); window.SHOPPTS.balanh = m;
  }
  /* 8b ---------- grey 2-storey house between Ba Lành and Duy Nam: stained render, folding gates, a tree in front ---------- */
  { const x0 = X(211.2), x1 = X(215.8), W = x1 - x0, xc = (x0 + x1) / 2, gyM = new THREE.MeshLambertMaterial({ map: stain("#d2d2cb", 80) });
    b(W, 3.5, 11, 0xcfcfc8, xc, 1.75, 6); b(W, 3.6, 9, gyM, xc, 5.3, 7.2); b(W + .2, .3, 1.4, 0xc8c8c0, xc, 3.6, .3);
    face(W - .8, 2.6, fold(), xc, 1.3, .48); b(1.4, 1.2, .05, 0x3a3e42, xc, 5.3, 2.67, sg, false);
  }
  /* 9 ---------- HỚT TÓC DUY NAM (v176, ledat's photos): red sign on two steel posts, glass front between white banners, standees,
     pink + grey gas bottles, bench with a man sitting, four motorbikes, flame trees with wrapped trunks ---------- */
  { const x0 = X(204), x1 = X(211), W = x1 - x0, xc = (x0 + x1) / 2;
    b(W, 3.6, 10, 0xd9d8d2, xc, 1.8, 6.2); b(W - 1, 2.6, 7, 0xcfd0ca, xc, 4.9, 8.5); b(.85, .55, .3, 0xeeeeea, xc + 1.2, 6.5, 5);       // shop + upper floor behind, AC unit
    { const t = b(W + .6, .06, 3.6, 0x24282a, xc, 3.5, 1.6); t.rotation.x = .08; }                                                    // dark tarp roof
    b(W + .2, .35, .5, 0xe8e8e2, xc, 3.3, 1.0);
    // glass shop front with a "HỚT TÓC DUY NAM 40K" sticker, lights inside
    const gT = tex(512, 256, (g, w, h) => { g.fillStyle = "#6f8792"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9eef0"; for (let x = 40; x < w; x += 110) g.fillRect(x, 10, 50, 8);
      g.fillStyle = "#c9d2d6"; g.fillRect(0, h * .55, w, 4); g.fillStyle = "#3b4650"; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 5, h);
      g.fillStyle = "#d8232a"; g.font = `900 30px ${F}`; g.textAlign = "center"; g.fillText("HỚT TÓC    DUY NAM", 260, 90); g.fillRect(70, 105, 70, 34); g.fillStyle = "#fff"; g.font = `900 26px ${F}`; g.fillText("40K", 105, 132); });
    face(W - 2.6, 2.7, gT, xc + .1, 1.4, 1.2);
    const vb = (lines) => sign(96, 300, "#f6f6f2", lines.map(([t, s], i) => [t, "#d8232a", s, 30 + i * (260 / lines.length), 48, F, 900]));
    face(.85, 2.6, vb([["GỘI ĐẦU", 15], ["ĐẮP MẶT NẠ", 12], ["TRÁI CÂY", 14], ["—", 14], ["MASSAGE CỔ", 11], ["VAI - GÁY", 14]]), x1 - .75, 1.45, 1.1);
    face(.85, 2.6, vb([["RÁY TAI", 15], ["—", 14], ["LỘT MỤN CÁM", 11], ["—", 14], ["ĐÁNH MẶT", 13], ["LÀM MÓNG", 13]]), x0 + 1.0, 1.45, 1.1);
    b(.5, 3.2, .3, 0x8a3a2a, x0 + .25, 1.6, 1.1);                                                                                   // red-brown tiled pillar
    // red sign on two steel posts near the kerb
    const dT = tex(1200, 280, (g, w, h) => { g.fillStyle = "#d8232a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "#f6e03a"; g.font = `900 52px ${F}`; g.fillText("GỘI ĐẦU", 150, 90); g.fillText("ĐẮP MẶT NẠ", 155, 180, 270);
      g.font = `900 46px ${F}`; g.fillText("CẠO MẶT", 1060, 66); g.fillText("RÁY TAI", 1060, 140); g.fillText("LỘT MỤN", 1060, 214);
      g.fillStyle = "#1c2f86"; g.font = `900 52px ${S}`; g.fillText("HỚT TÓC", 600, 62); g.lineWidth = 6; g.strokeStyle = "#fff"; g.font = `900 112px ${S}`; g.strokeText("DUY NAM", 600, 152); g.fillText("DUY NAM", 600, 152);
      g.fillStyle = "#fff"; g.font = `700 26px ${F}`; g.fillText("SỐ 19 NGUYỄN TRỌNG KỶ - ĐT: 0931 479 272", 600, 236); });
    { const sw = 6.6, sh = 1.55, sx = xc - .2, sy = 3.55, sz = -1.5; b(sw + .1, sh + .1, .1, 0xd8232a, sx, sy, sz + .06); face(sw, sh, dT, sx, sy, sz);
      for (const x of [sx + sw * .25, sx - sw * .36]) b(.09, sy - sh / 2, .09, 0xb9bfc4, x, (sy - sh / 2) / 2, sz + .1, sg, false); }
    // standees: CHO THUÊ XE MÁY (white, left), HỚT TÓC DUY NAM (red), NHẬN GIẶT (white)
    standee(x1 + .1, -1.7, .7, 1.6, sign(140, 320, "#f6f6f2", [["CHO", "#d8232a", 44, 45], ["THUÊ", "#d8232a", 44, 105], ["XE", "#d8232a", 44, 165], ["MÁY", "#d8232a", 44, 225], ["0931 479 272", "#d8232a", 16, 290]], "#e05aa0"), Math.PI + .4);
    standee(x0 + 1.7, -1.4, .8, 1.3, sign(180, 300, "#d8232a", [["HỚT TÓC", "#fff", 30, 40], ["DUY", "#fff", 50, 100, 90, S], ["NAM", "#fff", 50, 155, 90, S], ["CẠO MẶT - RÁY TAI", "#fff", 14, 215], ["LỘT MỤN", "#fff", 14, 240]], "#fff"), Math.PI + .15);
    standee(x0 + .7, -1.3, .8, 1.3, sign(180, 300, "#f6f6f2", [["NHẬN GIẶT", "#d8232a", 30, 50], ["QUẦN ÁO", "#d8232a", 32, 120], ["CHĂN - MỀN", "#d8232a", 28, 190], ["0931 479 272", "#d8232a", 16, 270]], "#d8232a"), Math.PI - .1);
    gas(x0 + 2.6, -.9, 0xe0609a); gas(x0 + 2.2, -.95, 0xb8bcc0); b(.6, .45, .45, 0xc9a56a, x0 + 1.1, .23, -.6);
    // bench + man sitting, motorbikes nose to the shop, rocks at the kerb
    b(1.6, .08, .45, 0x5a4636, x1 - 5.9, .48, .3); for (const d of [-.7, .7]) b(.06, .48, .4, 0x3a3e42, x1 - 5.9 + d, .24, .3, sg, false); b(1.6, .4, .05, 0x5a4636, x1 - 5.9, .8, .55, sg, false);
    seated(x1 - 5.7, .2, 0x2a2e33);
    for (const [x, c] of [[x1 - 1.3, 0x3fb0c0], [x1 - 2.1, 0x2a2e30], [x1 - 2.9, 0x2a2e30], [x1 - 3.7, 0xe8e8e8]]) moto(x, -.5, 1.5 + (R() - .5) * .2, c);
    rock(x1 - .3, -2.3); rock(x1 - 1.0, -2.4, .8); rock(x0 + 2.4, -2.2, .7);
    flame(x1 + .9, -1.9, .95, 10); flame(x0 - .3, -1.9, 1.0, 22);
    const m = new THREE.Object3D(); m.position.set(xc, 6, -1.5); sg.add(m); window.SHOPPTS.duynam = m;
  }
  /* 7 ---------- Café take away / Tiệm Kà Fê (v176: right of Duy Nam in the photo, first shop after the street2 junction): dark tarp awning, green shutters, red-tiled pillars ---------- */
  { const x0 = X(198.8), x1 = X(203.8), xc = (x0 + x1) / 2;
    b(x1 - x0, 3.6, 10, 0xe2ddd2, xc, 1.8, 6.1); for (const x of [x0 + .25, x1 - .25]) b(.6, 3.6, .5, 0xa8343a, x, 1.8, 1);
    face(x1 - x0 - 1.4, 2.6, shutter(4, 3, "#2f8a6a"), xc, 1.35, .82);
    const aw = b(x1 - x0 + .4, .06, 3.2, 0x2f4a3a, xc, 3.0, -.2); aw.rotation.x = -.25; b(x1 - x0, .9, .04, 0xc9b38a, xc, 2.1, -1.6, sg, false);
    { const c = new THREE.Group(); c.position.set(xc + 1, 0, -.4); sg.add(c); b(1.5, 1.0, .8, 0xf4f4f0, 0, .55, 0, c); face(1.4, .9, sign(256, 160, "#fff", [["Tiệm Kà Fê", "#1c1c1c", 44, 60, 128, S, 700], ["ĐT: 0387 378 775", "#1c1c1c", 20, 128]]), 0, .55, -.41, Math.PI, false, c); }
  }
  /* 10 ---------- row of low shops towards the port gate: Cam Ranh Travel, tạp hóa, Nail & Beauty Spa (v176: moved along after the rebuilt Ba Lành;
     the last 3 bays by the gate-lot wall are now Quán Su Bắp) ---------- */
  { const shops = [
      [231.2, 237.2, 0xe6dccb, sign(700, 150, "#f6d23a", [["CAM RANH TRAVEL", "#1f4f9a", 66, 62], ["Đặt vé - Thuê xe du lịch", "#d8322b", 30, 118]], "#1f4f9a"), 0x6a8090],
      [237.4, 243.2, 0x6fbf6a, sign(500, 150, "#2f8a4a", [["TẠP HÓA", "#fff", 46, 50], ["NƯỚC GIẢI KHÁT", "#f6d23a", 36, 110]]), 0x3f6f4a],
      [243.4, 249.7, 0xf2efe6, sign(500, 150, "#d8322b", [["Nail Salon", "#f6d23a", 50, 52, 250, S, 800], ["& Beauty Spa", "#fff", 40, 110, 250, S, 700]], "#f6d23a"), 0x5b4a3a]];
    for (const [a0, a1, c, st, door] of shops) { const x0 = X(a0), x1 = X(a1), xc = (x0 + x1) / 2, h = 3.2 + R() * .8;
      b(x1 - x0, h, 9, c, xc, h / 2, 5.6); tin(x0 - .1, x1 + .1, -1.2, 10, h + .2, [0x5f8f6a, 0x8a8f93, 0x2f6fb8][Math.floor(R() * 3)], .07);
      for (const x of [x0 + .15, x1 - .15]) post(x, -1.1, h, 0x8a9298);
      b(x1 - x0 - 1.4, 2.4, .06, door, xc, 1.2, 1.07, sg, false);
      if (st) { b(x1 - x0 - .4, 1.1, .08, 0xdddddd, xc, h - .4, -1.0); face(x1 - x0 - .5, 1.05, st, xc, h - .4, -1.05); } }
    standee(X(240.5), -1.3, .5, 1.3, sign(120, 300, "#fff", [["CHO", "#d8322b", 32, 50], ["THUÊ", "#d8322b", 32, 110], ["XE", "#d8322b", 32, 170], ["MÁY", "#d8322b", 32, 230]], "#d8322b"));
    { const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, .5, 10), L(0x2f6fb8)); um.position.set(X(246.5), 2.6, -1.2); sg.add(um); cyl(.03, .03, 2.4, 0x777777, X(246.5), 1.2, -1.2); }
    for (const [x, c] of [[X(232.5), 0x8b2a22], [X(245), 0x2a2e30]]) moto(x, -.4, .3, c);
    tree(X(238.5), -1.6, .9); person(X(234.5), -.8, 0xf2f2ee);
  }
  /* 11 ---------- QUÁN SU BẮP (v176, ledat's photos): long single-storey shop with brown/beige striped sheet walls under a green tile-sheet awning on
     thin teal posts, the long yellow banner with the two little chefs, "Su Bắp", phone and menu; green 2-storey house behind the left end with a
     stainless water tank, satellite dish and a small solar panel; hanging flower pots, posters, plants, motorbikes, CƠM BÌNH DÂN standee ---------- */
  { const x0 = X(249.9), x1 = X(264.2), W = x1 - x0, xc = (x0 + x1) / 2;
    const stT = tex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 8) { g.fillStyle = (x / 8) % 2 ? "#a89a88" : "#8a7a6a"; g.fillRect(x, 0, 8, h); } g.fillStyle = "rgba(60,50,40,.25)"; g.fillRect(0, h - 10, w, 10); });
    stT.wrapS = THREE.RepeatWrapping; stT.repeat.set(W / 3, 1);
    b(W, 3.0, 11, new THREE.MeshLambertMaterial({ map: stT }), xc, 1.5, 5.9);
    tin(x0 - .2, x1 + .2, .4, 11.6, 3.4, 0x8a8f93, .06);
    // green 2-storey block behind the left (gate) end, water tank on a stand, dish, solar panel
    const GN = 0x5fd16e; b(6.4, 6.6, 9, GN, x1 - 3.4, 3.3, 9); { const r = b(6.8, .12, 9.6, 0x4fb85e, x1 - 3.4, 6.75, 9); r.rotation.x = -.06; }
    b(.9, 1.1, .06, 0x3a4048, x1 - 4.6, 5.0, 4.47, sg, false);
    { const tx = x1 - .9, tz = 6.5; for (const [dx, dz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) cyl(.04, .04, 2.6, 0x8a9298, tx + dx, 4.3, tz + dz, sg, 6);
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, 2.0, 16), new THREE.MeshPhongMaterial({ color: 0xd8dcdf, shininess: 90, specular: 0x888888 })); tk.position.set(tx, 6.6, tz); tk.castShadow = true; sg.add(tk); cyl(.86, .3, .3, 0xc9cdd0, tx, 7.75, tz, sg, 16); }
    { const d = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), L(0xe9e9e4)); d.rotation.x = Math.PI / 2 + .4; d.position.set(x1 - 5.2, 4.8, 3.9); d.scale.z = .35; sg.add(d); }
    { const p = b(1.0, .05, .7, 0x23324a, x1 - 4.2, 3.75, -.1); p.rotation.x = -.4; }
    // green tile-sheet awning on thin teal posts, teal gutter pipe
    { const aT = tex(64, 64, (g, w, h) => { g.fillStyle = "#5f9a7a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 2, h); });
      aT.wrapS = aT.wrapT = THREE.RepeatWrapping; aT.repeat.set(W / 1.2, 4);
      const aw = b(W + .4, .06, 3.2, new THREE.MeshLambertMaterial({ map: aT }), xc, 3.05, -1.1); aw.rotation.x = -.22; }
    cyl(.06, .06, W + .4, 0x5fa8a0, xc, 2.7, -2.65).rotation.z = Math.PI / 2;
    for (const x of [x1 - 3.0, x1 - 9.6]) cyl(.05, .05, 2.7, 0x3f9a96, x, 1.35, -2.6, sg, 6); cyl(.05, .05, 2.7, 0x9aa1a6, x0 + .4, 1.35, -2.6, sg, 6);
    // the long yellow banner standing on the awning
    const suT = tex(2048, 256, (g, w, h) => {
      for (let x = 0; x < w; x += 24) { g.fillStyle = (x / 24) % 2 ? "#e9b62a" : "#f2c83a"; g.fillRect(x, 0, 24, h); } g.strokeStyle = "#c89a1e"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      const chef = (cx, girl) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, 52, 46, Math.PI, 0); g.fill(); g.fillRect(cx - 40, 50, 80, 22); g.fillStyle = "#3a241a"; g.beginPath(); g.arc(cx, 112, 46, Math.PI * 1.05, -Math.PI * .05); g.fill();
        g.fillStyle = "#f6d2b4"; g.beginPath(); g.arc(cx, 118, 38, 0, 7); g.fill(); g.fillStyle = "#2a1a12"; g.beginPath(); g.arc(cx - 14, 114, 6, 0, 7); g.arc(cx + 14, 114, 6, 0, 7); g.fill();
        g.strokeStyle = "#c8352b"; g.lineWidth = 4; g.beginPath(); g.arc(cx, 128, 12, .2, Math.PI - .2); g.stroke(); g.fillStyle = girl ? "#d8322b" : "#f4f4f0"; g.fillRect(cx - 34, 158, 68, 80); g.fillStyle = "#fff"; g.fillRect(cx - 10, 160, 20, 60);
        g.fillStyle = "#f4f4f0"; g.beginPath(); g.ellipse(cx - (girl ? 34 : -40), 190, 34, 18, 0, 0, Math.PI); g.fill(); g.fillStyle = "#d8322b"; g.beginPath(); g.arc(cx - (girl ? 34 : -40), 190, 10, 0, 7); g.fill(); };
      chef(110, true); chef(250, false);
      g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#2a2a2a"; g.font = `700 30px ${F}`; g.fillText("Cổng Cảng Cam Ranh - Số 01 Nguyễn Trọng Kỷ, Cam Ranh", 320, 214, 560);
      g.font = `italic 900 150px ${S}`; g.lineWidth = 14; g.strokeStyle = "#fff"; g.strokeText("Su", 640, 112); g.fillStyle = "#1f7a3a"; g.fillText("Su", 640, 112);
      g.strokeText("Bắp", 880, 118); g.fillStyle = "#d8322b"; g.fillText("Bắp", 880, 118);
      g.fillStyle = "#d8322b"; g.beginPath(); g.arc(940, 214, 20, 0, 7); g.fill(); g.fillStyle = "#c8352b"; g.font = `900 40px ${F}`; g.fillText("0908310113", 972, 216);
      g.fillStyle = "#2a1a12"; g.fillRect(1240, 196, 600, 40); g.fillStyle = "#f6d23a"; g.font = `800 20px ${F}`; g.fillText("CHUYÊN PHỤC VỤ: BÚN RIÊU - BÚN THỊT NƯỚNG - BÁNH MÌ BÒ KHO - XÔI VÀ CƠM BÌNH DÂN", 1250, 216, 580);
      for (const [cx, cy, r, c] of [[1900, 70, 60, "#c8582b"], [1980, 150, 52, "#e9a24a"], [1880, 190, 46, "#8a4a2a"], [1800, 120, 40, "#d8b46a"]]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, r + 6, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = "rgba(60,140,60,.7)"; g.fillRect(cx - r * .4, cy - r * .3, r * .5, r * .3); } });
    { const bw = W - 2.2, bh = 1.75, cx = xc + .4, cy = 4.25; b(bw + .1, bh + .1, .1, 0xc89a1e, cx, cy, -.55); face(bw, bh, suT, cx, cy, -.62); for (const x of [cx - bw * .4, cx, cx + bw * .4]) b(.08, 1.6, .08, 0x6f777c, x, 4.0, -.4, sg, false); }
    // shop front: windows on the left end, the open dining room in the middle, menu posters, glass door on the right
    b(3.2, 1.2, .06, 0x2a3036, x1 - 3.6, 1.6, .37, sg, false);
    const post2 = (c) => tex(64, 96, (g, w, h) => { g.fillStyle = "#3a2a1e"; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(6, 14, 52, 40); g.fillStyle = "#f2d6a0"; g.fillRect(6, 60, 52, 6); g.fillRect(6, 72, 40, 6); });
    for (const [x, c] of [[x1 - 6.2, "#c8582b"], [x1 - 7.3, "#d8a24a"], [x0 + 3.2, "#c8582b"], [x0 + 4.3, "#e9a24a"]]) face(.75, 1.0, post2(c), x, 1.9, .35);
    b(3.4, 2.5, .05, 0x15191c, xc + .8, 1.25, .38, sg, false); b(1.6, 2.4, .05, 0x2a3540, x0 + 1.6, 1.2, .38, sg, false);
    for (const x of [x1 - 5, xc + 1.6, xc - .2, x0 + 2.2]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.28, 7, 5), L(0x4f8a3e)); h.position.set(x, 2.1, -1.0); sg.add(h); cyl(.005, .005, .6, 0x444444, x, 2.6, -1.0, sg, 3);
      for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.06, 4, 3), L(0xf4f4f0)); f.position.set(x + (R() - .5) * .4, 2.0 + R() * .3, -1.0 + (R() - .5) * .4); sg.add(f); } }
    // plants, styrofoam box, motorbikes, standee, a man in a red shirt
    for (const [x, s] of [[x1 - .4, 1.2], [x1 - 1.4, 1.1], [x1 - 4.4, .9], [xc + .6, .8]]) pot(x, -.9, s);
    { const lt = new THREE.Mesh(new THREE.SphereGeometry(.6, 7, 4), L(0x5aa84a)); lt.scale.y = .45; lt.position.set(x1 - 1.4, 1.1, -.9); sg.add(lt); }
    b(.9, .5, .55, 0xf4f4f2, x1 - 5.9, .25, -.7);
    // (v177, ledat) no motorbikes parked in front of Su Bắp
    standee(x0 + 3.0, -1.4, .75, 1.3, sign(180, 300, "#f4f4f0", [["CƠM", "#d8322b", 64, 70, 90, S], ["BÌNH DÂN", "#1f7a3a", 30, 130], ["•  •  •", "#c8582b", 40, 210]], "#3f9a5a"), Math.PI - .2);
    person(x0 + 1.4, .0, 0xd8322b);
    window.SHOPPTS.subap = (() => { const m = new THREE.Object3D(); m.position.set(xc, 5, -1); sg.add(m); return m; })();
  }
  // concrete power poles along the kerb
  for (let a = 150; a < 265; a += 28) cyl(.15, .22, 9, 0xbfbab0, X(a), 4.5, -2.6, sg, 8);
}

/* ================= across the road (Cảng vụ side), from the empty lot after Cảng vụ Hàng hải down to the port gate (Street View 2022–2026) =================
   Empty lot (street1 junction), big tree with tarp stalls (trái cây, cà phê mang đi) and parked dump trucks (26 NTK), Kho K2 Cảng Cam Ranh –
   Văn phòng điều hành Logistics / Công ty TNHH Đá Hóa An 1 (18 NTK), Cà phê Khanh + Tạp hóa Khánh (12 NTK), green-shutter house, Hớt tóc nam Ngọc,
   green 2-storey house, tall pink 3-storey house, Tô Văn Ơn street (street2), big tree with rubble, Tạp hóa Nhàn Khang, tin-roof shop, pink 2-storey
   with balcony, "Minh" shop, drinks stall under trees, then the open apron before the port gate.
   Frame: x = a − 118 along the road, z = 0 at the shop fronts (road edge − 2.8 m), buildings at z < 0 (away from the road), fronts face +z. */
function buildShopsAcross() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', S = '"Times New Roman", Georgia, serif';
  const u = SITE.officeU, n = SITE.officeN, G0 = SITE.officeGate;
  const root = new THREE.Group(); root.position.copy(V3(G0[0], 0, G0[1])); root.rotation.y = Math.atan2(u[1], u[0]);
  root.scale.z = Math.sign(n[0] * u[1] - n[1] * u[0]) || 1; scene.add(root);
  const sg = new THREE.Group(); sg.position.set(SHOPS.a0, 0, SHOPS.j0); sg.rotation.y = SHOPS.rot; root.add(sg);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const b = (w, h, d, c, x, y, z, p = sg, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const cyl = (r0, r1, h, c, x, y, z, p = sg, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), L(c)); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const tex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.anisotropy = 4; return t; };
  const face = (w, h, t, x, y, z, ry = 0, tr = false, p = sg) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, transparent: tr })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); if (tr) m.material.alphaTest = .3; return m; };
  const R = rng(5151), X = a => a - SHOPS.a0;
  const sign = (w, h, bg, lines, border) => tex(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12); }
    g.textAlign = "center"; g.textBaseline = "middle"; for (const [t, c, s, y, x = W / 2, f = F, wgt = 900] of lines) { g.fillStyle = c; g.font = `${wgt} ${s}px ${f}`; g.fillText(t, x, y, W - 20); } });
  const shutter = c => tex(128, 128, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2); });
  const tin = (x0, x1, z0, z1, y, c = 0x9aa1a6, slope = .08) => { const r = b(x1 - x0, .08, z1 - z0, c, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.x = slope; return r; };
  const post = (x, z, h, c = 0x8a9298) => b(.12, h, .12, c, x, h / 2, z, sg, false);
  const moto = (x, z, rot, c) => SCOOTER.park(sg, x, z, rot, SCOOTER.tone(c));
  const person = (x, z, c) => { const p = new THREE.Group(); p.position.set(x, 0, z); sg.add(p); b(.46, .72, .3, c, 0, 1.15, 0, p); b(.42, .8, .28, 0x2a3a5a, 0, .4, 0, p); cyl(.16, .16, .32, 0xc69373, 0, 1.68, 0, p, 10); };
  const tree = (x, z, s = 1) => NATURE.tree(sg, x, z, s * .78);   // (v121) realistic tree
  const pot2 = (x, z, s = 1) => { cyl(.22 * s, .17 * s, .35 * s, 0xe9e7df, x, .18 * s, z); const f = new THREE.Mesh(new THREE.SphereGeometry(.38 * s, 7, 5), L(0x4f8a3e)); f.position.set(x, .6 * s, z); sg.add(f); };
  const umbrella = (x, z, c) => { const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, .5, 10), L(c)); um.position.set(x, 2.5, z); sg.add(um); cyl(.03, .03, 2.3, 0x777777, x, 1.15, z); };
  // house: front at z = 0, depth d, storeys of 3.4 m; options: balcony (railing colour), awning sign texture, shutters colour, tin roof colour
  const house = (a0, a1, o) => { const x0 = X(a0), x1 = X(a1), W = x1 - x0, xc = (x0 + x1) / 2, ns = o.storeys || 1, H = ns * 3.4, d = o.depth || 10;
    b(W, H, d, o.col, xc, H / 2, -d / 2); b(W + .1, .25, d + .1, o.top || 0xd9d6cc, xc, H + .12, -d / 2);
    if (o.shut) face(W - 1.2, 2.6, shutter(o.shut), xc, 1.35, .03);
    for (let s = 1; s < ns; s++) { const y = s * 3.4; b(W, .25, 1.2, 0xe6e2d8, xc, y, .5); if (o.bal) { for (let x = x0 + .25; x < x1 - .1; x += .22) b(.05, .9, .05, o.bal, x, y + .55, 1.0, sg, false); b(W, .1, .12, o.bal, xc, y + 1.0, 1.0, sg, false); }
      for (const dx of [-W / 4, W / 4]) { b(1.3, 1.7, .06, o.win || 0x3b4650, xc + dx, y + 1.7, .03, sg, false); } }
    if (o.tin) tin(x0 - .1, x1 + .1, -.2, 2.4, 2.9, o.tin, .1);
    if (o.sign) { b(W - .2, 1.1, .1, 0xdddddd, xc, o.signY || 3.0, (o.tin ? 2.45 : .1)); face(W - .3, 1.05, o.sign, xc, o.signY || 3.0, (o.tin ? 2.52 : .17)); }
    if (o.gable) { const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, 1.6); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), L(o.gable)); m.position.set(xc, H + .25, -d); m.castShadow = true; sg.add(m); }
    return { x0, x1, xc, H }; };

  window.SHOPPTS = window.SHOPPTS || {}; window.SHOPPTS.across = sg;
  // pavement strip
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(X(299) - X(52), 3.6), new THREE.MeshLambertMaterial({ color: 0xc8c3b6, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set((X(52) + X(299)) / 2, .03, 1.6); g.receiveShadow = true; sg.add(g); }
  // empty lot (rough ground, a few weeds)
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(X(95) - X(52), 34), new THREE.MeshLambertMaterial({ color: 0xc6b48e, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set((X(52) + X(95)) / 2, .02, -17); sg.add(g);
    for (let k = 0; k < 18; k++) { const w = new THREE.Mesh(new THREE.SphereGeometry(.5 + R() * .6, 6, 4), L(0x7f9a4a)); w.position.set(X(53) + R() * 40, .25, -2 - R() * 30); w.scale.y = .5; sg.add(w); } }

  /* 26 NTK: big tree, tarp stalls (fruit, take-away coffee), dump trucks parked at the kerb */
  { tree(X(103), -2, 1.5, 0x3f7a34); tree(X(96), -4, 1.1, 0x4f8a34); tree(X(112), -3, 1.2, 0x4f8a34);
    for (const [a, c] of [[99, 0x7fb08a], [104.5, 0x2a4f8a], [108.5, 0x8fa09a]]) { b(3.4, 2.0, 2.6, c, X(a), 1.0, -2.2); const r = b(3.8, .06, 3.2, c, X(a), 2.2, -1.9); r.rotation.x = .2; }
    umbrella(X(101.5), .2, 0x3f9a5a); b(.9, .8, .6, 0xf6d23a, X(102.5), .4, .7); b(.9, .8, .6, 0x2a4f9a, X(103.5), .45, .6);
    face(.8, .45, tex(160, 90, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8352b"; g.font = `900 22px ${F}`; g.textAlign = "center"; g.fillText("TRÁI CÂY", w / 2, 32); g.fillText("CÀ PHÊ", w / 2, 62); }), X(102.5), .55, 1.01);
    b(.1, 2.6, .9, 0xf2f2ee, X(97), 1.3, -.2); b(.11, 2.2, .7, 0xc8352b, X(97), 1.4, -.2);
    /* (v193, ảnh ledat) two KAMAZ 6520 8x4 orange dump trucks of Đá Hóa An parked at the kerb, nose towards the office:
       cab-over cab with a dark roof visor, horizontal grille slats, the round blue "HA" badge, black bumper with lamps; a weathered orange
       U-tub with a yellow stripe and the plate number painted on the side, a cab guard, a ribbed tailgate; 4 axles of big mud tyres.
       One carries crushed stone, the other is covered with a dark tarp. */
    const OR = 0xe2581f, kzM = new THREE.MeshLambertMaterial({ color: OR }), blk = L(0x1c1d1f), dark = L(0x2a2c30);
    const tubT = (num) => tex(512, 128, (g, w, h) => { g.fillStyle = "#df5a22"; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${Math.random() < .6 ? "120,40,20" : "170,150,130"},${.05 + Math.random() * .18})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 14, 1 + Math.random() * 6); }
      for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(140,120,100,${.1 + Math.random() * .2})`; g.fillRect(Math.random() * w, h * .1, 2 + Math.random() * 3, h * (.3 + Math.random() * .6)); }
      g.fillStyle = "#e7c23a"; g.fillRect(20, h * .74, w - 40, 5); g.fillStyle = "#2a3550"; g.font = `800 34px ${F}`; g.textAlign = "center"; g.fillText(num, w * .58, h * .5); });
    const frontT = tex(256, 256, (g, w, h) => { g.fillStyle = "#e2581f"; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h * .42); gr.addColorStop(0, "#1b2228"); gr.addColorStop(1, "#3c4a55"); g.fillStyle = gr; g.fillRect(14, 6, w - 28, h * .4);
      g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(30, 10); g.lineTo(90, 10); g.lineTo(40, h * .38); g.lineTo(20, h * .38); g.fill();
      g.strokeStyle = "#222"; g.lineWidth = 3; for (const x of [70, 150]) { g.beginPath(); g.moveTo(x, h * .41); g.lineTo(x + 55, h * .36); g.stroke(); }
      g.fillStyle = "#1e8fc8"; g.beginPath(); g.arc(w / 2, h * .55, 17, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e9f4fa"; g.font = `800 16px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HA", w / 2, h * .55 + 1);
      for (let k = 0; k < 5; k++) { g.fillStyle = "#b8431a"; g.fillRect(40, h * .7 + k * 11, w - 80, 5); g.fillStyle = "#2a2020"; g.fillRect(70, h * .7 + k * 11 + 5, w - 140, 3); }
      g.fillStyle = "#2a2a2a"; g.fillRect(w / 2 - 34, h * .66, 68, 12); g.fillStyle = "#dcdcdc"; g.font = `800 10px ${F}`; g.fillText("KAMAZ", w / 2, h * .66 + 7); });
    const kamaz = (a, num, cargo) => { const t = new THREE.Group(); t.position.set(X(a), 0, 2.5); sg.add(t);
      // chassis, fuel tank, steps
      b(9.6, .32, .9, blk, 0, .98, 0, t); cyl(.3, .3, 1.1, 0x9a9ea2, -1.7, 1.05, -1.0, t, 12).rotation.z = Math.PI / 2; b(.7, .5, .55, blk, -1.5, 1.0, 1.0, t);
      // cab
      const cab = b(2.2, 2.05, 2.46, kzM, -4.1, 2.17, 0, t); const cf = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 2.05), new THREE.MeshLambertMaterial({ map: frontT })); cf.position.set(-5.215, 2.17, 0); cf.rotation.y = -Math.PI / 2; t.add(cf);
      b(2.0, .3, 2.5, 0x3b2f3f, -4.25, 3.35, 0, t); b(.5, .18, 2.5, 0x3b2f3f, -5.2, 3.3, 0, t).rotation.z = -.35;                  // dark roof visor
      for (const z of [-1.24, 1.24]) { b(1.0, .75, .04, 0x24303a, -4.35, 2.75, z, t, false); b(.04, 1.5, .04, 0x8a3a18, -3.75, 2.0, z * 1.005, t, false); }   // side windows, door line
      b(.35, 1.0, 2.5, kzM, -5.1, 1.0, 0, t); b(.3, .38, 2.6, blk, -5.32, .85, 0, t);                                          // lower front, black bumper
      for (const z of [-.95, .95]) { b(.04, .14, .34, 0xf2f2ea, -5.48, .92, z, t, false); b(.04, .1, .14, 0xf0a020, -5.48, .92, z * .68, t, false); }
      b(.04, .14, .4, 0xf2d21c, -5.48, .76, 0, t, false);                                                                       // yellow plate
      for (const z of [-1, 1]) { b(.05, .05, .5, blk, -5.0, 2.7, z * 1.45, t, false); b(.12, .5, .22, blk, -5.0, 2.55, z * 1.7, t); }   // mirrors
      for (const z of [-1, 1]) { b(.45, .07, .3, blk, -3.6, .7, z * 1.12, t, false); b(.45, .07, .3, blk, -3.6, 1.05, z * 1.12, t, false); }
      // tub: U section extruded along the truck, cab guard, ribbed tailgate
      const sh = new THREE.Shape(); sh.moveTo(-1.27, 3.45); sh.lineTo(-1.27, 2.15); sh.quadraticCurveTo(-1.2, 1.45, 0, 1.4); sh.quadraticCurveTo(1.2, 1.45, 1.27, 2.15); sh.lineTo(1.27, 3.45); sh.closePath();
      const tg = new THREE.ExtrudeGeometry(sh, { depth: 6.9, bevelEnabled: false, curveSegments: 8 }); tg.rotateY(Math.PI / 2); tg.translate(-2.65, 0, 0);
      t.add(Object.assign(new THREE.Mesh(tg, kzM), { castShadow: true, receiveShadow: true }));
      for (const z of [-1.282, 1.282]) { const sf = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 1.3), new THREE.MeshLambertMaterial({ map: tubT(num) })); sf.position.set(.8, 2.8, z); sf.rotation.y = z < 0 ? Math.PI : 0; t.add(sf); }
      b(.12, 2.2, 2.56, kzM, -2.62, 2.45, 0, t); const gd = b(.9, .08, 2.5, kzM, -3.05, 3.62, 0, t); gd.rotation.z = .12;         // front board + cab guard
      b(.14, 1.95, 2.56, 0xc65a2a, 4.3, 2.4, 0, t); for (const z of [-.75, 0, .75]) b(.1, 1.9, .12, 0xa85a3a, 4.4, 2.4, z, t, false);   // muddy ribbed tailgate
      for (const z of [-.8, .8]) { b(.04, .14, .2, 0xc02020, 4.5, 1.05, z, t, false); b(.04, .14, .14, 0xf0a020, 4.5, 1.05, z * 1.3, t, false); }
      b(.3, .12, 2.4, blk, 4.5, .62, 0, t);                                                                                     // rear under-run bar
      // cargo
      if (cargo === "stone") { const ld = STONE.load(2.4, 6.6, .3, .55, "12", 60 + a, 0x7d8186); ld.rotation.y = Math.PI / 2; ld.position.set(.8, 3.15, 0); t.add(ld); }
      else { const tp = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 6.9, 16), L(0x3a3440)); tp.position.set(.8, 3.42, 0); t.add(tp);
        tp.rotation.set(0, 0, Math.PI / 2); tp.scale.set(.28, 1, 1); for (const x of [-2.4, -.6, 1.2, 3.0]) b(.06, .06, 2.6, 0x2a2a2a, x, 3.55, 0, t, false); }
      // wheels: two steered axles at the front, two driven at the rear (dual tyres)
      const tyre = new THREE.CylinderGeometry(.58, .58, .45, 18), hub = new THREE.CylinderGeometry(.3, .3, .47, 10), mudT = L(0x2a2622), hubM = L(0x6f6a62);
      for (const [x, dual] of [[-4.2, 0], [-2.8, 0], [1.9, 1], [3.35, 1]]) for (const z of [-1, 1]) {
        const w = new THREE.Mesh(tyre, mudT); w.rotation.x = Math.PI / 2; w.position.set(x, .58, z * (dual ? 1.0 : 1.05)); w.castShadow = true; t.add(w); const h = new THREE.Mesh(hub, hubM); h.rotation.x = Math.PI / 2; h.position.copy(w.position); h.position.z += z * .01; t.add(h);
        if (dual) { const w2 = new THREE.Mesh(tyre, mudT); w2.rotation.x = Math.PI / 2; w2.position.set(x, .58, z * .55); t.add(w2); } }
      for (const x of [-4.2, -2.8]) for (const z of [-1, 1]) { const fd = b(1.3, .08, .5, kzM, x, 1.28, z * 1.05, t, false); }   // front mudguards
      return t; };
    kamaz(103.0, "85H-007.62", "stone"); kamaz(115.6, "85H-007.88", "tarp");
    window.KZPT = [0, 1].map(k => { const m = new THREE.Object3D(); m.position.set(X(109.6), 0, k ? 30 : 2.5); sg.add(m); return m; });
    person(X(109.6), 1.4, 0x2a2e30);
  }

  /* 18 NTK: KHO K2 – CẢNG CAM RANH (v136, ảnh ledat): long white warehouse with a low-pitched grey tin roof; two concrete canopy slabs over the doors:
     left a grey sliding steel door, right big grey folding doors standing open round an aluminium glass door; on the roof the blue/purple
     "TRUNG TÂM DỊCH VỤ - HÀNG HẢI - LOGISTICS" board of Cảng Cam Ranh and the green "CÔNG TY TNHH ĐÁ HÓA AN 1" board with floodlights; wooden benches, a dump truck */
  { const a0 = 120, a1 = 160, x0 = X(a0), x1 = X(a1), W = x1 - x0, xc = (x0 + x1) / 2, H = 5, d = 22;
    const wT = tex(1600, 200, (g, w, h) => { g.fillStyle = "#f3f3f0"; g.fillRect(0, 0, w, h); for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(110,105,95,${.03 + Math.random() * .05})`; g.fillRect(Math.random() * w, h * .55 + Math.random() * h * .45, 6 + Math.random() * 40, 4 + Math.random() * 30); }
      const gr = g.createLinearGradient(0, h * .8, 0, h); gr.addColorStop(0, "rgba(90,85,75,0)"); gr.addColorStop(1, "rgba(90,85,75,.22)"); g.fillStyle = gr; g.fillRect(0, h * .8, w, h * .2); });
    b(W, H, d, 0xf1f1ee, xc, H / 2, -d / 2); face(W, H, wT, xc, H / 2, .03);
    for (const s of [-1, 1]) { const r = b(W + .6, .1, d / 2 + .8, 0xa9afb3, xc, H + .55, -d / 2 + s * d / 4, sg); r.rotation.x = s * .09; }
    b(W + .6, .25, .2, 0x9aa1a6, xc, H + .05, .25, sg, false);                                                           // roof edge / gutter
    b(W + 2, .06, 2.4, 0xb9b6ae, xc, .03, 1.2, sg, false);   /* (v194, ledat) apron kept on the pavement: it used to run 9 m out over NTK */                                                                // concrete apron to the street
    const canopy = (x, w) => { b(w, .3, 1.6, 0xf4f4f1, x, 4.35, .8); b(w + .05, .08, 1.65, 0xd9d9d4, x, 4.18, .8, sg, false); b(.06, .06, 1.4, 0x8a9298, x - w / 2 + .3, 4.05, .7, sg, false); };
    const doorT = tex(256, 256, (g, w, h) => { g.fillStyle = "#b7bcbf"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(70,75,80,.55)"; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h / 2 - 12); g.strokeRect(8, h / 2 + 4, w - 16, h / 2 - 12);
      for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(90,90,85,${Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 10 + Math.random() * 30); } });
    const dM = L(0xffffff); dM.map = doorT;
    // left door: grey two-leaf sliding steel door under its canopy, a track rail above
    { const x = x0 + 9; canopy(x, 6.2); b(5.4, .08, .08, 0x666d72, x + .8, 4.0, .1, sg, false); for (const dx of [-1.05, 1.05]) b(2.1, 3.8, .1, dM, x + dx, 1.9, .07); b(.04, 3.8, .12, 0x6a7176, x, 1.9, .1, sg, false); }
    // right door: wide opening, glass door with a transom in the middle, folding steel leaves folded back on each side
    { const x = x0 + 21, ow = 4.2; canopy(x, 9.4); b(9, .08, .08, 0x666d72, x, 4.0, .1, sg, false);
      b(ow, 3.9, .05, 0x2a3036, x, 1.95, .01, sg, false);                                                               // dark interior
      const gl = new THREE.MeshPhongMaterial({ color: 0x6f8a99, specular: 0xffffff, shininess: 80, transparent: true, opacity: .55 });
      for (const dx of [-.75, .75]) b(1.4, 2.6, .04, gl, x + dx, 1.3, .1, sg, false); b(2.9, 1.1, .04, gl, x, 3.25, .1, sg, false);
      for (const [w2, h2, xx, yy] of [[3.0, .08, 0, 2.65], [3.0, .08, 0, 3.85], [.08, 3.9, -1.5, 1.95], [.08, 3.9, 1.5, 1.95], [.06, 2.6, 0, 1.3]]) b(w2, h2, .08, 0x8a9096, x + xx, yy, .12, sg, false);
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const lf = b(1.05, 3.8, .08, dM, x + s * (1.6 + .55 + k * 1.08), 1.9, .12 + k * .03); lf.rotation.y = s * .06; } }
    // roof boards: Cảng Cam Ranh logistics centre (blue / purple with chevrons) and Đá Hóa An 1 (green), floodlights on arms above the green one
    const bT = tex(1100, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#eef2f8"); gr.addColorStop(.62, "#e9eef6"); gr.addColorStop(.63, "#2b2f8a"); gr.addColorStop(1, "#3a2a7a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w * .7, 0); g.lineTo(w * .86, h / 2); g.lineTo(w * .7, h); g.lineTo(w * .76, h); g.lineTo(w * .92, h / 2); g.lineTo(w * .76, 0); g.fill();
      g.fillStyle = "#4a7fc8"; g.fillRect(0, h * .86, w, h * .14); drawLogoPNG(g, 18, 20, 90);
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1f3f8a"; g.font = `800 30px ${F}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", 500, 40, 720);
      g.fillStyle = "#d8261f"; g.font = `900 70px ${F}`; g.fillText("TRUNG TÂM", 470, 120); g.font = `900 62px ${F}`; g.fillText("DỊCH VỤ - HÀNG HẢI - LOGISTICS", 450, 212, 820);
      g.fillStyle = "#fff"; g.font = `600 22px ${F}`; g.textAlign = "left"; g.fillText("Địa chỉ: 29 Nguyễn Trọng Kỷ - Phường Cam Linh - Tỉnh Khánh Hòa", 30, h * .93); });
    whenLogo(bT);
    const gT = tex(1400, 300, (g, w, h) => { g.fillStyle = "#1f7a4a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8f0ea"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(120, 140, 72, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#1f7a4a"; g.lineWidth = 8; g.beginPath(); g.arc(120, 140, 58, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#1f7a4a"; g.font = `italic 900 64px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HA", 120, 144);
      g.fillStyle = "#fff"; g.font = `800 38px ${F}`; g.fillText("VĂN PHÒNG ĐIỀU HÀNH", 720, 44); g.fillText("LOGISTICS CHI NHÁNH CẢNG CAM RANH", 720, 92, 1000);
      g.font = `900 86px ${F}`; g.fillText("CÔNG TY TNHH ĐÁ HÓA AN 1", 720, 170, 1060); g.font = `700 26px ${F}`; g.textAlign = "left"; g.fillText("ĐC: SỐ 22 NGUYỄN TRỌNG KỶ, P. CAM RANH, T. KHÁNH HÒA", 200, 258);
      g.textAlign = "right"; g.fillText("ĐT: 0911.475.599 - 0937.751.119", w - 40, 222); });
    const bx = x0 + 8, gx = x0 + 22;
    b(10.4, 3.0, .15, 0x2b2f8a, bx, H + 2.6, -1.4); face(10.3, 2.95, bT, bx, H + 2.6, -1.31);
    b(14.6, 3.2, .15, 0x1f7a4a, gx, H + 2.7, -1.0); face(14.5, 3.15, gT, gx, H + 2.7, -.91);
    for (const [xx, w2] of [[bx, 10.4], [gx, 14.6]]) for (let x = xx - w2 / 2 + 1; x <= xx + w2 / 2 - 1; x += 2.2) b(.08, 2.6, .08, 0x8a9298, x, H + 1.3, (xx === bx ? -1.55 : -1.15), sg, false);   // steel legs behind
    for (let k = 0; k < 7; k++) { const x = gx - 6.3 + k * 2.1; b(.04, .04, .9, 0x6a7176, x, H + 4.45, -.65, sg, false); const fl = b(.42, .1, .3, 0x5a6066, x, H + 4.5, -.15, sg, false); fl.rotation.x = .5; }
    // wooden bench set by the wall between the doors, a bucket, a pole leaning on the wall, a worker at the glass door
    for (const dx of [0, 1.9]) { b(1.7, .08, .45, 0x7a4a2a, x0 + 13.6 + dx, .48, .7); for (const e of [-.7, .7]) b(.08, .48, .4, 0x6a3f22, x0 + 13.6 + dx + e, .24, .7); b(1.7, .45, .06, 0x7a4a2a, x0 + 13.6 + dx, .8, .48); }
    b(1.1, .06, .7, 0x8a5a34, x0 + 12.4, .7, 1.1); for (const [ex, ez] of [[-.45, .8], [.45, .8], [-.45, 1.4], [.45, 1.4]]) b(.06, .7, .06, 0x6a3f22, x0 + 12.4 + ex, .35, ez);
    cyl(.18, .16, .36, 0xf4f4f2, x0 + 27.2, .18, .6); { const p = b(.05, 2.2, .05, 0x777777, x0 + 26.6, 1.1, .3); p.rotation.z = .08; }
    person(x0 + 18.2, 1.2, 0x2f8a4a);
    // (v193, ledat) the dump truck that stood stuck on the apron in front of the logistics centre is removed
    moto(x1 - 4, 1.6, .3, 0xd8322b);
    b(4, 2.6, 6, 0xd9d4c6, x0 - 2.5, 1.3, -3); { const um = umbrella(x0 - 3.5, 1.6, 0x3f9a8a); }
  }

  /* 12 NTK: Cà phê Khanh (blue tarp + umbrella) and Tạp hóa Khánh (big red Bivina sign, blue sign above, green shutters) */
  { const cf = house(161, 167.4, { col: 0xd9e3e6, depth: 9, top: 0xc9ccce, sign: sign(900, 150, "#f4f4f0", [["CÀ PHÊ", "#1f4f9a", 50, 52, 120], ["Khanh", "#d8322b", 92, 64, 470, S, 900], ["CÀ PHÊ - NƯỚC GIẢI KHÁT - BIA LẠNH", "#1f4f9a", 32, 122, 450]], "#1f4f9a"), signY: 3.1 });
    const tarp = b(4.2, 2.6, .05, 0x3f7fc4, cf.xc - .8, 1.3, 1.8); tarp.rotation.x = .35; umbrella(cf.xc + 1.6, 2.2, 0xe06a6a); moto(cf.xc + 2.6, 1.2, 1.4, 0x2a2e30); person(cf.xc + 2.9, 1.3, 0x1f3f6a);
    const kh = house(167.6, 182, { col: 0xd9eef0, depth: 11, top: 0xb7bcc0 });
    const bT = tex(1500, 220, (g, w, h) => { g.fillStyle = "#f4f2ee"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8352b"; g.beginPath(); g.moveTo(0, 0); g.lineTo(520, 0); g.lineTo(600, h); g.lineTo(0, h); g.fill();
      g.fillStyle = "#fff"; g.font = `900 84px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BIVINA", 290, 120); g.font = `700 22px ${F}`; g.fillText("EXPORT", 290, 180);
      g.fillStyle = "#c8352b"; g.font = `900 96px ${F}`; g.fillText("TẠP HÓA KHÁNH", 1060, 96); g.font = `700 24px ${F}`; g.fillText("12 NGUYỄN TRỌNG KỶ, PHƯỜNG CAM LINH  •  ĐT: 0966 465 272 - 0905 391 850", 1060, 172, 860); });
    b(kh.x1 - kh.x0, 2.2, .12, 0xf4f2ee, kh.xc, 3.0, .12); face(kh.x1 - kh.x0 - .1, 2.1, bT, kh.xc, 3.0, .19);
    const lT = tex(1100, 220, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#2fb05a"); gr.addColorStop(.35, "#2a5fb0"); gr.addColorStop(1, "#2a5fb0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "#f6d23a"; g.fillRect(80, 40, 70, 140); g.fillRect(170, 50, 70, 130); g.fillStyle = "#fff"; g.font = `800 28px ${F}`; g.textAlign = "center"; g.fillText("BÙNG NỔ SỨC MẠNH", 360, 170); g.font = `900 40px ${F}`; g.fillText("TẠP HÓA", 760, 52); g.font = `900 110px ${F}`; g.fillText("KHÁNH", 760, 150); g.font = `600 20px ${F}`; g.fillText("ĐỊA CHỈ: 12 NGUYỄN TRỌNG KỶ, CAM LINH, TP. CAM RANH", 760, 200); });
    b(8.6, 2.0, .12, 0x2a5fb0, kh.x0 + 4.4, 5.2, -.3); face(8.5, 1.9, lT, kh.x0 + 4.4, 5.2, -.23); b(3.4, 5.6, 4, 0xc9cdd0, kh.x0 + 4.4, 2.8, -5);
    // (v186, ledat's video) open dark shop front with Bivina beer crates (red) stacked high inside, a moto with its rider in front
    b(kh.x1 - kh.x0 - .8, 2.6, .05, 0x1c1e20, kh.xc, 1.3, .03, sg, false);
    { const cr = L(0xb8302a), cr2 = L(0xa0261f); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if (!(j > 4 && (i < 2 || i > 6))) b(.5, .3, .38, (i + j) % 2 ? cr : cr2, kh.xc - 1.0 + i * .52, .16 + j * .32, .25, sg, false); }
    face(.7, 1.0, sign(140, 200, "#f4f4f0", [["BIVINA", "#c8352b", 26, 40], ["KHÁNH", "#1f3f8a", 24, 90], ["☎", "#2a2a2a", 22, 150]]), kh.x0 + 2.4, 1.0, .06);
    moto(kh.xc - 2.2, 1.3, .3, 0x8b2a22); person(kh.xc - 2.6, 1.7, 0x3a4a5a);
    const g2 = new THREE.Group(); g2.position.set(X(188.2), 0, 2.4); sg.add(g2); b(.7, 1.3, .05, 0xf2f2ee, 0, .85, 0, g2); face(.65, 1.25, sign(140, 260, "#fff", [["CHO", "#d8322b", 36, 50], ["THUÊ", "#d8322b", 36, 110], ["XE", "#d8322b", 36, 170], ["MÁY", "#d8322b", 36, 228]], "#d8322b"), 0, .85, .03, 0, false, g2);
  }
  /* (v179, ledat's photos) from Tạp hóa Khánh to the Tô Văn Ơn corner: grey folding-shutter shop with a big bàng tree in front, Hớt Tóc Nam Ngọc
     (green striped awning, yellow sign), house 364 (beer cartons stacked in the shop, teal balcony), a green corrugated wall, the tall pink 4-storey
     villa with round balconies and a pointed gable, and Tạp hóa Mỹ Hưng on the corner (Tiger billboard, Vinaphone sign, marble pillar, blue awning) */
  { const shutT = tex(128, 128, (g, w, h) => { g.fillStyle = "#8f9496"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6f7476"; g.lineWidth = 2; for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 10; y < h; y += 20) for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 10); g.lineTo(x + 16, y); g.stroke(); } });
    // (v186) Khánh's annex: low shop under a green tile awning, white BIVINA KHÁNH sign, 3 light-blue beer umbrellas, drinks fridges and old tyres
    { const h = house(182.2, 188.8, { col: 0xe8e4da, depth: 10, top: 0xc9ccce }), W = h.x1 - h.x0;
      b(W - .6, 2.5, .05, 0x2a2c2e, h.xc, 1.25, .03, sg, false);
      { const a = b(W + .4, .08, 1.9, 0x3f7a52, h.xc, 2.85, .9); a.rotation.x = .28; for (let k = 0; k < 9; k++) b(.04, .06, 1.9, 0x2f6a44, h.x0 + .3 + k * (W / 8.6), 2.9, .9, sg, false).rotation.x = .28; }
      const bk = tex(900, 220, (g, w, hh) => { g.fillStyle = "#f4f2ee"; g.fillRect(0, 0, w, hh); g.fillStyle = "#c8352b"; g.beginPath(); g.moveTo(30, hh - 20); g.lineTo(260, 20); g.lineTo(490, hh - 20); g.fill();
        g.fillStyle = "#fff"; g.font = `900 60px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BIVINA", 260, 150); g.fillStyle = "#c8352b"; g.font = `900 92px ${F}`; g.fillText("KHÁNH", 700, 110); });
      b(W - .4, 1.3, .1, 0xf4f2ee, h.xc, 3.75, .1); face(W - .5, 1.25, bk, h.xc, 3.75, .16);
      for (let k = 0; k < 3; k++) umbrella(h.x0 + 1.2 + k * 2.1, 2.3, 0x7cc0e4);
      for (const dx of [.8, 1.6]) { b(.7, 1.7, .6, 0xeef0f0, h.x1 - dx, .85, .45); b(.6, 1.2, .04, 0x9fc8dc, h.x1 - dx, 1.05, .76, sg, false); }
      for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.32, .11, 6, 12), L(0x2a2a2a)); t.position.set(h.x0 + 2.6, .12 + k * .22, .6); t.rotation.x = Math.PI / 2; sg.add(t); }
      pot2(h.x0 + .5, 1.2, .8); }
    // big bàng tree (tiered, flat crown) in front of the shutter shop
    { const tx = X(189.2), tz = 2.3, bark = 0x5a4a3a; cyl(.16, .22, 4.4, bark, tx, 2.2, tz, sg, 8);
      const lm = L(0x2f6a30), lm2 = L(0x467f3c);
      for (const [y, r, n] of [[4.4, 4.0, 16], [5.3, 3.0, 12], [6.1, 1.8, 7]]) { for (let k = 0; k < n; k++) { const a = k / n * 6.28 + y, rr = r * (.35 + R() * .6);
          const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.75 + R() * .45, 0), k % 3 ? lm : lm2); s.scale.y = .5; s.rotation.y = R() * 3; s.position.set(tx + Math.cos(a) * rr, y + R() * .3, tz + Math.sin(a) * rr * .8); s.castShadow = true; sg.add(s); }
        for (let k = 0; k < 4; k++) { const a = k * 1.57 + y, br = b(.08, .08, r * .9, bark, tx + Math.cos(a) * r * .4, y - .25, tz + Math.sin(a) * r * .4, sg, false); br.rotation.y = -a + Math.PI / 2; } } }
    // Hớt Tóc Nam Ngọc
    { const h = house(189.4, 195.2, { col: 0xe4e1d6, depth: 10, top: 0xb7bcc0 });
      const awT = tex(64, 64, (g, w, hh) => { for (let x = 0; x < w; x += 8) { g.fillStyle = (x / 8) % 2 ? "#e9efe6" : "#3f8a5a"; g.fillRect(x, 0, 8, hh); } });
      { const a = b(h.x1 - h.x0 + .3, .05, 1.6, new THREE.MeshLambertMaterial({ map: awT }), h.xc, 3.3, .8); a.rotation.x = .3; }
      const nT = tex(900, 220, (g, w, hh) => { g.fillStyle = "#f6e86a"; g.fillRect(0, 0, w, hh); g.strokeStyle = "#7a6a2a"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, hh - 6);
        g.fillStyle = "#f2f2ee"; g.fillRect(14, 14, 200, 192); g.fillStyle = "#3a3a3a"; g.beginPath(); g.ellipse(114, 92, 46, 56, 0, 0, 7); g.fill(); g.fillStyle = "#d9c2a8"; g.beginPath(); g.ellipse(114, 110, 36, 44, 0, 0, 7); g.fill(); g.fillStyle = "#3a3a3a"; g.fillRect(70, 170, 88, 36);
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1f3f9a"; g.font = `900 52px ${F}`; g.fillText("Hớt Tóc Nam", 430, 56);
        g.fillStyle = "#c8352b"; g.font = `italic 900 120px ${S}`; g.fillText("Ngọc", 740, 112); g.fillStyle = "#1f3f9a"; g.font = `800 28px ${F}`; g.fillText("UỐN - ÉP - NHUỘM - GỘI", 420, 130); g.fillText("LÀM MÓNG - CẠO GIÓ - GIÁC HƠI", 430, 180); });
      b(h.x1 - h.x0, 1.05, .1, 0xf6e86a, h.xc, 2.75, 1.45); face(h.x1 - h.x0 - .05, 1.0, nT, h.xc, 2.75, 1.51);
      const gT = tex(128, 128, (g, w, hh) => { g.fillStyle = "#6f8792"; g.fillRect(0, 0, w, hh); g.fillStyle = "#2a3036"; for (let x = 0; x < w; x += 42) g.fillRect(x, 0, 4, hh); g.fillStyle = "#e9e9e4"; g.fillRect(10, 30, 26, 50); g.fillRect(52, 24, 24, 60); g.fillStyle = "#1f2a44"; g.fillRect(88, 28, 30, 56); });
      face(h.x1 - h.x0 - .6, 2.2, gT, h.xc, 1.1, .03);
      { const u = new THREE.Group(); u.position.set(h.x0 - .4, 0, 2.2); sg.add(u); for (const [dx, dz] of [[-.35, -.3], [.35, -.3], [0, .35]]) { const l = b(.04, 1.0, .04, 0xd9dde0, dx * .6, .5, dz * .6, u, false); l.rotation.z = -dx; }
        const c = new THREE.Mesh(new THREE.ConeGeometry(.28, 2.0, 8), L(0x8fc8dc)); c.position.y = 1.9; u.add(c); }
      for (const [x, s] of [[h.x0 + .3, .7], [h.x1 - .3, .8]]) pot2(x, 1.0, s);
      const st = new THREE.Group(); st.position.set(h.x0 + 1.0, 0, 2.6); st.rotation.y = .2; sg.add(st); b(.5, 1.2, .04, 0xf4f4f0, 0, .8, 0, st);
      person(h.x0 + 1.6, 2.5, 0xc8352b); moto(h.xc + .2, 1.6, 1.3, 0x2a2e30); moto(h.xc + 1.1, 1.6, 1.4, 0x2a2e30); }
    // green corrugated wall + the pink villa behind it, Mỹ Hưng on the corner
    { const x0 = X(195.4), x1 = X(212.6), W = x1 - x0; const gT = tex(64, 64, (g, w, hh) => { for (let x = 0; x < w; x += 8) { g.fillStyle = (x / 8) % 2 ? "#2f7a4e" : "#276a43"; g.fillRect(x, 0, 8, hh); } });
      b(W, 3.3, 8, new THREE.MeshLambertMaterial({ map: gT }), (x0 + x1) / 2, 1.65, -4); b(W + .2, .2, 1.4, 0x9aa1a6, (x0 + x1) / 2, 3.35, .4);
      face(.55, .8, sign(110, 160, "#f4f4f0", [["BIA", "#c8352b", 26, 40], ["TIGER", "#1f3f8a", 24, 80], ["• • •", "#2a2a2a", 20, 120]]), x0 + 10.2, 1.7, .02, 0); moto(x0 + 8.2, 1.2, 1.5, 0x2a2e30);
      b(2.4, 2.5, .06, 0x1f5a3a, x0 + 3.0, 1.25, .03, sg, false); b(.3, 2.8, .3, 0x9a3a2a, x0 + .4, 1.4, .2); moto(x0 + 4.6, 1.3, 1.4, 0x2a2e30); }
    { const x0 = X(196.2), x1 = X(207.4), W = x1 - x0, xc = (x0 + x1) / 2, PK = 0xe9b4a4, PK2 = 0xd9887a, z0 = -2.2;
      const pT = tex(256, 128, (g, w, hh) => { g.fillStyle = "#e9b4a4"; g.fillRect(0, 0, w, hh); g.fillStyle = "#d48a7a"; for (let y = 0; y < hh; y += 32) g.fillRect(0, y, w, 6); });
      b(W, 10.2, 11, new THREE.MeshLambertMaterial({ map: pT }), xc, 5.1, z0 - 5.5);
      for (let s = 1; s < 3; s++) { const y = s * 3.4; b(W - 2.6, .3, 1.4, PK2, xc - 1.3, y + .1, z0 + .5); for (let x = x0 + .3; x < x1 - 2.8; x += .25) b(.06, .85, .06, 0xf2f2ee, x, y + .6, z0 + 1.1, sg, false); b(W - 2.6, .08, .1, 0xf2f2ee, xc - 1.3, y + 1.05, z0 + 1.1, sg, false);
        for (const dx of [-2.2, .6]) b(1.4, 2.0, .06, 0x4a4a52, xc + dx, y + 1.7, z0 + .03, sg, false); }
      // round balcony bays at the corner end, columns, arches
      for (let s = 1; s < 3; s++) { const y = s * 3.4; const c = cyl(1.6, 1.6, .3, PK2, x1 - 1.4, y + .1, z0 + .4, sg, 18); cyl(1.62, 1.62, .9, 0xf2f2ee, x1 - 1.4, y + .7, z0 + .4, sg, 18).material = new THREE.MeshLambertMaterial({ color: 0xf2f2ee, wireframe: true });
        for (const a of [.6, 1.6, 2.6]) cyl(.12, .14, 3.1, 0xe8d8c8, x1 - 1.4 + Math.cos(a) * 1.4, y + 1.7, z0 + .4 + Math.sin(a) * 1.4, sg, 8); cyl(1.75, 1.75, .25, PK2, x1 - 1.4, y + 3.3, z0 + .4, sg, 18); }
      b(W + .3, .3, 11.3, PK2, xc, 10.35, z0 - 5.5);
      { const aw = new THREE.Shape(); aw.moveTo(-.7, 0); aw.lineTo(.7, 0); aw.lineTo(.7, 1.4); aw.absarc(0, 1.4, .7, 0, Math.PI, false); aw.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(aw), L(0x3a3f48)); m.position.set(xc - 2.2, 7.4, z0 + .06); sg.add(m);
        const fr = new THREE.Mesh(new THREE.ShapeGeometry(aw), L(0xf2f2ee)); fr.scale.set(1.18, 1.1, 1); fr.position.set(xc - 2.2, 7.3, z0 + .04); sg.add(fr); }
      { const sh = new THREE.Shape(); sh.moveTo(-2.2, 0); sh.lineTo(2.2, 0); sh.lineTo(1.2, 1.4); sh.lineTo(0, 3.6); sh.lineTo(-1.2, 1.4); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false }), L(PK)); m.position.set(x1 - 1.6, 10.5, z0 - .6); m.castShadow = true; sg.add(m); cyl(.05, .05, 1.2, 0x8a8a8a, x1 - 1.6, 14.6, z0 - .35, sg, 6); }
      for (const gx of [x0 + 1.8, xc - .4]) { const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(1.6, 0); sh.lineTo(0, 2.3); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false }), L(0xb84a44)); m.position.set(gx, 10.5, z0 - 1.6); m.castShadow = true; sg.add(m);
        const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), L(PK)); f.scale.set(.82, .78, 1); f.position.set(gx, 10.6, z0 - .38); sg.add(f); }
      { const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, 2.0); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: false }), L(0xb84a44)); m.position.set(xc, 10.5, z0 - 11); sg.add(m); } }
    /* Tạp hóa Mỹ Hưng (v180, ledat: exact corner): its shop front faces Tô Văn Ơn, built along the street's left edge (street2 centre line in this
       frame: a 219.6 at z 0, heading (0.656, -0.755); half-width 3.5 m); the marble corner pillar, Vinaphone sign and Tiger billboard face NTK */
    { const mg = new THREE.Group(); mg.position.set(X(214.4), 0, -1.3); mg.rotation.y = .855; sg.add(mg);   // local x = into the side street, local +z = toward the street
      const W = 9, D = 7, xc = W / 2;
      b(W, 3.4, D, 0xf2f2ee, xc, 1.7, -D / 2, mg); b(W + .3, .2, D + .3, 0xc9ccce, xc, 3.5, -D / 2, mg);
      b(5.6, 2.7, .05, 0x1c1e20, xc + .4, 1.35, .03, mg, false); for (const y of [.5, 1.1, 1.7, 2.3]) b(1.6, .05, .4, 0xd8a83a, 1.6, y, -.3, mg, false);
      for (let k = 0; k < 8; k++) b(.25, .3, .2, [0xd8322b, 0x2f8a4a, 0xf6d23a, 0x2a5fb0][k % 4], 1.0 + (k % 4) * .4, .75 + Math.floor(k / 4) * .6, -.2, mg, false);
      const mT = tex(64, 128, (g, w, hh) => { g.fillStyle = "#e9e9e4"; g.fillRect(0, 0, w, hh); g.strokeStyle = "rgba(60,60,60,.6)"; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.lineTo(Math.random() * w, hh); g.stroke(); } g.fillStyle = "#1c1c1c"; g.fillRect(0, hh * .55, w, 8); });
      b(.7, 3.3, .7, new THREE.MeshLambertMaterial({ map: mT }), .1, 1.65, .1, mg); b(.85, .15, .85, 0xf2f2ee, .1, 3.35, .1, mg); b(.6, .4, .6, 0x2a2e30, .1, 3.62, .1, mg);
      { const a = b(W - 1.0, .05, 1.8, 0x3f8fd0, xc + .5, 2.75, .9, mg); a.rotation.x = .35; face(W - 1.0, .35, sign(800, 60, "#3f8fd0", [["MỸ HƯNG  •  ĐẠI LÝ  •  BIA - NƯỚC NGỌT", "#fff", 30, 30]]), xc + .5, 2.42, 1.75, 0, false, mg); }
      { const rs = b(2.4, 1.1, .1, 0xc8352b, W - 1.6, 2.1, .12, mg); face(2.35, 1.05, sign(300, 140, "#c8352b", [["MỸ HƯNG", "#fff", 56, 70]]), W - 1.6, 2.1, .18, 0, false, mg); }
      // NTK side (local -x face): Vinaphone sign on a bracket, posters, Tiger billboard on the roof
      { const vs = new THREE.Group(); vs.position.set(-.5, 2.3, -.6); vs.rotation.y = -Math.PI / 2; mg.add(vs); b(1.0, .75, .06, 0x2a7ac4, 0, 0, 0, vs); face(.95, .7, sign(200, 140, "#f4f4f0", [["vinaphone", "#1f6fc0", 36, 40], ["MỸ HƯNG", "#2a2a2a", 26, 90], ["SIM - CARD - NẠP TIỀN", "#2a2a2a", 14, 122]]), 0, 0, .04, 0, false, vs); b(.08, .08, .6, 0x6f777c, 0, 0, .3, vs, false); }
      face(.5, .7, sign(100, 140, "#f4f4f0", [["BIA", "#c8352b", 26, 40], ["SAIGON", "#1f6f3a", 18, 80]]), -.03, 1.6, -2.4, -Math.PI / 2, false, mg);
      const tT = tex(600, 220, (g, w, hh) => { g.fillStyle = "#1f3f8a"; g.fillRect(0, 0, w, hh); g.fillStyle = "#e9b23a"; g.beginPath(); g.arc(90, 110, 70, 0, 7); g.fill(); g.fillStyle = "#1c1c1c"; for (let k = 0; k < 5; k++) g.fillRect(40 + k * 22, 70, 8, 80);
        g.fillStyle = "#f4f4f0"; g.font = `italic 900 110px ${S}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Tiger", 330, 100); g.fillStyle = "#e9b23a"; g.fillRect(200, 160, 260, 10); g.fillStyle = "#f4f4f0"; g.font = `800 26px ${F}`; g.fillText("MỸ HƯNG", 330, 196); });
      b(.14, 1.9, 5.0, 0x1f3f8a, .4, 4.6, -3.2, mg); face(4.9, 1.85, tT, .32, 4.6, -3.2, -Math.PI / 2, false, mg); for (const dz of [-1.8, 1.8]) b(.1, 1.2, .1, 0x6f777c, .55, 3.6, -3.2 + dz, mg, false);
      // red cool boxes, crates, a green basin at the street front
      b(1.3, .8, .7, 0xc8352b, W - 3.0, .4, .7, mg); b(.9, .6, .6, 0xd83a3a, W - 1.8, .3, .8, mg); b(.6, .25, .6, 0x2fa05a, 2.4, .12, .7, mg); b(.8, .5, .6, 0xf2f2ee, W - .7, .25, .6, mg);
      window.SHOPPTS.myhung = (() => { const m = new THREE.Object3D(); m.position.set(-2, 3, 1); mg.add(m); return m; })(); }
    // across the street: black shade net hung over Tô Văn Ơn, solar street light, the old weathered corner house (TAXI GIÁ RẺ), tree, a 3-wheeler
    { const net = new THREE.Group(); net.position.set(X(226.5), 0, -8); net.rotation.y = -.715; sg.add(net); const nm = new THREE.MeshLambertMaterial({ color: 0x1c1e20, transparent: true, opacity: .9 });
      b(5, .04, 3.4, nm, 0, 4.1, 0, net, false); for (const s2 of [-1, 1]) { const p = b(4.8, .04, 3.4, nm, s2 * 4.85, 4.55, 0, net, false); p.rotation.z = s2 * .2; }
      for (const s2 of [-1, 1]) for (const dz of [-1.1, 1.1]) { const l = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(s2 * 7.2, 5.0, dz), new THREE.Vector3(s2 * 8.6, 6.0, dz)]); net.add(new THREE.Line(l, new THREE.LineBasicMaterial({ color: 0x333333 }))); } }
    /* (v181, ledat: "tự sáng tạo") houses along both sides of Tô Văn Ơn behind Mỹ Hưng and the TAXI house, so the side street reads as a street:
       frame = street centre line (local x into the street, local z: + toward the TAXI side), fronts 4.8 m off the centre line */
    { const tg = new THREE.Group(); tg.position.set(X(219.6), 0, 0); tg.rotation.y = .855; sg.add(tg);
      const RR = rng(181), cols = [0xf2e6c8, 0xd9e8e0, 0xf0d0c4, 0xe8e2d2, 0xcfe0ea, 0xf4f0e6, 0xe9d4a8, 0xd8e4c8], shutC = ["#3f8a62", "#5b6f80", "#8a6a4a", "#2f6f8a", "#9aa1a6"];
      const tinC = [0x8a8f93, 0x5f8f6a, 0xa8705a, 0x2f6fb8];
      const row = (x0, x1, side) => { let x = x0, k = 0; while (x < x1 - 3.5) { const w = 4 + RR() * 2.6, ns = 1 + Math.floor(RR() * RR() * 3.2), H = ns * 3.3, D = 10 + RR() * 4, c = cols[Math.floor(RR() * cols.length)];
          const g = new THREE.Group(); g.position.set(x + w / 2, 0, side * 4.8); g.rotation.y = side > 0 ? Math.PI : 0; tg.add(g);   // local -z of g = back of the house, front faces the street
          b(w - .1, H, D, c, 0, H / 2, -D / 2, g); b(w + .05, .22, D + .1, 0xcfc9bc, 0, H + .1, -D / 2, g);
          const kind = RR();
          if (kind < .45) face(w - 1.0, 2.5, shutter(shutC[Math.floor(RR() * shutC.length)]), 0, 1.3, .03, 0, false, g);
          else if (kind < .7) { b(1.2, 2.2, .05, 0x5a3a2a, -w / 4, 1.1, .03, g, false); b(1.4, 1.2, .05, 0x3b4650, w / 4, 1.5, .03, g, false); for (let gx = -w / 2 + .2; gx < w / 2; gx += .2) b(.03, 1.6, .03, 0x2a2e30, gx, .8, .9, g, false); b(w, .05, .05, 0x2a2e30, 0, 1.6, .9, g, false); }
          else { b(w - 1.0, 2.5, .05, 0x1c1e20, 0, 1.25, .03, g, false); for (let j = 0; j < 4; j++) b(.6, .3, .3, [0xd8322b, 0x2f8a4a, 0xf6d23a, 0x2a5fb0][j], -w / 2 + 1 + j * .7, .5 + (j % 2) * .4, .3, g, false);
            const st = ["TẠP HÓA", "NƯỚC MÍA", "CƠM BÌNH DÂN", "SỬA XE", "TIỆM VÀNG", "BÁNH MÌ", "CÀ PHÊ"][Math.floor(RR() * 7)], bg = ["#2a6fb5", "#c8352b", "#f6d23a", "#2f8a4a"][Math.floor(RR() * 4)];
            b(w - .3, .8, .08, 0xdddddd, 0, 2.85, .1, g); face(w - .4, .75, sign(400, 80, bg, [[st, bg === "#f6d23a" ? "#c8352b" : "#fff", 44, 42]]), 0, 2.85, .15, 0, false, g); }
          if (RR() < .55) { const t = b(w + .1, .06, 2.0, tinC[Math.floor(RR() * tinC.length)], 0, 2.95, .9, g); t.rotation.x = .12; }
          for (let s = 1; s < ns; s++) { const y = s * 3.3; b(w, .2, 1.1, 0xe6e2d8, 0, y, .45, g); const rc = [0x2f8a6a, 0xf2f2ee, 0xa8343a, 0x3a3e42][Math.floor(RR() * 4)]; for (let gx = -w / 2 + .2; gx < w / 2; gx += .24) b(.04, .85, .04, rc, gx, y + .5, .95, g, false); b(w, .07, .08, rc, 0, y + .93, .95, g, false);
            b(1.2, 1.8, .05, 0x4a4f56, 0, y + 1.5, .03, g, false); }
          if (ns > 1 && RR() < .4) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, 1.4); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }), L(0xc46b4c)); m.position.set(0, H + .2, -D); m.castShadow = true; g.add(m); }
          if (RR() < .3) { const p = new THREE.Mesh(new THREE.SphereGeometry(.4, 7, 5), L(0x4f8a3e)); p.position.set(w / 2 - .5, .55, .6); g.add(p); cyl(.25, .2, .4, 0xe9e7df, 0, 0, 0, g, 8).position.set(w / 2 - .5, .2, .6); }
          x += w; k++; } };
      row(7.0, 60, -1); row(17.6, 60, 1);
      // motorbikes parked along the house fronts, a few trees, red national flags on short poles
      for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, x = 10 + k * 7.5 + RR() * 2; SCOOTER.park(tg, x, s * 4.0, s > 0 ? Math.PI / 2 : -Math.PI / 2 + .1, SCOOTER.tone(k)); }
      for (const [x, s] of [[24, -1], [41, 1], [52, -1]]) NATURE.tree(tg, x, s * 4.3, .8);
      const flagT = tex(96, 64, (g, w, h) => { g.fillStyle = "#da251d"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffcd00"; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 21, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a)); } g.fill(); });
      for (const [x, s] of [[14, -1], [22, 1], [31, -1], [38, 1], [46, -1]]) { const fp = cyl(.03, .03, 2.4, 0xd9dde0, x, 3.2, s * 4.6, tg, 6); fp.rotation.z = s * .35; face(.9, .6, flagT, x, 4.1, s * 4.2, s > 0 ? Math.PI / 2 : -Math.PI / 2, false, tg); }
      // "Tổ dân phố văn hóa" arch across the street at the far end
      { const ax = 58, aT = sign(900, 110, "#c8352b", [["TỔ DÂN PHỐ VĂN HÓA", "#ffd84a", 64, 58]]);
        for (const s of [-1, 1]) { b(.6, 5.2, .6, 0xf2f2ee, ax, 2.6, s * 4.4, tg); b(.8, .3, .8, 0xd8c8a0, ax, 5.3, s * 4.4, tg); }
        b(.4, 1.2, 9.4, 0xf2f2ee, ax, 5.0, 0, tg); face(8.6, 1.05, aT, ax - .22, 5.0, 0, -Math.PI / 2, false, tg); face(8.6, 1.05, aT, ax + .22, 5.0, 0, Math.PI / 2, false, tg); }
      window.SHOPPTS.tvo = tg; }
    { cyl(.08, .12, 7.5, 0xb9bfc4, X(229.6), 3.75, 1.2, sg, 8); { const p = b(1.4, .06, .9, 0x23324a, X(229.6), 7.7, 1.2); p.rotation.x = .4; } { const a = b(1.6, .08, .1, 0xb9bfc4, X(229.0), 6.6, 1.2, sg, false); } b(.5, .12, .25, 0xdfe3e6, X(228.2), 6.55, 1.2, sg, false); }
    // (v186, ledat's video) big dense tree on the far corner of Tô Văn Ơn, right at NTK
    { const tx = X(226.4), tz = -1.2, bark = 0x4a3c30; cyl(.25, .35, 3.2, bark, tx, 1.6, tz, sg, 8); for (const [dx, dz] of [[-.6, .2], [.5, -.3]]) { const br = cyl(.12, .18, 2.6, bark, tx + dx, 3.0, tz + dz, sg, 6); br.rotation.z = -dx * .5; }
      const lm = L(0x2d5f2a), lm2 = L(0x3f7434);
      for (let k = 0; k < 34; k++) { const a = k * 2.4, y = 3.2 + (k % 6) * .75, r = (1 - Math.abs(y - 5.2) / 3.2) * 2.9 * (.5 + (k % 5) * .12);
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 + (k % 3) * .25, 0), k % 3 ? lm : lm2); m.position.set(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r * .9); m.rotation.set(k, k * .7, 0); m.castShadow = true; sg.add(m); } }
    { const x0 = X(232.6), x1 = X(237.3), W = x1 - x0, xc = (x0 + x1) / 2;
      const oT = tex(256, 128, (g, w, hh) => { g.fillStyle = "#d6c9a8"; g.fillRect(0, 0, w, hh); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(70,70,50,${.05 + Math.random() * .15})`; const x = Math.random() * w; g.fillRect(x, Math.random() * hh * .5, 3 + Math.random() * 10, 10 + Math.random() * 60); } g.fillStyle = "rgba(60,60,40,.3)"; g.fillRect(0, hh - 20, w, 20);
        g.fillStyle = "#3a3a3a"; g.font = `800 14px ${F}`; g.fillText("TAXI GIÁ RẺ", 150, 70); g.font = `600 11px ${F}`; g.fillText("ĐT: 0996 142 099", 146, 86); for (let k = 0; k < 6; k++) g.fillRect(60, 30 + k * 5, 50, 2); });
      const oM = new THREE.MeshLambertMaterial({ map: oT }); b(W, 3.6, 9, oM, xc, 1.8, -4.5); b(W + .2, .3, 9.2, 0xc4b896, xc, 3.75, -4.5);
      b(.05, 2.4, 1.0, 0x6a5a48, x0 - .03, 1.2, -3.5, sg, false);
      tree(x0 + 1.6, -.2, 1.25);
      { const tw = new THREE.Group(); tw.position.set(X(229.6), 0, -3.2); tw.rotation.y = -.73 + Math.PI / 2; sg.add(tw);   // xe ba gác with a blue tarp
        b(2.2, .5, 1.4, 0x5a6a7a, -.6, .85, 0, tw); b(2.3, .7, 1.5, 0x2f5fa8, -.6, 1.4, 0, tw); b(1.0, .5, .3, 0x2a2e30, .9, .95, 0, tw); cyl(.05, .05, .9, 0xb9bfc4, 1.4, 1.2, 0, tw, 6).rotation.z = .4;
        for (const [x, z] of [[-1.3, -.75], [-1.3, .75], [1.6, 0]]) { const w = cyl(.33, .33, .18, 0x1b1c1e, x, .33, z, tw, 12); w.rotation.x = Math.PI / 2; } b(.6, .3, .5, 0x3fa0c8, 1.3, .2, .7, tw); } }
  }
  { const h = house(237.5, 247.5, { col: 0xe9d9c0, depth: 11, storeys: 2, top: 0xd9d4c6, shut: "#8a6a4a", sign: sign(900, 130, "#eef2ee", [["TẠP HÓA  NHÀN KHANG", "#2a6fb5", 64, 66]]), signY: 3.0 });
    const tp = b(h.x1 - h.x0, 2.6, .1, 0xb9c3cc, h.xc, 5.1, .7); tp.rotation.x = -.15; tree(h.x1 - .4, 1.6, .7, 0x5d8f3a); }
  { const h = house(247.7, 253.2, { col: 0x5a78a8, depth: 10, tin: 0xa8705a, top: 0x9aa1a6 }); b(2.6, 2.2, .06, 0xd8a8a0, h.xc - .6, 1.1, .04, sg, false); for (let x = h.x0 + .6; x < h.x1 - .6; x += .25) b(.04, 1.6, .06, 0x6a5040, x, 2.0, .06, sg, false); }
  { const h = house(253.4, 263.6, { col: 0xf0d0c4, depth: 12, storeys: 2, bal: 0xc85a4a, top: 0xf4e4e0, win: 0x6a8a90, shut: "#5fb0a8" });
    const ar = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .1, 16, 1, false, 0, Math.PI), L(0x6a8a90)); ar.rotation.x = Math.PI / 2; ar.position.set(h.xc, 5.6, .06); sg.add(ar);
    b(.15, 2.6, .15, 0xd8322b, h.xc - 1, 1.3, 2.3, sg, false); }
  house(263.8, 269.5, { col: 0xd9eef0, depth: 9, top: 0xb7bcc0, shut: "#3b4650", sign: sign(500, 130, "#2a7ac4", [["MINH", "#fff", 76, 70]]), signY: 3.0 });
  /* (v176, ledat's photos) by the ICD gate wall: Cơm Cổng Cảng garden house, the Coffee House (open bay between black-marble pillars + grey-tiled
     room), then Toni Nguyễn Hair - Piercing with its big black sign, its right side against the ICD wall corner (a ≈ 300) */
  { const mk = (x, z) => { const m = new THREE.Object3D(); m.position.set(x, 5, z); sg.add(m); return m; };
    // --- Cơm Cổng Cảng: low old house with white louvres, small garden with palms, a rusty anchor, stone planters, yellow sign ---
    { const x0 = X(269.8), x1 = X(276.4), xc = (x0 + x1) / 2;
      b(x1 - x0, 3.0, 8, 0xd9dcdc, xc, 1.5, -6); tin(x0 - .2, x1 + .2, -10.4, -1.6, 3.2, 0x9aa1a6, -.08);
      const lv = tex(64, 64, (g, w, h) => { g.fillStyle = "#f2f2ee"; g.fillRect(0, 0, w, h); g.fillStyle = "#c9ccce"; for (let y = 4; y < h; y += 8) g.fillRect(0, y, w, 3); });
      face(2.4, 1.6, lv, xc - .8, 1.9, -1.98); b(2.2, 1.6, .05, 0x6f7a80, xc + 1.8, 1.0, -1.98, sg, false);
      for (let x = x0 + .2; x < x1; x += .16) b(.03, 1.4, .03, 0x3a3e42, x, .7, -.9, sg, false); b(x1 - x0, .05, .05, 0x3a3e42, xc, 1.4, -.9, sg, false);
      tree(x0 + 1.0, -.2, 1.25);
      for (const x of [x0 + 2.4, x0 + 4.6]) { cyl(.07, .1, 1.4, 0x6a5040, x, .7, -.4, sg, 6); for (let k = 0; k < 7; k++) { const lf = b(1.2, .04, .22, 0x3f8a34, x + Math.cos(k * .9) * .55, 1.35, -.4 + Math.sin(k * .9) * .55, sg, false); lf.rotation.y = -k * .9; lf.rotation.z = -.35; } }
      for (const x of [x0 + 1.8, x0 + 3.2, x1 - .8]) { b(.8, .35, .55, 0x8a8a82, x, .18, .3); const s = new THREE.Mesh(new THREE.SphereGeometry(.32, 6, 4), L(0x5a8a3e)); s.position.set(x, .55, .3); sg.add(s); }
      { const an = new THREE.Group(); an.position.set(x0 + 4.0, 0, .2); sg.add(an); const rust = 0x6a3a26; b(.12, 1.2, .12, rust, 0, .75, 0, an); b(.7, .1, .1, rust, 0, 1.25, 0, an); const t = new THREE.Mesh(new THREE.TorusGeometry(.45, .07, 5, 10, Math.PI), L(rust)); t.rotation.z = Math.PI; t.position.y = .45; an.add(t); }
      const cT = sign(200, 300, "#f6e43a", [["Cơm", "#c8352b", 34, 28, 100, S], ["Cổng Cảng", "#c8352b", 32, 66, 100, S], ["Cơm Phần", "#1f9a3a", 28, 110], ["Cơm Hộp", "#1f9a3a", 28, 148], ["Cơm Dĩa", "#1f9a3a", 28, 186], ["Có Nhận Ship", "#2a2a2a", 18, 222], ["ĐT: 0869 212 099", "#1f3f9a", 20, 262]], "#f2f2ee");
      { const g = new THREE.Group(); g.position.set(x0 + .6, 0, 1.2); g.rotation.y = .25; sg.add(g); b(.95, 1.35, .05, 0xf2f2ee, 0, 1.15, 0, g); face(.9, 1.3, cT, 0, 1.15, .03, 0, false, g); b(.05, .5, .05, 0x8a9298, 0, .25, 0, g, false); }
    }
    // --- Coffee House: long mono-pitch tin roof with string lights; open bay between black-marble pillars (lilac back wall, steel tables),
    //     then a grey-marble tiled room with a dark glass double door and a white grille door; bougainvillea along the eave ---
    { const x0 = X(276.6), x1 = X(288.8), W = x1 - x0, xc = (x0 + x1) / 2, xm = x0 + 5.6;
      const mar = tex(64, 128, (g, w, h) => { g.fillStyle = "#16181a"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(230,230,230,.7)"; g.lineWidth = 1.2; for (let k = 0; k < 14; k++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (Math.random() - .5) * 30; y += Math.random() * 25; g.lineTo(x, y); } g.stroke(); } g.fillStyle = "rgba(255,255,255,.5)"; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 1); });
      const marM = new THREE.MeshLambertMaterial({ map: mar }), gr = tex(128, 128, (g, w, h) => { g.fillStyle = "#b9bcbd"; g.fillRect(0, 0, w, h); for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(90,95,100,${.05 + Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 2 + Math.random() * 10); } g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < w; x += 42) g.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 1); });
      b(xm - x0, 3.2, .2, 0xb8a6c8, (x0 + xm) / 2, 1.6, -6);                        // lilac back wall of the open bay
      b(.2, 3.2, 6, 0xd9dcdc, x0 + .1, 1.6, -3);
      b(x1 - xm, 3.2, 8, new THREE.MeshLambertMaterial({ map: gr }), (xm + x1) / 2, 1.6, -4.4);   // grey-tiled room (front at z -0.4)
      for (const x of [x0 + .6, xm - .3]) b(.75, 3.0, .75, marM, x, 1.5, -.1);
      b(xm - x0 - 1.2, .25, .2, 0xf2f2ee, (x0 + xm) / 2, 2.9, -.1); for (let x = x0 + 1.2; x < xm - .8; x += .7) b(.04, .7, .04, 0xf2f2ee, x, 2.5, -.1, sg, false); b(xm - x0 - 1.2, .05, .05, 0xf2f2ee, (x0 + xm) / 2, 2.15, -.1, sg, false);
      cyl(.07, .07, 3.4, 0x4f7fc8, xm + .2, 1.7, .1, sg, 6);
      const tin2 = b(W + .6, .08, 10.6, 0x9aa1a6, xc, 3.55, -4.5); tin2.rotation.x = -.06;
      for (let x = x0; x < x1; x += .5) b(.05, .06, 10.6, 0x7d8489, x, 3.6, -4.5, sg, false).rotation.x = -.06;
      for (let x = x0 + .4; x < x1; x += 1.3) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 5, 4), new THREE.MeshLambertMaterial({ color: 0xfff2a0, emissive: 0x806a20 })); l.position.set(x, 3.0 + (x % 2) * .1, .7); sg.add(l); }
      face(1.4, 2.3, tex(64, 96, (g, w, h) => { g.fillStyle = "#2a3036"; g.fillRect(0, 0, w, h); g.fillStyle = "#3e4a52"; g.fillRect(4, 4, 26, h - 8); g.fillRect(34, 4, 26, h - 8); }), xm + 2.6, 1.2, -.38, 0);
      face(1.3, 2.4, tex(64, 128, (g, w, h) => { g.fillStyle = "#2a2e32"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2f2ee"; for (let y = 6; y < h; y += 14) g.fillRect(4, y, w - 8, 5); g.fillRect(4, 0, 5, h); g.fillRect(w - 9, 0, 5, h); }), x1 - .9, 1.2, -.38, 0);
      for (const [x, z] of [[x0 + 2.4, -3.4], [xm + 2.6, -1.6], [xm + 4.9, -1.2]]) { b(1.6, .05, .8, 0x2a2e32, x, .75, z); for (const dx of [-.7, .7]) b(.04, .75, .7, 0x8a9298, x + dx, .37, z, sg, false); }
      { const g = new THREE.Group(); g.position.set(xm + .7, 3.0, .6); sg.add(g); b(.9, .06, .06, 0x2a2e32, -.2, 0, 0, g, false);
        const ct = tex(128, 128, (g2, w, h) => { g2.fillStyle = "#f4f4f0"; g2.beginPath(); g2.arc(64, 64, 60, 0, 7); g2.fill(); g2.lineWidth = 6; g2.strokeStyle = "#1c1c1c"; g2.stroke(); g2.fillStyle = "#1c1c1c"; g2.textAlign = "center"; g2.font = `900 17px ${F}`; g2.fillText("COFFEE HOUSE", 64, 74); g2.font = `700 9px ${F}`; g2.fillText("WIFI MIỄN PHÍ", 64, 92); g2.fillRect(52, 36, 22, 16); });
        const d = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .1, 20), new THREE.MeshLambertMaterial({ color: 0xf4f4f0 })); d.rotation.x = Math.PI / 2; d.position.set(.3, -.45, 0); g.add(d); face(.82, .82, ct, .3, -.45, .06, 0, true, g); face(.82, .82, ct, .3, -.45, -.06, Math.PI, true, g); }
      face(.5, .55, sign(100, 110, "#f4f4f0", [["CHỦ NHẬT", "#1c1c1c", 15, 22], ["HÀNG TUẦN", "#1c1c1c", 15, 44], ["QUÁN NGHỈ", "#1c1c1c", 19, 80]]), x0 + .6, 1.7, .28, 0);
      { cyl(.55, .4, .55, 0x7a7a6e, xm + .6, .55, 1.2, sg, 10); cyl(.35, .45, .25, 0x6a6a60, xm + .6, .13, 1.2, sg, 10); NATURE.tree(sg, xm + .6, 1.2, .32, { kind: "round", y: .7 }); }
      moto(x1 - .5, -.9, -1.6, 0x2a2e30);
      for (let k = 0; k < 24; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(k % 3 ? .2 + R() * .12 : .09 + R() * .06, 5, 4), L(k % 3 ? 0x4f8a3e : 0xd83a6a)); f.position.set(xm + 1 + R() * (x1 - xm), 3.2 + R() * .5, .4 + R() * .8); sg.add(f); }
      window.SHOPPTS.coffee = mk(xc, 1);
    }
    // --- Toni Nguyễn Hair - Piercing: grey tin-roofed shop, big black sign with a gold frame on posts above the roof, steel rail, climbing vine;
    //     left: white grille fence, tree, red plastic chairs and a blue table; middle: open door, Coca-Cola fridge, shelves; right: glass wall,
    //     grey block wall, two big bonsai pots on stone stands, a blue water jug ---
    { const x0 = X(289), x1 = X(299.2), W = x1 - x0, xc = (x0 + x1) / 2;
      b(W, 3.1, 9, 0xe6ebe8, xc, 1.55, -6.2); { const r = b(W + .4, .08, 10, 0xb9bdc0, xc, 3.25, -5.6); r.rotation.x = -.05; } for (let x = x0; x < x1; x += .45) b(.05, .06, 10, 0x9aa1a6, x, 3.3, -5.6, sg, false).rotation.x = -.05;
      b(4.4, 2.6, .1, 0x1c1e20, xc + .3, 1.3, -1.68, sg, false);                     // dark open front
      b(.85, 1.9, .7, 0xd8232a, xc + .2, .95, -1.9); b(.75, 1.6, .02, 0x9fc8d8, xc + .2, 1.0, -1.54, sg, false);  // coke fridge
      for (const y of [.5, 1.0, 1.5]) b(1.4, .05, .5, 0x3f8a4a, xc + 1.4, y, -2.6, sg, false); b(.75, 2.2, .05, 0xf2f2ee, xc - 1.2, 1.1, -1.6, sg, false);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshPhongMaterial({ color: 0x8fb4c4, shininess: 90 })); gl.position.set(x1 - 2.4, 1.4, -1.6); sg.add(gl);
      { const bk = tex(128, 128, (g, w, h) => { g.fillStyle = "#8f918c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6f716c"; g.lineWidth = 2; for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } } });
        b(1.4, 2.6, 4, new THREE.MeshLambertMaterial({ map: bk }), x1 - .7, 1.3, -1.4); }
      // left: white grille fence, small display case, red plastic chairs + blue table, tree
      for (let x = x0 + .1; x < x0 + 2.8; x += .18) b(.04, 2.4, .04, 0xeef2f0, x, 1.2, -1.3, sg, false); b(2.8, .06, .06, 0xeef2f0, x0 + 1.45, 2.4, -1.3, sg, false);
      b(1.0, .6, .6, 0x5a8aa0, x0 + .9, .3, -.4); for (const [x, z] of [[x0 + .4, .3], [x0 + 1.4, .4], [x0 + 2.0, -.2]]) { b(.42, .42, .42, 0xc8352b, x, .21, z); b(.42, .4, .06, 0xc8352b, x, .62, z - .19, sg, false); }
      tree(x0 + .9, .4, .95);
      // the big black sign on posts above the roof, gold frame, white script
      const tT = tex(1024, 450, (g, w, h) => { g.fillStyle = "#121314"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.05)"; for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 3, h);
        g.strokeStyle = "#c8a84a"; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
        g.strokeStyle = "#e9e9e4"; g.lineWidth = 8; g.beginPath(); g.moveTo(430, 40); g.lineTo(512, 150); g.lineTo(600, 34); g.stroke(); g.fillStyle = "#e9e9e4"; g.beginPath(); g.arc(495, 95, 22, 0, 7); g.fill();
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f4f4f0"; g.font = `italic 400 110px "Brush Script MT", "Segoe Script", cursive`; g.fillText("Toni Nguyễn", 512, 225, 880);
        g.font = `800 40px ${F}`; g.fillText("Hair - Piercing", 560, 305); g.font = `700 28px ${F}`; g.fillText("Uốn - Duỗi - Nhuộm", 290, 355); g.fillText("Xỏ Khuyên Chuyên Nghiệp", 740, 355);
        g.fillText("01 NTK - Cam Linh.KH", 290, 405); g.fillText("Vickie Nguyễn", 740, 405); });
      { const sw = 7.4, sh = 3.25, sx = xc + .6, sy = 3.55 + sh / 2, sz = -.9; b(sw + .1, sh + .1, .12, 0x121314, sx, sy, sz - .07); face(sw, sh, tT, sx, sy, sz, 0);
        for (const x of [sx - sw * .4, sx + sw * .4]) b(.12, sy + sh / 2 - .3, .12, 0x6f777c, x, (sy + sh / 2 - .3) / 2, sz - .25, sg, false);
        for (const y of [2.75, 3.05, 3.35]) b(sw - .4, .04, .04, 0xd9dde0, sx, y, sz + .1, sg, false); for (let x = sx - sw / 2 + .4; x < sx + sw / 2 - .3; x += 1.2) b(.04, .8, .04, 0xd9dde0, x, 3.0, sz + .1, sg, false); }
      for (let k = 0; k < 14; k++) { const v = new THREE.Mesh(new THREE.SphereGeometry(.22 + R() * .2, 5, 4), L(0x3f7a30)); v.position.set(xc + 1.6 + R() * 1.4, .6 + k * .2, -1.0 + R() * .3); sg.add(v); }
      // right: two big bonsai pots on stone stands, a blue water jug; rough dirt apron in front
      for (const x of [x1 - 2.6, x1 - .6]) { cyl(.38, .45, .35, 0x5a5a52, x, .18, -.4, sg, 8); cyl(.6, .42, .6, 0x4a4a44, x, .65, -.4, sg, 10); NATURE.tree(sg, x, -.4, .3, { kind: "round", y: .9 }); }
      cyl(.22, .22, .55, 0x3f8fd0, x1 - 1.6, .28, .6, sg, 10);
      const ap = new THREE.Mesh(new THREE.PlaneGeometry(W + 1, 3.2), new THREE.MeshLambertMaterial({ color: 0xa89a84, polygonOffset: true, polygonOffsetFactor: -3 })); ap.rotation.x = -Math.PI / 2; ap.position.set(xc, .035, .2); sg.add(ap);
      window.SHOPPTS.toni = mk(xc, 1);
    }
  }
}
