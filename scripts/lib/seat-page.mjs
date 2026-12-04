// Runs inside the app page for scripts/seat.mjs (Playwright sends the source, so it imports nothing at the top): the
// scene as the learner sees it, in numbers. For each moment: every person or animal, every named prop, the kanji and
// the meaning label as a box on the picture (0-100 from the left and from the top), how far it is from the camera, its
// faces / eyes and named things seen or covered (rays from the seat), and the spots of every pool of many things (rain).
export async function seatMap({ times, cam, sees = [], pools = [] }) {
  const THREE = await import('three');
  const app = window.__app, { kit } = app.app, V = () => new THREE.Vector3();
  const player = app.app.screen?.player, out = [];
  const lc = (s) => String(s).toLowerCase();
  let now = null;
  for (const t of times) {
    if (now == null || !player?.advance || t < now) app.seek(t); else player.advance(t - now);
    now = t;
    kit.camera.position.fromArray(cam.pos); kit.controls.target.fromArray(cam.target); kit.controls.update();
    kit.scene.updateMatrixWorld(true); kit.camera.updateMatrixWorld(true);
    const holder = kit.scene.getObjectByName('vignette');
    if (!holder) return { error: 'this card has no scene (vignette)' };
    const info = holder.userData.inspect, k = holder.getWorldScale(V()).y, u = info.u * k;
    const origin = holder.parent.localToWorld(new THREE.Vector3(info.right, info.floor, 0));
    const U = (p) => [(p.x - origin.x) / u, (p.y - origin.y) / u, (p.z - origin.z) / u].map((v) => Math.round(v * 100) / 100);
    const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    // the box an object covers on the picture (0-100), from its world box's corners
    const screen = (box) => {
      if (box.isEmpty()) return null;
      const c = V(), xs = [], ys = [];
      for (let i = 0; i < 8; i++) { c.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(kit.camera); if (c.z > 1) continue; xs.push((c.x + 1) * 50); ys.push((1 - c.y) * 50); }
      if (!xs.length) return null;
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((v) => Math.round(v * 10) / 10);
    };
    // a world box's corners on the picture in the camera's own -1..1 units (for aiming rays): [x0, y0, x1, y1]
    const screenOf = (box) => { const c = V(), xs = [], ys = []; for (let i = 0; i < 8; i++) { c.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(kit.camera); if (c.z <= 1) { xs.push(c.x); ys.push(c.y); } } return xs.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : null; };
    const things = [], bodies = [];
    const walk = (o) => { for (const c of o.children) { if (!shown(c)) continue; if (c.userData.model || c.userData.kitPerson) { bodies.push(c); things.push({ name: c.userData.model ?? 'kit person', o: c, body: true }); walk({ children: c.userData.model ? c.children.slice(1) : c.children.slice(3) }); continue; } if (c.name && !c.isBone) things.push({ name: c.name, o: c }); walk(c); } };
    walk(holder);
    const glyph = kit.scene.getObjectByName('glyph'), meaning = kit.scene.getObjectByName('meaning');
    if (glyph) things.unshift({ name: 'kanji', o: glyph });
    if (meaning) things.push({ name: 'meaning label', o: meaning });
    const boxOf = (o) => { const b = new THREE.Box3(); o.updateWorldMatrix(true, true); return b.setFromObject(o, true); };
    const rows = things.map((x) => { const b = boxOf(x.o); return { name: x.name, body: !!x.body, box: screen(b), centre: b.isEmpty() ? null : U(b.getCenter(V())), size: b.isEmpty() ? null : b.getSize(V()).toArray().map((v) => Math.round(v / u * 100) / 100), dist: b.isEmpty() ? null : Math.round(b.getCenter(V()).distanceTo(kit.camera.position) / u * 100) / 100 }; }).filter((r) => r.box);

    // rays from the seat to spots on a face's eyes or a named thing: how many reach it with nothing in front
    const meshes = []; kit.scene.traverse((m) => { if ((m.isMesh || m.isSkinnedMesh) && shown(m) && !(m.material?.transparent && m.material.opacity < 0.3)) meshes.push(m); });
    // (posed skins and moved instances need fresh bounds, or the rays miss them)
    for (const m of meshes) { if (m.isSkinnedMesh) { m.computeBoundingBox(); m.computeBoundingSphere(); } if (m.isInstancedMesh) { m.boundingBox = null; m.boundingSphere = null; } }
    const rc = new THREE.Raycaster(), cp = kit.camera.position.clone();
    const ownerOf = (m) => { for (let p = m; p; p = p.parent) { if (p.userData.model || p.userData.kitPerson) return p; if (p === holder) return null; } return null; };
    // (skip: the meshes the target itself is made of; a held or worn prop is never skipped)
    const inside = (o, root) => { for (let q = o; q; q = q.parent) if (q === root) return true; return false; };
    const bodyParts = (b) => (b.userData.kitPerson ? [b.children[1], b.children[2]] : [b.children[0]]);
    const look = (spots, skip) => {
      let seen = 0; const by = {};
      for (const p of spots) {
        const d = p.clone().sub(cp), L = d.length(); rc.set(cp, d.normalize()); rc.far = L - 0.03 * u;
        const hit = rc.intersectObjects(meshes, false).find((h) => !skip.some((r) => r && inside(h.object, r)));
        if (!hit) seen++; else { const n = (() => { for (let q = hit.object; q; q = q.parent) if (q.name || q.userData.model) return q.userData.model ?? q.name; return 'something'; })(); by[n] = (by[n] ?? 0) + 1; }
      }
      return { pct: spots.length ? Math.round(100 * seen / spots.length) : 0, by };
    };
    const seen = [];
    for (const want of sees) {
      const w = lc(want), m = w.match(/^(.*) (eyes|face)$/), body = m && bodies.find((b) => lc(b.userData.model ?? 'kit person') === m[1]);
      if (body) {
        // the eyes: the lower part of the Face mesh (its painted eyes; the brows are above); the face: all of it
        let face = null; body.traverse((x) => { if (!face && x.isSkinnedMesh && x.material?.name === 'Face') face = x; });
        if (!face) { seen.push({ want, error: `${m[1]} has no face mesh to look at` }); continue; }
        const fp = []; for (let j = 0; j < face.geometry.attributes.position.count; j++) fp.push(face.getVertexPosition(j, V()).applyMatrix4(face.matrixWorld));
        const lo = Math.min(...fp.map((q) => q.y)), hi = Math.max(...fp.map((q) => q.y)), part = m[2] === 'eyes' ? fp.filter((q) => q.y < lo + 0.55 * (hi - lo)) : fp;
        // rays from the seat through a 16 x 8 grid over the part's box on the picture: a ray whose first hit is the face
        // sees it; a ray that meets something else before the face is covered (rays that miss the face don't count)
        const eb = new THREE.Box3().setFromPoints(part), sb = screenOf(eb), by = {};
        let seenN = 0, n = 0;
        if (sb) for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) {
          rc.setFromCamera(new THREE.Vector2(sb[0] + (i + 0.5) / 16 * (sb[2] - sb[0]), sb[1] + (j + 0.5) / 8 * (sb[3] - sb[1])), kit.camera); rc.far = Infinity;
          const hits = rc.intersectObjects(meshes, false), fi = hits.findIndex((h) => h.object === face);
          if (fi < 0) continue;
          const yv = hits[fi].point.y; if (yv > eb.max.y + 1e-4 || yv < eb.min.y - 1e-4) continue;   // only the part asked for
          n++;
          const first = hits.slice(0, fi).find((h) => !bodyParts(body).some((r) => inside(h.object, r)));
          if (!first) seenN++; else { const nm = (() => { for (let q = first.object; q; q = q.parent) if (q.name || q.userData.model) return q.userData.model ?? q.name; return 'something'; })(); by[nm] = (by[nm] ?? 0) + 1; }
        }
        seen.push({ want, pct: n ? Math.round(100 * seenN / n) : 0, by, spots: n });
        continue;
      }
      const x = things.find((y) => lc(y.name) === w) ?? things.find((y) => lc(y.name).includes(w));
      if (!x) { seen.push({ want, error: `${want} is not in the scene` }); continue; }
      const b = boxOf(x.o), c = b.getCenter(V()), s = b.getSize(V());
      const spots = []; for (const i of [-0.3, 0, 0.3]) for (const j of [-0.3, 0, 0.3]) spots.push(new THREE.Vector3(c.x + i * s.x, c.y + j * s.y, b.max.z));
      seen.push({ want, ...look(spots, x.body ? bodyParts(x.o) : [x.o]), spots: spots.length });
    }
    // pools of many things (a many() of raindrops): where each shown instance is, in u
    const spots = [];
    for (const want of pools) {
      let pool = null; holder.traverse((o) => { if (!pool && o.isInstancedMesh && lc(o.name).includes(lc(want))) pool = o; });
      if (!pool) { holder.traverse((o) => { if (!pool && o.name && lc(o.name).includes(lc(want))) pool = o; }); }
      if (!pool) { spots.push({ want, error: `no ${want} in the scene` }); continue; }
      const pts = [];
      if (pool.isInstancedMesh) { const mt = new THREE.Matrix4(), p = V(), q = new THREE.Quaternion(), sc = V(); for (let i = 0; i < pool.count; i++) { pool.getMatrixAt(i, mt); mt.premultiply(pool.matrixWorld).decompose(p, q, sc); if (sc.x > 1e-3) pts.push(U(p)); } }
      else pool.children.forEach((c) => { if (shown(c)) pts.push(U(c.getWorldPosition(V()))); });
      spots.push({ want, pts });
    }
    out.push({ t, rows, seen, spots });
  }
  return { moments: out };
}
