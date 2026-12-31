/* (v251, ledat) two visitors talking to each other in front of the office lobby: Renderpeople posed models "Dennis" (1.87 m) and "Mei" (1.70 m), 30k triangles each,
   from ledat's Blender files (khach_dennis_glb.txt / khach_mei_glb.txt = base64 of the glb). (v252) The scans got a small skeleton
   (rig.py: root, chest, head, jaw, and the free left arm = arm, fore, hand; Dennis's sleeve was cut loose from the jacket), so they talk with gestures, see visitorTalk().
   Position = OFF(a, i): a metres along the office fence from the gate, i metres inward; last number = turn in radians from facing the road (Dennis's head is already turned to his right). */
/* (v264, ledat) before the lobby, beside the biểu trưng (v254-v263: under the LED screen, OFF(4.3 / 5.45, 23.6)) */
const VISITORS = [["khach_dennis", -16.35, 17.3, -1.05], ["khach_mei", -15.2, 17.3, 1.45]];
/* (v252, ledat) the two take turns of 6.5 s: the speaker moves the mouth, the head and the free arm, the other one listens, nods and shifts a little.
   T: seconds (shared clock), r: 0 Dennis, 1 Mei; all angles in degrees in model axes (+z = front, +x = the free left arm's side). */
function visitorTalk(B, T, r) {
  const D = Math.PI / 180, set = (b, x, y = 0, z = 0) => B[b].rotation.set(x * D, y * D, z * D), S = Math.sin, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const L = 6.5, u = (T / L + r) % 2, sp = sm(u / .1) * sm((1 - u) / .1), n = Math.floor((T / L + r) / 2), rnd = q => { const x = S(n * 12.9898 + q * 78.233 + r * 37.7) * 43758.5453; return x - Math.floor(x); };   // sp: 1 while speaking
  const w = T + r * 11.3, hit = Math.pow(.5 + .5 * S(w * 3.1 + rnd(3) * 6), 2), g = sp * (.72 + .28 * S(w * 1.25 + rnd(1) * 6)), open = rnd(2);   // another mix of gestures each turn: hand forward or turned out
  const nod = (1 - sp) * Math.pow(Math.max(0, S(w * .8)), 5) * S(w * 6.5) * 4.5, br = S(w * 1.5);
  set("chest", br * .5 + sp * 1.2, S(w * .43) * 1.6 + sp * S(w * .9) * 1.5, S(w * .31) * .9);
  set("head", nod + sp * (S(w * 2.3) * 2.2 + hit * 2) - .5, S(w * .29) * 3 + sp * S(w * 1.1) * 4.5, S(w * .47) * 2 + sp * S(w * 1.7) * 1.5);
  set("jaw", sp * 4.2 * Math.max(0, .45 + .55 * S(w * 11.3)) * (.35 + .65 * Math.abs(S(w * 2.9))) * (S(w * .97) > -.8 ? 1 : 0));
  set("arm", -g * (r ? 14 : 9) - hit * g * 4 + br * .4, 0, g * (3 + 5 * open));
  set("fore", -g * (r ? 58 : 44) - hit * g * 13 - 1.5, g * (12 - 34 * (1 - open)), 0);
  set("hand", -g * 8 + hit * g * 14, 0, g * S(w * 2.2) * 6);
}
function buildVisitors() {
  const n = SITE.officeN, th = Math.atan2(-n[0], n[1]);   // local +Z (the front of the models) faces the road
  VISITORS.forEach(([file, a, i, turn], role) => {
    const c = OFF(a, i), g = new THREE.Group(); g.userData.dyn = true; g.position.copy(V3(c[0], 0, c[1])); g.rotation.y = th + turn; scene.add(g);
    WORLD.boxes.push({ x0: c[0] - .1, x1: c[0] + .1, y0: 0, y1: 1.8, z0: c[1] - .1, z1: c[1] + .1, color: "#eee", hide: true });   // nobody walks through them
    let asked = false, B = null;
    const load = () => glbFile(file, 252).then(s => {
      const bones = {}; s.traverse(q => { if (q.isBone) bones[q.name] = q; });
      s.traverse(q => { if (!q.isMesh) return; const src = q.material;
        q.material = new THREE.MeshPhongMaterial({ map: src.map, normalMap: src.normalMap, normalScale: new THREE.Vector2(.8, .8), shininess: 12, specular: 0x1c1c1c, emissive: 0xffffff, emissiveMap: src.map, emissiveIntensity: .16, skinning: !!q.isSkinnedMesh });
        q.frustumCulled = false; src.map.encoding = THREE.LinearEncoding; src.map.anisotropy = 4; src.map.needsUpdate = true;   // the page renders without sRGB output
        q.castShadow = true; q.receiveShadow = false; });
      g.add(s); if (bones.jaw) B = bones;
    }).catch(e => console.warn("visitor glb", file, e));
    anim.push(() => { if (!camera) return; const d = camera.position.distanceTo(g.position); if (!asked && glbNear(d, 400)) { asked = true; load(); } g.visible = d < (isTouch ? 140 : 260); if (B && d < 90) visitorTalk(B, performance.now() / 1000, role); });
  });
}
