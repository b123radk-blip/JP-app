// 寒い cold (w1210360): a man in a dark coat, cap and red scarf waits at a frosted bus shelter on a winter morning; his breath
// clouds white. The 9 s loop starts and ends on him hunched, arms wrapped round himself, shivering, the glass frosted over.
// 0-1.3 hug and shiver; 1.3-3 rubs his hands; 3-4.5 breathes into them; 4.5-5.8 hops from foot to foot; 5.8-7 pulls his
// scarf up; 7-9 wraps up again. The coffee beside him steams, thins and stops; frost and icicles grow (they draw back a
// little while he rubs, so the loop closes).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, tremble, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { coat, scarf, shelter, glass, icicles, bench, sign, ground, puddle, cup, billow } from './q-cold-busstop-parts.js';

const LOOP = 9, BIG = 1.12, NECK = 0.255;                       // NECK: the neck above the hips (torso space)
const PUFFS = [0.3, 1.75, 3.55, 4.95, 6.45, 7.85], LIFE = 1.6;
const SHIVERS = [[0.15, 0.8], [1.05, 0.55], [4.0, 0.5], [7.6, 0.75], [8.5, 0.45]];
// hand places in the man's own space: [right hand, left hand]
const HUG = [[0.11, 0.492, 0.142], [-0.11, 0.42, 0.158]];
const RUB = [[-0.024, 0.485, 0.18], [0.024, 0.485, 0.18]];
const BLOW = [[-0.028, 0.588, 0.176], [0.028, 0.588, 0.176]];
const TUG = [[-0.078, 0.57, 0.135], [0.078, 0.57, 0.135]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'stop'; set.position.copy(L(0, 0, 0)); group.add(set);
  const pane = glass(u), ice = icicles(u), mug = cup(u);
  ice.position.set(0, 1.072 * u, -0.005 * u);
  mug.position.set(1.04 * u, 0.226 * u, -0.11 * u); mug.scale.setScalar(1.35);
  set.add(ground(u), puddle(u), shelter(u), pane.mesh, ice, bench(u), sign(u), mug);
  const steam = billow(u, 0.17, 0.32, 1, 0); steam.mesh.position.set(1.04 * u, 0.54 * u, -0.105 * u); set.add(steam.mesh);

  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x465a80, trim: 0xa8b4c8, bottom: 0x2b303c, shoes: 0x241f22, cap: 0x2c3342 });
  man.group.scale.setScalar(BIG); group.add(man.group);
  const torso = man.head.parent, sc = scarf(u);
  sc.tail.position.set(0, (NECK - 0.01) * u, 0.096 * u); torso.add(coat(u), sc.wrap, sc.tail);
  const puffs = [0, 1, 2].map((i) => { const b = billow(u, 0.36, 0.28, 0, i * 7.3); group.add(b.mesh); return b; });
  const mouth = new THREE.Vector3(), fwd = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { rub: [1.3, 0.55], blow: [2.95, 0.55], tuck: [4.4, 0.45], tug: [5.75, 0.5], wrap: [7.05, 0.6] });
    let shake = 0;
    for (const [at, dur] of SHIVERS) shake += bump(v, at, dur);
    const tr = shake * tremble(v, 9);
    const hop = inOut(v, 4.5, 0.3, 5.5, 0.3), step = (v - 4.5) * 1.8;          // foot to foot
    const rubbing = inOut(v, 1.8, 0.25, 2.85, 0.25), rb = rubbing * Math.sin(v * Math.PI * 2 * 3.2);
    const up = inOut(v, 6.15, 0.45, 7.05, 0.55);                                // the scarf over his chin
    const hug = 1 - T.rub + T.tuck - T.tug + T.wrap;                            // how wrapped up he is
    const blow = T.blow - T.tuck;

    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(0.64 + 0.022 * hop * Math.sin(step * Math.PI * 2) + 0.005 * tr, 0, 0.1));
    man.group.rotation.y = -0.3;
    man.legs(step, hop * 0.9);
    man.hop((-0.008 * hug + 0.018 * hop * Math.abs(Math.sin(step * Math.PI * 2))) * u);
    man.lean(0.07 + 0.05 * hug + 0.06 * blow, 0.012 * tr + 0.045 * hop * Math.sin(step * Math.PI * 2));
    ['R', 'L'].forEach((side, i) => {
      const p = [0, 1, 2].map((k) => {
        let x = lerp(HUG[i][k], RUB[i][k], T.rub);
        x = lerp(x, BLOW[i][k], T.blow); x = lerp(x, HUG[i][k], T.tuck);
        x = lerp(x, TUG[i][k], T.tug); return lerp(x, HUG[i][k], T.wrap);
      });
      p[1] += (i ? -1 : 1) * 0.026 * rb + 0.052 * up + 0.006 * tr;
      p[0] += 0.005 * tr;
      man.arm(side, [p[0] * u, p[1] * u, p[2] * u], 1);
    });
    man.face('neutral', 1); man.blink(Math.max(0.3 + 0.2 * blow, bump(v, 2.3, 0.2), bump(v, 6.0, 0.2), bump(v, 8.2, 0.2)));
    let breathe = 0;
    for (const b of PUFFS) breathe += bump(v, b - 0.15, 0.7);
    man.look(0.05 * Math.sin((v / LOOP) * Math.PI * 2), -0.1 - 0.05 * hug - 0.14 * blow + 0.06 * breathe, 0.035 * tr);
    // shoulders up: the head sinks into the scarf
    man.head.position.y -= (0.014 * hug + 0.008 * shake) * u;
    sc.wrap.position.set(0, (NECK - 0.002 + 0.082 * up) * u, 0.004 * u);
    sc.wrap.scale.set(1 + 0.42 * up, 1 + 0.15 * up, 1 + 0.45 * up);
    sc.tail.rotation.z = 0.05 * tr + 0.08 * hop * Math.sin(step * Math.PI * 2);

    // breath: from the mouth, out and a little up, growing and thinning
    man.group.updateMatrix(); torso.updateMatrix(); man.head.updateMatrix();
    mouth.set(0, 0.088 * u, 0.135 * u).applyMatrix4(man.head.matrix).applyMatrix4(torso.matrix).applyMatrix4(man.group.matrix);
    puffs.forEach((p) => p.set(0, 0));
    PUFFS.forEach((born, i) => {
      const age = ((v - born) % LOOP + LOOP) % LOOP;
      if (age >= LIFE || A.u < 0) return;
      const f = age / LIFE, big = i === 2 ? 1.2 : 1, out = 1 - (1 - f) * (1 - f), b = puffs[i % 3];
      fwd.set(-0.3 - 0.05 * (i % 2), 0.09 * f * f - 0.05 * out, 0.1).multiplyScalar(out * u);
      b.mesh.position.copy(mouth).add(fwd); b.mesh.position.x -= 0.07 * u; b.mesh.position.y -= 0.028 * u; b.mesh.position.z += 0.05 * u;
      b.mesh.scale.setScalar(big * (0.28 + 0.95 * out));
      b.set(Math.min(1, f * 8) * (1 - f) ** 0.6 * 1.6, age * 0.8);
    });

    steam.set(inOut(v, 1.2, 0.7, 3.4, 2.6) * 1.25, v);
    const frost = 1 - inOut(v, 1.4, 1.6, 3.2, 4.4);
    pane.grow(0.3 + 0.7 * frost);
    ice.scale.y = 0.55 + 0.45 * frost;
  } };
}
export const SCENES = { 'q-cold-busstop': make };
