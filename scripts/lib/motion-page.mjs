// Runs inside the app page (Playwright sends the function's source, so it imports nothing at the top): samples a card's
// scene many times a second for scripts/motion.mjs. Returns, for every moving part it can follow (each person's or
// animal's whole body and key bones, every named group, every mesh), where it is (in u, from the kanji's right edge,
// above the ground line, toward the viewer), how it is turned (a quaternion), its size and whether it shows.
export async function track({ times }) {
  const THREE = await import('three');
  const app = window.__app, { kit } = app.app, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
  const BONES = { head: ['Head', 'head'], 'right hand': ['FistR', 'handR'], 'left hand': ['FistL', 'handL'], 'right foot': ['FootR', 'footR'], 'left foot': ['FootL', 'footL'], hips: ['Hips', 'body'], chest: ['Torso', 'body'] };
  const tracks = new Map(), samples = [];
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const hexName = (o) => { const c = [o.material].flat()[0]?.color; return c ? `#${c.getHexString()}` : o.type.toLowerCase(); };
  // the parts to follow, found again at every moment (a scene may add or swap things); keyed by the object itself
  function parts(holder) {
    const out = [];
    const add = (o, name, kind, flies) => out.push({ o, name, kind, flies });
    const walk = (o, path) => {
      for (const c of o.children) {
        if (c.isBone || c.isLight || c.isCamera) continue;
        if (c.userData.model || c.userData.kitPerson) {
          let skinned = !!c.userData.kitPerson; if (!skinned) c.traverse((m) => { if (m.isSkinnedMesh) skinned = true; });
          const who = c.userData.model ?? 'kit person';
          add(c, who, skinned ? 'body' : 'model', false);
          if (skinned) {
            const bone = {}; c.traverse((b) => { if (b.name) bone[b.name] ??= b; });
            for (const [mark, names] of Object.entries(BONES)) { const b = names.map((n) => bone[n]).find(Boolean); if (b) add(b, `${who} ${mark}`, 'bone', false); }
          }
          // props hung on a person (a cup on a hand bone) are followed on their own
          walk({ children: c.userData.model ? c.children.slice(1) : [c.children[0], ...c.children.slice(3)].filter(Boolean) }, path);
          // (and props a scene hung straight on one of a model's bones: anything on a bone that is not the model's own)
          c.userData.model && c.children[0]?.traverse((g) => { if (g.parent?.isBone && !g.isBone && !g.isSkinnedMesh && g.name) { add(g, g.name, g.isMesh ? 'mesh' : 'group', !!g.userData.flies); walk(g, g.name); } });
          c.userData.kitPerson && c.children[0]?.traverse((g) => { if (g !== c.children[0] && !g.isBone && (g.isMesh || g.userData.prop) && g.name && !/^(hand|fore|arm|head|body|shin|foot|thigh)/.test(g.name)) add(g, g.name, 'thing', !!g.userData.flies); });
          continue;
        }
        // a little heap of the same shape (dust, coins, leaves: kit many()): each piece followed on its own, as a ball
        if (c.isInstancedMesh && c.count <= 60 && !c.userData.flies && !c.parent?.userData.flies) { for (let i = 0; i < c.count; i++) out.push({ o: `${c.uuid}#${i}`, mesh: c, i, name: `${path || 'heap'} piece ${i + 1}`, kind: 'bit', flies: false }); continue; }
        if (c.isPoints || c.isInstancedMesh || c.userData.label != null && !c.name) { continue; }
        const nm = c.name || (path ? `${path}/` : '') + (c.isMesh ? hexName(c) : '');
        if (c.name || c.isMesh) add(c, c.name ? c.name : nm, c.isMesh ? 'mesh' : 'group', !!(c.userData.flies || c.parent?.userData.flies));
        walk(c, c.name || path);
      }
    };
    walk(holder, '');
    return out;
  }
  const p = V(), q = Q(), s = V(), ndc = V(), box = new THREE.Box3(), mi = new THREE.Matrix4();
  // hidden in practice: faded out (every material of it nearly transparent) or outside the learner's picture
  const faded = (o) => { let any = false, all = true; o.traverse((m) => { if (!m.isMesh || !m.visible) return; any = true; for (const mt of [m.material].flat()) if (!(mt.transparent && mt.opacity < 0.08)) all = false; }); return any && all; };
  const offscreen = (o) => { o.getWorldPosition(ndc).project(kit.camera); return Math.abs(ndc.x) > 1.05 || Math.abs(ndc.y) > 1.05 || ndc.z > 1; };
  // seek() replays the card from 0 every call (slow for hundreds of moments): seek once, then step the player forward
  const player = app.app.screen?.player, stepper = player?.advance;
  let now = null;
  for (const t of times) {
    if (now == null || !stepper || t < now) app.seek(t); else stepper(t - now);
    now = t; kit.scene.updateMatrixWorld(true);
    const holder = kit.scene.getObjectByName('vignette');
    if (!holder) return { error: 'this card has no scene (vignette): nothing to follow' };
    const info = holder.userData.inspect, k = holder.getWorldScale(V()).y, u = info.u * k;
    const origin = holder.parent.localToWorld(new THREE.Vector3(info.right, info.floor, 0));
    const row = [];
    const fade = new Map();
    for (const x of parts(holder)) {
      // a bone shows when its body shows
      if (x.kind === 'body' || x.kind === 'model' || x.kind === 'thing' || x.kind === 'mesh' || x.kind === 'group') fade.set(x.name, faded(x.kind === 'body' || x.kind === 'model' ? x.o.children[0] ?? x.o : x.o));
      let id = tracks.get(x.o);
      if (id == null) {
        id = tracks.size; tracks.set(x.o, id); if (!x.mesh) x.o.userData.__trackId = id;
        // held: inside a person or animal (carried, worn, hung on a bone); self: it moves on its own on purpose
        // (userData.moves = 'a spring shuts it', ...); parent: the nearest followed thing it hangs on (it moves with it)
        let held = false, self = null, parent = null;
        for (let a = x.mesh ? x.mesh : x.o.parent; a; a = a.parent) { if (a.userData.model || a.userData.kitPerson) held = true; self ??= a.userData.moves ?? null; if (parent == null && a.userData.__trackId != null) parent = a.userData.__trackId; }
        tracks[id] = { name: x.name, kind: x.kind, flies: x.flies, snaps: !x.mesh && !!x.o.userData.snaps, held: x.kind !== 'body' && x.kind !== 'bone' && held, self: (x.mesh ? null : x.o.userData.moves) ?? self, parent };
      }
      if (x.mesh) {
        // a heap piece: its centre and size from the instance matrix, its box a ball round it
        x.mesh.getMatrixAt(x.i, mi); mi.premultiply(x.mesh.matrixWorld).decompose(p, q, s);
        x.mesh.geometry.boundingSphere ?? x.mesh.geometry.computeBoundingSphere();
        const rad = x.mesh.geometry.boundingSphere.radius * s.y, c = [(p.x - origin.x) / u, (p.y - origin.y) / u, (p.z - origin.z) / u], ru = rad / u;
        row.push([id, ...c.map((v) => +v.toFixed(4)), 0, 0, 0, 1, +(s.y / k).toFixed(4), shown(x.mesh) && ru > 0.004 ? 1 : 0, ...[c[0] - ru, c[1] - ru, c[2] - ru, c[0] + ru, c[1] + ru, c[2] + ru].map((v) => +v.toFixed(4))]);
        continue;
      }
      x.o.matrixWorld.decompose(p, q, s);
      const r = [id, +((p.x - origin.x) / u).toFixed(4), +((p.y - origin.y) / u).toFixed(4), +((p.z - origin.z) / u).toFixed(4), +q.x.toFixed(5), +q.y.toFixed(5), +q.z.toFixed(5), +q.w.toFixed(5), +(s.y / k).toFixed(4), shown(x.o) && !offscreen(x.o) && !(x.kind === 'bone' ? fade.get(x.name.replace(/ (head|right hand|left hand|right foot|left foot|hips|chest)$/, '')) : fade.get(x.name)) ? 1 : 0];
      // the box it fills (in u, like the position), for "what touches what": props only (a body's box is the whole person)
      if (x.kind !== 'bone' && x.kind !== 'body') {
        x.o.traverse((m) => { if (m.isInstancedMesh) m.boundingBox = null; }); box.setFromObject(x.o);
        if (!box.isEmpty()) r.push(...[box.min.x - origin.x, box.min.y - origin.y, box.min.z - origin.z, box.max.x - origin.x, box.max.y - origin.y, box.max.z - origin.z].map((v) => +(v / u).toFixed(4)));
      }
      row.push(r);
    }
    // a heap (a group whose pieces are followed one by one) is where its pieces are, on average (shown or not, so it
    // doesn't jump when one shrinks away)
    const byId = new Map(row.map((r) => [r[0], r])), sum = new Map();
    for (const r of row) { const tr = tracks[r[0]]; if (tr.kind === 'bit' && tr.parent != null) { const a = sum.get(tr.parent) ?? [0, 0, 0, 0]; a[0] += r[1]; a[1] += r[2]; a[2] += r[3]; a[3]++; sum.set(tr.parent, a); } }
    for (const [h, a] of sum) { const r = byId.get(h); if (r) { r[1] = +(a[0] / a[3]).toFixed(4); r[2] = +(a[1] / a[3]).toFixed(4); r[3] = +(a[2] / a[3]).toFixed(4); } }
    // the people's joints (scripts/lib/body.mjs): each elbow's bend and how far it folds off the way an elbow can (the
    // forearm folds toward the front of the upper arm as in the bind pose: arms down, palms in), the neck's turn against
    // the chest, and where the head faces (a unit vector in the scene's axes)
    const body = [];
    for (const x of parts(holder)) {
      if (x.kind !== 'body' || !x.o.userData.model) continue;
      const bone = {}; let sk = null; x.o.traverse((b) => { if (b.name) bone[b.name] ??= b; if (b.isSkinnedMesh && !sk) sk = b; });
      if (!sk || !bone.Head || !bone.UpperArmR) continue;
      const gq = x.o.getWorldQuaternion(Q()), fwd = V().set(0, 0, 1).applyQuaternion(gq);
      const bindQ = (b) => { const i = sk.skeleton.bones.indexOf(b); if (i < 0) return null; const m = sk.skeleton.boneInverses[i].clone().invert().premultiply(sk.matrixWorld); const qq = Q(); m.decompose(V(), qq, V()); return qq; };
      const P = (b) => b.getWorldPosition(V()), WQ = (b) => b.getWorldQuaternion(Q());
      const arm = (sd) => {
        const up = bone[`UpperArm${sd}`], lo = bone[`LowerArm${sd}`], fi = bone[`Fist${sd}`]; if (!up || !lo || !fi) return null;
        const S0 = P(up), E0 = P(lo), W0 = P(fi), ua = E0.clone().sub(S0).normalize(), fa = W0.clone().sub(E0).normalize();
        const bend = Math.acos(Math.max(-1, Math.min(1, ua.dot(fa)))) * 180 / Math.PI;
        const bq = bindQ(up); if (!bq) return [Math.round(bend), 0];
        const foldL = fwd.clone().applyQuaternion(bq.clone().invert()), fold = foldL.applyQuaternion(WQ(up)); fold.addScaledVector(ua, -fold.dot(ua));
        const bd = fa.clone().addScaledVector(ua, -fa.dot(ua));
        const off = fold.lengthSq() < 1e-8 || bd.lengthSq() < 1e-8 ? 0 : Math.acos(Math.max(-1, Math.min(1, fold.normalize().dot(bd.normalize())))) * 180 / Math.PI;
        return [Math.round(bend), Math.round(off)];
      };
      const hb = bindQ(bone.Head), hf = hb ? fwd.clone().applyQuaternion(hb.clone().invert()).applyQuaternion(WQ(bone.Head)) : fwd.clone();
      const chest = bone.Torso ?? bone.Abdomen, cb = chest && bindQ(chest), cf = cb ? fwd.clone().applyQuaternion(cb.clone().invert()).applyQuaternion(WQ(chest)) : fwd.clone();
      const neck = Math.round(Math.acos(Math.max(-1, Math.min(1, hf.clone().normalize().dot(cf.clone().normalize())))) * 180 / Math.PI);
      const hp = P(bone.Head);
      body.push({ id: tracks.get(x.o), who: x.name, R: arm('R'), L: arm('L'), neck, head: [(hp.x - origin.x) / u, (hp.y - origin.y) / u, (hp.z - origin.z) / u].map((v) => +v.toFixed(4)), face: hf.normalize().toArray().map((v) => +v.toFixed(3)) });
    }
    samples.push({ t, row, body });
  }
  const info = [...Array(tracks.size).keys()].map((i) => tracks[i]);
  const loop = kit.scene.getObjectByName('vignette')?.userData.inspect?.loop ?? null;   // what the scene passed to acts()
  return { tracks: info, samples, loop };
}
