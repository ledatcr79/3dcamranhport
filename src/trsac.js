/* (v240, ledat: 2 ảnh thật + ảnh vệ tinh) TRẠM SẠC HÓA AN — trạm sạc xe đầu kéo điện ở đầu đường vô bãi dăm Khánh Hưng,
   góc tây bắc bãi (giữa đường ra cầu cảng và tường bãi dăm, dưới bờ ao):
   - mái tôn 2 vòm cong kiểu cánh chim, viền xanh lá, mặt dưới tôn sóng màu ghi sáng;
   - 2 cụm cột thép đôi kiểu thang ở giữa đảo, mỗi cột có 2 thanh vòm cong đỡ 2 cánh mái;
   - đảo bê tông, viền sơn sọc vàng - xanh dương, 2 dải bó vỉa bê tông hai bên làn đỗ;
   - 2 trụ sạc DC (1 ghi đậm, 1 trắng có lá sách) + dây sạc tới xe, tủ điện xanh, bồn composite xanh nằm, tường gạch block;
   - xe đầu kéo điện SANY cabin xanh nhạt kéo rơ-moóc ben đang cắm sạc, xe Hino trắng đỗ chờ. Mặt bằng sỏi đá. */
const TRSAC = { x: 38, z: -517.8, h: 0 };   /* (v242, ledat) island north-south, trucks and canopy face the wharf (south) */   // (v241, ảnh ledat) island centre; island runs east-west beside the access road, trucks on its north side nose west
function buildTramSac() {
  const root = new THREE.Group(); root.position.copy(V3(TRSAC.x, 0, TRSAC.z)); root.rotation.y = -TRSAC.h; scene.add(root);
  // local frame: x east, y up, z = -north (three.js); "along" the island = local z
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "number" ? L(m) : m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const T = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  // ---- ground: gravel pad + dirt
  const grav = T(256, 256, (c, w, h) => { c.fillStyle = "#b9b0a0"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 150 + Math.random() * 80 | 0; c.fillStyle = `rgba(${v},${v - 8},${v - 20},.7)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5); } });
  grav.wrapS = grav.wrapT = THREE.RepeatWrapping; grav.repeat.set(5, 6);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(13, 18), new THREE.MeshLambertMaterial({ map: grav })); pad.rotation.x = -Math.PI / 2; pad.position.set(-2.5, .03, 0); pad.receiveShadow = true; root.add(pad);
  // ---- island: concrete slab, yellow/blue striped faces
  const IL = 9.6, IW = 2.3, IH = .28;
  const stripe = T(512, 32, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32 | 0) % 2 ? "#1f4fb8" : "#f2d21b"; c.fillRect(x, 0, 32, h); } c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(0, h - 4, w, 4); });
  const stL = stripe.clone(); stL.needsUpdate = true; stL.wrapS = THREE.RepeatWrapping; stL.repeat.set(IL / 4, 1);
  const stW = stripe.clone(); stW.needsUpdate = true; stW.wrapS = THREE.RepeatWrapping; stW.repeat.set(IW / 4, 1);
  const conc = L(0xc9c6bf), sideL = new THREE.MeshLambertMaterial({ map: stL }), sideW = new THREE.MeshLambertMaterial({ map: stW });
  const isl = new THREE.Mesh(new THREE.BoxGeometry(IW, IH, IL), [sideL, sideL, conc, conc, sideW, sideW]); isl.position.y = IH / 2; isl.castShadow = isl.receiveShadow = true; root.add(isl);
  // kerb strips (bó vỉa) both sides of the bays + a short wheel stop
  B(root, .32, .22, 8.8, 0xbdb9b0, 4.0, .11, .3);   // kerb strip on the road side
  // ---- canopy: two vaults side by side (gull wing), valley over the columns
  const CL = 10.6, HV = 4.55, HC = 5.25, HE = 4.25, XC = 2.15, XE = 4.6, TH = .1;
  const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24, x = u * XE;   // one wing: valley (x 0) up to the crest (XC) and down to the eave (XE)
    const y = x <= XC ? HV + (HC - HV) * Math.sin(x / XC * Math.PI / 2) : HC - (HC - HE) * (1 - Math.cos((x - XC) / (XE - XC) * Math.PI / 2)); prof.push([x, y]); }
  const corr = T(256, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 32, 0); gr.addColorStop(0, "#d7dbde"); gr.addColorStop(.5, "#aeb4b9"); gr.addColorStop(1, "#d7dbde"); c.fillStyle = gr; for (let x = 0; x < w; x += 32) { c.save(); c.translate(x, 0); c.fillRect(0, 0, 32, h); c.restore(); } });
  corr.wrapS = corr.wrapT = THREE.RepeatWrapping;
  const roofUnder = new THREE.MeshLambertMaterial({ map: corr, side: THREE.DoubleSide }), roofTop = L(0x7d8a83), green = new THREE.MeshPhongMaterial({ color: 0x1f7a45, shininess: 40 });
  for (const s of [-1, 1]) {
    // ribbon surface along local z for this wing, built from the profile
    const pos = [], uv = [], idx = [], n = prof.length;
    for (let i = 0; i < n; i++) for (const [k, z] of [[0, -CL / 2], [1, CL / 2]]) { pos.push(s * prof[i][0], prof[i][1], z); uv.push(k * CL / 1.2, i / (n - 1) * 6); }
    for (let i = 0; i < n - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; if (s > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const under = new THREE.Mesh(geo, roofUnder); under.castShadow = true; root.add(under);
    const top = new THREE.Mesh(geo, roofTop); top.position.y = TH; root.add(top);
    // green trims: along the eave and over both gable ends of the wing
    const eave = B(root, .14, .2, CL + .1, green, s * XE, HE + .02, 0);
    for (const z of [-CL / 2, CL / 2]) { const pts = prof.map(([x, y]) => new THREE.Vector3(s * x, y + TH / 2, z));
      const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .08, 6, false), green); root.add(tb); }
  }
  B(root, .3, .22, CL + .1, green, 0, HV + .02, 0);   // valley gutter
  // (v241, ledat) name board on the road-side eave: TRẠM SẠC HÓA AN
  const nb = T(512, 72, (c, w, h) => { c.fillStyle = "#1f7a45"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f2d21b"; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = "#ffffff"; c.font = `800 44px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TRẠM SẠC HÓA AN", w / 2, h / 2 + 2, w - 24); });
  for (const z of [0]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .64), new THREE.MeshLambertMaterial({ map: nb })); p.position.set(0, HV - .55, CL / 2 + .12); root.add(p);   // under the valley at the south gable, facing the road and the wharf
    B(root, 4.7, .7, .06, 0x1a5f37, 0, HV - .55, CL / 2 + .07); }
  // ---- columns: two ladder posts per end, arch braces up to each wing
  const steel = new THREE.MeshPhongMaterial({ color: 0xb4b9bd, shininess: 50 });
  for (const zc of [-3.1, 3.1]) {
    for (const s of [-1, 1]) B(root, .18, HV - IH, .18, steel, s * .32, IH + (HV - IH) / 2, zc);   // twin posts
    for (let y = .9; y < HV - .3; y += .62) B(root, .64, .07, .1, steel, 0, IH + y, zc);              // rungs
    B(root, .8, .3, .8, 0xbcb8af, 0, IH + .15, zc);                                                     // base plinth
    for (const s of [-1, 1]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * .38, 2.7, zc), new THREE.Vector3(s * 1.05, 4.5, zc), new THREE.Vector3(s * 2.65, prof[14][1] - .05, zc));
      root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, .07, 8, false), steel));
      const c2 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * .38, 3.4, zc), new THREE.Vector3(s * .6, 4.4, zc), new THREE.Vector3(s * 1.2, prof[6][1] - .05, zc));
      root.add(new THREE.Mesh(new THREE.TubeGeometry(c2, 14, .06, 8, false), steel)); }
    B(root, 2 * XE - .3, .14, .12, steel, 0, HV - .05, zc).scale.x = .98;   // cross beam under the roof (hidden mostly by the vaults)
  }
  // ---- chargers on the island
  const screen = T(128, 256, (c, w, h) => { c.fillStyle = "#e9ecee"; c.fillRect(0, 0, w, h); c.fillStyle = "#15191d"; c.fillRect(22, 30, 84, 58); c.fillStyle = "#2f7fd0"; c.fillRect(28, 36, 72, 14);
    c.fillStyle = "#3cc36a"; c.beginPath(); c.arc(64, 112, 7, 0, 7); c.fill(); c.fillStyle = "#c9cdd0"; c.fillRect(30, 130, 68, 4); c.fillStyle = "#24282c"; c.fillRect(40, 150, 48, 70); c.fillStyle = "#1f7a45"; c.font = `700 12px ${F}`; c.textAlign = "center"; c.fillText("DC 240kW", 64, 246); });
  const louv = T(128, 256, (c, w, h) => { c.fillStyle = "#eef0f1"; c.fillRect(0, 0, w, h); c.fillStyle = "#c7cbce"; for (let y = 24; y < h - 24; y += 9) c.fillRect(16, y, 96, 4); c.fillStyle = "#2a2e32"; c.fillRect(44, 8, 40, 10); });
  const charger = (x, z, dark) => { const g = new THREE.Group(); g.position.set(x, IH, z); root.add(g);
    const body = L(dark ? 0x5b6066 : 0xe9ebec);
    B(g, .62, 1.85, .46, body, 0, .925, 0); B(g, .66, .06, .5, dark ? 0x3e4246 : 0xcfd3d6, 0, 1.88, 0);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.56, 1.75), new THREE.MeshLambertMaterial({ map: dark ? screen : louv })); f.position.set(s * .315, .93, 0); f.rotation.y = s * Math.PI / 2; g.add(f); }
    for (const s of [-1, 1]) { B(g, .1, .22, .14, 0x1d2023, s * .36, 1.0, 0); }   // holsters
    return g; };
  charger(0, -1.2, true); charger(0, 1.6, false);
  // charging cables to the truck on the west bay: drooping black hoses
  const hose = (x0, y0, z0, x1, y1, z1) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y0, z0), new THREE.Vector3((x0 + x1) / 2, .25, (z0 + z1) / 2 - .4), new THREE.Vector3(x1, y1, z1)]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, .035, 6, false), L(0x18191b))); };
  hose(-.42, IH + 1.0, -1.2, -2.58, 1.25, 3.3); hose(-.42, IH + 1.0, 1.6, -2.58, 1.15, 3.8);
  // ---- utilities at the back (north): electrical cabinet, green kiosk, blue composite tank, block wall
  const zN = -IL / 2 - 3.2;
  B(root, 1.0, 2.0, .6, 0xe3e5e6, 1.9, 1.0, zN + .8);
  const kiosk = B(root, .9, 2.0, .8, 0x2f8a57, 4.2, 1.0, zN - .2);
  const tankM = new THREE.MeshPhongMaterial({ color: 0x5fb6dd, shininess: 30 });   // composite tank lying on its side: cylinder + domed ends
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 2.4, 18), tankM); tank.rotation.z = Math.PI / 2; tank.position.set(-1.6, .78, zN); tank.castShadow = true; root.add(tank);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(.75, 16, 8), tankM); cap.scale.x = .55; cap.position.set(-1.6 + s * 1.2, .78, zN); root.add(cap); }
  for (const s of [-1, 1]) B(root, .12, .3, 1.1, 0x4f9fc8, -1.6 + s * .9, .15, zN);
  const blk = T(256, 128, (c, w, h) => { c.fillStyle = "#9c9d9a"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(60,60,58,.35)"; c.lineWidth = 2; for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 16 % 2) * 20; x < w; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } });
  blk.wrapS = THREE.RepeatWrapping; blk.repeat.set(6, 1);
  const wallM = new THREE.MeshLambertMaterial({ map: blk });
     // (v241) the block wall behind is now the long pond wall (buildKhanhHung)
  // ---- trucks: SANY electric tractor (light blue cab) + dump semitrailer, plugged in on the west bay; white Hino waiting beside
  try { if (typeof VEH !== "undefined") {
    const blue = new THREE.MeshPhongMaterial({ color: 0x4cb4e0, shininess: 45, specular: 0x333333 });
    const sany = (x, z, hd) => { const r = VEH.sinoDump(); r.g.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color && o.material.color.getHex() === 0xd8341f) o.material = blue; });
      const lab = T(256, 64, (c, w, h) => { c.fillStyle = "#1c1f22"; c.fillRect(0, 0, w, h); c.fillStyle = "#e9ecee"; c.font = `800 40px ${F}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SANY", w / 2, h / 2 + 2); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.92, .5), new THREE.MeshLambertMaterial({ map: lab })); p.position.set(0, 2.15, -8.7); p.rotation.y = Math.PI; r.g.add(p);
      const pl = T(128, 64, (c, w, h) => { c.fillStyle = "#f4f4f0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#111"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = "#111"; c.font = `700 22px ${F}`; c.textAlign = "center"; c.fillText("51N", w / 2, 26); c.fillText("280.65", w / 2, 52); });
      const pp = new THREE.Mesh(new THREE.PlaneGeometry(.42, .21), new THREE.MeshLambertMaterial({ map: pl })); pp.position.set(0, 1.05, -8.66); pp.rotation.y = Math.PI; r.g.add(pp);
      r.g.position.set(x, 0, z); r.g.rotation.y = hd; root.add(r.g); return r; };
    sany(-3.8, -2.0, Math.PI);                              // reversed in, nose to the access road (south), cab beside the chargers
    const h = VEH.fotonDump(); h.g.position.set(-7.0, 0, 1.2); h.g.rotation.y = Math.PI + .02; root.add(h.g);
  } } catch (e) { console.warn("tram sac trucks", e); }
  root.traverse(o => { if (o.isMesh) { o.matrixAutoUpdate = false; o.updateMatrix(); } });
}

/* (v241, ledat ảnh + vệ tinh) CÔNG TY CP TIẾP VẬN KHÁNH HƯNG: dải đất giữa các ô đìa (bờ nam z -506) và tường bắc bãi dăm (z -530).
   - đường đất vô từ đường ra cầu cảng (z ≈ -527) qua Trạm sạc Hóa An tới cổng ở x 65;
   - cổng: chòi bảo vệ ghi xám viền xanh bên phải, barrier sọc đỏ trắng dựng đứng, trụ biển xanh tên công ty, tường đá hộc bên phải, cây phi lao;
     bên trái cổng: trụ trắng + bảng xanh, lán nghỉ mái tôn, cây bàng lớn;
   - văn phòng 2 tầng màu kem, mái tôn xanh xám, hành lang + lan can trắng tầng trên, hoa giấy; nhà xưởng khung thép mái tôn, vách xanh lá; container trắng;
   - tường rào gạch block dọc bờ đìa từ đường cảng tới góc đông bãi dăm (ngăn các ô đìa với khu trạm sạc và văn phòng). */
function buildKhanhHung() {
  const g = new THREE.Group(); g.userData.static = true; scene.add(g);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const T = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  // box in site coords: x0..x1 east, z0..z1 north (logical), y0..y1
  const BX = (x0, x1, y0, y1, z0, z1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), typeof m === "number" ? L(m) : m); o.position.copy(V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const plane = (w, h, tex, x, y, z, ry, opt = {}) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial(Object.assign({ map: tex }, opt))); p.position.copy(V3(x, y, z)); p.rotation.y = ry; g.add(p); return p; };
  // ---- ground: dirt access road + compound yard
  const dirt = T(256, 256, (c, w, h) => { c.fillStyle = "#c2b39a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { const v = 160 + Math.random() * 70 | 0; c.fillStyle = `rgba(${v},${v - 12},${v - 30},.55)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); }
    c.strokeStyle = "rgba(120,104,80,.12)"; c.lineWidth = 2; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, 40 + k * 36); c.bezierCurveTo(80, 30 + k * 38, 170, 52 + k * 34, 256, 40 + k * 36); c.stroke(); } });
  dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping;
  const ground = (x0, x1, z0, z1, rep) => { const t = dirt.clone(); t.needsUpdate = true; t.repeat.set(...rep); const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({ map: t }));
    p.rotation.x = -Math.PI / 2; p.position.copy(V3((x0 + x1) / 2, .025, (z0 + z1) / 2)); p.receiveShadow = true; g.add(p); };
  ground(6, 65, -531, -523.5, [8, 1]); ground(65, 232, -529.6, -508.2, [16, 3]);
  // ---- long block wall along the pond bank (between the ponds and the charging station / Khánh Hưng office)
  const blk = T(256, 128, (c, w, h) => { c.fillStyle = "#a3a49f"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(60,60,58,.33)"; c.lineWidth = 2; for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 16 % 2) * 20; x < w; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } c.fillStyle = "rgba(90,80,60,.18)"; c.fillRect(0, h - 14, w, 14); });
  blk.wrapS = THREE.RepeatWrapping;
  const wall = (x0, z0, x1, z1, h = 2.3) => { const l = Math.hypot(x1 - x0, z1 - z0), t = blk.clone(); t.needsUpdate = true; t.repeat.set(l / 6, 1);
    const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, .2), new THREE.MeshLambertMaterial({ map: t })); o.position.copy(V3((x0 + x1) / 2, h / 2, (z0 + z1) / 2)); o.rotation.y = -Math.atan2(-(z1 - z0), x1 - x0) * -1; o.rotation.y = Math.atan2(z1 - z0, x1 - x0); o.castShadow = o.receiveShadow = true; g.add(o);
    for (let k = 0; k <= l; k += 3.2) { const q = k / l; BX(x0 + (x1 - x0) * q - .15, x0 + (x1 - x0) * q + .15, 0, h + .12, z0 + (z1 - z0) * q - .15, z0 + (z1 - z0) * q + .15, 0x9a9b97); } };
  wall(15, -508, 234, -508); wall(234, -508, 234, -530);
  // ---- gate at x 65: left (north) white pillar wall + blue board, right (south) guard booth, barrier, sign pole, rubble wall
  BX(64.8, 65.2, 0, 1.6, -521, -508.2, 0xe6e3da); BX(64.6, 65.4, 0, 2.6, -521.6, -520.8, 0xf2f0ea);
  plane(.7, .9, T(64, 96, (c, w, h) => { c.fillStyle = "#1f56a8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.fillRect(8, 14, 48, 6); c.fillRect(8, 30, 40, 5); c.fillRect(8, 44, 44, 5); }), 64.58, 1.7, -521.2, -Math.PI / 2);
  const rub = T(256, 128, (c, w, h) => { c.fillStyle = "#8e8a82"; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const v = 100 + Math.random() * 70 | 0; c.fillStyle = `rgb(${v},${v - 4},${v - 10})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 12, 6 + Math.random() * 8, Math.random(), 0, 7); c.fill(); c.strokeStyle = "rgba(60,58,54,.6)"; c.stroke(); } });
  rub.wrapS = THREE.RepeatWrapping; rub.repeat.set(3, 1);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(15, 2.0, .45), new THREE.MeshLambertMaterial({ map: rub })); rw.position.copy(V3(57.5, 1.0, -531.2)); rw.castShadow = true; g.add(rw);
  // guard booth: grey prefab with a blue window band, flat overhanging roof
  BX(65.4, 68.0, 0, .25, -530.2, -527.6, 0xbdb9b0); BX(65.6, 67.8, .25, 2.6, -530, -527.8, 0xc6cacd);
  BX(65.55, 67.85, 1.25, 2.05, -530.05, -527.75, new THREE.MeshPhongMaterial({ color: 0x2c5fa0, shininess: 70 })); BX(65.3, 68.1, 2.6, 2.78, -530.3, -527.5, 0x9aa0a4);
  // barrier: yellow cabinet + red/white boom standing up (as in the photo)
  BX(64.7, 65.2, 0, 1.0, -527.2, -526.8, 0xf2c21b);
  const boomT = T(256, 16, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32 | 0) % 2 ? "#ffffff" : "#d8322b"; c.fillRect(x, 0, 32, h); } });
  const boom = new THREE.Mesh(new THREE.BoxGeometry(.09, 4.6, .09), new THREE.MeshLambertMaterial({ map: boomT })); boom.position.copy(V3(64.95, 3.3, -527)); g.add(boom);
  // sign pole: blue board CÔNG TY CP TIẾP VẬN KHÁNH HƯNG facing the road
  BX(64.1, 64.25, 0, 4.2, -531.0, -530.85, 0x8a8f94);
  const sg = T(256, 128, (c, w, h) => { c.fillStyle = "#1f56a8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#fff"; c.textAlign = "center";
    c.font = `700 19px ${F}`; c.fillText("CÔNG TY CỔ PHẦN TIẾP VẬN", w / 2, 40, w - 20); c.font = `900 34px ${F}`; c.fillText("KHÁNH HƯNG", w / 2, 82, w - 20); c.beginPath(); c.moveTo(70, 104); c.lineTo(186, 104); c.lineTo(176, 96); c.moveTo(186, 104); c.lineTo(176, 112); c.stroke(); });
  for (const s of [-1, 1]) plane(1.5, .75, sg, 64.17 + s * .03, 3.75, -530.92, s < 0 ? -Math.PI / 2 : Math.PI / 2);
  // casuarina by the booth, big shade tree (bàng) and a rest shed left of the gate
  const tree = (x, z, kind) => { const t = new THREE.Group(); t.position.copy(V3(x, 0, z)); g.add(t);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .26, kind === "pl" ? 6 : 3.2, 7), L(0x6a5440)); tr.position.y = kind === "pl" ? 3 : 1.6; tr.castShadow = true; t.add(tr);
    if (kind === "pl") for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.9 - k * .3, 2.2, 8), L(0x2f5a3a)); c.position.y = 3.2 + k * 1.3; c.castShadow = true; t.add(c); }
    else for (let k = 0; k < 4; k++) { const tier = new THREE.Mesh(new THREE.CylinderGeometry(4.6 - k * .7, 4.2 - k * .7, .9, 12), L(k % 2 ? 0x2f6a34 : 0x3a7a3c)); tier.position.y = 3.4 + k * .85; tier.castShadow = true; t.add(tier); } };
  tree(61.5, -533.2, "pl"); tree(56, -513.5, "bang");
  BX(50, 60, 3.0, 3.15, -518.5, -509.5, 0x5c6266); for (const [x, z] of [[50.2, -518.3], [59.8, -518.3], [50.2, -509.7], [59.8, -509.7]]) BX(x - .08, x + .08, 0, 3.0, z - .08, z + .08, 0x6a6f73);
  for (const [x, z] of [[52, -514], [54, -515.5], [57.5, -514.2]]) BX(x - .6, x + .6, .42, .48, z - .25, z + .25, 0x7a5a3a);   // benches
  // ---- office: 2 storeys, cream walls, light grey-blue roof, upper veranda with white railing facing the road (south) and the gate (west)
  const OX0 = 70, OX1 = 86, OZ0 = -518, OZ1 = -509.6, H1 = 3.3;
  const wallT = T(256, 128, (c, w, h) => { c.fillStyle = "#e9e4d6"; c.fillRect(0, 0, w, h); for (let x = 12; x < w; x += 64) { c.fillStyle = "#3d5466"; c.fillRect(x, 30, 34, 52); c.fillStyle = "#cfd8de"; c.fillRect(x + 16, 30, 2, 52); } c.fillStyle = "#8b8f8f"; c.fillRect(0, h - 6, w, 6); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(4, 1);
  const wm = new THREE.MeshLambertMaterial({ map: wallT });
  for (let f = 0; f < 2; f++) { BX(OX0 + 1.4, OX1, f * H1, (f + 1) * H1, OZ0 + 1.6, OZ1, wm); BX(OX0, OX1 + .2, (f + 1) * H1 - .15, (f + 1) * H1 + .1, OZ0, OZ1 + .2, 0xd9d4c7); }
  for (let k = 0; k <= 8; k++) { const x = OX0 + k * 2; BX(x - .12, x + .12, 0, 2 * H1, OZ0 - .12, OZ0 + .12, 0xf1efe8); }
  for (let k = 1; k <= 3; k++) { const z = OZ0 + k * 2.1; BX(OX0 - .12, OX0 + .12, 0, 2 * H1, z - .12, z + .12, 0xf1efe8); }
  const rail = T(256, 32, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#f4f4f2"; c.fillRect(0, 0, w, 4); c.fillRect(0, h - 3, w, 3); for (let x = 2; x < w; x += 10) c.fillRect(x, 0, 3, h); });
  rail.wrapS = THREE.RepeatWrapping;
  const railM = (len) => { const t = rail.clone(); t.needsUpdate = true; t.repeat.set(len / 2.5, 1); return { map: t, transparent: true, side: THREE.DoubleSide, alphaTest: .4 }; };
  plane(OX1 - OX0, 1.0, null, (OX0 + OX1) / 2, H1 + .6, OZ0, 0, railM(OX1 - OX0));
  plane(OZ1 - OZ0, 1.0, null, OX0, H1 + .6, (OZ0 + OZ1) / 2, Math.PI / 2, railM(OZ1 - OZ0));
  { const a = .28, half = (OZ1 - OZ0 + 1.8) / 2, rw = half / Math.cos(a), c = V3((OX0 + OX1) / 2, 0, (OZ0 + OZ1) / 2), rm = new THREE.MeshLambertMaterial({ color: 0x9fb2bd });   // low gable roof, ridge east-west
    for (const s2 of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(OX1 - OX0 + 1.8, .12, rw), rm); r.position.set(c.x, 2 * H1 + .25 + half * Math.tan(a) / 2, c.z + s2 * half / 2); r.rotation.x = s2 * a; r.castShadow = true; g.add(r); }
    const gab = new THREE.Shape([new THREE.Vector2(-half + .9, 0), new THREE.Vector2(half - .9, 0), new THREE.Vector2(0, (half - .9) * Math.tan(a))]);
    for (const x of [OX0 + 1.4, OX1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(gab), new THREE.MeshLambertMaterial({ color: 0xe9e4d6, side: THREE.DoubleSide })); m.position.set(x, 2 * H1 + .2, c.z + (OZ0 + 1.6 - OZ0) / -2 * 0); m.rotation.y = Math.PI / 2; m.position.z = -((OZ0 + 1.6 + OZ1) / 2); g.add(m); } }
  // door + steps, bougainvillea
  BX(OX0 + 6, OX0 + 8, 0, 2.3, OZ0 + 1.55, OZ0 + 1.62, 0x5a4636); BX(OX0 + 5.5, OX0 + 8.5, 0, .15, OZ0 - .6, OZ0 + 1.6, 0xbdb9b0);
  for (const [x, z] of [[OX0 + .6, OZ0 - .5], [OX0 + 11.5, OZ0 - .5], [OX1 + .6, OZ0 + 1]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 10, 7), L(0xc23b8a)); b.scale.set(1.2, 1.3, .8); b.position.copy(V3(x, 1.0, z)); g.add(b); const lf = b.clone(); lf.material = L(0x3e7a3a); lf.scale.set(.8, .7, .7); lf.position.y = .7; g.add(lf); }
  // ---- steel shed: open frame, grey tin roof, green panel walls on the north and east; white container in front
  const SX0 = 90, SX1 = 112, SZ0 = -521, SZ1 = -509.2, SH = 6.2;
  for (let x = SX0; x <= SX1 + .01; x += 5.5) for (const z of [SZ0, SZ1]) BX(x - .14, x + .14, 0, SH, z - .14, z + .14, 0x7d8489);
  const tin = T(128, 128, (c, w, h) => { c.fillStyle = "#c8ccce"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = "rgba(120,126,130,.45)"; c.fillRect(x, 0, 5, h); } c.fillStyle = "rgba(150,90,60,.15)"; c.fillRect(0, 0, w, h); });
  tin.wrapS = tin.wrapT = THREE.RepeatWrapping; tin.repeat.set(6, 1);
  for (const s of [0, 1]) { const r = BX(SX0 - .6, SX1 + .6, SH - .1, SH + .05, s ? (SZ0 + SZ1) / 2 : SZ0 - .8, s ? SZ1 + .8 : (SZ0 + SZ1) / 2, new THREE.MeshLambertMaterial({ map: tin })); r.rotation.x = (s ? 1 : -1) * .12; r.position.y += .6; }
  BX(SX0, SX1, 0, 4.2, SZ1 - .1, SZ1 + .1, 0x2f8a4f); BX(SX1 - .1, SX1 + .1, 0, 4.2, SZ0, SZ1, 0x2f8a4f);
  BX(86.8, 92.8, 0, 2.6, -523.6, -521.2, 0xe9ebe8); for (let x = 87.2; x < 92.6; x += .45) BX(x, x + .06, .1, 2.5, -523.65, -523.6, 0xd2d5d2);
  // forklift-ish small loader parked in the shed (as in the photo)
  BX(100, 102.4, .3, 1.6, -516, -514.4, 0xd88a1f); BX(100.2, 101.6, 1.6, 2.6, -515.8, -514.6, 0x3a3d40);
}
