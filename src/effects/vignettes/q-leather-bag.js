// かばん bag; satchel (w1208910): a brown leather satchel on a bench by a window. Its straps slip out of the buckles and the
// flap swings up on the checked lining; a blue book, a lunch box in its cloth and an apple go in, an umbrella slides into
// the side pocket, the belly swelling each time; the flap shuts, the straps pull tight, the full bag hops and its shoulder
// strap lifts, and it is held (5.5 - 8.3 s). Then everything comes out again and it closes. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow, glow, beam, fader } from './scene-kit.js';
import { bag, book, lunch, apple, umbrella, bench, windowWall, W } from './q-leather-bag-parts.js';

const LOOP = 10, SEAT = 0.13, X = 0.73;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  set.add(windowWall(u));
  const tilt = new THREE.Group(); tilt.name = 'tilted'; tilt.position.set(0, SEAT * u, 0); tilt.rotation.x = 0.13; set.add(tilt);
  const b = bench(u, SEAT); b.position.y = -SEAT * u; tilt.add(b);
  const sh = shadow(u, { w: 1.1, d: 0.42 }); sh.position.set(X * u, 0.003 * u, 0.02 * u); tilt.add(sh);
  const hold = new THREE.Group(); hold.position.set(X * u, 0, 0); tilt.add(hold);
  const satchel = bag(u); hold.add(satchel);
  const morning = glow(u, { color: 0xffe2a8, w: 1.0, h: 0.9 }); morning.position.set(0.8 * u, 0.55 * u, -0.3 * u); set.add(morning);
  // each thing: where it goes in (bag's frame), when it appears, how long it takes
  const things = [
    { m: book(u), in: [-0.19, 0.228, -0.035], at: 1.15, out: 8.45, tilt: -0.3 },
    { m: lunch(u), in: [0.1, 0.13, 0.005], at: 2.05, out: 8.35, tilt: 0.12 },
    { m: apple(u), in: [-0.04, 0.2, 0.02], at: 2.95, out: 8.25, tilt: 0.3 },
    { m: umbrella(u), in: [W / 2 + 0.055, 0.075, 0.02], at: 3.65, out: 8.15, tilt: -0.04, pocket: true },
  ];
  for (const t of things) { hold.add(t.m); t.fade = fader(t.m); }
  const DUR = 0.95, start = [0.62, 0.74, 0.12];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { out1: [0.2, 0.4], open: [0.55, 0.65], shut: [4.55, 0.55], in1: [5.05, 0.4], out2: [7.95, 0.3], open2: [8.15, 0.5], shut2: [9.15, 0.5], in2: [9.6, 0.35] });
    const open = EASE.smooth(T.open - T.shut + T.open2 - T.shut2), tail = 0.13 - 0.1 * (T.out1 - T.in1 + T.out2 - T.in2);
    let full = 0, kick = 0;
    for (const th of things) {
      const go = between(v, th.at, th.at + DUR), back = between(v, th.out, th.out + 0.85), k = v < th.out ? go : 1 - back;
      const e = EASE.smooth(k), rise = EASE.out(Math.min(1, e / 0.62)), drop = EASE.smooth(Math.max(0, (e - 0.55) / 0.45));
      // glide from the right to above the mouth, then down into it
      const top = th.pocket ? [th.in[0] + 0.005, 0.42, th.in[2]] : [th.in[0], 0.66, th.in[2] + 0.02];
      const from = th.pocket ? [0.62, 0.45, 0.06] : start;
      th.m.position.set(lerp(lerp(from[0], top[0], rise), th.in[0], drop) * u, lerp(lerp(from[1], top[1], rise) + Math.sin(Math.PI * rise) * 0.07, th.in[1], drop) * u, lerp(lerp(from[2], top[2], rise), th.in[2], drop) * u);
      th.m.rotation.set(0, (1 - e) * -0.5, lerp(-0.45, th.tilt, e));
      const a = Math.min(1, k / 0.18); th.fade(a); th.m.visible = a > 0.01;
      full += between(k, 0.75, 1) / 4;
      kick += bump(v, th.at + DUR - 0.08, 0.4);
    }
    const hop = bump(v, 5.5, 0.5), land = wobble(v, 6.0, 0.6, 4), pull = bump(v, 5.3, 0.3);
    satchel.pose(open, tail, full * 0.85 + kick * 0.45);
    satchel.lift(inOut(v, 5.9, 0.75, 7.25, 0.65));
    hold.position.y = hop * 0.055 * u;
    hold.scale.set(1 + kick * 0.012 + pull * 0.012 + land * 0.02, 1 - kick * 0.025 - pull * 0.025 - land * 0.035 + hop * 0.02, 1).multiplyScalar(1.08);
    sh.set(1 - hop * 0.3, 0);
    morning.set(0.22 + 0.16 * inOut(v, 5.3, 0.8, 8.0, 0.7));
  } };
}
export const SCENES = { 'q-leather-bag': make };
