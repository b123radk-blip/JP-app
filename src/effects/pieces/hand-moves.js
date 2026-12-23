// What a realistic hand does, as a list of moves instead of poses for every moment. It works out the way there, the fingers,
// the wrist and the arm; what it holds goes along exactly, and lies where it was put.
//   const play = handPlay(h, { u, L, rest: [1.3, 0.1, 0.3], fingers: [-0.8, -0.3, -0.4], palm: [0, -1, 0], moves: [
//     { t: 1.0, do: 'pick', what: cup, r: 0.05 },              closed at t. r: a bar / body of that radius (grip), gap: a thin
//                                                              thing between thumb and finger (pinch), neither: open palm on it
//     { t: 2.4, do: 'carry', to: [0.7, 0.5, 0.1] },            the held thing's own origin is there at t (in an arc)
//     { t: 2.9, do: 'tilt', angle: -0.9, axis: [0, 0, 1], until: 4.5 },   turns hand and thing about where it is held, holds, turns back
//     { t: 5.2, do: 'put', to: [0.5, 0.2, 0.1] },              there at t, lets go, draws back
//     { t: 6.0, do: 'tap', at: [0.5, 0.3, 0.1], n: 2 },        the index finger's pad is there at t (and n - 1 times more)
//     { t: 7.0, do: 'push', what: box, to: [0.9, 0.2, 0], dur: 0.8 },   the palm against it from t, there at t + dur
//     { t: 8.0, do: 'touch', at: [..], until: 8.6 },  { t: 8.0, do: 'point', at: [..], until: 9 },  { t: 9.2, do: 'rest', at: [..] }
//   ] });      every frame: play(v)     (v: seconds into the loop; the hand starts and ends at `rest`)
// Places are plan points [x, y, z]; `at` on pick / push = where on the thing it is taken (default: its origin). Any move may
// have its own fingers, palm, lift (height of the arc, u), quick (seconds for the way there), elbow (an offset from the wrist, u;
// default: in line behind the fingers, dropping when that points at the viewer). Things and hand are children of the same group.
// play.hand(t, 'pinch') -> where a point of the hand is at second t. Move times too close together are an error with a text.
import * as THREE from 'three';
const V = (a = [0, 0, 0]) => (Array.isArray(a) ? new THREE.Vector3(...a) : a.clone()), ease = (x) => x * x * x * (x * (6 * x - 15) + 10);

