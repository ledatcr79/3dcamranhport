/* ============ (v83, ảnh flycam) Bãi đá xây dựng Hóa An + Kho Khánh Hưng, giữa Trạm cân và Trung tâm khai thác:
   Hóa An: phễu nạp xe ben, băng tải nghiêng trên giàn thép trắng lên tháp chuyển, băng tải hành lang mái xanh chạy dọc bờ,
   máy rót đá xuống sà lan ở đầu tây; khung giàn băng tải trắng cạnh đường.
   Khánh Hưng: băng tải xanh nghiêng từ bờ lên đỉnh đống cát, cẩu bánh xích đỏ gầu ngoạm bốc từ sà lan.
   Xe múc (máy xúc đào bánh xích) xúc đá lên xe ben; xe ben chạy chở đá tới phễu, nâng thùng đổ, rồi quay về. */
/* ============ (v195, ledat) xe ben trong bãi: chạy tiến trên đường nội bộ, lùi ngắn vào bãi đổ / vào máy múc, không ra đường cảng ============
   yardBay(D, h, side): a tipping / loading bay. The truck stands at D with its nose along h (rear to the hopper, the stockpile or the
   excavator). It drives in from the side `side`: N -> M, turns onto h and pulls up at X (len m past D), then backs straight into D.
   yardTruck(o): one truck on a fixed cycle of legs (forward, or rev = reversing), in the shared vehicles list so it waits for
   other vehicles and people (sweepYield looks along the direction of travel, also when reversing). A lock lets several trucks share
   one bay: on a lockIn leg the truck takes the bay when it gets within `hold` m, or waits there; it frees it on the lockOut leg. */
