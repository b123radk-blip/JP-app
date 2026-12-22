// 石鹸 (soap, card w1382590): gal2 holds a big pale-yellow soap bar up in front of her and rubs it with her
// other hand; bubbles gather around her hands and swell big at the payoff. Loop 7 s.
// 0-1.4 she holds the bar, looking at it; 1.4-5.2 she rubs, the bar pushing toward and pulling away from the
// learner; 4.4 the bubbles swell and she looks down, nodding gently once; 5.2-6.8 she rubs gently as the
// bubbles shrink away; 6.8-7.0 she is exactly as at t=0.
import * as THREE from 'three';
import { acts, inOut, bump, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { between, places } from './helpers.js';
import { ADULT } from './q-common.js';
import { many, flies } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { OBJECTS } from '../pieces/objects/index.js';

const KEYS = [ // [v, y, z, pitchDeg] for the bar's bottom middle at x 0.68 (layout.json)
  [0, 0.53, 0.40, 38], [1.4, 0.53, 0.40, 38], [1.6, 0.535, 0.385, 38], [2.0, 0.535, 0.385, 38],
  [2.8, 0.53, 0.44, 38], [3.6, 0.535, 0.385, 38], [4.4, 0.53, 0.44, 38], [5.0, 0.53, 0.40, 38],
  [5.2, 0.53, 0.40, 38], [5.6, 0.53, 0.44, 38], [6.2, 0.535, 0.385, 38], [6.8, 0.53, 0.40, 38], [7, 0.53, 0.40, 38],
];
function keyAt(v) { // piecewise smoothstep between the keys
  if (v <= KEYS[0][0]) return KEYS[0];
  for (let i = 1; i < KEYS.length; i++) {
    if (v <= KEYS[i][0]) { const a = KEYS[i - 1], b = KEYS[i], f = (v - a[0]) / (b[0] - a[0]), s = f * f * (3 - 2 * f); return [v, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s, a[3] + (b[3] - a[3]) * s]; }
  }
  return KEYS[KEYS.length - 1];
}

function soapScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const gal = actor('gal2', ADULT * u);
  const holder = new THREE.Group(), soap = OBJECTS['soap-bar'](u * 5.1, {});
  soap.name = 'soap'; holder.add(soap);
  const bubbles = many([[G.sphere(0.045 * u), 0xffffff]], 30, 0.9);
  bubbles.name = 'bubble-pool'; flies(bubbles);
  const rep = solidProp([[G.sphere(0.045 * u), 0xffffff]], 0.9); rep.name = 'bubbles'; flies(rep);
  gal.group.name = 'gal2';
  group.add(gal.group, holder, bubbles, rep);
  return { group, step(t) {
    const A = acts(ctx, t, 7), pre = A.u < 0, v = pre ? -1 : A.v, vv = pre ? 0 : v;
    const [_, by, bz, pitch] = keyAt(vv);
    gal.pose('Idle', t);
    gal.group.position.copy(L(0.57, 0, 0.27)); gal.group.rotation.y = 0;
    holder.position.copy(L(0.67, by, bz)); holder.rotation.x = pitch * Math.PI / 180; // x 0.67: 0.66 fixes the fist but covers her to 84%
    const midLocal = holder.position.clone().add(new THREE.Vector3(0, 0.054 * u, 0));
    const mid = toWorld(midLocal);
    gal.alive(vv, { loop: 7, look: mid, lookK: 0.5 });
    gal.turn('Head', 0.25 * inOut(vv, 4.4, 0.15, 5.0, 0.15));
    const th = pitch * Math.PI / 180; // palm on the lower-front point (local y 0.03, z -0.05) of each end face:
    gal.grip('R', mid.clone().add(new THREE.Vector3(-0.048 * u, (0.03 * Math.cos(th) + 0.05 * Math.sin(th) - 0.054) * u, (0.03 * Math.sin(th) - 0.05 * Math.cos(th)) * u)), new THREE.Vector3(1, 0, 0), 0.1 * u, 1);
    gal.grip('L', mid.clone().add(new THREE.Vector3(0.054 * u, (0.03 * Math.cos(th) + 0.05 * Math.sin(th) - 0.054) * u, (0.03 * Math.sin(th) - 0.05 * Math.cos(th)) * u)), new THREE.Vector3(-1, 0, 0), 0.1 * u, 1);
    const rise = between(vv, 4.0, 4.4) * (1 - between(vv, 5.2, 5.6));
    const amp = pre ? 0 : between(vv, 1.4, 2.0) * (1 - between(vv, 5.2, 6.2)) * (0.8 + 0.5 * rise + 0.4 * bump(vv, 4.4, 0.6));
    const c = L(0.92, 0.72 + 0.11 * rise, 0.34);
    for (let i = 0; i < 30; i++) {
      const dx = (rand(i, 0) - 0.5) * 0.18 * u, dy = (rand(i, 1) - 0.5) * 0.16 * u, dz = (rand(i, 2) - 0.5) * 0.12 * u;
      bubbles.set(i, c.x + dx, c.y + dy, c.z + dz, amp * (0.5 + 0.7 * rand(i, 3)));
    }
    bubbles.commit();
    rep.position.copy(c); rep.scale.setScalar(Math.max(1e-4, amp * (1 + 0.4 * bump(vv, 4.4, 0.6)))); rep.visible = amp > 0.01;
  } };
}
export const SCENES = { 'q-soap': soapScene };
