// 傘 (plans/qwen/queue/021-kasa-umbrella.md, card w1301940): a rainy day. A girl stands with her closed umbrella at her
// side; the rain starts, she hunches and puts her left hand over her forehead, then swings the umbrella up and its red
// canopy opens over her head: the rain stops on the canopy while she sways happily, dry, and then the rain stops, she
// closes the canopy and swings it back down, so the loop ends where it began. Loop 8 s:
//   0-0.5   Idle, the umbrella closed and hanging down, no rain;
//   0.5     the rain starts, fading in over 0.3 s; 0.5-1.8 she hunches, her left hand above her forehead, rain on her;
//   1.0-1.8 she swings the closed umbrella up (its handle in her right hand the whole loop), her left hand comes down;
//   1.8-2.4 the canopy opens; 2.4-6.4 the rain stops on the canopy and she sways; 6.4-6.9 the rain stops;
//   6.9-7.4 the canopy closes; 7.4-8.0 she swings it back down by her side.
// The umbrella is one group whose pivot is the bottom of the shaft, where her right hand holds the J hook with its palm
// against the hook's inside (grip, never a fist round it): the grip point is the crook's lowest point and the palm faces
// the hook sideways, so the fist's paddle stays wholly outside the crook (its standoff is 0.02u, not the plan's 0.012u:
// the hook is smaller than her fist, and a tighter standoff puts skin points inside the tube). The swing turns about x,
// its arc passing behind her (the other way round the closed canopy covers her face at t+1.4), and the lean over her head
// is a separate small turn about z: about z alone the umbrella would flip its hook to the far side of her hand halfway
// round, and the hand would lose it. The plan's down hand (0.42, 0.40)
// cannot hold a 0.62u shaft with its tip off the floor (the tip would be 0.22u under the ground, and the closed canopy
// still lower), so the closed umbrella hangs from a hand at 0.78 instead.
import * as THREE from 'three';
import { acts, timeline, lerp } from './timeline.js';
import { actor } from './model-kit.js';
import { many, DROP } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { ADULT } from './q-common.js';

const HP = new THREE.Vector3(), TW = new THREE.Vector3(), C = new THREE.Vector3();
const SHAFT = 0.62, RIM = 0.1, LEAN = 0.2, DOWN = 0.78, UP = 0.54, N = 60;   // u: the shaft, the rim below its top, the lean, the two hand heights

function kasa(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;
  const who = actor('gal2', ADULT * u);
  // the umbrella: its pivot is the shaft's bottom (the J hook), the shaft up from it, the canopy a flat cone near its top
  const umb = new THREE.Group(); umb.name = 'umbrella';
  const handle = solidProp([[G.torus(0.035 * u, 0.012 * u, Math.PI, 0, -0.035 * u, 0, -Math.PI / 2), 0x4a2a18]], 0.3);
  const shaft = solidProp([[G.cyl(0.01 * u, 0.01 * u, SHAFT * u, 0, SHAFT * u / 2, 0), 0x303030]], 0.3);
  const canopy = solidProp([[G.cone(0.38 * u, 0.12 * u), 0xd03040]], 0.45);
  canopy.position.y = (SHAFT - RIM + 0.06) * u;                       // its rim 0.1u below the shaft's top, so it opens about its own middle
  handle.name = 'handle'; shaft.name = 'shaft'; canopy.name = 'canopy';
  const rain = many(DROP(u), N, 0.7); rain.name = 'rain';
  umb.add(handle, shaft, canopy); group.add(who.group, rain); who.group.add(umb);   // the umbrella rides in her hand
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
      const T = timeline(v, { swing: [1.0, 0.8], open: [1.8, 0.6, 'back'], shut: [6.9, 0.5], down: [7.4, 0.6] });
      const sway = between(v, 2.4, 3.0) * (1 - between(v, 5.9, 6.4)) * Math.sin((v - 2.4) * 2.4);
      who.pose('Idle', t);
      who.group.position.set(X(0.62) + 0.02 * u * sway, floor, 0);
      // she hunches against the rain and puts her left hand over her forehead, then brings it down
      const hunch = between(v, 0.5, 0.9) * (1 - between(v, 1.4, 1.8)), shade = between(v, 0.5, 0.8) * (1 - between(v, 1.0, 1.4));
      who.turn('Abdomen', 0.16 * hunch); who.turn('Torso', 0.1 * hunch);
      who.handTo('L', who.at('eyes', HP, 0.02, 0.09, 0.02), shade, { out: 0.7, down: 0.3 });
      // the swing: hanging down (the tip near the floor) -> up over her head. It turns about x, so the
      // J hook keeps curling to the same side of her hand the whole way round (about z it would flip to the other side);
      // the lean over her head is a separate small turn about z
      const th = lerp(lerp(-Math.PI, 0, T.swing), -Math.PI, T.down);
      umb.position.set(-0.2 * u - 0.02 * u * sway, lerp(lerp(DOWN, UP, T.swing), DOWN, T.down) * u, 0.06 * u);
      umb.rotation.set(th, 0, -LEAN);
      const op = Math.max(0, T.open - T.shut), rx = 0.12 + 0.88 * op, ry = 2.5 - 1.5 * op;   // the canopy's open/close scale
      canopy.scale.set(rx, ry, rx);
      // her right hand holds the hook the whole loop: the palm against the inside of the J, the fist beside it
      umb.updateWorldMatrix(true, false);
      HP.set(0, -0.07 * u, 0).applyMatrix4(umb.matrixWorld);         // the crook's lowest point
      TW.set(1, 0, 0).transformDirection(umb.matrixWorld);           // the palm faces the hook, from outside its crook
      who.grip('R', HP, TW, 0.02 * u, 1, { out: 0.5, down: 0.6 });
      // the rain: 60 drops, each a pure function of t; over the open canopy a drop stops on it and splashes
      const on = pre ? 0 : between(v, 0.5, 0.8) * (1 - between(v, 6.4, 6.9));
      C.setFromMatrixPosition(canopy.matrixWorld); group.worldToLocal(C);
      const slope = (0.12 * ry * u) / (0.38 * rx * u), top = floor + 1.5 * u;
      for (let i = 0; i < N; i++) {
        const dx = X(0.05 + 1.1 * ((i * 37) % 23) / 23), dz = -0.2 * u + 0.5 * u * ((i * 17) % 19) / 19;
        const g = (((v / 0.6 + ((i * 13) % 11) / 11) % 1) + 1) % 1, d = Math.hypot(dx - C.x, dz - C.z);
        const stop = op > 0.5 && d < 0.38 * rx * u ? C.y + 0.06 * ry * u - slope * d : floor;
        const over = (g - 0.85) / 0.15;
        rain.set(i, dx, top - Math.min(1, g / 0.85) * (top - stop), dz, on * (over > 0 ? Math.max(0, 1 - over) * (1 + 1.2 * over) : 1));
      }
      rain.commit();
    },
  };
}

export const SCENES = { 'q-umbrella': kasa };