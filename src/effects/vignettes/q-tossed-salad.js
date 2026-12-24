// サラダ salad (w1057850): on a garden table, a wide olive-wood bowl. Leaves and vegetables rain slowly into it with water
// drops (0.2-2.7); two hands with wooden servers reach under and toss everything into the air, where it hangs and glitters,
// then falls back (3-5.7); oil, a squeeze of lemon, a turn of the pepper mill (6-8.3); the full bowl is held (to 10), then
// fades softly before the next rain. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, fader } from './scene-kit.js';
import * as P from './q-tossed-salad-parts.js';
const LOOP = 10, V = (x, y, z) => new THREE.Vector3(x, y, z), S = THREE.MathUtils.smootherstep, Y = V(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  [[0.55, 0.62, 0.5, 0x2a5a1c], [1.18, 0.5, 0.6, 0x1e4a20], [0.95, 0.92, 0.34, 0x5a8a2a], [0.5, 0.25, 0.36, 0x3a6a1a], [1.3, 0.88, 0.25, 0x6a9a3a]]
    .forEach(([x, y, w, c], i) => { const b = glow(u, { color: c, w, power: 0.8 }); b.position.copy(L(x, y, -0.4 - i * 0.004)); b.set(0.5); group.add(b); });
  const set = new THREE.Group(); set.position.copy(L(0.75, 0.1, 0)); set.rotation.x = 0.4; set.scale.setScalar(1.14); group.add(set);
  set.add(P.table(u), P.bowl(u));
  // ---- the salad: every piece has its place; positions are in the bowl's frame ----
  const { geos, leafMat, wetMat } = P.kinds(u), pieces = [], count = {};
  const add = (kind, x, y, z, tilt, yaw, scale = 1) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], 0, tilt[1])).multiply(new THREE.Quaternion().setFromAxisAngle(Y, yaw));
    count[kind] = (count[kind] ?? 0) + 1; pieces.push({ kind, i: count[kind] - 1, at: V(x, y, z), q, scale });
  };
  const LEAF = ['lettuce', 'rocket', 'lettuce', 'radicchio', 'lettuce'];
  for (let n = 0; n < 60; n++) {                                              // the bed of leaves
    const r = Math.sqrt((n + 0.5) / 60), a = n * 2.39996, x = Math.cos(a) * r * 0.37, z = Math.sin(a) * r * 0.27;
    add(LEAF[n % 5], x, 0.175 + 0.09 * (1 - r * r) + 0.02 * rand(n, 1), z, [z * 1.6 + 0.25, -x * 1.3], -a + (rand(n, 2) - 0.5) * 1.4, 1.05 + 0.25 * rand(n, 3));
  }
  const TOP = ['tomato', 'cucumber', 'carrot', 'radish', 'olive', 'pepper', 'tomato', 'cucumber', 'rocket', 'carrot', 'radish', 'pepper'];
  for (let n = 0; n < 40; n++) {                                              // the bright things on top
    const r = Math.sqrt((n + 0.5) / 40), a = n * 2.39996 + 1, x = Math.cos(a) * r * 0.35, z = Math.sin(a) * r * 0.25, k = TOP[n % 12];
    const flat = k === 'tomato' || k === 'cucumber' || k === 'radish';
    add(k, x, 0.245 + 0.12 * (1 - r * r) + (k === 'tomato' ? 0.012 : 0), z, [(flat ? 0.45 : 0.25) + z, -x * 0.9 + (rand(n, 4) - 0.5) * 0.4], rand(n, 5) * 6.28);
  }
  for (let n = 0; n < 24; n++) { const r = Math.sqrt((n + 0.5) / 24), a = n * 2.39996 + 2.5, x = Math.cos(a) * r * 0.33, z = Math.sin(a) * r * 0.23; add('cheese', x, 0.28 + 0.12 * (1 - r * r), z, [rand(n, 6), rand(n, 7)], n); }
  const salad = new THREE.Group(); salad.name = 'salad'; set.add(salad);
  const meshes = {}, wet = ['tomato', 'olive', 'cucumber', 'radish'];
  for (const k in count) { const m = new THREE.InstancedMesh(geos[k], wet.includes(k) ? wetMat : leafMat, count[k]); m.name = k; m.userData.flies = true; m.frustumCulled = false; salad.add(m); meshes[k] = m; }
  const drops = many([[G.sphere(0.008 * u), 0xe8f6ff]], 90, 0.9); drops.userData.flies = true; set.add(drops);
  const bits = many([[G.sphere(0.005 * u), 0x2a1a10]], 36, 0.3); bits.userData.flies = true; set.add(bits);
  const stream = (name, hex, r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * u, r * 0.7 * u, u, 8).translate(0, -u / 2, 0), new THREE.MeshBasicMaterial({ color: hex })); m.name = name; m.userData.flies = true; set.add(m); return m; };
  const oil = stream('oil-thread', 0xffc21a, 0.008), juice = many([[G.capsule(0.006 * u, 0.02 * u), 0xfff29a]], 14, 0.8); juice.userData.flies = true; set.add(juice);
  // ---- two hands, each with what it holds ----
  const rigs = {};
  for (const [side, s] of [['R', 1], ['L', -1]]) {
    const rig = new THREE.Group(), hand = realHand(u, { side, size: 0.31, skin: 'light', sleeve: 0xf0eee8, cuff: 0xffffff, arm: 0.8 }); rig.add(hand.group); set.add(rig);
    const server = P.server(u, side === 'L'); if (s < 0) server.rotation.y = Math.PI; rig.add(server);
    rigs[side] = { rig, hand, s, server, fade: null };
  }
  const R = rigs.R, Lf = rigs.L, cruet = P.cruet(u), mill = P.mill(u), lemon = P.lemon(u);
  R.rig.add(cruet, mill); Lf.rig.add(lemon);
  const place = (rg, at, r, f, p, el) => { rg.hand.pose(rg.hand.grip(r * u)); const to = { at: V(...at).multiplyScalar(u), by: 'grip', fingers: f, palm: p }; rg.hand.place(to); rg.hand.place({ ...to, elbow: rg.hand.point('wrist').add(V(...el).multiplyScalar(u)) }); };
  for (const rg of [R, Lf]) rg.fade = fader(rg.rig);
  const fSalad = fader(salad);
  const path = (v, keys) => { let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], k = S(v, a[0], b[0]); return [1, 2, 3, 4].map((n) => lerp(a[n] ?? 0, b[n] ?? 0, k)); };
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), spin = new THREE.Quaternion(), p = V(0, 0, 0), sc = V(1, 1, 1), axis = V(0, 0, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const raining = v < 3, gone = v < 0.35;                       // the old salad fades, the new one falls
    fSalad(gone ? 1 - v / 0.3 : 1);
    let d = 0;
    pieces.forEach((pc, n) => {
      const order = (n * 0.7549) % 1, land = 0.95 + order * 1.75, f = gone || !raining ? 1 : between(v, land - 0.6, land);
      const up = S(v, 3.75 + 0.2 * rand(n, 11), 4.55), down = between(v, 4.9 + 0.2 * rand(n, 12), 5.55 + 0.15 * rand(n, 12)) ** 2, air = up * (1 - down);
      p.copy(pc.at);
      p.x *= 1 + 0.3 * air; p.z *= 1 + 0.2 * air;
      p.y += air * (0.17 + 0.28 * rand(n, 13) + pc.at.x * pc.at.x) + air * 0.012 * Math.sin(v * 5 + n);
      p.y += (1 - f) * (0.85 - 0.25 * rand(n, 14)) - (f >= 1 && !gone ? 0.012 * bump(v, land, 0.25) : 0);
      axis.set(rand(n, 15) - 0.5, rand(n, 16) - 0.5, rand(n, 17) - 0.5).normalize();
      const turn = (1 - f) * 2.5 + Math.PI * 2 * S(v, 3.75, 5.7) * (n % 3 ? 1 : -1);
      q.copy(spin.setFromAxisAngle(axis, turn)).multiply(pc.q);
      const shown = gone || f > 0.001 || !raining ? pc.scale : 0.0001;
      meshes[pc.kind].setMatrixAt(pc.i, M.compose(p.multiplyScalar(u), q, sc.setScalar(shown * (pc.kind === 'lettuce' || pc.kind === 'cheese' ? 1 : 1.14))));
      // drops of water: off each landing, and glittering while it hangs
      if (n % 3 === 0 && d < 40) { const k = between(v, land, land + 0.55), on = raining && k > 0 && k < 1, a = rand(n, 18) * 6.28;
        drops.set(d++, p.x + Math.cos(a) * k * 0.09 * u, p.y + (0.05 + Math.sin(k * Math.PI) * 0.09) * u, p.z + Math.sin(a) * k * 0.07 * u, on ? 1 - k * 0.6 : 0, 0); }
      if (n % 3 === 1 && d < 90) { const tw = Math.max(0, Math.sin(t * Math.PI * 2 * (0.6 + 0.1 * (n % 4)) + n));
        drops.set(d++, p.x + (rand(n, 19) - 0.5) * 0.08 * u, p.y + (0.035 + 0.05 * rand(n, 20) * air) * u, p.z + 0.02 * u, Math.max(air * 1.2, v > 5.7 && n % 2 ? tw * 0.8 : 0), 0); }
    });
    for (const k in meshes) meshes[k].instanceMatrix.needsUpdate = true;
    while (d < 90) drops.set(d++, 0, 0, 0, 0, 0);
    drops.commit();
    // ---- the hands ----
    const inS = between(v, 2.75, 3.05) * (1 - between(v, 5.85, 6.1));
    const oilOn = between(v, 6.0, 6.2) * (1 - between(v, 7.0, 7.2)), millOn = between(v, 7.3, 7.5) * (1 - between(v, 8.35, 8.6)), lemonOn = between(v, 6.6, 6.85) * (1 - between(v, 7.75, 8.0));
    const toss = v < 6.15;
    for (const rg of [R, Lf]) {
      const s = rg.s; rg.server.visible = toss;
      if (toss) {
        const [x, y, z, a] = path(v, [[2.75, 0.5, 0.52, 0.02, 0.5], [3.25, 0.4, 0.36, 0.05, 0.55], [3.7, 0.14, 0.2, 0.12, 0.35], [4.3, 0.27, 0.5, 0.12, 0.05], [4.9, 0.33, 0.46, 0.12, 0.15], [5.6, 0.4, 0.34, 0.1, 0.45], [6.1, 0.5, 0.55, 0.05, 0.6]]);
        rg.rig.position.set(s * x * u, y * u, z * u); rg.rig.rotation.set(0, 0, s * a);
        rg.server.position.set(0, 0, 0);
        place(rg, [s * 0.3, 0, 0], 0.019, [s * -0.12, -0.3, -0.95], [s * -0.2, -0.95, 0.25], [s * 0.2, 0.36, 0.3]);
        rg.fade(inS);
      }
    }
    cruet.visible = !toss && v < 7.25; lemon.visible = !toss; mill.visible = v >= 7.25;
    if (!toss) {
      if (v < 7.25) {
        const tip = bump(v, 6.15, 0.95);
        R.rig.position.set((0.14 + 0.1 * (1 - oilOn)) * u, (0.66 + 0.05 * (1 - oilOn)) * u, 0.02 * u); R.rig.rotation.set(0, 0, 0.25 + 0.4 * Math.min(1, tip * 1.8));
        place(R, [0.15, 0, 0], 0.052, [-0.15, -0.25, -0.95], [-0.2, -0.95, 0.25], [0.3, 0.25, 0.35]); R.fade(oilOn);
      } else {
        const twist = Math.sin((v - 7.5) * 11) * 0.5 * between(v, 7.55, 7.7) * (1 - between(v, 8.1, 8.25));
        R.rig.position.set(0.16 * u, 0.67 * u, 0.04 * u); R.rig.rotation.set(0, 0, 0.55); mill.rotation.y = twist * 1.6;
        place(R, [0.045, 0.0, 0.0], 0.044, [-0.9, -0.1, -0.4], [-0.1, -0.95, 0.2], [0.34, 0.2, 0.2]);
        R.hand.group.position.x += twist * 0.008 * u; R.fade(millOn);
      }
      const sq = bump(v, 6.95, 0.3) + bump(v, 7.3, 0.3);
      Lf.rig.position.set(-0.17 * u, (0.6 - 0.02 * sq) * u, 0.08 * u); Lf.rig.rotation.set(0, 0, -0.3 - 0.12 * sq);
      place(Lf, [0, 0.035, 0], 0.068 - 0.006 * sq, [0.3, -0.25, -0.92], [0.1, -0.98, 0.15], [-0.14, 0.4, 0.3]); Lf.fade(lemonOn);
    }
    // oil, juice, pepper
    const pour = between(v, 6.3, 6.45) * (1 - between(v, 6.85, 7.0));
    oil.visible = pour > 0.01; oil.position.copy(R.rig.position); oil.scale.set(1, 0.33 * between(v, 6.3, 6.5), 1); oil.position.y -= 0.33 * u * between(v, 6.85, 7.0); oil.scale.y *= 1 - 0.9 * between(v, 6.85, 7.0);
    for (let i = 0; i < 14; i++) { const k = (v * 2.4 + i / 14) % 1, on = (v > 6.95 && v < 7.65) ? 1 : 0; juice.set(i, (-0.17 + 0.05 * k + 0.03 * (rand(i, 21) - 0.5)) * u, (0.56 - 0.22 * k * k) * u, (0.08 - 0.05 * k) * u, on * (1 - k * 0.4), 0.4); }
    juice.commit();
    for (let i = 0; i < 36; i++) { const k = (v * 1.7 + rand(i, 22)) % 1, on = v > 7.6 && v < 8.3 ? 1 : 0; bits.set(i, (0.075 + 0.11 * (rand(i, 23) - 0.5)) * u, (0.6 - 0.25 * k) * u, (0.04 + 0.08 * (rand(i, 24) - 0.5)) * u, on, 0); }
    bits.commit();
  } };
}
export const SCENES = { 'q-tossed-salad': make };
