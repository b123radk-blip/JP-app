// 戸: a shiba trots up to a closed panel door, lowers its head and nudges it, the door swings open, the shiba
// goes through, and the door shuts behind it while the shiba looks back at the learner. Loop 10 s.
import * as THREE from 'three';
import { acts } from './timeline.js';
import { actor } from './model-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const DOG = [[0, 0.55, 0.35, 90], [2.0, 1.15, 0.35, 90], [2.8, 1.15, 0.35, 180], [3.6, 1.15, 0.36, 180],
  [4.6, 1.15, 0.36, 180], [5.6, 1.15, -0.55, 180], [6.0, 1.55, -0.25, 0], [7.2, 1.55, -0.25, 0],
  [8.4, 1.55, 0.35, 0], [9.4, 1.55, 0.35, 90], [10, 0.55, 0.35, 90]];
const DOOR = [[0, 0], [3.6, 0], [4.6, 60], [5.6, 60], [6.0, 60], [6.8, 0], [7.2, 0], [10, 0]];
const CLIP = [[0, 'Walk'], [2.8, 'Idle_2_HeadLow'], [3.6, 'Walk'], [5.6, 'Walk'], [6.0, 'Idle'], [7.2, 'Walk']];
const at = (keys, v) => {   // linear between keys; returns the fields after t
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const k0 = keys[i], k1 = keys[i + 1], f = Math.min(1, Math.max(0, (v - k0[0]) / (k1[0] - k0[0])));
  return k0.slice(1).map((a, j) => a + (k1[j + 1] - a) * f);
};
const clipAt = (v) => { let c = CLIP[0][1]; for (const [t, name] of CLIP) if (v >= t) c = name; return c; };

function doorTo(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, D = Math.PI / 180;
  const dog = actor('shiba', 0.36 * u); dog.group.name = 'shiba';
  // the object rests on its bottom middle (leaf +x, hinge at -x), so it sits 0.27u right of this hinge wrapper
  const door = new THREE.Group(); door.name = 'door';
  const leaf = OBJECTS['panel-door'](u); leaf.position.set(0.27 * u, 0, 0); door.add(leaf);
  // separate pieces (named as the plan's things table): one merged frame mesh's bounding box contains the door
  const postL = solidProp([[G.box(0.07 * u, 1.08 * u, 0.07 * u, 0, 0.54 * u, 0), 0x6b4423]]); postL.name = 'postL';
  const postR = solidProp([[G.box(0.07 * u, 1.08 * u, 0.07 * u, 0, 0.54 * u, 0), 0x6b4423]]); postR.name = 'postR';
  const lintel = solidProp([[G.box(0.69 * u, 0.07 * u, 0.07 * u, 0, 1.065 * u, 0), 0x6b4423]]); lintel.name = 'lintel';
  const frame = new THREE.Group(); frame.add(postL, postR, lintel);
  group.add(dog.group, door, frame);
  return { group, step(t) {
    const A = acts(ctx, t, 10), v = A.u < 0 ? 0 : A.v;   // nothing moves while the strokes draw
    const [x, z, turn] = at(DOG, v), [open] = at(DOOR, v);
    dog.group.position.set(B.maxX + x * u, floor, z * u);
    dog.group.rotation.y = turn * D;
    door.position.set(B.maxX + 0.73 * u, floor, 0);
    door.rotation.y = open * D;   // positive turns the free end inward, -z
    frame.position.set(B.maxX + 1.00 * u, floor, 0);
    postL.position.set(-0.31 * u, 0, 0); postR.position.set(0.31 * u, 0, 0);
    dog.pose(clipAt(v), t);
    dog.alive(v, { loop: 10 });
  } };
}
export const SCENES = { 'q-door-to': doorTo };
