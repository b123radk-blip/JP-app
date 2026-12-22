// 財布 wallet; purse (w1296970): a worn brown bifold on a dark wooden table under one warm lamp, filmed like a product.
// Loop 9 s. 0-0.7 closed; 0.8-2.0 it opens like a book; 2.0-3.1 three notes slide up in a fan; 2.7-3.5 a card slides half
// out (back 4.9-5.6); 3.1 the coin pocket unsnaps, 3.6-4.4 three coins hop out onto the leather and table, 5.2-6.1 they hop
// back; 6.3 the pocket snaps shut; 6.2-6.9 the notes slide in; 7.0-7.9 the wallet folds and falls shut with a small
// bounce; held closed to the end.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { wallet, note, coin, table, W, H, T } from './q-wallet-parts.js';
const LOOP = 9;
const SCALE = 1.32, TILT = -0.6;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const desk = new THREE.Group(); desk.name = 'desk'; desk.position.copy(L(0.8, 0.5, -0.1)); desk.rotation.x = TILT; group.add(desk);
  const top = table(u); desk.add(top.group);
  const w = wallet(u), rig = new THREE.Group(); rig.name = 'rig'; rig.scale.setScalar(SCALE); rig.add(w.root); desk.add(rig);
  const notes = [['#a9c39a', '#2f5a3a'], ['#bbaecb', '#4d3a70'], ['#d0b394', '#6e4524']].map(([p, i], k) => { const n = note(u, p, i, `note${k}`); w.root.add(n); return n; });
  // from the pocket to where each one rests: [x, y, z] in the wallet (u)
  const HOME = [W / 2, -0.09, T + 0.014];
  const coins = [[0xe2b649, 0.054, 0.014, [0.12, -0.31, 0.014]], [0xd9dee4, 0.059, 0, [0.29, -0.3, 0.02]], [0xc9783f, 0.049, 0, [0.42, -0.2, T + 0.035]]]
    .map(([c, r, h, to], i) => { const m = coin(u, c, r, h, `coin${i}`); m.userData.flies = true; w.root.add(m); return { m, to }; });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T1 = timeline(v, { open: [0.8, 1.2], shut: [7.0, 0.9, 'in'], card: [2.7, 0.8, 'out'], cardBack: [4.9, 0.7] });
    const open = T1.open - T1.shut;                                          // 0 closed, 1 flat
    const hop = 0.13 * bump(v, 7.9, 0.34) + 0.035 * bump(v, 8.24, 0.2);      // the flap's small bounces as it lands
    const fold = (1 - open) * Math.PI - hop;
    w.flap.rotation.y = fold;
    w.flap.position.z = (T + 0.036 * (1 - open)) * u;                        // the coins and cards give it body
    w.root.position.set(-W / 2 * u * (1 - open), -0.065 * u, (0.004 + 0.012 * wobble(v, 7.9, 0.4, 5)) * u);
    const thud = bump(v, 7.86, 0.22);
    rig.scale.set(SCALE * (1 + 0.012 * thud), SCALE * (1 + 0.012 * thud), SCALE * (1 - 0.08 * thud));
    const shut = 1 - open;
    w.spine.position.z = lerp(T * 0.3, T + 0.018, shut) * u; w.spine.scale.set(lerp(0.55, 1, shut), 1, lerp(0.35, 1.45, shut));

    const x0 = -W * open, x1 = W;                                             // the footprint on the table
    top.shadow.position.set(((x0 + x1) / 2 - W / 2 * shut + 0.012) * SCALE * u, -0.09 * u, 0.002 * u);
    top.shadow.scale.set((x1 - x0) * SCALE * 1.4, H * SCALE * 1.4, 1);

    w.edges.visible = open < 0.5;
    notes.forEach((n, i) => {
      const up = inOut(v, 2.0 + i * 0.16, 0.8, 6.2 + (2 - i) * 0.08, 0.6), k = up * (1 + 0.1 * bump(v, 2.6 + i * 0.16, 0.5));
      n.visible = open > 0.995;
      n.position.set((i - 1) * 0.05 * k * u, (H / 2 - 0.138 + k * (0.2 - i * 0.032)) * u, (T * 0.57 + i * 0.0016) * u);
      n.rotation.z = (1 - i) * 0.11 * k;
    });

    const c = T1.card - T1.cardBack, card = w.cards[1];
    card.group.position.y = card.y + 0.14 * c * u; card.group.rotation.z = -0.05 * c;

    const lidOpen = inOut(v, 3.1, 0.45, 6.15, 0.25);
    w.lid.rotation.x = -2.55 * lidOpen + 0.22 * wobble(v, 3.55, 0.45, 3);
    w.lid.scale.setScalar(1 + 0.07 * bump(v, 6.38, 0.18));                   // the click of the snap

    coins.forEach(({ m, to }, i) => {
      const go = between(v, 3.55 + i * 0.22, 4.1 + i * 0.22), back = between(v, 5.15 + i * 0.2, 5.7 + i * 0.2), f = EASE.smooth(go) - EASE.smooth(back);
      const arc = Math.sin(Math.PI * go) + Math.sin(Math.PI * back), settle = bump(v, 4.1 + i * 0.22, 0.22);
      m.visible = go > 0 && back < 1;
      m.position.set(lerp(HOME[0], to[0], f) * u, (lerp(HOME[1], to[1], f) + 0.1 * arc) * u, (lerp(HOME[2], to[2], f) + 0.13 * arc + 0.02 * settle) * u);
      m.rotation.set((go < 1 ? go : back) * Math.PI * 2, 0, i * 1.3 + f * 2);
      m.scale.setScalar(Math.min(1, 0.4 + go * 2.5, 0.4 + (1 - back) * 2.5));
    });
  } };
}
export const SCENES = { 'q-wallet': make };
