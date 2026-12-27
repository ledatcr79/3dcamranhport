/* (v136) office cars keep to the right of the side driveway (in: a≈17.7, out: a≈20.2) and stay clear of the tree beds.
   (v132) more cars:
   - buildNTKCars(): cars and pickups driving both ways on Nguyễn Trọng Kỷ, keeping right, turning to / from the side streets.
     Each car shuttles between the far end of NTK and one side street; it appears / vanishes only at those far ends, out of sight.
   - buildOfficeCars(): two cars come along NTK, turn in at the office gate, up the side driveway to the back yard, back into a bay
     under the green canopy, stay a while, then pull out and leave the way they came (turning across to the far lane). */

/* shared driver: follows smooth paths, eases into bends, keeps behind anything in front (trucks, other cars, the player) */
/* (v169) two vehicles held up by each other for 7 s (car waiting on a motorbike that waits on the car): the first registered goes */
function standoff(v, o) { const n = performance.now(); return v._stl && n - v._stl > 7000 && o._stl && n - o._stl > 7000 && typeof o._why === "string" && o._why.replace(/rx$/, "") === "veh" + vehicles.indexOf(v) && vehicles.indexOf(v) < vehicles.indexOf(o); }
/* (v199) lane centre along a smooth path, for passRight(): s metres ahead of the car's centre at base */
function laneFn(P, base) { return s => { const a = P.at(base + s - .5), b = P.at(base + s + .5), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }; }
/* (v199) the stretch ahead allows overtaking: no sharp bend, not by the office gate or the port gate, not at the hidden far ends */
function passZone(P, s, len, lo, hi, extra) {
  if (s < lo || s + len > hi || P.bendSpeed(s, Math.min(60, len + 10), 99) < 9) return false;
  const og = OFF(12, 0);
  for (let d = 0; d <= len + 25; d += 5) { const q = P.at(s + d); if (Math.hypot(q[0] - og[0], q[1] - og[1]) < 45 || Math.hypot(q[0], q[1]) < 45) return false;
    if ((window.PASS_NO || []).some(n => Math.hypot(q[0] - n[0], q[1] - n[1]) < n[2])) return false; if (extra && !extra(q)) return false; }
  return true;
}
/* (v254) the three cars of the front yard (Ranger, Camry, CR-V) pass a neighbour that stands in its bay without stopping: their routes keep at least .75 m
   from the bays (checked), but the general safety margins made them wait there for minutes */
function atBay(v, o) { const on = q => { for (const k of ["RANGER79C", "CAMRY79A", "CRV79A"]) { const C = window[k]; if (C && C.veh === q) return C; } return null; }, B = on(o); return !!B && (B.V.st === "office" || B.V.st === "park") && !!on(v); }
function trafficCar(g, veh, WB) {
  const po = () => veh._po || { off: 0, look: 0, yaw: 0 };
  return {
    place(P, s, rev) { const q = P.pose(s, WB), o = po(); q.x += q.fz * o.off; q.z -= q.fx * o.off; const h = Math.atan2(q.fx, q.fz) + o.yaw;
      g.position.copy(V3(q.x, 0, q.z)); g.rotation.y = -h; veh.x = q.x; veh.z = q.z; veh.heading = h; return q; },
    ahead(P, s, want) {
      const L = laneFn(P, s), lk = po().look;
      for (let d = 0; d <= 26; d += 2) { const a = lk ? offPt(L(veh.hl + d), lk) : P.at(s + veh.hl + d); let hit = false, hitO = null;
        for (const o of vehicles) { if (o === veh || o.hidden || atBay(veh, o) || standoff(veh, o) || (o.x - veh.x) * Math.sin(veh.heading) + (o.z - veh.z) * Math.cos(veh.heading) <= 0) continue; const sn = Math.sin(o.heading), cs = Math.cos(o.heading), dx = a[0] - o.x, dz = a[1] - o.z;
          if (Math.sin(veh.heading) * sn + Math.cos(veh.heading) * cs < -.5 && d > 4) continue;
          if (Math.abs(dx * sn + dz * cs) < (o.hl || 3) + .5 && Math.abs(dx * cs - dz * sn) < (o.hw || 1) + 1) { hit = true; hitO = o; break; } }
        if (!hit && player.char && player.char.group.visible && Math.hypot(a[0] - player.x, a[1] - player.z) < 2.2) hit = true;   // stop for people on the road
        if (hit) { if (hitO) { veh._why = "veh" + vehicles.indexOf(hitO); veh._aw = 1; } return sweepYield(veh, Math.min(want, Math.max(0, (d - 3) * .7))); } }
      return sweepYield(veh, want); }
  };
}
const TRAFFIC_COLS = [0xf2f2ee, 0xc9ccce, 0x1d1f22, 0x8e949a, 0x9b1f24, 0x2b3f5c, 0xf2f2ee, 0x5a5f63];
const trafficModel = k => { const t = k % 4; return t === 1 ? { g: CARS.sedan(TRAFFIC_COLS[k % 8], { suv: true }), hl: 2.4, WB: 2.8 } : t === 3 ? { g: CARS.pickup(TRAFFIC_COLS[(k + 3) % 8]), hl: 2.7, WB: 3.25 } : { g: CARS.sedan(TRAFFIC_COLS[(k * 5) % 8]), hl: 2.3, WB: 2.7 }; };

