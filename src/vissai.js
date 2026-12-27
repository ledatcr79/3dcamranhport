/* ================= (v65, ảnh hiện trường) TỔNG KHO XI MĂNG THE VISSAI – behind the Trạm cân 1 control house =================
   South span of the second warehouse (WORLD.port.halls[vissai]): its east gable faces the port road. Mint-green ribbed cladding, cream base band
   with stains, big red sign "TỔNG KHO XI MĂNG THE VISSAI / NHÀ PHÂN PHỐI GIA HƯNG NINH BÌNH / ĐC: 29 NGUYỄN TRỌNG KỶ…" with the white
   The Vissai logo panel, a corrugated awning over a wide dark doorway, two rusty grey sliding door leaves pushed open, jumbo cement bags inside,
   green louvre windows, an orange hose, torn bags and pallets on a steel table, a green Howo truck with a cement screw-conveyor, a parked Howo flatbed loaded with cement bags (v222).
   Frame: x along the gable (north = +x), y up, z out of the wall (east). */
function buildVissai() {
  buildK34Life();   // (v157)
  const W = WORLD.port; if (!W) return; const wh = W.halls.find(h => h.vissai); if (!wh) return;
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', cache = {};
  const L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const sw = (wh.z1 - wh.z0) / wh.spans, zc = wh.z0 + sw / 2, H = wh.h, RG = wh.ridge, hw = sw / 2;
  const root = new THREE.Group(); root.position.copy(V3(wh.x1 + .04, 0, zc)); root.rotation.y = Math.PI / 2; scene.add(root);
  const b = (w, h, d, c, x, y, z, p = root, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const face = (w, h, t, x, y, z, p = root) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.position.set(x, y, z); p.add(m); return m; };

  // --- ribbed mint-green cladding over the whole gable (rectangle + triangle), uv in metres
  const clad = tex(128, 128, (g, w, h) => { g.fillStyle = "#a6c7ad"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x, 0, 5, h); g.fillStyle = "rgba(40,70,50,.16)"; g.fillRect(x + 7, 0, 3, h); } });
  clad.wrapS = clad.wrapT = THREE.RepeatWrapping; clad.repeat.set(1 / 2, 1 / 2);
  { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, H); s.lineTo(0, H + RG); s.lineTo(-hw, H); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ map: clad })); m.position.z = .02; m.receiveShadow = true; root.add(m); }
  for (const [x0, x1] of [[-hw - .15, -6.9], [6.9, hw + .15]]) b(x1 - x0, .25, .3, 0xc9d6cf, (x0 + x1) / 2, H, .15, root, false);   // eave flashing, stopped either side of the sign
  for (const sgn of [-1, 1]) { const r = b(Math.hypot(hw, RG) + .4, .22, .3, 0xc9d6cf, sgn * hw / 2, H + RG / 2, .15, root, false); r.rotation.z = -sgn * Math.atan2(RG, hw); }
  for (const x of [-hw + 2, -6.5, 6.5, hw - 4]) b(.06, 1.2, .06, 0x3a3c3e, x, H + RG * (1 - Math.abs(x) / hw) + .5, .1, root, false);   // rods on the roof edge
  // cream base band with damp stains
  const band = tex(512, 64, (g, w, h) => { g.fillStyle = "#ddd6a2"; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${90 + k % 3 * 20},${110 + k % 4 * 10},80,.12)`; g.fillRect(Math.random() * w, h * .2 + Math.random() * h * .6, 6 + Math.random() * 30, h); } g.fillStyle = "rgba(60,80,60,.3)"; g.fillRect(0, h - 10, w, 10); });
  face(sw, 2.4, band, 0, 1.2, .05);
  // green louvre windows
  const louv = tex(128, 48, (g, w, h) => { g.fillStyle = "#2f6d45"; g.fillRect(0, 0, w, h); g.fillStyle = "#4f8f63"; for (let x = 2; x < w; x += 6) g.fillRect(x, 2, 3, h - 4); });
  for (const [x, w] of [[9.4, 3.9], [-13.6, 2.6]]) { b(w + .2, 1.5, .12, 0x2a5a3a, x, 5.3, .08); face(w, 1.3, louv, x, 5.3, .15); }
  b(2.4, 1.3, .1, 0x2f6d45, hw - 1.6, 5.3, .08);
  // doorway: dark interior with ceiling lights, concrete apron
  b(9.6, 6.7, .1, 0x18191b, 0, 3.35, .07, root, false);
  for (const [x, y] of [[-2.5, 6.0], [1.2, 6.1], [-3.8, 4.9], [-.8, 5.3], [2.6, 5.0]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(.12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); l.position.set(x, y, .13); root.add(l); }
  b(1.0, 4.2, .1, 0x2c2f31, 3.6, 2.1, .14, root, false); b(.08, 5, .08, 0x3a3c3e, -1.2, 2.5, .14, root, false);   // racking / posts inside
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.5), new THREE.MeshLambertMaterial({ color: 0xbdbab2, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set(0, .03, 1.75); g.receiveShadow = true; root.add(g); }
  // white jumbo bags: (v223, ledat) moved out of the doorway to the wall left of the door leaves, so trucks can drive in and out
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.62, 10, 8), L(0xeceae3)); s.scale.set(1, .85, .9); s.position.set(-11.2 - k * 1.05 - r * .5, .55 + r * 1.0, 1.0); s.castShadow = true; root.add(s); }
  // rusty sliding door leaves pushed open either side
  const rust = (txt) => tex(256, 320, (g, w, h) => { g.fillStyle = "#a9b3b8"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(70,80,86,.35)"; g.lineWidth = 2; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${150 + (k % 4) * 15},${70 + (k % 3) * 15},30,${.25 + (k % 5) * .08})`; const x = Math.random() * w, y = Math.random() * h; g.fillRect(x, y, 3 + Math.random() * 10, 6 + Math.random() * 40); }
    g.fillStyle = "rgba(160,75,35,.5)"; g.fillRect(0, 0, w, 14);
    if (txt) { g.fillStyle = "rgba(90,90,95,.55)"; g.font = `800 20px ${F}`; g.textAlign = "center"; g.fillText("AN TOÀN ĐỂ SẢN XUẤT", w / 2, h * .62); g.fillText("SẢN XUẤT PHẢI AN TOÀN", w / 2, h * .72); g.font = `800 60px ${F}`; g.fillText("16", w / 2, h * .45); } });
  for (const [x, t] of [[-7.4, true], [7.4, false]]) { const lf = b(5.2, 6.9, .22, 0x9aa3a8, x, 3.45, .3); face(5.15, 6.85, rust(t), x, 3.45, .42); b(5.3, .14, .3, 0x6f6a62, x, 6.95, .3, root, false); }
  { const s = new THREE.Mesh(new THREE.CircleGeometry(.32, 16), L(0xf2f2ee)); s.position.set(-5.4, 4.1, .44); root.add(s); b(.6, .4, .03, 0xf2f2ee, -5.4, 3.3, .44, root, false); b(.35, .3, .03, 0xc8322b, -5.4, 2.9, .44, root, false); }
  b(.5, .65, .12, 0xc8322b, 5.4, 2.9, .45); b(.9, .6, .03, 0xf4f4f0, 5.2, 4.2, .44, root, false);
  // corrugated awning over the doorway
  { const aw = b(13.6, .16, 1.5, 0xb9bcb7, 0, 7.15, .75); aw.rotation.x = .12; b(13.6, .28, .1, 0x8d918c, 0, 7.05, 1.48, root, false); }
  // big red sign with the white logo panel
  const signT = tex(1320, 330, (g, w, h) => {
    g.fillStyle = "#e1352c"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fdfdfb"; g.beginPath(); g.moveTo(0, 0); g.lineTo(330, 0); g.quadraticCurveTo(410, h / 2, 330, h); g.lineTo(0, h); g.fill();
    g.fillStyle = "#d1a645"; g.beginPath(); g.moveTo(130, 40); g.lineTo(150, 18); g.lineTo(165, 36); g.lineTo(180, 16); g.lineTo(195, 36); g.lineTo(210, 18); g.lineTo(228, 40); g.closePath(); g.fill();   // crown
    g.fillStyle = "#a82a2a"; g.beginPath(); g.arc(179, 80, 30, 0, 7); g.fill(); g.fillStyle = "#d1a645"; g.font = `900 34px Georgia, serif`; g.textAlign = "center"; g.fillText("V", 179, 92);
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(179 + sx * 62, 85, 16, 40, sx * .5, 0, 7); g.fill(); g.beginPath(); g.ellipse(179 + sx * 78, 48, 9, 16, sx * .9, 0, 7); g.fill(); }   // two rearing goats
    g.fillStyle = "#b0302a"; g.font = `700 26px Georgia, serif`; g.fillText("THE VISSAI", 179, 158);
    g.fillStyle = "#333"; g.font = `600 15px ${F}`; g.fillText("THE VISSAI MỘT NHÃN HIỆU THUỘC", 170, 190); g.fillText("TẬP ĐOÀN THE VISSAI", 170, 212);
    g.font = `700 16px ${F}`; g.fillText("CÔNG SUẤT 20 TRIỆU TẤN/NĂM", 170, 250); g.font = `600 14px ${F}`; g.fillText("www.vissaigroup.vn", 170, 290);
    g.textAlign = "center"; const cx = 860;
    g.fillStyle = "#ffffff"; g.font = `800 44px ${F}`; g.fillText("TỔNG KHO", cx, 62);
    g.fillStyle = "#f6d324"; g.font = `900 84px ${F}`; g.fillText("XI MĂNG THE VISSAI", cx, 158, 860);
    g.fillStyle = "#ffffff"; g.font = `800 36px ${F}`; g.fillText("NHÀ PHÂN PHỐI GIA HƯNG NINH BÌNH", cx, 222, 860);
    g.font = `700 26px ${F}`; g.fillText("ĐC: 29 NGUYỄN TRỌNG KỶ, P. CAM LINH, KHÁNH HÒA", cx, 282, 860); });
  b(13.4, 3.35, .14, 0x8d1f1a, 0, 9.0, .42); face(13.3, 3.3, signT, 0, 9.0, .5);   // sign stands proud of the wall
  for (const x of [-5.6, 5.6]) b(.1, .5, .4, 0x555555, x, 7.6, .2, root, false);
  // cables along the wall and the orange hose
  const lineM = new THREE.LineBasicMaterial({ color: 0x1a1a1a });
  for (const [y, sag] of [[7.35, .25], [7.0, .35]]) { const pts = []; for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push(new THREE.Vector3(-hw + 1 + t * (sw - 2), y - sag * Math.sin(t * Math.PI), .25)); } root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineM)); }
  { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(13.3, 7.4, .3), new THREE.Vector3(13.5, 6, .4), new THREE.Vector3(13.2, 4.6, .45), new THREE.Vector3(13.8, 4.2, .45), new THREE.Vector3(14.1, 4.7, .4)]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, .07, 6), L(0xe8642a))); }
  // torn white bags, pallets and a steel table with bags on the right
  for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.45 + (k % 3) * .12, 0), L(k % 3 ? 0xeeeeea : 0xdedcd4)); s.scale.y = .45; s.position.set(9 + (k % 5) * .7, .2, 2.0 + Math.floor(k / 5) * .8); s.rotation.y = k; root.add(s); }
  for (let k = 0; k < 3; k++) b(1.2, .14, 1.0, 0x7a5a3a, 10.4 + k * .1, .1 + k * .15, 1.0, root);
  { b(4.2, .1, 1.4, 0x3a3c3e, 14.4, 1.25, 1.2); for (const [dx, dz] of [[-2, -.6], [2, -.6], [-2, .6], [2, .6]]) b(.08, 1.25, .08, 0x3a3c3e, 14.4 + dx, .62, 1.2 + dz, root, false);
    for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.55, 0), L(k % 2 ? 0x4a4c4e : 0xe2e0d8)); s.scale.y = .5; s.position.set(13 + k * .9, 1.55, 1.2); root.add(s); } }
  // green Howo tractor with the cement screw-conveyor rig (left of the door) and a yellow tractor (right)
  { const r = VEH.howoFlat(); r.g.children.filter(o => o.material === undefined ? false : o.material.color && o.material.color.getHex() === 0xd9cfae).forEach(o => o.visible = false);
    const g = r.g; g.position.set(-14, 0, 10.5); g.rotation.y = Math.PI; root.add(g);   // front (local -z of the truck) faces out from the wall
    const rig = new THREE.Group(); rig.position.set(0, 1.6, 3.5); g.add(rig);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 7.5, 12), L(0xcfd0cc)); tube.rotation.x = Math.PI / 2 - .35; tube.position.set(0, 1.8, -2.6); tube.castShadow = true; rig.add(tube);
    b(1.0, .9, 1.4, 0xbdbfbb, 0, 3.0, -6.2, rig); b(.6, .6, .7, 0x8a8c88, .6, 2.6, -5.6, rig); b(.18, 2.5, .18, 0xcfd0cc, 0, .9, -3.6, rig);
    b(2.4, 1.2, 2.4, 0x2f6d45, 0, .6, 2.4, rig); b(2.6, .2, 2.6, 0x9aa0a4, 0, 1.3, 2.4, rig);                     // green hopper box on the bed
    const tarp = new THREE.Mesh(new THREE.DodecahedronGeometry(.9, 0), L(0xe0704a)); tarp.scale.set(1.2, .6, .9); tarp.position.set(-1.6, 1.8, -.4); rig.add(tarp); }
  // (v222, ledat) the crude yellow tractor replaced by a parked Howo flatbed loaded with cement bags (same model as the moving fleet), parked parallel to the green rig
  { const r = VEH.howoFlat(), g = r.g; g.name = "vissaiCementTruck"; g.position.set(16.6, 0, 10.5); g.rotation.y = Math.PI; root.add(g);
    if (r.load) r.load.visible = true; if (r.tail && r.tail.emissive) r.tail.emissive.setHex(0); }
}

