// 掃除 (plans/qwen/queue/039-souji-sweep-qwen4-touches.md, card w1399790): a man sweeps a little pile of dust across the
// floor into a dustpan with a broom held in both hands. Loop 8 s: 0-1.0 Idle, the broom at rest, its bristles on the floor
// just right of the dust; 1.0-5.0 four pushes, one a second (the first 0.6 s pushes the bristles along the floor toward the
// pan, -x, the heap sliding with them, then 0.35 s lifting the bristles and setting them down again just right of the
// heap), while he leans into each push, the last of the heap sliding on into the pan at 4.6-5.0; 5.0-5.4 the dust sinks
// into the pan; 5.4-7.0 he stands the broom up beside him, both hands still on it, and nods pleased, a sparkle over the
// clean floor at 5.6; 6.4-8.0 the broom back to its rest pose and the heap growing back where it started (7.2-7.8), so the
// loop ends where it began.
import * as THREE from 'three';
import { acts, timeline, lerp, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many, burst } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { ADULT, pop } from './q-common.js';

const UPV = new THREE.Vector3(0, 1, 0);
// the handle: up, back toward the man and away from the learner (70° off the floor, leaning mostly in z: his arm only
// reaches 0.28u, so the bristles stay almost under his hands and the sweep happens along x)
const DIR = new THREE.Vector3(0.02, 0.94, -0.34).normalize(), DIRU = new THREE.Vector3(0.02, 0.999, -0.05).normalize();
const PUSH = [1.0, 2.0, 3.0, 4.0], GO = [0.10, 0.025, 0.025, 0.02];   // the four pushes: when each starts, how far it moves the broom
const HX0 = 0.575, HZ = 0.24, SR = 0.44, SL = 0.32, SLIDE = 0.05;     // the bristles at rest, the sweep line's z, the two grip points, the last of the dust sliding into the pan on its own
const YAW = -1.05, MX = 0.61, MZ = 0.06;                     // the man: where he stands and which way he is turned
const W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3(), W5 = new THREE.Vector3(), OFF = new THREE.Vector3();
const FRAME = new THREE.Quaternion().setFromAxisAngle(UPV, YAW).invert();   // the man's frame: the broom hangs on him, so its own
                                                                 // placement is this rotation's inverse (its handle stays in
                                                                 // the scene's x, y, z)

