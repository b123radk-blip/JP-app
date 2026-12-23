// ギター guitar (w1042820): an acoustic guitar slantwise in a warm dark room, lit from the upper left. A right hand with a
// pick strums it: down (0.8), up (1.9), down (3.0); each string starts to swing as the pick reaches it and slowly calms.
// From 3.5 to 4.4 the hand moves off to rest its fingers on the body, and until 7.0 the whole guitar is seen ringing;
// then the hand goes back over the strings. Loop 8 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { guitar, strings, pick, light, uni, stringX, stringZ, HOLE, TOP } from './q-guitar-strum-parts.js';

const LOOP = 8, TAU = Math.PI * 2;
const PICK_Y = HOLE - 0.005, FAR = 0.098;
const STROKES = [[0.8, 0.42, 1], [1.9, 0.42, -1], [3.0, 0.42, 1]];       // [start, length, +1 down (bass to treble)]
const HZ = [33, 39, 45, 51, 57, 63].map((n) => n / LOOP);                  // whole swings in a loop: low slow, high quick
const AMP = [0.0165, 0.015, 0.0132, 0.0115, 0.01, 0.0086];
const smooth = (k) => k * k * (3 - 2 * k), unsmooth = (y) => 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3);
// when each stroke reaches each string
const HITS = [...Array(6)].map((_, i) => STROKES.map(([t0, len, dir]) => {
  const x = stringX(i, PICK_Y), from = dir * FAR; return t0 + len * unsmooth((from - x) / (2 * from));
}));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = light(u); group.add(room.pool, room.beam);
  room.pool.position.copy(L(0.79, 0.6, -0.32)); room.beam.position.copy(L(0.52, 0.72, -0.26)); room.beam.rotation.z = 0.62;
  const gtr = guitar(), str = strings(), plec = pick(); gtr.add(str.group, plec); group.add(gtr);
  gtr.position.copy(L(1.19, 0.21, 0)); gtr.rotation.set(-0.05, -0.2, 0.82, 'YXZ'); gtr.scale.setScalar(u * 1.12);
  const hand = realHand(1, { side: 'R', size: 0.27, skin: 'warm', sleeve: 0x2c2a30, cuff: 0x45424a, arm: 0.42, glow: 0.1 }); gtr.add(hand.group);
  const inv = gtr.quaternion.clone().invert(), dir = (x, y, z) => new THREE.Vector3(x, y, z).normalize().applyQuaternion(inv);   // a direction as the viewer sees it
  const F1 = dir(-0.85, 0.3, -0.42), P1 = dir(-0.25, -0.75, -0.6), F2 = dir(-0.86, 0.42, -0.3), P2 = dir(-0.1, -0.2, -0.97), E = dir(0.8, -0.48, 0.36);
  const TIP = new THREE.Vector3(-0.2, -0.05, -1).normalize(), face = new THREE.Vector3(0.45, 0.85, -0.14).normalize();
  const Y = TIP.clone().negate(), Z = face.clone().addScaledVector(Y, -face.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  const pickQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const flatQ = new THREE.Quaternion();
  const at = new THREE.Vector3(), w1 = new THREE.Vector3(), w2 = new THREE.Vector3(), f = new THREE.Vector3(), p = new THREE.Vector3(), tip = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the pick: across the strings (x) and how far it is lifted off them
    let x = FAR, lift = 0.022;
    for (const [t0, len, d] of STROKES) {
      if (v >= t0) x = d * FAR * (1 - 2 * smooth(between(v, t0, t0 + len)));
      lift -= 0.022 * inOut(v, t0 - 0.2, 0.2, t0 + len, 0.22);
    }
    const rest = inOut(v, 3.55, 0.9, 6.9, 1.0);
    if (v > 6.9) x = lerp(-FAR, FAR, smooth(between(v, 6.9, 7.9)));
    // the two places of the hand: picking over the sound hole, and resting on the lower bout
    const K = smooth(rest), arc = Math.sin(Math.PI * K) * 0.05;
    tip.set(x, PICK_Y, stringZ(PICK_Y) - 0.004 + Math.max(0, lift) + 0.004 * bump(v, 0.25, 0.4));
    hand.pose(hand.pinch(0.004));
    hand.place({ at: at.copy(tip).addScaledVector(TIP, -0.03), by: 'pinch', fingers: F1, palm: P1 }); w1.copy(hand.point('wrist'));
    hand.pose(hand.pinch(0.004), 'flat', 0.8 * K);
    hand.place({ at: at.set(0.175, 0.115, TOP + 0.034), by: 'palm', fingers: F2, palm: P2 }); w2.copy(hand.point('wrist'));
    w1.lerp(w2, K); w1.z += arc;
    f.copy(F1).lerp(F2, K).normalize(); p.copy(P1).lerp(P2, K).normalize();
    hand.place({ at: w1, by: 'wrist', fingers: f, palm: p, elbow: at.copy(w1).addScaledVector(E, 0.45) });
    at.copy(hand.point('thumb')); at.x += 0.006; at.y -= 0.022; at.z -= 0.011;   // resting, the pick lies flat under the thumb
    plec.position.copy(hand.point('pinch')).addScaledVector(TIP, 0.03).lerp(at, K); plec.quaternion.copy(pickQ).slerp(flatQ, K);
    // the strings: each swings from the moment the pick reaches it (the last chord still rings into the next loop)
    let ring = 0;
    for (let i = 0; i < 6; i++) {
      let since = v + LOOP - HITS[i][2], before = 1;
      for (let s = 0; s < 3; s++) if (v >= HITS[i][s]) since = v - HITS[i][s];
      // the swing that was already there carries over while the new one builds up
      for (let s = 0; s < 3; s++) if (v >= HITS[i][s]) before = s === 0 ? v + LOOP - HITS[i][2] : v - HITS[i][s - 1];
      const fresh = smooth(Math.min(1, since / 0.09)), env = (a) => Math.exp(-a / 4.2);
      const a = 1.2 * AMP[i] * lerp(before === 1 && v < HITS[i][0] ? env(since) : env(before), env(since), fresh);
      str.amp[i] = a; str.off[i] = a * 0.85 * Math.cos(TAU * HZ[i] * v + i * 1.7);
      ring += a / AMP[i] / 7.2;
    }
    uni.uRing.value = ring; uni.uTime.value = v;
  } };
}
export const SCENES = { 'q-guitar-strum': make };
