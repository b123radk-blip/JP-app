// 撮る (plan 064b): a woman photographs a little dog. Beats (loop 8 s): 0-0.9 Idle, the camera at her chest in her right
// hand (palm under it), her left at her side, she looks at the learner; 0.9-1.7 she turns -45° to the dog and raises the
// camera to her eye (pitch 12° -> 38°, the lens down at the dog); 1.7-2.1 her left hand cups it from under, only once the
// camera is still; 1.7-3.0 a steady aim; 3.0-3.35 the click: the camera dips 0.025 and both hands dip with it; 3.3-3.7 a
// flash burst pops at the lens; 3.5-5.6 the dog is pleased (idle -> dance -> idle, blended) and turns +20° -> +70° to look
// at her; 3.66-5.0 a white-framed photograph of the dog pops in above it and drifts up 0.07; 5.8-6.6 she lowers the camera
// and turns back to the learner (the left hand comes off at 5.8); 6.5-6.9 the print shrinks away where it is; 6.9-8 Idle
// exactly as at the start, so the loop closes.
import * as THREE from 'three';
import { acts, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { createModel } from '../models.js';
import { ADULT, pop, lerp } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';
import { between } from './helpers.js';

const D = Math.PI / 180;

function photoScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal3', ADULT * u), dog = createModel('dog', { height: 0.5 * u });
  dog.group.name = 'dog';
  const camera = solidProp([                                     // built about its own middle: its keys place its centre
    [G.box(0.16 * u, 0.115 * u, 0.095 * u), 0x30353f],            // the body
    [G.box(0.16 * u, 0.02 * u, 0.095 * u, 0, 0.0675 * u, 0), 0xb9c0c8],   // the silver top plate
    [G.cyl(0.04 * u, 0.044 * u, 0.07 * u, 0, 0, 0.07 * u, Math.PI / 2), 0x1a1d24],  // the black lens, along its +z
    [G.box(0.05 * u, 0.03 * u, 0.045 * u, -0.04 * u, 0.0925 * u, 0), 0xf2f2ee],     // the white flash unit on top
    [G.cyl(0.013 * u, 0.013 * u, 0.014 * u, 0.05 * u, 0.0845 * u, 0.02 * u), 0xb9c0c8],  // the shutter button
  ], 0.35);
  camera.name = 'camera';
  const photo = new THREE.Group(), print = solidProp([           // the picture on its +z face, one solidProp
    [G.box(0.26 * u, 0.30 * u, 0.02 * u), 0xf6f2e8],              // photoFrame: the white frame
    [G.box(0.20 * u, 0.14 * u, 0.008 * u, 0, 0.05 * u, 0.008 * u), 0x7ec8f0],   // photoSky
    [G.box(0.20 * u, 0.10 * u, 0.008 * u, 0, -0.07 * u, 0.008 * u), 0x5aa83a],  // photoGround
    [G.box(0.09 * u, 0.08 * u, 0.008 * u, 0, -0.03 * u, 0.014 * u), 0xb0703a],  // photoDog: its brown face
    [G.box(0.028 * u, 0.05 * u, 0.008 * u, -0.058 * u, -0.02 * u, 0.014 * u), 0x8a5028],   // photoEarL
    [G.box(0.028 * u, 0.05 * u, 0.008 * u, 0.058 * u, -0.02 * u, 0.014 * u), 0x8a5028],    // photoEarR
  ], 0.5);
  photo.name = 'photo'; photo.userData.flies = true; print.userData.flies = true; photo.add(print);
  const flash = burst(u, { s: 0.11, color: 0xfff4c0 }); flash.name = 'flash';
  group.add(a.group, dog.group, camera, photo, flash);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
      a.pose('Idle', t);                                      // ALWAYS first, every frame
      a.group.position.set(B.maxX + 0.80 * u, floor, -0.02 * u);
      a.group.rotation.y = -45 * between(v, 0.9, 1.7) * (1 - between(v, 5.8, 6.6)) * D;   // 0° -> -45° -> 0°
      // the camera's own path (pure of v): at her chest facing you -> at her eye aimed down at the dog -> back
      const k = between(v, 0.9, 1.7) * (1 - between(v, 5.8, 6.6)), press = 0.025 * bump(v, 3.0, 0.35);
      camera.position.set(B.maxX + lerp(0.68, 0.673, k) * u, floor + (lerp(0.70, 0.76, k) - press) * u, lerp(0.16, 0.051, k) * u);
      camera.rotation.set(lerp(12, 38, k) * D, lerp(0, -45, k) * D, 0);
      // the hands: grip puts each palm's surface against the camera's live middle and never inside it. The right hand
      // takes it from under the whole loop; the left cups under it at 1.7 (once the camera is still), dips with it on
      // the click by itself (both grips follow the live middle), and drops away at 5.8.
      const mid = group.localToWorld(camera.position.clone()), toward = mid.clone().sub(a.at('chest')).normalize();
      const R = 0.1 * u;                                   // the palm's surface rides just off the camera: no fist inside it
      a.grip('R', mid, toward, R, 1);
      a.grip('L', mid, toward, 0.115 * u, between(v, 1.7, 2.1) * (1 - between(v, 5.8, 6.4)));
      // the flash and the print
      pop(flash, between(v, 3.3, 3.45) * (1 - between(v, 3.55, 3.7)), B.maxX + 0.60 * u, floor + 0.68 * u, 0.12 * u);
      const shown = between(v, 3.66, 4.0) * (1 - between(v, 6.5, 6.9));
      pop(photo, shown, B.maxX + 0.38 * u, floor + (0.86 + 0.07 * between(v, 4.4, 5.0)) * u, 0.30 * u);
      // the dog: idle -> dance -> idle (blended, never a hard switch), turning to look at her, on the ground the whole time
      const d = between(v, 3.5, 3.75) * (1 - between(v, 5.35, 5.6));
      dog.poseBlend('idle', t, 'dance', Math.max(0, v - 3.5), d);
      dog.group.position.set(B.maxX + 0.38 * u, floor, 0.30 * u);
      dog.group.rotation.y = (20 + 50 * between(v, 3.8, 4.6) * (1 - between(v, 5.0, 5.6))) * D;
    },
  };
}

export const SCENES = { 'q-photo': photoScene };