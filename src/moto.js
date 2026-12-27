/* ================= (v132) XE MÁY TAY GA theo ảnh mẫu ledat =================
   One builder for every parked / ridden scooter in the model. Five body styles, all generic (no brand names):
   - "vision": slim step-through, 16" five-spoke wheels, swept front apron, slim rear body, flat seat;
   - "lead":   roomy body, tall upright front shield with chrome V-trim, wide two-tone seat, rear rack;
   - "sh":     large-wheel scooter (16"), tall slim front, long flat floor, chrome rack, upright stance;
   - "retro":  rounded classic shape: curved steel front shield, fender on the front wheel, round headlamp on the bar,
               bulbous rear side cowls, 12" wheels, chrome mirrors;
   - "sport":  angular panels, black lower body and wheels, red-black two-tone.
   Panels are extruded side profiles with rounded (bevelled) edges and glossy paint. Front = -z, ground y = 0,
   wheels returned in userData.wheels (groups that spin about x). Geometry is shared per style. */
const SCOOTER = (() => {
  const GC = {}, MC = {};
  const paint = c => MC["p" + c] || (MC["p" + c] = new THREE.MeshPhongMaterial({ color: c, shininess: 70, specular: 0x555555 }));
  const lam = c => MC["l" + c] || (MC["l" + c] = new THREE.MeshLambertMaterial({ color: c }));
  const chrome = () => MC.ch || (MC.ch = new THREE.MeshPhongMaterial({ color: 0xc9ced2, shininess: 110, specular: 0xffffff }));
  const glass = () => MC.gl || (MC.gl = new THREE.MeshPhongMaterial({ color: 0xf4f2e6, emissive: 0x302c20, shininess: 120, specular: 0xffffff }));
  const tail = () => MC.tl || (MC.tl = new THREE.MeshPhongMaterial({ color: 0xc81e1e, emissive: 0x300404, shininess: 90 }));
  const amber = () => MC.am || (MC.am = new THREE.MeshPhongMaterial({ color: 0xf0a020, emissive: 0x3a2000, shininess: 90 }));
  // extrude a side profile (x = along the bike, front negative; y = up) to width w, centred on x = 0 of the bike
  const prof = (key, pts, w, bev = .035) => {
    if (GC[key]) return GC[key];
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.01, w - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .8, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -(w - bev * 2) / 2); g.rotateY(-Math.PI / 2); g.computeVertexNormals();
    return (GC[key] = g);
  };
  // smooth curve through points (Catmull-Rom) to make soft panel outlines
  const smooth = (pts, n = 3, closed = true) => { const v = pts.map(([x, y]) => new THREE.Vector2(x, y)), out = [];
    const L = v.length; for (let i = 0; i < (closed ? L : L - 1); i++) { const p0 = v[(i - 1 + L) % L], p1 = v[i], p2 = v[(i + 1) % L], p3 = v[(i + 2) % L];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
                  .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)]); } }
    return out; };
  const M = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const box = (k, w, h, d) => GC["b" + k] || (GC["b" + k] = new THREE.BoxGeometry(w, h, d));
  const cyl = (k, r0, r1, h, s = 12) => GC["c" + k] || (GC["c" + k] = new THREE.CylinderGeometry(r0, r1, h, s));

  /* wheel: tyre (torus), rim with spokes, hub, brake disc on one side */
  const wheel = (r, spokes, rimCol, disc) => {
    const g = new THREE.Group(), tw = r * .3, rimR = r - tw * .95;
    const tyre = GC["ty" + r] || (GC["ty" + r] = new THREE.TorusGeometry(r - tw / 2, tw / 2, 8, 22).rotateY(Math.PI / 2));
    M(g, tyre, lam(0x1b1c1e));
    const rk = "rim" + r + spokes;
    if (!GC[rk]) { const parts = [new THREE.TorusGeometry(rimR, .018, 6, 20).rotateY(Math.PI / 2)];
      for (let k = 0; k < spokes; k++) { const s = new THREE.BoxGeometry(.03, rimR * .95, .028); s.translate(0, rimR * .5, 0); s.rotateX(k / spokes * Math.PI * 2); parts.push(s); }
      GC[rk] = mergeGeos(parts); }
    M(g, GC[rk], lam(rimCol));
    const hub = M(g, cyl("hub" + r, .055, .055, .14, 10), lam(0x8d9296)); hub.rotation.z = Math.PI / 2;
    if (disc) { const d = M(g, cyl("disc" + r, rimR * .62, rimR * .62, .008, 18), chrome(), .07); d.rotation.z = Math.PI / 2; }
    return g;
  };
  const mergeGeos = parts => { // simple merge (position + normal), enough for small static parts
    let n = 0; const ps = [], ns = []; for (const p of parts) { const g = p.index ? p.toNonIndexed() : p; ps.push(g.attributes.position.array); ns.push(g.attributes.normal.array); n += g.attributes.position.count; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; ps.forEach((a, i) => { P.set(a, o); N.set(ns[i], o); o += a.length; });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); return g; };

  /* per-style dimensions and profiles (x along the bike, front negative) */
  const S = {
    vision: { r: .29, fz: -.66, rz: .62, spokes: 5, rim: 0xc8ccd0, seat: 0x6b4a32, w: .32,
      rear: [[-.08, .38], [-.02, .58], [.12, .74], [.5, .8], [.86, .8], [1.0, .74], [.96, .64], [.62, .6], [.34, .52], [.12, .4]],
      front: [[-.36, .32], [-.3, .5], [-.36, .9], [-.44, 1.06], [-.56, 1.06], [-.62, .9], [-.6, .7], [-.5, .5], [-.44, .34]],
      apron: [[-.48, .52], [-.62, .7], [-.82, .62], [-.92, .5], [-.86, .44], [-.66, .5]],
      seatP: [[-.06, .78], [.02, .88], [.4, .9], [.78, .86], [.9, .82], [.84, .78], [.3, .76]], bar: 1.06, barZ: -.5 },
    lead: { r: .27, fz: -.66, rz: .64, spokes: 6, rim: 0xb9bec2, seat: 0x8a6440, w: .38,
      rear: [[-.1, .36], [-.04, .6], [.1, .76], [.5, .82], [.9, .82], [1.02, .74], [.98, .58], [.6, .5], [.3, .44], [.1, .36]],
      front: [[-.38, .32], [-.32, .52], [-.38, .92], [-.46, 1.1], [-.6, 1.1], [-.68, .92], [-.68, .62], [-.58, .4], [-.46, .32]],
      apron: [[-.56, .46], [-.68, .66], [-.86, .6], [-.94, .48], [-.86, .42], [-.66, .44]],
      seatP: [[-.08, .8], [.0, .92], [.4, .95], [.8, .9], [.94, .86], [.88, .8], [.3, .78]], bar: 1.1, barZ: -.54, rack: true, vtrim: true },
    sh: { r: .32, fz: -.68, rz: .66, spokes: 5, rim: 0xc8ccd0, seat: 0x6b4a32, w: .33,
      rear: [[-.06, .42], [0, .62], [.14, .78], [.52, .86], [.9, .88], [1.04, .8], [1.0, .68], [.64, .62], [.36, .56], [.12, .44]],
      front: [[-.34, .36], [-.3, .54], [-.36, .96], [-.44, 1.14], [-.58, 1.14], [-.64, .96], [-.62, .74], [-.52, .52], [-.44, .36]],
      apron: [[-.5, .56], [-.64, .74], [-.86, .68], [-.96, .56], [-.88, .5], [-.68, .54]],
      seatP: [[-.04, .84], [.04, .94], [.44, .96], [.82, .93], [.96, .9], [.9, .84], [.3, .82]], bar: 1.14, barZ: -.52, rack: true },
    retro: { r: .24, fz: -.6, rz: .56, spokes: 10, rim: 0xd2d6da, seat: 0x1e1f21, w: .3, cowls: true, roundLamp: true, fenderOnWheel: true,
      rear: [[-.1, .3], [-.04, .52], [.08, .7], [.46, .78], [.8, .74], [.94, .62], [.9, .46], [.62, .4], [.3, .34], [.1, .3]],
      front: [[-.36, .28], [-.3, .48], [-.34, .84], [-.42, 1.04], [-.52, 1.04], [-.56, .86], [-.56, .56], [-.48, .34], [-.42, .28]],
      apron: null,
      seatP: [[-.04, .74], [.04, .84], [.42, .86], [.76, .82], [.86, .78], [.8, .74], [.3, .72]], bar: 1.06, barZ: -.46 },
    sport: { r: .27, fz: -.66, rz: .64, spokes: 5, rim: 0x1b1c1e, seat: 0x1b1c1e, w: .33, lower: 0x1d1e20,
      rear: [[-.1, .38], [-.02, .6], [.16, .76], [.56, .82], [.92, .86], [1.06, .8], [.98, .7], [.6, .6], [.36, .5], [.12, .38]],
      front: [[-.36, .32], [-.3, .52], [-.38, .92], [-.48, 1.08], [-.6, 1.08], [-.66, .9], [-.64, .66], [-.52, .44], [-.44, .32]],
      apron: [[-.5, .5], [-.66, .7], [-.88, .62], [-.96, .5], [-.86, .44], [-.66, .48]],
      seatP: [[-.08, .8], [.0, .9], [.42, .92], [.8, .9], [1.0, .9], [.92, .84], [.3, .8]], bar: 1.08, barZ: -.52 }
  };
  const STYLES = Object.keys(S);
  let auto = 0;

  function make(col = 0xc0262d, style, opt = {}) {
    style = style || STYLES[auto++ % STYLES.length];
    const s = S[style], g = new THREE.Group(), body = paint(col), dark = lam(0x222426), W = s.w;
    const wheels = [];
    // wheels and fork / swing arm
    for (const [z, disc] of [[s.fz, true], [s.rz, false]]) { const h = new THREE.Group(); h.position.set(0, s.r, z); h.add(wheel(s.r, s.spokes, s.rim, disc)); g.add(h); wheels.push(h); }
    for (const sx of [-1, 1]) { const f = M(g, cyl("fork" + style, .022, .028, s.bar - s.r - .05, 8), chrome(), sx * .075, (s.bar + s.r) / 2 - .05, (s.fz + s.barZ) / 2); f.rotation.x = -Math.atan2(s.barZ - s.fz, s.bar - s.r) * .9; }
    M(g, box("arm", .1, .14, .62), dark, .12, s.r + .02, s.rz - .28);                          // engine / swing arm on the left
    M(g, box("eng", .26, .26, .42), lam(0x3a3c3e), .02, s.r + .12, s.rz - .5);
    // exhaust on the right with a chrome heat guard
    { const ex = M(g, cyl("ex", .055, .05, .62, 10), lam(0x2a2b2d), -.17, s.r + .1, s.rz - .1); ex.rotation.x = Math.PI / 2 - .12;
      const gd = M(g, box("exg", .03, .07, .4), style === "sport" ? lam(0x2a2b2d) : chrome(), -.23, s.r + .13, s.rz - .1); gd.rotation.x = -.12; }
    // floor board with rubber mat
    M(g, box("floor" + style, W - .02, .06, Math.abs(s.front[0][0]) - .04), style === "sport" ? lam(s.lower) : dark, 0, .33, (s.front[0][0] - .06) / 2);
    // painted panels
    M(g, prof("rear" + style, smooth(s.rear), W), body);
    M(g, prof("front" + style, smooth(s.front), W * .95), body);
    if (s.apron) M(g, prof("apron" + style, smooth(s.apron), W * .82, .03), style === "sport" ? body : body);
    if (s.lower) M(g, prof("low" + style, smooth([[-.1, .3], [.6, .42], [.94, .62], [.98, .56], [.6, .36], [0, .26]]), W + .02, .02), lam(s.lower));
    if (s.cowls) for (const sx of [-1, 1]) { const c = M(g, GC.cowl || (GC.cowl = new THREE.SphereGeometry(1, 16, 12)), body, sx * .1, .54, .5); c.scale.set(.14, .2, .4); }
    if (s.fenderOnWheel) { const fe = M(g, GC.fen || (GC.fen = new THREE.CylinderGeometry(s.r + .05, s.r + .05, .16, 16, 1, true, -1.2, 2.4)), body, 0, s.r, s.fz); fe.rotation.z = Math.PI / 2; fe.material.side = THREE.DoubleSide; }
    else { const fe = M(g, GC["fen2" + s.r] || (GC["fen2" + s.r] = new THREE.CylinderGeometry(s.r + .04, s.r + .04, .14, 14, 1, true, -.9, 1.5)), lam(0x2a2b2d), 0, s.r, s.fz); fe.rotation.z = Math.PI / 2; }
    // seat
    M(g, prof("seat" + style, smooth(s.seatP), W - .02, .03), lam(opt.seat !== undefined ? opt.seat : s.seat));
    // handlebar cowl, bar, grips, mirrors, levers
    { const y = s.bar, z = s.barZ;
      const hc = M(g, prof("head" + style, smooth([[-.16, -.05], [.1, -.04], [.12, .07], [-.02, .12], [-.18, .06]]), .3, .03), style === "retro" ? chrome() : body, 0, y - .02, z);
      const bar = M(g, cyl("bar", .014, .014, .66, 8), style === "retro" ? chrome() : dark, 0, y + .04, z + .04); bar.rotation.z = Math.PI / 2;
      for (const sx of [-1, 1]) { const gr = M(g, cyl("grip", .02, .02, .12, 8), lam(0x151515), sx * .29, y + .04, z + .04); gr.rotation.z = Math.PI / 2;
        const st = M(g, cyl("mst", .008, .008, .3, 6), chrome(), sx * .2, y + .2, z + .08); st.rotation.z = -sx * .25;
        const mi = M(g, GC.mir || (GC.mir = new THREE.SphereGeometry(1, 10, 8)), style === "retro" ? chrome() : dark, sx * .24, y + .36, z + .08); mi.scale.set(.07, .05, .02); }
      if (s.roundLamp) { const l = M(g, cyl("rl", .085, .085, .06, 16), chrome(), 0, y + .02, z - .17); l.rotation.x = Math.PI / 2; M(g, cyl("rlg", .07, .07, .065, 16), glass(), 0, y + .02, z - .175).rotation.x = Math.PI / 2; }
      else { const l = M(g, box("hl" + style, .22, .07, .05), glass(), 0, y - .03, z - .17); l.rotation.x = .3; }
      for (const sx of [-1, 1]) M(g, box("ind", .05, .03, .04), amber(), sx * .14, y - .04, z - .16); }
    // front shield lights / trims
    if (s.vtrim) for (const sx of [-1, 1]) { const t = M(g, box("vt", .02, .4, .03), chrome(), sx * .07, .82, -.68); t.rotation.z = sx * .35; }
    if (style === "retro") { const t = M(g, box("tie", .03, .32, .03), chrome(), 0, .78, -.565); M(g, box("hrn", .12, .1, .03), dark, 0, .9, -.57); }
    // tail light, rear rack / grab rail, plate
    M(g, box("tail" + style, .2, .06, .05), tail(), 0, s.rear[5][1] - .02, s.rear[5][0] + .02);
    if (s.rack) { M(g, box("rk", .26, .025, .32), chrome(), 0, s.seatP[4][1] + .05, s.seatP[4][0] - .05); }
    else for (const sx of [-1, 1]) { const gr = M(g, box("grab", .025, .03, .34), style === "sport" ? dark : chrome(), sx * .15, s.seatP[4][1] + .03, s.seatP[4][0] - .12); }
    M(g, box("plate", .16, .1, .01), lam(0xf2f2ee), 0, .46, s.rz + .22);
    M(g, box("flap", .18, .18, .01), dark, 0, .36, s.rz + .2);
    // side stand (parked bikes lean a little)
    if (!opt.ridden) { const st = M(g, cyl("ss", .012, .012, .3, 5), dark, .14, .14, .02); st.rotation.z = .5; g.rotation.z = -.05; }
    g.userData.wheels = wheels; g.userData.style = style;
    return g;
  }
  // a parked scooter placed in a parent's local frame (x, z), heading rot about y
  function park(parent, x, z, rot, col, style) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rot; p.add(make(col, style)); parent.add(p); return p; }
  /* colours seen on Cam Ranh streets (ảnh anh gửi): retro orange, Vision pink / silver, Nozza blue, Grande / Lead / Freego red,
     Stylo / SH white, Sprint grey, plus the usual black. tone(c) maps an old placeholder colour (or any int seed) onto this palette */
  const PAL = [0xd8692c, 0xe78fa6, 0x2f6fb8, 0xb81f2a, 0xefeee8, 0x8b9196, 0xb9bdc1, 0x1f2022, 0x4a4f55, 0xe9e8e2, 0x1f2022, 0x26508f];
  let nTone = 0; const tone = c => PAL[(nTone++ * 7 + (c & 3)) % PAL.length];   // walk the palette so neighbours differ
  return { make, park, tone, PAL, STYLES };
})();
