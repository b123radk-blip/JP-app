// いくら "how much" (w1219980): a pastry shop. A customer points at the cake and holds up a coin; the baker slides a
// brass tray out; coin by coin a little tower grows, and every time she looks up asking and he waves "a bit more".
// Loop 10 s: point 0.3-1.5, tray 1.4-2.1, coins 2.1-4.5, the long asking hold with a coin over the tower 4.8-7.0,
// she shakes the purse out, the last coin rolls and hops on top 7.4-8.4, he nods and pushes the cake over 8.4-9.1,
// everything goes back 9.3-10.
import * as THREE from 'three';
import { acts, bump, inOut } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { keys, ease, reachTo, handAt, blinks, counter, cake, coinGeo, coinMat, COIN, tray, purse, apron, toque, shopWall, pendant } from './q-how-much-coins-parts.js';

const LOOP = 10, TOP = 0.36, N = 8;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(shopWall(u, 1.03, 1.1), 0.43, 0, -0.36);
  put(counter(u, 0.82, 0.23, TOP), 1.01, 0, 0.04);
  put(pendant(u, 0.1), 1.2, 1.04, -0.15);
  const light = put(glow(u, { color: 0xffc878, w: 0.7, h: 0.6 }), 1.16, 0.82, -0.3);
  const her = toy(u, { age: 'adult', hair: 'bob', hairColor: 'chestnut', outfit: 'dress', top: 0xe4a024, trim: 0x6a3a20, shoes: 0x6a3426 });
  put(her.group, 0.37, 0, 0.14); her.group.rotation.y = 0.66;
  const him = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0xf4efe6, bottom: 0x44403c, trim: 0xdfd6c6, mustache: true });
  put(him.group, 0.99, 0, -0.13); him.group.rotation.y = -0.3;
  him.group.getObjectByName('torso').add(apron(u)); toque(u, him);
  const sweet = put(cake(u), 1.19, TOP, 0.03);
  const dish = put(tray(u), 0.69, TOP, 0.1);
  const bag = put(purse(u), 0.5, 0.4, 0.2);
  const gold = coinMat(), geo = coinGeo().scale(u, u, u);
  const stack = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(geo, gold); m.name = `coin-${i}`; group.add(m); return m; });
  const held = new THREE.Mesh(geo, gold); held.name = 'coin-held'; group.add(held);

  const rest = [0.55, 0.42, 0.18], fetch = [0.53, 0.47, 0.2], over = [0.68, 0.55, 0.19];
  const low = (n) => [0.66, TOP + 0.045 + n * COIN.h, 0.13];
  const LAID = [2.75, 3.55, 4.25];   // two coins land at each of these, one more at 7.1, the last at 8.3

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const P = (p) => L(p[0], p[1], p[2]);
    const back = ease(between(v, 9.3, 9.95));
    her.reset(); her.idle(t, LOOP); him.reset(); him.idle(t + 1.3, LOOP);

    // her hands: the purse in the right, the pointing / paying left
    const purseP = keys(v, [[0, [0.49, 0.41, 0.24]], [7.05, [0.49, 0.41, 0.24]], [7.5, [0.55, 0.53, 0.22]], [8.1, [0.55, 0.53, 0.22]], [8.7, [0.49, 0.41, 0.24]]]);
    reachTo(her, 'R', P(purseP));
    const tip = inOut(v, 7.15, 0.35, 8.0, 0.5);
    const hand = keys(v, [[0, rest], [0.3, rest], [0.8, [0.78, 0.55, 0.14]], [1.5, [0.78, 0.55, 0.14]], [1.9, fetch],
      [2.2, fetch], [2.55, [0.68, 0.53, 0.12]], [2.75, low(2)], [3.05, fetch], [3.35, [0.68, 0.54, 0.12]], [3.55, low(4)], [3.8, fetch],
      [4.05, [0.68, 0.56, 0.12]], [4.25, low(6)], [4.45, fetch], [4.95, over], [6.8, over], [7.1, low(7)], [7.5, [0.6, 0.45, 0.18]], [8.6, [0.6, 0.45, 0.18]], [9.2, rest]]);
    reachTo(her, 'L', P(hand));

    // looks: the cake, the tray, up to the baker (asking)
    const ask = Math.max(inOut(v, 0.9, 0.35, 1.6, 0.3), inOut(v, 2.8, 0.2, 3.0, 0.2), inOut(v, 3.6, 0.15, 3.75, 0.15), inOut(v, 4.6, 0.45, 6.7, 0.3), inOut(v, 8.5, 0.3, 9.3, 0.4));
    const down = Math.max(inOut(v, 2.2, 0.3, 2.75, 0.15), inOut(v, 3.2, 0.2, 3.55, 0.12), inOut(v, 3.95, 0.2, 4.25, 0.15), inOut(v, 6.9, 0.3, 8.3, 0.3));
    her.look(0.12 + 0.02 * ask - 0.05 * down, -0.02 + 0.16 * ask - 0.3 * down, -0.16 * ask);
    her.lean(0.05 + 0.05 * down, 0.03 * ask);
    her.face('smile', v > 4.6 && v < 7 ? 0.15 : v > 8.4 ? 0.9 : 0.6);
    blinks(her, v, [0.6, 3.1, 5.6, 8.9]);

    // the baker: slides the tray out, waves "a bit more", nods, pushes the cake over
    const out = ease(between(v, 1.5, 2.05)) * (1 - back);
    const tx = 0.79 - 0.1 * out, tz = -0.02 + 0.12 * out;
    dish.position.copy(L(tx, TOP, tz));
    const sent = ease(between(v, 8.55, 9.1)) * (1 - back);
    sweet.position.copy(L(1.19 - 0.19 * sent, TOP, 0.03 + 0.06 * sent));
    const hold = inOut(v, 1.15, 0.35, 2.05, 0.4);
    const wave = Math.max(inOut(v, 2.8, 0.25, 3.1, 0.25), inOut(v, 3.55, 0.2, 3.85, 0.25), inOut(v, 4.85, 0.4, 6.8, 0.4));
    if (hold > 0) reachTo(him, 'R', P([tx + 0.09, TOP + 0.03, tz - 0.02]), hold);
    else if (wave > 0) reachTo(him, 'R', P([0.87, 0.53 + 0.04 * Math.sin((v - 4.85) * 8), 0.14]), wave);
    const push = inOut(v, 8.25, 0.35, 9.1, 0.35);
    if (push > 0) reachTo(him, 'L', sweet.position.clone().add({ x: 0.13 * u, y: 0.11 * u, z: 0 }), push);
    const no = inOut(v, 3.0, 0.15, 3.3, 0.15) + inOut(v, 5.3, 0.3, 6.3, 0.3);
    const nod = bump(v, 8.3, 0.3) + bump(v, 8.65, 0.3);
    him.look(-0.45 + 0.16 * Math.sin((v - 5.3) * 6.5) * no * 0.8, -0.1 - 0.2 * nod - 0.08 * hold, 0.1 * wave);
    him.face('smile', 0.85); blinks(him, v, [1.1, 4.4, 7.7]);

    // the purse, tipped upside down at the end
    const hr = handAt(her, 'R');
    bag.position.set(hr.x + 0.012 * u, hr.y + 0.02 * u, hr.z + 0.045 * u);
    bag.rotation.set(0, 0, -2.6 * tip + 0.12 * Math.sin(v * 26) * bump(v, 7.3, 0.6));

    // the tower
    let n = 0;
    LAID.forEach((at) => { if (v >= at) n += 2; });
    if (v >= 7.1) n = 7;
    if (v >= 8.3) n = 8;
    stack.forEach((m, i) => {
      const jitter = 0.005 * Math.sin(i * 2.7);
      m.visible = i < n && back < 0.98;
      m.position.copy(L(tx + jitter, TOP + 0.008 + COIN.h * (i + 0.5), tz + jitter * 0.6));
      m.scale.setScalar(1 - back);
    });

    // the coin in the air: in her fingers, or rolling out of the purse at the end
    const hl = handAt(her, 'L');
    const carried = (v > 1.0 && v < 2.75) || (v > 3.05 && v < 3.55) || (v > 3.8 && v < 4.25) || (v > 4.42 && v < 7.1);
    const roll = v > 7.4 && v < 8.3;
    held.visible = carried || roll;
    if (carried) {
      const flat = v > 4.9 && v < 7.1 ? ease(between(v, 6.85, 7.1)) : ease(between(Math.min(...[2.75, 3.55, 4.25, 7.1].map((a) => (a > v ? a - v : 9))), 0.25, 0));
      held.position.set(hl.x + 0.025 * u, hl.y + 0.035 * u, hl.z + 0.045 * u);
      held.rotation.set((Math.PI / 2) * (1 - flat), 0, 0); held.scale.setScalar(v < 1.2 ? ease(between(v, 1.0, 1.2)) : 1.08);
    } else if (roll) {
      const r = between(v, 7.4, 8.3), a = bag.position, spot = L(0.57, TOP + COIN.r, 0.17), top = L(tx, TOP + 0.008 + COIN.h * 7.5, tz);
      if (r < 0.25) { const k = r / 0.25; held.position.lerpVectors(a, spot, k); held.position.y = a.y + (spot.y - a.y) * k * k; }
      else if (r < 0.6) held.position.lerpVectors(spot, L(0.66, TOP + COIN.r, 0.2), (r - 0.25) / 0.35);
      else { const k = (r - 0.6) / 0.4; held.position.lerpVectors(L(0.66, TOP + COIN.r, 0.2), top, ease(k)); held.position.y += 0.12 * u * 4 * k * (1 - k); }
      const flat = ease(between(r, 0.6, 1));
      held.rotation.set((Math.PI / 2) * (1 - flat), 6 * Math.PI * between(r, 0.45, 0.9), -10 * r * (1 - flat)); held.scale.setScalar(1);
    }
    light.set(0.5, 0);
  } };
}

export const SCENES = { 'q-how-much-coins': make };
