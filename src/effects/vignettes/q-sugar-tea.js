// 砂糖 sugar (w1291600): a glass of red-brown tea on its saucer, a porcelain bowl heaped with sugar cubes. A silver spoon
// brings one cube in from the right (0..1.2), tips (1.35), the cube drops (1.55..1.85), one ring runs over the tea, the cube
// sinks (1.85..2.6), soaks up the colour from below, rounds, crumbles into a slope of crystals (2.6..4.8) while syrup
// curls upward. The spoon comes back with a second cube (4.3..5.4) and holds it, near and sparkling, over the cup until 8.2.
// Then it leaves and the crystals fade. Loop 9.2 s.
import * as THREE from 'three';
import { acts, timeline, lerp, rand, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, shadow, fader, solid } from './scene-kit.js';
import { CUBE, CUP, BOWL, cubeGeo, sugarMat, cup, tea, syrup, saucer, bowl, heap, spoon, board } from './q-sugar-tea-parts.js';

const LOOP = 9.2, TOP = 0.108, GRAINS = 150;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  // the table is tipped a little toward the viewer, so that one looks down on the tea and into the bowl
  const tip = new THREE.Group(), set = new THREE.Group(), pivot = L(0.8, TOP, 0); tip.name = 'tipped'; set.name = 'setting';
  tip.position.copy(pivot); tip.rotation.x = 0.2; set.position.copy(pivot).negate(); tip.add(set); group.add(tip);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); set.add(o); return o; };
  const sugar = sugarMat(u), wet = sugarMat(u), held = sugarMat(u);
  put(board(u), 0, TOP, 0);
  const cy = TOP + 0.04;                                            // the foot of the glass
  put(shadow(u, { w: 0.85, d: 0.45 }), CUP.x + 0.1, TOP + 0.003, 0.01);
  put(shadow(u, { w: 0.62, d: 0.4 }), BOWL.x + 0.06, TOP + 0.003, 0.02);
  put(saucer(u), CUP.x, TOP + 0.008, 0.02);
  put(cup(u), CUP.x, cy, 0.02);
  const drink = put(tea(u), CUP.x, cy, 0.02), swirl = put(syrup(u), CUP.x, cy, 0.02);
  put(bowl(u), BOWL.x, TOP, 0);
  put(heap(u, sugar), 0, TOP, 0);
  const warm = put(glow(u, { color: 0xd8803c, w: 2.0, h: 1.4, power: 1.5 }), 0.55, 0.45, -0.34);

  // the cube that drops, and the one the spoon brings back (the hero)
  const drop = solid(u, wet, 'cube-dropping', cubeGeo(CUBE, 21)); set.add(drop);
  const hero = solid(u, held, 'cube-on-spoon', cubeGeo(CUBE * 1.3, 33, 260)); set.add(hero);
  const fadeDrop = fader(drop);
  const sp = new THREE.Group(); sp.name = 'spoon-arm'; const sm = spoon(u); sp.add(sm); set.add(sp);
  const fadeSp = fader(sm), fadeHero = fader(hero);
  const crumbs = many([[new THREE.BoxGeometry(0.02 * u, 0.02 * u, 0.02 * u), 0xffe9c8]], GRAINS, 0.55); crumbs.name = 'crystals'; set.add(crumbs);
  const stars = many([[new THREE.SphereGeometry(0.006 * u, 8, 6), 0xffffff]], 7, 1); stars.name = 'glints'; stars.userData.flies = true; set.add(stars);

  const floor = cy + 0.022;                                          // inside bottom of the glass
  const HI = [CUP.x + 0.02, 0.7, 0.16];                             // where the spoon stops over the cup
  const away = [1.6, 0.74, 0.14];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const T = timeline(v, { come: [0, 1.15], tip: [1.2, 0.35], leave: [1.9, 1.1], back: [4.3, 1.15, 'out'], go: [8.15, 1.02] });
    // the spoon
    const second = v >= 3.5;
    const at = second ? [0, 1, 2].map((i) => lerp(lerp(away[i], HI[i], T.back), away[i], T.go)) : [0, 1, 2].map((i) => lerp(lerp(away[i], HI[i], T.come), away[i], T.leave));
    const lift = second ? 0 : Math.sin(Math.PI * T.come) * 0.05;
    const breathe = Math.sin(v * 2.1) * 0.006 * between(v, 5.4, 6) * (1 - between(v, 7.8, 8.2));
    sp.position.copy(L(at[0], at[1] + lift + breathe, at[2]));
    sp.rotation.set(0, -0.12, second ? 0.0 : 0.62 * T.tip * (1 - between(v, 2.0, 2.5)));
    fadeSp(second ? between(v, 4.3, 4.8) * (1 - between(v, 8.4, 9.0)) : between(v, 0, 0.4) * (1 - between(v, 2.3, 2.95)));

    // the hero cube rides the spoon
    hero.position.copy(L(at[0], at[1] + breathe + CUBE * 0.65 - 0.004, at[2])); hero.rotation.set(0.06, 0.55 + Math.sin(v * 1.3) * 0.05 * between(v, 5.4, 6), 0);
    fadeHero(second ? between(v, 4.3, 4.8) * (1 - between(v, 8.4, 9.0)) : 0);
    held.userData.U.ph.value = ph;
    sugar.userData.U.ph.value = ph;

    // the dropping cube: on the spoon, falls, sinks, soaks, crumbles
    const slide = between(v, 1.35, 1.55), fall = EASE.in(between(v, 1.55, 1.85)), sink = EASE.out(between(v, 1.85, 2.65));
    const soak = between(v, 2.55, 3.7), round = between(v, 3.0, 4.0), crumble = between(v, 3.5, 4.7);
    const surface = cy + CUP.tea, start = [at[0] - 0.05 * slide, at[1] + lift + CUBE * 0.5 - 0.005 - 0.04 * slide * slide];
    let x, y, z, rz = 0.62 * T.tip;
    if (v < 1.55) { x = start[0]; y = start[1]; z = at[2]; }
    else {
      x = lerp(HI[0] - 0.05, CUP.x - 0.02, fall); z = lerp(HI[2], 0.02, fall);
      y = lerp(HI[1] + CUBE * 0.5 - 0.045, surface, fall);
      if (v > 1.85) { y = lerp(surface, floor + CUBE / 2 - 0.004, sink); x += Math.sin(sink * 5) * 0.012 * (1 - sink); }
      rz = lerp(0.62, 0.1, between(v, 1.55, 2.65)) + bump(v, 1.55, 1.1) * 0.5;
    }
    const size = 1 - EASE.smooth(crumble);
    drop.position.copy(L(x, y - (1 - size) * CUBE * 0.42, z)); drop.rotation.set(0.1 * between(v, 1.55, 2.6), 0.5, rz);
    drop.scale.set(lerp(1, 1.2, crumble) * Math.max(0.05, size), Math.max(0.05, size * (1 - 0.2 * crumble)), Math.max(0.05, size));
    wet.userData.U.soak.value = soak * 1.3; wet.userData.U.round.value = round * 0.85; wet.userData.U.ph.value = ph;
    fadeDrop(v < 4.7 ? between(v, 0, 0.4) * (1 - between(v, 4.4, 4.7)) : 0);

    // crystals: leave the cube and settle into a low slope
    const fade = 1 - between(v, 8.1, 9.0);
    for (let i = 0; i < GRAINS; i++) {
      const k = EASE.smooth(between(crumble, rand(i, 1) * 0.55, rand(i, 1) * 0.55 + 0.45));
      const a = rand(i, 2) * Math.PI * 2, rr = Math.sqrt(rand(i, 3)) * 0.092, h = (1 - rr / 0.092) * 0.062 * rand(i, 4);
      const x0 = CUP.x - 0.02 + (rand(i, 5) - 0.5) * CUBE, y0 = floor + rand(i, 6) * CUBE * 0.9, z0 = 0.02 + (rand(i, 7) - 0.5) * CUBE;
      const show = between(v, 3.5 + rand(i, 1) * 0.65, 3.75 + rand(i, 1) * 0.65) * fade;
      const p = L(lerp(x0, CUP.x - 0.02 + Math.cos(a) * rr, k), lerp(y0, floor + 0.006 + h, k), lerp(z0, 0.02 + Math.sin(a) * rr * 0.8, k));
      crumbs.set(i, p.x, p.y, p.z, show * (0.5 + 0.6 * rand(i, 8)), rand(i, 9) * 3, rand(i, 10) * 3);
    }
    crumbs.commit();

    drink.U.ring.value = between(v, 1.83, 2.75) * 0.96; drink.U.k.value = between(v, 1.8, 1.9) * (1 - between(v, 2.3, 2.85));
    swirl.U.k.value = between(v, 2.6, 3.6) * (1 - between(v, 7.4, 8.9)); swirl.U.ph.value = ph;

    // a few slow glints on the sugar
    const hk = second ? between(v, 5.3, 5.8) * (1 - between(v, 8.0, 8.4)) : 0;
    const pts = [[hero.position.x - 0.05 * u, hero.position.y + 0.07 * u], [hero.position.x + 0.065 * u, hero.position.y + 0.012 * u], [hero.position.x + 0.015 * u, hero.position.y - 0.04 * u]];
    for (let i = 0; i < 7; i++) {
      const on = Math.max(0, Math.sin(Math.PI * 2 * (ph * 5 + rand(i, 40)))) ** 6;
      if (i < 3) stars.set(i, pts[i][0], pts[i][1], hero.position.z + 0.08 * u, on * hk * 1.2);
      else { const p = L(BOWL.x + [-0.08, 0.05, 0.01, -0.26][i - 3], TOP + [0.2, 0.17, 0.3, 0.12][i - 3], [0.11, 0.1, 0.07, 0.25][i - 3]); stars.set(i, p.x, p.y, p.z, on); }
    }
    stars.commit();
    warm.set(0.55);
  } };
}
export const SCENES = { 'q-sugar-tea': make };
