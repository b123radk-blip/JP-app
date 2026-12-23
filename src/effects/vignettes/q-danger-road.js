// 危ない dangerous (w1218380): a mountain road at night that simply ends over a gorge. A barrier's red lamp breathes on the
// broken edge (once a second), the rail hangs torn into the depth, stones come loose and fall. Loop 10 s: 0.2-1.4 headlights
// grow out of the fog on the left; 0.8-3.6 a small car comes on; 3.0 brake lights flare, 3.4 it dips on its springs;
// 3.6-7.6 it waits, its beams reaching out into nothing; 7.6-9.4 it backs away into the fog.
import * as THREE from 'three';
import { acts, inOut, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { ball, still } from './toy-people-kit.js';
import { ROAD, EDGE, rocks, road, rail, barrier, car, glow, mist, beams, stone } from './q-danger-road-parts.js';

const LOOP = 10, FAR = 0.275, STOP = 0.44, BX = 0.745, BZ = 0.055, TILT = 0.3;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  // the model is tipped a little toward the viewer about the road, so its surface is seen from above
  const dio = new THREE.Group(), world = new THREE.Group(); dio.name = 'diorama'; world.name = 'plan';
  dio.position.copy(L(0, ROAD, 0)); dio.rotation.x = TILT; world.position.y = -ROAD * u; dio.add(world); group.add(dio);
  const put = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); world.add(o); return o; };
  world.add(rocks(u), road(u), rail(u));
  const bar = put(barrier(u), BX, ROAD, BZ); bar.rotation.y = -0.8; bar.scale.setScalar(1.3);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xff3020 });
  const lamp = put(new THREE.Mesh(ball(0.027, 0, 0, 0, 1, 1.1, 1).scale(u, u, u), lampMat), BX, ROAD + 0.185, BZ); lamp.name = 'warninglamp';
  const halo = put(glow(u, 0xff2414, 0.2, 0.2, 'lampglow', 2), BX, ROAD + 0.185, BZ + 0.035);
  const redFog = put(glow(u, 0xc01208, 0.8, 0.6, 'redfog', 1.6), BX + 0.03, ROAD + 0.12, -0.1);
  const redRoad = put(glow(u, 0xff1a10, 0.34, 0.2, 'redsheen', 1.4), BX - 0.04, ROAD + 0.008, 0.06); redRoad.rotation.x = -Math.PI / 2;

  const c = car(u); world.add(c.group); c.group.scale.setScalar(1.18);
  const beam = beams(u, 0.72); c.body.add(beam.mesh); beam.mesh.position.set(0.14 * u, 0.07 * u, 0);
  const headGlow = glow(u, 0xffe0a0, 0.17, 0.17, 'headglow', 2.2); c.body.add(headGlow); headGlow.position.set(0.155 * u, 0.07 * u, 0.09 * u);
  const tailGlow = glow(u, 0xff1c10, 0.17, 0.14, 'tailglow', 2); c.body.add(tailGlow); tailGlow.position.set(-0.14 * u, 0.07 * u, 0.09 * u);
  const pool = glow(u, 0xffd890, 0.46, 0.22, 'headpool', 1.2); world.add(pool); pool.rotation.x = -Math.PI / 2;
  const cut = new THREE.Plane(), cutN = new THREE.Vector3();                    // (the pool is scaled so it ends at the edge)

  // mist: thin fog behind, layers down in the gorge
  const fogs = [
    [put(mist(u, 0x5a708f, 1.3, 0.4, 1.3, 'fogfar'), 0.82, 0.7, -0.3), 0.42],
    [put(mist(u, 0x7f9abb, 0.8, 0.2, 2.2, 'gorgefog2'), 1.02, 0.16, -0.12), 1.1],
    [put(mist(u, 0x8aa4c4, 1.25, 0.18, 5.7, 'gorgefog3'), 0.8, 0.045, 0.19), 0.75],
    [put(mist(u, 0x8aa0bc, 0.42, 0.34, 0.4, 'leftfog'), 0.24, ROAD + 0.14, -0.1), 0.36],
  ];
  for (const [m, k] of fogs) m.material.uniforms.k.value = k;

  const N = 8, pebbles = many([[stone(u), 0xc4b29c]], N, 0.35); pebbles.userData.flies = true; world.add(pebbles);
  const chips = still(u, [0, 1, 2, 3, 4].map((i) => [ball(0.01 + 0.006 * rand(i, 2), 0.74 + 0.02 * i, ROAD + 0.006, -0.04 - 0.1 * rand(i, 5) + 0.02 * i, 1.3, 0.7, 1), 0x6d6258]), 'chips', { glow: 0.2 });
  world.add(chips);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the car: out of the fog, braking, waiting, backing away
    const come = between(v, 0.9, 3.6), back = EASE.smooth(between(v, 7.6, 9.4));
    const x = lerp(lerp(FAR, STOP, 1 - (1 - come) ** 1.7), FAR, back);
    const seen = EASE.smooth(between(v, 0.8, 2.0)) * (1 - EASE.smooth(between(v, 8.5, 9.5)));
    const lit = EASE.smooth(between(v, 0.15, 1.3)) * (1 - EASE.smooth(between(v, 8.8, 9.7)));
    c.group.position.set(x * u, ROAD * u, 0.02 * u); c.group.visible = seen > 0.01;
    for (const m of c.mats) m.opacity = seen;
    c.wheels.forEach((w) => { w.rotation.z = -(x - FAR) / 0.033; });
    const dip = v > 3.35 && v < 5 ? wobble(v, 3.35, 1.6, 1.25) : 0;
    c.body.rotation.z = -0.075 * dip - 0.012 * inOut(v, 2.9, 0.5, 3.5, 0.3);
    c.body.position.y = -0.004 * u * Math.abs(dip);
    c.body.visible = c.group.visible;
    // lights
    c.head.color.setRGB(1, 0.9, 0.68);
    headGlow.material.uniforms.k.value = 0.9 * lit; beam.mat.uniforms.k.value = lit;
    const brake = inOut(v, 2.9, 0.25, 7.4, 0.5), flare = inOut(v, 2.9, 0.25, 3.8, 0.9);
    c.tail.color.setRGB(0.3 + 0.7 * brake, 0.04 + 0.08 * flare, 0.03);
    tailGlow.material.uniforms.k.value = (0.2 + 0.4 * brake + 0.4 * flare) * seen;
    // the pool of light on the wet road, never past the broken edge
    const a = x + 0.18, b = Math.min(a + 0.44, EDGE[4] + 0.02);
    pool.position.set((a + b) / 2 * u, (ROAD + 0.01) * u, 0.02 * u); pool.scale.x = (b - a) / 0.46;
    pool.material.uniforms.k.value = 0.5 * lit;
    // the warning lamp breathes once a second, softly
    const p = 0.5 - 0.5 * Math.cos(2 * Math.PI * v), h = EASE.smooth(p);
    lampMat.color.setRGB(0.45 + 0.55 * h, 0.04 + 0.16 * h, 0.03 + 0.08 * h);
    halo.material.uniforms.k.value = 0.25 + 0.75 * h; redFog.material.uniforms.k.value = 0.12 + 0.34 * h;
    redRoad.material.uniforms.k.value = 0.15 + 0.5 * h;
    for (const [m] of fogs) m.material.uniforms.phase.value = v / LOOP;
    // stones come loose at the edge and fall into the dark
    for (let i = 0; i < N; i++) {
      const at = (i * LOOP / N + 0.7 * rand(i, 1)) % LOOP, f = ((v - at + LOOP) % LOOP) / 1.5;
      const x0 = 0.85 + 0.03 * rand(i, 3), z = -0.1 + 0.22 * rand(i, 4);
      if (f >= 1) { pebbles.set(i, x0 * u, 0, 0, 0, 0); continue; }
      const roll = Math.min(1, f / 0.28), drop = Math.max(0, (f - 0.28) / 0.72);
      const size = (1.25 + 0.8 * rand(i, 6)) * Math.min(1, f * 8) * (1 - EASE.smooth(between(drop, 0.7, 1)));
      pebbles.set(i, (x0 - 0.035 + 0.05 * roll * roll + 0.09 * drop) * u, (ROAD + 0.01 - 0.5 * drop * drop) * u, (z + 0.03) * u, size, -7 * f);
    }
    pebbles.commit();
  } };
}
export const SCENES = { 'q-danger-road': make };
