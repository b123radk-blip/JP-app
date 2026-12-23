// 今晩 tonight (w1289470): 今晩は月がきれいです. Two backs on the edge of a veranda, dumplings and two cups between them,
// silver grass beyond. It starts in the orange after sunset (0-1.5 s); the sky turns violet and dark blue, the stone
// lamps come on (2.4 s) and little insect lights begin; from behind the black hills the huge golden moon rises
// (2.2-5.6) until it stands free and its light runs out over the grass. He points (5-6.6), both lean back on their
// hands and look (6.4). Held to 9: two dark backs before the great moon. Then the evening runs back (9-10).
import * as THREE from 'three';
import { acts, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, ring } from './toy-people-kit.js';
import { glow, shadow } from './scene-kit.js';
import { sky, hills, moon, grass, lamp, veranda, stand } from './q-moon-tonight-parts.js';

const LOOP = 10, MX = 0.84, SEAT = 0.135;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const heaven = sky(u); put(heaven.mesh, 0.82, 0.62, -0.42);
  const orb = moon(u, 0.215), disc = orb.mesh; put(disc, MX, 0.2, -0.4);
  const halo = glow(u, { color: 0xffc860, w: 0.82, h: 0.82 }); put(halo, MX, 0.2, -0.39);
  const afterglow = glow(u, { color: 0xff8a3a, w: 0.8, h: 0.3 }); put(afterglow, 0.62, 0.42, -0.385);
  const far = hills(u, 0x4a2a58, [[0.2, 0.3], [0.34, 0.45], [0.5, 0.52], [0.68, 0.4], [0.84, 0.37], [1.02, 0.45], [1.2, 0.55], [1.38, 0.45], [1.46, 0.3]], 0); put(far, 0, 0, -0.37);
  const near = hills(u, 0x22142c, [[0.2, 0.2], [0.36, 0.36], [0.55, 0.3], [0.75, 0.33], [0.95, 0.29], [1.12, 0.38], [1.3, 0.3], [1.46, 0.18]], 0); put(near, 0, 0, -0.33);

  const g1 = grass(u, [[0.3, -0.24, 0.42, 30], [0.43, -0.3, 0.3, 24], [0.56, -0.19, 0.2, 16], [0.72, -0.28, 0.17, 14], [0.9, -0.21, 0.15, 12],
    [1.04, -0.29, 0.22, 18], [1.21, -0.2, 0.33, 24], [1.34, -0.27, 0.45, 30], [0.36, -0.13, 0.22, 16], [1.38, -0.12, 0.26, 18]]);
  g1.uni.mid.value = L(MX, 0, 0).x / u; put(g1.mesh, 0, 0, 0); g1.mesh.position.x = L(0, 0, 0).x;
  g1.uni.mid.value = MX;
  const lamps = [[0.33, 0.14, -0.1, 1.2], [1.36, 0.14, -0.1, 1.2]].map(([x, y, z, s]) => {
    const l = lamp(u); put(l.group, x, y, z); l.group.scale.setScalar(s);
    const g = glow(u, { color: 0xffb45a, w: 0.24 }); put(g, x, y + 0.195 * s, z + 0.045);
    return { ...l, g };
  });
  const deck = veranda(u); put(deck, 0.82, SEAT - 0.028, 0.1); deck.rotation.x = 0.17;
  const tsukimi = stand(u); put(tsukimi, MX, SEAT - 0.025, 0.1); tsukimi.rotation.x = 0.1;

  const sit = (opts, x, sash) => {
    const p = toy(u * 0.92, opts); group.add(p.group);
    const obi = still(u * 0.92, [[ring(0.094, 0.02, 0, 0, 0).scale(1, 1.5, 0.82), sash]], 'obi'); obi.position.y = 0.055 * u; p.group.getObjectByName('torso').add(obi);
    const sh = shadow(u, { w: 0.3, d: 0.16 }); put(sh, x, SEAT - 0.012, 0.09); sh.rotation.x = 0.17;
    return { p, x };
  };
  const she = sit({ age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'sweater', top: 0x8c6a9a, bottom: 0x8c6a9a, trim: 0x8c6a9a }, 0.55, 0xe8c87a);
  const he = sit({ age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x31507a, bottom: 0x31507a, trim: 0x31507a }, 1.09, 0xc8c4b8);

  const bugs = many([[G.sphere(0.0055 * u), 0xd8ff8a]], 16, 1); bugs.userData.flies = true; group.add(bugs);
  const stars = many([[G.sphere(0.0045 * u), 0xf2f4ff]], 24, 1); stars.userData.flies = true; group.add(stars);

  const C = c => new THREE.Color(c);
  const skies = { top: [C(0x5a4a86), C(0x35205e), C(0x070c2c)], mid: [C(0xe8705a), C(0x6a3a82), C(0x14265a)], low: [C(0xffb448), C(0xb85a78), C(0x2a4478)] };
  const farC = [C(0x6e3458), C(0x0c1228)], nearC = [C(0x34182e), C(0x05070f)], amb = [C(0xd89a70), C(0x38406a)];
  const paneOff = C(0x2a2420), paneOn = C(0xffd488), lo = C(0xffa23a), hi = C(0xffffff);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 8.9, 9.95));                                // the evening runs back to sunset
    const dusk = EASE.smooth(between(v, 0.8, 2.6)) * (1 - back), night = EASE.smooth(between(v, 2.2, 4.4)) * (1 - back);
    for (const k of ['top', 'mid', 'low']) { const [a, b, c] = skies[k]; heaven.uni[k].value.copy(a).lerp(b, dusk).lerp(c, night); }
    far.material.color.copy(farC[0]).lerp(farC[1], night); near.material.color.copy(nearC[0]).lerp(nearC[1], night);
    afterglow.set(0.75 * (1 - dusk), 0);

    const rise = EASE.smooth(between(v, 2.3, 5.8)) * (1 - back), my = lerp(0.1, 0.71, rise);
    disc.position.copy(L(MX, my, -0.4)); orb.uni.tint.value.copy(lo).lerp(hi, rise); orb.uni.cut.value = (0.2 - my) * u;
    disc.visible = rise > 0.001;
    halo.position.copy(L(MX, my, -0.392)); halo.set(0.2 * rise + 0.32 * rise * rise, 0);

    g1.uni.phase.value = (v / LOOP * 2) % 1; g1.uni.amb.value.copy(amb[0]).lerp(amb[1], night);
    const run = EASE.smooth(between(v, 4.2, 6.6));
    g1.uni.lit.value = run * (1 - back); g1.uni.reach.value = 0.85 * run + 0.05;

    const on = EASE.smooth(between(v, 2.4, 3.2)) * (1 - back);
    for (const l of lamps) { l.pane.material.color.copy(paneOff).lerp(paneOn, on); l.g.set(0.85 * on, 0); }

    for (let i = 0; i < 16; i++) {
      const left = i % 2, ph = 6.2832 * (v / LOOP * 2 + rand(i, 3));
      const p = L((left ? 0.3 : 1.05) + 0.34 * rand(i, 1) + 0.012 * Math.sin(ph), 0.17 + 0.2 * rand(i, 2) + 0.012 * Math.cos(ph), -0.17 - 0.08 * rand(i, 4));
      bugs.set(i, p.x, p.y, p.z, on * (0.55 + 0.45 * Math.sin(ph * 2)) + 0.001, 0);
    }
    bugs.commit();
    for (let i = 0; i < 24; i++) {
      const x = 0.34 + 0.98 * rand(i, 5), y = 0.66 + 0.42 * rand(i, 6), far2 = Math.hypot(x - MX, y - 0.67) > 0.28;
      const p = L(x, y, -0.41);
      stars.set(i, p.x, p.y, p.z, far2 ? night * (0.6 + 0.4 * Math.sin(6.2832 * (v / LOOP + rand(i, 7)))) + 0.001 : 0.001, 0);
    }
    stars.commit();

    const rest = 1 - EASE.smooth(between(v, 8.9, 9.8));
    const point = inOut(v, 4.9, 0.7, 6.3, 0.7), lean = EASE.smooth(between(v, 6.4, 7.3)) * rest, look = EASE.smooth(between(v, 3.2, 4.4)) * rest;
    for (const [i, q] of [she, he].entries()) {
      const p = q.p, side = i ? -1 : 1;                                             // side: world direction toward the other one
      p.reset(); p.idle(t + i * 1.3, LOOP);
      p.group.position.copy(L(q.x, 0, 0.035)); p.group.rotation.y = Math.PI - side * 0.1;
      p.sit(1, SEAT * u);
      const late = i ? lean : EASE.smooth(between(v, 6.7, 7.6)) * rest;
      p.lean(-0.2 * late, 0);
      p.face('smile', 1);
      p.look(side * 0.12 * (1 - look), -0.08 + 0.34 * look + 0.04 * late);
      // hands: in the lap, then planted on the boards behind
      for (const s of ['L', 'R']) {
        const sx = s === 'L' ? 1 : -1;
        const lap = [sx * 0.06 * u, (SEAT + 0.07) * u, 0.11 * u], floor = [sx * 0.17 * u, (SEAT + 0.015) * u, -0.14 * u];
        const at = lap.map((a, k) => lerp(a, floor[k], late));
        if (i && s === 'L' && point > 0) {                                          // his arm on the moon's side goes up to it
          const up = [0.27 * u, (SEAT + 0.4) * u, 0.11 * u];
          for (let k = 0; k < 3; k++) at[k] = lerp(at[k], up[k], point);
        }
        p.arm(s, at, 1);
      }
    }
  } };
}
export const SCENES = { 'q-moon-tonight': make };
