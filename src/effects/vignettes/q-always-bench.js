// いつも always (w1188890): a music-box island in four season quarters turns once in 8 s. In every quarter the same old man
// sits on the same green bench with the same red cup. Every 2 s the next season reaches the front, and its man does exactly
// the same thing at the same moment of his turn: lifts the cup (-0.75 s), drinks (0 s), lowers it and nods to us (+0.6 s).
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, solid } from './scene-kit.js';
import { stageBase, trees, bench, cup, SEASONS } from './q-always-bench-parts.js';

const LOOP = 8, TAU = Math.PI * 2;

function make(ctx, spec, stage) {
  const u = stage.u, tu = u * 0.77, group = new THREE.Group(), { L } = places(stage, group);
  const rig = new THREE.Group(); rig.name = 'rig'; rig.position.copy(L(0.8, 0.22, -0.02)); rig.rotation.x = 0.36; group.add(rig);
  const turn = new THREE.Group(); turn.name = 'turn'; rig.add(turn);
  turn.add(stageBase(u), trees(u));
  const men = SEASONS.map((s, q) => {
    const seat = new THREE.Group(); seat.name = 'seat-' + s.name; turn.add(seat);
    const man = toy(tu, { age: 'elder', hair: 'short', hairColor: 'grey', skin: 'light', mustache: true, outfit: 'suit', top: 0x8a5330, tie: 0x2f4a3a, bottom: 0x39424f, shoes: 0x2a1c14 });
    const mug = cup(u);
    mug.scale.multiplyScalar(0.9); man.group.add(mug); seat.add(bench(u, man.dims.seat / u), man.group);
    return { seat, man, mug };
  });
  // the weather of each quarter travels with it
  const fall = SEASONS.map((s, q) => {
    if (q === 3) return null;
    const geo = q === 1 ? new THREE.SphereGeometry(0.009 * u, 7, 5) : new THREE.SphereGeometry(0.016 * u, 7, 5).scale(1, 0.25, 0.7);
    const d = many([[geo, s.fleck === 0xffe6f0 ? 0xffb3d1 : s.fleck]], 34, 0.6); d.userData.flies = true; turn.add(d); return d;
  });
  const sunAt = [-0.41, 0.83, 0.08];   // beside the summer tree (quarter 3, to the stage's -x)
  const sun = new THREE.Group(); sun.name = 'sun'; sun.position.set(sunAt[0] * u, sunAt[1] * u, sunAt[2] * u); turn.add(sun);
  const gold = new THREE.MeshBasicMaterial({ color: 0xffd63a }), disc = [new THREE.SphereGeometry(0.052, 24, 16)];
  for (let i = 0; i < 10; i++) disc.push(G.capsule(0.007, 0.028, 0, 0.088, 0, 0).rotateZ(i / 10 * TAU));
  sun.add(solid(u, gold, 'sun-disc', ...disc));
  const halo = glow(u, { color: 0xffc23a, w: 0.34, h: 0.34 }); sun.add(halo);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const phi = v / LOOP * TAU;
    turn.rotation.y = phi;
    men.forEach(({ seat, man, mug }, q) => {
      const a = q * Math.PI / 2 + phi;
      seat.position.set(Math.sin(q * Math.PI / 2) * 0.39 * u, 0, Math.cos(q * Math.PI / 2) * 0.39 * u);
      seat.rotation.y = q * Math.PI / 2 - 0.5 * Math.sin(a);     // the two at the sides stay half turned to us
      const p = ((v - (LOOP - 2 * q)) % LOOP + LOOP * 1.5) % LOOP - LOOP / 2;   // seconds since he was dead in front
      const up = EASE.smooth(between(p, -0.75, -0.25)) * (1 - EASE.smooth(between(p, 0.2, 0.6)));
      const tip = EASE.smooth(between(p, -0.3, -0.05)) * (1 - EASE.smooth(between(p, 0.1, 0.25)));
      const nod = bump(p, 0.55, 0.5);
      const d = man.dims, head = d.seat + d.neck - d.hip + d.headY + 0.05 * tu;
      man.reset(); man.idle(v, LOOP);
      man.sit(1, d.seat); man.face(nod > 0.1 || up < 0.2 ? 'smile' : 'neutral', 1); man.blink(Math.max(tip, bump(p, 1.3, 0.2)));
      man.look(-0.25 * nod * Math.sin(a), -0.5 * nod + 0.2 * tip, 0);
      const rest = [-0.075 * tu, d.seat + 0.085 * tu, 0.13 * tu], lip = [-0.045 * tu, head - d.headR * 0.55, d.headR * 0.95 + 0.04 * tu];
      man.arm('R', [0, 1, 2].map((i) => lerp(rest[i], lip[i], up)), 1);
      man.arm('L', [0.075 * tu, d.seat + 0.045 * tu, 0.11 * tu], 1);
      const h = man.handPos('R');
      mug.position.set(h.x + 0.028 * u * up, h.y + 0.022 * u, h.z + 0.022 * u);
      mug.rotation.set(-0.75 * tip, 0, 0);
    });
    fall.forEach((d, q) => {
      if (!d) return;
      for (let i = 0; i < 34; i++) {
        const age = (v * (q === 1 ? 2 : 3) / LOOP + rand(i, q + 50)) % 1;
        const a = q * Math.PI / 2 + (rand(i, q + 60) - 0.5) * 1.3, r = 0.14 + rand(i, q + 70) * 0.4;
        const sway = Math.sin(age * 9 + i) * 0.025, y = lerp(q === 1 ? 0.92 : 0.8, 0.01, age);
        const size = Math.min(1, age * 8, (1 - age) * 8);
        d.set(i, (Math.sin(a) * r + sway) * u, y * u, Math.cos(a) * r * u, size, q === 1 ? 0 : age * 7 + i);
      }
      d.commit();
    });
    sun.rotation.y = -phi; sun.children[0].rotation.z = Math.sin(phi * 2) * 0.3;
    halo.set(0.75, 0);
  } };
}
export const SCENES = { 'q-always-bench': make };
