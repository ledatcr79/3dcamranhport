/* (v223, ledat) Ford Ranger 79C-199.33 from ledat's Blender model (ranger_glb.txt = base64 .glb): leaves the office, drives the port road to
   the wharf, parks beside Chòi Taluy for 30 minutes, drives back into the office forecourt, stays a few minutes, and repeats. */
function mergeGltfByMaterial(root, keep) {   // ~250 small meshes -> one mesh per material (draw calls), parts matching keep stay live
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map(), drop = [];
  root.traverse(o => { if (!o.isMesh) return; for (let p = o; p && p !== root; p = p.parent) if (keep.test(p.name)) return;
    const k = o.material; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); drop.push(o); });
  for (const o of drop) o.parent.remove(o);
  for (const [mat, list] of groups) {
    let nv = 0, ni = 0; for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const hasUV = list.every(o => o.geometry.attributes.uv), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = hasUV ? new Float32Array(nv * 2) : null, idx = new Uint32Array(ni); let vo = 0, io = 0;   // (v243) UVs kept when every part has them (printed panels)
    const v = new THREE.Vector3(), nm = new THREE.Matrix3(), M = new THREE.Matrix4();
    for (const o of list) { const gg = o.geometry, P = gg.attributes.position, N = gg.attributes.normal; M.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(M);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); pos.set([v.x, v.y, v.z], (vo + i) * 3);
        if (N) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (vo + i) * 3); }
        if (uv) { const U = gg.attributes.uv; uv[(vo + i) * 2] = U.getX(i); uv[(vo + i) * 2 + 1] = U.getY(i); } }
      if (gg.index) for (let i = 0; i < gg.index.count; i++) idx[io++] = gg.index.getX(i) + vo; else for (let i = 0; i < P.count; i++) idx[io++] = i + vo;
      vo += P.count; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); if (uv) geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere(); const mm = new THREE.Mesh(geo, mat); mm.castShadow = true; mm.name = "merged_" + (mat.name || ""); root.add(mm);
  }
}
function buildRanger79C() {
  const ntk = SITE.ntk.slice(0, -1), U = SITE.officeU, Nn = SITE.officeN, G = SITE.officeGate;
  const aOf = p => (p[0] - G[0]) * U[0] + (p[1] - G[1]) * U[1], iOf = p => (p[0] - G[0]) * Nn[0] + (p[1] - G[1]) * Nn[1];
  let ic = -8, best = 1e9; for (let i = 0; i < ntk.length - 1; i++) for (let t = 0; t <= 1; t += .02) { const a = ntk[i], b = ntk[i + 1], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = Math.abs(aOf(q)); if (e < best) { best = e; ic = iOf(q); } }
  const ROUTE = roundCorners(SITE.ntk.slice(2, -1).concat(SITE.portRoad.slice(0, -1)), 14), LN = 2.9;
  const near = (L, p) => { let b = 1e9, bi = 0; L.forEach((q, i) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < b) { b = e; bi = i; } }); return bi; };
  const goL = offsetLine(ROUTE, LN), backL = offsetLine(ROUTE.slice().reverse(), LN);
  const go = goL.slice(near(goL, OFF(34, ic + LN)) + 1), back = backL.slice(0, near(backL, OFF(34, ic - LN)));
  // office forecourt: in through the gate, a loop on the left of the yard, park nose to the gate; leave straight out to the right
  const officeIn = [OFF(34, ic - LN), OFF(20, ic - LN), OFF(13, -3), OFF(12.6, 2), OFF(12, 8), OFF(9, 14.5), OFF(7.1, 20.2), OFF(7.1, 23), OFF(7.1, 25.6)];   // (v254) turns inside the tree at along -31.6   // (v245) bays on the right of the forecourt: the lobby and its steps are at along -9
  const pRev = smoothPath([OFF(2, 15.2), OFF(3, 15.2), OFF(5.6, 16.8), OFF(7.1, 20), OFF(7.1, 23), OFF(7.1, 25.6)], 3);   // (v264, ledat) bay under the tree by the LED screen, nose in; backed along from its end (the bay) to its start
  const officeOut = [OFF(2, 15.2), OFF(4.5, 15.2), OFF(8.8, 13.9), OFF(12.2, 9.8), OFF(13.2, 4), OFF(13.2, -1), OFF(17, ic + LN), OFF(30, ic + LN)];
  // wharf: down the approach (southbound lane), left across under the conveyor, east, U-turn, park beside Chòi Taluy nose west; leave round the motorbikes
  const TA = [-45, -899.2];
  const wharfIn = [[-83.2, -899], [-82.2, -908.5], [-77, -914], [-46, -914], [-38, -911.5], [-36, -904], [-40, -899.3], TA];   // crosses under the conveyor gallery between its trestles (z -902 / -929)
  const wharfOut = [TA, [-49, -900.3], [-52, -903.4], [-56, -906.5], [-62.5, -909],   /* round the parked motorbikes (z -899.3..-901.1) */ [-71.5, -909], [-76.4, -904], [-77.3, -894]];
  const pTo = smoothPath(officeOut.concat(go, wharfIn), 5), pBack = smoothPath(wharfOut.concat(back, officeIn), 5);
  const g = new THREE.Group(); g.userData.dyn = true; scene.add(g);
  const fb = CARS.pickup(0x15171a); g.add(fb);   // stand-in until the glb is in
  const wheels = [], mats = [];
  const MT = { RG_Paint: { metalness: .35, roughness: .28 }, RG_Chrome: { metalness: 1, roughness: .12 }, RG_Rim: { metalness: .9, roughness: .3 }, RG_RubberTyre: { metalness: 0, roughness: .9 },
    RG_PlasticBlack: { metalness: 0, roughness: .6 }, RG_PlasticGloss: { metalness: .1, roughness: .2 }, RG_Grille: { metalness: .1, roughness: .35 } };
  let glbModel = null, glbAsked = false;
  const loadGlb = () => { try {
    /* (v224) the website ships the binary ranger.glb (smaller); the claude.ai page has the base64 text copy */
    fetch("ranger.glb?v=224").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => fetch("ranger_glb.txt?v=224").then(r => r.text()).then(b64 => Uint8Array.from(atob(b64.trim()), c => c.charCodeAt(0)).buffer)).then(bin => { new THREE.GLTFLoader().parse(bin, "", gl => {
      const s = gl.scene;
      s.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(m => { if (!m || m.userData.rgTuned) return; m.userData.rgTuned = true; mats.push(m);
          if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB();
          if (m.transmission) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, .35); m.depthWrite = false; }
          if (m.opacity < 1) { m.transparent = true; m.depthWrite = false; }
          const T = MT[m.name]; if (T) Object.assign(m, T); else if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, .3);
          if (/Plate(White)?$/.test(m.name)) m.color.setHex(0xf2f2ee);
          m.needsUpdate = true; }); });
      mergeGltfByMaterial(s, /^Wheel_/);
      s.traverse(o => { if (/^Wheel_(FL|FR|RL|RR)$/.test(o.name)) wheels.push(o); if (o.isMesh) o.castShadow = true; });
      // number plates 79C-199.33 (front + rear), drawn on top of the plain white plate panels
      const pt = canvasTex(256, 64, (c, w, h) => { c.fillStyle = "#f4f4f0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#111"; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6);
        c.fillStyle = "#111"; c.font = '700 44px "Be Vietnam Pro", "Segoe UI", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("79C-199.33", w / 2, h / 2 + 2, w - 20); });
      const pm = new THREE.MeshLambertMaterial({ map: pt });
      for (const [x, y, ry] of [[2.6, .752, Math.PI / 2], [-2.62, .72, -Math.PI / 2]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.52, .13), pm); pl.position.set(x, y, 0); pl.rotation.y = ry; pl.name = "plate"; s.add(pl); }
      const envUp = () => { if (!renderer) return setTimeout(envUp, 400);
        try { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const c2 = cv.getContext("2d"), gr = c2.createLinearGradient(0, 0, 0, 128);
          gr.addColorStop(0, "#9cc4ea"); gr.addColorStop(.42, "#eef4f8"); gr.addColorStop(.5, "#ffffff"); gr.addColorStop(.56, "#8d8a82"); gr.addColorStop(1, "#4a4842"); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 128);
          const eq = new THREE.CanvasTexture(cv); eq.mapping = THREE.EquirectangularReflectionMapping;
          const pmr = new THREE.PMREMGenerator(renderer), env = pmr.fromEquirectangular(eq).texture; pmr.dispose(); eq.dispose();
          for (const m of mats) if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = m.metalness > .5 ? 1 : .6; m.needsUpdate = true; } } catch (e) { console.warn("ranger env", e); } };
      envUp();
      const w = new THREE.Group(); w.name = "Ranger79C"; s.position.x = -.11; w.add(s); w.rotation.y = Math.PI / 2;   // glTF +X (front) -> three -Z, axle centre on the origin
      g.add(w); fb.visible = false; glbModel = w;
    }, e => console.warn("ranger glb", e)); }).catch(e => console.warn("ranger glb", e));
  } catch (e) { console.warn("ranger glb", e); } };
  // (v224) the detailed model loads only when the camera first comes within 450 m, and is drawn only up close; further away the light stand-in shows
  anim.push(() => { if (!camera) return; const d = camera.position.distanceTo(g.position);
    if (!glbAsked && glbNear(d, 450)) { glbAsked = true; loadGlb(); }
    if (glbModel) { const near = d < (isTouch ? 45 : 70); glbModel.visible = near; fb.visible = !near; } });
  const veh = { x: 0, z: 0, heading: 0, hl: 2.7, hw: 1, v: 0, hidden: false }; vehicles.push(veh);
  const WB = 3.27, drv = trafficCar(g, veh, WB), lot = window.OFFICE_LOT || { owner: null };
  const PARK_WHARF = 1800, PARK_OFFICE = 300;
  const V = { st: "office", t0: 12, s: 0, v: 0 }; window.RANGER79C = { V, veh, g, pTo, pBack, pRev };
  drv.place(pRev, pRev.total);
  let spin = 0; const roll = ds => { spin -= ds / .38; for (const w of wheels) w.rotation.z = spin; };
  anim.push((t, dt) => {
    dt = Math.min(dt || .016, .1);
    if (V.st === "office" || V.st === "wharf") { veh.v = 0;
      if (V.st === "office" && t > V.t0 && ((lot.owner && lot.owner !== V) || window.BIKE_YARD)) V.t0 = t + 5;
      if (t > V.t0) { if (V.st === "office") lot.owner = V; V.st = V.st === "office" ? "rev" : "back"; V.s = V.st === "rev" ? pRev.total : 0; V.v = 0; } return; }
    if (V.st === "rev") { V.v += clamp(Math.min(1.4, .3 + (pRev.total - V.s) * .5, .2 + V.s * .5) - V.v, -3 * dt, 1.1 * dt); V.s -= V.v * dt; roll(-V.v * dt);   // (v264) backs out of the bay, then drives off
      if (V.s <= 0) { V.s = 0; V.v = 0; V.st = "to"; } drv.place(pRev, V.s); veh.v = V.v; return; }
    const P = V.st === "to" ? pTo : pBack, q = P.at(V.s), ii = iOf(q), aa = aOf(q), left = P.total - V.s;
    const inside = ii > -1 && aa > -40 && aa < 40, atGate = aa > -2 && aa < 28 && ii > -9 && ii < 9, deck = q[1] < -893;
    let want = Math.min(atGate ? 2.2 : inside ? 3.8 : deck ? 4.5 : 11, P.bendSpeed(V.s, 22, inside ? 3.8 : 11), .4 + left * .5, .8 + V.s * .5);
    if (V.st === "back" && lot.owner !== V && left < 114) { if (!lot.owner) lot.owner = V; else if (left < 96) want = 0; }   /* (v250) waits on the road before the gate turn, not in it (the v245 bays made the way in longer) */   // the narrow office driveway: one car at a time
    want = drv.ahead(P, V.s, want);
    if (V.st === "to" && lot.owner === V && aa > 45) lot.owner = null;
    V.v += clamp(want - V.v, -4 * dt, 1.6 * dt); V.s += V.v * dt; veh.v = V.v; roll(V.v * dt); drv.place(P, V.s);
    if (V.s >= P.total - .05) { V.s = P.total; V.v = 0;
      if (V.st === "to") { V.st = "wharf"; V.t0 = t + PARK_WHARF; } else { V.st = "office"; V.t0 = t + PARK_OFFICE; if (lot.owner === V) lot.owner = null; } }
  });
}
