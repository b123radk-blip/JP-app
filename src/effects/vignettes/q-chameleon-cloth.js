// 変わる to change (w1510790): a chameleon walks its rocking walk along a branch while a fabric shop's cloths pass behind.
// Each new cloth, the colour runs through it from nose to tail like ink. 10 s: 0-0.8 green on green; 0.8-2.2 the orange
// cloth comes, 1.3-2.2 it turns orange; 2.6-4 violet, 3.1-4 it turns; 4.3-5.4 the tartan cloth, it stops; 5.4-6 one eye
// to the cloth, then to us; 6-6.8 it swells and strains, colours run; 6.8-7.6 tartan; held to 9; 9-10 back to green.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { smooth } from './toy-people-kit.js';
import { cloths, shop, branch, leafGeo, skin, chameleon, W } from './q-chameleon-cloth-parts.js';

const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'world'; world.position.copy(L(0, 0, 0)); group.add(world);
  const hang = cloths(u); hang.mesh.position.set(0.86 * u, 0.6 * u, -0.24 * u);
  const look = skin(); look.uni.uInv = { value: 1 / u };
  const cam = chameleon(u, look);
  cam.group.position.set(0.86 * u, 0.455 * u, 0.03 * u); cam.group.scale.setScalar(1.19);
  world.add(hang.mesh, shop(u), branch(u), cam.group);
  const rings = many([[new THREE.TorusGeometry(0.028 * u, 0.006 * u, 8, 24), 0xd9b25c]], 8, 0.35); rings.name = 'rings'; world.add(rings);
  const leaves = many([[leafGeo(u), 0x6fae3a]], 9, 0.35); leaves.name = 'leaves'; world.add(leaves);
  const knots = many([[new THREE.SphereGeometry(0.018 * u, 10, 8).scale(1.5, 0.8, 0.6), 0x4a2f1c]], 6, 0.2); knots.name = 'knots'; world.add(knots);
  const wrap = (x, span) => ((x % span) + span) % span;
  for (const d of [rings, leaves, knots]) d.userData.flies = true;   // they leave at one end and come back at the other, unseen

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // how many cloths have gone by (0..4: the round closes)
    const slide = (a, b) => smooth(between(v, a, b));
    const gone = slide(0.8, 2.3) + slide(2.6, 4.1) + slide(4.3, 5.4) + slide(9.0, 9.98);
    const o = gone * W;
    hang.uni.o.value = o;
    // the coat: each wave runs from one pattern to the next
    const waves = [[1.25, 2.15, 0, 1], [3.05, 3.95, 1, 2], [6.0, 6.3, 2, 0], [6.3, 6.6, 0, 1], [6.6, 6.9, 1, 2], [6.9, 7.65, 2, 3], [9.1, 9.9, 3, 0]];
    let from = 0, to = 0, front = 0;
    for (const [a, b, p, q] of waves) if (v >= a) { from = p; to = q; front = between(v, a, b) * 1.12; }
    look.uni.from.value = from; look.uni.to.value = to; look.uni.front.value = front;

    // the walk goes while the cloths go by: rocking, a step back before every step forward
    const walking = inOut(v, 0.7, 0.25, 2.1, 0.25) + inOut(v, 2.5, 0.25, 3.9, 0.25) + inOut(v, 4.2, 0.25, 5.1, 0.3) + inOut(v, 8.95, 0.2, 9.75, 0.22);
    const step = gone * Math.PI * 2 * 2;
    const swell = inOut(v, 6.0, 0.6, 7.6, 0.5), strain = inOut(v, 6.1, 0.3, 6.8, 0.3), proud = inOut(v, 7.3, 0.5, 8.8, 0.5);
    const breath = Math.sin(t * Math.PI * 2 * 4 / LOOP);
    cam.group.position.x = (0.86 + 0.018 * walking * Math.sin(step * 2)) * u + 0.0025 * u * strain * Math.sin(v * 30);
    cam.trunk.position.y = (0.007 * walking * Math.abs(Math.sin(step)) + 0.012 * proud) * u;
    cam.trunk.rotation.z = 0.025 * walking * Math.sin(step * 2) + 0.075 * proud - 0.03 * strain;
    cam.trunk.scale.set(1 - 0.01 * swell, 1 + 0.15 * swell + 0.02 * proud + 0.012 * breath, 1 + 0.2 * swell + 0.015 * breath);
    for (const l of cam.legs) {
      l.group.rotation.z = 0.34 * walking * Math.sin(step + l.phase);
      l.group.position.y = (0.015 + 0.028 * walking * Math.max(0, Math.cos(step + l.phase))) * u;
    }
    // the eyes: swivel about; go round after violet; one to the cloth, one to us; content when proud
    const round = between(v, 3.95, 4.55), stare = inOut(v, 5.3, 0.25, 5.75, 0.2), us = inOut(v, 5.75, 0.25, 8.8, 0.4);
    for (const { turn, s } of cam.eyes) {
      let yaw = 0.35 * Math.sin(v * Math.PI * 2 * 3 / LOOP + (s > 0 ? 0 : 2.2)) + 0.15, pitch = 0.2 * Math.sin(v * Math.PI * 2 * 2 / LOOP + s);
      if (round > 0 && round < 1) { const k = Math.sin(Math.PI * round); yaw = lerp(yaw, 0.6 * Math.cos(round * Math.PI * 4), k); pitch = lerp(pitch, 0.6 * Math.sin(round * Math.PI * 4), k); }
      if (s > 0) { yaw = lerp(lerp(yaw, -0.95, stare), -0.12, us); pitch = lerp(lerp(pitch, 0.6, stare), 0.02, us); } else { yaw = lerp(yaw, 0.8, stare + us); pitch = lerp(pitch, 0.4, stare + us); }
      turn.rotation.set(-pitch, s > 0 ? yaw : Math.PI - yaw, 0, 'YXZ');
    }
    const edge = (x) => Math.min(1, Math.max(0, Math.min(x - 0.29, 1.45 - x) / 0.09));
    for (let i = 0; i < 8; i++) { const x = 0.27 + wrap(i * 0.15 + 0.06 - o, 1.2); rings.set(i, x * u, 1.093 * u, -0.22 * u, edge(x)); }
    rings.commit();
    // leaves and knots go by with the branch (two rounds of the 1.2 span per cloth)
    for (let i = 0; i < 9; i++) {
      const x = 0.27 + wrap(i * 0.135 + 0.05 * (i % 3) + 0.04 - o, 1.2), low = i % 3 !== 0;
      leaves.set(i, x * u, (low ? 0.248 : 0.318) * u, (i % 2 ? 0.05 : -0.03) * u, edge(x) * (0.7 + 0.1 * (i % 3)), (low ? -1.2 - 0.25 * (i % 2) : 2.5) + 0.08 * Math.sin(t * Math.PI * 2 * 3 / LOOP + i));
    }
    leaves.commit();
    for (let i = 0; i < 6; i++) { const x = 0.27 + wrap(i * 0.2 + 0.07 - o, 1.2); knots.set(i, x * u, (0.262 + 0.02 * (i % 3)) * u, 0.047 * u, edge(x), 0.2 * (i % 2)); }
    knots.commit();
  } };
}
export const SCENES = { 'q-chameleon-cloth': make };
