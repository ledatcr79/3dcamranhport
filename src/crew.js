/* (v263, ledat) the port workers: ledat's two models, "pete" (orange safety vest, dark trousers) and "apl" (orange / navy coverall with reflective
   bands), reduced and rigged with mdl-tools/people.py -> cn_pete.glb / cn_apl.glb (or the base64 *_glb.txt copies on the claude.ai page).
   One file holds 3 levels of detail on one 14-bone skeleton; every worker shares geometry and textures and only owns its bones.
   CREW.make(k, o) -> { group, parts, walker(speed, dt) } like makeCharacter(); CREW.wear(c, k, o) dresses an existing character (motorbike riders).
   CREW.place(x, z, rot, job, k) puts a worker somewhere for good. Jobs: "stand", "crouch", "clasp", "signal", "talk". */
const CREW = (() => {
  const D = Math.PI / 180, KIND = { pete: { file: "cn_pete", h: 1.76, lower: 28, asked: false }, apl: { file: "cn_apl", h: 1.74, lower: 28, asked: false } }, all = [], still = [];
  const BONES = ["hips", "spine", "chest", "head", "armL", "foreL", "armR", "foreR", "thighL", "shinL", "footL", "thighR", "shinR", "footR"];
  const touch = () => typeof isTouch !== "undefined" && isTouch;
  function load(K) {
    if (K.asked) return K.asked;
    return (K.asked = glbFile(K.file, 263).then(s => {
      s.updateMatrixWorld(true); const M = {}; s.traverse(o => { if (o.isSkinnedMesh) M[o.name] = o; });
      const sk = M.LOD0.skeleton, rest = {}; sk.bones.forEach(b => { rest[b.name] = b.position.clone(); });
      const names = sk.bones.map(b => b.name), parent = sk.bones.map(b => names.indexOf(b.parent && b.parent.name));
      K.lod = {}; for (const n in M) { const q = M[n], map = q.material.map, hair = n === "HAIR0"; map.encoding = THREE.LinearEncoding; map.anisotropy = n === "LOD0" ? 4 : 1; map.needsUpdate = true;   // the page renders without sRGB output
        const m = new THREE.MeshPhongMaterial({ map, shininess: 10, specular: 0x161616, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .14, skinning: true }); if (hair) { m.alphaTest = .35; m.side = THREE.DoubleSide; }
        q.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, 0), .75); K.lod[n] = { g: q.geometry, m }; }
      const leg = { th: [rest.shinL.y, rest.shinL.z], sh: [rest.footL.y, rest.footL.z] }, hipY = rest.hips.y + rest.thighL.y, an = -(hipY + leg.th[0] + leg.sh[0]); leg.heel = [an, -.03]; leg.toe = [an, .085];
      Object.assign(K, { names, parent, rest, inv: sk.boneInverses, leg, hipY }); K.cyc = (foot(K, .1, 1).z - foot(K, .4, 1).z) / .3; K.ready = true; return K;
    }).catch(e => { console.warn("crew glb", K.file, e); }));
  }
  // sagittal position (y up, z forward, unit height) of the lower end of the foot relative to the hip joint, for the walking angles of walkers.js
  const rot = (v, q) => [v[0] * Math.cos(q) + v[1] * Math.sin(q), v[1] * Math.cos(q) - v[0] * Math.sin(q)];
  function low(L, hip, knee, ank) { const h = hip * D, s = h - knee * D, f = s + ank * D, A = rot(L.th, h), S = rot(L.sh, s), y = A[0] + S[0]; return { y: Math.min(y + rot(L.heel, f)[0], y + rot(L.toe, f)[0]), z: A[1] + S[1] }; }
  const foot = (K, p, a) => low(K.leg, GAIT.hip(p) * a, GAIT.knee(p) * a, GAIT.ankle(p) * a);
  const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

  function dress(c, kind, o) {
    const K = KIND[kind], group = c.group, body = new THREE.Group(), H = K.h * (o.size || 1), seed = o.seed || 0; body.rotation.y = Math.PI; body.scale.setScalar(H); group.userData.dyn = true; group.add(body);   // the models face +z, the site's people face -z
    let B = null, old = group.children.filter(q => q !== body), meshes = null, lv = -1, ph = (seed * .37) % 1, k = 0, t = 0, mode = "", mix = 1, tick = 0; const from = {}, P = new THREE.Vector3();
    const build = () => {
      const b = K.names.map(n => { const q = new THREE.Bone(); q.name = n; q.position.copy(K.rest[n]); return q; }); B = {}; b.forEach((q, i) => { B[q.name] = q; if (K.parent[i] >= 0) b[K.parent[i]].add(q); else body.add(q); });
      const S = new THREE.Skeleton(b, K.inv), I = new THREE.Matrix4(); meshes = {};
      for (const n in K.lod) { const m = new THREE.SkinnedMesh(K.lod[n].g, K.lod[n].m); m.bind(S, I); m.castShadow = n !== "HAIR0"; m.receiveShadow = false; m.visible = false; body.add(m); meshes[n] = m; }
      for (const q of old) group.remove(q); old = null;   // the drawn stand-in is no longer needed
    };
    const set = (n, x, y = 0, z = 0) => B[n].rotation.set(x * D, y * D, z * D), lo = K.lower;
    const down = (y, sh = 0, z = 0) => B.hips.position.set(sh, K.rest.hips.y - (K.hipY + y), K.rest.hips.z + z);   // hips so that a foot `y` below the hip joint touches the ground
    /* feet apart (deg), weight moving slowly from one leg to the other: the usual base of a standing person */
    const base = (w, open = 0) => { const sh = Math.sin(w * .31 + seed) * .012 + Math.sin(w * .19) * .006, tl = Math.atan(sh / (K.rest.hips.y - .07)) / D;
      down(low(K.leg, 0, 0, 0).y * Math.cos(open * D), sh); set("hips", 0, sh * 90, 0); set("spine", 0, 0, sh * 60);
      set("thighL", 0, 6, open - tl); set("shinL", 0); set("footL", 0, 0, tl - open); set("thighR", 0, -6, -open - tl); set("shinR", 0); set("footR", 0, 0, tl + open); return sh; };
    const look = w => Math.sin(w * .27 + seed * 2) * 22 * sm(Math.sin(w * .11 + seed) * 2) + Math.sin(w * .43) * 5;   // now and then the head turns away for a while
    const JOB = {
      walk: () => { const a = k, S = Math.sin(ph * 2 * Math.PI), C = Math.cos(ph * 2 * Math.PI), br = Math.sin(t * 1.7) * (1 - a);
        for (const [s, p, q] of [["L", ph, 1], ["R", ph + .5, -1]]) { set("thigh" + s, -GAIT.hip(p) * a, 0, q * 1.5); set("shin" + s, GAIT.knee(p) * a); set("foot" + s, -GAIT.ankle(p) * a, 0, q * -1.5); }
        set("hips", 1.5 * a, C * -5 * a, S * 2.2 * a); set("spine", 1.5 * a, C * 3 * a, S * -1.6 * a); set("chest", br * .7, C * 6 * a, S * -.8 * a); set("head", -2 * a, C * -4 * a + look(t) * (1 - a * .6), 0);
        if (c.push) { set("chest", 9, -12, 0); set("armL", -28, 0, -lo - 4); set("foreL", -22, 0, -30); set("armR", -30, 0, lo - 22); set("foreR", -20, 0, 0); }   // both hands on the handlebar
        else { set("armL", (C * 18 - 2) * a - 3 * (1 - a), 0, -lo); set("armR", (-C * 18 - 2) * a - 3 * (1 - a), 0, lo); set("foreL", -8 - (14 - C * 9) * a, 0, 0); set("foreR", -8 - (14 + C * 9) * a, 0, 0); }
        down(Math.min(foot(K, ph, a).y, foot(K, ph + .5, a).y), S * -.008 * a); },
      stand: w => { const sh = base(w), br = Math.sin(w * 1.6), h = look(w); set("chest", br * .6, h * .15, -sh * 50); set("head", 3 + Math.sin(w * .37) * 3, h * .85, Math.sin(w * .5) * 1.5);
        set("armL", -3 + br * .4, 0, -lo + 1); set("foreL", -12, 0, -4); set("armR", -4 - br * .4, 0, lo - 1); set("foreR", -14, 0, 4); },
      clasp: w => { const sh = base(w, 1), br = Math.sin(w * 1.5), h = look(w); set("chest", br * .6, h * .15, -sh * 50); set("head", 5 + Math.sin(w * .33) * 3, h * .85, 0);   // hands together in front of the belt
        set("armL", -16 + br * .5, 0, -lo + 5); set("foreL", -38, 0, -52); set("armR", -14 + br * .5, 0, lo - 5); set("foreR", -36, 0, 52); },
      signal: w => { const sh = base(w, 3), u = (w % 9) / 9, on = sm(u / .07) * sm((.74 - u) / .07), wv = Math.sin(w * 4.4), h = look(w) * (1 - on);   // waves a truck on with the right forearm, rests, waves again
        set("chest", 0, -6 * on, -sh * 50); set("head", 1, h, 0); set("armR", -4 - 62 * on, 0, lo + 2 * on); set("foreR", -12 - (58 + wv * 24) * on, 0, 0); set("armL", -3 - 10 * on, 0, -lo + 1 - 8 * on); set("foreL", -10 - 22 * on, 0, 0); },
      crouch: w => { const a = 104, kn = 128, an = 26, wk = Math.sin(w * 2.6), wk2 = Math.sin(w * 1.7 + 1), y = low(K.leg, a, kn, an).y, h = Math.sin(w * .23 + seed) > .75 ? 14 : 0;   // squatting, both hands busy on something low
        c.tuck = c.tuck || low(K.leg, a, kn, an).z; down(y, 0, -c.tuck * .5); set("hips", 0); set("thighL", -a, -14, 6); set("thighR", -a, 14, -6); for (const s of ["L", "R"]) { set("shin" + s, kn); set("foot" + s, -an); }
        set("spine", 14); set("chest", 16 + wk2 * 1.5, wk2 * 3, 0); set("head", 8 - h + wk2 * 2, wk2 * 5, 0);
        set("armL", -66 + wk * 5, 0, -lo - 2); set("foreL", -18 - wk * 9, 0, -26); set("armR", -60 - wk * 7, 0, lo + 2); set("foreR", -24 + wk * 12, 0, 26); },
      talk: w0 => { const n = o.talk.of || 2, r = o.talk.role || 0, T = w0, slot = Math.floor(T / 5.6), u = T / 5.6 - slot, me = ((slot * (n > 2 ? 2 : 1)) % n + n) % n === r, sp = me ? sm(u / .12) * sm((1 - u) / .12) : 0, w = T + r * 11.3;   // takes turns speaking, the others listen and nod
        const R = q => { const x = Math.sin((slot + r * 7) * 12.9898 + q * 78.233) * 43758.5453; return x - Math.floor(x); }, br = Math.sin(w * 1.6), sh = base(w);
        const g1 = sp * (.75 + .25 * Math.sin(w * 2.3)) * (R(1) > .25 ? 1 : .25), g2 = sp * (.7 + .3 * Math.sin(w * 1.9 + 1)) * (R(2) > .5 ? 1 : .12), nod = (1 - sp) * Math.pow(Math.max(0, Math.sin(w * .9)), 6) * Math.sin(w * 7) * 5;
        set("chest", br * .6 + sp * 1.5, Math.sin(w * .8) * 2 * sp, -sh * 50); set("head", 3 + nod + sp * Math.sin(w * 2.1) * 3, Math.sin(w * .31) * 14 + sp * Math.sin(w * 1.3) * 5, Math.sin(w * .5) * 2);
        set("armR", -6 - 16 * g1, 0, lo - 3 * g1); set("foreR", -12 - 60 * g1 - Math.sin(w * 4.1) * 7 * g1, 0, 4 + 30 * g1); set("armL", -5 - 14 * g2, 0, -lo + 3 * g2); set("foreL", -12 - 56 * g2 - Math.sin(w * 3.7 + 2) * 7 * g2, 0, -(4 + 30 * g2)); },
      ride: w => { B.hips.position.set(0, (o.seat || .93) / H - K.rest.thighL.y, K.rest.hips.z - .03); set("hips", 4); set("spine", 5); set("chest", 5); set("head", -8, look(w) * .5, 0);   // seated on a motorbike
        for (const [s, q] of [["L", 1], ["R", -1]]) { set("thigh" + s, -74, q * -4, q * 2); set("shin" + s, 80); set("foot" + s, 0); set("arm" + s, -46, 0, q * (-lo + 6)); set("fore" + s, -24, 0, q * -10); } },
    };
    const run = (job, speed, dt) => {
      if (job !== mode) { if (mode) { for (const n of BONES) from[n] = B[n].quaternion.clone(); from.p = B.hips.position.clone(); mix = 0; } mode = job; }
      JOB[job](t + seed * 7.3);
      if (mix < 1) { mix = Math.min(1, mix + dt / .35); const e = sm(mix); for (const n of BONES) { const q = B[n].quaternion.clone(); B[n].quaternion.copy(from[n]).slerp(q, e); } B.hips.position.lerpVectors(from.p, B.hips.position.clone(), e); }
    };
    c.isCrew = true; c.kind = kind; c.job = o.job || "stand";
    c.walker = (speed, dt) => {
      if (!camera) return !old || !old.length ? undefined : false;
      const d = camera.position.distanceTo(group.getWorldPosition(P));
      if (!B) { if (!K.asked && glbNear(d, 380)) load(K); if (!K.ready) return old.length ? false : undefined; build(); }
      const T = touch(), n = d < (T ? 5 : 9) ? 0 : d < (T ? 18 : 36) ? 1 : d < (T ? 130 : 230) ? 2 : 3; if (n !== lv) { lv = n; meshes.LOD0.visible = n === 0; if (meshes.HAIR0) meshes.HAIR0.visible = n === 0; meshes.LOD1.visible = n === 1; meshes.LOD2.visible = n === 2; }
      t += dt; const w = speed > .1 ? 1 : 0, moving = !!c.bike || w || k > 0; if (n === 3 && !c.force) return;
      k += (w - k) * Math.min(1, dt * 6); if (k < .002) k = 0; if (k > 0 || w) ph = (ph + Math.max(speed, k * .5) * dt / (K.cyc * H)) % 1;
      if (n === 2 && !moving && mode && !c.force && (tick = (tick + 1) % 4)) return;   // far away and standing: 1 frame in 4 is plenty
      run(c.bike ? "ride" : w || k > .02 || c.push ? "walk" : o.talk ? "talk" : c.job, speed, dt);
    };
    all.push(c); return c;
  }
  const make = (k, o = {}) => dress({ group: new THREE.Group(), parts: {}, phase: 0 }, ["apl", "pete"][k % 2], Object.assign({ seed: k + 1, size: .97 + ((k * 5) % 7) * .01 }, o));
  const wear = (c, k, o = {}) => dress(c, ["apl", "pete"][k % 2], Object.assign({ seed: k + 1 }, o));
  function place(x, z, rotY, job, k, o = {}) {
    const c = make(k, Object.assign({ job }, o)); c.group.position.copy(V3(x, o.y || 0, z)); c.group.rotation.y = rotY; (o.parent || scene).add(c.group); still.push(c);
    if (still.length === 1) anim.push((t, dt) => { for (const q of still) q.walker(0, Math.min(dt || .016, .1)); });
    return c;
  }
  return { KIND, all, still, load, make, wear, place };
})();
