// 知らせる to let know (w1420410): the valley before sunrise, every window black; only the rooster on his post sees the thin
// gold line behind the hills. 0-1.3 he turns to it; 1.3-2.1 looks back at the sleeping village; 2.1-2.8 draws up, spreads
// his wings; 2.8-6.9 HELD: he crows, golden arcs run over the roofs and each place answers with a light (house, shutter and
// nightcap, houses, the mill wheel turns, last the barn and its cows); 5.8-7.6 the sun rises; 7.2-7.9 he nods; 8.4-9.7 dawn
// runs back to night. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still, ball } from './toy-people-kit.js';
import { mist, glow, mat, rbox, solid } from './scene-kit.js';
import { sky, call, hills, valley, ground, house, sleeper, cow, wheel, rooster } from './q-rooster-tells-parts.js';
const LOOP = 10, BEAK = [0.59, 0.68];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), B = stage.box;
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const sk = sky(u); put(sk.mesh, 0.9, 0.55, -0.45);
  const [far, near] = hills(u); put(far, 0.92, 0, -0.43); put(near, 0.92, 0, -0.4);
  group.add(valley(u, B));
  const wave = call(u); put(wave.mesh, BEAK[0], BEAK[1], 0.1);

  // houses: [x, z, width, wall, roof, lights at]
  const HOUSES = [[0.75, -0.02, 0.175, 0x8a8a9c, 0x5a2c30, 3.55], [0.75, -0.25, 0.11, 0x7a7a90, 0x33304a, 4.05], [0.96, -0.15, 0.13, 0x94909c, 0x4a2a2c, 4.35],
    [0.96, 0.09, 0.13, 0x80809a, 0x3a3450, 4.65], [1.12, -0.3, 0.105, 0x84849a, 0x55303a, 4.95], [1.13, -0.08, 0.12, 0x76768e, 0x40283a, 5.15]];
  const wins = [];                                                        // [position, width, height, time]
  HOUSES.forEach(([x, z, w, wall, roof, at], i) => {
    const y = ground(x, z) - 0.006; put(house(u, w, wall, roof, 'house'), x, y, z);
    for (const s of i ? [0.17, -0.2] : [0.16]) wins.push([L(x + s * w, y + w * (s < 0 ? 0.57 : 0.4), z + w * 0.31 + 0.004), w * (i ? 0.2 : 0.46), w * (i ? 0.22 : 0.46), at + (s < 0 ? 0.12 : 0)]);
  });
  // first house: two shutters and a sleeper who comes to look
  const h0 = wins[0], shutters = [-1, 1].map((s) => {
    const hinge = new THREE.Group(); hinge.position.copy(h0[0]); hinge.position.x += s * h0[1] * u / 2; hinge.position.z += 0.012 * u; group.add(hinge);
    hinge.add(still(u, [[rbox(h0[1] / 2, h0[2], 0.006, 0.002).translate(-s * h0[1] / 4, 0, 0), 0x2e6a5a], [rbox(h0[1] / 2 - 0.01, 0.006, 0.008, 0.002).translate(-s * h0[1] / 4, 0, 0), 0x1c4438]], 'shutter', { glow: 0.3 }));
    return { hinge, s };
  });
  const head = sleeper(u, 0x5a7ac8); group.add(head);
  // the mill
  const mx = 1.32, mz = -0.2, my = ground(mx, mz) - 0.01;
  put(still(u, [[new THREE.CylinderGeometry(0.05, 0.068, 0.2, 28).translate(0, 0.1, 0), 0x8c8894], [new THREE.ConeGeometry(0.075, 0.085, 28).translate(0, 0.24, 0), 0x3c2838], [ball(0.012, 0, 0.285, 0), 0x3c2838]], 'mill', { glow: 0.12 }), mx, my, mz);
  const wh = wheel(u); put(wh, mx - 0.015, my + 0.11, mz + 0.085);
  wins.push([L(mx + 0.022, my + 0.178, mz + 0.058), 0.022, 0.028, 5.4]);
  // the barn, its doors and two cows
  const bx = 1.25, bz = 0.1, by = ground(bx, bz) - 0.008, BW = 0.23;
  put(house(u, BW, 0x7c3428, 0x2c2430, 'barn'), bx, by, bz);
  const dz = bz + BW * 0.31;
  wins.push([L(bx, by + 0.062, dz + 0.001), 0.156, 0.118, 5.75]);
  const cows = [-0.038, 0.039].map((dx, i) => { const c = cow(u); group.add(c); return { c, dx, i }; });
  const doors = [-1, 1].map((s) => {
    const hinge = new THREE.Group(); put(hinge, bx + s * 0.082, by + 0.062, dz + 0.01);
    hinge.add(solid(u, mat.wood(u, 0x5a2a1c, { along: 'y' }), 'barn-door', rbox(0.082, 0.122, 0.008, 0.002).translate(-s * 0.041, 0, 0), rbox(0.08, 0.01, 0.012, 0.002).translate(-s * 0.041, 0.036, 0), rbox(0.08, 0.01, 0.012, 0.002).translate(-s * 0.041, -0.036, 0)));
    return { hinge, s };
  });
  // every window, and the warm halo round it
  const paneGeo = rbox(1, 1, 0.01, 0.002); const panes = new THREE.InstancedMesh(paneGeo, new THREE.MeshBasicMaterial(), wins.length); panes.name = 'windows'; group.add(panes);
  const halo = glow(u, { color: 0xffffff, w: 1, h: 1 });
  const halos = new THREE.InstancedMesh(halo.geometry, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: dot() }), wins.length); halos.name = 'window-glow'; group.add(halos);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), DARK = new THREE.Color(0x070912), LIT = new THREE.Color(0xffc45a), BARN = new THREE.Color(0x9a5418), BLACK = new THREE.Color(0);

  // the post and the rooster
  put(solid(u, mat.wood(u, 0x6a4a30, { along: 'y' }), 'fence-post', new THREE.CylinderGeometry(0.048, 0.056, 0.27, 24).translate(0, 0.135, 0), new THREE.SphereGeometry(0.048, 24, 8).scale(1, 0.25, 1).translate(0, 0.27, 0)), 0.445, -0.01, 0.2);
  put(solid(u, mat.wood(u, 0x503826, { along: 'x' }), 'fence-rails', rbox(0.3, 0.028, 0.02, 0.008).translate(0, 0.18, 0), rbox(0.3, 0.028, 0.02, 0.008).translate(0, 0.085, 0),
    rbox(0.03, 0.21, 0.03, 0.008).translate(-0.14, 0.105, 0)), 0.33, 0.0, 0.17);
  const R = rooster(u); R.group.scale.setScalar(1.12); put(R.group, 0.455, 0.268, 0.2);
  const fog = [mist(u, { w: 1.1, h: 0.16, color: 0x7890bc }), mist(u, { w: 0.9, h: 0.13, color: 0x8ca0c8, seed: 3 })];
  put(fog[0], 0.97, 0.19, -0.17); put(fog[1], 1.0, 0.07, 0.15);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = (a, b, e = EASE.smooth) => e(between(v, a, b));
    const back = 1 - k(8.5, 9.7);
    const day = lerp(0.04, 0.25, k(2.8, 5.6)) * back + 0.75 * k(5.6, 7.4) * back + 0.04 * (1 - back);
    sk.set(day); far.material.color.set(0x17284a).lerp(c.set(0x5a4a78), day); near.material.color.set(0x101e34).lerp(c.set(0x33385a), day);
    fog[0].set(0.55 * (1 - 0.5 * day), v / LOOP); fog[1].set(0.4 * (1 - 0.5 * day), (v / LOOP + 0.4) % 1);

    // the rooster
    const see = inOut(v, 0.4, 0.55, 1.45, 0.55), draw = k(2.15, 2.8) * (1 - k(6.8, 7.3)), crow = k(2.65, 2.95) * (1 - k(6.7, 7.0));
    const nod = bump(v, 7.3, 0.45) + bump(v, 7.75, 0.4);
    R.neck.rotation.y = -3.0 * see;
    R.neck.rotation.z = 0.34 * crow - 0.12 * draw * (1 - crow) - 0.5 * nod + 0.04 * Math.sin((v / LOOP) * Math.PI * 4);
    R.neck.scale.set(1, 1 + 0.2 * draw, 1);
    R.jaw.rotation.z = -0.75 * crow * (0.85 + 0.15 * Math.sin(v * 9));
    const flap = draw * (0.8 + 0.16 * Math.sin((v - 2.15) * 5));
    R.wings.forEach((w, i) => { w.rotation.set((i ? 0.5 : -0.5) * draw, 0, -flap * (i ? 1 : 1.25)); w.scale.setScalar(1 + 0.25 * draw); w.position.y = (0.215 + 0.025 * draw) * u; });
    R.tail.rotation.z = -0.16 * draw + 0.03 * Math.sin((v / LOOP) * Math.PI * 6);
    R.group.rotation.z = 0.08 * draw;

    wave.set(v - 2.85, crow * back + (1 - crow) * (1 - k(6.7, 7.6)) * k(3.0, 3.2) * 0.8);
    wins.forEach(([p, w, h, at], i) => {
      const on = k(at, at + 0.25) * back, barn = i === wins.length - 1;
      panes.setMatrixAt(i, M.compose(p, Q, S.set(w * u, h * u, u))); panes.setColorAt(i, c.copy(DARK).lerp(barn ? BARN : LIT, on));
      P.copy(p); P.z += 0.02 * u; halos.setMatrixAt(i, M.compose(P, Q, S.set(w * 3.4, h * 3.4, 1)));
      halos.setColorAt(i, c.copy(BLACK).lerp(BARN, on * (0.7 + 0.5 * bump(v, at, 0.8))));
    });
    for (const m of [panes, halos]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
    const open = k(3.6, 4.0, EASE.out) * back;
    for (const { hinge, s } of shutters) hinge.rotation.y = s * 2.5 * open;
    const out = k(3.9, 4.4, EASE.back) * back;
    head.position.copy(h0[0]); head.position.y -= (0.045 - 0.008 * out) * u; head.position.z += 0.014 * u; head.scale.setScalar(Math.max(0.001, out)); head.visible = out > 0.01;
    wh.rotation.z = -Math.PI * 2 * EASE.smooth(between(v, 5.3, 9.9));
    for (const { hinge, s } of doors) hinge.rotation.y = s * 2.2 * k(5.7, 6.2) * back;
    for (const { c: cw, dx, i } of cows) {
      const o = k(5.95 + i * 0.2, 6.5 + i * 0.2) * back;
      cw.position.copy(L(bx + dx, by + 0.062 - 0.008 * (1 - o) + 0.004 * bump(v, 6.9 + i * 0.3, 0.5), dz + 0.006 + 0.022 * o)); cw.scale.setScalar(Math.max(0.001, 1.0 * Math.min(1, o * 1.4))); cw.visible = o > 0.01;
    }
  } };
}
// a soft round spot for the window halos
function dot() {
  const n = 32, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2), a = Math.max(0, 1 - r) ** 2 * 150; d.set([a, a, a, 255], (y * n + x) * 4); }
  const tx = new THREE.DataTexture(d, n, n); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true; return tx;
}
export const SCENES = { 'q-rooster-tells': make };
