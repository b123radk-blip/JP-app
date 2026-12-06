// 呼ぶ (plan 072b): a schoolgirl calls her dog — voice arcs fly to it, it trots over and jumps; she calls again and it
// trots home. Beats (loop 8 s): 0-1.2 Idle, she watches the dog (a.alive looks at it, one long window 0.4-7.4); 1.2-1.6
// her right hand comes up cupped to her mouth; 1.5-3.0 three white voice arcs pop from her mouth, drift +x 0.06 and
// shrink away (voice1 1.5-2.5, voice2 1.75-2.75, voice3 2.0-3.0); 2.6-4.6 the dog trots over to her (walk clip, x
// 1.02 -> 0.80, facing her); 4.6-5.0 the payoff: the dog's gesture-positive (blended, feet on the ground) and a gold
// burst pops above it (full 4.72-5.08, gone 5.25) while she throws both hands up (4.6-5.5); 5.7-6.1 she calls once more
// (hand to her mouth), 5.95-7.0 the same arcs fly again; 6.3-6.8 the dog turns round (270 -> 450), 6.8-7.5 it trots home
// (x 0.80 -> 1.02), 7.5-7.9 it turns back (450 -> 270); 7.9-8 Idle exactly as at the start, so the loop closes.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { createModel } from '../models.js';
import { TEEN, pop } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

const D = Math.PI / 180, TMP = new THREE.Vector3();
// the dog's keys as pure functions of v (the layout's numbers): x 1.02 -> 0.80 over 2.6-4.6 and back over 6.8-7.5,
// z 0.02 -> 0.10 and back, turn 270 -> 450 over 6.3-6.8 and 450 -> 270 over 7.5-7.9
const dogX = (v) => 1.02 - 0.22 * between(v, 2.6, 4.6) + 0.22 * between(v, 6.8, 7.5);
const dogZ = (v) => 0.02 + 0.08 * between(v, 2.6, 4.6) * (1 - between(v, 6.8, 7.5));
const dogTurn = (v) => 270 + 180 * between(v, 6.3, 6.8) * (1 - between(v, 7.5, 7.9));

function call2Scene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal2', TEEN * u);                            // a schoolkid, feet at (0.34, 0, 0.14)
  const dog = createModel('dog', { height: 0.5 * u }); dog.group.name = 'dog';
  // the voice arcs: three partial torus rings in the xy plane (from the seat they read as the ")))" of a sound icon),
  // 1.7 rad wide, spun -0.85 so they bulge toward the dog and their gap faces her mouth; in the air on purpose (flies)
  const arc = (R) => { const m = solidProp([[G.torus(R * u, 0.013 * u, 1.7, 0, 0, 0, -0.85), 0xffffff]], 0.9); m.userData.flies = true; return m; };
  const voice1 = arc(0.09), voice2 = arc(0.12), voice3 = arc(0.15);
  voice1.name = 'voice1'; voice2.name = 'voice2'; voice3.name = 'voice3';
  const sparkle = burst(u, { s: 0.20, color: 0xffe27a }); sparkle.name = 'sparkle';   // burst is already flies
  group.add(a.group, dog.group, voice1, voice2, voice3, sparkle);
  a.group.rotation.y = 40 * D;                                  // turned toward the dog, every frame's facing, whole loop
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing (every beat is 0 there)
      // the two call windows, one set of three meshes: each arc's amount is its first call plus its second, clamped
      const kArc = (a1, b1, a2, b2) => Math.min(1, inOut(v, a1, 0.25, b1, 0.3) + inOut(v, a2, 0.2, b2, 0.25));
      const k1 = kArc(1.5, 2.2, 5.95, 6.35), k2 = kArc(1.75, 2.45, 6.15, 6.55), k3 = kArc(2.0, 2.7, 6.35, 6.75);
      // the drift rides a LINEAR rise across each visible window, as the layout's keys do: k eases in over 0.25 s, so
      // k's own drift gives only 0.02u in the measured window (the goal needs ≥ 0.03, taken from the linear layout)
      const dA = (a1, b1, mid, a2, b2) => v < mid ? between(v, a1, b1) : between(v, a2, b2);
      const d1 = dA(1.5, 2.5, 4.2, 5.95, 6.6), d2 = dA(1.75, 2.75, 4.45, 6.15, 6.8), d3 = dA(2.0, 3.0, 4.68, 6.35, 7.0);
      pop(voice1, k1, B.maxX + (0.54 + 0.06 * d1) * u, floor + 0.56 * u, 0.20 * u);   // the voice travelling: +x 0.06
      pop(voice2, k2, B.maxX + (0.68 + 0.06 * d2) * u, floor + 0.53 * u, 0.14 * u);
      pop(voice3, k3, B.maxX + (0.82 + 0.06 * d3) * u, floor + 0.50 * u, 0.08 * u);
      // the joy burst above the dog's head: rises 4.6-4.72, full 4.72-5.08, gone by 5.25
      pop(sparkle, between(v, 4.6, 4.72) * (1 - between(v, 5.08, 5.25)), B.maxX + 0.80 * u, floor + 0.66 * u, 0.10 * u);
      // the girl: pose first, then her gestures. She touches nothing: no grip, no hold, nothing worn.
      a.pose('Idle', t);                                        // ALWAYS first, every frame, before any gesture
      a.group.position.set(B.maxX + 0.34 * u, floor, 0.14 * u);
      const kCall = inOut(v, 1.2, 0.3, 2.4, 0.3) + inOut(v, 5.7, 0.3, 6.6, 0.3);   // hand cupped to the mouth
      const kUp = inOut(v, 4.6, 0.3, 5.3, 0.4);                                   // both hands up at the payoff
      a.handTo('R', a.at('mouth', new THREE.Vector3(), 0.02, -0.01, 0.05), Math.min(1, kCall) * (1 - kUp));
      a.handTo('L', a.local(0.26, 0.78, 0.10), kUp, { out: 0.9, down: 0.4 });
      a.handTo('R', a.local(-0.26, 0.78, 0.10), kUp, { out: 0.9, down: 0.4 });
      // where she looks: the dog's body (0.3u above its feet), one long window so the head never snaps between windows;
      // the dog moves, so the point follows it every frame
      const lookAt = TMP.set(B.maxX + dogX(v) * u, floor + 0.30 * u, dogZ(v) * u);
      a.alive(v, { loop, look: lookAt, lookK: inOut(v, 0.4, 0.5, 7.4, 0.5) });
      // the dog: clips blended over ~0.3 s around each change (idle -> walk -> gesture-positive -> idle -> walk -> idle),
      // never switched in one frame; its feet stay on the ground the whole loop (the joy is the pose and her hands up)
      const jt = Math.max(0, v - 4.6);
      if (v < 2.6) dog.poseBlend('idle', t, 'walk', t, between(v, 2.45, 2.6));
      else if (v < 4.85) dog.poseBlend('walk', t, 'gesture-positive', jt, between(v, 4.6, 4.85));
      else if (v < 5.1) dog.poseBlend('gesture-positive', jt, 'idle', t, between(v, 4.9, 5.1));
      else if (v < 6.95) dog.poseBlend('idle', t, 'walk', t, between(v, 6.65, 6.95));
      else dog.poseBlend('walk', t, 'idle', t, between(v, 7.45, 7.75));
      dog.group.position.set(B.maxX + dogX(v) * u, floor, dogZ(v) * u);
      dog.group.rotation.y = dogTurn(v) * D;                    // 270 -> 450 -> 270
    },
  };
}

export const SCENES = { 'q-call2': call2Scene };