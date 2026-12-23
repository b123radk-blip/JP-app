// 鼻 nose (w1486720): 花の匂いで鼻がかゆくなりました. A huge marble nose on a gallery plinth, under one spotlight. A yellow
// daisy floats in from the right and stops under it (0-1.6). The nostrils widen, a golden thread of scent is drawn up
// (1.7-3.2). A pause, then the itch: a wing trembles, wrinkles run over the bridge, it leans back and holds (3.5-5.2), and
// sneezes (5.25): a puff, every petal flies off, the plinth rocks. Hold (6-8.4): the nose a bit crooked, one petal on its
// tip, the bald daisy. The petals drift back and the daisy floats out again (8.4-9.8). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, beam } from './scene-kit.js';
import { nose, plinth, mount, wall, daisy, thread, PETALS } from './q-marble-nose-parts.js';

const LOOP = 10, S = 0.68, YAW = 0.66;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const back = wall(u); back.position.copy(L(0.82, 0.62, -0.42)); group.add(back);
  const cone = beam(u, { len: 1.05, r0: 0.05, r1: 0.4, color: 0xfff0d0 }); cone.position.copy(L(0.9, 1.45, -0.2)); cone.rotation.z = -Math.PI / 2 - 0.2; group.add(cone);
  const stand = new THREE.Group(); stand.position.copy(L(0.6, 0, -0.04)); group.add(stand);
  const base = plinth(u); stand.add(base);
  const pin = mount(u); pin.position.set(-0.03 * u, 0.205 * u, -0.02 * u); 
  const N = nose(), body = new THREE.Group(), turn = new THREE.Group();   // body: lean and crook about the back of the base
  N.mesh.position.set(0, -0.09, -0.02); turn.add(N.mesh); body.add(turn); body.scale.setScalar(S * u); body.rotation.order = 'YXZ'; group.add(body);
  const floor = shadow(u, { w: 0.85, d: 0.45 }); floor.position.copy(L(0.66, 0.003, 0)); group.add(floor);
  const top = shadow(u, { w: 0.36, d: 0.24 }); top.position.set(0, 0.207 * u, 0); stand.add(top);
  const D = daisy(u); D.group.scale.setScalar(1.18); group.add(D.group, D.petals);
  const rest = V(0.86, 0.4, 0.29), away = V(1.36, 0.27, 0.3);      // daisy head: under the nose / out to the right
  const base0 = L(0.6, 0.485, -0.05);
  const inNose = (x, y, z, lean) => V(x, y - 0.09, z - 0.02).multiplyScalar(S * u).applyEuler(new THREE.Euler(lean, YAW, 0, 'YXZ')).add(base0);
  const threads = [-1, 1].map((s) => { const a = L(rest.x - 0.01, rest.y + 0.03, rest.z), b = inNose(s * 0.13, 0.11, 0.3, -0.13), c = inNose(s * 0.14, 0.24, 0.27, -0.13);
    const m1 = a.clone().lerp(b, 0.35).add(V(s * 0.05 * u, 0.0, 0.07 * u)), m2 = a.clone().lerp(b, 0.75).add(V(-s * 0.02 * u, -0.035 * u, 0.04 * u));
    const t = thread(u, [a, m1, m2, b, c]); group.add(t); return t; });
  const puffs = Array.from({ length: 9 }, () => { const p = glow(u, { color: 0xdfe8f2, w: 0.2, power: 1.4 }); group.add(p); return p; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), size = V(1, 1, 1), P = V(0, 0, 0), Y = V(0, 1, 0);
  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { come: [0, 1.6], sniff: [1.7, 1.2], lean: [3.9, 0.95], snap: [5.2, 0.16, 'in'], settle: [5.36, 0.55, 'out'], home: [8.4, 1.35] });
    // the nose
    const itch = inOut(v, 3.45, 0.4, 5.1, 0.2), leanBack = T.lean - T.snap, forward = T.snap - T.settle;
    const lean = -0.1 - 0.34 * leanBack + 0.2 * forward + 0.05 * wobble(v, 5.9, 0.8, 2.4);
    const crook = (T.settle - T.home) * 0.17;
    body.position.copy(base0); body.rotation.set(lean, YAW, -crook);
    body.position.y += (0.035 * leanBack - 0.012 * forward) * u;
    N.U.flare.value = 1.05 * inOut(v, 1.7, 1.0, 2.9, 0.5) + 0.12 * bump(v, 2.3, 0.3) + 0.9 * inOut(v, 4.2, 0.7, 5.2, 0.15) + 0.5 * bump(v, 5.3, 0.4);
    N.U.tw.value = itch * Math.sin(v * 2 * Math.PI * 7) * (0.55 + 0.45 * Math.sin(v * 5));
    N.U.wr.value = inOut(v, 3.7, 0.7, 5.2, 0.25) * (0.85 + 0.15 * Math.sin(v * 2 * Math.PI * 4));
    // the plinth rocks once
    const rock = 0.04 * wobble(v, 5.3, 0.9, 1.7);
    stand.rotation.z = rock; stand.position.y = L(0, 0, 0).y + Math.abs(rock) * 0.3 * u;
    // the daisy
    const near = T.come - T.home, bob = Math.sin(v / LOOP * Math.PI * 2 * 4) * 0.008;
    const hx = lerp(away.x, rest.x, near) + 0.045 * forward + 0.02 * wobble(v, 5.3, 1, 2), hy = lerp(away.y, rest.y, near) + bob - 0.025 * bump(v, 5.22, 0.6);
    D.group.position.copy(L(hx, hy, rest.z)); D.group.rotation.set(0.62, 0, 0.2 + 0.06 * Math.sin(v / LOOP * Math.PI * 4) - 0.35 * bump(v, 5.22, 0.7) + 0.1 * (1 - near));
    D.group.updateMatrix();
    // petals: on the head; blown off at 5.25; petal 0 lands on the tip of the nose
    const tip = inNose(-0.07, 0.345, 0.525, -0.1 - 0.34 * leanBack + 0.2 * forward);
    for (let i = 0; i < PETALS; i++) {
      const a = i / PETALS * Math.PI * 2 + 0.2, layer = i % 2;
      const at = V(Math.cos(a) * 0.035 * u, (0.005 + layer * 0.008) * u, Math.sin(a) * 0.035 * u).applyMatrix4(D.group.matrix);
      Q.copy(D.group.quaternion).multiply(Q2.setFromAxisAngle(Y, -a)).multiply(Q2.setFromEuler(E.set(0, 0, 0.12 + layer * 0.1)));
      const off = between(v, 5.24 + rand(i, 1) * 0.1, 6.2 + rand(i, 2) * 0.6), ret = timeline(v, { r: [8.35 + rand(i, 3) * 0.35, 1.15] }).r;
      const k = (1 - Math.pow(1 - off, 3)) * (1 - ret);
      let end;
      if (i === 0) end = tip;
      else end = L(0.3 + rand(i, 4) * 1.05, 0.008 + rand(i, 5) * 0.012, 0.16 + rand(i, 6) * 0.24);   // they all come down to the floor
      P.copy(at).lerp(end, k);
      const arc = Math.sin(Math.PI * k);
      P.y += arc * (0.08 + rand(i, 7) * 0.3) * u * (i === 0 ? 0.8 : 1); P.x += arc * (rand(i, 8) - 0.35) * 0.3 * u; P.z += arc * 0.05 * u;
      const spin = i === 0 ? Math.PI * 4 : (3 + rand(i, 9) * 4) * Math.PI;
      Q2.setFromEuler(E.set(i === 0 ? 1.35 : (rand(i, 10) * 0.9), rand(i, 11) * 6, i === 0 ? -1.0 : 0));
      Q.slerp(Q2, Math.min(1, k * 1.6)); Q.multiply(Q2.setFromAxisAngle(V(1, 0, 0.4).normalize(), Math.sin(Math.PI * k) * spin));
      D.petals.setMatrixAt(i, M.compose(P, Q, size.setScalar(1.18 + (i === 0 ? 0.55 * k : 0))));
    }
    D.petals.instanceMatrix.needsUpdate = true;
    // the scent is drawn up
    threads.forEach((t, i) => t.set(between(v, 1.75 + i * 0.1, 2.5 + i * 0.1) * 1.12, between(v, 2.75, 3.4), v / LOOP));
    // the sneeze: a puff out of the nostrils, forward and down
    puffs.forEach((p, i) => {
      const s = between(v, 5.25 + i * 0.018, 6.15 + i * 0.05), e = 1 - Math.pow(1 - s, 3);
      const from = inNose((i % 2 ? 1 : -1) * 0.13, 0.08, 0.32, -0.1);
      p.position.copy(from).add(V((0.2 + 0.3 * rand(i, 12)) * e * u, (-0.08 - 0.14 * rand(i, 13)) * e * u, (0.14 + 0.12 * rand(i, 14)) * e * u));
      p.scale.setScalar(0.35 + 1.4 * e); p.set(s > 0 && s < 1 ? 0.55 * Math.sin(Math.PI * Math.sqrt(s)) * (1 - s * 0.4) : 0);
    });
    floor.set(1); top.set(0.8); cone.set(0.5);
  } };
}
export const SCENES = { 'q-marble-nose': make };
