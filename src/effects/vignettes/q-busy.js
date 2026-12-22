// Busy (plan 194, card w1519290): gal2 talks on a phone at her ear with a bag in her other hand, both hands full.
// 0-2.2 guy2 holds a parcel at his left side. 2.2-3.4 he shifts it to his right hand, dips it and slides it out
// toward her. 3.4-4.6 she shakes her head: she cannot take it. 4.6-5.6 he takes it back, bows and sets it on the
// ground; she looks down and nods. 5.6-6.9 it rests. 6.5-7.8 he bows and lifts it back to his side. Loop 8 s.
import * as THREE from 'three';
import { acts, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { between as betweenH, places } from './helpers.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';

const KEYS = [[0, 1.38, 0.40, 0.15], [2.2, 1.38, 0.40, 0.15], [2.7, 1.38, 0.25, 0.15], [3.1, 1.15, 0.25, 0.22], [3.4, 0.86, 0.44, 0.22], [4.6, 0.86, 0.44, 0.22], [5.1, 0.88, 0.25, 0.22], [5.35, 1.24, 0.25, 0.30], [5.6, 1.44, 0, 0.22], [6.9, 1.44, 0, 0.22], [7.3, 1.36, 0.40, 0.22], [7.8, 1.38, 0.40, 0.15], [8, 1.38, 0.40, 0.15]];
function keyAt(v) {
  for (let i = 0; i < KEYS.length - 1; i++) if (v <= KEYS[i + 1][0]) {
    const f = (v - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0]);
    return [KEYS[i][1] + (KEYS[i + 1][1] - KEYS[i][1]) * f, KEYS[i][2] + (KEYS[i + 1][2] - KEYS[i][2]) * f, KEYS[i][3] + (KEYS[i + 1][3] - KEYS[i][3]) * f];
  }
  return [KEYS.at(-1)[1], KEYS.at(-1)[2], KEYS.at(-1)[3]];
}

function busyScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const gal = actor('gal2', ADULT * u), guy = actor('guy2', ADULT * u);
  const phone = OBJECTS['phone'](u * 3, { on: 1 }); phone.name = 'phone';
  const bag = OBJECTS['bag3'](u * 1, {}); bag.name = 'bag';
  const parcel = OBJECTS['parcel'](u * 1, {}); parcel.name = 'parcel';
  group.add(gal.group, guy.group, phone, bag, parcel);
  const loop = 8;
  const gripTo = (a, side, centre, from, r, k) => a.grip(side, centre, centre.clone().sub(from).normalize(), r, k);
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
    const [px, py, pz] = keyAt(v);
    gal.pose('Idle', t); gal.group.position.copy(L(0.47, 0, 0.05)); gal.group.rotation.y = 0;
    guy.pose('Idle', t); guy.group.position.copy(L(1.06, 0, 0.05)); guy.group.rotation.y = 0;
    phone.position.copy(L(0.37, 0.67, 0.18));
    bag.position.copy(L(0.60, 0.32, 0.20));
    parcel.position.copy(L(px, py, pz));
    const pMid = toWorld(parcel.position.clone().add(new THREE.Vector3(0, 0.10 * u, 0)));
    const galLookK = betweenH(v, 3.0, 3.4) * (1 - betweenH(v, 5.2, 5.6));
    gal.alive(v, { loop, look: galLookK > 0 ? pMid : null, lookK: galLookK, seed: 1 });
    const guyLookK = betweenH(v, 5.6, 6.0) * (1 - betweenH(v, 6.5, 6.9));
    guy.alive(v, { loop, look: guyLookK > 0 ? pMid : null, lookK: guyLookK, seed: 2 });
    // gal2: phone at her ear (right), bag by its strap (left), whole loop
    gripTo(gal, 'R', W(0.37, 0.79, 0.18), W(0.47, 0.75, 0.05), 0.015 * u, 1);
    gripTo(gal, 'L', W(0.60, 0.50, 0.20), W(0.47, 0.45, 0.05), 0.015 * u, 1);
    // gal2 head: three gentle shakes 3.4-4.6, one nod 4.8-5.4
    const sh = bump(v, 3.55, 0.35) - bump(v, 4.0, 0.35) + bump(v, 4.45, 0.35);
    gal.turn('Head', 0, 0.21 * sh, 0);
    gal.turn('Head', 0.25 * bump(v, 4.8, 0.6), 0, 0);
    // guy2 bows: 4.6-5.6 (0.9) and 6.3-7.9 (1.0)
    const bowK = 0.9 * betweenH(v, 4.6, 5.0) * (1 - betweenH(v, 5.2, 5.6)) + betweenH(v, 6.3, 6.7) * (1 - betweenH(v, 7.5, 7.9));
    if (bowK > 0) guy.bow(bowK);
    // guy2 grips the parcel, each grip easing in/out over 0.4 s: left 0-2.6, right 2.2-5.3, left 4.9-5.6 and 6.6-8
    const from = W(1.06, 0.45, 0.05);
    const kR = betweenH(v, 2.2, 2.6) * (1 - betweenH(v, 4.9, 5.3)),
      kL2 = betweenH(v, 4.9, 5.3) * (1 - betweenH(v, 5.3, 5.6)), kL3 = betweenH(v, 6.6, 7.0);
    const pHand = pMid.clone().sub(pMid.clone().sub(from).normalize().multiplyScalar(0.23 * u));
    if (v < 3.0) guy.handTo('L', pHand.clone().lerp(W(1.20, 0.30, -0.12), betweenH(v, 2.2, 2.6)).lerp(W(1.22, 0.27, -0.03), betweenH(v, 2.6, 3.0)), 1);
    if (kR > 0.01) guy.handTo('R', pHand, kR);
    if (kL2 > 0.01) guy.handTo('L', pHand, kL2);
    if (kL3 > 0.01) guy.handTo('L', pHand, kL3);
  } };
}
export const SCENES = { 'q-busy': busyScene };
