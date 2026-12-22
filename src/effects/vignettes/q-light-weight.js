// 軽い (karui, light): a woman strains to raise an iron kettlebell on a low step by a bare 0.10u, sets it back down,
// then picks up a big cardboard parcel by her left hand, lifts it with no effort, tosses it up, and it drifts
// slowly back down into her hands before she lowers it to the ground. Heavy, then light.
import * as THREE from 'three';
import { places } from './helpers.js';
import { actor } from './model-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { acts, inOut } from './timeline.js';
import { ADULT } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

const smooth = (x) => x * x * (3 - 2 * x);
const win = (v, a, b, ramp = 0.4) => v < a || v > b ? 0 : Math.min(smooth(Math.min(1, (v - a) / ramp)), smooth(Math.min(1, (b - v) / ramp)));
const keys = (ks, v) => { for (let i = 0; i < ks.length - 1; i++) { const [t0, ...p0] = ks[i], [t1, ...p1] = ks[i + 1]; if (v <= t1) { const f = smooth(Math.min(1, Math.max(0, (v - t0) / (t1 - t0)))); return p0.map((p, j) => p + (p1[j] - p) * f); } } return ks[ks.length - 1].slice(1); };

export function scene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group();
  const { L, W } = places(stage, group);
  const who = actor('gal2', ADULT * u);
  who.group.position.copy(L(0.48, 0, 0.12));
  group.add(who.group);
  const weight = new THREE.Group(); weight.name = 'iron-weight';
  weight.add(OBJECTS['iron-weight'](u * 1.55)); weight.traverse((m) => { if (m.isMesh) m.name = 'iron-weight'; }); group.add(weight);
  const parcel = new THREE.Group(); parcel.name = 'light-parcel';
  parcel.add(OBJECTS['light-parcel'](u * 1.25)); parcel.traverse((m) => { if (m.isMesh) m.name = 'light-parcel'; }); group.add(parcel);
  const step = solidProp([[G.box(0.3 * u, 0.15 * u, 0.3 * u, 0, 0.075 * u, 0), 0x8a6a44]], 0.3);
  step.name = 'step'; step.position.copy(L(0.11, 0, 0.2)); group.add(step);
  const wKeys = [[0, 0.11, 0.15, 0.2], [1.6, 0.11, 0.15, 0.2], [2.4, 0.11, 0.25, 0.2], [2.8, 0.11, 0.25, 0.2], [3.2, 0.11, 0.15, 0.2], [8, 0.11, 0.15, 0.2]];
  const pKeys = [[0, 0.903, 0, 0.198], [4.2, 0.903, 0, 0.198], [4.6, 0.803, 0.35, 0.34], [5.2, 0.723, 0.65, 0.34], [6.2, 0.723, 0.42, 0.34], [6.6, 0.803, 0.35, 0.34], [7.4, 0.883, 0, 0.198], [8, 0.903, 0, 0.198]];
  return { group, step(t) {
    const { v } = acts(ctx, t, 8);
    const wp = keys(wKeys, v), pp = keys(pKeys, v);
    weight.position.copy(L(wp[0], wp[1], wp[2]));
    parcel.position.copy(L(pp[0], pp[1], pp[2]));
    who.pose('Idle', t);
    const lkW = inOut(v, 0.4, 0.4, 2.4, 0.4), lpW = inOut(v, 3.6, 0.4, 6.8, 0.4);
    const look = lkW > lpW ? W(wp[0], wp[1] + 0.15, wp[2]) : lpW > 0 ? W(pp[0], pp[1] + 0.1, pp[2]) : null;
    who.alive(v, { loop: 8, look, lookK: Math.max(lkW, lpW) });
    who.bow(inOut(v, 1.0, 0.4, 2.8, 0.4));
    const rk = win(v, 1.2, 2.9);
    if (rk > 0) who.grip('R', W(wp[0], 0.48 + (wp[1] - 0.15), 0.2), new THREE.Vector3(0, 1, 0), 0.015 * u, rk);
    const lk = win(v, 3.8, 7.4);
    if (lk > 0) who.grip('L', W(pp[0] - 0.11, pp[1] + 0.1, pp[2]), new THREE.Vector3(1, 0, 0), 0.035 * u, lk);
  } };
}
export const SCENES = { 'q-light-weight': scene };
