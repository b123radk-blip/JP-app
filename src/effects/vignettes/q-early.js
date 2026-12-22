// 早い "early; soon" (card w1404975, plan 203): a boy with his school bag walks alone through a school gate,
// and only after he is inside does the bell ring and he cheer. Loop 9.2 s:
//   0-1.0   Idle outside the gate, looking at it, bag hanging in his left hand
//   1.0-3.3 walks left through the gate opening, bag trailing beside him
//   3.3-3.9 turns to face the learner, stepping to z = 0.15; bag sweeps at hip height, out to the right of his face
//   3.9-4.2 the bell starts to swing, clapper swings away
//   4.2-6.1 payoff: full Victory facing the learner, bell finishes swinging, bag raised beside his head
//   6.1-7.0 back to Idle, turns back to -90 deg standing still, bag drops to his right side
//   7.0-8.8 walks back out to the right
//   8.8-9.2 Idle, bag hangs out beside him — exactly the t = 0 pose
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { KID } from './q-common.js';
import { places, between } from './helpers.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G, merge } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

const smooth = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// keyed [t, x, y, z, turnDeg] (boy / bag) or [t, x, y, z, pitchDeg] (bell) or [t, x, y, z] (clapper): smooth between keys
const keyAt = (keys, v) => {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], f = smooth(clamp01((v - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((val, j) => val + (b[j + 1] - val) * f);
};
const BOY = [[0, 1.45, 0, 0.25, -90], [1, 1.45, 0, 0.25, -90], [3.3, 0.18, 0, 0.25, -90],
  [3.9, 0.18, 0, 0.15, 0], [6.1, 0.18, 0, 0.15, 0], [7, 0.18, 0, 0.25, -90],
  [8.8, 1.45, 0, 0.25, -90], [9.2, 1.45, 0, 0.25, -90]];
const BAG = [[0, 1.62, 0.19, 0.46, -90], [1, 1.62, 0.19, 0.46, -90], [1.15, 1.59, 0.255, 0.34, -90],
  [3.3, 0.37, 0.255, 0.34, -90], [3.6, 0.32, 0.22, 0.47, -60],
  [3.9, 0.3, 0.21, 0.35, -15], [4.1, 0.44, 0.26, 0.22, 0],
  [4.2, 0.4, 0.32, 0.2, 0], [6.1, 0.4, 0.32, 0.2, 0],
  [6.25, 0.38, 0.28, 0.34, -90], [6.75, 0.38, 0.255, 0.34, -90], [7, -0.01, 0.255, 0.34, -90],
  [8.8, 1.26, 0.255, 0.34, -90], [8.87, 1.42, 0.23, 0.43, -90], [8.94, 1.58, 0.2, 0.45, -90], [9.2, 1.62, 0.19, 0.46, -90]];
const BELL = [[0, 0], [3.9, 0], [4.05, -18], [4.2, 22], [4.35, 14], [4.5, -8], [4.7, 0], [9.2, 0]];
const CLAPPER = [[0, 1.32, 0.805, 0], [3.9, 1.32, 0.805, 0], [4.05, 1.32, 0.809, 0.036],
  [4.2, 1.32, 0.807, -0.043], [4.35, 1.32, 0.808, -0.028], [4.5, 1.32, 0.804, 0.016],
  [4.7, 1.32, 0.805, 0], [9.2, 1.32, 0.805, 0]];

function early(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const boy = actor('guy2', KID * u);
  boy.group.name = 'guy2';
  const gate = OBJECTS['school-gate'](u, {});
  gate.name = 'school-gate';
  const bell = solidProp([[merge([G.sphere(0.055 * u, 0, -0.045 * u, 0), G.cyl(0.055 * u, 0.065 * u, 0.02 * u, 0, -0.085 * u, 0)]), 0xd8a420]]);
  bell.name = 'bell';
  const clapper = solidProp([[G.sphere(0.02 * u, 0, 0, 0), 0x8a6208]]);
  clapper.name = 'clapper';
  const bag = OBJECTS['school-bag'](u, {});
  bag.name = 'schoolBag';
  const path = solidProp([[G.box(1.8 * u, 0.015 * u, 0.8 * u, 0, 0.0075 * u, 0), 0xd8cdb4]]);
  path.name = 'path';
  group.add(boy.group, gate, bell, clapper, bag, path);
  gate.position.copy(L(0.8, 0, 0));
  bell.position.copy(L(1.32, 0.92, 0));
  path.position.copy(L(0.85, -0.015, 0.05));
  const loop = 9.2;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    const [bx, by, bz, bTurn] = keyAt(BOY, v), [px, py, pz] = keyAt(CLAPPER, v);
    boy.group.position.copy(L(bx, by, bz));
    boy.group.rotation.y = bTurn * Math.PI / 180;
    clapper.position.copy(L(px, py, pz));
    bell.rotation.x = keyAt(BELL, v)[1] * Math.PI / 180;
    const [gx, gy, gz, gTurn] = keyAt(BAG, v);
    bag.position.copy(L(gx, gy, gz));
    bag.rotation.y = gTurn * Math.PI / 180;
    // clips: walk blended over the Idle base (1.0-3.3 and 7.0-8.8), Victory blended in 4.2-6.1 — never a hard switch
    const wk = Math.min(1, inOut(v, 1.0, 0.3, 3.3, 0.3) + inOut(v, 7.0, 0.3, 8.8, 0.3));
    const vic = Math.min(1, inOut(v, 4.2, 0.15, 6.1, 0.15));
    if (vic > 0) boy.poseBlend('Idle', t, 'Victory', v - 4.2, vic);
    else boy.poseBlend('Idle', t, 'Walk', 0.3, wk);
    let look = null, lookK = 0;
    if (v < 1.0) { look = W(0.8, 0.6, 0.25); lookK = between(v, 0.3, 0.5) * (1 - between(v, 0.8, 1.0)); }
    else if (v >= 3.4 && v < 3.9) { look = W(1.3, 0.4, 0.1); lookK = between(v, 3.4, 3.6) * (1 - between(v, 3.7, 3.9)); }
    else if (v >= 3.9 && v < 4.2) { look = null; lookK = 0; } // no bell look: any head turn toward it drops the eyes to 57% (hair over the eyes at t+4)
    boy.alive(v, { loop, seed: 3, look, lookK });
    // left hand grips the bag's centre (bottom origin + half its height), palm facing +z; hold() seats it on the palm
    const centre = bag.position.clone(); centre.y += 0.11 * u;
    // grip only (no hold(): hold() re-seats the bag from the palm and jumps at the turn)
    // grip radius = the bag's half-extent along +z for its current turn (half width 0.09u, half depth 0.035u) + 0.02u margin,
    // so the fist backs off the bag's near face instead of sinking into it
    const gr = (0.09 * Math.abs(Math.sin(gTurn * Math.PI / 180)) + 0.035 * Math.abs(Math.cos(gTurn * Math.PI / 180)) + 0.02) * u;
    boy.grip('L', toWorld(centre), new THREE.Vector3(0, 0, 1), gr, 1);
  } };
}
export const SCENES = { 'q-early': early };
