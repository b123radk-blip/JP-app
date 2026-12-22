// 弱い weak (w1324520): on a plaster wall two shelves at one height, a thick oak board on iron brackets (left) and a thin
// warped strip on wire brackets (right). Two identical heavy books hover, then come down together (0.4-1.7). The oak does
// not move. The strip bows (1.7-2.6), a screw creeps out with a trickle of dust (2.4-4.0), it sags further and trembles
// (2.9-3.8), holds for a hopeful moment (3.8-4.5), then folds in the middle (4.5-4.75); the book slides off and lands on the
// floor (5.25) with a puff, the broken strip swings from its one bracket. Hold to 7.0; the strip straightens (7.0-8.1) and
// both books lift back (7.9-9.3). Loop 9.6 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, tremble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { wall, floor, woodTex, plank, ironBracket, wireBracket, screw, book, BOOK, spotTex, shadow, puff } from './q-weak-shelf-parts.js';

const LOOP = 9.6, Y = 0.6, WALL = -0.2, HOVER = 0.95;
const OAK = { x: 0.215, len: 0.53, T: 0.074, D: 0.21 }, THIN = { x: 0.855, len: 0.52, T: 0.027, D: 0.19 };
const LX = OAK.x + OAK.len / 2, RX = THIN.x + THIN.len / 2, GRIP = 0.1, FAR = 0.9, LAND = { x: 1.25, y: 0.004 };
const N = 100;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), root = new THREE.Group();
  root.name = 'room'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const add = (...o) => { root.add(...o); return o[0]; };
  add(wall(0.16, 1.46, 0, 1.15, WALL)); add(floor(u, 0.16, 1.46, WALL - 0.03, 0.19));
  const spot = spotTex();

  // the strong shelf: it is set once and never touched again
  const zOak = WALL + OAK.D / 2, zThin = WALL + THIN.D / 2;
  const oak = add(plank(woodTex(0xa86f3a, 0x5e3717, 7), OAK.T, OAK.D, zOak, 'oak', { r: 0.014 }));
  oak.set((s) => ({ x: OAK.x + s * OAK.len, y: Y - OAK.T / 2, a: 0 }));
  add(still(1, [...ironBracket(OAK.x + 0.075, Y - OAK.T, WALL), ...ironBracket(OAK.x + OAK.len - 0.075, Y - OAK.T, WALL)], 'iron', { glow: 0.12, roughness: 0.45 }));
  const oakShade = add(shadow(spot, 'oak-shade')); oakShade.position.set(LX + 0.05, Y - 0.17, WALL + 0.002); oakShade.scale.set(0.72, 0.2, 1);

  // the weak one
  const strip = add(plank(woodTex(0xe3c690, 0xb48d55, 3), THIN.T, THIN.D, zThin, 'strip', { r: 0.008, n: 56 }));
  const cast = add(plank(null, THIN.T * 1.5, 0.001, WALL + 0.003, 'strip-shade', { r: 0.0004, n: 40, flat: new THREE.MeshBasicMaterial({ color: 0x241a10, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }) }));
  const under = Y - THIN.T;                                     // the underside at rest
  const left = add(wireBracket('wire-left', [-0.035, -0.165])); left.position.set(THIN.x + GRIP * THIN.len, under, WALL);
  const right = add(new THREE.Group()); right.name = 'wire-right';
  right.add(wireBracket('wire', [-0.165]));
  const pin = add(screw()); pin.scale.setScalar(1.3);
  const hx = THIN.x + FAR * THIN.len;                           // the hole the screw leaves
  add(still(1, [[G.sphere(0.017, hx, under - 0.035, WALL, 1, 1, 0.25), 0x3b332a], [G.sphere(0.021, hx, under - 0.165, WALL + 0.03, 1, 1, 0.7), 0xb9b4a8], [G.sphere(0.008, hx + 0.016, under - 0.05, WALL, 1.3, 0.7, 0.25), 0x4a4136]], 'hole', { glow: 0.05 }));
  const splinters = add(many([[G.sphere(1, 0, 0, 0, 0.006, 0.032, 0.006), 0xf0dcae]], 6, 0.4));
  const dust = add(many([[G.sphere(0.0058), 0xe9e0cc]], 48, 0.45)); dust.userData.flies = true;
  const grit = add(many([[G.sphere(0.009), 0xd9cdb4]], 10, 0.35)); grit.userData.flies = true;

  const books = ['book-left', 'book-right'].map((n) => add(book(n)));
  const bookShade = [0, 1].map((i) => add(shadow(spot, 'book-shade' + i)));
  const floorShade = add(shadow(spot, 'floor-shade', true));
  const puffs = Array.from({ length: 9 }, (_, i) => add(puff(spot, 'puff' + i)));

  // the strip as slopes along its length, integrated from where the left bracket holds it
  const px = new Float32Array(N + 1), py = new Float32Array(N + 1), pa = new Float32Array(N + 1);
  const at = (s) => { const f = s * N, i = Math.min(N - 1, Math.floor(f)), k = f - i; return { x: lerp(px[i], px[i + 1], k), y: lerp(py[i], py[i + 1], k), a: lerp(pa[i], pa[i + 1], k) }; };
  function shape(bow, fold, drop, swing, shake) {
    for (let i = 0; i <= N; i++) {
      const s = i / N, half = EASE.smooth(between(s, 0.455, 0.545));
      const warp = 0.07 * Math.sin(s * Math.PI * 2 + 0.5) - 0.11 * Math.cos(Math.PI * s);
      let a = warp - bow * Math.cos(Math.PI * s) + fold * lerp(-1, 1, half) + shake * Math.sin(Math.PI * 2 * s);
      a = lerp(a, lerp(-0.62, -1.5, half) + swing * (1 + half), drop);
      pa[i] = a;
    }
    const g = Math.round(GRIP * N), ds = THIN.len / N;
    px[g] = THIN.x + GRIP * THIN.len; py[g] = Y - THIN.T / 2;
    for (let i = g + 1; i <= N; i++) { const a = (pa[i] + pa[i - 1]) / 2; px[i] = px[i - 1] + Math.cos(a) * ds; py[i] = py[i - 1] + Math.sin(a) * ds; }
    for (let i = g - 1; i >= 0; i--) { const a = (pa[i] + pa[i + 1]) / 2; px[i] = px[i + 1] - Math.cos(a) * ds; py[i] = py[i + 1] - Math.sin(a) * ds; }
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { down: [0.4, 1.3], give: [1.7, 0.9, 'out'], sag: [2.9, 0.9], last: [4.5, 0.25, 'in'], drop: [4.66, 0.42, 'in'], slide: [4.68, 0.22, 'in'], fall: [4.9, 0.36, 'in'], fix: [7.0, 1.1], up: [7.9, 1.4], creep: [2.4, 1.5], unscrew: [7.0, 0.8] });
    const landed = wobble(v, 1.68, 0.35, 5);
    // the strip: bow, sag, a tiny hopeful lift, the fold, then loose on one bracket
    const keep = 1 - T.fix;
    const bow = (0.27 * T.give + 0.2 * T.sag - 0.035 * inOut(v, 3.9, 0.35, 4.4, 0.15)) * keep;
    const fold = (0.36 * T.last + 0.06 * T.sag) * keep;
    const shake = 0.028 * tremble(v, 7) * (inOut(v, 2.3, 0.3, 2.9, 0.3) * 0.6 + inOut(v, 3.1, 0.4, 3.75, 0.15)) + 0.05 * landed;
    const drop = T.drop * keep, swing = v > 5.05 && v < 7 ? 0.24 * Math.sin((v - 5.05) * Math.PI * 2 * 1.35) * Math.pow(1 - (v - 5.05) / 1.95, 2) : 0;
    shape(bow, fold, drop, swing, shake);
    strip.set(at);
    cast.set((s) => { const p = at(s); return { x: p.x + 0.03, y: p.y - 0.07, a: p.a }; });

    // the right bracket: its upper screw creeps out and the wire tips after it
    const out = T.creep * (1 - T.unscrew), loose = T.drop * keep;
    const tip = 0.14 * out + 2.9 * loose + (v > 5.0 && v < 6.8 ? 0.3 * Math.sin((v - 5.0) * Math.PI * 2 * 1.6) * (1 - (v - 5.0) / 1.8) ** 2 : 0);
    const bx = THIN.x + FAR * THIN.len, hinge = under - 0.165;
    right.rotation.set(0.25 * out * (1 - loose), 0, -tip);
    right.position.set(bx + Math.sin(tip) * 0.165, hinge + Math.cos(tip) * 0.165, WALL);
    const gone = between(v, 4.6, 5.15) * (1 - T.unscrew), hy = under - 0.035 - 0.015 * out;   // then it drops to the floor
    pin.position.set(hx + 0.06 * out + 0.045 * gone, lerp(hy, 0.022, EASE.in(gone)), WALL + 0.012 + 0.085 * out + 0.09 * gone);
    pin.rotation.set(0.5 * out + 1.07 * gone, 0.75 * out + 0.7 * gone, 9 * out + 4 * gone);

    for (let i = 0; i < 48; i++) {                              // the trickle of plaster from the screw hole
      const born = 2.55 + i * 0.042, f = (v - born) / 0.7;
      const on = f > 0 && f < 1;
      dust.set(i, bx + (rand(i, 1) - 0.5) * 0.05 + 0.012 * f, under - 0.05 - 0.4 * f * f, WALL + 0.02 + 0.02 * rand(i, 2), on ? (1 - 0.6 * f) * (0.7 + 0.7 * rand(i, 3)) : 0, 0);
    }
    dust.commit();
    const mid = at(0.5), broke = EASE.out(between(v, 4.55, 4.75)) * keep;
    for (let i = 0; i < 6; i++) {                               // splinters at the break
      const sd = i < 3 ? -1 : 1, q = at(0.5 + sd * 0.035), k = i % 3 - 1;
      splinters.set(i, q.x, q.y - 0.012, zThin + k * 0.062, broke * (0.7 + 0.4 * rand(i, 4)), q.a + sd * 1.15 + 0.2 * k);
    }
    splinters.commit();

    // the books: hover, come down together, (one falls), lift back
    const bob = 0.012 * Math.sin((v / LOOP) * Math.PI * 4), down = T.down * (1 - T.up);
    const l = books[0];
    l.position.set(LX, lerp(HOVER + bob, Y, down), zOak + 0.004); l.rotation.z = 0;

    // a stiff book on a curved board rests on its edges
    const r = books[1], seat = lerp(mid.y, (at(0.29).y + at(0.71).y) / 2, 0.8) + THIN.T / 2;
    let x = lerp(RX, mid.x, T.down), y = lerp(HOVER + bob, seat, T.down), z = zThin + 0.004, rot = -0.05 * T.sag * (1 - T.last) + shake * 1.4;
    if (v >= 4.68) {
      const sx = mid.x + 0.1 * T.slide, sy = seat - 0.06 * T.slide;
      x = lerp(sx, LAND.x, between(v, 4.9, 5.26)); y = lerp(sy, LAND.y, T.fall); z = zThin + 0.004 + 0.07 * T.slide;
      const hit = bump(v, 5.26, 0.26);
      y += 0.035 * hit; rot = lerp(lerp(-0.6 * T.slide, -0.34, T.fall), 0, EASE.out(between(v, 5.24, 5.45))) - 0.07 * hit;
      y = Math.max(y, LAND.y + BOOK.w / 2 * Math.abs(Math.sin(rot)));          // a corner never goes into the floor
    }
    if (T.up > 0) {
      x = lerp(LAND.x, RX, T.up); y = lerp(LAND.y, HOVER + bob, T.up); z = zThin + 0.074 * (1 - T.up) + 0.004 * T.up + 0.2 * Math.sin(Math.PI * T.up); rot = 0;
    }
    r.position.set(x, y, z); r.rotation.z = rot;

    books.forEach((b, i) => {                                   // their shadows on the wall
      const s = bookShade[i];
      s.position.set(b.position.x + 0.07, b.position.y + 0.015, WALL + 0.006); s.scale.set(0.42, 0.24, 1); s.rotation.z = b.rotation.z;
      s.material.opacity = 0.34 * (i ? 1 - T.slide * (1 - T.up) : 1);
    });
    const near = Math.max(0, 1 - r.position.y / 0.55);
    floorShade.position.set(r.position.x + 0.02, 0.003, r.position.z); floorShade.scale.set(0.42, 0.28, 1); floorShade.material.opacity = 0.55 * near;

    const f = between(v, 5.24, 6.5);
    puffs.forEach((p, i) => {                                   // the puff where it lands
      const side = i % 2 ? 1 : -1, k = EASE.out(f), reach = (0.07 + 0.16 * rand(i, 5)) * k;
      p.position.set(LAND.x + side * (0.08 + reach * 0.8), 0.025 + 0.09 * rand(i, 6) * k, zThin + 0.13 + 0.03 * rand(i, 7));
      p.scale.setScalar(0.07 + 0.13 * k); p.material.opacity = f > 0 && f < 1 ? 0.62 * (1 - f) : 0; p.visible = f > 0 && f < 1;
    });
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1, g = between(v, 5.25, 5.75 + 0.3 * rand(i, 8));
      grit.set(i, LAND.x + side * (0.12 + 0.13 * rand(i, 9) * g), 0.008 + 0.14 * rand(i, 10) * Math.sin(Math.PI * g), zThin + 0.14, g > 0 && g < 1 ? 1 - g * 0.6 : 0, 0);
    }
    grit.commit();
  } };
}
export const SCENES = { 'q-weak-shelf': make };