function buildNTKCars() {
  const ntk = SITE.ntk.slice(0, -1);
  // nearest point on NTK to a side street's first point: returns the NTK polyline from the far end up to there
  const upTo = p => { let best = 1e9, bi = 0, bq = null;
    for (let i = 0; i < ntk.length - 1; i++) { const a = ntk[i], b = ntk[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2, 0, 1), q = [a[0] + dx * t, a[1] + dz * t], e = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (e < best) { best = e; bi = i; bq = q; } }
    return ntk.slice(0, bi + 1).concat([bq]); };
  const streets = [PL([[720, 290], [900, 262], [1100, 240]]), PL([[790, 410], [980, 420], [1150, 420]]), PL([[655, 200], [520, 250], [420, 280]])];
  const routes = streets.map((st, si) => { const c = upTo(st[0]).concat(st.slice(Math.hypot(st[0][0] - upTo(st[0]).slice(-1)[0][0], st[0][1] - upTo(st[0]).slice(-1)[0][1]) < 1 ? 1 : 0));
    const lane = si === 2 ? (q => laneLine(q)) : (q => offsetLine(q, 2.8));   // (v165) street-3 cars: densified lane stays parallel to NTK, clear of the median (the other two keep their tested turn paths)
    const go = smoothPath(lane(c), 9), back = smoothPath(lane(c.slice().reverse()), 9);
    // (v210) the junction with NTK: a car turns through it at a time (the two cars of a street used to meet there sideways and lock up NTK by Quán cơm Ba Lành)
    const J = upTo(st[0]).slice(-1)[0], sOf = P => { let b = 1e9, bs = 0; for (let x = 0; x <= P.total; x += 1) { const q = P.at(x), e = Math.hypot(q[0] - J[0], q[1] - J[1]); if (e < b) { b = e; bs = x; } } return bs; };
    return { go, back, hideA: 55, hideB: 28, J, sJ: [sOf(go), sOf(back)], lock: null }; });
  const N = 6;
  for (let k = 0; k < N; k++) {
    const m = trafficModel(k + 2), g = m.g; g.visible = false; g.userData.dyn = true; scene.add(g);
    const veh = { x: 0, z: 0, heading: 0, hl: m.hl, hw: 1, v: 0, hidden: true }; vehicles.push(veh);
    const drv = trafficCar(g, veh, m.WB), R = routes[k % routes.length];
    // even cars start at the far end of NTK heading for their street, odd cars start in the street heading out
    const V = { dir: k % 2, t0: 4 + k * 17, s: 0, v: 0, run: false };
    anim.push((t, dt) => {
      dt = Math.min(dt || .016, .1);
      if (!V.run) { veh.hidden = true; if (t < V.t0) return; V.run = true; V.s = 0; V.v = 9; }
      const P = V.dir ? R.back : R.go, hA = V.dir ? R.hideB : R.hideA, hB = V.dir ? R.hideA : R.hideB;
      let want = Math.min(11.5 - (k % 3) * .8, P.bendSpeed(V.s, 28, 11.5));
      veh.v = V.v; veh._po = passRight(veh, laneFn(P, V.s), want, len => passZone(P, V.s, len, hA + 5, P.total - hB - 10), dt);   // (v199) vượt phải
      want = drv.ahead(P, V.s, want);
      // (v210) junction: wait short of the turn while the other car of this street is turning, or while traffic is about to cross the junction
      const sJ = R.sJ[V.dir], z0 = sJ - 18, z1 = sJ + 14, stopAt = z0 - 2 - veh.hl;
      if (V.s >= z0 && V.s <= z1) { if (R.lock === null) R.lock = k; }
      else if (R.lock === k && (V.s > z1 || V.s < stopAt - 1.5)) R.lock = null;
      if (V.s < z0 && V.s > stopAt - 30) {
        let wait = R.lock !== null && R.lock !== k;
        if (!wait && (V.jw || 0) < 6) for (const o of vehicles) { if (o === veh || o.hidden || (o.v || 0) < 1.5 || Math.cos(o.heading - veh.heading) > .5) continue;
          const dx = R.J[0] - o.x, dz = R.J[1] - o.z, d = Math.hypot(dx, dz); if (d < 4 || d > 24) continue;
          if ((Math.sin(o.heading) * dx + Math.cos(o.heading) * dz) / d > .6) { wait = true; V.jw = (V.jw || 0) + dt; break; } }
        if (wait) { want = Math.min(want, Math.max(0, (stopAt - V.s) * .6)); veh._why = "junction"; } else if (R.lock === null && V.s > stopAt - 1) R.lock = k;
      } else V.jw = 0;
      V.v += clamp(want - V.v, -5 * dt, 1.8 * dt); V.s += V.v * dt;
      const vis = V.s > hA && V.s < P.total - hB; g.visible = vis; veh.hidden = !vis; veh.v = V.v; drv.place(P, V.s);
      if (V.s >= P.total - .05) { if (R.lock === k) R.lock = null; V.run = false; V.dir = 1 - V.dir; V.t0 = t + 10 + ((k * 13) % 7) * 4; g.visible = false; veh.hidden = true; }
    });
    // spread the first cars along their routes so NTK isn't empty at the start
    if (k < 3) { V.run = true; V.s = 60 + k * 70; V.v = 8; }
  }
}


