// 最初 (w1293990) [landscape]: daybreak, a meadow of untouched snow, loop 10 s. 0-1.4 nothing but a last flake. 1.4-2.8 a red
// fox comes out of the firs on the right and stops at the edge of the white. 2.9 it lifts one black paw, holds it, looks at us
// (3.3-4.1), 4.3 sets it down: the first print, big and blue, crystals glitter round it. It looks at it, 5.3-7.2 walks out over
// the field, a fine line of prints growing behind it, sits and looks at the rising sun. 7.2-9.0 held. 9.0-9.8 the wind draws
// soft snow over everything, the fox is gone with it, and the meadow is new again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, mist, fader } from './scene-kit.js';
import { ground, meadow, ridge, firs, fence, fox, MAXP } from './q-first-footprints-parts.js';

const LOOP = 10, S = 1.2, AHEAD = 0.125, D = 0.66, STEP = 0.064;
const curve = (pts) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
const WALK = curve([[1.13, 0.14], [0.99, 0.17], [0.82, 0.18], [0.66, 0.12], [0.53, 0.01], [0.44, -0.07]]), LEN = WALK.getLength();
// the path by distance, running straight on past both ends
function at(d) {
  const k = Math.min(1, Math.max(0, d / LEN)), p = WALK.getPointAt(k), t = WALK.getTangentAt(k);
  if (d < 0 || d > LEN) p.addScaledVector(t, d - k * LEN);
  return { x: p.x, z: p.z, tx: t.x, tz: t.z };
}
const PRINTS = [{ x: 0.99, z: 0.245, s: 0.082, a: Math.PI - 0.06, d: 0 }];
for (let i = 1, d = 0.15; d < D - 0.04 && i < MAXP; i++, d += STEP) {
  const q = at(d + AHEAD - 0.02), side = (i % 2 ? 1 : -1) * 0.014;
  PRINTS.push({ x: q.x - q.tz * side, z: q.z + q.tx * side, s: 0.04, a: Math.atan2(q.tz, q.tx), d });
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const snow = meadow(u); root.add(snow.mesh);
  PRINTS.forEach((p, i) => snow.U.uP.value[i].set(p.x, p.z, p.s, p.a));
  root.add(ridge(u, -0.47, 0.3, 0.63, 0x7a74b8, 1), ridge(u, -0.43, 0.3, 0.55, 0xaaa6de, 4), firs(u), fence(u));
  const put = (m, x, y, z) => { m.position.set(x * u, y * u, z * u); root.add(m); return m; };
  const dawn = put(glow(u, { color: 0xff5f8a, w: 1.3, h: 0.46, power: 1.1 }), 0.95, 0.5, -0.5);
  const halo = put(glow(u, { color: 0xffb050, w: 0.46 }), 0.6, 0.62, -0.49);
  put(new THREE.Mesh(new THREE.CircleGeometry(0.07 * u, 40), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })), 0.6, 0.61, -0.485).name = 'sun';
  const f = fox(u); root.add(f.group); f.group.scale.setScalar(S); const fade = fader(f.group);
  const flake = many([[G.sphere(0.011 * u), 0xffffff]], 1, 0.9); flake.userData.flies = true; root.add(flake);
  const blown = many([[G.sphere(0.008 * u, 0, 0, 0, 1.8, 0.8, 1), 0xf4f6ff]], 90, 0.8); blown.userData.flies = true; root.add(blown);
  const veil = put(mist(u, { color: 0xeaf0ff, w: 0.7, h: 0.22 }), 0.9, 0.25, 0.2);
  const glints = Array.from({ length: 6 }, (_, i) => put(glow(u, { color: 0xffffff, w: 0.045, power: 3 }), 0, 0, 0));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { come: [1.4, 1.4], lift: [2.9, 0.45], down: [4.25, 0.3, 'in'], go: [5.3, 1.9], sit: [7.15, 0.55], sweep: [9.0, 0.8] });
    // where the fox is: in from behind the firs, then along the path
    const q = at(T.go * D), inx = (1 - T.come) * 0.2, inz = (1 - T.come) * -0.17;
    const x = q.x + inx, z = q.z + inz, y = ground(x, z);
    const coming = T.come < 1 ? Math.atan2(-0.17, -0.55) : 0;
    let head = Math.atan2(-q.tz, q.tx);
    if (T.come < 1) head = lerp(Math.atan2(-0.17, -0.24) + Math.PI * 2, head, between(T.come, 0.6, 1));
    head = lerp(head, 2.55, T.sit);                                     // turns to the sun
    f.group.position.set(x * u, (y - 0.004) * u, z * u); f.group.rotation.y = head;
    const walking = bump(v, 1.4, 1.4) + bump(v, 5.3, 1.9), k = Math.min(1, walking * 2.2);
    const phase = v < 4 ? T.come * 2.5 : T.go * 3.5;
    const raise = T.lift * (1 - T.down), sit = T.sit;
    f.body.position.set(-0.085 * u, (0.14 - 0.066 * sit + 0.006 * Math.abs(Math.sin(phase * Math.PI * 2)) * k) * u, 0);
    f.body.rotation.z = 0.62 * sit;
    f.legs.forEach((l, i) => {
      const w = Math.sin((phase + [0, 0.5, 0.5, 0][i]) * Math.PI * 2);
      let hip = 0.42 * w * k, knee = -0.55 * Math.max(0, Math.cos((phase + [0, 0.5, 0.5, 0][i]) * Math.PI * 2)) * k;
      const near = i === 1;                                             // local +z is the side toward the viewer while it walks left
      if (near) { hip += 0.95 * raise; knee += -1.75 * raise; }
      if (l.front) { hip -= 0.62 * sit; l.hip.scale.y = 1 + 0.16 * sit; }
      else { hip = lerp(hip, 0.75, sit); knee = lerp(knee, -2.35, sit); }
      l.hip.rotation.z = hip; l.knee.rotation.z = knee;
    });
    const usLook = inOut(v, 3.25, 0.4, 3.95, 0.35), atPrint = inOut(v, 4.55, 0.35, 5.1, 0.35), sun = T.sit;
    f.head.rotation.set(0, 1.3 * usLook + 0.3 * atPrint, -0.55 * atPrint - 0.35 * T.lift * (1 - T.down) * (1 - usLook) - 0.62 * sit + 0.22 * sun, 'YZX');
    f.head.rotation.x = -0.1 * usLook;
    f.eyes.scale.y = 1 - 0.85 * (bump(v, 3.7, 0.18) + bump(v, 8.2, 0.2));
    f.eyes.position.y = 0.028 * u * (1 - f.eyes.scale.y);
    f.tail.rotation.set(0, lerp(Math.sin(t * Math.PI * 2 / 2.5) * 0.16, 1.35, sit), lerp(0.12 + 0.1 * k, -0.1, sit));
    const there = between(v, 1.35, 1.85) * (1 - between(v, 9.1, 9.7));
    fade(there);
    snow.U.uFox.value.set(x, z, there);
    // the prints: the first as the paw comes down, the others as the fox passes; the wind takes them, right to left
    PRINTS.forEach((p, i) => {
      const born = i ? between(T.go * D, p.d - 0.02, p.d + 0.015) : between(v, 4.42, 4.62);
      const front = lerp(1.6, 0.2, T.sweep);
      snow.U.uA.value[i] = born * (1 - between(p.x, front - 0.05, front + 0.12));
    });
    snow.U.uT.value = t * Math.PI * 2 / 2.5;
    // the last flake
    const s = between(v, 0.1, 2.9);
    flake.set(0, (0.82 + 0.035 * Math.sin(s * 9)) * u, lerp(0.86, ground(0.82, 0.1) + 0.008, s) * u, 0.1 * u, between(v, 0.1, 0.5) * (1 - between(v, 2.9, 3.4))); flake.commit();
    // the wind
    const gust = between(v, 8.9, 9.2) * (1 - between(v, 9.6, 9.95));
    for (let i = 0; i < 90; i++) {
      const bx = lerp(1.65, 0.15, between(v, 8.9, 10)) + (rand(i, 1) - 0.5) * 0.45, bz = -0.2 + rand(i, 2) * 0.5;
      blown.set(i, bx * u, (ground(bx, bz) + 0.01 + rand(i, 3) ** 2 * 0.16 + 0.015 * Math.sin(v * 9 + i)) * u, bz * u, gust * (0.4 + rand(i, 4) * 0.8), 0.25);
    }
    blown.commit();
    veil.position.x = lerp(1.35, 0.5, between(v, 8.9, 10)) * u; veil.set(gust * 0.65, t / LOOP);
    // crystals round the first print
    const shine = between(v, 4.5, 4.8) * (1 - between(v, 9.0, 9.4));
    glints.forEach((g, i) => {
      const a = i * 1.05 + 0.4, r = 0.092 + 0.02 * (i % 2), gx = PRINTS[0].x + Math.cos(a) * r * 1.15, gz = PRINTS[0].z + Math.sin(a) * r * 0.8;
      g.position.set(gx * u, (ground(gx, gz) + 0.016) * u, gz * u);
      g.set(shine * (0.35 + 0.65 * Math.max(0, Math.sin(t * Math.PI * 2 / 1.25 + i * 2.1))) + 0.6 * bump(v, 4.45, 0.6), 0);
    });
    dawn.set(0.95, 0); halo.set(0.75, 0);
  } };
}
export const SCENES = { 'q-first-footprints': make };
