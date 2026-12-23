// 二十歳 twenty years old (w1600790), "彼女は二十歳になりました": a blue winter dusk in a shrine garden. A young woman in a
// red and gold furisode walks up between two rows of ten stone lanterns; with each step the pair beside her lights: two,
// four ... twenty. Loop 10 s: 0.4-4.9 the walk, 5.0 she turns to us, 5.6 spreads her long sleeves, 6.3-7.6 bows and
// lifts her head, held above the twenty lights to 9.2; then she and the lights fade and she is at the foot again.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { fader } from './scene-kit.js';
import { ground, lanterns, sparkles, backdrop, kimono, along, CX } from './q-twenty-candles-parts.js';

const LOOP = 10, START = -0.04, END = 1.14, GO = 0.4, THERE = 4.9;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.position.copy(L(0, 0, 0)); group.add(world);
  world.add(backdrop(u), ground(u));
  const lamp = lanterns(u); world.add(lamp.group);
  const her = toy(u, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'sweater', top: 0xb81026, bottom: 0xb81026, shoes: 0xf4ecdc });
  const robe = kimono(u, her);
  const woman = new THREE.Group(); woman.name = 'woman'; woman.add(her.group); world.add(woman);
  const fade = fader(woman);
  const flakes = many([[G.sphere(0.0065 * u), 0xffffff]], 60, 0.9); flakes.userData.flies = true; world.add(flakes);
  const stars = sparkles(u, 26); world.add(stars);
  const tint = new THREE.Color();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = v >= 9.6;                                            // faded out: set back at the foot of the path
    const w = back ? 0 : between(v, GO, THERE), walk = w < 0.1 ? w * w / 0.18 : w > 0.9 ? 1 - (1 - w) ** 2 / 0.18 : (w - 0.05) / 0.9;
    const k = lerp(START, END, walk), P = along(k), moving = back ? 0 : inOut(v, GO, 0.4, THERE - 0.35, 0.35);
    const turn = back ? 0 : EASE.smooth(between(v, 4.95, 5.75));
    const spread = back ? 0 : EASE.smooth(between(v, 5.55, 6.3));
    const bow = back ? 0 : inOut(v, 6.35, 0.65, 7.15, 0.65);
    const size = lerp(0.82, 0.73, walk);
    const steps = (END - START) * 9 / 1.0, phase = walk * steps / 2;
    her.reset(); her.idle(t, LOOP);
    her.face('smile', 1); her.blink(bump(v, 2.2, 0.2) + bump(v, 8.3, 0.22) + bow * 0.9);
    her.legs(phase, moving * 0.6);
    her.lean(bow * 0.55, 0);
    her.look(0, -bow * 0.28 - 0.04);
    for (const s of [1, -1]) {
      const side = s > 0 ? 'L' : 'R';
      // hands folded low in front while she walks, then out wide to show the sleeves
      const x = lerp(0.075, 0.35, spread), y = lerp(0.37, 0.5, spread) - 0.09 * bow, z = lerp(0.12, 0.04, spread) + 0.09 * bow;
      her.arm(side, [s * x * u, y * u, z * u], 1);
    }
    her.group.rotation.y = Math.PI * (1 - turn);
    her.group.position.y = 0.006 * u * Math.abs(Math.sin(phase * Math.PI * 2)) * moving;
    robe.update(spread, Math.sin(phase * Math.PI * 2) * moving, Math.sin(phase * Math.PI * 2) * moving + 0.15 * Math.sin(t * Math.PI * 2 / 5));
    woman.position.set(CX * u, (P.y - 0.01) * u, (P.z + 0.01) * u); woman.scale.setScalar(size);
    fade(v < 9.6 ? 1 - between(v, 9.2, 9.55) : between(v, 9.65, 9.98));

    const out = between(v, 9.2, 9.75), flare = inOut(v, 7.2, 0.6, 8.8, 0.5);
    for (let i = 0; i < 20; i++) {
      const pair = Math.floor(i / 2) / 9;
      const lit = back ? 0 : Math.max(0, Math.min(1, (k - pair + 0.03) / 0.07)) * (1 - out);
      lamp.set(i, EASE.smooth(lit), flare);
    }
    lamp.commit();

    for (let i = 0; i < 60; i++) {
      const fall = (v / LOOP + rand(i, 1)) % 1;
      flakes.set(i, (0.25 + 1.12 * rand(i, 2) + 0.025 * Math.sin(fall * 14 + i)) * u, (1.2 - 1.2 * fall) * u, (-0.3 + 0.62 * rand(i, 3)) * u, (0.45 + 0.65 * rand(i, 4)) * Math.sin(Math.PI * fall) ** 0.3, 0);
    }
    flakes.commit();
    // snow catching the light: slow glints round the lanterns while all twenty burn
    const all = back ? 0 : inOut(v, 5.0, 0.8, 9.0, 0.5);
    for (let i = 0; i < 26; i++) {
      const q = lamp.where[(i * 7) % 20], beat = Math.max(0, Math.sin((v / LOOP * (3 + (i % 3)) + rand(i, 8)) * Math.PI * 2)) ** 4;
      stars.put(i, q.x + (rand(i, 9) - 0.5) * 0.13, q.y + (rand(i, 10) - 0.35) * 0.1, q.z + 0.06, 0.5 + 0.6 * beat);
      stars.setColorAt(i, tint.setRGB(1, 0.85, 0.6).multiplyScalar(all * beat * 0.9));
    }
    stars.instanceMatrix.needsUpdate = true; stars.instanceColor.needsUpdate = true;
  } };
}
export const SCENES = { 'q-twenty-candles': make };
