// サンドイッチ sandwich (w1058580), "The sandwich got too tall.": on a wooden board a slice of bread. Loop 10 s: 0.3-2.9 in
// even beats lettuce, tomato, cheese, ham, cucumber, egg, onion and a second slice land: a sandwich. A pause (to 3.7). Then
// more, quicker and quicker (3.7-5.4), the tower passes the top of the word and leans. 5.4-6.6 a hand sets an olive on a
// stick on the very top. 6.6-9.1 held: the tall sandwich. 9.1-9.9 the layers lift off again.
import * as THREE from 'three';
import { acts, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader, shadow, glow } from './scene-kit.js';
import { KINDS, layer, olive, board, tableTop, wall, crumbs } from './q-tall-sandwich-parts.js';

const LOOP = 10, ORDER = 'BLTCHUEOBLCHTPBLTB';
const LAND = [0, 0.55, 0.9, 1.25, 1.6, 1.95, 2.3, 2.65, 3.0, 3.85, 4.15, 4.42, 4.66, 4.87, 5.05, 5.2, 5.33, 5.45];
const X = 0.68, BASE = 0.062, TIP = 0.17;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const w = wall(u); w.position.copy(L(0.95, -0.02, -0.4)); group.add(w);
  const lamp = glow(u, { color: 0xffe2a8, w: 1.3, h: 1.5 }); lamp.position.copy(L(1.02, 0.66, -0.37)); lamp.set(0.22, 0); group.add(lamp);
  const deck = new THREE.Group(); deck.position.copy(L(0.82, 0.0, -0.02)); deck.rotation.x = 0.17; group.add(deck);
  const top = tableTop(u); top.position.set(0.02 * u, -0.012 * u, 0); deck.add(top);
  const bd = board(u); bd.position.set((X - 0.82) * u, 0.04 * u, 0.02 * u); deck.add(bd);
  const cr = crumbs(u); cr.position.set((X - 0.82) * u, 0.04 * u, 0); deck.add(cr);
  const sh = shadow(u, { w: 0.66, d: 0.34 }); sh.position.set((X - 0.82) * u, 0.066 * u, 0.02 * u); sh.set(0.7, 0); deck.add(sh);

  let h = 0;
  const layers = [...ORDER].map((k, i) => {
    const m = layer(u, k, i), th = KINDS[k][1] * 0.97, y = h + th / 2; h += th; group.add(m);
    return { m, y, dx: i ? (rand(i, 8) - 0.5) * 0.028 : 0, turn: i ? (rand(i, 9) - 0.5) * 0.12 : 0 };
  });
  const H = h, ol = olive(u); group.add(ol);
  const hand = realHand(u, { side: 'R', size: 0.29, skin: 'light', sleeve: 0x2e4a78, cuff: 0xf2ead8, arm: 0.55 }); group.add(hand.group);
  const stripes = fader(hand.group);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // how far the tower leans: grows as it gets tall, sways a little, and is taken back with the reset
    let tall = 0; for (let i = 0; i < layers.length; i++) tall = Math.max(tall, (layers[i].y / H) * between(v, LAND[i] - 0.1, LAND[i] + 0.15));
    const back = between(v, 9.1, 9.9), lean = TIP * Math.max(0, tall - 0.35) / 0.65 * (1 - back);
    const sway = (wobble(v, 5.45, 1.5, 1.4) * 0.022 + wobble(v, 6.55, 1.2, 1.6) * 0.012 + 0.005 * Math.sin((Math.PI * 4 * v) / LOOP) * between(v, 5.5, 7)) * (1 - back);
    const atX = (y) => X + (lean + sway) * (y / H) ** 2, rot = (y) => -Math.atan((2 * (lean + sway) * y) / (H * H)) * 0.8;
    layers.forEach((p, i) => {
      const land = LAND[i], fall = i ? between(v, land - 0.3, land) : 1;
      const off = i ? between(v, 9.1 + (layers.length - 1 - i) * 0.033, 9.4 + (layers.length - 1 - i) * 0.033) : 0;
      const k = EASE.smooth(Math.min(1, fall * 1.15)) * (1 - off), hop = i ? bump(v, land, 0.22) * 0.014 : 0;
      let squash = 0; for (let j = i + 1; j < layers.length; j++) squash += bump(v, LAND[j], 0.16) * 0.0022 * (i / layers.length);
      p.m.visible = k > 0.01;
      p.m.position.copy(L(atX(p.y) + p.dx, BASE + p.y + (1 - fall * fall) * 0.24 + hop + off * 0.2 - squash, 0.0));
      p.m.scale.set(k, k * (1 - 0.18 * bump(v, land - 0.02, 0.14)), k);
      p.m.rotation.set(0.1, p.turn, rot(p.y) + (1 - fall) * (i % 2 ? 0.16 : -0.16));
    });
    // the olive comes from the right in the hand, is set down and left
    const oy = BASE + H + 0.05, tx = atX(H) + layers.at(-1).dx;
    const come = EASE.smooth(between(v, 5.55, 6.35)), down = EASE.smooth(between(v, 6.3, 6.6)), go = EASE.smooth(between(v, 6.8, 7.5));
    const hx = lerp(tx + 0.5, tx, come), hy = lerp(oy + 0.05, oy + 0.07, come) - down * 0.07;
    const off = between(v, 9.1, 9.35);
    ol.visible = v > 5.55 && off < 0.99;
    ol.position.copy(L(hx, hy + off * 0.15, 0.05)); ol.scale.setScalar(1.2 * Math.max(0.01, between(v, 5.55, 5.85) * (1 - off)));
    ol.rotation.z = rot(H) * down;
    const ax = hx + go * 0.4, ay = (v < 6.75 ? hy : oy) + go * 0.06;
    hand.pose(hand.pinch((0.012 + 0.04 * between(v, 6.65, 6.85)) * u));
    const at = L(ax, ay + 0.074, 0.05);
    hand.place({ at, by: 'pinch', fingers: [-0.9, -0.42, -0.08], palm: [-0.45, 0.4, -0.8], elbow: at.clone().add(new THREE.Vector3(0.6 * u, 0.27 * u, 0.03 * u)) });
    stripes(between(v, 5.55, 5.9) * (1 - between(v, 6.95, 7.45)));
  } };
}
export const SCENES = { 'q-tall-sandwich': make };
