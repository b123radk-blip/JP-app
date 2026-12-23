// セーター sweater (w1074270): an armchair corner by the fire. Two wooden needles click in the air by themselves and a thick red
// sweater grows from the yarn of a ball hopping in the basket: 0..3.2 s hem and cabled body, 3.2..4.5 both sleeves shoot out,
// 4.5..5.2 the ribbed neck closes; 5.3 the needles draw out, 5.6 snip; 5.8 it shakes itself, spreads its arms and hangs there
// plump (the long hold); 8.8..9.9 it unravels from the top back onto the ball. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow, fader } from './scene-kit.js';
import * as P from './q-red-knitting-parts.js';

const LOOP = 10, CX = 0.73, TAU = Math.PI * 2, DOWN = -0.5, WIDE = -0.1, NB = 16, NS = 6, TAIL = [0.83, 0.02, -0.02];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'root'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); root.add(o); return o; };
  const back = add(P.wall(), 0, 0, -0.34);
  add(P.floor(), 0, 0, -0.02).rotation.x = 0.17;
  add(P.fireplace(), 0.42, 0.03, -0.25);
  const fire = add(P.flames(), 0.42, 0.05, -0.235), fireGlow = add(glow(1, { color: 0xff7a20, w: 0.55, h: 0.45 }), 0.42, 0.15, -0.2);
  add(P.armchair(), 1.22, 0.02, -0.2).rotation.y = -0.4;
  add(shadow(1, { w: 0.5, d: 0.28 }), 0.62, 0.012, 0.09).set(0.8, 0);
  add(P.basket(), 0.62, 0.005, 0.09);
  const tail = add(P.catTail(), ...TAIL);
  const ym = P.yarnMat();
  for (const g of P.yarnGeo([[0.08, -0.07, 0.14, -0.05, 0xe8dcc0], [0.074, 0.08, 0.14, -0.04, 0xd09a30], [0.066, 0.1, 0.12, 0.07, 0x4f7f8c]])) { const m = new THREE.Mesh(g, ym); m.name = 'wool-ball'; add(m, 0.62, 0.005, 0.09); }
  const red = add(new THREE.Mesh(P.yarnGeo([[1, 0, 0, 0, 0xc4141e]])[0], ym)); red.name = 'red-ball';
  const U = { uCut: { value: 0 }, uArm: { value: DOWN } };
  const sweater = new THREE.Group(); sweater.name = 'sweater'; add(sweater, CX, 0, 0);
  const cloth = new THREE.Mesh(P.sweaterGeo(), P.wool(U)); cloth.name = 'cloth'; cloth.frustumCulled = false; sweater.add(cloth);
  const loops = many([[G.torus(0.014, 0.0055, TAU, 0, 0, 0, 0), 0xe0262e]], NB, 0.45); sweater.add(loops);
  const nA = add(P.needle()), nB = add(P.needle()), fadeA = fader(nA), fadeB = fader(nB);
  const yarn = add(P.thread());
  const s1 = add(P.blade()), s2 = add(P.blade()), fade1 = fader(s1), fade2 = fader(s2);

  // the end of a sleeve, in the sweater's own place, t along it and `across` in -1..1
  const sleeveAt = (side, t, across, arm) => {
    const a = arm * Math.min(1, t / 0.3) * side, x = side * t * P.LEN, y = across * P.sleeveR(t);
    return [side * P.SH[0] + x * Math.cos(a) - y * Math.sin(a), P.SH[1] + x * Math.sin(a) + y * Math.cos(a), Math.sqrt(Math.max(0, 1 - across * across)) * P.sleeveR(t) * 0.66];
  };

  // needle tips, thread end and needle angles while knitting at `cut`
  const atWork = (cut, p, arm) => {
    const click = Math.sin(p * TAU * 34), click2 = Math.sin(p * TAU * 34 + 1.3);
    if (cut <= 0.6) {
      const y = lerp(P.HEM, P.TOPY, cut / 0.6), px = CX + 0.12 * Math.sin(p * TAU * 7);
      return [[px + 0.035, y + 0.022, 0.1], [px - 0.035, y + 0.022, 0.11], [px, y + 0.02, 0.09], -0.42 + 0.13 * click, Math.PI + 0.42 - 0.13 * click2];
    }
    if (cut <= 0.86) {
      const s = (cut - 0.6) / 0.26, l = sleeveAt(-1, s, 0, arm), r = sleeveAt(1, s, 0, arm), a = [CX + l[0] - 0.012, l[1] - 0.04, 0.085];
      return [a, [CX + r[0] + 0.012, r[1] - 0.04, 0.085], [a[0], a[1] + 0.05, 0.07], -1.3 + 0.2 * click, Math.PI + 1.3 - 0.2 * click];
    }
    const an = ((cut - 0.86) / 0.14) * TAU + Math.PI / 2, px = CX + 0.095 * Math.cos(an);
    return [[px + 0.03, P.NECK + 0.04, 0.09], [px - 0.03, P.NECK + 0.04, 0.095], [px, P.NECK + 0.03, 0.05 * Math.sin(an)], -0.55 + 0.13 * click, Math.PI + 0.55 - 0.13 * click];
  };

  // where loop i sits on the growing edge at `cut`: [x, y, z, size]
  const loopAt = (i, cut, p, arm) => {
    if (cut <= 0.6) {
      const y = lerp(P.HEM, P.TOPY, cut / 0.6), s = (i / (NB - 1)) * 2 - 1;
      return [s * P.bodyHalf(y) * 0.95, y + 0.005, 0.068 * (1 - 0.4 * Math.abs(s) ** 3) + 0.012, 1];
    }
    if (cut <= 0.86) {
      const side = i < NB / 2 ? -1 : 1, j = i % (NB / 2);
      return j >= NS ? [0, 0.8, 0, 0] : [...sleeveAt(side, (cut - 0.6) / 0.26, (j / (NS - 1)) * 1.8 - 0.9, arm), 1];
    }
    const an = (i / NB) * ((cut - 0.86) / 0.14) * TAU + Math.PI / 2;
    return [0.095 * Math.cos(an), P.NECK + 0.02, 0.055 * Math.sin(an), 1];
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP;
    const body = between(v, 0, 3.2), arms = EASE.smooth(between(v, 3.2, 4.5)), neck = between(v, 4.5, 5.2), un = EASE.smooth(between(v, 8.7, 9.85));
    let cut = v < 3.2 ? lerp(0.05, 0.6, body) : v < 4.5 ? 0.6 + 0.26 * arms : 0.86 + 0.141 * neck;
    cut = lerp(cut, 0.05, un); U.uCut.value = cut;
    const spread = between(v, 6.25, 6.8), arm = lerp(DOWN, WIDE, EASE.back(spread) * (1 - between(v, 8.6, 9.0)));
    U.uArm.value = arm;
    // it shakes itself once, then breathes
    const shake = wobble(v, 5.8, 0.8, 4);
    sweater.rotation.z = 0.085 * shake; sweater.position.set(CX + 0.012 * shake, 0.012 * bump(v, 6.3, 0.6) + 0.004 * Math.sin(p * TAU * 3), 0);
    const plump = 1 + 0.05 * bump(v, 6.35, 0.5); sweater.scale.set(plump, 1, plump);
    // the row of loops on the growing edge, and where the needles work
    const knitting = (cut < 0.999 ? 1 : 0) * (v < 5.25 || un > 0 ? 1 : 0);
    for (let i = 0; i < NB; i++) {
      // over a change of part each loop travels to its new place
      let q = loopAt(i, cut, p, arm);
      for (const [c0, w] of [[0.6, 0.075], [0.86, 0.045]]) if (cut > c0 && cut < c0 + w) {
        const from = loopAt(i, c0, p, arm), to = loopAt(i, c0 + w, p, arm), k = EASE.smooth((cut - c0) / w);
        q = from.map((x, j) => lerp(x, to[j], k));
      }
      // unravelling is quick: the unseen loops ride down with it and show again for the new start
      if (un > 0) q = loopAt(i, 1, p, arm).map((x, j) => lerp(x, loopAt(i, 0.05, p, arm)[j], un)).map((x, j) => (j === 3 ? between(un, 0.85, 1) : x));
      else if (!knitting) q = loopAt(i, 1, p, arm);
      loops.set(i, q[0], q[1], q[2] + 0.004, (knitting || un > 0) && q[3] > 0.05 ? q[3] * (1 + 0.12 * Math.sin(i * 2 + p * TAU * 34)) : 0.001, 0);
    }
    loops.commit();
    // over each change of part the needles glide from the one place to the next
    let N = atWork(cut, p, arm);
    for (const [c0, w] of [[0.6, 0.075], [0.86, 0.045]]) if (cut > c0 && cut < c0 + w) {
      const from = atWork(c0, p, arm), to = atWork(c0 + w, p, arm), k = EASE.smooth((cut - c0) / w);
      N = from.map((x, i) => (Array.isArray(x) ? x.map((y, j) => lerp(y, to[i][j], k)) : lerp(x, to[i], k)));
    }
    const [a, b, tip, ra, rb] = N;
    // needles slide out and away, later come back
    const out = EASE.in(between(v, 5.25, 5.85)) * (1 - between(v, 9.35, 9.9)), show = 1 - inOut(v, 5.45, 0.4, 9.35, 0.45);
    nA.position.set(a[0] - 0.14 * out, a[1] + 0.09 * out, a[2]); nA.rotation.z = ra;
    nB.position.set(b[0] + 0.14 * out, b[1] + 0.09 * out, b[2]); nB.rotation.z = rb;
    fadeA(show); fadeB(show);
    // the ball: smaller as the sweater grows, hopping and turning while it feeds
    const used = (cut - 0.05) / 0.95, r = lerp(0.092, 0.05, used), feeding = inOut(v, 0, 0.2, 5.3, 0.3) + inOut(v, 8.7, 0.2, 9.7, 0.3);
    const hop = Math.abs(Math.sin(p * TAU * 9)) * 0.045 * feeding;
    red.position.set(0.55 + 0.022 * Math.sin(p * TAU * 7) * feeding, 0.12 + r * 0.8 + hop, 0.15); red.scale.setScalar(r);
    red.rotation.set(used * 9, 0, -used * 14 + 0.25 * Math.sin(p * TAU * 9) * feeding);
    // the thread: from the ball to the work; cut at 5.65, then it drops back to the ball
    const Y = yarn.U, fall = EASE.in(between(v, 5.65, 6.3)) * (1 - between(v, 8.45, 8.75));
    Y.uA.value.set(red.position.x, red.position.y + r * 0.9, 0.15);
    const hem = [CX - 0.17, P.HEM + 0.02, 0.07], join = v > 5.25 && v < 8.75 ? hem : tip;
    Y.uC.value.set(lerp(join[0], red.position.x - 0.13, fall), lerp(join[1], 0.15, fall), lerp(join[2], 0.2, fall));
    Y.uB.value.set((Y.uA.value.x + Y.uC.value.x) / 2 - 0.11 * (1 - fall), (Y.uA.value.y + Y.uC.value.y) / 2 - 0.05, 0.19);
    Y.uW.value = 0.012 * feeding + 0.02 * un * (1 - un); Y.uP.value = p;
    // little scissors come, snip, leave
    const come = inOut(v, 5.2, 0.35, 5.8, 0.35), open = 0.42 * (1 - bump(v, 5.45, 0.35));
    const sx = lerp(red.position.x, hem[0], 0.6) - 0.1, sy = lerp(red.position.y, hem[1], 0.55) - 0.02;
    for (const [s, f, sign] of [[s1, fade1, 1], [s2, fade2, -1]]) { s.position.set(sx - 0.06 * (1 - come), sy, 0.2 + 0.002 * sign); s.rotation.z = sign * open; s.scale.set(1.3, 1.3 * sign, 1.3); f(come); }
    // the cat's tail sways; the fire lives
    tail.rotation.z = 0.12 * Math.sin(p * TAU * 2) + 0.1 * bump(v, 6.2, 0.9); tail.position.set(...TAIL);
    const flick = 0.5 + 0.3 * Math.sin(p * TAU * 13) + 0.2 * Math.sin(p * TAU * 29);
    fire.U.uP.value = p; fireGlow.set(0.4 + 0.08 * flick, p); back.U.uK.value = 0.9 + 0.15 * flick;
  } };
}
export const SCENES = { 'q-red-knitting': make };