export function handPlay(h, { u, L, rest, restPose = 'relaxed', fingers = [-0.8, -0.3, -0.4], palm = [0, -1, 0], elbow = null, moves }) {
  const P = (p) => L(...p), keys = [], held = [];
  const turnOf = (f, p) => { const y = V(f).normalize(), z = V(p); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); };
  const add = (t, k) => keys.push({ lift: 0, elbow, ...k, t });
  const base = { q: turnOf(fingers, palm) };
  add(0, { ...base, by: 'palm', at: P(rest), pose: restPose });
  let has = null;                                               // what is held now: { what, off (hold point - origin), key }
  for (const m of [...moves].sort((a, b) => a.t - b.t)) {
    const q = m.fingers || m.palm ? turnOf(m.fingers ?? fingers, m.palm ?? palm) : has && ['carry', 'put', 'tilt'].includes(m.do) ? has.key.q : base.q;
    const el = m.elbow ?? elbow, facing = V([0, 0, 1]).applyQuaternion(q), ahead = V([0, 1, 0]).applyQuaternion(q), back = (p, d, way = facing) => p.clone().addScaledVector(way, -d * u);
    if (m.do === 'pick' || m.do === 'push') {
      const home = m.what.position.clone(), last = held.findLast((x) => x.what === m.what), from = last?.end ?? home, at = m.at ? P(m.at) : from.clone();
      const [by, open, shut] = m.do === 'push' ? ['palm', 'open', 'open'] : m.gap != null ? ['pinch', h.pinch((m.gap + 0.07) * u), h.pinch(m.gap * u)] : m.r != null ? ['grip', 'open', h.grip(m.r * u)] : ['palm', 'open', 'open'];
      const k = { by, q, elbow: el, r: m.r };
      add(m.t - 0.45, { ...k, at: back(at, 0.1), pose: open, lift: m.lift ?? 0.04, quick: m.quick }); add(m.t - 0.12, { ...k, at, pose: open }); add(m.t, { ...k, at, pose: shut, quick: 0.12 });
      has = { what: m.what, off: at.clone().sub(from), key: { ...k, at, pose: shut } }; held.push({ what: m.what, from: m.t, to: Infinity, end: from });
      if (m.do === 'push') { const to = P(m.to).add(has.off); add(m.t + (m.dur ?? 0.8), { ...has.key, at: to, quick: m.dur ?? 0.8 }); Object.assign(held.at(-1), { to: m.t + (m.dur ?? 0.8), end: P(m.to) }); add(m.t + (m.dur ?? 0.8) + 0.3, { ...has.key, at: back(to, 0.08) }); has = null; }
    } else if (m.do === 'carry' || m.do === 'put') {
      if (!has) throw new Error(`handPlay: '${m.do}' at ${m.t} s, but nothing is held then (a 'pick' has to come before it)`);
      const dq = q.clone().multiply(has.key.q.clone().invert()), at = P(m.to).add(has.off.clone().applyQuaternion(dq)), far = Math.hypot(at.x - has.key.at.x, at.z - has.key.at.z) / u;
      has.key = { ...has.key, at, q, elbow: el }; has.off.applyQuaternion(dq); add(m.t, { ...has.key, lift: m.lift ?? Math.min(0.12, far * 0.35), quick: m.quick }); held.at(-1).end = P(m.to);
      if (m.do === 'put') { const open = has.key.by === 'pinch' ? h.pinch(0.07 * u) : 'open'; held.at(-1).to = m.t; add(m.t + 0.16, { ...has.key, pose: open }); add(m.t + 0.45, { ...has.key, at: back(at, 0.1), pose: open }); has = null; }
    } else if (m.do === 'tilt') {
      const k = has?.key ?? { ...keys.at(-1) }, dur = m.dur ?? 0.6, q2 = new THREE.Quaternion().setFromAxisAngle(V(m.axis ?? [0, 0, 1]).normalize(), m.angle).multiply(k.q);
      add(m.t, k); add(m.t + dur, { ...k, q: q2, quick: dur, lift: 0 }); if (m.until != null) { add(m.until, { ...k, q: q2 }); add(m.until + dur, { ...k, quick: dur, lift: 0 }); } else if (has) has.key = { ...k, q: q2 };
    } else if (m.do === 'tap' || m.do === 'touch' || m.do === 'point') {
      const k = { by: 'index', q, elbow: el, pose: 'point' }, at = back(P(m.at), m.do === 'point' ? 0.06 : 0, ahead), off = back(at, 0.07, ahead);
      add(m.t - 0.22, { ...k, at: off, lift: m.lift ?? 0.02, quick: m.quick });
      for (let i = 0; i < (m.n ?? 1); i++) { add(m.t + i * 0.42, { ...k, at }); if (m.until != null) add(m.until, { ...k, at }); add((m.until ?? m.t) + i * 0.42 + 0.2, { ...k, at: off }); }
    } else if (m.do === 'rest') { add(m.t, { by: 'palm', q, elbow: el, at: P(m.at), pose: m.pose ?? 'rest', lift: m.lift ?? 0.04, quick: m.quick }); if (m.until != null) add(m.until, { by: 'palm', q, elbow: el, at: P(m.at), pose: m.pose ?? 'rest' }); }
    else throw new Error(`handPlay: no move '${m.do}' (pick carry tilt put tap touch point push rest)`);
  }
  const end = keys.at(-1).t + 0.7; add(end, { ...base, by: 'palm', at: P(rest), pose: restPose, lift: 0.03 });
  for (let i = 1; i < keys.length; i++) if (keys[i].t < keys[i - 1].t - 1e-6) throw new Error(`handPlay: the move at about ${keys[i].t.toFixed(2)} s begins before the one before it is over (${keys[i - 1].t.toFixed(2)} s): give it ${(keys[i - 1].t - keys[i].t + 0.3).toFixed(1)} s more`);
  // (an arm that would point at the viewer drops down instead: nobody should look into the end of a sleeve)
  const tail = (k) => { if (k.elbow) return V(k.elbow).multiplyScalar(u); const d = V([0, -1, 0]).applyQuaternion(k.q), over = Math.max(0, d.z - 0.3); d.y -= 0.6 * over; d.z -= 0.2 * over; return d.normalize().multiplyScalar(0.6 * u); };
  const put = (k, at, q, by = k.by) => { if (k.r != null) h.grip(k.r * u); const f = V([0, 1, 0]).applyQuaternion(q); const to = { at, by, fingers: f, palm: V([0, 0, 1]).applyQuaternion(q) }; h.place(to); return h.place({ ...to, elbow: h.point('wrist').add(k.el ?? tail({ q })) }); };   // (from the wrist, whatever point leads)
  for (const k of keys) { h.pose(k.pose); put(k, k.at, k.q); k.wrist = h.point('wrist'); k.pose ??= 'relaxed'; }
  function hand(v) {
    let i = 0; while (i < keys.length - 2 && v >= keys[i + 1].t) i++;
    const a = keys[i], b = keys[i + 1], same = a.by === b.by && a.r === b.r, A = same ? a.at : a.wrist, B = same ? b.at : b.wrist;
    const gap = Math.max(1e-3, b.t - a.t), d = Math.min(gap, b.quick ?? Math.max(0.16, 0.3 + 0.7 * A.distanceTo(B) / u)), k = ease(Math.min(1, Math.max(0, (v - (b.t - d)) / d)));
    const at = A.clone().lerp(B, k); at.y += b.lift * u * Math.sin(Math.PI * k); const q = a.q.clone().slerp(b.q, k);
    h.pose(a.pose, b.pose, k);
    const e = tail(a).lerp(tail(b), k); return put({ r: same ? b.r : null, el: e }, at, q, same ? a.by : 'wrist');
  }
  // where a held thing sits in the hand, and where it is left
  const M = new THREE.Matrix4(), handM = () => { h.group.updateMatrix(); return h.group.matrix; }, homes = new Map();
  for (const x of held) { if (!homes.has(x.what)) { x.what.updateMatrix(); homes.set(x.what, x.what.matrix.clone()); } }
  const lies = new Map(homes);
  for (const x of held) { hand(x.from); x.rel = handM().clone().invert().multiply(lies.get(x.what)); if (x.to < Infinity) { hand(x.to); x.left = handM().clone().multiply(x.rel); lies.set(x.what, x.left); } }
  const set = (o, m) => m.decompose(o.position, o.quaternion, o.scale);
  const play = (v) => {
    hand(v);
    for (const [o, home] of homes) { let m = home; for (const x of held) if (x.what === o && v >= x.from) m = v < x.to ? M.multiplyMatrices(handM(), x.rel) : x.left; set(o, m); }
    return h;
  };
  play.hand = (t, name = 'palm') => { hand(t); return h.point(name); }; play.end = end; play.keys = keys;
  return play;
}
