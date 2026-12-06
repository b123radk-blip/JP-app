// Runs inside the app page for scripts/seat.mjs (Playwright sends the source, so it imports nothing at the top): the
// scene as the learner sees it, in numbers. For each moment: every person or animal, every named prop, the kanji and
// the meaning label as a box on the picture (0-100 from the left and from the top), how far it is from the camera, its
// faces / eyes and named things seen or covered (rays from the seat), and the spots of every pool of many things (rain).
// need (optional, one per time, as in pixel-page.mjs): { sees: [...] } ray-cast only those at that moment
export async function seatMap({ times, cam, sees = [], pools = [], need = null }) {
  const THREE = await import('three');
  const app = window.__app, { kit } = app.app, V = () => new THREE.Vector3();
  const player = app.app.screen?.player, out = [];
  const lc = (s) => String(s).toLowerCase();
  let now = null;
  for (const [ti, t] of times.entries()) {
    const nd = need?.[ti];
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
    const walk = (o) => { for (const c of o.children) { if (!shown(c)) continue; if (c.userData.model || c.userData.kitPerson) { bodies.push(c); things.push({ name: c.userData.model ?? 'kit person', o: c, body: true }); walk({ children: c.userData.model ? c.children.slice(1) : c.children.slice(3) }); c.children[0]?.traverse((g) => { if (g.parent?.isBone && !g.isBone && !g.isSkinnedMesh && g.name && shown(g)) { things.push({ name: g.name, o: g }); walk(g); } }); continue; } if (c.name && !c.isBone) things.push({ name: c.name, o: c }); walk(c); } };
    walk(holder);
    const glyph = kit.scene.getObjectByName('glyph'), meaning = kit.scene.getObjectByName('meaning');
    if (glyph) things.unshift({ name: 'kanji', o: glyph });
    if (meaning) things.push({ name: 'meaning label', o: meaning });
    const boxOf = (o) => { const b = new THREE.Box3(); o.updateWorldMatrix(true, true); return b.setFromObject(o, true); };
    const rows = things.map((x) => { const b = boxOf(x.o); return { name: x.name, body: !!x.body, box: screen(b), centre: b.isEmpty() ? null : U(b.getCenter(V())), size: b.isEmpty() ? null : b.getSize(V()).toArray().map((v) => Math.round(v / u * 100) / 100), dist: b.isEmpty() ? null : Math.round(b.getCenter(V()).distanceTo(kit.camera.position) / u * 100) / 100 }; }).filter((r) => r.box);

    // rays from the seat through a grid over a target's box on the picture: a ray whose first hit is the target sees it;
    // a ray that meets something else first is covered; rays that miss the target don't count
    const mats = (m) => [m.material].flat().filter(Boolean);
    // (see-through things, glass panes, count as a veil: a ray through one sees the target dimmed by the pane's opacity,
    // so a milky pane over the eyes counts against them; things nearly invisible (opacity under 0.05) are left out)
    const meshes = []; kit.scene.traverse((m) => { if ((m.isMesh || m.isSkinnedMesh) && shown(m) && !mats(m).every((mt) => mt.transparent && mt.opacity < 0.05)) meshes.push(m); });
    const veil = (m) => { const ms = mats(m); return ms.every((mt) => mt.transparent && mt.opacity < 0.6) ? Math.max(...ms.map((mt) => mt.opacity)) : 1; };
    // (posed skins and moved instances need fresh bounds, or the rays miss them)
    for (const m of meshes) { if (m.isSkinnedMesh) { m.computeBoundingBox(); m.computeBoundingSphere(); } if (m.isInstancedMesh) { m.boundingBox = null; m.boundingSphere = null; } }
    const rc = new THREE.Raycaster();
    const inside = (o, root) => { for (let q = o; q; q = q.parent) if (q === root) return true; return false; };
    // (a person's own skin (a hand, an arm, hair) is named after the person; a prop by its own name)
    const nameOf = (o) => { if (o.isSkinnedMesh) for (let q = o; q; q = q.parent) if (q.userData.model || q.userData.kitPerson) return `${q.userData.model ?? 'kit person'} (own body: hand, arm or hair)`; for (let q = o; q; q = q.parent) if (q.name || q.userData.model) return q.userData.model ?? q.name; return 'something'; };
    // isTarget(hit) says a hit is on the target; keep(hit) says it lies on the part asked for; mine(hit, targetHit) says a
    // hit in front of it is the target's own surface (not a cover)
    const grid = (sb, nx, ny, isTarget, keep = () => true, mine = () => false) => {
      let seenN = 0, n = 0, veiled = 0; const by = {};
      if (sb) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        rc.setFromCamera(new THREE.Vector2(sb[0] + (i + 0.5) / nx * (sb[2] - sb[0]), sb[1] + (j + 0.5) / ny * (sb[3] - sb[1])), kit.camera); rc.far = Infinity;
        const hits = rc.intersectObjects(meshes, false), fi = hits.findIndex(isTarget);
        if (fi < 0 || !keep(hits[fi])) continue;
        n++;
        // in front of it: panes dim the ray (each by its opacity), anything solid covers it
        let k = 1, cover = null, pane = null;
        for (const h of hits.slice(0, fi)) { if (mine(h, hits[fi])) continue; const a = veil(h.object); if (a >= 1) { cover = h; break; } k *= 1 - a; pane ??= h; }
        if (cover) { const nm = nameOf(cover.object); by[nm] = (by[nm] ?? 0) + 1; }
        else { seenN += k; if (pane) { veiled++; if (k < 1) { const nm = `${nameOf(pane.object)} (see-through, dims by ${Math.round(100 * (1 - k))}%)`; by[nm] = (by[nm] ?? 0) + 1 - k; } } }
      }
      for (const key of Object.keys(by)) by[key] = Math.round(by[key] * 10) / 10;
      return { pct: n ? Math.round(100 * seenN / n) : 0, by, spots: n, veiled };
    };
    const seen = [];
    for (const want of nd ? sees.filter((x) => nd.sees.includes(x)) : sees) {
      const w = lc(want), m = w.match(/^(.*) (eyes|face)$/), body = m && bodies.find((b) => lc(b.userData.model ?? 'kit person') === m[1]);
      if (body) {
        // the eyes: the lower part of the Face mesh (its painted eyes; the brows are above), measured up the head (so a bow
        // or a tilt doesn't slice the wrong part); the face: all of it
        let face = null; body.traverse((x) => { if (!face && x.isSkinnedMesh && mats(x).some((mt) => mt.name === 'Face')) face = x; });
        if (!face) { seen.push({ want, error: body.userData.kitPerson ? 'a kit person has no face mesh: ask for a named thing (sees "hat") or use a model person' : `${m[1]} has no face mesh to look at` }); continue; }
        let head = null; body.traverse((x) => { if (!head && x.isBone && /^head$/i.test(x.name)) head = x; });
        const toHead = head ? head.matrixWorld.clone().invert() : new THREE.Matrix4(), upY = (p) => p.clone().applyMatrix4(toHead).y;
        const fp = []; for (let j = 0; j < face.geometry.attributes.position.count; j++) fp.push(face.getVertexPosition(j, V()).applyMatrix4(face.matrixWorld));
        const hy = fp.map(upY), lo = Math.min(...hy), hi = Math.max(...hy), cut = lo + 0.55 * (hi - lo);
        const part = m[2] === 'eyes' ? fp.filter((q, i) => hy[i] < cut) : fp;
        // (the person's own hand, arm or hair in front of the face covers it; the head's own skin right at the face doesn't)
        const own = (h, f) => h.object !== face && inside(h.object, body) && f.distance - h.distance < 0.04 * u;
        const r = grid(screenOf(new THREE.Box3().setFromPoints(part)), 16, 8, (h) => h.object === face, (h) => m[2] !== 'eyes' || upY(h.point) <= cut + 1e-4, own);
        seen.push({ want, ...r });
        continue;
      }
      const x = things.find((y) => lc(y.name) === w) ?? things.find((y) => lc(y.name).includes(w));
      if (!x) { seen.push({ want, error: `${want} is not in the scene` }); continue; }
      seen.push({ want, ...grid(screenOf(boxOf(x.o)), 10, 8, (h) => inside(h.object, x.o)) });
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
