// 雪 snow (w1386500): it snows over a white ground with snowy pines and a snowman; a bundled-up child watches one big
// snowflake float down, catches it on a mitten, gazes at it until it melts, then hops for joy while the snowman waves.
// Loop 8 s. 7.0-3.0 (wrapping) the big flake falls, 0.3-1.6 the mitten goes out, 3.0 landing, 3.2-4.2 gazing, 3.9-4.5
// melting, 4.6-6.6 two hops with both arms up, 6.6-8 settles and looks up for the next one.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { child, snowman, pines, drifts, flake, NECK, SHOULDER, ARM } from './q-snow-parts.js';

const LOOP = 8, KID = [0.45, 0.04, 0.12], MAN = [1.12, 0.03, -0.04];
const CATCH = { z: 1.75, x: -0.8 };                    // the catching arm: out to the side, a little forward
const frac = (x) => x - Math.floor(x);
const smooth = (k) => k * k * (3 - 2 * k);

function snow(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const ground = drifts(u); ground.position.copy(L(0, 0, 0));
  const trees = pines(u, [[1.4, -0.38, 0.74], [0.19, -0.42, 0.46]]); trees.position.copy(L(0, 0, 0));
  const man = snowman(u); man.group.position.copy(L(...MAN)); man.group.rotation.y = -0.22;
  const kid = child(u);
  group.add(ground, trees, man.group, kid.group);

  // small falling snow everywhere: behind the word on the left, all around the scene on the right
  const N = 170, dots = many([[G.sphere(0.017 * u), 0xffffff]], N, 0.75); dots.name = 'snow'; dots.userData.flies = true;
  const M = 14, big = many(flake(u), M, 0.8); big.name = 'flakes'; big.userData.flies = true;
  const hero = many(flake(u, 0.05, 0xbfeaff), 1, 1); hero.name = 'caught-flake'; hero.userData.flies = true;
  group.add(dots, big, hero);

  // where the catching mitten is while it waits, in the child's own frame -> plan point
  const hand = new THREE.Vector3(0, -ARM, 0).applyEuler(new THREE.Euler(CATCH.x, 0, CATCH.z));
  const landing = [KID[0] + SHOULDER[0] + hand.x, KID[1] + SHOULDER[1] + hand.y + 0.068, KID[2] + hand.z + 0.02];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? A.v + LOOP * 4 : A.v;

    for (let i = 0; i < N; i++) {
      const back = i < 80, falls = 2 + Math.floor(rand(i, 1) * 2);              // whole falls per loop: it closes
      const f = frac(v * falls / LOOP + rand(i, 2));
      const x = back ? -2.1 + 2.3 * rand(i, 3) : 0.14 + 1.34 * rand(i, 3), z = back ? -0.55 + 0.25 * rand(i, 4) : -0.5 + 0.8 * rand(i, 4);
      const p = L(x + 0.045 * Math.sin(2 * Math.PI * (f * 2 + rand(i, 5))), 1.38 * (1 - f) + 0.02, z);
      dots.set(i, p.x, p.y, p.z, (0.55 + 0.75 * rand(i, 6)) * Math.min(1, 9 * f, 14 * (1 - f)));
    }
    dots.commit();
    for (let i = 0; i < M; i++) {                                               // big six-armed flakes, turning slowly
      const f = frac(v / LOOP + i / M + 0.03 * rand(i, 7)), col = (i * 5) % M;
      const p = L(0.17 + 1.26 * (col + 0.5) / M + 0.05 * Math.sin(2 * Math.PI * (f * 2 + rand(i, 8))), 1.3 * (1 - f) + 0.05, -0.28 + 0.3 * rand(i, 9));
      big.set(i, p.x, p.y, p.z, (0.6 + 0.5 * rand(i, 10)) * Math.min(1, 7 * f, 10 * (1 - f)), 2 * Math.PI * f * (i % 2 ? 1 : -1) * 0.5);
    }
    // the one the child catches: it falls from 7.0 to 3.0 (across the loop's seam), sits, melts
    const h = frac((v - 7) / LOOP) * LOOP, d = Math.min(1, h / 4), rest = 1 - d;
    const sway = 0.12 * Math.sin(d * Math.PI * 3) * rest;
    const hp = L(landing[0] + 0.16 * rest + sway, landing[1] + 0.66 * rest * (0.6 + 0.4 * rest), landing[2]);
    const size = 1.7 * Math.min(1, h / 0.4) * (1 - smooth(between(v, 3.9, 4.5) * (h > 4 ? 1 : 0)));
    big.commit();
    hero.set(0, hp.x, hp.y, hp.z, h < 5.6 ? size * 1.25 : 0, rest * 3.2);
    hero.commit();

    // the child
    const reach = inOut(v, 0.3, 1.3, 4.4, 0.4), gaze = inOut(v, 3.0, 0.45, 4.2, 0.4), joy = inOut(v, 4.6, 0.3, 6.5, 0.45);
    const hop = bump(v, 4.75, 0.6) + bump(v, 5.55, 0.6), squash = bump(v, 4.55, 0.22) + bump(v, 5.34, 0.22) + bump(v, 6.14, 0.24);
    kid.group.position.copy(L(KID[0], KID[1] + 0.13 * hop, KID[2]));
    kid.group.scale.set(1 + 0.07 * squash, 1 - 0.09 * squash + 0.004 * Math.sin(2 * Math.PI * v / 2), 1 + 0.07 * squash);
    kid.group.rotation.set(0, 0.16 + 0.12 * gaze - 0.14 * joy, 0.02 * Math.sin(2 * Math.PI * v / 4) * (1 - joy));
    // head: up to the falling flake, down and aside to the mitten, up again in joy
    const up = 1 - Math.max(gaze, joy);
    const follow = smooth(between(h, 0, 4)) * (1 - smooth(between(h, 6.4, 8)));     // eases back before the next flake
    kid.head.rotation.set(-0.3 * up + 0.06 * gaze - 0.1 * joy, 0.24 * up * follow + 0.24 * gaze, -0.07 * up - 0.13 * gaze + 0.1 * Math.sin((v - 4.6) * Math.PI * 2.5) * joy);
    const glad = v >= 3.15 && v < 6.6;
    kid.happy.visible = glad; kid.open.visible = !glad;
    // arms: rest a little out; the left one reaches for the flake; both fly up for the hops
    const flap = 0.25 * hop;
    kid.armL.rotation.set(CATCH.x * reach * (1 - joy), 0, lerp(lerp(0.35, CATCH.z, reach), 2.45 + flap, joy));
    kid.armR.rotation.set(-0.3 * reach * (1 - joy), 0, -lerp(lerp(0.35, 0.6, reach), 2.45 + flap, joy));

    // the snowman: stays put, tips its head to the child and waves a stick arm with the hops
    man.head.rotation.set(0, -0.15 * gaze, 0.07 * Math.sin(2 * Math.PI * v / 8) + 0.14 * joy * Math.sin((v - 4.6) * Math.PI * 2));
    man.armL.rotation.z = joy * (0.35 + 0.35 * Math.sin((v - 4.6) * Math.PI * 4));
    man.armR.rotation.z = -joy * (0.2 + 0.25 * Math.sin((v - 4.6) * Math.PI * 4));
  } };
}
export const SCENES = { 'q-snow': snow };
