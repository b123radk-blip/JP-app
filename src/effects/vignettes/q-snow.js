// 雪 (plan 219): an old man sweeps a white layer into a growing pile under falling snow. Loop 8 s:
// four pushes (0.4-1.1, 1.7-2.4, 3.0-3.7, 4.3-5.0) gliding right with the broom, then the tall pile appears
// and he turns to look at it (5.0-7.2); he returns to his start by 8.0.
//   q-snow   雪: an old man sweeps snow into a tall pile under falling snow
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { places, between } from './helpers.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { weather } from './kit-weather.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180, smooth = (x) => x * x * (3 - 2 * x);
// piecewise-eased value through keys [t, ...values]
function keyAt(v, keys, i = 1) {
  if (v <= keys[0][0]) return keys[0][i];
  for (let j = 1; j < keys.length; j++) {
    if (v <= keys[j][0]) { const f = smooth((v - keys[j - 1][0]) / Math.max(1e-6, keys[j][0] - keys[j - 1][0])); return keys[j - 1][i] + (keys[j][i] - keys[j - 1][i]) * f; }
  }
  return keys[keys.length - 1][i];
}

const HE_KEYS = [[0, 0.27, 0], [0.4, 0.27, 0], [1.1, 0.39, 0], [1.7, 0.39, 0], [2.4, 0.51, 0], [3, 0.51, 0], [3.7, 0.61, 0], [4.3, 0.61, 0], [5, 0.68, 0], [5.5, 0.68, 45], [7.2, 0.68, 45], [7.5, 0.68, 0], [7.75, 0.27, 0], [8, 0.27, 0]];
const BROOM_KEYS = [[0, 0.44, 0.19], [0.4, 0.44, 0.19], [1.1, 0.56, 0.19], [1.7, 0.56, 0.19], [2.4, 0.68, 0.19], [3, 0.68, 0.19], [3.7, 0.78, 0.19], [4.3, 0.78, 0.19], [5, 0.84, 0.19], [5.25, 0.92, -0.08], [5.5, 0.55, -0.08], [7.5, 0.55, -0.08], [7.75, 0.55, -0.08], [8, 0.44, 0.19]];
const LAYER_KEYS = [[0, 0.73], [0.4, 0.73], [1.1, 0.85], [1.7, 0.85], [2.4, 0.97], [3, 0.97], [3.7, 1.07], [4.3, 1.07], [5, 1.14], [7.5, 0.73], [8, 0.73]];
const PUSHES = [[0.4, 1.1], [1.7, 2.4], [3, 3.7], [4.3, 5]];

function snowScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const who = actor('grandpa', 0.9 * u); group.add(who.group);
  const broom = OBJECTS['broom'](u); broom.name = 'broom'; broom.scale.setScalar(1.3); group.add(broom);
  const handleMesh = broom.getObjectByName('handle'); handleMesh.geometry.rotateZ(40 * D); handleMesh.rotation.z = -40 * D;  // tilt in the quaternion, not baked, so the tilt check sees 50°
  const snowLayer = solidProp([[G.box(0.65 * u, 0.12 * u, 0.28 * u, 0, 0.06 * u, 0), 0xffffff]], 0.9); snowLayer.name = 'snowLayer';
  const pileSmall = solidProp([[G.cone(0.2 * u, 0.28 * u, 0, 0.14 * u, 0), 0xffffff]], 0.9); pileSmall.name = 'pileSmall'; pileSmall.scale.set(1.2, 1, 1);
  const pileTall = solidProp([[G.cone(0.3 * u, 0.58 * u, 0, 0.29 * u, 0), 0xffffff]], 0.9); pileTall.name = 'pileTall'; pileTall.scale.set(1.05, 1, 1);
  const path = solidProp([[G.box(1.5 * u, 0.02 * u, 0.8 * u, 0, 0.01 * u, 0), 0x46546a]], 0.9); path.name = 'path';
  const hill = solidProp([[G.dome(0.55 * u, 0.32 * u, 0, 0, 0), 0xaebfd0]], 0.9); hill.name = 'hill'; hill.scale.set(1.1, 1, 0.4);
  const snow = weather('snow', u, { loop: 8, amount: 1.3 }); snow.name = 'snow'; snow.position.copy(L(0.65, 0, 0));
  pileSmall.position.copy(L(1.14, 0.02, -0.05)); pileTall.position.copy(L(1.14, 0.02, -0.05));
  path.position.copy(L(0.5, -0.01, -0.12)); hill.position.copy(L(0.85, 0, -0.6));
  group.add(snowLayer, pileSmall, pileTall, path, hill, snow);

  return { group, step(t) {
    const A = acts(ctx, t, 8), pre = A.u < 0, v = pre ? -1 : A.v;
    who.pose('Idle', t);
    const lookK = pre ? 0 : inOut(v, 5.4, 0.4, 6.6, 0.4);
    who.alive(v < 0 ? 0 : v, { loop: 8, look: W(1.14, 0.29, -0.05), lookK });
    let bowK = 0;
    if (!pre) for (const [a, b] of PUSHES) bowK = Math.max(bowK, inOut(v, a, 0.2, b - 0.2, 0.2));
    who.bow(0.5 * bowK);
    who.group.position.copy(L(keyAt(v, HE_KEYS, 1), 0, 0.14));
    who.group.rotation.y = keyAt(v, HE_KEYS, 2) * D;
    let wiggle = 0;
    if (!pre) for (const [a, b] of [[1.1, 1.7], [2.4, 3], [3.7, 4.3]]) if (v >= a && v <= b) wiggle = -0.13 * Math.sin(Math.PI * (v - a) / (b - a));  // pull back and forward on the holds: the strokes
    broom.position.copy(L(keyAt(v, BROOM_KEYS, 1) + wiggle, 0, keyAt(v, BROOM_KEYS, 2)));
    snowLayer.position.copy(L(keyAt(v, LAYER_KEYS, 1), 0.02, 0.01));
    snowLayer.visible = v < 5; pileSmall.visible = false; pileTall.visible = v >= 5;
    group.updateWorldMatrix(true, true);
    // grip point on the handle: 65% from the bristle foot to the handle top, in broom local space
    const gripLocal = new THREE.Vector3(-0.026 * u, 0.226 * u, 0);  // on the handle's axis (foot -> top line)
    const gripWorld = broom.localToWorld(gripLocal.clone());
    const toward = new THREE.Vector3(Math.sin(40 * D), Math.cos(40 * D), 0).applyQuaternion(broom.getWorldQuaternion(new THREE.Quaternion()));
    who.grip('R', gripWorld, toward, 0.024 * u * 1.3, pre ? A.setup : 1);
    snow.step(pre ? 0 : v, { on: 1, cover: inOut(v < 0 ? 0 : v, 0.5, 3.5, 7.4, 0.6) });
  } };
}
export const SCENES = { 'q-snow': snowScene };
