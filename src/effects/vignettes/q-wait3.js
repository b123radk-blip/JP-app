// 待つ (plan 091b): a shiba waits at the bus stop until the red bus pulls up. Beats (loop 7 s; while the strokes draw
// the scene shows its v = 0 state): 0-0.8 the dog stands by the sign, idle; 0.8-2.8 the wait — its body eases toward
// the road (turn 0 -> 12° by 2.0 -> 6° by 2.8), the road stays empty; 2.8-4.2 the bus (library object bus2, hidden
// off-picture until 2.6) pulls in from the right, decelerating, stopping with its middle at x 0.95 behind the dog's
// line, front toward -x the way it drove in; 4.2 the payoff — 4.35-4.9 the dog darts up to it, two excited dashes
// along the ground (x +0.11 by 4.52 and back by 4.64, +0.10 by 4.76 and back by 4.88, each eased with a bump; the
// feet stay on the ground, no leap); 4.9-5.8 dog and stopped bus stand; 5.8-6.8 the bus eases back out the way it
// came (hidden again from 6.9); 6.8-7 the dog is idle looking down the road again, exactly as at t = 0: the loop
// closes. NOTE (report): the shiba has no 'gesture-positive' clip (that is the Kenney cube dog's) and no FistR bone,
// so a.alive no-ops on it — the clip stays 'Idle' the whole loop and the joy is the two dashes and the body turn.
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180, TMP = new THREE.Vector3();

function wait3Scene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const dog = actor('shiba', 0.45 * u); dog.group.name = 'shiba';
  // the bus-stop sign: a grey post, a blue disc facing the learner with a white bar across it
  const sign = solidProp([[G.cyl(0.02 * u, 0.026 * u, 0.52 * u, 0, 0.26 * u, 0), 0x8a8f98],
    [G.cyl(0.1 * u, 0.1 * u, 0.024 * u, 0, 0.55 * u, 0.012 * u, Math.PI / 2), 0x2a6adb],
    [G.box(0.12 * u, 0.03 * u, 0.028 * u, 0, 0.55 * u, 0.012 * u), 0xf4f6f8]], 0.4);
  sign.name = 'sign'; sign.position.set(B.maxX + 0.75 * u, floor, 0.06 * u);
  const busG = new THREE.Group(); busG.name = 'bus2';
  const bus = OBJECTS['bus2'](u * 0.75);
  for (const m of bus.children) m.userData.flies = true;            // the body box rides up on its wheels and the details mesh is mounted on the body: the box overlap is the object's design
  busG.add(bus);
  busG.userData.moves = 'its wheels drive it in and out';            // the vehicle moves by itself (realism)
  group.add(dog.group, sign, busG);
  const loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const T = timeline(v, { in: [2.8, 1.4, 'out'], out: [5.8, 1.0, 'in'] });
      // the dog: pose first (its real clip, docs/MODELS.md), then the wait's lean and the payoff's two ground dashes
      dog.pose('Idle', t);                                           // ALWAYS first, every frame, before any gesture
      const turn = 12 * between(v, 0.8, 2.0) - 6 * between(v, 2.0, 2.8) - 6 * between(v, 2.8, 3.4);
      const dash = 0.11 * bump(v, 4.35, 0.29) + 0.1 * bump(v, 4.64, 0.24);
      dog.group.position.set(B.maxX + (0.4 + dash) * u, floor, 0.16 * u);
      dog.group.rotation.y = turn * D;
      // what it watches: the empty road until 3.0, the stopped bus after (a.alive no-ops on the shiba: no FistR bone)
      const look = v < 3.1 ? TMP.set(B.maxX + 1.8 * u, floor + 0.22 * u, -0.18 * u) : TMP.set(B.maxX + 0.95 * u, floor + 0.25 * u, -0.18 * u);
      dog.alive(v, { loop, look, lookK: inOut(v, 0.8, 0.5, 3.0, 0.4) + inOut(v, 3.2, 0.5, 5.8, 0.4) });
      // the bus: hidden off-picture until 2.6, pulls in decelerating, waits at the stop, eases back out (hidden 6.9)
      const busX = 2.3 - 1.35 * (T.in - T.out);
      busG.visible = !pre && v > 2.6 && v < 6.9;
      busG.position.set(B.maxX + busX * u, floor, -0.18 * u);
      busG.rotation.y = Math.PI;
    },
  };
}

export const SCENES = { 'q-wait3': wait3Scene };