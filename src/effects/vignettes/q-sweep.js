// 掃除 (plan 041, card w1399790): a man sweeps a little heap of dust into a dustpan with a broom in BOTH hands, like a
// real person. Loop 8 s: 0-1.0 Idle, the broom at rest (handle 55° off the floor, leaning away from the learner and a
// little toward him), the bristles' front edge just right of the heap; 1.0-5.0 four strokes, one a second: 0.55 s pushing
// the bristles 0.18u left along the floor (centres 0.58→0.40, 0.54→0.36, 0.50→0.32, 0.46→0.28), then 0.45 s lifting them
// 0.03u and bringing them 0.14u right to start the next one; with each push he leans into it and turns his chest toward
// it, easing back on the return and stepping a little. The dust moves only when the bristles' front edge reaches it: each
// lump lies still until the edge gets to it, is pushed just ahead of the edge, and stays put when the bristles lift and
// come back; a lump pushed past the pan's open edge (x 0.31) rides up onto the pan, and after the fourth push most lumps
// are on it. 5.3-5.6 the lumps on the pan sink into it; 5.4-7.0 he stands the broom up beside him, turning his whole body
// a little with the lift (the body works with the hands) and nodding pleased, a small sparkle over the clean floor at
// 5.6; 7.0-8.0 the broom comes back to its start pose (lifted, not dragging) and
// the heap grows back in place (7.2-7.8), so the loop ends where it started.
import * as THREE from 'three';
import { acts, bump, rand } from './timeline.js';
import { smooth } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many, burst } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { pop, ADULT } from './q-common.js';

const UPV = new THREE.Vector3(0, 1, 0);
const HD = new THREE.Vector2(0.35, -0.94).normalize();   // the handle's lean: mostly away from the learner (-z), a little toward the man (+x)
const YAW = -1.05, BX = 0.62;                            // the man: three-quarters to the learner, feet about x 0.62 (the plan allows 0.6-0.7)
const FQ = new THREE.Quaternion().setFromAxisAngle(UPV, YAW).invert();     // the man's frame: the broom hangs on him, so it
                                            // reads as held (and the scan then counts only his hands against it) while it is
                                            // placed in world x, y, z; it is set again every frame, turned with him when he
                                            // turns his body while he stands the broom up
const W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3(), OFF = new THREE.Vector3();
const CZ = 0.25;                                          // the bristles, the dust and the pan all play along z 0.25

function sweepScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, Z = (z) => z * u;
  const man = actor('guy2', ADULT * u);
  // the broom: one group hung on the man; a light-wood handle whose own y axis is along its length, and a straw block of
  // bristles at its bottom (0.22 across the sweep, its bottom edge on the floor while it pushes). The handle is thinner
  // than the plan's 0.012u radius (0.008-0.010): at 0.012 the fists' skin points fall inside it and the scan calls the
  // hands passing through it (plan 037 found the same and thinned it)
  const broom = new THREE.Group(); broom.name = 'broom';
  const handle = solidProp([[G.cyl(0.008 * u, 0.010 * u, 0.62 * u, 0, 0.31 * u, 0), 0xc8a070]], 0.3);
  handle.name = 'handle'; handle.position.set(0, 0.07 * u, 0);   // its bottom sits in the bristles' top, on the floor line
  const bristles = solidProp([[G.box(0.07 * u, 0.07 * u, 0.22 * u, 0, 0.035 * u, 0), 0xd8b040]], 0.35);
  bristles.name = 'bristles';
  broom.add(handle, bristles);
  man.group.add(broom);
  // the dust: 18 small grey lumps in a little heap on the floor (x 0.36-0.50, z 0.18-0.32), each at a fixed rand spot;
  // the heap itself is one named group so the sweep can be measured
  const dust = new THREE.Group(); dust.name = 'dust';
  const lumps = many([[G.sphere(0.019 * u, 0, 0, 0, 1, 0.72, 1), 0x8a8070]], 18, 0.5); dust.add(lumps);
  const x0 = [], z0 = [];
  for (let i = 0; i < 18; i++) { x0.push(0.36 + rand(i, 0) * 0.14); z0.push(0.18 + rand(i, 1) * 0.14); }
  // the dustpan: a blue plate 0.22 x 0.18 tilted 20° toward the learner so its inside shows, a low back wall at the
  // far (-x) side and a short handle; its open edge faces the man (+x); it never moves
  const dustpan = solidProp([
    [G.box(0.22 * u, 0.012 * u, 0.18 * u), 0x3070c0],
    [G.box(0.012 * u, 0.08 * u, 0.18 * u, -0.104 * u, 0.04 * u), 0x3070c0],
    [G.box(0.09 * u, 0.014 * u, 0.05 * u, -0.16 * u, 0.02 * u), 0x3070c0],
  ], 0.35);
  dustpan.name = 'dustpan';
  dustpan.rotation.x = 0.35;
  dustpan.position.set(X(0.2), floor + 0.037 * u, Z(CZ));
  // the sparkle over the clean floor at 5.6
  const spark = burst(u, { s: 0.14, n: 6 });
  group.add(man.group, dust, dustpan, spark);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      // the broom's pose: four strokes 1.0-5.0 (push 0.55 s, lift and come back 0.45 s), held 5.0-5.4, stood up beside
      // him 5.4-7.0, and back to its start 7.0-8.0, lifted so it does not drag; with each push the man leans in (lean)
      // and steps a little (stepS), easing back on the return and standing back up with the broom
      let cx = 0.56, e = 55, lift = 0, lean = 0, carry = 0, stepS = 0;
      if (v >= 1 && v < 5) {
        const k = Math.min(3, Math.floor(v - 1)), ph = v - 1 - k, S = 0.58 - 0.04 * k;
        if (ph < 0.55) { const p = smooth(ph / 0.55); cx = S - 0.18 * p; lean = p; stepS = k; }
        else { const r = smooth((ph - 0.55) / 0.45); cx = S - 0.18 + 0.14 * r; lift = 0.03 * Math.sin(Math.PI * (ph - 0.55) / 0.45); lean = 1 - r; stepS = k + r; }
      } else if (v >= 5) {
        cx = 0.4;
        if (v >= 5.4 && v < 7) { const s = smooth(between(v, 5.4, 7)); cx = 0.4 + 0.34 * s; e = 55 + 13 * s; lift = 0.03 * Math.sin(Math.PI * s); carry = s; }
        else if (v >= 7) { const s = smooth(between(v, 7, 8)); cx = 0.74 - 0.18 * s; e = 68 - 13 * s; lift = 0.03 * Math.sin(Math.PI * s); carry = 1 - s; }
      }
      const E = e * Math.PI / 180, dx = Math.cos(E) * HD.x, dy = Math.sin(E), dz = Math.cos(E) * HD.y;
      // the man: Idle, feet planted (a step with each stroke), a slight hunch of his own so his short arms reach the
      // handle, leaning and turning his chest into each push and easing back on the return (the body works with the hands)
      man.pose('Idle', t);
      let bx = BX - 0.01 * stepS;
      if (v >= 5.4) bx += 0.048 * (v < 7 ? smooth(between(v, 5.4, 7)) : 1 - smooth(between(v, 7, 8)));
      man.group.position.set(X(bx), floor, Z(0.05));
      man.group.rotation.y = YAW + 0.26 * carry;         // he turns his whole body a little while he lifts the broom, so the
      FQ.setFromAxisAngle(UPV, YAW + 0.26 * carry).invert();   // body works with the hands (the broom keeps its world place)
      man.bow(0.35 + 0.4 * lean);
      man.turn('Torso', 0, -0.3 * lean, 0);
      man.nod(bump(v, 6.1, 0.8), t);
      // the broom: hung on the man at its world place (the bristles' bottom edge on the floor, +lift), the handle's own
      // y axis along its slant; both hands on it every frame: the right near its top (0.5u up), the left lower (0.34u
      // up). The palms rest against the handle from where his chest is (r = 0.012u, more than its 0.010u radius: never
      // round it, never inside); one grip() call leaves the fist's middle a centimetre or two off the handle (the twist
      // turns it about its own forearm), so the aim is repeated and the palm settles against it (plan 037: the gap then
      // stays under 0.015u at every moment)
      broom.quaternion.copy(FQ);
      broom.position.copy(OFF.set(X(cx) - X(bx), lift * u, Z(CZ - 0.05)).applyQuaternion(FQ));
      handle.quaternion.setFromUnitVectors(UPV, W.set(dx, dy, dz));
      const hy = floor + (0.07 + lift) * u, chest = man.at('chest', W2);
      const hold = (side, s) => {
        // the grip point in the kanji's frame, then into world (the card's own place in the scene): grip() aims in world
        const p = group.localToWorld(W.set(X(cx + s * dx), hy + s * dy * u, Z(CZ + s * dz)));
        W3.set(p.x - chest.x, 0, p.z - chest.z).normalize();   // the palm faces the handle from where his chest is
        man.grip(side, p, W3, 0.012 * u, 1);
      };
      for (let i = 0; i < 3; i++) { hold('R', 0.5); hold('L', 0.34); }
      // the dust: each lump lies where it lies until the bristles' front edge (cx - 0.035) reaches it, then is pushed
      // along just ahead of the edge (the leftmost reach so far: it stays when the bristles lift and come back); past
      // the pan's open edge it rides up onto the tilted plate; the pan's lumps sink 5.3-5.6, the edge walks back 6.4-7.1
      // while they are invisible, and the heap grows back in place 7.2-7.8, so no lump ever teleports
      let m = 0.525;
      for (let k = 0; k < 4 && v >= 1.55 + k; k++) m = Math.min(m, 0.365 - 0.04 * k);
      if (v >= 1 && v < 5 && (v - 1) % 1 < 0.55) m = Math.min(m, cx - 0.035);
      if (v >= 6.4) m += (0.525 - m) * between(v, 6.4, 7.1);
      for (let i = 0; i < 18; i++) {
        // a lump past the pan's open edge rides up onto the tilted plate: its rest height follows the plate's surface
        const px = Math.min(x0[i], m - 0.023), ride = smooth(Math.min(1, Math.max(0, (0.33 - px) / 0.03)));
        const py = 0.0137 + ride * (0.0426 - (z0[i] - CZ) * 0.342);
        const s = v < 5.3 ? 1 : v < 7 ? 1 - between(v, 5.3, 5.6) : between(v, 7.2, 7.8);
        lumps.set(i, X(px), floor + py * u, Z(z0[i]), s, 0, rand(i, 2) * 6);
      }
      // (a many() pool keeps its instanced bounding box from the first frame it is measured in: keep it fresh, or the seat
      // check looks for the heap where it lay at the start, not where it is)
      lumps.commit(); lumps.boundingBox = null;
      pop(spark, bump(v, 5.6, 0.9), X(0.38), floor + 0.12 * u, Z(CZ));
    },
  };
}

export const SCENES = { 'q-sweep': sweepScene };