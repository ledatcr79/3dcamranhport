/* (v248, ledat) the two people who stroll in front of the office lobby: ledat's male and female models (static A-pose meshes, reduced and rigged with
   mdl-tools/rig.py -> walk_nam.glb / walk_nu.glb, or the base64 *_glb.txt copies on the claude.ai page).
   (v250, ledat) they now stand and talk to each other: option talk.
   A walker looks like a makeCharacter() object to the NPC code: { group, walker(speed, dt) }. The gait is keyed on measured walking joint angles; the
   cycle length follows from the leg geometry, so the feet do not slide, and the body height keeps the lower foot on the ground. */
const glbFile = (name, v) => new Promise((res, rej) => {
  const get = (url, type, ok, bad) => { const x = new XMLHttpRequest(); x.open("GET", url); x.responseType = type;
    x.onload = () => (x.status === 200 || (x.status === 0 && x.response)) ? ok(x.response) : bad(new Error(url)); x.onerror = () => bad(new Error(url)); x.send(); };
  get(name + ".glb?v=" + v, "arraybuffer", res, () => get(name + "_glb.txt?v=" + v, "text", t => { try { res(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)).buffer); } catch (e) { rej(e); } }, rej));
}).then(bin => new Promise((res, rej) => new THREE.GLTFLoader().parse(bin, "", g => res(g.scene), rej)));

