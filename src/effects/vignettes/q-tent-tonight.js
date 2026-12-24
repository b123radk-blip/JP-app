// 今夜 tonight (w1289520): a garden beside a house; the sky breathes from orange to night. 10 s loop: 0-2.2 a father and
// his boy, in pyjamas, carry pillows out of the lit door; 2.2-3.0 bow to the house as if for a long journey; 3.0-3.9
// crawl into the tent; a lantern comes on and the tent glows like a paper lamp: their shadows, a hand dog (4.4-5.9), a
// hand bird (6.0-7.5). In the window two made beds stay empty; the cat walks in (4.3) and lies across the best one. An
// owl lands, a hedgehog crosses, a star falls (7.3); the lantern sinks to a glimmer and a striped foot sticks out.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, fader } from './scene-kit.js';
import { sky, house, beds, cat, lawn, tent, shadows, hedgehog, owl, sockFoot, bunny, carried, WIN, TENT } from './q-tent-tonight-parts.js';

const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const heaven = put(sky(u), 0.82, 0.55, -0.46);
  put(house(u), 0, 0, 0); put(lawn(u), 0, 0, 0).rotation.x = 0.1;
  const floor = WIN.y - WIN.h / 2 + 0.008;
  put(beds(u), WIN.x, floor, -0.316).scale.set(1.1, 1.4, 1);
  const puss = put(cat(u), WIN.x, floor, -0.28);
  const camp = put(tent(u), TENT.x, 0, 0);
  const shade = shadows(u), slope = Math.atan2(TENT.d, TENT.h); group.add(shade);
  shade.position.copy(L(TENT.x, 0.012, TENT.d + 0.012)); shade.rotation.x = -slope;
  const light = put(glow(u, { color: 0xffb040, w: 0.95, h: 0.75, power: 2.4 }), TENT.x, 0.14, 0.24);
  const hog = put(hedgehog(u), 1.3, 0, 0.29), bird = put(owl(u), 0.34, TENT.h, 0), foot = put(sockFoot(u), 0.71, 0, 0.1);
  const stars = many([[G.sphere(0.0062 * u), 0xfff6d8]], 34, 1); stars.userData.flies = true; group.add(stars);
  const streak = many([[G.sphere(0.0085 * u), 0xffffff]], 14, 1); streak.userData.flies = true; group.add(streak);

  const dad = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'pyjamas', top: 0x4a78b8, bottom: 0x4a78b8, glasses: true, mustache: 0x5a3a24 });
  const boy = toy(u, { age: 'child', hair: 'short', hairColor: 'black', outfit: 'pyjamas', top: 0xe8a030, bottom: 0xe8a030 });
  const folk = [dad, boy], SIZE = [0.6, 0.62], things = [carried(u, [], 0.16), carried(u, bunny().map(([g, c]) => [g.translate(0.01, 0.052, 0.012), c]), 0.12)];
  folk.forEach((p, i) => { group.add(p.group); p.group.add(things[i]); });
  const fade = folk.map((p) => fader(p.group));
  // where each comes from, where they stop to bow, how high the pillow is carried
  const ROUTE = [{ door: [1.11, -0.22], stop: [1.05, 0.11], go: 0.25 }, { door: [1.0, -0.22], stop: [0.84, 0.2], go: 0.05 }];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const night = inOut(v, 0.3, 4.3, 8.9, 1.05), lamp = inOut(v, 3.7, 0.6, 9.0, 0.7), low = inOut(v, 7.6, 0.8, 9.0, 0.6);
    heaven.set(night);
    const flicker = 1 + 0.03 * Math.sin((t / LOOP) * Math.PI * 22) + 0.02 * Math.sin((t / LOOP) * Math.PI * 34);
    camp.userData.night.value = night; camp.userData.lamp.value = lamp * (1 - 0.4 * low) * flicker;
    light.set(0.5 * lamp * (1 - 0.55 * low) * flicker, 0);
    // father and boy
    folk.forEach((p, i) => {
      const R = ROUTE[i], walk = EASE.smooth(between(v, R.go, R.go + 1.9)), turn = inOut(v, 2.2 + i * 0.05, 0.3, 9.4, 0.1), inside = EASE.smooth(between(v, 3.0 + i * 0.12, 3.85 + i * 0.12));
      const back = v >= 9.35;
      let x = lerp(R.door[0], R.stop[0], walk), z = lerp(R.door[1], R.stop[1], walk);
      if (inside > 0) { x = lerp(R.stop[0], 0.6, inside); z = lerp(R.stop[1], 0.01, inside); }
      if (back) { x = R.door[0]; z = R.door[1]; }
      p.reset(); p.idle(t, LOOP);
      const s = SIZE[i] * (back ? 1 : lerp(1, 0.55, inside));
      p.group.scale.setScalar(s); p.group.position.copy(L(x, 0, z));
      // facing: along the walk, then round to the house to bow, then to the tent
      const toTent = EASE.smooth(between(v, 2.9 + i * 0.1, 3.25 + i * 0.1));
      p.group.rotation.y = back ? -0.55 : lerp(lerp(-0.55, 2.25, turn), 4.95, toTent);
      p.legs(v * 2.2, Math.max(bump(v, R.go, 1.9), bump(v, 3.0, 0.9)));
      p.face('smile', 1); p.blink(bump(v, 1.4 + i * 0.8, 0.18));
      p.lean(0.55 * bump(v, 2.45, 0.6) + 0.85 * (back ? 0 : inside), 0);
      const hold = i ? [0, 0.235, 0.12] : [0, 0.335, 0.15];
      things[i].position.set(hold[0] * u, hold[1] * u, hold[2] * u);
      for (const [side, k] of [['L', 1], ['R', -1]]) p.arm(side, [k * (i ? 0.062 : 0.084) * u, (hold[1] - 0.025) * u, (hold[2] - 0.01) * u], 1);
      const seen = back ? between(v, 9.4, 9.95) : 1 - between(v, 3.75 + i * 0.12, 3.95 + i * 0.12);
      fade[i](v > 9.95 || v < 0.01 ? 1 : seen);
    });
    // the shadows
    const S = shade.userData, up = inOut(v, 3.9, 0.6, 8.0, 0.8);
    S.material.opacity = 0.72 * lamp * (1 - 0.6 * low);
    S.dad.position.set((-0.13 + 0.008 * Math.sin(v * 2.1)) * u, 0, 0); S.dad.scale.y = S.boy.scale.y = Math.max(0.02, up);
    S.boy.position.set((0.13 + 0.007 * Math.sin(v * 2.9)) * u, 0, 0); S.boy.rotation.z = 0.06 * Math.sin(v * 1.9) * up;
    const dogK = inOut(v, 4.35, 0.45, 5.65, 0.35), birdK = inOut(v, 6.05, 0.4, 7.45, 0.4);
    S.dog.visible = dogK > 0.02; S.dog.scale.setScalar(Math.max(0.02, dogK) * 1.25); S.dog.position.set(0.02 * u, 0.275 * u, 0.001 * u);
    S.jaw.rotation.z = -0.55 * (bump(v, 4.95, 0.28) + bump(v, 5.35, 0.28));
    S.bird.visible = birdK > 0.02; S.bird.scale.setScalar(Math.max(0.02, birdK)); S.bird.position.set((0.02 - 0.07 * between(v, 6.1, 7.6)) * u, (0.255 + 0.025 * between(v, 6.1, 7.6)) * u, 0.001 * u);
    S.arms[0].scale.setScalar(Math.max(dogK, 0.001)); S.arms[1].scale.setScalar(Math.max(birdK, 0.001)); S.arms[0].visible = dogK > 0.02; S.arms[1].visible = birdK > 0.02;
    S.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * 0.38 * Math.sin((v - 6) * 8.5); });
    // the cat: in from the right, a look, then down across the red bed
    const walkIn = EASE.smooth(between(v, 4.3, 5.5)), lie = EASE.smooth(between(v, 6.2, 6.9)), here = inOut(v, 4.2, 0.25, 9.0, 0.5);
    puss.visible = here > 0.01; puss.scale.set(1.35 * here, 1.25 * here * (1 - 0.2 * lie), here);
    puss.position.copy(L(lerp(WIN.x + 0.17, WIN.x - 0.005, walkIn) + 0.1 * lie, floor + 0.102 * EASE.smooth(between(v, 5.8, 6.25)) * (1 - 0.18 * lie) + 0.022 * bump(v, 5.8, 0.5), -0.28));
    puss.rotation.y = lie > 0 ? Math.PI * (1 - lie) : lerp(Math.PI, Math.PI, walkIn);
    puss.userData.legs.scale.y = 1 - 0.85 * lie; puss.userData.legs.position.y = 0.022 * u * lie + 0.006 * u * Math.abs(Math.sin(v * 13)) * bump(v, 4.3, 1.2);
    // owl, hedgehog, foot
    const land = EASE.out(between(v, 4.6, 5.5)), leave = EASE.in(between(v, 8.9, 9.6)), there = v > 4.6 && v < 9.6;
    bird.visible = there; bird.position.copy(L(0.34 - 0.14 * (1 - land) - 0.1 * leave, TENT.h - 0.008 + 0.3 * (1 - land) + 0.35 * leave, 0));
    bird.scale.setScalar(Math.min(between(v, 4.6, 4.9), 1 - between(v, 9.3, 9.6)) || 0.001); bird.rotation.z = 0.16 * Math.sin(v * 11) * (1 - land + leave); bird.rotation.y = 0.3 * inOut(v, 6.6, 0.35, 7.6, 0.35);
    const trot = between(v, 4.4, 9.4);
    hog.visible = trot > 0 && trot < 1; hog.position.copy(L(1.36 - 1.14 * trot, 0.004 * Math.abs(Math.sin(v * 9)), 0.29));
    hog.scale.setScalar(Math.min(1, 6 * trot, 6 * (1 - trot)) || 0.001);
    const out = inOut(v, 7.55, 0.6, 9.0, 0.5);
    foot.visible = out > 0.02; foot.position.copy(L(lerp(0.5, 0.735, out), 0.002, 0.11)); foot.rotation.x = 0.12 * bump(v, 8.3, 0.3) + 0.12 * bump(v, 8.65, 0.3);
    // stars come out, one falls
    for (let i = 0; i < 34; i++) { const p = L(0.17 + ((i * 0.7549) % 1) * 1.18, 0.55 + ((i * 0.5698) % 1) * 0.6, -0.44), inHouse = p.x > L(0.82, 0, 0).x && p.y < L(0, 1.1, 0).y;
      stars.set(i, p.x, p.y, p.z, inHouse ? 0 : EASE.smooth(Math.max(0, Math.min(1, (night - 0.35 - 0.4 * rand(i)) * 3))) * (0.6 + 0.8 * rand(i, 1) + 0.15 * Math.sin((t / LOOP) * Math.PI * 2 * (3 + (i % 4)) + i))); }
    stars.commit();
    const fall = between(v, 7.2, 8.1);
    for (let i = 0; i < 14; i++) { const f = fall - i * 0.022, p = L(0.82 - 0.5 * f, 1.13 - 0.3 * f, -0.43); streak.set(i, p.x, p.y, p.z, f > 0 && f < 1 ? (1 - i / 14) * 2.2 * Math.sin(Math.PI * Math.min(1, fall)) : 0); }
    streak.commit();
  } };
}
export const SCENES = { 'q-tent-tonight': make };
