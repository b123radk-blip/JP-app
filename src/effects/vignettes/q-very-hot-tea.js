// とても very (w1008630): three identical cups of green tea in a row on a long table, in the dark. The first is lukewarm (one thin
// wisp), the second hot (steam curling well), the third VERY hot: 0.8 s it trembles, 1.4 it glows from below and bubbles, 1.9 a
// white column roars up, the table round it scorches, sags and drips, the saucer rattles and the neighbour cup shuffles away.
// 2.6..7.4 s held. 7.4..8.8 the glow sinks, the wood firms up and the cup shuffles back. Loop 9 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { cupGeo, bandGeo, saucerGeo, china, blue, hotChina, tableTop, dripGeo, plume } from './q-very-hot-tea-parts.js';

const LOOP = 9, TOP = 0.3, TILT = 0.3, X = [0.33, 0.73, 1.18], K = 1.2, TAU = Math.PI * 2;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'root'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const top = new THREE.Group(); top.name = 'top'; top.position.y = TOP; top.rotation.x = TILT; root.add(top);
  const U = { uHeat: { value: 0 }, uSag: { value: 0 }, uX: { value: X[2] } };
  top.add(tableTop(U, 0.14, 1.5));
  const legMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.6 });
  for (const x of [0.21, 1.43]) for (const z of [-0.13, 0.11]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, TOP - 0.06, 16), legMat); leg.name = 'leg'; leg.position.set(x, (TOP - 0.06) / 2 - 0.02, z); root.add(leg);
  }
  const heat = { value: 0 }, white = china(), line = blue();
  const teaMat = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ color: 0x8fa81f, roughness: 0.15, emissive: 0x25300a }));
  const sg = saucerGeo(), cg = cupGeo(), bg = bandGeo(), tg = new THREE.CircleGeometry(0.0885, 40);
  const cups = X.map((x, i) => {
    const set = new THREE.Group(); set.name = 'set' + i; set.scale.setScalar(K); top.add(set);
    const saucer = new THREE.Mesh(sg, i === 2 ? hotChina(heat) : white); saucer.name = 'saucer'; set.add(saucer);
    const cup = new THREE.Group(); cup.name = 'cup'; cup.position.y = 0.016; set.add(cup);
    const body = new THREE.Mesh(cg, i === 2 ? hotChina(heat) : white); body.name = 'body'; cup.add(body);
    cup.add(new THREE.Mesh(bg, line));
    const tea = new THREE.Mesh(tg, teaMat[i]); tea.name = 'tea'; tea.rotation.x = -Math.PI / 2; tea.position.y = 0.156; cup.add(tea);
    const sh = shadow(1, { w: 0.34, d: 0.26 }); sh.position.y = 0.003; set.add(sh); sh.set(0.7, 0);
    return { set, cup, saucer, tea, x };
  });
  // steam, upright in the world above each rim
  const rimY = TOP + 0.175 * K * Math.cos(TILT), rimZ = 0.175 * K * Math.sin(TILT);
  const wisp = plume(0.16, 0.3, { n: 1, width: 0.03, amp: 0.16, alpha: 0.6 });
  const curls = plume(0.3, 0.46, { n: 3, width: 0.043, amp: 0.13, alpha: 0.75 });
  const third = plume(0.3, 0.46, { n: 3, width: 0.043, amp: 0.13, alpha: 0.75 });
  const column = plume(0.6, 0.82, { mode: 1, alpha: 0.95, cyc: 9, color: 0xf4f0ea, warm: 0xffc28a });
  const side = plume(0.5, 0.62, { n: 4, width: 0.04, amp: 0.2, alpha: 0.4, cyc: 11 });
  root.add(wisp, curls, third, column, side);
  const halo = glow(1, { color: 0xff6a10, w: 0.78, h: 0.68 }); halo.position.set(X[2], TOP + 0.09, -0.16); root.add(halo);
  const bubbles = many([[G.sphere(0.027), 0xd4e06a]], 22, 0.5); top.add(bubbles);
  const drops = many([[G.sphere(0.011), 0xcfe060]], 12, 0.8); drops.userData.flies = true; top.add(drops);
  const dripMat = new THREE.MeshStandardMaterial({ color: 0x5a2408, roughness: 0.25, emissive: 0xa83800 });
  const DX = [-0.17, -0.09, -0.015, 0.06, 0.14], DL = [0.07, 0.15, 0.11, 0.19, 0.08], dg = dripGeo();
  const drips = DX.map((dx) => { const d = new THREE.Mesh(dg, dripMat); d.name = 'drip'; top.add(d); return d; });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP;
    const shake = inOut(v, 0.7, 0.7, 7.3, 1.2), hot = inOut(v, 1.3, 1.3, 7.4, 1.4), roar = inOut(v, 1.9, 0.6, 7.3, 0.9);
    const melt = inOut(v, 2.0, 2.0, 7.4, 1.4), rise = between(v, 1.9, 2.7);
    heat.value = hot * (0.93 + 0.07 * Math.sin(v * TAU * 14 / LOOP)); U.uHeat.value = melt; U.uSag.value = 0.07 * melt;
    teaMat[2].emissive.setRGB(0.02 + 0.3 * hot, 0.03 + 0.2 * hot, 0.003);
    // third cup: trembles, hops, rides the sag; its saucer rattles
    const c = cups[2], s = Math.sin(v * TAU * 99 / LOOP), s2 = Math.sin(v * TAU * 77 / LOOP);
    c.set.position.set(X[2] + 0.004 * s2 * shake, -U.uSag.value, 0);
    c.saucer.rotation.z = 0.035 * s2 * shake; c.saucer.position.y = 0.003 * Math.abs(s) * shake;
    c.cup.position.set(0.006 * s * shake, 0.016 + 0.01 * Math.abs(s2) * shake, 0); c.cup.rotation.z = 0.05 * s * shake;
    c.tea.position.y = 0.156 + 0.006 * hot;
    // the neighbour shuffles off in little hops and later comes back
    const away = inOut(v, 2.3, 1.0, 7.7, 1.0), moving = bump(v, 2.3, 1.0) + bump(v, 7.7, 1.0), hop = Math.abs(Math.sin(away * Math.PI * 4));
    cups[1].set.position.set(X[1] - 0.06 * away, 0.014 * hop * Math.min(1, moving * 2), 0); cups[1].cup.rotation.z = 0.09 * moving * Math.sin(away * TAU * 3);
    cups[0].set.position.set(X[0], 0, 0);
    wisp.position.set(X[0], rimY, rimZ); wisp.set(1, p);
    curls.position.set(cups[1].set.position.x, rimY, rimZ); curls.set(1, (p + 0.31) % 1);
    third.position.set(X[2], rimY - 0.05 * melt, rimZ); third.set(1 - roar, (p + 0.67) % 1);
    column.position.set(c.set.position.x, rimY - 0.03 - 0.05 * melt, rimZ - 0.01); column.set(roar, p, rise);
    side.position.set(X[2], rimY - 0.06, rimZ + 0.01); side.set(roar, (p + 0.4) % 1, rise);
    halo.set(0.55 * hot, p);
    for (let i = 0; i < 22; i++) {
      const f = (p * (14 + (i % 5) * 3) + rand(i, 1)) % 1, a = rand(i, 2) * TAU, r = Math.sqrt(rand(i, 3)) * 0.075;
      const size = Math.sin(f * Math.PI) * hot * (0.45 + rand(i, 4) * 0.75);
      bubbles.set(i, c.set.position.x + Math.cos(a) * r * K, c.set.position.y + K * (c.cup.position.y + 0.155 + 0.03 * f * hot), Math.sin(a) * r * K, Math.max(0.001, size * K), 0);
    }
    bubbles.commit();
    for (let i = 0; i < 12; i++) {
      const f = (p * (9 + (i % 3) * 2) + rand(i, 5)) % 1, dir = i % 2 ? 1 : -1, reach = 0.09 + 0.1 * rand(i, 6);
      drops.set(i, X[2] + dir * (0.09 + reach * f), 0.21 + 0.75 * f * (1 - f) * (0.3 + rand(i, 7) * 0.4) - 0.17 * f * f, 0.04 + 0.05 * rand(i, 8), Math.max(0.001, roar * (1 - f * f)), 0);
    }
    drops.commit();
    drips.forEach((d, i) => {
      const k = inOut(v, 2.6 + i * 0.22, 2.2, 7.4, 1.2), x = X[2] + DX[i];
      d.position.set(x, -0.056 - U.uSag.value * Math.exp(-(((x - X[2]) / 0.12) ** 2)), 0.214); d.rotation.x = -TILT;
      d.scale.set(1.15, Math.max(0.001, DL[i] * k), 1.15); d.visible = k > 0.01;
    });
  } };
}
export const SCENES = { 'q-very-hot-tea': make };
