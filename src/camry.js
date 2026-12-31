/* (v238, ledat) Toyota Camry 79A-057.42 from ledat's Blender model (camry.glb / camry_glb.txt): same programme as the Ranger 79C-199.33 —
   leaves the office forecourt, drives Nguyễn Trọng Kỷ and the port road to the wharf, parks beside Chòi Taluy (one bay south of the Ranger)
   for 30 minutes, drives back, parks in the forecourt (one row in from the Ranger) for 5 minutes, and repeats. Shares OFFICE_LOT with the Ranger. */
function buildCamry79A() {
  const ntk = SITE.ntk.slice(0, -1), U = SITE.officeU, Nn = SITE.officeN, G = SITE.officeGate;
  const aOf = p => (p[0] - G[0]) * U[0] + (p[1] - G[1]) * U[1], iOf = p => (p[0] - G[0]) * Nn[0] + (p[1] - G[1]) * Nn[1];
  let ic = -8, best = 1e9; for (let i = 0; i < ntk.length - 1; i++) for (let t = 0; t <= 1; t += .02) { const a = ntk[i], b = ntk[i + 1], q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = Math.abs(aOf(q)); if (e < best) { best = e; ic = iOf(q); } }
  const ROUTE = roundCorners(SITE.ntk.slice(2, -1).concat(SITE.portRoad.slice(0, -1)), 14), LN = 2.9;
  const near = (L, p) => { let b = 1e9, bi = 0; L.forEach((q, i) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < b) { b = e; bi = i; } }); return bi; };
  const goL = offsetLine(ROUTE, LN), backL = offsetLine(ROUTE.slice().reverse(), LN);
  const go = goL.slice(near(goL, OFF(34, ic + LN)) + 1), back = backL.slice(0, near(backL, OFF(34, ic - LN)));
  // office: same entry loop as the Ranger, but it parks one row further in (i 24.3), nose to the gate
  const PI_ = 22.4;
  const officeIn = [OFF(34, ic - LN), OFF(20, ic - LN), OFF(13, -3), OFF(12.6, 2), OFF(12.9, 8), OFF(12.3, 14.5), OFF(11.75, 20), OFF(11.75, 23), OFF(11.75, 26.2)];
  const pRev = smoothPath([OFF(5, 15.6), OFF(6.2, 15.6), OFF(9.8, 17.2), OFF(11.75, 20.6), OFF(11.75, 23), OFF(11.75, 26.2)], 3);   // (v264, ledat) bay under the tree by the LED screen, nose in; backed along from its end (the bay) to its start
  const officeOut = [OFF(5, 15.6), OFF(7, 15.4), OFF(10.4, 13.6), OFF(12.7, 9.4), OFF(13.2, 4), OFF(13.2, -1), OFF(17, ic + LN), OFF(30, ic + LN)];
  // wharf: like the Ranger, but it parks 3.5 m south of it at (-44.5, -902.7), nose west
  const TA = [-44.5, -902.7];
  const wharfIn = [[-83.2, -899], [-82.2, -908.5], [-77, -914.5], [-46, -914.5], [-37, -912.5], [-34.5, -907.5], [-37.5, -903], TA];
  const wharfOut = [TA, [-50, -903.4], [-55, -906.3], [-62.5, -909], [-71.5, -909], [-76.4, -904], [-77.3, -894]];
  const pTo = smoothPath(officeOut.concat(go, wharfIn), 5), pBack = smoothPath(wharfOut.concat(back, officeIn), 5);
  const g = new THREE.Group(); g.userData.dyn = true; scene.add(g);
  const fb = CARS.sedan(0x0c0d10); g.add(fb);   // stand-in until the glb is in / far away
  const wheels = [], mats = [];
  const MT = { CM_SonDen: { metalness: .35, roughness: .25 }, CM_Chrome: { metalness: 1, roughness: .1 }, CM_MamBac: { metalness: .9, roughness: .25 } };
  let glbModel = null, glbAsked = false;
  const loadGlb = () => { try {
    const get = (url, type, ok, bad) => { const x = new XMLHttpRequest(); x.open("GET", url); x.responseType = type;
      x.onload = () => (x.status === 200 || (x.status === 0 && x.response)) ? ok(x.response) : bad(); x.onerror = bad; x.send(); };
    new Promise((res, rej) => get("camry.glb?v=238", "arraybuffer", res, () => get("camry_glb.txt?v=238", "text", t => { try { res(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)).buffer); } catch (e) { rej(e); } }, rej))).then(bin => { new THREE.GLTFLoader().parse(bin, "", gl => {
      const s = gl.scene;
      s.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(m => { if (!m || m.userData.cmTuned) return; m.userData.cmTuned = true; mats.push(m);
          if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB();
          if (m.map) { m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 4; m.map.needsUpdate = true; }   // the plates: the page renders without sRGB output
          if (m.transmission) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, .35); m.depthWrite = false; }
          if (m.opacity < 1) { m.transparent = true; m.depthWrite = false; }
          const T = MT[m.name]; if (T) Object.assign(m, T); else if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, .4);
          m.needsUpdate = true; }); });
      mergeGltfByMaterial(s, /^CM_(Banh|Bien(Sau|Truoc)$)/);   // the plates keep their UVs (merge drops them)
      s.traverse(o => { if (/^CM_Banh(Sau|Truoc)(Phai|Trai)$/.test(o.name)) { o.userData.sg = /Phai$/.test(o.name) ? -1 : 1; o.userData.r0 = o.rotation.y; wheels.push(o); } if (o.isMesh) o.castShadow = true; });
      const envUp = () => { if (!renderer) return setTimeout(envUp, 400);
        try { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const c2 = cv.getContext("2d"), gr = c2.createLinearGradient(0, 0, 0, 128);
          gr.addColorStop(0, "#9cc4ea"); gr.addColorStop(.42, "#eef4f8"); gr.addColorStop(.5, "#ffffff"); gr.addColorStop(.56, "#8d8a82"); gr.addColorStop(1, "#4a4842"); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 128);
          const eq = new THREE.CanvasTexture(cv); eq.mapping = THREE.EquirectangularReflectionMapping;
          const pmr = new THREE.PMREMGenerator(renderer), env = pmr.fromEquirectangular(eq).texture; pmr.dispose(); eq.dispose();
          for (const m of mats) if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = m.metalness > .5 ? 1 : .7; m.needsUpdate = true; } } catch (e) { console.warn("camry env", e); } };
      envUp();
      const w = new THREE.Group(); w.name = "Camry79A"; s.position.x = .05; w.add(s); w.rotation.y = Math.PI / 2;   // glTF +X (front) -> three -Z, axle centre on the origin
      g.add(w); fb.visible = false; glbModel = w;
    }, e => console.warn("camry glb", e)); }).catch(e => console.warn("camry glb", e));
  } catch (e) { console.warn("camry glb", e); } };
  anim.push(() => { if (!camera) return; const d = camera.position.distanceTo(g.position);
    if (!glbAsked && glbNear(d, 450)) { glbAsked = true; loadGlb(); }
    if (glbModel) { const nr = d < (isTouch ? 45 : 70); glbModel.visible = nr; fb.visible = !nr; } });
  const veh = { x: 0, z: 0, heading: 0, hl: 2.5, hw: .95, v: 0, hidden: false }; vehicles.push(veh);
  const WB = 2.775, drv = trafficCar(g, veh, WB), lot = window.OFFICE_LOT || (window.OFFICE_LOT = { owner: null });
  const PARK_WHARF = 1800, PARK_OFFICE = 300;
  const V = { st: "office", t0: 150, s: 0, v: 0 }; window.CAMRY79A = { V, veh, g, pTo, pBack, pRev };   // leaves ~2.5 min after the Ranger
  drv.place(pRev, pRev.total);
  let spin = 0; const roll = ds => { spin -= ds / .335; for (const w of wheels) w.rotation.z = spin * w.userData.sg; };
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
    if (V.st === "back" && lot.owner !== V && left < 114) { if (!lot.owner) lot.owner = V; else if (left < 96) want = 0; }   /* (v250) waits on the road before the gate turn, not in it (the v245 bays made the way in longer) */
    want = drv.ahead(P, V.s, want);
    if (V.st === "to" && lot.owner === V && aa > 45) lot.owner = null;
    V.v += clamp(want - V.v, -4 * dt, 1.6 * dt); V.s += V.v * dt; veh.v = V.v; roll(V.v * dt); drv.place(P, V.s);
    if (V.s >= P.total - .05) { V.s = P.total; V.v = 0;
      if (V.st === "to") { V.st = "wharf"; V.t0 = t + PARK_WHARF; } else { V.st = "office"; V.t0 = t + PARK_OFFICE; if (lot.owner === V) lot.owner = null; } }
  });
}
