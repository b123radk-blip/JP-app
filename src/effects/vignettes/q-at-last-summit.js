// やっと at last (w1012800): a model mountain with a path winding up it. A hiker sets out fresh, takes off his jacket at the
// first bend (1.4), leans on his stick at the second (2.6), trudges through rain (3.3), crawls (4.3), pulls himself over the
// top edge (5.3) as the cloud there opens onto a sea of gold-rimmed cloud. He drops the rucksack (6.2), spreads his arms,
// and sinks onto the summit stone; held 7.0 to 9.4 with the whole path below him. Cloud closes, he fades; 10 s loop.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { fader, glow } from './scene-kit.js';
import { TOP, CX, CZ, way, mountain, path, flags, summit, summitFlag, clouds, rucksack, jacket, stick, hat } from './q-at-last-summit-parts.js';
const LOOP = 10, S = 0.39;
const LEGS = [[0.3, 1.35], [1.85, 2.55], [3.05, 4.15], [4.2, 5.15], [5.2, 5.75]];

function make(ctx, spec, stage) {
  const u = stage.u, hu = u * S, group = new THREE.Group(), { L } = places(stage, group);
  const W = new THREE.Group(); W.name = 'world'; W.position.copy(L(0, 0, 0)); group.add(W);
  const mount = mountain(u), top = summitFlag(u); W.add(mount, path(u), flags(u), summit(u), top);
  const cap = clouds(u, [[0.69, 0.82, 0.13, 0.12, -0.34], [0.95, 0.83, 0.13, 0.12, 0.34], [0.82, 0.9, 0.12, 0.14, -0.3], [0.73, 0.98, 0.08, 0.11, -0.36],
    [0.93, 0.99, 0.08, 0.12, 0.33], [0.82, 0.78, 0.15, 0.1, 0.3], [0.99, 0.94, 0.14, 0.11, 0.34], [0.88, 1.05, 0.12, 0.09, 0.3], [0.6, 0.76, 0.05, 0.09, -0.3], [1.06, 0.77, 0.05, 0.09, 0.3]], 'cloud-cap', { order: 7 });
  const low = [];
  for (let i = 0; i < 26; i++) { const x = 0.34 + (i % 13) * 0.095 + rand(i, 1) * 0.03; low.push([x, (i < 13 ? 0.38 : 0.23) + rand(i, 2) * 0.05, -0.42 + (i < 13 ? 0 : 0.03), 0.09 + rand(i, 3) * 0.035]); }
  const sea = clouds(u, low, 'cloud-sea', { base: 0xfdf6ee, shade: 0x9fa6c8, order: 3 });
  const rainCloud = clouds(u, [[-0.07, 0, 0, 0.07], [0.05, 0.015, 0.01, 0.085], [0.12, -0.01, 0, 0.055]], 'rain-cloud', { base: 0x97a2b4, shade: 0x58647a, order: 8 });
  W.add(cap, sea, rainCloud);
  const evening = glow(u, { color: 0xff9a3c, w: 1.3, h: 0.9 }); evening.rotation.set(0, 0, 0); evening.position.set(CX * u, 0.62 * u, -0.45 * u); W.add(evening);
  const drops = many([[G.capsule(0.0035 * u, 0.026 * u), 0x9fd0ff]], 26, 0.8); drops.userData.flies = true; drops.name = 'rain'; W.add(drops);
  const sun = new THREE.Group(); sun.name = 'sun'; const disc = new THREE.Mesh(new THREE.SphereGeometry(0.05 * u, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1bd })); disc.name = 'sun-disc';
  const halo = glow(u, { color: 0xffc65a, w: 0.34, h: 0.34 }); halo.rotation.set(0, 0, 0); halo.position.z = 0.01 * u; sun.add(disc, halo); W.add(sun);

  const man = toy(hu, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'tee', top: 0xf4b92c, bottom: 0x2d3f66, shoes: 0x3a261c, mustache: true });
  W.add(man.group);
  const D = man.dims;
  const coat = jacket(hu); coat.position.y = D.hip - 0.02 * hu; man.group.add(coat);
  man.head.add(hat(hu, D.headY / hu, D.headR / hu));
  const pole = stick(hu); man.group.add(pole);
  const pack = rucksack(hu); W.add(pack);
  const fade = fader(man.group), fadePack = fader(pack);
  const warm = new THREE.Color(0xffc98a), white = new THREE.Color(0xffffff), P = new THREE.Vector3(), Q = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gold = EASE.smooth(between(v, 3.8, 6.4)) * (1 - EASE.smooth(between(v, 9.3, 10)));
    mount.material.color.copy(white).lerp(warm, gold * 0.6);
    const open = EASE.inOut ? EASE.inOut(between(v, 5.62, 6.55)) : EASE.smooth(between(v, 5.62, 6.55));
    const shut = EASE.smooth(between(v, 9.35, 10));
    const o = open * (1 - shut);
    const C = cap.material.uniforms; C.part.value = o; C.k.value = 1 - o * o; C.ph.value = (v / LOOP) * Math.PI * 2; C.rim.value = gold;
    const Se = sea.material.uniforms; Se.k.value = o; Se.rim.value = 1; Se.ph.value = (v / LOOP) * Math.PI * 4;
    top.userData.phase.value = (v / LOOP) * Math.PI * 16;
    // the sun crosses and comes back unseen behind the mountain
    const s = between(v, 0, 8.6), back = EASE.smooth(between(v, 9.1, 10));
    sun.position.set(lerp(0.43, 1.3, s) * u, (0.66 + 0.34 * Math.sin(Math.PI * (0.12 + 0.68 * s))) * u, -0.4 * u);
    if (back > 0) sun.position.set(lerp(1.3, 0.43, back) * u, lerp(0.66 + 0.34 * Math.sin(Math.PI * 0.8), 0.66 + 0.34 * Math.sin(Math.PI * 0.12), back) * u - Math.sin(Math.PI * back) * 0.3 * u, -0.4 * u);
    halo.set(0.45 + 0.45 * gold, 0); evening.set(Math.min(1, gold * 1.3), 0);

    // where the hiker is
    let seg = 0; while (seg < 4 && v >= LEGS[seg + 1][0]) seg++;
    const [a, b] = LEGS[seg], k = between(v, a, b), e = seg === 4 ? EASE.smooth(k) : k;
    const p = way(seg, e, 0.03), q = way(seg, Math.min(1, e + 0.02), 0.03), dir = Math.sign(q[0] - p[0]) || (seg % 2 ? -1 : 1);
    man.reset(); man.idle(t, LOOP);
    const onTop = EASE.smooth(between(v, 5.75, 6.1));
    P.set(p[0] * u, p[1] * u, (p[2] + 0.012) * u); Q.set((CX - 0.015) * u, (TOP + 0.048) * u, (CZ + 0.03) * u);
    man.group.position.copy(P).lerp(Q, onTop);
    const walking = k > 0 && k < 1 ? 1 : 0, ramp = walking * Math.min(1, k * 8, (1 - k) * 8);
    // turn toward the way he goes; ease the turn at each bend
    const prevDir = seg === 0 ? dir : -dir, turn = EASE.smooth(between(v, a, a + 0.3));
    let yaw = lerp(prevDir, dir, turn) * 1.05;
    const rest = seg < 4 ? EASE.smooth(between(v, b, b + 0.15)) * (1 - EASE.smooth(between(v, LEGS[seg + 1][0] - 0.2, LEGS[seg + 1][0]))) : 0;
    yaw *= 1 - 0.55 * rest; yaw *= 1 - onTop; yaw += 0.3 * EASE.smooth(between(v, 7.0, 7.7));
    man.group.rotation.set(0, yaw, 0);
    const crawl = inOut(v, 4.15, 0.3, 5.1, 0.3), tired = inOut(v, 2.5, 0.3, 2.95, 0.2);
    const rain = inOut(v, 3.0, 0.3, 4.0, 0.3);
    man.legs(e * (seg === 0 ? 3 : 2.5), ramp * (1 - crawl * 0.5));
    // crawling: tipped forward on hands and knees, rocking
    man.group.rotation.order = 'YXZ'; man.group.rotation.x = crawl * 1.15;
    man.group.position.y += crawl * 0.035 * u;
    const sink = EASE.inOut ? EASE.inOut(between(v, 7.0, 7.7)) : EASE.smooth(between(v, 7.0, 7.7));
    const up = EASE.smooth(between(v, 6.45, 7.0)) * (1 - EASE.smooth(between(v, 9.3, 9.6)));
    const breathe = bump(v, 6.6, 1.1);
    man.sit(sink, 0.002 * u);
    man.lean(tired * 0.55 + rain * 0.25 + 0.18 * between(v, 3.05, 3.4) * (1 - between(v, 5.5, 5.9)) - breathe * 0.25 - sink * 0.12, 0);
    man.look(0, -tired * 0.35 - rain * 0.3 + crawl * 0.7 + breathe * 0.45 + sink * 0.1, 0);
    man.face(v < 1.35 ? 'happy' : v < 2.4 ? 'neutral' : v < 5.8 ? 'sleepy' : 'happy', 1);
    man.blink(Math.max(bump(v, 1.0, 0.2), tired, bump(v, 6.9, 0.7), bump(v, 8.6, 0.2)));
    // the jacket comes off at the first bend and is rolled onto the rucksack
    const off = EASE.smooth(between(v, 1.35, 1.8));
    coat.visible = off < 0.98; coat.position.set(0, D.hip - 0.02 * hu + Math.sin(off * Math.PI) * 0.32 * hu + off * 0.15 * hu, -off * 0.17 * hu);
    coat.scale.set(1 - off * 0.45, 1 - off * 0.7, 1 - off * 0.45);
    const pulling = inOut(v, 1.35, 0.2, 1.65, 0.2);
    for (const side of ['L', 'R']) {
      const x = side === 'L' ? 1 : -1;
      if (crawl > 0.01) man.arm(side, [x * 0.13 * hu, (0.1 + 0.05 * Math.sin(v * 9 + x * 1.6)) * hu, 0.2 * hu], crawl);
      else if (pulling > 0.01) man.arm(side, [x * 0.26 * hu, 0.58 * hu, 0.1 * hu], pulling);
      else if (up > 0.01) man.arm(side, [x * 0.5 * hu, lerp(0.64, 0.5, sink) * hu, lerp(0.06, 0.1, sink) * hu], up);
      else if (side === 'R') man.arm('R', [-0.21 * hu, (0.4 - tired * 0.02) * hu, (0.13 + 0.05 * Math.sin(e * 16) * ramp + tired * 0.08) * hu], 1);
    }
    pole.visible = v < 4.15 || v >= 9.75;
    pole.position.copy(man.handPos('R')); pole.position.z += D.handR; pole.rotation.set(0, 0, -0.08);
    const vis = v > 9.5 ? (v < 9.75 ? 1 - between(v, 9.5, 9.75) : between(v, 9.75, 10)) : 1;
    if (v >= 9.75) { const f = way(0, 0, 0.03); man.group.position.set(f[0] * u, f[1] * u, (f[2] + 0.012) * u); man.group.rotation.set(0, 1.05, 0); man.sit(0); man.lean(0); coat.visible = true; coat.position.set(0, D.hip - 0.02 * hu, 0); coat.scale.set(1, 1, 1); man.face('happy', 1); }
    fade(vis);
    // rucksack: on his back, then let fall beside him
    const drop = v >= 9.75 ? 0 : EASE.in(between(v, 6.05, 6.45));
    man.group.updateMatrix();
    P.set(0, D.hip + 0.02 * hu, -0.19 * hu).applyMatrix4(man.group.matrix);
    Q.set((CX - 0.15) * u, (TOP + 0.004) * u, (CZ + 0.07) * u);
    pack.position.copy(P).lerp(Q, drop); pack.position.y += Math.sin(drop * Math.PI) * 0.03 * u;
    pack.rotation.copy(man.group.rotation); pack.rotation.set(pack.rotation.x * (1 - drop), pack.rotation.y * (1 - drop) - 0.3 * drop, bump(v, 6.45, 0.35) * 0.15, 'YXZ');
    fadePack(vis);
    // rain over the third stretch
    const R = rainCloud.material.uniforms; R.k.value = rain; rainCloud.visible = rain > 0.01;
    if (rain > 0) rainCloud.position.set(man.group.position.x, man.group.position.y + 0.38 * u, man.group.position.z + 0.02 * u);
    else rainCloud.position.set(CX * u, 0.8 * u, CZ * u);
    for (let i = 0; i < 26; i++) {
      const f = (v * 2.2 + rand(i, 4)) % 1;
      drops.set(i, rainCloud.position.x + (rand(i, 5) - 0.5) * 0.26 * u, rainCloud.position.y - (0.04 + f * 0.33) * u, rainCloud.position.z + (rand(i, 6) - 0.3) * 0.08 * u, rain > 0.05 ? rain : 0.001, -0.12);
    }
    drops.visible = rain > 0.05; drops.commit();
  } };
}
export const SCENES = { 'q-at-last-summit': make };
