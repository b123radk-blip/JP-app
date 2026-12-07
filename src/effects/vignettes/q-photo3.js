// 撮る "to take (a photograph)" (plan 133, card w1298790): a woman (gal, ADULT) stands beside a low garden wall where
// a shiba sits on top; she holds the library camera in her right hand up at her eye, aimed down at the dog, and presses
// its shutter. The camera is built at 2.4x its real size, not the plan's 1.8x: from the learner's seat 1.8x read as a
// dark band at her face (the picture question answered "a telephone"), and at 2.4x its outline and round lens show. Beats (loop 8 s): 0-1.2 the aim — the camera is already up at her eye (turn -31°, pitch 22°, at the
// shiba), steady, she looks at it (look window 0.2-1.4) and tips forward a little (a.bow(0.12), eased in and out over
// 0.4 s inside 0.2-2.6); 1.25-1.5 the press — the camera dips 0.004u (her thumb on the red button on its top);
// 1.60-2.05 the flash — a white burst pops in front of the lens at (0.63, 0.59, 0.08); 1.70-3.4 the shiba turns at the
// click — 8° to 26° over 1.7-2.1, held to 2.8, back to 8° by 3.4; 1.75-2.38 the snapshot (the library object photo1)
// pops out of the camera's top at (0.64, 0.70, 0.05) (scale 0 -> 1 by 1.85), arcs through (0.48, 0.62, 0.24) at 2.05
// and settles at (0.30, 0.46, 0.38), turned 8° and pitched 12°, hovering beside the shiba until 6.2, then shrinks to
// nothing over 6.20-6.80; 2.5-3.4 she lowers the camera to her chest (its middle (0.72, 0.463, -0.02), turn 0°,
// pitch 0°) and her right hand goes with it; 2.6-6.2 her glance is on the settled print, her left hand comes up to
// chest height at (0.86, 0.56, 0.06) over 4.0-4.8 as if pointing at it (down again by 6.4), and she dips her head once
// toward it (0.2 rad, 4.6-5.2, the Head bone driven by hand); 6.8-7.7 the loop comes back — she raises the camera from
// her chest up to her eye and turns it back to aim at the shiba; at t = 8 everything is at its t = 0 place. Her body
// keeps its slow sway all loop (turn -18° -> -21° at 2.6 -> -15° at 4.8 -> -19° at 6.4 -> -18° at 8).
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { burst } from '../pieces/kit-things.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;

