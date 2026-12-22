// Soap (plan 195, card w1382590): a woman holds a pink bar between both palms, rubs it back and forth,
// white foam grows over the bar and three bubbles pop up as she looks at the foam and nods, happy.
// Loop 7 s: 0-1.9 she holds the bar; 1.9-4.3 she rubs it; 2.6-3.2 foam grows; 4.6-5.6 bubbles rise, she nods; 6.6-7 idle.
import * as THREE from 'three';
import { acts, inOut, lerp } from './timeline.js';
import { actor } from './model-kit.js';
import { between, places } from './helpers.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';

const PITCH = 42 * Math.PI / 180;                       // bar top toward the learner
const HALF = 0.1305;                                    // half the bar's length, in u (0.261 / 2)
const TOP = 0.0945;                                     // bar top above its resting origin, in u (0.021 * 4.5)
const KEYS = [                                          // [time, x, y] of the bar's bottom middle, in u
  [0, 0.85, 0.44], [1.9, 0.85, 0.44], [2.3, 0.89, 0.45], [2.7, 0.81, 0.44],
  [3.1, 0.89, 0.45], [3.5, 0.81, 0.44], [3.9, 0.89, 0.45], [4.3, 0.81, 0.44],
  [4.8, 0.85, 0.44], [7, 0.85, 0.44],
];
const smooth = (x) => x * x * (3 - 2 * x);
const keyAt = (v) => {                                   // piecewise-smoothed position from KEYS
  let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++;
  const [t0, x0, y0] = KEYS[i], [t1, x1, y1] = KEYS[i + 1];
  return [lerp(x0, x1, smooth(between(v, t0, t1))), lerp(y0, y1, smooth(between(v, t0, t1)))];
};
const BUBBLES = [                                       // [radius, start, end] in u
  [0.035, [0.98, 0.62, 0.42], [0.95, 0.90, 0.44]],
  [0.030, [0.90, 0.62, 0.42], [0.96, 0.86, 0.44]],
  [0.025, [0.84, 0.62, 0.43], [0.84, 0.94, 0.49]],
];

function soapScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const who = actor('gal2', ADULT * u);
  const soapG = new THREE.Group(); soapG.name = 'soap';
  const soap = OBJECTS['soap-bar'](u * 4.5); soap.name = 'soap';
  soapG.add(soap); soapG.rotation.x = PITCH;
  // foam: 8 white puffs in one many() pool, centred on the bar's top (scaled by the foam group)
  const foam = many([[G.sphere(0.05 * u), 0xffffff]], 8, 0.6);
  foam.name = 'foam'; foam.userData.flies = true;
  const SPOTS = [[-0.11, 0, 0], [-0.055, 0.025, 0.045], [0, 0.04, -0.03], [0.055, 0.025, 0.045], [0.11, 0, 0], [-0.08, -0.015, -0.05], [0.08, -0.015, -0.05], [0, 0.015, 0.06]];
  for (let i = 0; i < 8; i++) foam.set(i, SPOTS[i][0] * u, SPOTS[i][1] * u, SPOTS[i][2] * u, 1);
  foam.commit();
  const bubbles = BUBBLES.map(([r, s, e], i) => {
    const b = solidProp([[G.sphere(r * u), 0xdff2ff]], 0.6);
    b.name = 'bubble' + (i + 1); b.userData.flies = true; b.scale.setScalar(0);
    return b;
  });
  who.group.position.copy(L(0.70, 0, 0.20)); who.group.rotation.y = 0;
  group.add(who.group, soapG, foam, ...bubbles);
  const loop = 7;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    const [cx, cy] = keyAt(v);
    const cyTop = cy + TOP * Math.cos(PITCH), czTop = 0.34 + TOP * Math.sin(PITCH);   // bar top, in u
    // foam scale: hidden, grows 2.6-3.2, full to 5.9, back to 0.35 by 6.6, gone by 7
    const fs = pre ? 0 : v < 2.6 ? 0 : v < 3.2 ? lerp(0.35, 1, smooth(between(v, 2.6, 3.2)))
      : v < 5.9 ? 1 : v < 6.6 ? lerp(1, 0.35, smooth(between(v, 5.9, 6.6))) : 1 - between(v, 6.6, 7);
    foam.position.copy(L(cx, cyTop + 0.13 * u, czTop - 0.06 * u)); foam.scale.setScalar(Math.max(1e-4, fs)); foam.visible = fs > 0.01;
    soapG.position.copy(L(cx, cy, 0.34));
    bubbles.forEach((b, i) => {
      const [r, s, e] = BUBBLES[i];
      const f = pre ? 0 : smooth(between(v, 4.6, 5.6));
      b.position.copy(L(lerp(s[0], e[0], f), lerp(s[1], e[1], f), lerp(s[2], e[2], f)));
      b.scale.setScalar(pre || v < 4.6 || v >= 5.9 ? 0 : 1 * (1 - between(v, 5.6, 5.9) * 0.9));
      b.visible = b.scale.x > 0.01;
    });
    who.pose('Idle', t);
    who.group.position.copy(L(0.70, 0, 0.20)); who.group.rotation.y = 0;
    const lookK = pre ? 0 : between(v, 1.2, 1.6) * (1 - between(v, 5.4, 5.8));
    who.alive(v, { loop, look: toWorld(L(cx, cy + 0.1, 0.36)), lookK, seed: 3 });
    // chest leans toward the bar in step with each 0.4 s stroke
    if (!pre && v > 1.9 && v < 4.3) who.turn('Torso', 0.06 * Math.sin(Math.PI * ((v - 1.9) / 0.4 % 1)));
    if (!pre) who.turn('Head', 0.25 * inOut(v, 4.8, 0.15, 5.15, 0.15));
    // both hands grip the live end faces (end centre: half length along x, top height pitched up)
    const k = pre ? A.setup : 1;
    const mid = toWorld(L(cx, cy + 0.063 * Math.cos(PITCH), 0.34 + 0.063 * Math.sin(PITCH)));
    const rPt = mid.clone().add(new THREE.Vector3(-HALF * u + 0.02 * u, 0, 0)), lPt = mid.clone().add(new THREE.Vector3(HALF * u + 0.025 * u, 0, 0));
    who.grip('R', rPt, new THREE.Vector3(1, 0, 0), 0.012 * u, k);
    who.grip('L', lPt, new THREE.Vector3(-1, 0, 0), 0.012 * u, k);
  } };
}
export const SCENES = { 'q-soap': soapScene };
