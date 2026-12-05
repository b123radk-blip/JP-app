// 傘 (plan 021, card w1301940): a girl stands in the rain with a closed red umbrella at her side. Loop 8 s:
// 0-0.5 Idle, the umbrella closed and down (leaning forward so its tip clears the floor); 0.5 the rain starts (fades in
// over 0.3 s) and she hunches, left hand over her forehead (0.5-1.0); 1.0-1.8 she swings the closed umbrella up over
// her head (the grip follows; her left hand comes down by 1.8); 1.8-2.4 the canopy opens; 2.4-6.4 the rain bounces off
// the canopy (drops over it stop at its top and splash) while she sways happily, side to side, a little and slow;
// 6.4-6.9 the rain fades out; 6.9-7.4 the canopy closes; 7.4-8.0 she lowers the umbrella back to her side, so the loop
// ends where it started. Her right hand holds the J handle the whole loop (grip: the palm against the tube, never round
// it); the umbrella group's pivot is the shaft's bottom, so the shaft passes beside her head and the canopy sits over it.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many, DROP } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { ADULT } from './q-common.js';

const UPV = new THREE.Vector3(0, 1, 0);
const DIR_D = new THREE.Vector3(0, -0.46, 0.888);             // down: leaning forward so the closed canopy and the tip clear the floor
const DIR_U = new THREE.Vector3(0.12, 0.975, -0.18);          // up: leaning a little in, the shaft clear of her head, the canopy over it
const W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3();

function umbrellaScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, Z = (z) => z * u;
  const girl = actor('gal2', ADULT * u);
  // the umbrella: pivot at the shaft's bottom (the hand); handle a dark J hook, shaft up, red cone at the top
  const umb = new THREE.Group();
  const handle = solidProp([[G.torus(0.035 * u, 0.012 * u, Math.PI, 0, 0, 0, Math.PI), 0x4a2a18]], 0.3);
  const shaft = solidProp([[G.cyl(0.01 * u, 0.01 * u, 0.62 * u, 0, 0.31 * u, 0), 0x303030]], 0.3);
  const canopy = solidProp([[G.cone(0.38 * u, 0.12 * u, 0, 0, 0), 0xd03040]], 0.35);   // pivot: its middle (0.58 up the shaft, its rim 0.1 below the top)
  handle.name = 'handle'; shaft.name = 'shaft'; canopy.name = 'canopy';
  canopy.position.set(0, 0.58 * u, 0);
  umb.name = 'umbrella'; umb.add(handle, shaft, canopy);
  const rain = many(DROP(u), 60, 0.5); rain.name = 'rain';
  group.add(girl.group, umb, rain);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { up: [1.0, 0.8], down: [7.4, 0.6], open: [1.8, 0.6, 'out'], close: [6.9, 0.5] });
      const s = T.up - T.down, openT = T.open - T.close;                     // s: the swing (0 down, 1 up); openT: the canopy
      const hunch = inOut(v, 0.5, 0.4, 1.2, 0.6);                            // she hunches as the rain starts, up again by 1.8
      const sway = 0.02 * Math.sin((v - 2.4) * Math.PI * 1.25) * between(v, 2.4, 2.8) * (1 - between(v, 6.0, 6.4));
      girl.pose('Idle', t);
      girl.group.position.set(X(0.62 + sway), floor, 0);
      girl.bow(0.18 * hunch);
      if (hunch > 0) girl.handTo('L', girl.at('eyes', W2, 0, 0.09, 0.05), hunch, { out: 0.5, down: 0.7 });
      // the umbrella: the hand (the pivot) from her side up over her head, the shaft turning with it
      const hy = lerp(0.40, 0.58, s), dir = W.copy(DIR_D).lerp(DIR_U, s).normalize();
      umb.position.set(X(0.42 + sway), floor + hy * u, Z(0.06));
      umb.quaternion.setFromUnitVectors(UPV, dir);
      // her right hand holds the hook's bottom every frame: the palm against the tube (r = the tube's radius), from her side
      girl.grip('R', group.localToWorld(W2.copy(umb.position).addScaledVector(dir, -0.035 * u)), W3.set(-1, 0, 0).transformDirection(group.matrixWorld), 0.012 * u, 1, { out: 0.6, down: 0.5 });
      // the canopy opens (closed: a narrow cone hugging the shaft)
      const sx = lerp(0.12, 1, openT), sy = lerp(2.5, 1, openT);
      canopy.scale.set(sx, sy, sx);
      // the rain: 60 drops, each a pure function of t (13 falls per loop, so the seam closes); over the open canopy a
      // drop stops at the cone's top and splashes (scale up, gone) instead of falling on
      const fade = between(v, 0.5, 0.8) * (1 - between(v, 6.4, 6.9));
      const blocked = openT > 0.6, cx = 0.42 + sway + 0.58 * dir.x, cz = 0.06 + 0.58 * dir.z, R = 0.38 * sx;
      const rimY = hy + 0.52 * dir.y;
      for (let i = 0; i < 60; i++) {
        const px = 0.05 + rand(i, 0) * 1.1, pz = -0.2 + rand(i, 1) * 0.5, fall = ((v * 13 / 8 + rand(i, 2)) % 1 + 1) % 1;
        let y = 1.5 - 1.5 * fall, k = fade;
        if (blocked && fade > 0) {
          const d = Math.hypot(px - cx, pz - cz);
          if (d < R) {
            const top = rimY + (1 - d / R) * 0.12 * sy, fs = Math.max(0, (1.5 - top) / 1.5);
            if (fall >= fs) { const sp = Math.min(1, (fall - fs) / 0.15); y = top; k = fade * Math.min(1, sp * 5) * (1 - sp); }
          }
        }
        rain.set(i, X(px), floor + y * u, Z(pz), k);
      }
      rain.commit();
    },
  };
}

export const SCENES = { 'q-umbrella': umbrellaScene };