function photo3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // group-local: x from the kanji's right edge
  const who = actor('gal', ADULT * u);
  who.group.position.set(B.maxX + 0.80 * u, floor, -0.12 * u);
  const dog = actor('shiba', 0.25 * u);                                              // a little above real size so the child sees it, as q-cat does its cat
  dog.group.name = 'shiba';                                                          // the goals name the dog
  dog.group.position.set(B.maxX + 0.50 * u, floor + 0.18 * u, 0.30 * u);            // sits on the wall's top
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.36 * u, 0.18 * u, 0.24 * u), new THREE.MeshStandardMaterial({ color: 0x8d8577, roughness: 0.9 }));
  wall.name = 'wall'; wall.position.copy(L(0.48, 0.09, 0.28));                      // plain stone box: nothing goes into it, no contact depends on it
  const cam = OBJECTS['camera'](u * 2.4); cam.name = 'camera'; cam.rotation.order = 'YXZ';   // 0.166 x 0.115 x 0.102, origin bottom middle, lens +z (2.4x real: at 1.8x the seat could not tell it from a telephone)
  const photo = OBJECTS['photo1'](u); photo.name = 'photo'; photo.rotation.order = 'YXZ'; photo.traverse((m) => { if (m.isMesh) m.userData.flies = true; });   // 0.17 x 0.22 x 0.006 print, origin bottom middle, picture +z; it hovers in the air on purpose
  const flash = burst(u, { s: 0.05, color: 0xffffff }); flash.name = 'flash';       // burst() already sets userData.flies: it hangs in the air on purpose
  group.add(who.group, dog.group, wall, cam, photo, flash);
  const dogLook = L(0.50, 0.39, 0.30), printLook = L(0.30, 0.57, 0.38), flashAt = L(0.63, 0.59, 0.08);   // the shiba's head bone, the settled print's middle, in front of the lens
  const reachUp = L(0.772, 0.648, 0.063), reachChest = L(0.826, 0.46, -0.02);   // where the palm rests against the camera's side, up at her eye and low at her chest (the layout's reach points, out with the camera's 2.4x half-width)
  const upToward = new THREE.Vector3(-0.81, 0, -0.59), chestToward = new THREE.Vector3(-1, 0, 0), toward = new THREE.Vector3(), mid = new THREE.Vector3(), w = new THREE.Vector3(), sc = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const S = timeline(v, { s1: [0, 2.6, 'linear'], s2: [2.6, 2.2, 'linear'], s3: [4.8, 1.6, 'linear'], s4: [6.4, 1.6, 'linear'] });   // her sway keys
      const K = timeline(v, { d: [2.5, 0.9, 'linear'], u: [6.8, 0.9, 'linear'] }), lo = K.d - K.u;                                       // 0 up at her eye, 1 low at her chest
      const Tg = timeline(v, { t1: [1.7, 0.4, 'linear'], t2: [2.8, 0.6, 'linear'] });                                                   // the shiba's turn keys
      const F = timeline(v, { f1: [1.75, 0.3, 'linear'], f2: [2.05, 0.33, 'linear'] });                                                 // the print's flight keys
      const P = timeline(v, { pin: [1.75, 0.1, 'linear'], pout: [6.2, 0.6, 'linear'] });                                                // the print's scale: pops in, shrinks away (linear: no snap)
      const lookK = inOut(v, 0.2, 0.4, 1.0, 0.4) + inOut(v, 2.6, 0.4, 5.8, 0.4);                                                        // at the dog, then at the print (the windows do not overlap)
      who.pose('Idle', t);                                                                                                              // ALWAYS first, every frame
      who.group.rotation.y = (-18 - 3 * S.s1 + 6 * S.s2 - 4 * S.s3 + 1 * S.s4) * D;
      who.alive(v, { loop, glanceK: 1 - lookK });                                                                                      // breath and weight shift all loop; glances only when she is not looking
      who.bow(0.12 * inOut(v, 0.2, 0.4, 2.2, 0.4));                                                                                    // tips forward a little so she looks over the camera's top
      who.lookAt(group.localToWorld(w.copy(dogLook)), inOut(v, 0.2, 0.4, 1.0, 0.4));
      who.lookAt(group.localToWorld(w.copy(printLook)), inOut(v, 2.6, 0.4, 5.8, 0.4));
      who.turn('Head', 0.2 * bump(v, 4.6, 0.6));                                                                                       // the one dip toward the print (a.nod oscillates, so the bone is driven by hand)
      who.handTo('L', group.localToWorld(w.copy(L(0.86, 0.56, 0.06))), inOut(v, 4.0, 0.8, 5.6, 0.8));                                  // up to chest height as if pointing at the print, then down
      dog.pose('Idle', t);
      dog.group.rotation.y = (8 + 18 * (Tg.t1 - Tg.t2)) * D;                                                                           // turns toward her at the click, feet never leave the wall
      // the right hand: the palm against the camera's side, never inside it, tracking the camera's live place
      const cx = 0.68 + 0.04 * lo, cy = 0.60 - 0.18 * lo - 0.004 * bump(v, 1.25, 0.25), cz = -0.02 * lo;                              // its origin: up at her eye, low at her chest, the press's dip
      mid.lerpVectors(reachUp, reachChest, lo);                                                                                        // the palm's place against its side
      const ws = group.getWorldScale(sc).y;                                                                                            // the app's card transform: the grip works in world space
      const tw = toward.copy(upToward).lerp(chestToward, lo).normalize();
      mid.addScaledVector(tw, 0.04 * u);                                                                                             // the fist's centre rides 0.05u outside the point: aim the centre 0.04u in so the palm skin meets the surface
      who.grip('R', group.localToWorld(mid), tw, 0.05 * u * ws, 1);
      who.hold(cam, 'R', group, 0.05 * u * ws);
      cam.position.copy(L(cx, cy, cz)); cam.rotation.set((22 - 22 * lo) * D, (-31 + 31 * lo) * D, 0);                                 // the camera's own place from the layout's keys
      pop(photo, Math.min(P.pin, 1 - P.pout), B.maxX + (0.64 - 0.16 * F.f1 - 0.18 * F.f2) * u, floor + (0.70 - 0.08 * F.f1 - 0.16 * F.f2) * u, (0.05 + 0.19 * F.f1 + 0.14 * F.f2) * u);
      photo.rotation.set((6 * F.f1 + 6 * F.f2) * D, (4 * F.f1 + 4 * F.f2) * D, 0);                                                    // out of the camera's top, over the dog, settled turned 8° pitched 12°
      pop(flash, inOut(v, 1.6, 0.15, 1.75, 0.3), flashAt.x, flashAt.y, flashAt.z);                                                    // the soft puff at the lens: 0 -> 1 by 1.75, back to 0 by 2.05
    },
  };
}

export const SCENES = { 'q-photo3': photo3 };