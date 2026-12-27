/* (v132) CARS: detailed cars (sedan / SUV / pickup), front = -z, origin on the ground at the centre.
   Smooth-shaded bodies: side profiles with real wheel arches, extruded, then bent in plan (rounded corners) and
   tumblehome (narrower glasshouse); framed side windows, windscreen and rear glass, door seams and handles, mirrors on stalks,
   wrap-round head / tail lamps, grille and intakes, alloy wheels with spokes. Each model is baked once into one geometry per
   material, so a car is ~8 meshes plus 4 wheels (2 meshes each) and any colour reuses the same geometry. */
const CARS = (() => {
  const matC = {}, TPL = {};
  const paint = c => matC["p" + c] || (matC["p" + c] = new THREE.MeshPhongMaterial({ color: c, shininess: 95, specular: 0x6a6a6a }));
  const flatM = c => matC["f" + c] || (matC["f" + c] = new THREE.MeshLambertMaterial({ color: c }));
  const glass = () => matC.g || (matC.g = new THREE.MeshPhongMaterial({ color: 0x1b2833, shininess: 150, specular: 0xd0dce4 }));
  const chrome = () => matC.c || (matC.c = new THREE.MeshPhongMaterial({ color: 0xc6ccd1, shininess: 120, specular: 0xffffff }));
  const lampM = (c, e) => matC["l" + c] || (matC["l" + c] = new THREE.MeshPhongMaterial({ color: c, emissive: e, shininess: 120, specular: 0xffffff }));
  const MAT = { paint: null, glass, chrome, dark: () => flatM(0x1c1e20), trim: () => flatM(0x2b2d30), head: () => lampM(0xf4f2e6, 0x3a3628),
    tail: () => lampM(0xb01c1a, 0x300404), amber: () => lampM(0xf09a20, 0x3a2000), plate: () => flatM(0xf2f2ee), tyre: () => matC.ty || (matC.ty = new THREE.MeshLambertMaterial({ color: 0x18191b, side: THREE.DoubleSide })), liner: () => matC.ln || (matC.ln = new THREE.MeshLambertMaterial({ color: 0x141516, side: THREE.DoubleSide })), rim: () => chrome(), hub: () => flatM(0x3a3d40) };

  // ---------- geometry helpers ----------
  const V2 = (u, v) => new THREE.Vector2(u, v);
  const smooth = (pts, n = 5) => { const v = pts.map(([x, y]) => V2(x, y)), out = [], L = v.length;
    for (let i = 0; i < L - 1; i++) { const p0 = v[Math.max(0, i - 1)], p1 = v[i], p2 = v[i + 1], p3 = v[Math.min(L - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
                  .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)]); } }
    out.push(pts[L - 1]); return out; };
  // arch over a wheel at u = c (bottom edge runs from front to rear, so the arc goes from +u to -u over the top)
  const arch = (c, yc, r, a0 = -.25) => { const o = []; for (let k = 0; k <= 10; k++) { const a = a0 + (Math.PI - 2 * a0) * k / 10; o.push([c + r * Math.cos(a), yc + r * Math.sin(a)]); } return o; };
  // extrude a closed side profile (u along, front +u; v up) across width w, centred; returns geometry in car space (front = -z)
  const extrude = (pts, w, bev = .06, seg = 3) => {
    const s = new THREE.Shape(pts.map(([u, v]) => V2(u, v))), d = Math.max(.01, w - 2 * bev);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: seg, curveSegments: 4 });
    g.translate(0, 0, -d / 2); g.rotateY(Math.PI / 2); return g.index ? g.toNonIndexed() : g; };
  // bend: plan-view rounding of the corners and tumblehome above the beltline
  const bend = (g, o) => { const p = g.attributes.position, hl = o.L / 2;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i); const y = p.getY(i), z = p.getZ(i);
      if (y > o.belt) x *= 1 - o.tum * Math.min(1, (y - o.belt) / (o.top - o.belt));
      const a = Math.abs(z) / hl, c0 = z < 0 ? o.nose || .74 : o.tailC || .8; if (a > c0) { const t = Math.min(1, (a - c0) / (1.02 - c0)); x *= 1 - (z < 0 ? o.nr || .26 : o.tr || .2) * t * t; }
      if (o.hood && z < 0 && y > o.belt - .25) { const t = Math.min(1, Math.max(0, (Math.abs(x) - o.W * .3) / (o.W * .2))); p.setY(i, y - o.hood * t * t * Math.min(1, (y - o.belt + .25) / .25)); }
      p.setX(i, x); }
    return g; };
  // smooth vertex normals across faces that meet at less than `deg`, keeping hard creases
  const smoothN = (g, deg = 40) => { const p = g.attributes.position, n = p.count, fn = new Float32Array(n * 3), cos = Math.cos(deg * Math.PI / 180);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); c.sub(b); a.sub(b); c.cross(a); const l = c.length() || 1; c.divideScalar(l);
      for (let k = 0; k < 3; k++) { fn[(i + k) * 3] = c.x; fn[(i + k) * 3 + 1] = c.y; fn[(i + k) * 3 + 2] = c.z; } }
    const map = new Map(), key = i => Math.round(p.getX(i) * 2e3) + "," + Math.round(p.getY(i) * 2e3) + "," + Math.round(p.getZ(i) * 2e3);
    for (let i = 0; i < n; i++) { const k = key(i); let l = map.get(k); if (!l) map.set(k, l = []); l.push(i); }
    const N = new Float32Array(n * 3);
    for (const l of map.values()) for (const i of l) { let x = 0, y = 0, z = 0;
      for (const j of l) { const d = fn[i * 3] * fn[j * 3] + fn[i * 3 + 1] * fn[j * 3 + 1] + fn[i * 3 + 2] * fn[j * 3 + 2]; if (d >= cos) { x += fn[j * 3]; y += fn[j * 3 + 1]; z += fn[j * 3 + 2]; } }
      const L = Math.hypot(x, y, z) || 1; N[i * 3] = x / L; N[i * 3 + 1] = y / L; N[i * 3 + 2] = z / L; }
    g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); return g; };
  // bake a list of [matName, geometry, matrix] into one geometry per material
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3();
  const mtx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(P3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S3.set(sx, sy, sz));
  const bake = parts => { const by = {};
    for (const [m, g0, mt] of parts) { let g = g0.index ? g0.toNonIndexed() : g0.clone(); if (!g.attributes.normal) g.computeVertexNormals(); if (mt) g.applyMatrix4(mt); (by[m] || (by[m] = [])).push(g); }
    const out = {}; for (const m in by) { let nv = 0; for (const g of by[m]) nv += g.attributes.position.count;
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3); let o = 0;
      for (const g of by[m]) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.computeBoundingSphere(); out[m] = g; }
    return out; };
  const BOX = {}, box = (w, h, d) => BOX[w + "," + h + "," + d] || (BOX[w + "," + h + "," + d] = new THREE.BoxGeometry(w, h, d));
  const RB = (w, h, d, r = .03) => { const k = "rb" + w + "," + h + "," + d + "," + r; if (BOX[k]) return BOX[k];   // small rounded box (lamps, mirrors)
    const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
    s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - .02, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -(d - .02) / 2); return (BOX[k] = smoothN(g.index ? g.toNonIndexed() : g, 50)); };

  // ---------- wheels: rounded tyre (lathe), alloy rim with spokes, hub ----------
  const WT = {};
  const wheelTpl = (r, spokes = 5) => { const k = r + "_" + spokes; if (WT[k]) return WT[k];
    const w = r * .62, ri = r * .64, h = w / 2;
    const pts = [[ri, -h], [r - .05, -h], [r - .015, -h + .025], [r, -h * .45], [r, h * .45], [r - .015, h - .025], [r - .05, h], [ri, h]].map(([a, b]) => V2(a, b));
    const ty = new THREE.LatheGeometry(pts, 22); ty.rotateZ(Math.PI / 2);
    const parts = [["tyre", ty, null]];
    const rim = new THREE.CylinderGeometry(ri, ri, w * .8, 22, 1, true); rim.rotateZ(Math.PI / 2); parts.push(["rim", rim, null]);
    const dish = new THREE.CircleGeometry(ri, 22); dish.rotateY(Math.PI / 2); parts.push(["hub", dish, mtx(w * .18)]);
    const lip = new THREE.RingGeometry(ri * .86, ri, 22, 1); lip.rotateY(Math.PI / 2); parts.push(["rim", lip, mtx(w * .38)]);
    for (let s = 0; s < spokes; s++) { const a = s * Math.PI * 2 / spokes;
      for (const da of [-.13, .13]) parts.push(["rim", box(.05, ri * .82, .055), mtx(w * .3, Math.cos(a + da) * ri * .45, Math.sin(a + da) * ri * .45, a + da, 0, 0)]); }
    const hub = new THREE.CylinderGeometry(ri * .22, ri * .26, .08, 12); hub.rotateZ(Math.PI / 2); parts.push(["rim", hub, mtx(w * .34)]);
    for (let s = 0; s < 5; s++) { const a = s * Math.PI * 2 / 5 + .3; parts.push(["hub", box(.02, .02, .02), mtx(w * .39, Math.cos(a) * ri * .14, Math.sin(a) * ri * .14)]); }
    return (WT[k] = bake(parts.map(([m, g, t]) => [m, m === "tyre" ? smoothN(g.index ? g.toNonIndexed() : g, 60) : g, t]))); };
  const addWheel = (grp, x, z, r, spokes) => { const t = wheelTpl(r, spokes), w = new THREE.Group(); w.position.set(x, r, z); w.scale.x = x < 0 ? -1 : 1;
    for (const m in t) { const o = new THREE.Mesh(t[m], MAT[m]()); o.castShadow = m === "tyre"; w.add(o); }
    grp.add(w); (grp.userData.wheels || (grp.userData.wheels = [])).push(w); return w; };

  // ---------- shared detail parts ----------
  // door seams, handles, mirrors, lamps, grille, plates, sills; o = { L, W, belt, wz:[front, rear], seams:[u..], handles:[u..], ... }
  const details = (P, o) => { const hw = o.W / 2;
    // z of the painted surface at height y on the nose (F) and on the tail (Rz), read off the side outline (+ bevel)
    const at = (y, front) => { const c = o.outline; let best = null; for (let i = 0; i < c.length - 1; i++) { const [u0, v0] = c[i], [u1, v1] = c[i + 1];
        if ((front ? u0 > .3 && u1 > .3 : u0 < -.3 && u1 < -.3) && (v0 - y) * (v1 - y) <= 0 && v0 !== v1) { const u = u0 + (u1 - u0) * (y - v0) / (v1 - v0); if (best === null || (front ? u > best : u < best)) best = u; } }
      return Math.abs(best === null ? (front ? o.L / 2 : -o.L / 2) : best) + o.bev; };
    const F = y => at(y, true), Rz = y => at(y, false);
    for (const s of [-1, 1]) {
      for (const u of o.seams) P.push(["trim", box(.012, o.belt - o.sill - .06, .012), mtx(s * (hw + .003), (o.belt + o.sill) / 2 - .02, -u)]);
      P.push(["trim", box(.012, .012, o.seams[0] - o.seams[o.seams.length - 1]), mtx(s * (hw + .003), o.belt - .05, -(o.seams[0] + o.seams[o.seams.length - 1]) / 2)]);
      for (const u of o.handles) P.push(["chrome", RB(.03, .035, .17, .012), mtx(s * (hw + .012), o.belt - .13, -u)]);
      // mirror on a stalk at the bottom of the A-pillar
      P.push(["dark", box(.12, .04, .06), mtx(s * (hw + .03), o.mirY - .06, -o.mirU)]);
      P.push(["paint", RB(.2, .12, .09, .035), mtx(s * (hw + .12), o.mirY, -o.mirU + .02, 0, s * .12, 0)]);
      P.push(["glass", box(.012, .09, .16), mtx(s * (hw + .17), o.mirY, -o.mirU + .07, 0, s * 1.4, 0)]);
      // black sill strip
      P.push(["dark", box(.03, .07, o.wb - .95), mtx(s * (hw - .01), o.sill + .035, -o.wc)]);
      // head lamps (wrap round the nose corners) with a small amber indicator, tail lamps wrapping the rear corners
      P.push(["head", RB(o.hlW, o.hlH, .1, .03), mtx(s * hw * .5, o.hlY, -F(o.hlY) + .035, -.15, s * -.18, 0)]);
      P.push(["amber", RB(.07, .035, .05, .012), mtx(s * (hw * .5 + o.hlW / 2 + .02), o.hlY - .01, -F(o.hlY) + .06, 0, s * -.5, 0)]);
      P.push(["tail", RB(o.tlW, o.tlH, .1, .03), mtx(s * hw * .52, o.tlY, Rz(o.tlY) - .035, 0, s * .15, 0)]);
      P.push(["dark", RB(.2, .08, .04, .02), mtx(s * hw * .62, o.fogY, -F(o.fogY) + .015)]);
    }
    // grille with chrome bars, lower intake, number plates, rear diffuser, boot garnish, exhaust
    P.push(["dark", RB(o.grW, o.grH, .08, .04), mtx(0, o.grY, -F(o.grY) + .025)]);
    for (let k = 0; k < 3; k++) { const y = o.grY - o.grH * .3 + k * o.grH * .3; P.push(["chrome", box(o.grW * .92, .012, .02), mtx(0, y, -F(o.grY) - .012)]); }
    P.push(["dark", RB(o.W * .56, .14, .06, .03), mtx(0, o.fogY, -F(o.fogY) + .02)]);
    P.push(["plate", box(.52, .12, .02), mtx(0, o.fogY + .02, -F(o.fogY + .02) - .012)]);
    P.push(["plate", box(.52, .12, .02), mtx(0, o.tlY - .2, Rz(o.tlY - .2) + .005)]);
    P.push(["chrome", box(o.W * .42, .03, .02), mtx(0, o.tlY, Rz(o.tlY) + .005)]);
    P.push(["dark", box(o.W * .7, .09, .05), mtx(0, o.sill + .02, Rz(o.sill + .04) - .01)]);
    const ex = new THREE.CylinderGeometry(.035, .035, .12, 8); ex.rotateX(Math.PI / 2); P.push(["trim", ex, mtx(.45, o.sill - .02, Rz(o.sill) - .03)]);
  };
  // windscreen / rear glass as a thin strip laid on the glasshouse slope
  // glass that follows the glasshouse curve between u0 and u1, lifted off the painted surface (bev = that surface's bevel)
  const screenC = (P, curve, u0, u1, w, bev, bendO) => { const lo = Math.min(u0, u1), hi = Math.max(u0, u1), c = curve.filter(([u]) => u >= lo && u <= hi);
    if (c.length < 2) return; const outer = [], inner = [];
    for (let i = 0; i < c.length; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; let tu = b[0] - a[0], tv = b[1] - a[1]; const l = Math.hypot(tu, tv) || 1; tu /= l; tv /= l;
      let nu = -tv, nv = tu; if (nv < 0) { nu = -nu; nv = -nv; }   // outward = upward side of the roof line
      outer.push([c[i][0] + nu * (bev + .014), c[i][1] + nv * (bev + .014)]); inner.push([c[i][0] + nu * (bev - .01), c[i][1] + nv * (bev - .01)]); }
    P.push(["glass", smoothN(bend(extrude(outer.concat(inner.reverse()), w, .012, 1), bendO), 50), null]); };
  const screen = (P, a, b, w, o, bendO) => { const du = b[0] - a[0], dv = b[1] - a[1], L = Math.hypot(du, dv), nu = -dv / L, nv = du / L, s = Math.sign(nv) || 1, off = .012 * s, t = .02 * s;
    const pts = [[a[0] + nu * off, a[1] + nv * off], [b[0] + nu * off, b[1] + nv * off], [b[0] + nu * (off + t), b[1] + nv * (off + t)], [a[0] + nu * (off + t), a[1] + nv * (off + t)]];
    P.push(["glass", smoothN(bend(extrude(pts, w, .015, 1), bendO), 50), null]); };

  // ---------- models ----------
  function sedanTpl(suv) {
    const W = suv ? 1.84 : 1.74, L = suv ? 4.6 : 4.45, r = suv ? .36 : .32, wf = suv ? 1.38 : 1.34, wr = suv ? -1.36 : -1.32, sill = suv ? .34 : .26, belt = suv ? 1.08 : .92, top = suv ? 1.7 : 1.42;
    const B = { L, W, belt, top, tum: suv ? .14 : .2, hood: suv ? .02 : .03, nr: suv ? .2 : .26, tr: suv ? .1 : .12, nose: suv ? .8 : .74, tailC: suv ? .88 : .84 };
    const upper = suv
      ? smooth([[-2.27, sill + .04], [-2.31, .62], [-2.3, .92], [-2.22, 1.12], [-1.7, 1.14], [0, 1.12], [.9, 1.1], [1.45, 1.04], [2.05, .94], [2.27, .8], [2.31, .6], [2.26, sill + .04]], 4)
      : smooth([[-2.2, sill + .04], [-2.25, .55], [-2.22, .8], [-2.1, .93], [-1.75, .97], [-1.5, .98], [0, .93], [.9, .9], [1.4, .86], [1.95, .76], [2.2, .63], [2.25, .48], [2.2, sill + .04]], 4);
    // closed outline: the top runs rear→front, then the bottom edge front→rear over both wheel arches
    const bodyPts = upper.concat([[wf + r + .16, sill]], arch(wf, r, r + .16).map(([u, v]) => [u, Math.max(v, sill)]), [[wf - r - .16, sill]],
      [[wr + r + .16, sill]], arch(wr, r, r + .16).map(([u, v]) => [u, Math.max(v, sill)]), [[wr - r - .16, sill]]);
    const P = [];
    P.push(["paint", smoothN(bend(extrude(bodyPts, W, .09, 3), B), 38), null]);
    // glasshouse frame (body colour) and roof
    const gh = suv ? smooth([[1.02, belt - .04], [.55, 1.42], [.2, 1.66], [-.6, 1.71], [-1.7, 1.7], [-2.08, 1.62], [-2.2, 1.3], [-2.22, belt - .04]], 4)
                   : smooth([[.92, belt - .04], [.4, 1.22], [.02, 1.38], [-.5, 1.43], [-.98, 1.4], [-1.38, 1.2], [-1.66, belt]], 4);
    const ghW = W - .14;
    P.push(["paint", smoothN(bend(extrude(gh, ghW, .07, 3), B), 38), null]);
    // side windows (pushed out through the frame a little): front door glass, rear door glass, quarter glass on the SUV
    const win = suv ? [[[.86, belt + .02], [.5, 1.38], [.2, 1.58], [-.32, 1.62], [-.32, belt + .02]], [[-.44, belt + .02], [-.44, 1.62], [-1.32, 1.62], [-1.32, belt + .02]], [[-1.44, belt + .02], [-1.44, 1.62], [-1.92, 1.6], [-2.08, 1.42], [-2.1, belt + .02]]]
                    : [[[.78, belt + .03], [.36, 1.2], [.02, 1.33], [-.36, 1.36], [-.36, belt + .03]], [[-.48, belt + .03], [-.48, 1.36], [-.92, 1.35], [-1.28, 1.17], [-1.48, belt + .03]]];
    for (const w of win) P.push(["glass", smoothN(bend(extrude(w, ghW + .03, .02, 1), B), 50), null]);
    // windscreen and rear glass
    if (suv) { screenC(P, gh, .2, .98, ghW - .2, .07, B); screenC(P, gh, -2.215, -2.0, ghW - .22, .07, B); }
    else { screenC(P, gh, .03, .9, ghW - .18, .07, B); screenC(P, gh, -1.64, -1.0, ghW - .22, .07, B); }
    if (suv) for (const s of [-1, 1]) P.push(["chrome", box(.04, .04, 1.9), mtx(s * (ghW / 2 - .18), 1.74, .7)]);   // roof rails
    // black wheel-arch liners
    for (const u of [wf, wr]) { const ar = new THREE.CylinderGeometry(r + .08, r + .08, W - .3, 16, 1, true, Math.PI / 2 - 1.3, 2.6); ar.rotateZ(Math.PI / 2); P.push(["liner", ar, mtx(0, r, -u, 0, 0, 0)]); }
    details(P, { L, outline: upper, bev: .09, W, belt, sill, seams: suv ? [.98, -.38, -1.38] : [.88, -.42, -1.44], handles: suv ? [.1, -.98] : [.05, -.95], mirU: suv ? .9 : .78, mirY: belt + .06,
      wb: wf - wr, wc: (wf + wr) / 2, hlW: .38, hlH: suv ? .12 : .11, hlY: suv ? .86 : .66, tlW: suv ? .3 : .4, tlH: suv ? .22 : .13, tlY: suv ? .98 : .82, grW: suv ? .9 : .78, grH: suv ? .24 : .16, grY: suv ? .74 : .56, fogY: suv ? .5 : .42 });
    return { geo: bake(P), wheels: [[wf, r], [wr, r]], W };
  }
  function pickupTpl() {
    const W = 1.86, L = 5.3, r = .39, wf = 1.62, wr = -1.62, sill = .42, belt = 1.18, top = 1.86;
    const B = { L, W, belt, top, tum: .12, hood: .02, nr: .18, tr: .04, nose: .8, tailC: .96 };
    const upper = smooth([[-2.62, sill + .02], [-2.64, 1.16], [-2.58, 1.2], [-.72, 1.2], [.9, 1.2], [1.6, 1.16], [2.3, 1.08], [2.6, .92], [2.64, .62], [2.6, sill + .02]], 3);
    const bodyPts = upper.concat([[wf + r + .17, sill]], arch(wf, r, r + .17).map(([u, v]) => [u, Math.max(v, sill)]), [[wf - r - .17, sill]], [[wr + r + .17, sill]], arch(wr, r, r + .17).map(([u, v]) => [u, Math.max(v, sill)]), [[wr - r - .17, sill]]);
    const P = [];
    P.push(["paint", smoothN(bend(extrude(bodyPts, W, .08, 3), B), 38), null]);
    // cab
    const cab = smooth([[1.02, belt - .04], [.62, 1.62], [.38, 1.84], [-.5, 1.87], [-.72, 1.8], [-.76, belt - .04]], 4), cw = W - .12;
    P.push(["paint", smoothN(bend(extrude(cab, cw, .07, 3), B), 38), null]);
    for (const w of [[[.9, belt + .03], [.56, 1.6], [.36, 1.78], [-.02, 1.8], [-.02, belt + .03]], [[-.14, belt + .03], [-.14, 1.8], [-.6, 1.78], [-.64, belt + .03]]])
      P.push(["glass", smoothN(bend(extrude(w, cw + .03, .02, 1), B), 50), null]);
    screenC(P, cab, .38, 1.0, cw - .18, .07, B);
    P.push(["glass", box(cw - .3, .4, .03), mtx(0, 1.56, .85)]);
    // load bed: hollow tub (floor dark liner, side walls and tailgate in body colour)
    const bedL = 1.72, bz = 1.68;
    P.push(["trim", box(W - .2, .06, bedL), mtx(0, 1.23, bz)]);
    for (const s of [-1, 1]) { P.push(["paint", box(.06, .32, bedL + .05), mtx(s * (W / 2 - .03), 1.32, bz)]); P.push(["trim", box(.08, .04, bedL + .05), mtx(s * (W / 2 - .03), 1.49, bz)]); }
    P.push(["paint", box(W - .02, .34, .06), mtx(0, 1.32, bz + bedL / 2 + .02)]); P.push(["paint", box(W - .12, .3, .06), mtx(0, 1.33, bz - bedL / 2 - .02)]);
    P.push(["chrome", RB(.2, .05, .04, .015), mtx(0, 1.38, bz + bedL / 2 + .06)]);
    // sports bar behind the cab, side step, rear bumper with step
    for (const s of [-1, 1]) { const t = new THREE.CylinderGeometry(.03, .03, .5, 8); P.push(["chrome", t, mtx(s * .7, 1.72, .95, -.4, 0, 0)]); }
    P.push(["chrome", (() => { const t = new THREE.CylinderGeometry(.03, .03, 1.44, 8); t.rotateZ(Math.PI / 2); return t; })(), mtx(0, 1.94, 1.04)]);
    for (const s of [-1, 1]) P.push(["dark", box(.16, .04, 2.0), mtx(s * (W / 2 + .02), sill - .04, .1)]);
    P.push(["chrome", box(W - .1, .1, .14), mtx(0, .52, L / 2 + .02)]);
    for (const u of [wf, wr]) { const ar = new THREE.CylinderGeometry(r + .09, r + .09, W - .3, 16, 1, true, Math.PI / 2 - 1.3, 2.6); ar.rotateZ(Math.PI / 2); P.push(["liner", ar, mtx(0, r, -u)]); }
    for (const s of [-1, 1]) { const fl = new THREE.TorusGeometry(r + .12, .04, 5, 14, Math.PI); fl.rotateY(Math.PI / 2); P.push(["dark", fl, mtx(s * (W / 2 + .01), r, -wf)]); P.push(["dark", fl, mtx(s * (W / 2 + .01), r, -wr)]); }
    details(P, { L, outline: upper, bev: .08, W, belt, sill, seams: [1.0, -.08, -.78], handles: [.2, -.5], mirU: .92, mirY: belt + .08, wb: wf - wr - .9, wc: .45, hlW: .46, hlH: .12, hlY: .96, tlW: .14, tlH: .34, tlY: 1.18,
      grW: 1.0, grH: .3, grY: .82, fogY: .58 });
    return { geo: bake(P), wheels: [[wf, r], [wr, r]], W };
  }
  const build = (key, mk, col) => { const t = TPL[key] || (TPL[key] = mk()), g = new THREE.Group();
    for (const m in t.geo) { const o = new THREE.Mesh(t.geo[m], m === "paint" ? paint(col) : MAT[m]()); o.castShadow = m === "paint" || m === "glass"; o.receiveShadow = false; g.add(o); }
    for (const [u, r] of t.wheels) for (const s of [-1, 1]) addWheel(g, s * (t.W / 2 - .2), -u, r, key === "pk" ? 6 : 5);
    return g; };
  function sedan(col = 0xf2f2ee, opt = {}) { return opt.suv ? build("suv", () => sedanTpl(true), col) : build("sed", () => sedanTpl(false), col); }
  function pickup(col = 0xf2f2f0) { return build("pk", pickupTpl, col); }
  // legacy helper kept for callers that add a single wheel
  function wheel(g, x, z, r = .33) { return addWheel(g, x, z, r, 5); }
  return { sedan, pickup, paint, glass, chrome, wheel };
})();
