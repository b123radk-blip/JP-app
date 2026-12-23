// 豚肉 pork (w1457440): a slice of pork becomes a tonkatsu under the butcher's sign with a pink pig.
// Loop 11 s, starts and ends on the cut cutlet, a raw slice and the pig. 0-0.9 the cut cutlet leaves, a new slice lands on
// the board; 1.0 flour (white cloud), 1.9 egg, 2.8 crumbs, turns over; 3.9 into the pot, fries to 5.9 (bubbles, golden,
// brown); 5.9-6.8 up, dripping, down on the board; 7.0 7.35 7.7 the knife chops, the strips lean apart; 8.3-11 held.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { still } from './toy-people-kit.js';
import { glow, mist, steam, shadow, mat, solid, rbox, fader } from './scene-kit.js';
import { L as LEN, CUTS, raw, strips, tray, eggDish, pot, board, plate, knife, greens, pigSign } from './q-pork-cutlet-parts.js';

const LOOP = 11, CX = 0.8, CY = 0.17, TILT = 0.45;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.name = 'root'; group.add(root);
  const at = (m, x, y, z) => { m.position.set(x * u, y * u, z * u); return m; };
  const top = at(new THREE.Group(), CX, CY, 0); top.rotation.x = TILT; top.name = 'counter-top'; root.add(top);
  const put = (m, x, y, z) => { top.add(at(m, x - CX, y, z)); return m; };   // on the counter: x as in the plan, y above its top

  put(solid(u, mat.wood(u, 0x8a5c36), 'counter', rbox(1.24, 0.05, 0.56, 0.012)), CX, -0.025, 0.02);
  root.add(at(solid(u, mat.wood(u, 0x553620, { along: 'y' }), 'counter-front', rbox(1.18, 0.1, 0.04, 0.008)), CX, 0.06, 0.14));
  root.add(at(solid(u, mat.plaster(u, 0x55707a), 'wall', rbox(1.06, 0.86, 0.02, 0.008)), 0.89, 0.56, -0.36));
  const tiles = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) tiles.push([rbox(0.11, 0.062, 0.016, 0.006).translate(0.42 + i * 0.116 + (r % 2) * 0.05, 0.18 + r * 0.068, -0.345), (i + r) % 5 ? 0xe9e3d3 : 0xd8d0bc]);
  root.add(still(u, tiles, 'tiles', { glow: 0.18, roughness: 0.3 }));
  const sign = pigSign(u); at(sign, 0.72, 0.69, -0.315); sign.scale.setScalar(1.08); root.add(sign);

  const ST = { flour: [0.35, -0.11], egg: [0.6, -0.11], crumb: [0.85, -0.11], pot: [1.19, -0.09], home: [0.54, 0.17] };
  put(tray(u, 0xfaf7ee, 70, 0.0035), ST.flour[0], 0, ST.flour[1]); put(eggDish(u), ST.egg[0], 0, ST.egg[1]); put(tray(u, 0xf0d79c, 150, 0.0075), ST.crumb[0], 0, ST.crumb[1]);
  for (const p of pot(u)) put(p, ST.pot[0], 0, ST.pot[1]);
  put(board(u), 0.61, 0, 0.16); put(greens(u), 0.87, 0.026, 0.11); put(plate(u), 1.21, 0, 0.19);
  const spare = raw(u); put(spare.mesh, 1.21, 0.012, 0.2); spare.mesh.rotation.set(0.12, -0.18, 0); spare.mesh.scale.setScalar(1.12);
  const slice = raw(u); put(slice.mesh, ST.home[0], 0.026, ST.home[1]);
  const cutlet = new THREE.Group(); cutlet.name = 'cutlet'; top.add(cutlet);
  const bits = strips(u); for (const b of bits) cutlet.add(b.group);
  const fadeCut = fader(cutlet), fadeSlice = fader(slice.mesh);
  const chef = knife(u); top.add(chef);

  const cloud = many([[new THREE.SphereGeometry(0.009 * u, 8, 6), 0xfffdf6]], 90, 0.7); cloud.name = 'flour-cloud'; cloud.userData.flies = true; top.add(cloud);
  const haze = mist(u, { color: 0xfffaf0, w: 0.36, h: 0.2 }); put(haze, ST.flour[0], 0.08, ST.flour[1] + 0.06);
  const fizz = many([[new THREE.SphereGeometry(0.011 * u, 6, 4), 0xffe7a0]], 170, 0.75); fizz.name = 'bubbles'; fizz.userData.flies = true; top.add(fizz);
  const drips = many([[new THREE.SphereGeometry(0.009 * u, 8, 6).scale(0.8, 1.6, 0.8), 0xf0a81c]], 6, 0.6); drips.name = 'drips'; drips.userData.flies = true; top.add(drips);
  const fume = steam(u, { w: 0.2, h: 0.28, n: 4 }); put(fume, ST.pot[0], 0.09, ST.pot[1]);
  const hot = steam(u, { w: 0.22, h: 0.26, n: 4 }); put(hot, ST.home[0], 0.09, ST.home[1] - 0.04);
  const lampGlow = glow(u, { color: 0xffc478, w: 1.2, h: 0.95 }); at(lampGlow, 0.82, 0.68, -0.34); root.add(lampGlow);
  const floor = shadow(u, { w: 1.3, d: 0.3 }); at(floor, CX, 0.004, 0.1); root.add(floor); floor.set(0.5, 0);

  const PALE = new THREE.Color(0xf4dca6), GOLD = new THREE.Color(0xeaa632), BROWN = new THREE.Color(0xc4761c), WHITE = new THREE.Color(0xfffaf0), EGG = new THREE.Color(0xf7bc30);
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  // a hop from one station to the next
  const hop = (out, a, b, k, ya, yb, high) => out.set(lerp(a[0], b[0], k), lerp(ya, yb, k) + high * Math.sin(Math.PI * k), lerp(a[1], b[1], k));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, k = (a, b) => EASE.smooth(between(v, a, b));
    // the raw slice: lands, flour, egg, crumbs
    const land = k(0.4, 0.95);
    if (v < 1.0) P.set(ST.home[0], 0.026 + 0.2 * (1 - land), ST.home[1]);
    else if (v < 1.9) hop(P, ST.home, ST.flour, k(1.0, 1.5), 0.026, 0.02, 0.17);
    else if (v < 2.8) hop(P, ST.flour, ST.egg, k(1.9, 2.4), 0.02, 0.02, 0.15);
    else hop(P, ST.egg, ST.crumb, k(2.8, 3.25), 0.02, 0.022, 0.15);
    put(slice.mesh, P.x, P.y, P.z);
    slice.mesh.scale.setScalar(0.9 + 0.3 * (1 - k(1.0, 1.4)));
    const floured = k(1.45, 1.65), egged = k(2.35, 2.55);
    slice.coat.copy(WHITE).lerp(EGG, egged); slice.mix.value = 0.82 * floured - 0.1 * egged;
    fadeSlice(v < 3.3 ? land : 0);

    for (let i = 0; i < 90; i++) {
      const at0 = i < 60 ? 1.45 : 3.2, q = between(v, at0 + rand(i, 1) * 0.1, at0 + 0.75), a = rand(i, 2) * 6.283, c = i < 60 ? ST.flour : ST.crumb;
      const r = 0.07 + 0.12 * EASE.out(q) * (0.5 + rand(i, 3));
      cloud.set(i, (c[0] - CX + Math.cos(a) * r) * u, (0.04 + 0.12 * EASE.out(q) * rand(i, 4)) * u, (c[1] + Math.sin(a) * r * 0.6) * u, q > 0 && q < 1 ? Math.sin(Math.PI * q) * (i < 60 ? 0.4 + 1.1 * rand(i, 5) : 0.45) : 0);
    }
    cloud.commit();
    haze.set(0.85 * bump(v, 1.42, 0.8), v / LOOP);

    // the cutlet: out of the crumbs, turning, into the oil, up, onto the board
    const inPot = k(3.75, 4.25), up = k(5.9, 6.3), down = k(6.3, 6.8), frying = inOut(v, 4.05, 0.25, 5.8, 0.3);
    let roll = 0;
    if (v < 3.75) { P.set(ST.crumb[0], 0.024 + 0.13 * bump(v, 3.3, 0.45), ST.crumb[1]); roll = Math.PI * 2 * k(3.3, 3.72); }
    else if (v < 5.9) hop(P, ST.crumb, ST.pot, inPot, 0.024, 0.056 + 0.006 * Math.sin((v - 4) * 9) * frying, 0.2);
    else if (v < 6.3) P.set(ST.pot[0], lerp(0.056, 0.23, up), ST.pot[1]);
    else hop(P, ST.pot, ST.home, down, 0.23, 0.028, 0.06);
    if (v < 3.3 || v > 6.8) { if (v < 3.3) P.set(ST.crumb[0], 0.024, ST.crumb[1]); else P.set(ST.home[0], 0.028, ST.home[1]); }
    const leaving = k(0.1, 0.65);
    if (v < 0.7) { P.set(ST.home[0] - 0.12 * leaving, 0.028 + 0.06 * leaving, ST.home[1]); }
    cutlet.position.set((P.x - CX) * u, P.y * u, P.z * u);
    cutlet.rotation.x = roll; cutlet.scale.setScalar(v < 3.7 ? (v < 0.7 ? 1.35 : 0.95) : lerp(lerp(0.95, 0.92, inPot), 1.35, down));
    fadeCut(v < 0.7 ? 1 - leaving : v < 3.2 ? 0 : k(3.2, 3.3));
    const gold = k(4.1, 4.9), brown = k(4.9, 5.7), done = v < 0.7 || v > 6;
    const open = [0, 1, 2].map((j) => (v < 0.7 ? 1 : EASE.back(between(v, 7.14 + 0.35 * j, 7.55 + 0.35 * j))));
    bits.forEach((b, n) => {
      if (done) b.crust.color.copy(BROWN); else b.crust.color.copy(PALE).lerp(GOLD, gold).lerp(BROWN, brown);
      const o = n === 3 ? open[0] : n === 2 ? open[1] : open[2];          // cuts go from the right end to the left
      const shift = [-0.075, -0.035, 0.015, 0.075][n];
      b.group.position.set((b.x + shift * o) * u, (n < 3 ? 0.014 * o : 0) * u, 0);
      b.group.rotation.set(0, (n < 3 ? -0.95 : -0.3) * o, (n < 3 ? 0.16 : -0.1) * o);
    });

    // the knife: lies at the left end of the board, stands up, chops three times, lies down again
    const ready = inOut(v, 6.55, 0.4, 8.15, 0.5);
    const cutAt = v < 7.3 ? CUTS[3] : v < 7.65 ? lerp(CUTS[3], CUTS[2], k(7.3, 7.42)) : lerp(CUTS[2], CUTS[1], k(7.65, 7.77));
    const chop = bump(v, 6.95, 0.34) + bump(v, 7.3, 0.34) + bump(v, 7.65, 0.34);
    Q.set(ST.home[0] + cutAt + (v > 7.9 ? -0.02 : 0), 0.17 - 0.14 * chop, ST.home[1] + 0.05);
    P.set(0.26, 0.008, 0.19).lerp(Q, ready);
    chef.position.set((P.x - CX) * u, (P.y + 0.06 * Math.sin(Math.PI * ready)) * u, P.z * u);
    chef.rotation.set(0, lerp(0.12, 0.6, ready), lerp(Math.PI / 2 - 0.04, 0, ready));

    for (let i = 0; i < 170; i++) {
      const life = (v * (2.2 + 1.5 * rand(i, 1)) + rand(i, 2)) % 1, a = rand(i, 3) * 6.283, near = i < 120;
      const x = near ? Math.cos(a) * (0.115 + 0.035 * rand(i, 4)) : Math.cos(a) * 0.14 * Math.sqrt(rand(i, 4)), z = near ? Math.sin(a) * (0.08 + 0.05 * rand(i, 5)) : Math.sin(a) * 0.14 * Math.sqrt(rand(i, 4));
      const still0 = i % 11 === 0 ? 0.35 : 0;
      fizz.set(i, (ST.pot[0] - CX + x) * u, (0.072 + 0.016 * life * frying) * u, (ST.pot[1] + z) * u, Math.max(frying * Math.sin(Math.PI * life) * (0.45 + rand(i, 6)), still0 * 0.6));
    }
    fizz.commit();
    for (let i = 0; i < 6; i++) {
      const q = (v * 2.4 + i / 6) % 1, on = inOut(v, 6.0, 0.15, 6.3, 0.2);
      drips.set(i, (ST.pot[0] - CX + (rand(i, 1) - 0.5) * 0.18) * u, lerp(cutlet.position.y / u, 0.075, q * q) * u, (ST.pot[1] + 0.02) * u, on);
    }
    drips.commit();
    fume.set(0.75 * inOut(v, 4.05, 0.4, 6.0, 0.6), v / LOOP * 6);
    hot.set(0.7 * (v < 1 ? 1 - between(v, 0, 0.4) : k(8.0, 8.6)), t / LOOP * 6);
    lampGlow.set(0.32, v / LOOP);
  } };
}
export const SCENES = { 'q-pork-cutlet': make };
