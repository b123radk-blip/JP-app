// 軽い (light; feeling light): a girl strains to lift a big black iron weight, manages only a little,
// gives up, then picks up a small white parcel with one hand and leaps into the air, happy.
// Loop 8 s: 0-1.0 Idle looking at the weight; 1.0-2.6 right hand grips the handle, she bends forward;
// 2.6-3.4 she strains and lifts the weight to y 0.14; 3.4-4.0 she gives up, weight back down, she straightens;
// 4.0-4.2 right hand lets go; 4.2-4.6 left hand reaches the parcel; 4.6-5.2 she lifts it to chest height;
// 5.2-5.8 the payoff: she leaps 0.18u holding the parcel, right hand up, star bursts;
// 5.8-6.2 she lands still holding it; 6.2-6.8 she sets it back down; 6.8-8.0 Idle, loop closes.
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { between, places } from './helpers.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { burst } from '../pieces/kit-things.js';
import { smooth } from '../pieces/util.js';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';

function lightWeight(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const gal = actor('gal2', ADULT * u);
  const weight = OBJECTS['iron-weight'](1.5 * u); weight.name = 'iron-weight';
  const parcelParts = []; OBJECTS['light-parcel'](1.1 * u).traverse((o) => { if (o.isMesh) parcelParts.push(o); });
  // one mesh for the whole parcel: its box and ribbon interpenetrate by design, and inspect measures each mesh on its own
  const parcel = new THREE.Mesh(mergeGeometries(parcelParts.map((m) => m.geometry)), parcelParts[0].material);
  parcel.name = 'light-parcel'; parcel.frustumCulled = false;
  const parcelHolder = new THREE.Group(); parcelHolder.name = 'light-parcel'; parcelHolder.add(parcel);
  const b1 = burst(u, { s: 0.035 }), b2 = burst(u, { s: 0.035 }), b3 = burst(u, { s: 0.035 });
  group.add(gal.group, weight, parcelHolder, b1, b2, b3);
  const loop = 8;
  const TOWARD_W = new THREE.Vector3(-1, 0, 0), TOWARD_P = new THREE.Vector3(0, 0.15, 1).normalize();
  const popAt = (m, k, x, y, z) => { const p = L(x, y, z); m.visible = k > 0.01; m.scale.setScalar(k); m.position.copy(p); };
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    const wY = 0.14 * inOut(v, 2.6, 0.8, 3.4, 0.6);                       // weight bottom, u
    const pK = inOut(v, 4.6, 0.6, 6.2, 0.6);                              // parcel ground -> chest, back down
    const jump = 0.18 * inOut(v, 5.2, 0.3, 5.5, 0.3);                     // feet leave the ground
    const px = 0.96 - 0.07 * pK, py = 0.40 * pK + jump, pz = 0.26;
    gal.pose('Idle', t);
    gal.group.position.copy(L(0.55, jump, 0.12)); gal.group.rotation.y = 0;
    gal.group.userData.flies = v >= 5.2 && v <= 5.8;
    const look = W(0.18, 0.25 + wY, 0.12).lerp(W(0.55, 0.5, 0.12), between(v, 2.2, 2.6)).lerp(W(px, py + 0.1, pz), smooth(between(v, 3.9, 4.3))).lerp(W(0.55, 0.5, 0.12), between(v, 6.3, 6.7)).lerp(W(0.18, 0.25, 0.12), between(v, 7.4, 7.9));
    gal.alive(v, { loop, look, lookK: 1 });
    gal.turn('Abdomen', 0.35 * inOut(v, 1.0, 0.4, 3.6, 0.4));
    weight.position.copy(L(0.18, wY, 0.12));
    const gripW = inOut(v, 1.0, 0.4, 4.0, 0.2);
    if (gripW > 0.01) gal.grip('R', W(0.18, 0.30 + wY, 0.12), TOWARD_W, 0.02 * u, gripW);
    const handUp = inOut(v, 5.2, 0.3, 5.5, 0.3);
    if (handUp > 0.01 && gripW <= 0.01) gal.handTo('R', W(0.38, 0.80, 0.12), handUp);
    parcelHolder.position.copy(L(px, py, pz));
    const gripP = inOut(v, 4.2, 0.4, 6.2, 0.6);
    if (gripP > 0.01) gal.grip('L', W(px, py + 0.173, pz - 0.07), TOWARD_P, 0.02 * u, gripP);
    popAt(b1, bump(v, 5.3, 0.3), 0.30, 0.75, 0.35);
    popAt(b2, bump(v, 5.45, 0.3), 0.85, 0.80, 0.35);
    popAt(b3, bump(v, 5.6, 0.3), 0.55, 0.95, 0.35);
  } };
}
export const SCENES = { 'q-light-weight': lightWeight };
