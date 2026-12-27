/* (v261, ledat) Two machines from ledat's 3D models take over the work of the drawn excavators and wheel loaders at the wharf and in the
   stone / sand yards beside it: jcb_xuc.glb = tracked excavator (L&T / JCB), jcb_vang.glb = yellow JCB backhoe loader.
   Models by iGauravRajput (Sketchfab), licence CC BY 4.0: keep the credit in "Giới thiệu" and in the README.
   Each model was one solid piece; mdl-tools/jcb.py cut it into parts, stored relative to their joints in metres, with a near and a far level.
   The rigs of port.js (VEH.excavatorRig, VEH.loaderRig) still run the show: the yards keep turning their joints, the new parts follow them.
   They are also the stand-in until the file is in. */
const JCB = (() => {
  const FILES = { xuc: "jcb_xuc", vang: "jcb_vang" }, store = {}, all = [];
  const parse = (key, bin) => new THREE.GLTFLoader().parse(bin, "", gl => {
    const parts = {}, mats = {};
    gl.scene.traverse(o => { if (!o.isMesh) return; const [, name, lv] = /^(.+)_([01])$/.exec(o.name) || []; if (!name) return;
      if (!mats[lv]) { const t = o.material.map; t.encoding = THREE.LinearEncoding; t.anisotropy = 4; mats[lv] = new THREE.MeshPhongMaterial({ map: t, side: THREE.DoubleSide, specular: 0x2a2a26, shininess: 28 }); }
      (parts[name] = parts[name] || [])[+lv] = { geo: o.geometry, mat: mats[lv] }; });
    const S = store[key]; S.parts = parts; S.wait.splice(0).forEach(f => f(parts));
  }, e => console.warn("jcb glb", key, e));
  const load = key => { const f = FILES[key];
    const get = (url, type, ok, bad) => { const x = new XMLHttpRequest(); x.open("GET", url); x.responseType = type; x.onload = () => (x.status === 200 || (x.status === 0 && x.response)) ? ok(x.response) : bad(); x.onerror = bad; x.send(); };
    const run = bin => { try { parse(key, bin); } catch (e) { console.warn("jcb glb", key, e); } };
    get(f + ".glb?v=261", "arraybuffer", run, () => get(f + "_glb.txt?v=261", "text", t => run(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)).buffer), () => console.warn("jcb glb", key, "missing"))); };
  // ready(parts) runs once, when the camera has come near a machine of this kind and the file is in
  const want = (key, ready) => { const S = store[key] || (store[key] = { wait: [], asked: false, parts: null }); if (S.parts) ready(S.parts); else S.wait.push(ready); return S; };
  const wp = new THREE.Vector3();

  /* one machine: hides the drawn rig (everything now inside root), adds the parts, picks the level of detail and calls drive() while in reach */
  const machine = (key, root, make) => {
    const old = root.children.slice(), M = { key, root, near: null, on: false }; all.push(M); let drive = null, sets = null;
    const S = want(key, parts => {
      const lv = [[], []], node = name => { const n = new THREE.Group(); n.name = "jcb_" + name;
        for (const k of [0, 1]) { const p = parts[name] && parts[name][k]; if (!p) continue; const m = new THREE.Mesh(p.geo, p.mat); m.castShadow = true; m.receiveShadow = !k; n.add(m); lv[k].push(m); } return n; };
      drive = make(node, lv); sets = lv; for (const o of old) o.visible = false; M.on = true; });
    anim.push((t, dt) => { if (!camera) return; root.getWorldPosition(wp); const d = camera.position.distanceTo(wp);
      if (!S.asked && glbNear(d, 420)) { S.asked = true; load(key); }
      if (!drive) return;
      const nr = d < (isTouch ? 38 : 75); if (nr !== M.near) { M.near = nr; sets[0].forEach(m => { m.visible = nr; }); sets[1].forEach(m => { m.visible = !nr; }); }
      if (d < 600 || !M.driven) { drive(t, dt); M.driven = true; } });
    return M;
  };

  /* ---------- tracked excavator. Side-view points of the model [forward, up], in its own units (1 = 8.5 m) ---------- */
  const X = { S: 8.5, o: [-.157, -.315], boom: [-.12, -.12], arm: [.40, .214], bucket: [.43, -.135], lb: [-.078, -.157], lr: [.063, .178], ab: [.135, .247], ar: [.437, .312], bb: [.474, .166], pin: [.487, -.097], lever: [.426, -.076], ear: [.461, -.165] };
  const sub = (a, b) => [(a[0] - b[0]) * X.S, (a[1] - b[1]) * X.S], rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (n, p, a) => { n.position.set(0, p[1], p[0]); n.rotation.x = -a; };        // a = angle above "forward"
  const excavator = E => machine("xuc", E.g, node => {
    const aB = angOf(X.boom, X.arm), aA = angOf(X.arm, X.bucket), inB = p => rot(sub(p, X.boom), -aB), inA = p => rot(sub(p, X.arm), -aA);
    const N = {}; for (const k of ["track", "house", "boom", "arm", "bucket", "liftB", "liftR", "armB", "armR", "bkB", "bkR", "lever", "link"]) N[k] = node(k);
    E.g.add(N.track, N.house); N.house.add(N.boom, N.liftB, N.liftR); N.boom.add(N.arm, N.armB, N.armR); N.arm.add(N.bucket, N.bkB, N.bkR, N.lever, N.link);
    const foot = sub(X.boom, X.o), LB = sub(X.lb, X.o), lr = inB(X.lr), ab = inB(X.ab), armP = inB(X.arm), arA = inA(X.ar), bb = inA(X.bb), lev = inA(X.lever), bkP = inA(X.bucket), ear0 = rot(sub(X.ear, X.bucket), -aA), pin0 = inA(X.pin);
    const lLev = dist(lev, pin0), lLink = dist(pin0, inA(X.ear));
    at(N.boom, foot, 0); at(N.arm, armP, 0); at(N.bucket, bkP, 0);
    // ram: barrel on a, rod end on b; the rod is drawn out of the barrel (its share of the drawn length grows)
    const ram = (B, R, a, b, len0, share) => { const w = angOf(a, b), D = dist(a, b); at(B, a, w); at(R, b, w); R.scale.z = Math.max(.04, (D - len0 * share) / (len0 * (1 - share))); };
    const L1 = dist(X.lb, X.lr) * X.S, L2 = dist(X.ab, X.ar) * X.S, L3 = dist(X.bb, X.pin) * X.S;
    const ld = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), E.ld.material); ld.scale.set(.5, .3, .42); ld.position.set(0, -.5, .62); N.bucket.add(ld);
    let last = "";
    return () => {
      const bm = -E.boom.rotation.x + .16, ar = -E.arm.rotation.x, bk = -E.bk.rotation.x - .95; ld.visible = E.ld.visible; if (ld.material !== E.ld.material) ld.material = E.ld.material;
      N.house.rotation.y = E.house.rotation.y;
      const key = bm.toFixed(4) + ar.toFixed(4) + bk.toFixed(4); if (key === last) return; last = key;
      N.boom.rotation.x = -bm; N.arm.rotation.x = -ar;
      ram(N.liftB, N.liftR, LB, add(foot, rot(lr, bm)), L1, .66);
      ram(N.armB, N.armR, ab, add(armP, rot(arA, ar)), L2, .6);
      // four-bar linkage of the bucket: ear on the bucket -> pin between link and lever; the bucket stops where the linkage would lock
      let q = bk, ear, D; for (let k = 0; k < 40; k++) { ear = add(bkP, rot(ear0, q)); D = dist(lev, ear); if (D < (lLev + lLink) * .985 && D > Math.abs(lLink - lLev) * 1.05) break; q += q > 0 ? -.05 : .05; }
      N.bucket.rotation.x = -q;
      const c = Math.max(-1, Math.min(1, (lLev * lLev + D * D - lLink * lLink) / (2 * lLev * D))), pin = add(lev, rot([lLev, 0], angOf(lev, ear) + Math.acos(c)));
      at(N.lever, lev, angOf(lev, pin)); at(N.link, pin, angOf(pin, ear)); ram(N.bkB, N.bkR, bb, pin, L3, .63);
    };
  });

  /* ---------- backhoe loader, front = -z, ground y 0. Side-view points [z, y] in model units (1 = 4 m) ---------- */
  const loader = L => machine("vang", L.g, (node, lv) => {
    const S = 4, N = {}, g = new THREE.Group(); g.position.z = -1.7; L.g.add(g);
    const P = { arm: [-.21, -.025], bucket: [-.703, -.397], cyl: [-.215, -.187], pin: [-.435, -.215], wf: [-.43, -.328], wr: [.087, -.295] }, Y0 = -.465;
    for (const k of ["body", "arm", "bucket", "cyl", "wfL", "wfR", "wrL", "wrR"]) N[k] = node(k);
    const put = (n, p, q = [0, Y0]) => n.position.set(0, (p[1] - q[1]) * S, (p[0] - q[0]) * S);
    g.add(N.body, N.arm, N.cyl); N.arm.add(N.bucket); put(N.arm, P.arm); put(N.bucket, P.bucket, P.arm); put(N.cyl, P.cyl);
    for (const k of ["wfL", "wfR", "wrL", "wrR"]) { put(N[k], P[k.slice(0, 2)]); g.add(N[k]); }
    // the arms hid open sides of the bonnet: close them with dark side panels; chrome rods come out of the lift rams
    const pan = new THREE.Shape(); [[-.44, -.055], [-.19, .008], [-.19, -.1], [-.42, -.185]].forEach(([z, y], k) => pan[k ? "lineTo" : "moveTo"](z * S, (y - Y0) * S));
    const pg = new THREE.ShapeGeometry(pan), pm = new THREE.MeshLambertMaterial({ color: 0x2a2b2d, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(pg, pm); m.rotation.y = -Math.PI / 2; m.position.x = s * .118 * S; N.body.add(m); }
    const rods = [-1, 1].map(s => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1, 8), new THREE.MeshPhongMaterial({ color: 0xc9ccd0, shininess: 80 })); r.position.x = s * .157 * S; N.body.add(r); lv[0].push(r); return r; });
    const ld = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), L.load.material); ld.scale.set(1.12, .36, .5); ld.position.set(0, .12, -.42); N.bucket.add(ld);
    const A0 = Math.atan2(P.bucket[1] - P.arm[1], P.arm[0] - P.bucket[0]), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
    const w0 = Math.atan2(P.pin[1] - P.cyl[1], P.cyl[0] - P.pin[0]), px = (P.arm[0] - P.pin[0]) * S, py = (P.pin[1] - P.arm[1]) * S;      // px forward, py up, from the arm pivot
    const Cf = -P.cyl[0] * S, Cy = (P.cyl[1] - Y0) * S, Af = -P.arm[0] * S, Ay = (P.arm[1] - Y0) * S;
    const pos = new THREE.Vector3().copy(L.g.position); let last = 9;
    return () => {
      const th = A0 + (L.boom.rotation.x + .55) * 1.23, r = th - A0, tilt = L.boom.rotation.x + L.bucket.rotation.x;    // same lift share as the drawn loader; this arm is shorter, so it swings higher
      ld.visible = L.load.visible; if (ld.material !== L.load.material) ld.material = L.load.material;
      N.arm.rotation.x = r; N.bucket.rotation.x = tilt - r;
      if (Math.abs(r - last) > 1e-4) { last = r; const f = Af + px * Math.cos(r) - py * Math.sin(r), y = Ay + px * Math.sin(r) + py * Math.cos(r), a = Math.atan2(y - Cy, f - Cf);
        N.cyl.rotation.x = a - w0; const b = [Cf + .8 * Math.cos(a), Cy + .8 * Math.sin(a)], len = Math.hypot(f - b[0], y - b[1]);
        for (const o of rods) { v.set(0, y - b[1], -(f - b[0])).normalize(); o.quaternion.setFromUnitVectors(up, v); o.scale.y = Math.max(.01, len); o.position.y = (y + b[1]) / 2; o.position.z = -(f + b[0]) / 2; } }
      const h = L.g.rotation.y, ds = -(L.g.position.x - pos.x) * Math.sin(h) - (L.g.position.z - pos.z) * Math.cos(h); pos.copy(L.g.position);
      if (Math.abs(ds) < 3) { N.wfL.rotation.x -= ds / .545; N.wfR.rotation.x = N.wfL.rotation.x; N.wrL.rotation.x -= ds / .68; N.wrR.rotation.x = N.wrL.rotation.x; }
    };
  });
  return { excavator, loader, store, load, all };
})();