function sweep(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, Z = (z) => z * u;
  const man = actor('guy2', ADULT * u);
  // the broom: the group's pivot is the bristles' bottom on the floor, hung on the man (so it reads as held); the handle
  // leans up out of the bristles toward him. The handle is thinner than the plan's 0.012u radius (0.008 - 0.010): at
  // 0.012 the fists' last few skin points fall inside it and the whole-loop scan calls the hands passing through it
  const broom = new THREE.Group(); broom.name = 'broom';
  const stick = new THREE.Group(), handle = solidProp([[G.cyl(0.008 * u, 0.010 * u, 0.62 * u, 0, 0.31 * u, 0), 0xc8a070]], 0.3);
  handle.name = 'handle'; stick.add(handle); stick.position.set(0, 0.04 * u, 0);
  const bristles = solidProp([[G.box(0.07 * u, 0.07 * u, 0.22 * u, 0, 0.035 * u, 0), 0xd8b040]], 0.35); bristles.name = 'bristles';
  broom.add(stick, bristles); man.group.add(broom);
  // the dustpan: a flat plate, its open edge toward the man (+x), a low back wall and a short handle behind it
  const dustpan = solidProp([
    [G.box(0.22 * u, 0.014 * u, 0.18 * u), 0x3070c0],
    [G.box(0.014 * u, 0.08 * u, 0.18 * u, -0.103 * u, 0.04 * u, 0), 0x3070c0],
    [G.cyl(0.011 * u, 0.011 * u, 0.07 * u, -0.145 * u, 0.075 * u, 0, 0, 0, Math.PI / 2), 0x2a5aa0],
  ], 0.4);
  dustpan.name = 'dustpan'; dustpan.rotation.x = 0.35; dustpan.position.set(X(0.26), floor + 0.035 * u, Z(0.27));
  // the dust: 18 grey lumps in a little heap, the heap itself one named group so the sweep can be measured
  const dust = new THREE.Group(); dust.name = 'dust';
  const lumps = many([[G.sphere(0.03 * u, 0, 0, 0, 1, 0.7, 1), 0x8a8070]], 18, 0.4); dust.add(lumps);
  const sparkle = burst(u, { s: 0.14, n: 6, color: 0xffe060 });
  group.add(man.group, dustpan, dust, sparkle);
  const loop = 8, grip = (s, d, hy, hx, hz, out) => out.set(X(hx) + d.x * s * u, floor + hy + (0.04 + d.y * s) * u, Z(hz) + d.z * s * u);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      // the broom stood up beside him (5.4-6.2), back down and carried to where it started (6.4-7.1), and the heap grows
      // back at the start (7.2-7.8), so the loop closes on its first frame
      const T = timeline(v, { up: [5.4, 0.8], down: [6.4, 0.7] }), back = between(v, 6.4, 7.1), grow = between(v, 7.2, 7.8);
      // the sweep: through each push the bristles move GO further left and the heap slides with them; between them they lift
      let adv = 0, lift = 0, lean = 0;
      for (let i = 0; i < 4; i++) {
        const e = between(v, PUSH[i], PUSH[i] + 0.6), r = between(v, PUSH[i] + 0.6, PUSH[i] + 0.95);
        adv += GO[i] * e; lift += 0.03 * Math.sin(Math.PI * r);
        lean = Math.max(lean, between(v, PUSH[i], PUSH[i] + 0.3) * (1 - between(v, PUSH[i] + 0.75, PUSH[i] + 1.0)));
      }
      const stand = T.up * (1 - T.down), size = Math.max(1e-3, 1 - between(v, 5.0, 5.4) + grow), slide = between(v, 4.6, 5.0) * SLIDE;
      // the broom: at rest and through the pushes on the floor, then stood up beside him (bristles a little off the floor)
      const d = W.copy(DIR).lerp(DIRU, stand).normalize(), hx = HX0 - adv * (1 - back) + 0.2 * stand, hz = HZ - stand * 0.05, hy = (lift + stand * 0.06) * u;
      broom.quaternion.copy(FRAME); broom.position.copy(OFF.set(X(hx) - X(MX), hy, Z(hz) - Z(MZ)).applyQuaternion(FRAME));
      stick.quaternion.setFromUnitVectors(UPV, d);
      man.pose('Idle', t);
      man.group.position.set(X(MX), floor, Z(MZ)); man.group.rotation.y = YAW;
      man.bow(0.3 + 0.4 * lean + 0.1 * stand); man.nod(between(v, 5.8, 6.1) * (1 - between(v, 6.4, 6.7)), t);
      // the right hand near the top of the handle, the left one lower down the same pole, both holding it while he
      // stands it up and nods at the clean floor
      const mp = man.group.position, to = (p) => W3.set(p.x - mp.x, 0, p.z - mp.z).normalize();   // each fist comes from where the man stands
      const PR = group.localToWorld(grip(SR, d, hy, hx, hz, W2)), PL = group.localToWorld(grip(SL, d, hy, hx, hz, W5));
      // both fists on the handle every frame. One grip() call aims the wrist twice and then twists the fist about its own
      // forearm, which turns the fist's middle off the handle, leaving the palm a centimetre or two away: the aim is
      // repeated so the fist's middle settles on the handle and the palm rests against it (the gap the seat tool measures
      // is then under 0.015u at every moment, and no skin point is inside the handle)
      for (let i = 0; i < 3; i++) {
        man.grip('R', PR, to(PR), 0.012 * u, 1);
        man.grip('L', PL, to(PL), 0.012 * u, 1);
      }
      // the dust: the heap (its lumps at fixed spots, from rand) sliding left with the bristles, the last of it sliding on
      // into the pan (4.6-5.0), sinking in at 5.0-5.4 and growing back where it started at 7.2-7.8, so the loop closes
      dust.position.set(X(lerp(HX0 - adv - slide - 0.115, HX0 - 0.115, back)), floor, Z(HZ + 0.01));   // the heap follows the bristles' advance, not the broom it stops touching
      for (let i = 0; i < 18; i++) lumps.set(i, (rand(i, 0) - 0.5) * 0.1, (0.021 + rand(i, 2) * 0.014) * u, (rand(i, 1) - 0.5) * 0.09, size);
      lumps.commit();
      pop(sparkle, between(v, 5.6, 5.85) * (1 - between(v, 6.0, 6.4)) * 1.1, X(0.28), floor + 0.14 * u, Z(HZ + 0.03));
    },
  };
}

export const SCENES = { 'q-sweep': sweep };