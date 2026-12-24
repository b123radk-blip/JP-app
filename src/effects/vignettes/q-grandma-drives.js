// 運転 driving (w1172830): over the shoulder of grandmother in her old open sports car, on a coast road. Two gloved
// hands hold the wooden wheel at ten to two. A left bend (0.8 s): the wheel turns, the road swings. The left hand drops
// to the pink knitted gear knob (2.7 s), pulls, the needle jumps and the land flies. A slow tractor is overtaken with a
// tiny two-finger wave (4.8 s). Then a long right bend, hand over hand (5.6 s), held until 8.8 s; straight again at 10.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { road, car, wheel, dog, tractor, glove, HY, HC, VX, ROAD } from './q-grandma-drives-parts.js';

const LOOP = 10, C = [0.73, 0.37, 0.14], R = 0.25, TILT = 0.3, TAU = Math.PI * 2;
// values over the loop: [second, value] pairs, eased between
const track = (keys, v) => {
  let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
  const [a, x] = keys[i], [b, y] = keys[i + 1];
  return lerp(x, y, EASE.smooth(between(v, a, b)));
};
const STEER = [[0, 0], [0.7, 0], [1.6, 0.75], [2.1, 0.75], [2.9, 0], [4.1, 0], [4.6, -0.22], [5.1, 0], [5.5, 0], [6.6, -1.15], [8.7, -1.15], [9.8, 0], [10, 0]];
const LEFT = [[0, 150], [0.7, 150], [1.6, 193], [2.1, 193], [2.9, 150], [4.1, 150], [4.6, 138], [5.1, 150], [5.5, 150], [6.6, 108], [8.7, 108], [9.8, 150], [10, 150]];
const RIGHT = [[0, 30], [0.7, 30], [1.6, 73], [2.1, 73], [2.9, 30], [4.1, 30], [4.6, 18], [5.1, 30], [5.5, 30], [6.0, -2], [6.6, 24], [8.7, 24], [9.8, 30], [10, 30]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const plan = new THREE.Group(); plan.name = 'car-view'; plan.position.copy(L(0, 0, 0)); plan.scale.setScalar(u); group.add(plan);
  const view = road(); view.position.z = -0.2; plan.add(view);
  const slow = tractor(); plan.add(slow);
  const body = car(); plan.add(body.group);
  const steer = wheel(); steer.group.position.set(...C); steer.group.rotation.x = -TILT; plan.add(steer.group);
  const pup = dog(); pup.group.position.set(1.17, 0.45, 0.03); plan.add(pup.group);
  const hands = ['L', 'R'].map((side, i) => {
    const h = realHand(u, { side, size: 0.27, skin: 'light', sleeve: 0x7d4a72, cuff: 0xf6f1e6, arm: 0.55 });
    glove(h, i); group.add(h.group); return h;
  });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const U = view.material.uniforms, sin = Math.sin(TILT), cos = Math.cos(TILT);

  // where a hand on the rim is, at angle phi (degrees), lifted `off` toward the driver
  function onRim(side, phi, off) {
    const a = phi * Math.PI / 180, out = V(Math.cos(a), Math.sin(a) * cos, -Math.sin(a) * sin);
    const s = side === 'L' ? -1 : 1;
    return {
      at: V(...C).addScaledVector(out, R + off * 0.3).add(V(0, 0, off)),
      fingers: V(-s * 0.12 - out.x * 0.28, 0.78 - out.y * 0.2, -0.62).normalize(),
      palm: out.clone().multiplyScalar(-0.75).add(V(0, -0.15, -0.65)).normalize(),
      elbow: V(s * (0.3 + 0.2 * Math.max(0, Math.sin(a) - 0.5)), -0.5, 0.22),
    };
  }
  function put(h, p) {
    const at = L(p.at.x, p.at.y, p.at.z);
    h.place({ at, by: p.by ?? 'grip', fingers: p.fingers, palm: p.palm });
    const wrist = h.point('wrist');
    h.place({ at, by: p.by ?? 'grip', fingers: p.fingers, palm: p.palm, elbow: wrist.add(p.elbow.clone().multiplyScalar(u)) });
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP * TAU;
    const turn = track(STEER, v);
    steer.spin.rotation.z = turn;
    // the land runs faster after the gear change (16 road units a loop, so it closes)
    const dist = 1.6 * (v - 0.55 * LOOP / TAU * (Math.sin(TAU * (v - 1.4) / LOOP) - Math.sin(-TAU * 1.4 / LOOP)));
    const lane = 0.6 * inOut(v, 3.9, 0.9, 5.3, 0.8), curve = -track(STEER, Math.min(LOOP, v + 0.15)) * 0.95;
    U.uDist.value = dist; U.uCurve.value = curve; U.uLane.value = lane; U.uPh.value = ph;

    // the tractor: ahead in our lane, then left behind on the left
    const d = lerp(3.4, 1.0, between(v, 3.3, 5.4));
    const x = 0.27 - lane + curve * 0.46 * (d - 1) * (d - 1) / d - ROAD / 2 + 0.02;
    const sx = VX + x / d, inside = EASE.smooth(between(sx, 0.27, 0.42));   // gone at the windscreen's left post
    slow.visible = v > 3.0 && v < 5.6 && inside > 0;
    slow.position.set(Math.max(0.3, sx), HY - HC / d, -0.19);
    slow.scale.setScalar(Math.max(0.001, between(v, 3.0, 3.5) * inside / d * 1.5));

    body.needles[1].rotation.z = 1.6 - 0.9 * between(v, 0, 1.2) * (1 - between(v, 9, 10)) - 2.2 * inOut(v, 3.3, 0.35, 8.6, 1.2) + 0.03 * Math.sin(ph * 23);
    body.needles[0].rotation.z = 0.9 - 1.3 * inOut(v, 3.3, 0.2, 3.5, 0.7) - 0.5 * inOut(v, 3.8, 0.8, 8.4, 1.2);
    body.needles[2].rotation.z = 0.4 + 0.08 * Math.sin(ph * 3);
    pup.head.rotation.set(0.2 * Math.sin(ph * 14), 0, 0.12 * Math.sin(ph * 7) - turn * 0.2);

    // left hand: on the rim, down to the knob, pulls it back, and up again
    const gear = inOut(v, 2.6, 0.55, 3.6, 0.55), pull = inOut(v, 3.2, 0.25, 3.65, 0.35);
    body.knob.position.set(0.335, 0.215 - 0.012 * pull, 0.29 + 0.035 * pull);
    const left = onRim('L', track(LEFT, v), 0);
    const knob = { at: V(body.knob.position.x, body.knob.position.y + 0.036, body.knob.position.z), fingers: V(0.2, 0.15, -1).normalize(), palm: V(0.1, -1, -0.15).normalize(), elbow: V(-0.42, -0.28, 0.42) };
    const lp = { at: left.at.lerp(knob.at, gear), fingers: left.fingers.lerp(knob.fingers, gear).normalize(), palm: left.palm.lerp(knob.palm, gear).normalize(), elbow: left.elbow.lerp(knob.elbow, gear) };
    lp.at.z += 0.07 * Math.sin(Math.PI * gear);
    const lg = hands[0];
    lg.pose(lg.grip(0.02 * u), lg.grip(0.046 * u), gear); put(lg, lp);

    // right hand: re-grips on the long bend, and waves two fingers
    const rg = hands[1], off = 0.07 * (inOut(v, 6.0, 0.3, 6.3, 0.3) + inOut(v, 9.0, 0.35, 9.35, 0.35));
    const wave = inOut(v, 4.55, 0.3, 5.35, 0.35), grip = rg.grip(0.02 * u), two = grip.slice();
    for (let i = 0; i < 6; i++) two[i] = i % 3 === 0 ? -0.25 + 0.16 * Math.sin((v - 4.55) * TAU * 2.2) : 0.05;
    rg.pose(grip, off > 0 ? 'relaxed' : two, off > 0 ? off / 0.07 : wave);
    const rp = onRim('R', track(RIGHT, v), off);
    rp.fingers.lerp(V(0.1, 0.95, -0.3), wave * 0.6).normalize();
    put(rg, rp);
  } };
}
export const SCENES = { 'q-grandma-drives': make };