const YARD_LOCK = {};
function yardBay(D, h, side, len = 14, lead = 7, wing = 14) {
  const X = [D[0] + h[0] * len, D[1] + h[1] * len], M = [X[0] - h[0] * lead, X[1] - h[1] * lead], N = [M[0] + side[0] * wing, M[1] + side[1] * wing];
  return { D, X, M, N, at: [(N[0] + D[0]) / 2, (N[1] + D[1]) / 2] };
}
function hopperBay() {   // Hóa An receiving hopper: the truck backs up the tipping apron on its west side
  const HOP = P(800, 1040), TOW = P(716, 1062), l = Math.hypot(TOW[0] - HOP[0], TOW[1] - HOP[1]), u = [(TOW[0] - HOP[0]) / l, (TOW[1] - HOP[1]) / l];
  return yardBay([HOP[0] + u[0] * 9.5, HOP[1] + u[1] * 9.5], u, [u[1], -u[0]]);   // drive in from the north side
}
function sandHeap(D, rear, seed, col = 0xd2b384) {   // stockpile behind a tipping bay
  const m = STONE.heap(5.2, 3.2, 1.15, "sand", seed, col); m.position.copy(V3(D[0] + rear[0] * 9, 0, D[1] + rear[1] * 9)); m.rotation.y = seed; scene.add(m);
}
function yardTruck(o) {
  const legs = o.legs.map(L => Object.assign({}, L, { P: smoothPath(L.pts, 6) }));
  (window.SY_PATHS = window.SY_PATHS || []).push(...legs.map(L => L.P));
  const v = { x: 0, z: 0, heading: 0, hl: o.hl || 5, hw: o.hw || 1.3, v: 0, hidden: false, yard: true }; vehicles.push(v);
  const S = { k: legs.length - 1, s: legs[legs.length - 1].P.total, st: "load", pt: 0, hb: 0 }, lk = o.lock;
  const place = () => { const L = legs[S.k], q = L.P.pose(S.s, o.wb || 5.5), hb = L.rev ? q.h + Math.PI : q.h;
    o.g.position.copy(V3(q.x, 0, q.z)); o.g.rotation.y = -hb; v.x = q.x; v.z = q.z; v.heading = q.h; S.hb = hb; };   // VEH trucks: nose at -z
  const next = () => { S.k = (S.k + 1) % legs.length; S.s = 0; v.v = 0; };
  place();
  const last = legs[legs.length - 1].pts;
  const step = (t, dt) => {
    dt = Math.min(dt || .016, .1);
    if (S.st === "load") { v.v = 0; if (o.full()) { S.st = "drive"; next(); } return; }
    if (S.st === "tip") {
      S.pt += dt; const p = S.pt, a = p < 3 ? p / 3 : p < 6 ? 1 : Math.max(0, 1 - (p - 6) / 3); o.tub.rotation.x = .8 * a;
      if (p > 3 && p < 6) { o.setFill(Math.max(0, o.getFill() - dt / 3)); if (Math.random() < dt * 10) puff(v.x - Math.sin(S.hb) * 6, 2.4, v.z - Math.cos(S.hb) * 6, o.col, 1.6, 1.4, 0, .4, 0, .35); }
      if (p > 9) { o.tub.rotation.x = 0; o.setFill(0); S.st = "drive"; next(); }
      return;
    }
    const L = legs[S.k], left = L.P.total - S.s;
    let want = Math.min(L.rev ? 1.8 : 5.5, L.rev ? 99 : L.P.bendSpeed(S.s, 16, 5.5), .4 + left * .5);
    if (lk) { const d = Math.hypot(v.x - lk.at[0], v.z - lk.at[1]), own = YARD_LOCK[lk.key];
      if (L.lockIn) { if (!own && d < lk.hold) YARD_LOCK[lk.key] = S; else if (own && own !== S) want = Math.min(want, Math.max(0, (d - lk.hold) * .6)); }
      else if (L.lockOut && own === S && d > lk.free) YARD_LOCK[lk.key] = null; }
    want = sweepYield(v, want);
    v.v = Math.max(0, v.v + clamp(want - v.v, -4 * dt, 1.4 * dt));
    S.s = Math.min(L.P.total, S.s + v.v * dt); place();
    if (v.v > 3 && Math.random() < dt * 2) puff(v.x, .5, v.z, 0xcdbb96, 1.8, 2, 0, .4, 0, .25);
    if (S.s >= L.P.total - .03) { if (L.end === "tip") { S.st = "tip"; S.pt = 0; v.v = 0; } else if (L.end === "load") { S.st = "load"; v.v = 0; } else next(); }
  };
  return { S, v, o, step, legs, loadAt: last[last.length - 1] };
}
function buildStoneYard() {
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const B = (g, w, h, d, c, x, y, z, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  const C = (g, rt, rb, h, c, x, y, z, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === "number" ? L(c) : c); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const W = (px, py) => P(px, py);                                  // map px -> site [x, z]
  const grp = (x, z, h = 0) => { const g = new THREE.Group(); g.position.copy(V3(x, 0, z)); g.rotation.y = -h; scene.add(g); return g; };
  const hd = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);       // heading a -> b (site coords)
  const WH = L(0xeef0ef), BL = L(0x2f6fb8), BELT = L(0x2a2c2e), GR = L(0x8d8b86);
  // a straight conveyor from a (site xz, height ya) to b (height yb): belt + side truss + legs; covered = blue hood (gallery)
  const conveyor = (a, b, ya, yb, opt = {}) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), g = grp((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hd(a, b));
    const pitch = Math.atan2(yb - ya, len), sl = Math.hypot(len, yb - ya), ym = (ya + yb) / 2;
    const tr = new THREE.Group(); tr.position.y = ym; tr.rotation.x = -pitch; g.add(tr);
    B(tr, 1.4, .18, sl, BELT, 0, .1, 0); for (const s of [-1, 1]) { B(tr, .1, .9, sl, opt.truss || WH, s * .85, -.25, 0, false); }
    for (let z = -sl / 2; z < sl / 2; z += 3) { const d = B(tr, .08, 1.1, .08, opt.truss || WH, .85, -.25, z, false); d.rotation.x = .7; const d2 = B(tr, .08, 1.1, .08, opt.truss || WH, -.85, -.25, z, false); d2.rotation.x = .7; }
    B(tr, 2.2, .2, sl, opt.truss || WH, 0, -.75, 0, false);
    if (opt.cover) { const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, sl, 14, 1, true, -Math.PI / 2, Math.PI), opt.cover); hood.rotation.x = Math.PI / 2; hood.position.y = .35; tr.add(hood); }
    if (opt.rock) { const rk = new THREE.Mesh(new THREE.BoxGeometry(.9, .18, sl), L(opt.rock)); rk.position.y = .28; tr.add(rk); }
    const step = opt.legStep || 9;
    for (let s = -len / 2 + step / 2; s < len / 2; s += step) { const y = ym + Math.tan(pitch) * s - .9; if (y < .6) continue;
      for (const e of [-1, 1]) C(g, .14, .16, y, opt.leg || WH, e * 1.1, y / 2, s, 6);
      B(g, 2.5, .16, .16, opt.leg || WH, 0, y - .2, s, false); const x1 = B(g, .08, Math.hypot(2.2, y * .5), .08, opt.leg || WH, 0, y * .55, s, false); x1.rotation.z = Math.atan2(2.2, y * .5); }
    return g; };
  const ROCK = 0x8f8d88, SAND = 0xd6b680;

  /* ---------------- Hóa An ---------------- */
  // receiving hopper (phễu nạp) beside the yard road: a truck tips into it from the ramp
  const HOP = W(800, 1040), TOW = W(716, 1062), GW = W(618, 1042);
  { const g = grp(HOP[0], HOP[1], hd(HOP, TOW));
    B(g, 8, .5, 7, 0x9a9891, 0, .25, -4);   // tipping apron
    for (const s of [-1, 1]) B(g, .5, 1.2, 7, 0x9a9891, s * 3.8, .6, -4);
    const hp = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 1.2, 3.6, 4, 1, true), L(0x2f6fb8)); hp.rotation.y = Math.PI / 4; hp.position.set(0, 4.2, 1.2); hp.material.side = THREE.DoubleSide; hp.castShadow = true; g.add(hp);
    const fill = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), L(ROCK)); fill.rotation.y = Math.PI / 4; fill.position.set(0, 5.3, 1.2); fill.scale.y = -1; g.add(fill);
    for (const [x, z] of [[-2.8, -1.6], [2.8, -1.6], [-2.8, 4], [2.8, 4]]) C(g, .2, .2, 6, WH, x, 3, z, 6);
    B(g, 6.2, .25, 6.2, WH, 0, 2.3, 1.2); B(g, 2.2, 1.2, 4, 0x3a3c3e, 0, 1.6, 4.5);   // vibrating feeder under the hopper
  }
  conveyor(W(799, 1046), TOW, 1.6, 15.5, { rock: ROCK, legStep: 10 });
  // transfer tower: 4 legs, braced, blue clad top house
  { const g = grp(TOW[0], TOW[1], hd(TOW, GW));
    for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) C(g, .22, .26, 15.5, WH, x, 7.75, z, 6);
    for (let y = 3; y < 15; y += 4) { B(g, 5, .18, .18, WH, 0, y, -2.4, false); B(g, 5, .18, .18, WH, 0, y, 2.4, false); B(g, .18, .18, 5, WH, -2.4, y, 0, false); B(g, .18, .18, 5, WH, 2.4, y, 0, false); }
    B(g, 6, 3.6, 6, L(0x3a7cc4), 0, 17.2, 0); B(g, 6.6, .3, 6.6, WH, 0, 19.1, 0); B(g, .6, .7, .06, 0xffd23f, 2.2, 16, -3.03); }
  // covered gallery conveyor along the shore to the ship loader (băng tải hành lang dọc bờ)
  conveyor(TOW, GW, 15.5, 12, { cover: L(0x4a8fd6), legStep: 12 });
  // radial ship loader at the west end: tower on the shore, boom out over the water, chute down to a barge
  { const g = grp(GW[0], GW[1], 0); const out = [0, -1];   // the water is south of this shore (toward the wharf) = -z in site coords
    const yaw = Math.atan2(out[0], out[1]); const top = new THREE.Group(); top.position.y = 12; top.rotation.y = -yaw; g.add(top);
    C(g, 1.4, 1.8, 12, WH, 0, 6, 0, 12); B(top, 4, 3, 4, BL, 0, 1.5, 0);
    const bm = B(top, 1.6, 1.2, 26, BL, 0, 2.4, 14); B(top, .3, 6, .3, WH, 0, 5, 0); for (const z of [8, 18, 26]) { const st = B(top, .08, .08, Math.hypot(z, 3), 0x555555, 0, 4, z / 2, false); st.rotation.x = Math.atan2(3, z); }
    const chute = C(top, .5, .7, 7, 0x3a3c3e, 0, -1.6, 26.2, 8);
    anim.push(t => { top.rotation.y = -yaw + .18 * Math.sin(t * .05); });
    // barge being loaded
    const bg = grp(GW[0], GW[1] - 27, Math.PI / 2 + .1); B(bg, 40, 2.6, 11, 0x5a4636, 0, -.2, 0); B(bg, 37, .3, 9.6, 0x2b2622, 0, 1.0, 0, false);
    const hp = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), L(ROCK)); hp.scale.set(9, 2.4, 4); hp.position.set(-4, 1.1, 0); bg.add(hp);
    B(bg, 3, 2.4, 9, 0xeeeeea, 18, 2.2, 0); B(bg, 2.2, 1, 2.6, 0x2b3a44, 18, 3.6, 0); }
  // white conveyor gantry frames next to the road (ảnh: khung giàn trắng)
  { const a = W(812, 948), b = W(812, 1000), len = Math.hypot(b[0] - a[0], b[1] - a[1]), g = grp((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hd(a, b));
    for (let z = -len / 2; z <= len / 2 + .1; z += 7) { for (const x of [-3.2, 3.2]) C(g, .18, .2, 6.5, WH, x, 3.25, z, 6); B(g, 7, .35, .35, WH, 0, 6.5, z); B(g, 7, .2, .2, WH, 0, 4.2, z, false); }
    for (const x of [-3.2, 3.2]) B(g, .25, .25, len, WH, x, 6.5, 0, false);
    B(g, 1.4, .2, len, BELT, 0, 5.2, 0); B(g, 1, .2, len, L(ROCK), 0, 5.35, 0, false);
    for (const z of [-len / 2 + 6, 0, len / 2 - 6]) { const sp = STONE.heap(4.6, 4.2, 1, "12", 200 + (z | 0), 0x8a8c8e); sp.position.set(0, 0, z); g.add(sp); /* (v130) heap under the stacker */ } }

  /* ---------------- (v203, ảnh Google Map ledat) BÃI DĂM GỖ KHÁNH HƯNG: a grey stacker conveyor runs along the inside of the west wall and
     climbs onto the top of the huge chip pile; green-roofed shed in the NE corner with a short belt onto the east pile; a wheel loader and a
     small mobile feeder in the yard. (the sand stacker, the red crawler crane and the barge at the shore are gone) ---------------- */
  { const GS = L(0x59636b), CHIP = 0xd9bd8e;
    conveyor([67.5, -533], [67.5, -591], 2.6, 8, { truss: GS, leg: GS, rock: CHIP, legStep: 8 });
    conveyor([68.5, -594], [112, -628.5], 8.2, 26, { truss: GS, leg: GS, rock: CHIP, legStep: 10 });
    { const g = grp(67.5, -593, 0); for (const x of [-1.4, 1.4]) for (const z of [-1.4, 1.4]) C(g, .18, .2, 8.2, GS, x, 4.1, z, 6); for (let y = 2; y < 8; y += 2.6) { B(g, 3, .14, .14, GS, 0, y, -1.4, false); B(g, 3, .14, .14, GS, 0, y, 1.4, false); } B(g, 3.4, 1.4, 3.4, L(0x8a939a), 0, 8.4, 0); }   // transfer tower
    { const g = grp(112.6, -629, hd([68.5, -594], [112, -628.5])); B(g, 2.2, 1.6, 1.8, L(0x8a939a), 0, 26.2, .8); C(g, .5, .7, 3, L(0x3a3c3e), 0, 24.4, 1.4, 8); }   // head + chute
    { const cone = STONE.heap(15, 8, 1, "sand", 43, CHIP); cone.position.copy(V3(113, 12.4, -629.5)); scene.add(cone); }   // fresh cone under the stacker head
    // green-roofed shed (mái xanh) in the NE corner: grey sheet walls on three sides, open to the yard
    { const x0 = 198, x1 = 232, z0 = -574, z1 = -546, H = 8, g = grp((x0 + x1) / 2, (z0 + z1) / 2, 0), w = x1 - x0, d = z1 - z0;
      const roofM = L(0x2f8a5c), wallM = L(0xc7ccce);
      for (const s of [-1, 1]) { const r = B(g, w + 1, .18, d / 2 + .8, roofM, 0, H + 1.1, s * d / 4); r.rotation.x = s * .16; }
      B(g, w, H, .2, wallM, 0, H / 2, -d / 2); B(g, .2, H, d, wallM, w / 2, H / 2, 0); B(g, .2, H, d, wallM, -w / 2, H / 2, 0);
      for (let x = -w / 2 + 1; x <= w / 2; x += 5.6) C(g, .18, .2, H, L(0xe9ecec), x, H / 2, d / 2 - .3, 8);
      const inner = STONE.heap(9, 4, 1.4, "sand", 41, CHIP); inner.position.set(-2, 0, -2); g.add(inner); }
    conveyor([229, -575], [227, -598], 2.5, 11.5, { truss: GS, leg: GS, rock: CHIP, legStep: 8 });
    // wheel loader pushing chips at the east pile, and a small mobile feeder conveyor at the south end of the big pile
    { const r = VEH.loaderRig(); r.g.position.copy(V3(184, 0, -596)); r.g.rotation.y = -hd([184, -596], [205, -605]); r.boom.rotation.x = -.3; r.bucket.rotation.x = .3; scene.add(r.g); r.g.userData.dyn = r.g.userData.onMap = true; JCB.loader(r);
      anim.push(t => { const u = Math.sin(t * .35); r.g.position.copy(V3(184 + u * 3.2, 0, -596 - u * 1.4)); r.boom.rotation.x = -.3 - .25 * Math.max(0, -u); }); }
    { conveyor([152, -684], [166, -671], 1.3, 6.2, { truss: L(0x8a8f94), leg: L(0x8a8f94), rock: CHIP, legStep: 6 });
      const g = grp(151, -685, hd([152, -684], [166, -671])); B(g, 3, 1.6, 3, L(0x4d5459), 0, 1.6, 0); for (const s of [-1, 1]) { const w = C(g, .5, .5, .4, 0x1b1c1e, s * 1.4, .5, .8, 10); w.rotation.z = Math.PI / 2; } }
  }
  /* ---------------- (v203) BÃI ĐÁ THANH SANG: excavators re-handling the stone heaps; broken white sacks/rubble on the sea wall ---------------- */
  { const R = (() => { let s = 2031; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const n = 46, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xf1f0ec }), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.copy(V3(82 + R() * 22, .3, -728.5 - R() * 3.5)); o.rotation.set(R() * 3, R() * 3, R() * 3); o.scale.set(.6 + R() * .9, .35 + R() * .4, .5 + R() * .8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  /* ---------------- (v203) yard east of the Huỳnh Nghiêm conveyor pit: dump trucks parked in a row, a red truck, a blue screening plant ---------------- */
  { for (let k = 0; k < 4; k++) { const tr = VEH.fotonDump(k % 2 ? 0xefefec : 0x2f5fa8); tr.g.position.copy(V3(3 + k * 5.4, 0, -706)); tr.g.rotation.y = 0; if (tr.load) tr.load.visible = false; scene.add(tr.g); }
    { const tr = VEH.dongfeng(); tr.g.position.copy(V3(45, 0, -715)); tr.g.rotation.y = -.55; scene.add(tr.g); }
    const g = grp(6, -729, Math.PI / 2), BLU = L(0x2f62b8);
    for (const x of [-3.5, 3.5]) for (const z of [-1.6, 1.6]) C(g, .16, .18, 3, L(0x3a3c3e), x, 1.5, z, 6);
    B(g, 8, 1.8, 3.6, BLU, 0, 3.6, 0); B(g, 3, 1.4, 3.6, BLU, -4.5, 2.4, 0); B(g, 1.6, .2, 3.4, L(0x8f8d88), 4.2, 2.8, 0);
    conveyor([4, -721], [5, -712], 1.2, 4.6, { truss: BLU, leg: BLU, rock: ROCK, legStep: 5 });
    const sp = STONE.heap(3.2, 2.2, 1, "12", 77, 0x8f8d88); sp.position.copy(V3(4.5, 0, -735)); scene.add(sp); }

  /* ---------------- excavators (xe múc) loading dump trucks (xe ben) that haul to the hopper / out to the road ---------------- */
  const YEL = L(0xf2b51d), DK = L(0x26282a);
  const mkExc = () => { const g = new THREE.Group(); for (const s of [-1.5, 1.5]) { B(g, .9, .95, 5, DK, s, .48, 0); }
    const house = new THREE.Group(); house.position.y = 1.15; g.add(house);
    B(house, 3, 1.3, 3.8, YEL, 0, .75, -.3); B(house, 1.1, 1.6, 1.4, YEL, .9, 2.1, .9); B(house, 1.0, 1.1, 1.3, 0x2b3a44, .9, 2.25, .92, false); B(house, 3, 1.1, 1, DK, 0, .9, -2.3);
    const boom = new THREE.Group(); boom.position.set(-.4, 1.4, 1); house.add(boom); B(boom, .55, .6, 5.4, YEL, 0, 0, 2.7);
    const arm = new THREE.Group(); arm.position.set(0, 0, 5.4); boom.add(arm); B(arm, .45, .5, 3.4, YEL, 0, 0, 1.7);
    const bk = new THREE.Group(); bk.position.set(0, 0, 3.4); arm.add(bk); B(bk, 1.2, .9, .8, DK, 0, -.3, .3);
    const ld = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), L(ROCK)); ld.position.set(0, -.05, .3); bk.add(ld); ld.visible = false;
    return { g, house, boom, arm, bk, ld }; };
  const mkTruck = (cab, tub) => { const g = new THREE.Group();
    B(g, 2.4, .35, 8.6, 0x2a2c2e, 0, .95, -.3); B(g, 2.5, 2.1, 2.1, cab, 0, 2.05, 3.2); B(g, 2.3, .9, .08, 0x2b3a44, 0, 2.5, 4.27, false); B(g, 1.9, .3, .06, 0xfff4c0, 0, 1.35, 4.27, false);
    for (const z of [3.1, -1.4, -2.9]) for (const s of [-1, 1]) { const w = C(g, .55, .55, .45, 0x1b1c1e, s * 1.1, .55, z, 12); w.rotation.z = Math.PI / 2; }
    const tubG = new THREE.Group(); tubG.position.set(0, 1.25, -4.4); g.add(tubG);
    B(tubG, 2.5, .2, 5.8, tub, 0, 0, 2.9); for (const s of [-1, 1]) B(tubG, .12, 1.4, 5.8, tub, s * 1.2, .7, 2.9); B(tubG, 2.5, 1.6, .15, tub, 0, .8, 5.8);
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 5.4), L(ROCK)); m.position.set(0, .5, 2.9); tubG.add(m);
    return { g, tubG, m }; };
  const along = (pts, d) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) { const u = d / l; return [[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], hd(a, b)]; } d -= l; } const n = pts.length; return [pts[n - 1], hd(pts[n - 2], pts[n - 1])]; };
  const plen = pts => pts.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]), 0);
  // one excavator + one shuttling truck. pile = point to dig at, ex = excavator spot, path = truck route from the loading spot to the unload spot
  const station = (pile, ex, legs, cab, col, ph, lock) => {
    const E = VEH.excavatorRig(cab === 0xf0c81e ? 0xe9a623 : 0xf2b51d, ph === 4 ? "SANY" : "KOMATSU"); E.g.userData.dyn = true; E.g.position.copy(V3(ex[0], 0, ex[1])); scene.add(E.g); E.ld.material = L(col); JCB.excavator(E);   // (v138) detailed rig
    const toPile = hd(ex, pile); E.g.rotation.y = Math.PI - toPile;   // (v261) the rig's front is +z: it used to stand with its back to the heap and to the truck
    let fill = 0, last = -1, D = null, rel = 1.35;   // no truck: the excavator re-handles the heap (digs and drops beside it)
    if (legs) {
      const V = cab === 0xd8341f ? VEH.dongfeng() : VEH.fotonDump(cab === 0xeeeeea ? 0x2f5fa8 : 0xefefec); V.g.userData.dyn = true; scene.add(V.g);
      const setFill = f => { fill = f; V.load.visible = f > .02; V.load.position.y = -1.35 - (1 - f) * .95; }; setFill(0);
      D = yardTruck({ g: V.g, tub: V.tub, setFill, getFill: () => fill, full: () => fill >= .99, col, legs, lock });
      const tHead = hd(ex, [D.loadAt[0], D.loadAt[1] + 3]);   /* middle of the tub: the truck stands nose south */ rel = Math.atan2(Math.sin(tHead - toPile), Math.cos(tHead - toPile));
    }
    anim.push((t, dt) => {
      // excavator: 10 s cycle dig -> lift -> swing to the truck -> dump -> swing back (it keeps digging while the truck is away)
      const tt = ((t + ph) % 10) / 10, truckHere = D && D.S.st === "load";
      let sw = 0, bm = .1, ar = 1.3, bkA = -.6, ld = false;
      if (tt < .25) { const u = tt / .25; bm = .1 - .55 * Math.sin(u * Math.PI); ar = 1.3 - .7 * u; bkA = -.6 + 1.6 * u; ld = u > .6; }
      else if (tt < .45) { const u = (tt - .25) / .2; bm = .1 + .45 * u; ar = .6; bkA = 1; sw = rel * u; ld = true; }
      else if (tt < .6) { const u = (tt - .45) / .15; sw = rel; bm = .55; ar = .6 + .5 * u; bkA = 1 - 2 * u; ld = u < .5; if (truckHere && last !== Math.floor((t + ph) / 10) && u > .5) { last = Math.floor((t + ph) / 10); D.o.setFill(Math.min(1, fill + .25)); } }
      else { const u = (tt - .6) / .4; sw = rel * (1 - u); bm = .55 - .45 * u; ar = 1.1 + .2 * u; bkA = -1 + .4 * u; }
      E.house.rotation.y = -sw; E.boom.rotation.x = -bm; E.arm.rotation.x = ar; E.bk.rotation.x = bkA; E.ld.visible = ld;
      if (tt > .1 && tt < .2 && Math.random() < dt * 5) { puff(pile[0], .6, pile[1], col, 1.4, 1.4, 0, .5, 0, .3); }
      if (D) D.step(t, dt);
    }); };
  /* (v195, ledat) the yard trucks stay inside the yard: forward on the haul road, then a short reverse into the tipping bay (rear to the
     hopper / stockpile) and, at the loader, a short reverse up to the excavator. Hóa An trucks take turns at the hopper (one at a time). */
  const HB = hopperBay();
  // Hóa An: excavator at the east face of the big stone pile; the truck stops beside it (drive-through), hauls round to the hopper and reverses in
  { const La = [W(712, 1000)[0] - 3, W(712, 1000)[1]];
    station([-177, -553], [-163.8, -558.6], [   // (v261) between the toe of the heap and the truck, the bucket reaches both
    
      { pts: [La, W(713, 1024), W(728, 1033), W(760, 1032), HB.N, HB.M, HB.X], lockIn: true },
      { pts: [HB.X, HB.D], rev: true, end: "tip" },
      { pts: [HB.D, HB.X, W(768, 1048.5), W(742, 1044), W(729, 1030), W(728, 978), W(720, 966), [La[0], W(712, 976)[1]], La], lockOut: true, end: "load" }],
      0xd8341f, 0x8f8d88, 0, { key: "hopper", at: HB.at, hold: 36, free: 28 }); }
  // Hóa An: second excavator on the dark gravel heap under the stacker gantry: it shapes the heap (no truck — the road is right beside it)
  station(W(805, 965), W(796, 978), null, 0xeeeeea, 0x75736e, 4);
  // (v203) Bãi đá Thanh Sang: two excavators re-handle the stone heaps by the sea wall (no truck)
  station([244, -707], [233, -712], null, 0xeeeeea, 0x8f8b84, 2);
  station([150, -713], [146, -702.5], null, 0xeeeeea, 0x77716a, 6);
}
