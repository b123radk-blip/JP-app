// ごちそう treat (w1593590): by candlelight under a big armchair, mice sit at a plank table on cotton reels. Three waiter
// mice in white aprons carry in nine dishes bigger than themselves (0.2-5.2); the old host lifts a hazelnut cup (5.3) while
// the guests gaze, sniff together with folded paws (6.2-7.2) and begin (7.4-9.3); the laden table is held, then the dishes
// fade for the next serving (9.45-9.95). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, fader } from './scene-kit.js';
import * as P from './q-mouse-banquet-parts.js';
const LOOP = 10, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = THREE.MathUtils.smootherstep;
const TOP = 0.146;
// where each dish stands: cheese, chestnut, strawberry, peas, pie, cream puff, ham, grapes, walnut chest
const SPOT = [[0.02, -0.06, 1.14], [0.19, 0.095, 0.78], [-0.4, 0.07, 0.95], [-0.25, -0.07, 0.98], [-0.11, 0.1, 0.78], [0.23, -0.075, 0.95], [0.38, 0.02, 0.85], [0.37, -0.11, 0.95], [-0.255, 0.1, 0.8]];
const ORDER = [0, 3, 2, 5, 8, 7, 4, 1, 6];                        // the order they come in
const GUESTS = [[-0.39, 0.21, -0.25, 0.3], [-0.22, 0.21, -0.25, 0.15], [0.04, 0.21, -0.25, 0], [0.3, 0.21, -0.25, -0.2], [-0.56, 0.015, 0.14, 0.9]];
const HOST = [0.56, 0.11, 0.09, -0.5], TINT = [0xffffff, 0xe0c4a8, 0xf4ecec, 0xcfb8a4, 0xfff0dc, 0xf0f4ff, 0xffffff, 0xdcc0a0, 0xf0e4e0];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0.8, 0.095, 0)); set.rotation.x = 0.29; set.scale.setScalar(1.1); group.add(set);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); set.add(o); return o; };
  const halo = at(glow(u, { color: 0xc8701c, w: 1.3, h: 0.95 }), 0, 0.36, -0.34);
  set.add(P.floor(u), P.armchair(u), P.table(u), P.candles(u));
  at(shadow(u, { w: 1.2, d: 0.45 }), 0, 0.004, 0.02).set(0.9);
  const flames = P.CANDLES.map(([x, y, z], i) => { const h = 0.17 + (i === 2 ? 0.1 : 0), f = at(new THREE.Mesh(P.flameGeo(u), new THREE.MeshBasicMaterial({ color: 0xffd060 })), x, y + 0.068 + h, z); f.name = 'flame'; f.userData.flies = true;
    f.userData.glow = at(glow(u, { color: 0xffa030, w: 0.24, power: 2.4 }), x, y + 0.095 + h, z + 0.005); return f; });
  const dishes = P.dishes(u), fades = dishes.map((d) => { set.add(d); d.userData.flies = true; return fader(d); });
  // ---- the mice: all bodies, heads and arms are instances ----
  const parts = P.mouseParts(u), N = 9, inst = (mesh, n, name) => { const m = new THREE.InstancedMesh(mesh.geometry, mesh.material, n); m.name = name; m.userData.flies = true; m.frustumCulled = false; set.add(m); return m; };
  const bodies = inst(parts.body, N, 'mouse-bodies'), heads = inst(parts.head, N, 'mouse-heads'), arms = inst(parts.arm, N * 2, 'mouse-arms'), aprons = inst(parts.apron, 3, 'aprons');
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) { col.set(TINT[i]); bodies.setColorAt(i, col); heads.setColorAt(i, col); arms.setColorAt(i * 2, col); arms.setColorAt(i * 2 + 1, col); }
  const things = P.hostThings(u); things.matrixAutoUpdate = false; set.add(things);
  const cup = P.hazelCup(u); set.add(cup);
  const M = new THREE.Matrix4(), B = new THREE.Matrix4(), H = new THREE.Matrix4(), Ar = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(), p = V(), s = V(), one = V(1, 1, 1);
  const tr = (x, y, z, rx = 0, ry = 0, rz = 0, sc = 1) => M.compose(p.set(x * u, y * u, z * u), q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), s.setScalar(sc));
  // one mouse: arm lift (0 down, 1.5 forward, 2.9 up), spread outward, head pitch / yaw / roll
  function mouse(i, [x, y, z, yaw], sc, { lift = 0.5, liftR = lift, spread = 0.1, nod = 0, turn = 0, roll = 0, lean = 0 }) {
    B.copy(tr(x, y, z, lean, yaw, 0, sc)); bodies.setMatrixAt(i, B);
    H.multiplyMatrices(B, tr(0, 0.132, 0.004, nod, turn, roll)); heads.setMatrixAt(i, H);
    for (const [k, side] of [[0, -1], [1, 1]]) { const a = k ? lift : liftR; Ar.multiplyMatrices(B, tr(side * 0.04, 0.105, 0.016, -a, 0, side * spread * (a > 2 ? 1.9 : 1) - side * 0.35 * Math.max(0, 1 - Math.abs(a - 1.3)))); arms.setMatrixAt(i * 2 + k, Ar); }
    return { B, H };
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const clear = between(v, 9.45, 9.95), gaze = between(v, 5.0, 5.4) * (1 - between(v, 9.3, 9.8));
    flames.forEach((f, i) => { const k = 1 + 0.12 * Math.sin(t * Math.PI * 2 * 2.1 + i * 2) + 0.07 * Math.sin(t * Math.PI * 2 * 3.4 + i); f.scale.set(1, k, 1); f.rotation.z = 0.06 * Math.sin(t * Math.PI * 2 * 1.3 + i); f.userData.glow.set(0.45 + 0.08 * k); });
    halo.set(0.55 + 0.04 * Math.sin(t * Math.PI * 2 * 0.7));
    // ---- the waiters and their dishes: dish n is set down at 0.95 + 0.52 n ----
    const carrying = [null, null, null];
    ORDER.forEach((d, n) => {
      const [sx, sz, sc] = SPOT[d], land = 0.95 + 0.52 * n, w = n % 3, inn = between(v, land - 0.95, land - 0.3), put = S(v, land - 0.3, land), out = between(v, land, land + 0.55);
      const wz = 0.235 + 0.012 * w, wx = v < land ? lerp(0.82, sx, inn) : lerp(sx, 0.82, out);
      if (v > land - 0.95 && v < land + 0.55) carrying[w] = { x: wx, z: wz, dir: v < land - 0.3 ? -1.25 : v < land + 0.08 ? Math.PI : 1.25, walk: v < land - 0.3 || v > land, hold: v < land ? 1 - put * 0.4 : 0, gone: between(wx, 0.72, 0.82) };
      const obj = dishes[d], carried = v < land - 0.3, here = v >= land - 0.95 || v < 0;
      const cx = carried ? wx : lerp(sx, sx, put), cy = 0.262, k = carried ? 0 : put;
      obj.position.set(cx * u, (lerp(cy, TOP, k) + Math.sin(Math.PI * k) * 0.09 + (carried ? 0.006 * Math.abs(Math.sin(v * 16)) : 0)) * u, lerp(wz, sz, k) * u);
      const size = 1.14 * sc * (carried ? 0.9 * (1 - between(wx, 0.72, 0.82)) : lerp(0.9, 1, k));
      obj.scale.setScalar(Math.max(0.001, size)); fades[d](here ? 1 - clear : 0);
    });
    for (let w = 0; w < 3; w++) {
      const c = carrying[w], i = 6 + w;
      if (!c) { mouse(i, [0.8, 0, 0.25, 0], 0.001, {}); aprons.setMatrixAt(w, B); continue; }
      const step = c.walk ? Math.abs(Math.sin(v * 16 + w)) : 0;
      mouse(i, [c.x, 0.004 + step * 0.012, c.z, c.dir], Math.max(0.001, 0.92 * (1 - c.gone)), { lift: c.hold ? 2.75 * c.hold + 0.2 : 0.4 + 0.5 * Math.sin(v * 16), liftR: c.hold ? 2.75 * c.hold + 0.2 : 0.4 - 0.5 * Math.sin(v * 16), spread: 0.25, nod: -0.1 }); aprons.setMatrixAt(w, B);
    }
    // ---- the guests: watch each dish come, gaze, sniff together, begin ----
    const sniff = bump(v, 6.25, 0.3) + bump(v, 6.6, 0.3) + bump(v, 6.95, 0.3), fold = between(v, 5.7, 6.1) * (1 - between(v, 7.35, 7.6)), eat = between(v, 7.45, 7.8) * (1 - between(v, 9.1, 9.5));
    const nNow = Math.min(8, Math.max(0, Math.floor((v - 0.3) / 0.52))), watch = SPOT[ORDER[nNow]][0], was = SPOT[ORDER[Math.max(0, nNow - 1)]][0];
    const eye = lerp(was, watch, between(v - 0.3 - nNow * 0.52, 0, 0.2)) * (1 - gaze) * between(v, 0.1, 0.4);
    GUESTS.forEach((g, i) => {
      const chew = eat * (0.5 + 0.5 * Math.sin(v * 13 + i * 2)), tremble = gaze * (1 - eat) * 0.025 * Math.sin(v * 38 + i);
      mouse(i, g, 1.2, { lift: lerp(lerp(0.7, 1.35, fold), 2.0 - chew * 0.35, eat), spread: lerp(lerp(0.15, -0.32, fold), -0.1, eat),
        nod: -0.26 * sniff + eat * 0.17 + chew * 0.08 + 0.015 * Math.sin(v * 2.5 + i), turn: (eye - g[0]) * 0.8 * (1 - gaze) - g[3] * 0.6 + tremble, roll: (i % 2 ? 0.08 : -0.08) * (1 - eat), lean: eat * 0.12 });
    });
    const toast = S(v, 5.2, 5.9) * (1 - S(v, 9.25, 9.85));
    const h = mouse(5, HOST, 1.38, { lift: lerp(0.9, 2.35, toast) + 0.04 * Math.sin(v * 3) * toast, liftR: lerp(0.5, 1.3, fold), spread: 0.35, nod: -0.12 * toast - 0.2 * sniff * (1 - toast * 0.5), turn: -0.15 + 0.15 * toast });
    things.matrix.copy(h.H); things.matrixWorldNeedsUpdate = true;
    Ar.fromArray(arms.instanceMatrix.array, 11 * 16); cup.position.set(0, -0.062 * u, 0.018 * u).applyMatrix4(Ar); cup.scale.setScalar(1.3); cup.rotation.z = -0.12 * toast;
    for (const m of [bodies, heads, arms, aprons]) m.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-mouse-banquet': make };
