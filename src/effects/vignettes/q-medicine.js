// 薬 medicine (w1538160): a big red-and-white capsule stands in the middle beside an amber bottle, with a spoon, a glass of
// water and a foil strip. Loop 9 s: 0.6 the cap pops off; 1.2 the bottle tips; 1.8-3.4 tablets spill out and bounce;
// 3.7 one hops onto the spoon; 4.5-5.8 it rests there; 5.9-7.5 all hop back in; 7.5 the bottle rights itself; 8.2 the cap returns.
import * as THREE from 'three';
import { acts, timeline, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { capsule, bottle, cap, tablet, blister, spoon, glassOfWater } from './q-medicine-parts.js';

const LOOP = 9;
const TILT = 0.98, HALF = 0.132, MOUTH = 0.49;
const BX = 1.27, BZ = 0.0;
const SPOON = [0.5, 0.085, 0.34];
// where the spilled tablets come to lie (the first one goes on to the spoon)
const SPOTS = [[0.73, 0.064, 0.3], [1.11, 0.064, 0.38], [0.83, 0.064, 0.12], [0.74, 0.064, 0.05], [1.17, 0.064, 0.24]];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const hero = capsule(u, { r: 0.19, len: 0.27 }), jar = bottle(u), lid = cap(u), strip = blister(u), sp = spoon(u) , water = glassOfWater(u);
  group.add(hero, jar, lid, strip, sp, water);
  const pills = many(tablet(u), SPOTS.length + 1, 0.4); pills.name = 'tablets'; pills.userData.flies = true; group.add(pills);
  water.position.copy(L(0.23, 0, -0.1));
  sp.scale.setScalar(1.35);
  strip.position.copy(L(1.4, 0, 0.18)); strip.rotation.set(-0.3, -0.25, -0.15); strip.scale.setScalar(0.95);
  const put = (i, p, k, rx, rz) => { const q = L(...p); pills.set(i, q.x, q.y, q.z, k, rz, 0, rx); };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { tip: [1.15, 0.7, 'smooth'], up: [7.55, 0.65, 'back'], off: [0.55, 0.6, 'linear'], on: [8.15, 0.55, 'linear'] });
    const tilt = TILT * (T.tip - T.up);
    // the bottle turns on the left edge of its base
    const px = BX - HALF, mx = px + HALF * Math.cos(tilt) - MOUTH * Math.sin(tilt), my = HALF * Math.sin(tilt) + MOUTH * Math.cos(tilt);
    jar.position.copy(L(px + HALF * Math.cos(tilt), HALF * Math.sin(tilt), BZ)); jar.rotation.z = tilt;
    // the cap: screwed on, or lying to the right
    const c = T.off - T.on, rest = [1.44, 0.04, -0.1], top = [BX, MOUTH + 0.022, BZ];
    lid.position.copy(L(lerp(top[0], rest[0], c), lerp(top[1], rest[1], c) + 0.3 * 4 * c * (1 - c), lerp(top[2], rest[2], c)));
    lid.rotation.set(0.25 * c, 0, -Math.PI * 2 * c);
    // the hero breathes, and gives a happy hop when the tablet lands on the spoon
    const hop = bump(v, 4.35, 0.5), sq = wobble(v, 4.85, 0.45, 4) * 0.05, breathe = Math.sin(t / LOOP * Math.PI * 6) * 0.012;
    hero.position.copy(L(0.71, 0.43 + hop * 0.07 - sq * 0.3, -0.17));
    hero.rotation.z = -0.2 + Math.sin(t / LOOP * Math.PI * 4) * 0.035;
    hero.scale.set(1 + sq - breathe / 2, 1 - sq + breathe, 1 + sq - breathe / 2);
    const land = bump(v, 4.35, 0.3);
    sp.position.copy(L(SPOON[0], SPOON[1] - land * 0.018, SPOON[2])); sp.rotation.set(0.95, 0.12, -0.12 + wobble(v, 4.4, 0.5, 4) * 0.06);
    const mouth = [mx, my, BZ + 0.02];
    SPOTS.forEach((s, i) => {
      const out = between(v, 1.85 + i * 0.22, 2.5 + i * 0.22), bounce = bump(v, 2.5 + i * 0.22, 0.3) * 0.06;
      const back = between(v, 6.2 + (SPOTS.length - 1 - i) * 0.17, 6.85 + (SPOTS.length - 1 - i) * 0.17);
      let from = mouth, to = s, f = out, h = 0.14;
      if (i === 0) {
        const hopOn = between(v, 3.65, 4.4), home = between(v, 5.95, 6.9);
        if (home > 0) { from = [SPOON[0], SPOON[1] + 0.022, SPOON[2]]; to = mouth; f = home; h = 0.3; }
        else if (hopOn > 0) { from = s; to = [SPOON[0], SPOON[1] + 0.022, SPOON[2]]; f = EASE.smooth(hopOn); h = 0.3; }
      } else if (back > 0) { from = s; to = mouth; f = back; h = 0.2; }
      const p = [lerp(from[0], to[0], f), lerp(from[1], to[1], f) + h * 4 * f * (1 - f) + (f === out ? bounce : 0), lerp(from[2], to[2], f)];
      const inside = out <= 0 || (to === mouth && f >= 1);
      const k = inside ? 0 : to === mouth ? Math.min(1, (1 - f) * 4 + 0.5) : from === mouth ? Math.min(1, f * 4 + 0.5) : 1;
      const flying = Math.sin(Math.PI * f);
      put(i, p, k, -0.55, (i * 1.3) % 2 - 1 + flying * (i % 2 ? 3 : -3) * (1 - f));
    });
    // one tablet always lies by the glass, so the still shows medicine even before the bottle tips
    put(SPOTS.length, [0.95, 0.064, 0.34], 1, -0.55, 0.4);
    pills.commit();
  } };
}
export const SCENES = { 'q-medicine': make };