/* ================= (v157, ledat) in front of KHO K3, K4 (first warehouse by the port gate): a red Dongfeng and a white Foton dump truck and a
   wheel loader parked along the front, clear of the three doorways; now and then a green Howo truck loaded with cement bags drives out of
   KHO K5, K6 (Tổng kho xi măng), up the port road and in through the middle door of K3, K4, waits inside, comes back down and goes in again.
   It is only seen outside the halls (inside, the walls hide it), gives way through sweepYield like every other vehicle. ================= */
function k34Parked() { return [["dongfeng", -24, -44, Math.PI / 2], ["foton", -24, -68, Math.PI / 2], ["loader", -27, -92, Math.PI / 2 + .25], ["mixer", -24.5, -20.5, Math.PI / 2], ["forklift", -29.2, -80.1, -Math.PI / 2], ["forklift", -28.6, -157, -Math.PI / 2 + .3]]; }   // (v164) forklifts at the K3/K4 door and in front of K5/K6   // (v159) Dacinco mixer at the north end
function buildK34Life() {
  const W = WORLD.port; if (!W || !W.halls[0]) return;
  const A = W.halls[0], V = W.halls.find(h => h.vissai); if (!V) return;
  const dA = (A.z0 + A.z1) / 2, dV = V.z0 + (V.z1 - V.z0) / V.spans / 2, xA = A.x1, xV = V.x1;
  // parked machines (also obstacles in the shared vehicle list)
  for (const [k, x, z, h] of k34Parked()) {
    const r = k === "dongfeng" ? VEH.dongfeng() : k === "foton" ? VEH.fotonDump() : k === "mixer" ? VEH.mixer() : k === "forklift" ? VEH.forklift() : VEH.loaderRig();
    if (r.spin) anim.push((t, dt) => r.spin(Math.min(dt || .016, .1) * .35));   // drum keeps turning slowly while it waits
    r.g.position.copy(V3(x, 0, z)); r.g.rotation.y = -h; scene.add(r.g);
    if (k === "loader") {   // (v262, ledat) ledat's yellow JCB (jcb.js), bucket down; its middle is 1.7 m ahead of the rig's origin
      r.g.position.copy(V3(x - 1.7 * Math.sin(h), 0, z - 1.7 * Math.cos(h))); r.boom.rotation.x = -.55; r.bucket.rotation.x = .55; r.g.userData.dyn = r.g.userData.onMap = true; JCB.loader(r); }
    vehicles.push({ x, z, heading: h, hl: r.hl || 4.8, hw: k === "forklift" ? 1.25 : 1.3, v: 0, truck: true, parked: true });
  }
  // cement shuttle
  const R = SITE.portRoad, cx = z => { for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return R[0][0]; };
  const NB = z => [cx(z) + laneAt(cx(z), z), z], SB = z => [cx(z) - laneAt(cx(z), z), z];   // (v162) lanes of the widened port road
  /* (v160) two trucks now: through each door they keep right, out on one side and in on the other, so they can pass in the doorway */
  const o = 2.2, vO = dV - o, vI = dV + o, aI = dA + o, aO = dA - o;
  const legA = smoothPath([[xV - 14, vO], [xV - 2, vO], [xV + 14, vO], [cx(dV + 6) - 1, dV + 8], NB(dV + 20), NB(dV + 60), NB(dA - 22), [cx(dA - 8) - 2, dA - 6 + o], [xA + 12, aI], [xA - 2, aI], [xA - 14, aI]], 6);
  const legB = smoothPath([[xA - 14, aO], [xA - 2, aO], [xA + 14, aO], SB(dA - 12), SB(dA - 40), SB(dV + 40), SB(dV + 12), [xV + 12, vI], [xV - 2, vI], [xV - 14, vI]], 6);
  for (const [cabC, bedC, first] of [[0x1f4a3c, 0x8f9396, 30], [0xf0f0ec, 0x2f6fc4, 120]]) {   // (v160) two DFAC flatbeds: dark-green cab / grey bed, white cab / blue bed (ảnh)
  const r = VEH.dfacFlat(cabC, bedC), g = r.g; g.userData.dyn = true; scene.add(g);
  const veh = { x: 0, z: 0, heading: 0, hl: r.hl, hw: 1.3, v: 0, hidden: true, truck: true, cement: true }; vehicles.push(veh);
  const WB = 3.4, S = { st: "waitV", t0: first + Math.random() * 20, s: 0, v: 0, P: legA };
  /* (v159) gap acceptance where legA crosses the other lane (out of the Vissai door, and the left turn into K3/K4): wait short of it until the lane is clear */
  const gates = []; { let ph = 0; for (let s = 0; s < legA.total; s += .5) { const q = legA.at(s), c = cx(q[1]);
      if (ph === 0 && q[0] > c - 6) { gates.push({ s: s - r.hl - 3, zc: q[1], nb: true }); ph = 1; }   // (v160) wait 3 m short of the lane edge
      else if (ph === 1 && q[0] > c + 2) ph = 2;
      else if (ph === 2 && q[0] < c + 1.2) { gates.push({ s: s - r.hl - .8, zc: q[1], nb: false }); break; } } }
  const busy = G => vehicles.some(o => { if (o === veh || o.hidden || o.parked) return false; const c = cx(o.z), ch = Math.cos(o.heading);
    if (o.x < c + 1 && o.x > c - 7 && o.z > G.zc - 8 && o.z < G.zc + 70 && (ch < -.3 || Math.abs(o.z - G.zc) < 10)) return true;     // southbound lane, coming down or already in the crossing
    if (G.nb && o.x > c - 1 && o.x < c + 7 && o.z > G.zc - 50 && o.z < G.zc + 8 && (ch > .3 || Math.abs(o.z - G.zc) < 10)) return true;   // northbound lane we merge into
    return false; });
  const place = s => { const q = S.P.pose(s, WB); g.position.copy(V3(q.x, 0, q.z)); g.rotation.y = Math.atan2(-q.fx, q.fz); veh.x = q.x; veh.z = q.z; veh.heading = Math.atan2(q.fx, q.fz);
    const out = q.x > (S.P === legA ? (s < S.P.total / 2 ? xV : xA) : (s < S.P.total / 2 ? xA : xV)) - r.hl + .3; g.visible = out; veh.hidden = !out; };
  place(0); g.visible = false; veh.hidden = true;
  anim.push((t, dt) => {
    dt = Math.min(dt || .016, .1);
    if (S.st === "waitV" || S.st === "waitA") { veh.v = 0; if (t > S.t0) { S.st = "drive"; S.s = 0; S.v = 0; } return; }
    const P = S.P, q = P.at(S.s), left = P.total - S.s, nearRoad = q[0] > Math.min(xA, xV) + 6;
    let want = Math.min(nearRoad ? 7 : 2.6, P.bendSpeed(S.s, 22, 7), .6 + left * .4, 1.2 + S.s * .5);
    if (P === legA) for (const G of gates) if (S.s < G.s + .3 && G.s - S.s < 25 && busy(G)) want = Math.min(want, Math.max(0, (G.s - S.s) * .8));
    veh.v = S.v; want = sweepYield(veh, want);
    S.v += clamp(want - S.v, -4 * dt, 1.3 * dt); S.s += Math.max(0, S.v) * dt; place(S.s);
    if (r.load) r.load.visible = P === legB;   // loaded with bags when it comes out of K3, K4
    if (r.tail) r.tail.emissive && r.tail.emissive.setHex(want < S.v - .3 || S.v < .3 ? 0x991111 : 0x000000);
    if (S.s >= P.total - .05) { S.v = 0; g.visible = false; veh.hidden = true;
      if (P === legA) { S.st = "waitA"; S.P = legB; S.t0 = t + 25 + Math.random() * 20; } else { S.st = "waitV"; S.P = legA; S.t0 = t + 45 + Math.random() * 40; }
      S.s = 0; }
  });
  }
}
