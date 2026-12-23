// フォーク fork (w1110110): "I eat spaghetti with a fork." A big silver fork over a white plate of tomato spaghetti on a
// dark table. It hangs and turns once, light sliding over the prongs (0.3-1.7 s), dips into the nest (1.8-2.4), winds
// three turns as the noodles gather into a coil and the plate swirls (2.4-4.7), lifts (4.6-5.4), two ends swing and drip
// once, and it holds the coil up, steaming (5.4-8.2). Then it dips back, unwinds (8.6-9.5) and rises to where it began.
import * as THREE from 'three';
import { acts, timeline, inOut, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, steam, mat, rbox, solid } from './scene-kit.js';
import { fork, nest, sauce, coil, end, drop, plate, basil } from './q-fork-twirl-parts.js';

const LOOP = 10, TAU = Math.PI * 2, CX = 0.72, HANG = 0.235, DOWN = 0.03, UP = 0.25;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); return o; };
  const back = glow(u, { color: 0xb5642a, w: 1.3, h: 1.1, power: 1.6 }); back.position.copy(L(CX, 0.45, -0.45)); group.add(back);

  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(CX, 0.08, 0)); set.rotation.x = 0.42; set.scale.setScalar(1.05); group.add(set);
  set.add(solid(u, mat.wood(u, 0x3d2418, { along: 'x', light: 0.2, gloss: 0.55 }), 'table-top', rbox(1.16, 0.05, 0.98, 0.018).translate(0, -0.028, -0.02)));
  const sh = at(shadow(u, { w: 1.06, d: 0.98 }), 0, 0.001, 0.02); set.add(sh); sh.set(1);
  set.add(plate(u));
  const food = nest(u); at(food, 0, 0.01, 0); set.add(food);
  const red = sauce(u); set.add(red);
  const leaf = basil(u); at(leaf, 0.2, 0.09, 0.14); leaf.rotation.set(0.15, 0.5, 0.12); set.add(leaf);

  const F = new THREE.Group(); F.name = 'fork-arm'; set.add(F);
  const f = fork(u), c = coil(u); F.add(f, c);
  const ends = [end(u, 0.165, -1), end(u, 0.12, 1)]; at(ends[0], -0.085, 0.11, 0.055); at(ends[1], 0.075, 0.095, 0.065); ends.forEach((e) => F.add(e));
  const d = drop(u); F.add(d);
  const st = steam(u, { w: 0.34, h: 0.42, n: 3 }); at(st, 0, 0.24, 0.02); F.add(st);
  // a strand still tied to the plate while the coil is wound and first lifted
  const tie = end(u, 0.2, 1); tie.name = 'tie'; at(tie, 0.02, 0.09, 0.07); F.add(tie);
  const glint = glow(u, { color: 0xffffff, w: 0.09, h: 0.09, power: 3 }); F.add(glint);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { turn: [0.3, 1.4], dip: [1.75, 0.65], wind: [2.35, 2.35], lift: [4.65, 0.8], lower: [8.15, 0.55], unwind: [8.6, 0.95], rise: [9.4, 0.55] });
    // the height of the tips above the plate (set space): leaning back by the set's tilt keeps the fork upright
    const y = v < 4.65 ? lerp(HANG, DOWN, T.dip) : v < 8.15 ? lerp(DOWN, UP, T.lift) : lerp(lerp(UP, DOWN, T.lower), HANG, T.rise);
    const busy = inOut(v, 2.35, 0.3, 4.35, 0.35) + inOut(v, 8.6, 0.25, 9.25, 0.25);
    const circle = (T.wind - T.unwind) * TAU * 3;
    F.position.set(0.025 * Math.sin(circle) * busy * u, (y + 0.004 * Math.sin(v * TAU / 2.5) * inOut(v, 5.6, 0.5, 7.6, 0.5)) * u, (0.02 * (1 - Math.cos(circle)) * busy - 0.02) * u);
    F.rotation.set(-0.4 + 0.07 * T.dip * (1 - T.lift), 0, -0.07 + 0.05 * Math.sin(circle) * busy);
    const spin = (T.turn + 3 * T.wind - 3 * T.unwind) * TAU + 0.28 * Math.sin((v - 5.3) * TAU / 2.9) * inOut(v, 5.3, 0.8, 7.4, 0.7);
    f.rotation.y = spin; c.rotation.y = spin;
    const k = between(v, 2.4, 4.5) * (1 - between(v, 8.65, 9.45));
    c.grow(k);
    food.swirl.value = 2.6 * (T.wind - T.unwind);
    food.scale.y = 1 - 0.3 * k; red.scale.y = 1 - 0.12 * k; red.rotation.y = 2.2 * (T.wind - T.unwind);

    const loose = between(v, 4.6, 5.2) * (1 - between(v, 8.3, 8.6));
    ends.forEach((e, i) => { e.visible = loose > 0.01; e.scale.setScalar(Math.max(0.001, loose)); e.rotation.z = 0.55 * wobble(v, 5.0 + i * 0.12, 2.4, 1.25) * (i ? 1 : -1); });
    const tied = between(v, 2.6, 3.0) * (1 - between(v, 4.95, 5.25));
    tie.visible = tied > 0.01; tie.scale.set(1, Math.max(0.001, tied * (F.position.y / u + 0.075) / 0.2), 1); tie.rotation.z = 0.2 * Math.sin(circle) * busy;
    const fall = between(v, 5.95, 6.4);
    d.visible = v > 5.55 && fall < 1;
    d.position.set(-0.12 * u, (-0.056 - fall * fall * 0.22) * u, 0.055 * u); d.scale.setScalar(Math.max(0.001, between(v, 5.55, 5.95)));
    st.set(2.2 * inOut(v, 5.2, 0.7, 7.9, 0.5), v / 2.5 % 1);
    // a gleam that slides down one prong while it first turns, and once over the coil held up
    const g1 = between(v, 0.5, 1.5), g2 = between(v, 6.5, 7.4);
    const g = v < 4 ? g1 : g2;
    glint.position.set((v < 4 ? -0.07 : 0.05) * u, lerp(0.34, 0.02, g) * u, 0.1 * u); glint.set(Math.sin(Math.PI * g) * 0.9);
  } };
}
export const SCENES = { 'q-fork-twirl': make };
