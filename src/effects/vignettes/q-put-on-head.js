// かぶる (plan 179, card w1484330): a girl holds a straw hat in front of her with both hands, raises it up over her
// head, sets it on her head where it stays while she bounces happily and nods, then lifts it off and brings it back
// down to her hands. Loop 7 s: 0-1.0 hold low in front; 1.0-2.2 lift over her head to the 0.92 plateau; 2.2-3.2 it
// comes down onto her head (she leans in); 3.2-3.4 let go, hands rest low; 4.2-4.6 one happy bounce; 5.2-5.6 a nod;
// 5.6-6.2 hands back to the brim and the hat lifts off; 6.2-6.8 it comes down in front of her to the hold place.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';

const X = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), C1 = new THREE.Vector3(), C2 = new THREE.Vector3();
const smooth = (x) => x * x * (3 - 2 * x);
function keyAt(keys, v, out) {
  if (v <= keys[0][0]) return out.set(keys[0][1], keys[0][2], keys[0][3]);
  for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], f = smooth((v - a[0]) / (b[0] - a[0]));
    return out.set(a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f);
  }
  const l = keys[keys.length - 1]; return out.set(l[1], l[2], l[3]);
}

// hold held 0.08u further forward than the plan: at z 0.22 the crown sat over her chest and forearm skin counted inside it
const HAT_KEYS = [[0, 0.5, 0.35, 0.30], [1.0, 0.5, 0.35, 0.30], [1.3, 0.5, 0.96, 0.2], [1.8, 0.5, 0.96, 0.2], [2.0, 0.5, 0.92, 0.15], [2.2, 0.5, 0.92, 0.1], [3.2, 0.5, 0.88, 0.02], [6.0, 0.5, 0.88, 0.02], [6.2, 0.5, 0.95, 0.1], [6.6, 0.5, 0.95, 0.1], [7, 0.5, 0.35, 0.22]];
const HAND_KEYS = [[0, 0.29, 0.28, 0.12], [1.0, 0.29, 0.28, 0.12], [2.2, 0.38, 0.78, 0.14], [3.2, 0.30, 0.78, 0.1], [5.6, 0.30, 0.78, 0.1], [6.6, 0.30, 0.78, 0.12], [7, 0.29, 0.28, 0.12]];

function putOnHead(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const who = actor('gal2', ADULT * u);
  const hat = new THREE.Group(); hat.add(OBJECTS['straw-hat'](u)); hat.name = 'sun-hat';
  const worn = new THREE.Object3D();
  group.add(who.group, hat, worn);
  const W = (p, out) => out.set(B.maxX + p.x * u, floor + p.y * u, p.z * u);
  const loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      who.pose('Idle', t);
      who.group.position.set(B.maxX + 0.5 * u, floor + 0.04 * u * bump(v, 4.2, 0.4), 0.1 * u);
      who.alive(v, { loop, seed: 5, glanceK: 0 });
      who.bow(0.15 * inOut(v, 2.2, 0.4, 3.2, 0.4));
      who.nod(between(v, 5.2, 5.4) * (1 - between(v, 5.4, 5.6)), t);
      // the hat on its keyed path, eased toward the worn seat while it is on her head
      const hp = keyAt(HAT_KEYS, v, T1);
      hat.position.copy(W(hp, C1)); hat.quaternion.identity();
      who.wear(worn, group, 0.137, { sink: 0.02 }); // 0.02 heights lower: the rim at the very top of her head leaves too few head points above it for the fit check
      const wearK = inOut(v, 3.2, 0.4, 6.0, 0.4);
      if (wearK > 0) { hat.position.lerp(worn.position, wearK); hat.quaternion.slerp(worn.quaternion, wearK); }
      // both hands grip the brim from below while the hat is in her hands
      const hk = Math.max(inOut(v, 0, 0.4, 3.2, 0.4), inOut(v, 5.6, 0.4, 6.8, 0.2));
      const hp2 = keyAt(HAND_KEYS, v, T2);
      if (hk > 0) {
        for (const [side, s] of [['R', -1], ['L', 1]]) {
          const hand = W({ x: hp2.x + s * (hp2.x === 0.33 ? 0 : 0), y: hp2.y, z: hp2.z }, side === 'R' ? X : new THREE.Vector3());
          // hand x is keyed for the right hand; the left hand mirrors about x = 0.5
          hand.x = B.maxX + (side === 'R' ? hp2.x : 1 - hp2.x) * u;
          const toward = C2.copy(hat.position).sub(hand).normalize();
          who.grip(side, hand, toward, 0.02 * u, hk);
        }
      } else {
        const rest = between(v, 3.6, 4.0) * (1 - between(v, 5.2, 5.6));
        if (rest > 0) {
          who.handTo('R', W({ x: 0.33, y: 0.31, z: 0.18 }, new THREE.Vector3()), rest);
          who.handTo('L', W({ x: 0.67, y: 0.31, z: 0.18 }, new THREE.Vector3()), rest);
        }
      }
    },
  };
}
export const SCENES = { 'q-put-on-head': putOnHead };
