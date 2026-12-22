// 公園 park (w1273270): a lawn with a leafy tree. A child swings (three swings a loop) while another slides down
// (0.6-2.0 s), hops up (2.0-2.5), walks round behind the slide (2.5-4.6), climbs the ladder (4.6-6.2) and sits at the
// top again (6.2-8). A shiba chases a red ball across the front, right (2.3-4.7 s) and back (5.4-7.7 s). Loop 8 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { SWING, SLIDE, lawn, tree, swingFrame, swingSeat, slide, playBall } from './q-park-parts.js';

const LOOP = 8, SEAT = 0.1;
const ease = (x) => x * x * (3 - 2 * x);
const WALK = [[0.78, 0.13], [0.79, -0.1], [0.9, -0.21], [1.3, -0.21], [1.41, -0.11], [1.38, 0]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z, ry = 0) => { o.position.copy(L(x, y, z)); o.rotation.y = ry; group.add(o); return o; };
  add(lawn(u), 0.8, 0, 0);
  add(tree(u), 0.8, 0, -0.34);
  add(slide(u), 0, 0, 0);

  const swing = add(new THREE.Group(), 0.43, 0, -0.03, 0.42); swing.name = 'swing';
  swing.add(swingFrame(u));
  const pivot = new THREE.Group(); pivot.name = 'pivot'; pivot.position.y = SWING.top * u; swing.add(pivot);
  pivot.add(swingSeat(u));
  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'brown', outfit: 'dress', top: 0xff5f9e, bottom: 0xff5f9e });
  girl.group.position.y = -(SWING.len + SEAT) * u; pivot.add(girl.group);

  const boy = toy(u, { age: 'child', hair: 'short', outfit: 'tee', top: 0x8a4fe0, bottom: 0x2456b8, shorts: true });
  group.add(boy.group);
  const dog = toyDog(u * 0.7); group.add(dog.group);
  const toyBall = playBall(u); group.add(toyBall);

  const chute = (f) => [lerp(SLIDE.x1, SLIDE.x0, f), lerp(SLIDE.y1, SLIDE.y0, f)];
  const walkAt = (f) => {
    const len = WALK.slice(1).map((p, i) => Math.hypot(p[0] - WALK[i][0], p[1] - WALK[i][1]));
    let d = f * len.reduce((a, b) => a + b, 0), i = 0;
    while (i < len.length - 1 && d > len[i]) d -= len[i++];
    const [a, b] = [WALK[i], WALK[i + 1]], k = d / len[i];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[0] - a[0], b[1] - a[1])];
  };
  const heading = (f) => {                           // averaged over a short stretch, so corners turn smoothly
    let sx = 0, sz = 0;
    for (let n = -4; n <= 4; n++) { const h = walkAt(Math.min(1, Math.max(0, f + n * 0.03)))[2]; sx += Math.sin(h); sz += Math.cos(h); }
    return Math.atan2(sx, sz);
  };
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

  function slider(v, t) {
    boy.reset(); boy.idle(t, LOOP);
    const down = ease(between(v, 0.6, 2.0)), up = between(v, 2.0, 2.4), walk = between(v, 2.5, 4.6), climb = between(v, 4.6, 6.0), settle = ease(between(v, 6.0, 6.5));
    let x, y, z = 0, ry = -1.15, sit = 0, joy = 0;
    if (v < 2.4) {                                   // on the chute, then standing up at its foot
      [x, y] = chute(down); sit = 1 - ease(up);
      y = lerp(0, y - SEAT, sit); x -= 0.04 * up; z = 0.13 * ease(up);
      joy = inOut(v, 0.3, 0.3, 1.9, 0.3);
    } else if (v < 4.6) {
      x = 0; [x, z] = walkAt(walk); y = 0;
      ry = turn(-1.15, heading(walk), ease(between(v, 2.4, 2.7)));
      boy.legs(walk * 5, inOut(v, 2.5, 0.25, 4.35, 0.25));
    } else if (v < 6.0) {                            // up the ladder
      x = lerp(1.38, SLIDE.x1 + 0.02, climb); y = SLIDE.y1 * ease(climb); z = 0;
      ry = turn(heading(1), -Math.PI / 2, ease(between(v, 4.6, 4.9)));
      boy.legs(climb * 3, inOut(v, 4.6, 0.2, 5.8, 0.2));
      boy.lean(0.25 * inOut(v, 4.6, 0.3, 5.7, 0.3), 0);
    } else {                                         // sits down at the top
      x = lerp(SLIDE.x1 + 0.02, SLIDE.x1, settle); sit = settle; y = SLIDE.y1 - SEAT * settle;
      ry = turn(-Math.PI / 2, -1.15, settle);
    }
    boy.group.position.copy(L(x, y, z)); boy.group.rotation.y = ry;
    if (sit) boy.sit(sit, SEAT * u);
    if (joy) for (const [side, s] of [['L', 1], ['R', -1]]) boy.arm(side, [s * 0.27 * u, 0.48 * u, 0.03 * u], joy);
    boy.face(v < 2.4 || v > 6.2 ? 'happy' : 'smile', 1); boy.blink(bump(v, 3.3, 0.2));
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const a = 0.46 * Math.sin((v / LOOP) * 3 * Math.PI * 2);
    pivot.rotation.x = a;
    girl.reset(); girl.idle(t, LOOP); girl.sit(1, SEAT * u); girl.face('happy', 1); girl.blink(bump(v, 1.4, 0.2)); girl.lean(a * 0.25, 0);
    for (const [side, s] of [['L', 1], ['R', -1]]) girl.arm(side, [s * 0.14 * u, (SEAT + 0.22) * u, 0.02 * u], 1);
    slider(v, t);
    // the dog and its ball
    const go = ease(between(v, 2.3, 4.7)), back = ease(between(v, 5.4, 7.7)), x = lerp(0.36, 0.84, go - back);
    const run = inOut(v, 2.3, 0.3, 4.4, 0.3) + inOut(v, 5.4, 0.3, 7.4, 0.3);
    const face = lerp(-1.35, 1.35, ease(between(v, 1.6, 2.2))) - 2.7 * ease(between(v, 4.7, 5.3));
    dog.reset(); dog.idle(t, LOOP); dog.walk((go + back) * 6, run); dog.wag(v * 2, 1); dog.face('happy', 1);
    dog.group.position.copy(L(x, 0, 0.38)); dog.group.rotation.y = face;
    // the ball keeps ahead of the dog's nose, and rolls round to its other side while the dog turns
    const side = Math.sin(face) / Math.sin(1.35), bx = x + 0.21 * side;
    toyBall.position.copy(L(bx, 0.06 + 0.07 * run * Math.abs(Math.sin((go + back) * Math.PI * 5)), 0.38 + 0.14 * (1 - side * side)));
    toyBall.rotation.z = -(bx / 0.06);
  } };
}
export const SCENES = { 'q-park': make };