/* (v213, ledat) Honda CR-V 79A-286.65 (Blender model, crv_glb.txt = base64 of the glb): drives in from Nguyễn Trọng Kỷ through the office gate, parks nose-in
   on the right of the forecourt in one row with the Ranger and the Camry (v254, ledat; before: under the LED screen, OFF(9.8, 25.6)), stays while "at work",
   backs out, turns and drives off down NTK. Shares the one-car driveway lock with the other office cars. */
function buildCRV79A() {
  const ntk = SITE.ntk.slice(0, -1), U = SITE.officeU, Nn = SITE.officeN, G = SITE.officeGate;
  const aOf = p => (p[0] - G[0]) * U[0] + (p[1] - G[1]) * U[1], iOf = p => (p[0] - G[0]) * Nn[0] + (p[1] - G[1]) * Nn[1];
  let ic = -8, best = 1e9; for (let i = 0; i < ntk.length - 1; i++) for (let t = 0; t <= 1; t += .02) { const a = ntk[i], b = ntk[i + 1], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = Math.abs(aOf(q)); if (e < best) { best = e; ic = iOf(q); } }
  const inLane = offsetLine(ntk, 2.8).filter(p => aOf(p) < -30), outLane = offsetLine(ntk.slice().reverse(), 2.8).filter(p => aOf(p) < -30);
  const BA = -21.9, BI = 15.3;   // bay: third in the row, on the road side of the Ranger
  const pin = smoothPath(inLane.concat([OFF(-20, ic + 2.8), OFF(4, ic + 2.8), OFF(12.2, -3), OFF(13.15, 1.5), OFF(11.6, 7), OFF(6, 10.8), OFF(-4, 12), OFF(-12, 13.1), OFF(-17, 14.7), OFF(BA + 2.5, BI), OFF(BA, BI)]), 4);
  const prev = smoothPath([OFF(-11.6, 20), OFF(-11.6, 18.9), OFF(-12.9, 16.4), OFF(-15.8, BI), OFF(-18.4, BI), OFF(BA, BI)], 3);   // backed along from its end (the bay) to its start
  const pout = smoothPath([OFF(-11.6, 20), OFF(-11.6, 18.6), OFF(-10.1, 15.4), OFF(-6.6, 13.9), OFF(2, 12.8), OFF(9, 10.6), OFF(13, 6), OFF(14.2, 2), OFF(14.2, -2), OFF(8, ic - 2.8), OFF(-20, ic - 2.8)].concat(outLane), 5);
  const g = new THREE.Group(); g.visible = false; g.userData.dyn = true; scene.add(g);
  const fb = CARS.sedan(0xf2f2f0, { suv: true }); g.add(fb);   // stand-in until the glb is in
  const wheels = [], mats = [];
  const CRV_MAT = {   // (v215) per-material look for the web (no Blender shaders here)
    Son_Trang_Ngoc: { metalness: 0, roughness: .32 }, Chrome: { color: 0xe8eaee, metalness: 1, roughness: .12 }, Bac_Nhom: { color: 0xc4c8cc, metalness: 1, roughness: .3 },
    Mam_Phay_Xuoc: { color: 0xd6d8dc, metalness: 1, roughness: .22 }, Mam_Xam_Dam: { color: 0x2a2d31, metalness: .5, roughness: .35 }, Den_Pha: { color: 0x9aa0a8, metalness: 1, roughness: .15 },
    Den_Lui_Trong: { color: 0xd8dade, metalness: .8, roughness: .1 }, Kinh_Toi: { color: 0x0e1216, metalness: .1, roughness: .06 }, Kinh_Den_Pha: { color: 0x15181c, metalness: .2, roughness: .06 },
    Luoi_To_Ong: { color: 0x101112, metalness: 0, roughness: .55 }, Nhua_Den: { color: 0x1c1d1f, metalness: 0, roughness: .6 }, Nhua_Den_Bong: { color: 0x0d0e10, metalness: 0, roughness: .18 },
    Luoi_Den_Bong: { color: 0x0b0c0d, metalness: .1, roughness: .2 }, Nhua_Bac: { color: 0x9da2a6, metalness: .3, roughness: .4 }, Lop_Cao_Su: { color: 0x161616, metalness: 0, roughness: .85 },
    Dia_Phanh_Mat: { metalness: .8, roughness: .45 }, Nen_Bien_So: { metalness: 0, roughness: .4 } };
  let glbModel = null, glbAsked = false;
  const loadGlb = () => { try {
    /* (v224) the website ships the binary crv.glb (smaller); the claude.ai page has the base64 text copy */
    fetch("crv.glb?v=224").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => fetch("crv_glb.txt?v=224").then(r => r.text()).then(b64 => Uint8Array.from(atob(b64.trim()), c => c.charCodeAt(0)).buffer)).then(bin => { new THREE.GLTFLoader().parse(bin, "", gl => {
      const s = gl.scene;
      s.traverse(o => {
        if (/^CRV_79A28665_Root/.test(o.name)) o.position.set(0, 0, 0);
        if (/^Banh_(Truoc|Sau)_(Trai|Phai)$/.test(o.name)) wheels.push(o);
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        // (v215) plate image came out mirrored: flip the plate's own UVs left-right inside their range (the texture is left alone)
        if (ms.some(m => m && m.name === "Nen_Bien_So") && o.geometry.attributes.uv && !o.geometry.userData.flipU) {
          const uv = o.geometry.attributes.uv; let lo = 1e9, hi = -1e9; for (let k = 0; k < uv.count; k++) { const u = uv.getX(k); lo = Math.min(lo, u); hi = Math.max(hi, u); }
          for (let k = 0; k < uv.count; k++) uv.setX(k, lo + hi - uv.getX(k)); uv.needsUpdate = true; o.geometry.userData.flipU = true; }
        ms.forEach(m => { if (!m || m.userData.crvTuned) return; m.userData.crvTuned = true; m.userData.dyn = true; mats.push(m);
          // the site renders with linear output: show the Blender colours as authored (sRGB), not darkened
          if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB();
          if (m.map) { m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 8; m.map.needsUpdate = true; }
          const T = CRV_MAT[m.name]; if (T) for (const k in T) { if (k === "color") m.color.setHex(T.color); else m[k] = T[k]; }
          if (m.metalness === undefined) return;
          if (!T || T.metalness === undefined) m.metalness = Math.min(m.metalness, .2);
          m.needsUpdate = true; }); });
      // studio-like reflections for paint, glass and chrome: a sky/horizon/ground gradient turned into an environment map once the renderer exists
      const envUp = () => { if (!renderer) return setTimeout(envUp, 400);
        try { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const c2 = cv.getContext("2d"), gr = c2.createLinearGradient(0, 0, 0, 128);
          gr.addColorStop(0, "#9cc4ea"); gr.addColorStop(.42, "#eef4f8"); gr.addColorStop(.5, "#ffffff"); gr.addColorStop(.56, "#8d8a82"); gr.addColorStop(1, "#4a4842"); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 128);
          c2.fillStyle = "rgba(255,255,255,.9)"; c2.fillRect(40, 20, 50, 14); c2.fillRect(150, 26, 70, 10);
          const eq = new THREE.CanvasTexture(cv); eq.mapping = THREE.EquirectangularReflectionMapping;
          const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(eq).texture; pm.dispose(); eq.dispose();
          for (const m of mats) if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = m.metalness > .5 ? 1.0 : .55; m.needsUpdate = true; } } catch (e) { console.warn("crv env", e); } };
      envUp();
      s.rotation.y = Math.PI / 2;   // Blender +X (front) -> three -Z, like the CARS models
      g.add(s); fb.visible = false; glbModel = s;
    }, e => console.warn("crv glb", e)); }).catch(e => console.warn("crv glb", e));
  } catch (e) { console.warn("crv glb", e); } };
  // (v224) the detailed model loads only when the camera first comes within 450 m, and is drawn only up close; further away the light stand-in shows
  anim.push(() => { if (!camera) return; const d = camera.position.distanceTo(g.position);
    if (!glbAsked && glbNear(d, 450)) { glbAsked = true; loadGlb(); }
    if (glbModel) { const near = d < (isTouch ? 45 : 70); glbModel.visible = near; fb.visible = !near; } });
  const veh = { x: 0, z: 0, heading: 0, hl: 2.3, hw: .95, v: 0, hidden: true }; vehicles.push(veh);
  const WB = 2.66, drv = trafficCar(g, veh, WB), lot = window.OFFICE_LOT || { owner: null };
  const V = { st: "wait", t0: 6, s: 0, v: 0 }; window.CRV79A = { V, veh, g, pin, prev, pout };
  let spin = 0; const roll = ds => { spin -= ds / .37; for (const w of wheels) w.rotation.z = spin; };
  anim.push((t, dt) => {
    dt = Math.min(dt || .016, .1);
    if (V.st === "wait") { veh.hidden = true; g.visible = false; if (t > V.t0 && lot.owner && lot.owner !== V) V.t0 = t + 6;
      if (t > V.t0) { lot.owner = V; V.st = "in"; V.s = 0; V.v = 9; drv.place(pin, 0); } return; }
    if (V.st === "park") { veh.v = 0; if (t > V.t0 && ((lot.owner && lot.owner !== V) || window.BIKE_YARD)) V.t0 = t + 5;
      if (t > V.t0) { lot.owner = V; V.st = "back"; V.s = prev.total; V.v = 0; } return; }
    if (V.st === "back") { V.v += clamp(Math.min(1.4, .3 + (prev.total - V.s) * .5, .2 + V.s * .5) - V.v, -3 * dt, 1.1 * dt); V.s -= V.v * dt; roll(-V.v * dt);
      if (V.s <= 0) { V.s = 0; V.v = 0; V.st = "out"; } drv.place(prev, V.s); veh.v = V.v; return; }
    const P = V.st === "in" ? pin : pout, q = P.at(V.s), ii = iOf(q), aa = aOf(q), inside = ii > -1 && aa > -22 && aa < 40, left = P.total - V.s;
    const atGate = aa > -2 && aa < 28 && ii > -9 && ii < 9;
    let want = Math.min(atGate ? 2.0 : inside ? 3.6 : 11, P.bendSpeed(V.s, 22, inside ? 3.6 : 11), V.st === "in" ? .3 + left * .45 : 99, V.st === "out" ? .8 + V.s * .5 : 99);
    want = drv.ahead(P, V.s, want);
    if (V.st === "out" && aa < -25 && lot.owner === V) lot.owner = null;
    const vis = V.st === "in" ? V.s > 55 : V.s < P.total - 55; g.visible = vis; veh.hidden = !vis;
    V.v += clamp(want - V.v, -4 * dt, 1.6 * dt); V.s += V.v * dt; veh.v = V.v; roll(V.v * dt); drv.place(P, V.s);
    if (V.s >= P.total - .05) {
      if (V.st === "in") { V.s = P.total; V.v = 0; V.st = "park"; V.t0 = t + 75; if (lot.owner === V) lot.owner = null; }   // at work for a while
      else { V.st = "wait"; g.visible = false; veh.hidden = true; V.t0 = t + 40; }
    }
  });
}

