// Runs inside the app page for scripts/seat.mjs (Playwright sends the source, so it imports nothing at the top): what the
// learner's picture really shows, by rendering it, and where a hand's real skin is against a prop's real surface.
//  - sees: the thing (or "<who> eyes" / "<who> face") is drawn in flat magenta, once in the full scene exactly as the
//    learner sees it (everything in front of it, panes and their draw order included) and once alone; % seen = the
//    magenta left in the full picture / the magenta alone, over the part of the picture around it, rendered close up
//    (camera.setViewOffset: the same view, more pixels). A milky pane counts by how much it really veils the colour.
//  - touches: the least distance from the skin of a person's hand (the skin points the hand bone moves) to the
//    triangles of a named prop, in u, and which way the prop would have to move to meet the hand. Fist centres and
//    boxes (inspect's "near") miss a hand beside a slanted broom handle; this doesn't.
// need (optional, one per time): { sees: [...], touches: [index ...] } measured at that moment only (goals outside their
// window skip the renders); null measures everything
export async function pixelTruth({ times, cam, sees = [], touches = [], need = null }) {
  const THREE = await import('three');
  const app = window.__app, { kit } = app.app, V = () => new THREE.Vector3(), R = kit.renderer, out = [];
  const player = app.app.screen?.player, lc = (s) => String(s).toLowerCase(), r1 = (v) => Math.round(v * 10) / 10, r3 = (v) => Math.round(v * 1000) / 1000;
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const mats = (m) => [m.material].flat().filter(Boolean);
  const HAND = { 'right hand': ['FistR', 'handR', 'HandR', 'Hand.R'], 'left hand': ['FistL', 'handL', 'HandL', 'Hand.L'] };
  const size = R.getSize(new THREE.Vector2()), FW = size.x, FH = size.y, N = 192;
  const rt = new THREE.WebGLRenderTarget(N, N), buf = new Uint8Array(N * N * 4);
  let now = null;
  for (const [ti, t] of times.entries()) {
  const nd = need?.[ti];
    if (now == null || !player?.advance || t < now) app.seek(t); else player.advance(t - now);
    now = t;
    kit.camera.position.fromArray(cam.pos); kit.controls.target.fromArray(cam.target); kit.controls.update();
    kit.scene.updateMatrixWorld(true); kit.camera.updateMatrixWorld(true);
    const holder = kit.scene.getObjectByName('vignette');
    if (!holder) return { error: 'this card has no scene (vignette)' };
    const info = holder.userData.inspect, u = info.u * holder.getWorldScale(V()).y;
    const things = [], bodies = [];
    holder.traverse((o) => { if (o === holder || !shown(o)) return; if (o.userData.model || o.userData.kitPerson) bodies.push(o); else if (o.name && !o.isBone) things.push(o); });
    const find = (w) => things.find((o) => lc(o.name) === lc(w)) ?? things.find((o) => lc(o.name).includes(lc(w)));
    const bodyOf = (w) => bodies.find((b) => lc(b.userData.model ?? 'kit person') === lc(w));

    // --- sees: magenta in the full picture vs alone, close up around it
    // (paint: per mesh, a colour per vertex: magenta where it counts, green where it doesn't (an eye's brow))
    const magenta = (meshes, alone, rect, paint = null) => {
      const keep = meshes.map((m) => [m, m.material, m.layers.mask, m.geometry.getAttribute('color')]);
      for (const m of meshes) {
        const src = mats(m)[0] ?? {}, pc = paint?.get(m);
        if (pc) m.geometry.setAttribute('color', new THREE.BufferAttribute(pc, 3));
        m.material = new THREE.MeshBasicMaterial({ color: pc ? 0xffffff : 0xff00ff, vertexColors: !!pc, fog: false, transparent: !!src.transparent, depthWrite: src.depthWrite ?? true, depthTest: src.depthTest ?? true, side: src.side ?? THREE.FrontSide });
        m.layers.enable(7);
      }
      const bg = kit.scene.background, cl = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), cm = kit.camera.layers.mask, rtWas = R.getRenderTarget();
      if (alone) { kit.scene.background = null; kit.camera.layers.set(7); }
      R.setClearColor(0x000000, 1);
      kit.camera.setViewOffset(FW, FH, rect[0], rect[1], rect[2], rect[3]);
      R.setRenderTarget(rt); R.clear(); R.render(kit.scene, kit.camera); R.readRenderTargetPixels(rt, 0, 0, N, N, buf); R.setRenderTarget(rtWas);
      kit.camera.clearViewOffset(); kit.camera.layers.mask = cm; kit.scene.background = bg; R.setClearColor(cl, ca);
      for (const [m, mt, mask, col] of keep) { m.material.dispose(); m.material = mt; m.layers.mask = mask; if (paint?.get(m)) { if (col) m.geometry.setAttribute('color', col); else m.geometry.deleteAttribute('color'); } }
      if (window.__pxDump) window.__pxDump.push({ alone, rect, px: Array.from(buf) });   // (debugging: scripts that set __pxDump get the pictures)
      // how magenta each pixel is: 1 for pure magenta, about 1 - a through a pane of opacity a, 0 for anything else
      let s = 0; for (let i = 0; i < buf.length; i += 4) { const k = Math.min(buf[i], buf[i + 2]) - buf[i + 1]; if (k > 20) s += Math.min(1, k / 255); }
      return s;
    };
    // the picture's pixels around a set of world points (padded a little, square, inside the picture)
    const rectOf = (pts) => {
      const xs = [], ys = [], c = V(); for (const p of pts) { c.copy(p).project(kit.camera); if (c.z <= 1) { xs.push((c.x + 1) / 2 * FW); ys.push((1 - c.y) / 2 * FH); } }
      if (!xs.length) return null;
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.max(x1 - x0, y1 - y0, 2) * 1.15;
      return [(x0 + x1) / 2 - s / 2, (y0 + y1) / 2 - s / 2, s, s];
    };
    const seen = [];
    for (const want of nd ? sees.filter((x) => nd.sees.includes(x)) : sees) {
      const w = lc(want), m = w.match(/^(.*) (eyes|face)$/), body = m && bodyOf(m[1]);
      let meshes = [], pts = [], paint = null;
      if (body) {
        let face = null; body.traverse((x) => { if (!face && x.isSkinnedMesh && mats(x).some((mt) => mt.name === 'Face')) face = x; });
        if (!face) { seen.push({ want, error: `${m[1]} has no face mesh to look at` }); continue; }
        let head = null; body.traverse((x) => { if (!head && x.isBone && /^head$/i.test(x.name)) head = x; });
        const toHead = head ? head.matrixWorld.clone().invert() : new THREE.Matrix4();
        const fp = []; for (let j = 0; j < face.geometry.attributes.position.count; j++) fp.push(face.getVertexPosition(j, V()).applyMatrix4(face.matrixWorld));
        const hy = fp.map((p) => p.clone().applyMatrix4(toHead).y), lo = Math.min(...hy), hi = Math.max(...hy), cut = lo + 0.55 * (hi - lo);
        meshes = [face]; pts = m[2] === 'eyes' ? fp.filter((q, i) => hy[i] < cut) : fp;
        if (m[2] === 'eyes') { const pc = new Float32Array(fp.length * 3); hy.forEach((y, i) => pc.set(y < cut ? [1, 0, 1] : [0, 1, 0], i * 3)); paint = new Map([[face, pc]]); }
      } else {
        const x = find(want);
        if (!x) { seen.push({ want, error: `${want} is not in the scene` }); continue; }
        x.traverse((g) => { if ((g.isMesh || g.isSkinnedMesh) && shown(g)) meshes.push(g); });
        const b = new THREE.Box3().setFromObject(x, true); for (let i = 0; i < 8; i++) pts.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
      }
      const rect = rectOf(pts);
      if (!rect || !meshes.length) { seen.push({ want, error: `${want} is not in front of the camera` }); continue; }
      // (the eyes: the face's lower part in magenta, its brows in green, so only the eyes count)
      const all = magenta(meshes, true, rect, paint), full = magenta(meshes, false, rect, paint);
      seen.push({ want, pct: all > 0 ? Math.min(100, Math.round(100 * full / all)) : 0, px: Math.round(all), across: r1(rect[2]) });
    }

    // --- touches: hand skin to prop triangles
    const touch = [];
    for (const q of nd ? touches.filter((_, i) => nd.touches.includes(i)) : touches) {
      const mm = lc(q.by).match(/^(.*) (right hand|left hand)$/), body = mm && bodyOf(mm[1]), x = find(q.thing);
      if (!body || !x) { touch.push({ ...q, error: !mm ? `"${q.by}" must be "<person> right hand" or "<person> left hand"` : !body ? `${mm[1]} is not in the scene` : `${q.thing} is not in the scene` }); continue; }
      let bone = null; body.traverse((b) => { if (!bone && b.isBone && HAND[mm[2]].includes(b.name)) bone = b; });
      if (!bone) { touch.push({ ...q, error: `${mm[1]} has no ${mm[2]} bone (a kit person: use a model person)` }); continue; }
      const under = new Set(); bone.traverse((b) => { if (b.isBone) under.add(b); });
      const hand = [];
      body.traverse((s) => {
        if (!s.isSkinnedMesh || !shown(s)) return;
        const si = s.geometry.attributes.skinIndex, sw = s.geometry.attributes.skinWeight;
        for (let i = 0; i < si.count; i++) { let best = 0; for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, best)) best = c; if (under.has(s.skeleton.bones[si.getComponent(i, best)])) hand.push(s.getVertexPosition(i, V()).applyMatrix4(s.matrixWorld)); }
      });
      const tris = [], a = V(), b = V(), c = V(), mt = new THREE.Matrix4();
      x.traverse((g) => {
        if (!g.isMesh || !shown(g) || mats(g).every((m) => m.transparent && m.opacity < 0.05)) return;
        const pos = g.geometry.attributes.position, idx = g.geometry.index, n = idx ? idx.count : pos.count;
        const each = g.isInstancedMesh ? [...Array(g.count).keys()].map((i) => { g.getMatrixAt(i, mt); return mt.clone().premultiply(g.matrixWorld); }) : [g.matrixWorld];
        for (const M of each) for (let i = 0; i < n; i += 3) { const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2; tris.push(new THREE.Triangle(a.fromBufferAttribute(pos, ia).applyMatrix4(M).clone(), b.fromBufferAttribute(pos, ib).applyMatrix4(M).clone(), c.fromBufferAttribute(pos, ic).applyMatrix4(M).clone())); }
      });
      if (!hand.length || !tris.length) { touch.push({ ...q, error: !hand.length ? `no skin found on ${q.by}` : `${q.thing} has no surface` }); continue; }
      let best = Infinity, bh = null, bp = null, patch = 0; const cp = V();
      for (const h of hand) { let d = Infinity, p = null; for (const tr of tris) { tr.closestPointToPoint(h, cp); const e = cp.distanceTo(h); if (e < d) { d = e; p = cp.clone(); } } if (d / u <= 0.01) patch++; if (d < best) { best = d; bh = h; bp = p; } }
      if (!bh || !bp) { const lost = hand.every((h) => !Number.isFinite(h.x + h.y + h.z)); touch.push({ ...q, error: `${lost ? q.by : q.thing} is nowhere: its position is not a number (NaN). In the scene, look for a .lerp(point) with no amount, an undefined name or a missing array entry in what places it` }); continue; }
      touch.push({ ...q, d: r3(best / u), patch, of: hand.length, off: [bh.x - bp.x, bh.y - bp.y, bh.z - bp.z].map((v) => r3(v / u)) });
    }
    out.push({ t, seen, touch });
  }
  rt.dispose();
  return { moments: out };
}
