/* ================= (v131) XE TẢI THÙNG CHỞ DĂM: bãi dăm Đại Thắng ⇄ cầu cảng (ảnh ledat) =================
   Light trucks (white flat-faced cab, dark green chassis, flat deck) carry a removable white steel box ("thùng" with a big
   painted number, rust streaks) heaped with wood chips in two mounds.
   - At the yard: a wheel loader feeds a green hopper conveyor that tops up the box of the truck standing under its head.
   - The truck leaves by the lane between the mill and the trees, turns east on the depot road, south down the port road,
     out along the Bến 5 vạn deck to hold 3 of ORIENTAL BREEZE.
   - There the ship's crane lowers its hook, four slings take the box, it is lifted over the open hold, tipped, brought back
     empty and set down on the deck again; the truck turns round on the deck and drives back to the yard.
   Drive on the right, slow for bends, stop behind anything in the lane (the trucks are in the shared vehicles list). */
function buildChipShuttle() {
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const B = (g, w, h, d, m, x, y, z, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "number" ? L(m) : m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  const C = (g, r, len, m, x, y, z, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), typeof m === "number" ? L(m) : m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const plane = (g, w, h, t, x, y, z, ry) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t })); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const R = (() => { let s = 4242; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  /* ---------- box (thùng dăm) textures: white panels in a steel frame, rust bleeding from the joints, painted number ---------- */
  const rust = (c, w, h) => { for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h * .9, r = 4 + R() * 16; const gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, "rgba(150,82,34,.55)"); gr.addColorStop(1, "rgba(150,82,34,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
      c.fillStyle = "rgba(140,78,34,.28)"; c.fillRect(x - 1.5, y, 2 + R() * 2, 10 + R() * 50); } };
  const boxTex = (num, cols, long) => tex(long ? 512 : 256, 256, (c, w, h) => {
    c.fillStyle = "#e8eae6"; c.fillRect(0, 0, w, h);
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(90,80,60,.18)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    rust(c, w, h);
    c.strokeStyle = "#a9aeab"; c.lineWidth = 9; c.strokeRect(4, 4, w - 8, h - 8);
    for (let k = 1; k < cols; k++) { c.beginPath(); c.moveTo(k * w / cols, 0); c.lineTo(k * w / cols, h); c.stroke(); }
    c.beginPath(); c.moveTo(0, h * .5); c.lineTo(w, h * .5); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; for (let k = 0; k < cols; k++) for (const y0 of [0, h * .5]) c.strokeRect(k * w / cols + 9, y0 + 9, w / cols - 18, h * .5 - 18);
    c.fillStyle = "#151515"; c.textAlign = "center"; c.textBaseline = "middle";
    if (long) { c.font = `900 66px ${F}`; c.fillText(num, w / cols * .5, h * .25); c.fillText(num, w / cols * 2.5, h * .27); c.font = `800 40px ${F}`; c.fillText(num, w / 2, h * .74); }
    else { c.font = `900 64px ${F}`; c.fillText(num, w / 2, h * .25); }
    c.fillStyle = "rgba(120,70,30,.5)"; c.fillRect(0, h - 10, w, 10); });

  /* ---------- the box: open top, frame, two textured long sides and ends; chips heaped in two mounds ---------- */
  const W = 2.3, H = 2.45, LB = 5.4;
  const mkBox = (num, seed) => {
    const g = new THREE.Group(), side = boxTex(num, 3, true), end = boxTex(num, 1, false), inner = L(0xc9ccc8), frame = L(0xb9bdba);
    for (const s of [-1, 1]) { B(g, .06, H, LB, inner, s * (W / 2 - .03), H / 2, 0); plane(g, LB, H, side, s * (W / 2 + .005), H / 2, 0, s * Math.PI / 2); }
    for (const s of [-1, 1]) { B(g, W, H, .06, inner, 0, H / 2, s * (LB / 2 - .03)); plane(g, W, H, end, 0, H / 2, s * (LB / 2 + .005), s > 0 ? 0 : Math.PI); }
    B(g, W, .08, LB, 0x8d8f8b, 0, .04, 0);                                                                     // floor
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, .12, H + .04, .12, frame, sx * (W / 2 + .02), H / 2, sz * (LB / 2 + .02));   // corner posts
    for (const s of [-1, 1]) { B(g, .1, .1, LB + .1, frame, s * (W / 2 + .02), H, 0); B(g, W + .1, .1, .1, frame, 0, H, s * (LB / 2 + .02)); B(g, .14, .16, LB + .1, 0x8a6a4a, s * (W / 2 - .05), .1, 0); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, .1, .14, .1, 0x5a5d60, sx * (W / 2 - .1), H + .1, sz * (LB / 2 - .1));   // lifting lugs
    const load = STONE.load(W - .14, LB - .14, H - .12, 1.15, "chip", seed, 0xc9a26a); load.position.y = .06; g.add(load);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, load };
  };

  /* ---------- light truck: flat-faced white cab, dark green chassis, flat deck, mesh head rack, single rear axle on duals ---------- */
  const doorT = tex(128, 128, (c, w, h) => { c.fillStyle = "#f2f3f0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b8bbb8"; c.lineWidth = 2; c.strokeRect(6, 4, w - 12, h - 10);
    c.fillStyle = "#e8a020"; c.beginPath(); c.moveTo(20, 86); c.quadraticCurveTo(64, 56, 112, 66); c.lineTo(112, 74); c.quadraticCurveTo(64, 66, 20, 92); c.fill();
    c.fillStyle = "#c8302a"; c.beginPath(); c.moveTo(20, 96); c.quadraticCurveTo(64, 72, 112, 80); c.lineTo(112, 84); c.quadraticCurveTo(64, 80, 20, 100); c.fill();
    c.fillStyle = "#4a5a8a"; c.font = `700 9px ${F}`; c.fillText("CTY TNHH ĐẠI THẮNG", 22, 116); });
  const wheel = (g, x, z, dual) => { for (const o of dual ? [-.15, .15] : [0]) { const w = C(g, .48, .26, 0x1b1c1e, x + o * Math.sign(x), .48, z, 16); w.rotation.z = Math.PI / 2; }
    const hub = C(g, .26, .05, 0xb9bcbe, x + Math.sign(x) * (dual ? .3 : .14), .48, z, 12); hub.rotation.z = Math.PI / 2; };
  const mkTruck = (num, seed) => {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.z = .45;   // axle midpoint at the origin; front = -z
    const zc = -3.4, white = L(0xf0f1ee);
    B(body, 2.12, 1.75, 1.7, white, 0, 1.95, zc); B(body, 2.0, .18, 1.55, white, 0, 2.9, zc + .02);               // cab, roof
    B(body, 1.95, .78, .05, 0x1d2730, 0, 2.3, zc - .86, false);                                                     // windscreen
    for (const s of [-1, 1]) { B(body, .05, .7, .9, 0x1d2730, s * 1.065, 2.3, zc - .25, false); plane(body, 1.1, 1.1, doorT, s * 1.07, 1.55, zc - .15, s * Math.PI / 2); }
    B(body, 1.9, .5, .06, 0x2b2e30, 0, 1.4, zc - .87); B(body, .5, .14, .04, 0xc8cbcd, 0, 1.45, zc - .9, false);   // grille + badge
    B(body, 2.2, .3, .3, 0x5d6266, 0, .95, zc - .8);                                                                  // bumper
    for (const s of [-1, 1]) { B(body, .36, .2, .05, 0xf8f6e6, s * .72, 1.2, zc - .88, false); B(body, .05, .9, .05, 0x2b2b2b, s * 1.25, 2.4, zc - .7); B(body, .12, .4, .2, 0x2b2b2b, s * 1.32, 2.55, zc - .62); }   // lights, mirrors
    for (const s of [-1, 1]) B(body, .35, .08, .4, 0x3a3c3e, s * .95, .75, zc + .1);                                // steps
    // chassis + deck
    for (const s of [-1, 1]) B(body, .14, .25, 7.4, 0x2e4a3a, s * .45, .9, .1);
    B(body, 2.32, .12, 5.9, 0x2f3d35, 0, 1.12, .95); for (const s of [-1, 1]) B(body, .08, .22, 5.9, 0x2e4a3a, s * 1.16, 1.08, .95);
    // head rack behind the cab (frame + bars), fuel tank, battery, mudguards, lights, plate
    { const zr = -2.15; for (const s of [-1, 1]) B(body, .1, 2.2, .1, 0x2e4a3a, s * 1.1, 2.2, zr); B(body, 2.3, .1, .1, 0x2e4a3a, 0, 3.28, zr);
      for (let k = -4; k <= 4; k++) B(body, .04, 2.1, .04, 0x3e5a48, k * .24, 2.2, zr, false); B(body, 2.2, .7, .04, 0xe9eae6, 0, 1.6, zr - .03); }
    C(body, .28, 1.0, 0xb9bcbe, -1.0, .78, -1.2, 12).rotation.x = Math.PI / 2; B(body, .45, .4, .5, 0x26282a, 1.0, .78, -1.3);
    for (const s of [-1, 1]) { B(body, .55, .08, 1.3, 0x1e1f21, s * .95, 1.15, 2.2); B(body, .5, .45, .04, 0x1b1b1b, s * .95, .78, 2.9); }
    const tail = new THREE.MeshLambertMaterial({ color: 0xa01f1f }); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(.32, .16, .05), tail); t.position.set(s * .9, 1.05, 3.92); body.add(t); }
    B(body, .52, .18, .03, 0xf2f2ee, 0, .95, 3.92, false);
    wheel(body, -.88, -2.95, false); wheel(body, .88, -2.95, false); wheel(body, -.78, 2.35, true); wheel(body, .78, 2.35, true);
    // box sits on the deck
    const box = mkBox(num, seed); box.g.position.set(0, 1.18, .95); body.add(box.g);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, body, box, tail };
  };

  /* ---------- routes ---------- */
  const lerpZ = (a, b, z) => [a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z];
  const PR = SITE.portRoad, JZ = SITE.depotRoad[0][1];
  let i1 = 1; while (PR[i1 + 1][1] > JZ) i1++;
  const UNX = 104, HX3 = 109, HZ = -965.5;   // truck stops west of the harbour crane; the box is slewed over hold 3                                                         // hold 3 of ORIENTAL BREEZE
  const C0 = [lerpZ(PR[i1], PR[i1 + 1], JZ)].concat(PR.slice(i1 + 1, -1), [[-80.3, -921], [128, -921]]);   // port road centre from the depot junction out along the deck
  const laneOut = laneLine(C0), laneBack = laneLine(C0.slice().reverse());   // (v162) lanes of the widened port road
  const XW = -139.6, XE = -135.4, ZL = -348, ZE = -273.2, ZW = -268.8;                 // yard lane (in: west side, out: east side), depot road lanes
  const pOut = smoothPath([[XW, ZL], [XW, -353], [-144, -361], [-137.5, -367.5], [-130.5, -361], [XE, -352], [XE, -300], [XE, ZE + 1], [XE + 6, ZE], [-14, ZE]].concat(laneOut.slice(0, -1), [[UNX, laneOut[laneOut.length - 1][1]]]), 7);
  const zo = laneOut[laneOut.length - 1][1], zb = laneBack[0][1];   // turn round on the deck: a wide loop to the left
  const pBack = smoothPath([[UNX, zo], [124, zo], [131, zo + 6], [125, zo + 12.5], [116, zb]].concat(laneBack.slice(1), [[-12, ZW], [XW + 6, ZW], [XW, ZW - 1], [XW, -300], [XW, ZL]]), 7);

  /* ---------- loading station at the heap: hopper, green inclined belt, wheel loader ---------- */
  const GR = 0x2f7a4a, st = new THREE.Group(); st.position.copy(V3(0, 0, 0)); scene.add(st);
  const sb = (x, y, z, w, h, d, c) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(c)); o.position.copy(V3(x, y, z)); o.castShadow = true; o.receiveShadow = true; st.add(o); return o; };
  const HX = -151.5, HZ0 = ZL, headX = XW - .2, headY = 5.4;
  for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) sb(HX + dx, 1.3, HZ0 + dz, .18, 2.6, .18, GR);
  { const hp = new THREE.Mesh(new THREE.CylinderGeometry(2.3, .7, 1.8, 4, 1, true), new THREE.MeshLambertMaterial({ color: GR, side: THREE.DoubleSide })); hp.rotation.y = Math.PI / 4; hp.position.copy(V3(HX, 3.2, HZ0)); hp.castShadow = true; st.add(hp);
    const fill = new THREE.Mesh(new THREE.ConeGeometry(1.5, .7, 4), STONE.flatMat("chip")); fill.rotation.y = Math.PI / 4; fill.position.copy(V3(HX, 3.9, HZ0)); st.add(fill); }
  { const a = V3(HX + 1.2, 2.2, HZ0), b2 = V3(headX, headY, HZ0), len = a.distanceTo(b2), mid = a.clone().add(b2).multiplyScalar(.5), dir = b2.clone().sub(a).normalize();
    const cv = new THREE.Group(); cv.position.copy(mid); cv.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); st.add(cv);
    for (const s of [-1, 1]) B(cv, len, .35, .12, GR, 0, 0, s * .6);
    B(cv, len, .06, 1.1, 0x34383a, 0, .12, 0); const belt = B(cv, len - .4, .06, .9, STONE.flatMat("chip"), 0, .17, 0, false);
    for (let k = 0; k < 5; k++) B(cv, .1, .1, 1.3, GR, -len / 2 + .5 + k * (len - 1) / 4, -.18, 0);
    sb(headX + .4, headY + .5, HZ0, 1.8, 1.3, 1.6, GR);                                       // head hood (as in the photo)
    sb(headX - 3.5, headY / 2 - .3, HZ0, .2, headY - .6, .2, GR); sb(headX - 3.5, headY / 2 - .3, HZ0 - .9, .2, headY - .6, .2, GR);   /* legs */ }
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.45, .9, 1, 10, 1, true), new THREE.MeshLambertMaterial({ map: STONE.tex("chip"), color: 0xd9b57a, transparent: true, opacity: .85, side: THREE.DoubleSide }));
  stream.userData.dyn = true; stream.visible = false; scene.add(stream);
  // wheel loader: digs at the heap, turns, tips into the hopper
  const LD = VEH.loaderRig(); LD.g.userData.dyn = true; scene.add(LD.g); LD.load.material = STONE.flatMat("chip");
  const KF = [[-160, -344.8, Math.PI, 0, 0, 3], [-160, -341.5, Math.PI, .2, .65, 2], [-155.5, -339.6, Math.PI - .35, .5, .65, 2.5], [HX, HZ0 + 4.4, Math.PI, 1, .65, 1.5], [HX, HZ0 + 4.4, Math.PI, 1, -.75, 1.5], [-155.5, -339.6, Math.PI + .35, .4, 0, 2.5]];
  const kcyc = KF.reduce((a, q) => a + q[5], 0), ang = (a, b, e) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * e, ease = e => e * e * (3 - 2 * e);
  const placeLD = (x, z, h, bm, tl) => { LD.g.position.copy(V3(x, 0, z)); LD.g.rotation.y = -h; const th = -.55 + bm * 1.3; LD.boom.rotation.x = th; LD.bucket.rotation.x = -th + tl; };
  anim.push(t => { let tt = t % kcyc, i = 0; while (tt > KF[i][5]) { tt -= KF[i][5]; i++; } const a = KF[i], b2 = KF[(i + 1) % KF.length], e = ease(tt / a[5]);
    placeLD(a[0] + (b2[0] - a[0]) * e, a[1] + (b2[1] - a[1]) * e, ang(a[2], b2[2], e), a[3] + (b2[3] - a[3]) * e, a[4] + (b2[4] - a[4]) * e); LD.load.visible = i >= 1 && i <= 3; });

  /* ---------- crane gear at the hold: hook block, 4 slings, the main fall up to the jib ---------- */
  const hookG = new THREE.Group(); hookG.userData.dyn = true; hookG.visible = false; scene.add(hookG);
  B(hookG, .7, .9, .5, 0xf0c020, 0, .45, 0); C(hookG, .12, .6, 0x3a3a3a, 0, -.2, 0, 8);
  const wireGeo = new THREE.BufferGeometry(); wireGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(10 * 3), 3));
  const wires = new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({ color: 0x222222 })); wires.userData.dyn = true; wires.frustumCulled = false; wires.visible = false; scene.add(wires);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.6, 1, 10, 1, true), stream.material); pour.userData.dyn = true; pour.visible = false; scene.add(pour);

  /* ---------- the two shuttle trucks ---------- */
  const trucks = [];
  [["16", 0], ["5", 1]].forEach(([num, k]) => {
    const T = mkTruck(num, 300 + k); T.g.userData.dyn = true; scene.add(T.g);
    const v = { x: 0, z: 0, heading: 0, hl: 4.1, hw: 1.2, v: 0, hidden: false, chip: true };
    vehicles.push(v);
    const S = { st: k ? "out" : "load", P: k ? pOut : null, s: k ? pOut.total * .45 : 0, t0: 0, fill: k ? 1 : .35, T, v, k };
    trucks.push(S);
    T.box.load.scale.y = Math.max(.02, S.fill);
  });
  const WB = 5.3;
  const place = (S, P, s) => { const q = P.pose(s, WB); S.T.g.position.copy(V3(q.x, 0, q.z)); S.T.g.rotation.y = Math.atan2(-q.fx, q.fz); S.v.x = q.x; S.v.z = q.z; S.v.heading = Math.atan2(q.fx, q.fz); return q; };
  // anything in the lane ahead (other vehicles going the same way, people)
  const ahead = (S, P) => {
    let best = 99; const me = S.v;
    for (let d = 0; d <= 30; d += 1.5) { const q = P.at(S.s + me.hl + d);
      for (const o of vehicles) { if (o === me || o.hidden || (o.x - me.x) * Math.sin(me.heading) + (o.z - me.z) * Math.cos(me.heading) <= 0) continue;
        const sn = Math.sin(o.heading), cs = Math.cos(o.heading), dx = q[0] - o.x, dz = q[1] - o.z, al = dx * sn + dz * cs, lt = dx * cs - dz * sn;
        const same = Math.sin(me.heading) * sn + Math.cos(me.heading) * cs; if (same < -.5 && d > 5) continue;
        if (Math.abs(al) < (o.hl || 3) + .5 && Math.abs(lt) < (o.hw || 1) + 1.1) { best = Math.min(best, d); break; } }
      if (best < 99) break;
      for (const p of peopleList()) if (Math.hypot(p.x - q[0], p.z - q[1]) < 1.6 + (p.r || .3)) { best = Math.min(best, d); break; }
      if (best < 99) break; }
    return best;
  };
  const busy = st => trucks.some(o => o.st === st);
  // unloading timeline (s): hook down, lift, slew over the hold, lower, tip, back, lower onto the deck, hook away
  const U = [3, 5, 7, 3, 7, 3, 3, 7, 5, 3]; const UT = U.reduce((a, b) => a + b, 0);
  const lin = (a, b, e) => a + (b - a) * e;
  const unload = (S, t) => {
    const u = t - S.t0, box = S.T.box, g = box.g;
    if (!S.det) { S.det = true; scene.attach(g); S.p0 = g.position.clone(); S.r0 = g.rotation.y; hookG.visible = wires.visible = true; }
    let k = 0, a = u; while (k < U.length && a > U[k]) { a -= U[k]; k++; } const e = k < U.length ? ease(Math.min(1, a / U[k])) : 1;
    const p0 = S.p0, top = 17, hz = -HZ, lane = p0.z, hy = 14.2;
    let y = p0.y, z = lane, x = p0.x, tip = 0, hookUp = 0;
    if (k === 0) hookUp = 1 - e;
    else if (k === 1) y = lin(p0.y, top, e);
    else if (k === 2) { y = top; z = lin(lane, hz, e); x = lin(p0.x, HX3, e); }
    else if (k === 3) { y = lin(top, hy, e); z = hz; x = HX3; }
    else if (k === 4) { y = hy; z = hz; x = HX3; tip = Math.sin(Math.PI * e) * 1.15; if (e > .3) S.fill = Math.max(0, 1 - (e - .3) / .4); }
    else if (k === 5) { y = lin(hy, top, e); z = hz; x = HX3; }
    else if (k === 6) { y = top; z = hz; x = HX3; }
    else if (k === 7) { y = top; z = lin(hz, lane, e); x = lin(HX3, p0.x, e); }
    else if (k === 8) y = lin(top, p0.y, e);
    else { hookUp = e; }
    g.position.set(x, y, z); g.rotation.set(0, S.r0, 0); g.rotateZ(tip);
    box.load.scale.y = Math.max(.02, S.fill); box.load.visible = S.fill > .02;
    // pour into the hold while tipped
    pour.visible = k === 4 && e > .3 && e < .75; if (pour.visible) { const ly = 7.5; pour.scale.y = hy - ly; pour.position.set(x, (hy + ly) / 2, hz + 1.2); }
    // hook block and slings
    g.updateMatrixWorld(true);
    const corners = [[-W / 2 + .1, H + .1, -LB / 2 + .1], [W / 2 - .1, H + .1, -LB / 2 + .1], [-W / 2 + .1, H + .1, LB / 2 - .1], [W / 2 - .1, H + .1, LB / 2 - .1]].map(c => new THREE.Vector3(...c).applyMatrix4(g.matrixWorld));
    const hookP = new THREE.Vector3(x, y + H + 3.4 + hookUp * 14, z);
    hookG.position.copy(hookP); const pa = wireGeo.attributes.position;
    corners.forEach((c, i) => { const slack = hookUp > .05; pa.setXYZ(i * 2, c.x, c.y, c.z); pa.setXYZ(i * 2 + 1, slack ? c.x : hookP.x, slack ? c.y + .4 : hookP.y - .3, slack ? c.z : hookP.z); });
    pa.setXYZ(8, hookP.x, hookP.y + .9, hookP.z); pa.setXYZ(9, hookP.x + .4, 38, hookP.z - 6); pa.needsUpdate = true;
    if (u >= UT) { S.T.body.attach(g); g.position.set(0, 1.18, .95); g.rotation.set(0, 0, 0); S.det = false; hookG.visible = wires.visible = false; pour.visible = false; return true; }
    return false;
  };
  anim.push((t, dt) => {
    dt = Math.min(dt || .016, .1);
    for (const S of trucks) {
      const v = S.v;
      if (S.st === "load") {
        if (!S.P) { S.P = pBack; S.s = pBack.total; } place(S, S.P, S.s); v.v = 0;
        S.fill = Math.min(1, S.fill + dt / 32); S.T.box.load.scale.y = Math.max(.02, S.fill); S.T.box.load.visible = true;
        stream.visible = S.fill < 1; if (stream.visible) { const top = 1.18 + 2.45 + 1.1 * S.fill; stream.scale.y = headY - top; stream.position.copy(V3(headX + .6, (headY + top) / 2, HZ0)); }
        if (S.fill >= 1 && t > S.t0) { S.st = "out"; S.P = pOut; S.s = 0; stream.visible = false; }
        continue;
      }
      if (S.st === "unload") { v.v = 0; if (unload(S, t)) { S.st = "back"; S.P = pBack; S.s = 0; } continue; }
      const P = S.P, left = P.total - S.s, q = P.at(S.s);
      const inYard = q[0] < -128, onDeck = q[1] < -905;
      let want = Math.min(inYard ? 4 : onDeck ? 5 : 9, P.bendSpeed(S.s, 24, 9), .4 + left * .45);
      const free = ahead(S, P); if (free < 99) want = Math.min(want, Math.max(0, (free - 3) * .6));
      S.pw = free < 99 && v.v < .3 ? (S.pw || 0) + dt : 0; if (S.pw > 3) { S.pw = 0; shooPeople(v); }   // (v200) walkers in the way step aside
      // only one truck at the hopper / at the hold: wait behind the spot until it is free
      if (left < 30 && left > 4 && busy(S.st === "out" ? "unload" : "load")) want = Math.min(want, Math.max(0, (left - 18) * .5));
      // (v155) leaving the deck: give way to stone trucks coming down the approach before turning up into it (no nose-to-nose standoff)
      if (S.st === "back" && q[1] < -909 && P.at(Math.min(P.total, S.s + 30))[1] > -909 && vehicles.some(o => o.truck && !o.hidden && !trucks.some(T => T.v === o) &&
          Math.abs(o.x + 82) < 12 && o.z > -928 && o.z < -840 && Math.cos(o.heading) < -.6)) want = Math.min(want, Math.max(0, (left > 0 ? 0 : 0)));
      want = sweepYield(v, want);
      v.v += clamp(want - v.v, -4 * dt, 1.4 * dt); S.s += Math.max(0, v.v) * dt; place(S, P, S.s);
      S.T.tail.emissive.setHex(want < v.v - .3 || v.v < .3 ? 0x991111 : 0x000000);
      if (v.v > 3 && Math.random() < dt * 2) puff(v.x, .5, v.z, 0xcdbb96, 1.8, 2, 0, .4, 0, .25);
      if (S.s >= P.total - .05) { S.s = P.total; v.v = 0; if (S.st === "out") { S.st = "unload"; S.t0 = t; } else { S.st = "load"; S.t0 = t + 6; } }
    }
  });
  window.CHIP_TRUCKS = trucks;
}
