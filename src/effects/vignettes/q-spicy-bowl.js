// 辛い spicy (w1365850): two identical ramen bowls on a wooden counter. The left one stays mild (gold broth, soft white
// steam). Three big red chillies appear over the right one in turn, turn once and drop in; each splash makes its broth
// redder; bubbles start, the steam turns to shimmering heat, flames lick up, the rim glows and lights the counter.
// Loop 10 s: chillies land at 1.8 / 2.7 / 3.6, flames rise 3.7-4.7, hold to 8.2, sink by 9.1, red fades by 9.8.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { bowl, food, counter, chilli, broth, wisp, flames, pool, DOT, BROTH_Y } from './q-spicy-bowl-parts.js';

const LOOP = 10, TILT = 0.68, BASE = 0.265, DX = 0.3;
const HITS = [1.8, 2.7, 3.6];
// where each chilli ends up on the soup: x, z from the bowl's middle, height above the broth, turn about y, roll
const REST = [[-0.1, -0.075, 0.03, 2.6, 0.35], [0.12, -0.06, 0.028, 0.6, 0.3], [0.035, 0.115, 0.07, -0.2, 0.14]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'ramen'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const set = new THREE.Group(); set.name = 'table'; set.position.set(0.81, BASE, 0); set.rotation.x = TILT; root.add(set);
  set.add(counter());
  // a point of a bowl's (x, y, z) in the upright frame (for steam and flames, which rise straight up)
  const up = (side, x, y, z) => new THREE.Vector3(0.81 + side * DX + x, BASE + y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT));
  const bowls = [-1, 1].map((side, i) => {
    const g = new THREE.Group(); g.name = i ? 'spicy' : 'mild'; g.position.x = side * DX; set.add(g);
    const b = bowl(g.name + '-bowl'), f = food(g.name + '-food', 1), s = broth(g.name + '-broth'); g.add(b, f, s);
    return { g, b, f, s };
  });
  const [mild, hot] = bowls;

  const steam = [-1, 1].map((side, s) => [0, 1, 2].map((k) => {
    const w = wisp(`steam-${s}-${k}`, k * 2.1 + s * 0.0, 0.13, 0.42 + 0.06 * (k === 1));
    w.position.copy(up(side, -0.11 + 0.11 * k, BROTH_Y + 0.03, -0.1 + 0.03 * (k % 2))); root.add(w); return w;
  }));
  // flames: a tall sheet behind the food, two low ones among and before it
  const fire = [[0.56, 0.6, 1, 0.92, -0.2, BROTH_Y + 0.02], [0.46, 0.42, 4, 0.75, -0.13, BROTH_Y + 0.02], [0.3, 0.16, 7, 0.4, 0.19, BROTH_Y]].map(([w, h, seed, a, z, y], i) => {
    const m = flames('flame-' + i, w, h, seed, a, i > 0); m.position.copy(up(1, 0, y, z)); root.add(m); return m;
  });
  const halo = pool('fire-halo', 0.46, 0xff5a10); halo.position.copy(up(1, 0, 0.36, -0.36)); root.add(halo);
  const lit = pool('counter-light', 0.44, 0xff6a14); lit.rotation.x = -Math.PI / 2; lit.position.set(DX, 0.003, 0.03); set.add(lit);

  const chillies = [0, 1, 2].map((i) => { const c = chilli('chilli-' + i); hot.g.add(c); return c; });
  const drops = many(DOT(0xe82a06), 42, 0.55); drops.userData.flies = true; drops.name = 'splash'; hot.g.add(drops);
  const bubbles = many([[new THREE.SphereGeometry(0.019, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xff6a20]], 22, 0.45); bubbles.name = 'bubbles'; hot.g.add(bubbles);
  const sparks = many([[new THREE.SphereGeometry(0.0075, 8, 6), 0xffc040]], 16, 1); sparks.userData.flies = true; sparks.name = 'sparks'; root.add(sparks);
  const tintNoodle = new THREE.Color(0xff4a2a), white = new THREE.Color(0xffffff), shimmer = new THREE.Color(0xffa050), rimCold = new THREE.Color(0x2a1c0c), rimHot = new THREE.Color(0xff5a08);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, tm = v * Math.PI * 2 / LOOP * 6;   // tm: whole turns per loop
    const fade = 1 - EASE.smooth(between(v, 8.5, 9.8));
    const red = HITS.reduce((s, at, i) => s + [0.52, 0.28, 0.2][i] * EASE.out(between(v, at, at + 0.6)), 0) * fade;
    const boil = inOut(v, 2.8, 0.9, 8.4, 0.9), burn = inOut(v, 3.7, 1.0, 8.2, 0.9), heat = inOut(v, 3.0, 1.2, 8.6, 1.0);

    for (const [i, b] of bowls.entries()) {
      const U = b.s.material.uniforms; U.tm.value = v * 1.9; U.red.value = i ? red : 0; U.boil.value = i ? boil : 0; U.hot.value = i ? burn : 0;
      const hit = HITS.find((at) => v >= at && v < at + 0.7); U.ring.value = i && hit !== undefined ? (v - hit) / 0.7 : -1;
    }
    hot.f.noodles.material.color.copy(white).lerp(tintNoodle, red * 0.95);
    hot.b.rim.emissive.copy(rimCold).lerp(rimHot, burn * (0.85 + 0.15 * Math.sin(tm * 3)));
    hot.b.body.emissive.setHex(0x0a0f20).lerp(new THREE.Color(0x3a0c02), burn);

    steam.forEach((list, s) => list.forEach((w, k) => {
      const U = w.material.uniforms, h = s ? heat : 0;
      U.tm.value = v * Math.PI * 2 / LOOP * (h > 0.5 ? 5 : 3); U.wig.value = h;
      U.col.value.copy(white).lerp(shimmer, h);
      U.a.value = lerp(0.42, k === 1 ? 0.12 : 0.3, h) * (0.75 + 0.25 * Math.sin(v * Math.PI * 2 / LOOP * 4 + k * 2.3 + s));
      w.scale.set(1 - 0.35 * h, 1 + 0.45 * h, 1);
    }));
    fire.forEach((m, i) => { const U = m.material.uniforms; U.tm.value = v * 1.25 + i; U.k.value = burn * (0.93 + 0.07 * Math.sin(v * 11 + i * 2)); });
    halo.material.uniforms.a.value = burn * (0.34 + 0.05 * Math.sin(v * 13));
    lit.material.uniforms.a.value = burn * (0.75 + 0.1 * Math.sin(v * 9));

    chillies.forEach((c, i) => {
      const at = HITS[i], born = at - 1.15, [rx, rz, ry, yaw, roll] = REST[i];
      const show = EASE.back(between(v, born, born + 0.35)), turn = EASE.smooth(between(v, born + 0.05, at - 0.3));
      const fall = EASE.in(between(v, at - 0.32, at)), dip = bump(v, at, 0.55), sink = EASE.smooth(between(v, 8.6, 9.5));
      const landed = v >= at;
      const y = landed ? BROTH_Y + ry - dip * 0.07 + 0.006 * Math.sin(v * Math.PI * 2 / LOOP * 8 + i * 2) * boil - sink * (0.14 + ry)
        : lerp(0.66 + 0.02 * Math.sin((v - born) * 5), BROTH_Y + ry, fall);
      const travel = EASE.smooth(between(v, at - 0.32, at));
      c.position.set(lerp(rx * 0.3, rx, travel), y, lerp(0.02, rz, travel));
      c.rotation.set(0, yaw + (1 - turn) * Math.PI * 2, landed ? roll * (1 + dip) : lerp(-0.35, roll, fall));
      c.scale.setScalar(Math.max(1e-4, show * lerp(1.28, i === 2 ? 1.14 : 1.0, fall) * (1 - EASE.in(between(v, 9.2, 9.6)))));
      c.visible = v >= born && v < 9.6;
    });

    for (let n = 0; n < 3; n++) for (let j = 0; j < 14; j++) {
      const i = n * 14 + j, f = between(v, HITS[n], HITS[n] + 0.6), a = j / 14 * Math.PI * 2 + rand(i, 1), r = 0.05 + (0.1 + 0.11 * rand(i, 2)) * f;
      drops.set(i, REST[n][0] + Math.cos(a) * r, BROTH_Y + (0.55 + 0.45 * rand(i, 3)) * f * (1 - f) - 0.01, REST[n][1] + Math.sin(a) * r * 0.8, f > 0 && f < 1 ? (0.45 + 0.7 * rand(i, 4)) * (1 - f * 0.6) : 0);
    }
    drops.commit();
    for (let i = 0; i < 22; i++) {
      const f = ((v * (1.2 + 0.1 * (i % 5)) + rand(i, 0)) % 1), a = rand(i, 1) * Math.PI * 2, r = 0.11 + 0.12 * Math.sqrt(rand(i, 2));
      bubbles.set(i, Math.cos(a) * r, BROTH_Y - 0.002, Math.sin(a) * r, boil * (0.35 + 1.0 * f) * (f < 0.88 ? 1 : 0.2));
    }
    bubbles.commit();
    for (let i = 0; i < 16; i++) {
      const f = ((v * 0.8 + rand(i, 5)) % 1), p = up(1, (rand(i, 6) - 0.5) * 0.44, BROTH_Y + 0.05, -0.06);
      sparks.set(i, p.x + 0.04 * Math.sin(f * 7 + i), p.y + 0.55 * f, p.z, burn * Math.sin(Math.PI * f));
    }
    sparks.commit();
  } };
}
export const SCENES = { 'q-spicy-bowl': make };