const GAIT = (() => {   // degrees over one cycle, 0 = heel strike of that leg
  const curve = K => p => { p -= Math.floor(p); const n = K.length; let i = n - 1; while (i > 0 && K[i][0] > p) i--; if (K[0][0] > p) i = n - 1;
    const at = j => { const w = Math.floor(j / n), q = K[j - w * n]; return [q[0] + w, q[1]]; }, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), q = p < b[0] ? p + 1 : p, h = c[0] - b[0], t = (q - b[0]) / h;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m2; };
  return { hip: curve([[0, 25], [.1, 22], [.3, 5], [.5, -13], [.6, -7], [.74, 17], [.87, 28]]), knee: curve([[0, 4], [.13, 15], [.38, 5], [.5, 12], [.6, 36], [.72, 58], [.85, 27], [.95, 3]]),
    ankle: curve([[0, 2], [.08, -6], [.3, 6], [.45, 10], [.6, -15], [.72, -2], [.85, 3]]) };
})();
function makeWalker(file, height, o = {}) {
  const group = new THREE.Group(), body = new THREE.Group(); group.userData.dyn = true; group.add(body); body.rotation.y = Math.PI; body.scale.setScalar(height);   // the models face +z, the site's people face -z
  const c = { group, parts: {}, phase: 0, isWalker: true }, D = Math.PI / 180; let B = null, asked = false, mesh = null, hipY = 0, cyc = 1, ph = o.phase || 0, k = 0, t = 0; const rest = {};
  const leg = {};
  // sagittal position (y up, z forward) of the heel and the toe relative to the hip for the given joint angles
  const foot = (p, a) => { const L = leg, h = GAIT.hip(p) * D * a, s = h - GAIT.knee(p) * D * a, f = s + GAIT.ankle(p) * D * a, rot = (v, q) => [v[0] * Math.cos(q) + v[1] * Math.sin(q), v[1] * Math.cos(q) - v[0] * Math.sin(q)];
    const A = rot(L.th, h), S = rot(L.sh, s), y = A[0] + S[0], z = A[1] + S[1], he = rot(L.heel, f), to = rot(L.toe, f); return { y: Math.min(y + he[0], y + to[0]), z, heel: y + he[0], toe: y + to[0] }; };
  const load = () => glbFile(file, 248).then(s => {
    B = {}; s.traverse(q => { if (q.isBone) { B[q.name] = q; rest[q.name] = q.position.clone(); } if (q.isSkinnedMesh) mesh = q; });
    const src = mesh.material, m = new THREE.MeshPhongMaterial({ map: src.map, normalMap: src.normalMap, normalScale: new THREE.Vector2(.8, .8), shininess: 12, specular: 0x1c1c1c, emissive: 0xffffff, emissiveMap: src.map, emissiveIntensity: .16, skinning: true });
    m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 4; m.map.needsUpdate = true;   // the page renders without sRGB output
    mesh.material = m; mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false; body.add(s);
    hipY = rest.hips.y + rest.thighL.y; leg.th = [rest.shinL.y, rest.shinL.z]; leg.sh = [rest.footL.y, rest.footL.z]; const an = -(hipY + leg.th[0] + leg.sh[0]); leg.heel = [an, -.02]; leg.toe = [an, .075];
    cyc = (foot(.1, 1).z - foot(.4, 1).z) / .3 * height;   // metres per cycle, from the backward speed of the standing foot
    pose(0);
  }).catch(e => console.warn("walker glb", file, e));
  const pose = a => {
    const S = Math.sin(ph * 2 * Math.PI), C = Math.cos(ph * 2 * Math.PI), set = (n, x, y = 0, z = 0) => B[n].rotation.set(x * D, y * D, z * D), lo = o.lower || 17, br = Math.sin(t * 1.7) * (1 - a);
    for (const [s, p] of [["L", ph], ["R", ph + .5]]) { set("thigh" + s, -GAIT.hip(p) * a, 0, 0); set("shin" + s, GAIT.knee(p) * a); set("foot" + s, -GAIT.ankle(p) * a); }
    set("hips", 1.5 * a, C * -5 * a, S * 2.2 * a); set("spine", 1.5 * a, C * 3 * a, S * -1.6 * a); set("chest", br * .7, C * 6 * a, S * -.8 * a); set("head", -2 * a - br * .5, C * -4 * a + Math.sin(t * .45) * 9 * (1 - a), 0);
    set("armL", (C * 17 - 2) * a, 0, -lo); set("armR", (-C * 17 - 2) * a, 0, lo);
    set("foreL", -7 - (13 - C * 9) * a, 0, 0); set("foreR", -7 - (13 + C * 9) * a, 0, 0);
    B.hips.position.set(S * -.008 * a, rest.hips.y - (hipY + Math.min(foot(ph, a).y, foot(ph + .5, a).y)), rest.hips.z);
  };
  /* (v250) standing conversation: the two take turns of ~6 s. The one who speaks moves the forearms and the head, the other listens, nods and shifts weight.
     o.talk = { role: 0 | 1, look: degrees the head turns back to the partner } */
  const chat = T => {
    const K = o.talk, r = K.role, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, u = (T / 6.2 + (r ? 1 : 0)) % 2, sp = sm(u / .12) * sm((1 - u) / .12), w = T + r * 11.3;   // sp: 1 while speaking
    const n = Math.floor(T / 12.4) + r, R = q => { const x = Math.sin(n * 12.9898 + q * 78.233) * 43758.5453; return x - Math.floor(x); };   // another mix of gestures each turn
    const set = (b, x, y = 0, z = 0) => B[b].rotation.set(x * D, y * D, z * D), lo = o.lower || 17, br = Math.sin(w * 1.6), sh = Math.sin(w * .37 + r) * .011 + Math.sin(w * .23) * .006, tl = Math.atan(sh / (rest.hips.y - .07)) / D;
    const g1 = sp * (.75 + .25 * Math.sin(w * 2.3)) * (R(1) > .25 ? 1 : .25), g2 = sp * (.7 + .3 * Math.sin(w * 1.9 + 1)) * (R(2) > .5 ? 1 : .12), nod = (1 - sp) * Math.pow(Math.max(0, Math.sin(w * .9)), 6) * Math.sin(w * 7) * 5;
    B.hips.position.set(sh, rest.hips.y - (hipY + Math.min(foot(0, 0).y, foot(0, 0).y)) - Math.abs(sh) * .03, rest.hips.z);
    set("hips", 0, sh * 90, 0); set("spine", 0, 0, sh * 60); set("chest", br * .6 + sp * 1.5, K.look * .2 + Math.sin(w * .8) * 2 * sp, -sh * 50);
    for (const s of ["L", "R"]) { set("thigh" + s, 0, 0, -tl); set("shin" + s, 0); set("foot" + s, 0, 0, tl); }
    set("head", nod + sp * Math.sin(w * 2.1) * 3 + (r ? -4 : 5), K.look * .8 + Math.sin(w * .31) * 5 + sp * Math.sin(w * 1.3) * 4, Math.sin(w * .5) * 2.5);
    set("armR", -8 - 16 * g1, 0, lo - 3 * g1); set("foreR", -12 - 62 * g1 - Math.sin(w * 4.1) * 7 * g1, -(6 + 26 * g1), 10 * g1 * Math.sin(w * 2.6));
    set("armL", -6 - 14 * g2, 0, -lo + 3 * g2); set("foreL", -12 - 58 * g2 - Math.sin(w * 3.7 + 2) * 7 * g2, 6 + 26 * g2, -10 * g2 * Math.sin(w * 2.4));
  };
  c.info = () => ({ cyc, ph, foot }); 
  c.walker = (speed, dt) => {
    if (!asked && camera && glbNear(camera.position.distanceTo(group.position), 400)) { asked = true; load(); }
    if (!B) return; const far = camera.position.distanceTo(group.position); body.visible = far < (isTouch ? 140 : 260); if (!body.visible) return;
    if (o.talk) { chat(performance.now() / 1000 + (c.t0 || 0)); return; }
    t += dt; const w = speed > .1 ? 1 : 0; k += (w - k) * Math.min(1, dt * 6); if (k < .002) k = 0; if (k > 0) ph = (ph + Math.max(speed, k * .5) * dt / cyc) % 1; pose(k);
  };
  return c;
}