function buildOfficeCars() {
  const ntk = SITE.ntk.slice(0, -1), U = SITE.officeU, Nn = SITE.officeN, G = SITE.officeGate;
  const aOf = p => (p[0] - G[0]) * U[0] + (p[1] - G[1]) * U[1], iOf = p => (p[0] - G[0]) * Nn[0] + (p[1] - G[1]) * Nn[1];
  // road centre line offset (inward coordinate) in front of the gate
  let ic = -8, best = 1e9; for (let i = 0; i < ntk.length - 1; i++) for (let t = 0; t <= 1; t += .02) { const a = ntk[i], b = ntk[i + 1], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = Math.abs(aOf(q)); if (e < best) { best = e; ic = iOf(q); } }
  // office on the right when driving +along, so the lane in is at ic + 2.8 (toward the office), the lane out at ic - 2.8
  // NTK runs from its far end toward +along (the port), so its right-hand lane passes the gate: inLane far→gate, outLane gate→far
  const inLane = offsetLine(ntk, 2.8).filter(p => aOf(p) < -30), outLane = offsetLine(ntk.slice().reverse(), 2.8).filter(p => aOf(p) < -30);
  const bays = [[-11.0, 88.0], [-6.2, 88.0]];   /* (v202) cụm sân sau dời 6.6 m sát tường rào */   /* (v200) carport rows moved back 7.9 m (ảnh Google Map) */   // (v140) between the vault posts (posts at a = -6.8, -2, 2.8)
  const defs = [[0xf4f4f2, "suv", 0], [0x9b1f24, "sed", 1]];
  const lot = window.OFFICE_LOT = { owner: null };   // one car at a time on the narrow driveway (no head-on meetings)
  defs.forEach(([col, kind, k]) => {
    const g = kind === "suv" ? CARS.sedan(col, { suv: true }) : CARS.sedan(col); g.visible = false; g.userData.dyn = true; scene.add(g);
    const veh = { x: 0, z: 0, heading: 0, hl: 2.4, hw: 1, v: 0, hidden: true }; vehicles.push(veh); (window.OFFICE_CARS = window.OFFICE_CARS || []).push({ veh, V: null });
    const WB = 2.8, drv = trafficCar(g, veh, WB), [ba, bi] = bays[k];
    const pin = smoothPath(inLane.concat([OFF(-20, ic + 2.8), OFF(4, ic + 2.8), OFF(12.2, -3), OFF(13.15, 1.5), OFF(14.2, 8), OFF(17.7, 14),   /* (v154, ledat) through the middle of the gate (pillars at a 8 and 18.3) */ OFF(17.7, 40), OFF(17.4, 56), OFF(15.6, 64), OFF(14.6, 71), OFF(11, 77.8), OFF(ba - 1.6, 81.1), OFF(ba - 6.2, 82.1)]), 5);
    const prev = smoothPath([OFF(ba, bi), OFF(ba, bi - 3), OFF(ba - 1.8, 82.3), OFF(ba - 6.2, 82.1)], 3);   // the car reverses along this from its end into the bay
    const pout = smoothPath([OFF(ba, bi), OFF(ba, bi - 3.2), OFF(ba + 3, 82.3), OFF(8, 82.9), OFF(13.2, 79.7), OFF(16.8, 71), OFF(18.8, 60), OFF(20.2, 50), OFF(20.2, 16), OFF(17.6, 7), OFF(14.8, 2), OFF(14.2, -2), OFF(8, ic - 2.8), OFF(-20, ic - 2.8)].concat(outLane), 5);
    const V = { st: "wait", t0: 20 + k * 45, s: 0, v: 0 }; window.OFFICE_CARS[k].V = V; Object.assign(window.OFFICE_CARS[k], { pin, pout, prev });
    anim.push((t, dt) => {
      dt = Math.min(dt || .016, .1);
      if (V.st === "wait") { veh.hidden = true; if (t > V.t0 && lot.owner && lot.owner !== V) V.t0 = t + 6; if (t > V.t0) { lot.owner = V; V.st = "in"; V.s = 0; V.v = 9; drv.place(pin, 0); } return; }
      if (V.st === "park") { if (t > V.t0 && ((lot.owner && lot.owner !== V) || window.BIKE_YARD)) V.t0 = t + 5;   /* (v155) wait while the motorbike crosses the yard */ if (t > V.t0) { lot.owner = V; V.st = "out"; V.s = 0; V.v = 0; } return; }
      if (V.st === "back") { V.v += clamp(Math.min(1.5, .3 + V.s * .45) - V.v, -3 * dt, 1.2 * dt); V.s -= V.v * dt;
        if (V.s <= 0) { V.s = 0; V.v = 0; V.st = "park"; V.t0 = t + 40 + k * 15; if (lot.owner === V) lot.owner = null; } drv.place(prev, V.s); return; }
      const P = V.st === "in" ? pin : pout, q = P.at(V.s), ii = iOf(q), aa = aOf(q), inside = ii > -1 && aa > -22 && aa < 40, left = P.total - V.s;
      const atGate = aa > -2 && aa < 28 && ii > -9 && ii < 9;   // (v154, ledat) walking pace through the office gate
      let want = Math.min(atGate ? 2.0 : inside ? 4.2 : 11, P.bendSpeed(V.s, 22, inside ? 4.2 : 11), V.st === "in" ? .4 + left * .5 : 99, V.st === "out" ? .8 + V.s * .5 : 99);
      if (V.st === "in" && left < 57 && left > 48 && window.BIKE_YARD) want = 0;   /* (v200) bays 7.9 m further back */   // (v155) hold short of the back yard while the motorbike is in it
      want = drv.ahead(P, V.s, want);
      if (V.st === "out" && aa < -25 && lot.owner === V) lot.owner = null;   // (v199) well down the road, past the turn across the far lane: the driveway is free again (the next car turning in never meets it mid-turn)
      const vis = V.st === "in" ? V.s > 55 : V.s < P.total - 55; g.visible = vis; veh.hidden = !vis;
      V.v += clamp(want - V.v, -4 * dt, 1.6 * dt); V.s += V.v * dt; veh.v = V.v; drv.place(P, V.s);
      if (V.s >= P.total - .05) {
        if (V.st === "in") { V.st = "back"; V.s = prev.total; V.v = 0; }
        else { V.st = "wait"; g.visible = false; veh.hidden = true; V.t0 = t + 50 + k * 20; }
      }
    });
  });
}
