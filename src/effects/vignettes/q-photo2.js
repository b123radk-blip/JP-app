// 撮る "to take a photograph" (plan 074, card w1298790): a man photographs a woman beside him. Loop 7 s.
//   0.0-1.0 Idle: he holds the camera at rest with both hands at its sides, she stands facing him; both look at
//     each other (the looks ease in over 0.4-0.8).
//   1.0-1.6 the raise: the camera goes up 0.14 to chest-chin height and he aims it at her; his hands ride it up
//     (grip on the camera's live middle every frame). 1.6-2.4 hold, aimed at her (dead still 1.6-4.6).
//   3.45-4.15 the flash: a white-gold star pop at the lens; at 3.6-4.0 she throws both hands up in delight,
//     feet planted, held to 5.4 and eased out by 5.8.
//   4.6-5.2 the lower: the camera goes back down to rest; his hands ride it down.
//   5.2-7.0 Idle exactly as at t = 0 (her hands down by 5.8, the looks over by 6.2, the flash hidden), so the
//     loop ends where it began.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

const D = Math.PI / 180;
// the camera's local ±x in world at turn −73° (unit vectors hand -> camera middle):
const CX = Math.cos(73 * D), CZ = Math.sin(73 * D);
const DIR_L = new THREE.Vector3(-CX, 0, -CZ), DIR_R = new THREE.Vector3(CX, 0, CZ);
const TMP = new THREE.Vector3(), TMP2 = new THREE.Vector3(), TMP3 = new THREE.Vector3(), TMP4 = new THREE.Vector3(), TMP5 = new THREE.Vector3();

function photo2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const him = actor('guy', ADULT * u), her = actor('gal2', ADULT * u);   // feet (0.98, 0, 0.02) / (0.38, 0, 0.22)
  const camera = solidProp([                                  // origin at its middle; the lens sticks out of its +z front
    [G.box(0.24 * u, 0.15 * u, 0.085 * u, 0, 0, 0), 0x30343c],
    [G.cyl(0.04 * u, 0.04 * u, 0.055 * u, 0, 0.015 * u, 0.065 * u, Math.PI / 2), 0xc8ccd4],
  ]);
  const flash = burst(u, { s: 0.28, color: 0xfff4c0 });      // burst is already flies
  camera.name = 'camera'; flash.name = 'flash';
  camera.rotation.y = -73 * D;                               // every frame below sets it again (a constant)
  group.add(him.group, her.group, camera, flash);
  const loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      const R = B.maxX;   // the plan's x is from the word's right edge; the group's origin is the kanji's middle
      const up = between(v, 1.0, 1.6) * (1 - between(v, 4.6, 5.2));   // 0 at rest, 1 up: the camera's 0.40 -> 0.54
      const camY = 0.40 + 0.14 * up;
      camera.position.set(R + 0.86 * u, floor + camY * u, 0.02 * u);  // x and z never move; the lens points at her
      camera.rotation.y = -73 * D;
      pop(flash, between(v, 3.45, 3.6) * (1 - between(v, 4.0, 4.15)), R + 0.69 * u, floor + 0.56 * u, 0.06 * u);
      // the man: pose first, then the look at her, then both grips on the camera's LIVE middle (his hands ride it)
      him.pose('Idle', t);
      him.group.position.set(R + 0.98 * u, floor, 0.02 * u);
      him.group.rotation.y = -73 * D;
      him.alive(v, { loop, look: group.localToWorld(TMP.set(R + 0.38 * u, floor + 0.7 * u, 0.22 * u)), lookK: inOut(v, 0.4, 0.4, 5.8, 0.4) });
      const camC = group.localToWorld(TMP2.set(R + 0.86 * u, floor + camY * u, 0.02 * u));
      him.grip('L', camC, DIR_L, 0.14 * u, 1);
      him.grip('R', camC, DIR_R, 0.14 * u, 1);
      // the girl: pose, look at him, and the hands-up at the flash (up 3.6-4.0, held, down by 5.8; feet planted)
      her.pose('Idle', t);
      her.group.position.set(R + 0.38 * u, floor, 0.22 * u);
      her.group.rotation.y = 70 * D;
      her.alive(v, { loop, look: group.localToWorld(TMP3.set(R + 0.98 * u, floor + 0.7 * u, 0.02 * u)), lookK: inOut(v, 0.4, 0.4, 5.8, 0.4) });
      const kPose = inOut(v, 3.6, 0.4, 5.4, 0.4);
      her.handTo('L', group.localToWorld(TMP4.set(R + 0.45 * u, floor + 0.76 * u, 0.10 * u)), kPose);
      her.handTo('R', group.localToWorld(TMP5.set(R + 0.31 * u, floor + 0.76 * u, 0.34 * u)), kPose);
    },
  };
}

export const SCENES = { 'q-photo2': photo2 };