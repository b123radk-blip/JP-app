// 元気 (w1260720): bursting energy on a sunny lawn, one vigorous thing straight into the next. Loop 10 s:
// 0.1-3.2 fast rope jumps (six turns); 3.3-3.9 drops the rope on the grass; 4.0-5.5 three big star jumps, arms flung
// out; 5.55-8.7 sprints two laps with the shiba bounding behind; 8.75-9.7 scoops the rope up, back to the start.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { lawn, jumpRope } from './q-lively-parts.js';

const LOOP = 10, TURNS = 6, TAU = Math.PI * 2;
const HOME = [0.8, 0.1], YAW = -0.28, C = [0.8, -0.08], RX = 0.45, RZ = 0.2;   // the running circle; home is its front
// 0..1 with a short speeding up and slowing down, steady between
const run = (x, e = 0.14) => { const k = 1 / (1 - e); return x <= 0 ? 0 : x >= 1 ? 1 : x < e ? (k * x * x) / (2 * e) : x > 1 - e ? 1 - (k * (1 - x) ** 2) / (2 * e) : k * (x - e / 2); };
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const heading = (a) => Math.atan2(RX * Math.cos(a), 0.36 - RZ * Math.sin(a));                   // the way of travel, never turning its back

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const grass = lawn(u); grass.position.copy(L(0.8, 0, -0.04)); group.add(grass);
  const kid = toy(u, { age: 'child', hair: 'ponytail', outfit: 'tee', top: 0xff7a1f, bottom: 0x2456c8, shorts: true, shoes: 0xd8343a }); group.add(kid.group);
  const dog = toyDog(u, { collar: 0x2f8fe0 }); group.add(dog.group);
  const rope = jumpRope(u), home = new THREE.Group(); home.position.copy(L(HOME[0], 0, HOME[1])); home.rotation.y = YAW; home.add(rope.group); group.add(home);
  const hand = [new THREE.Vector3(), new THREE.Vector3()], floor = [1, -1].map((s) => new THREE.Vector3(s * 0.19 * u, 0.018 * u, 0.13 * u));
  const ground = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const spin = run(between(v, 0.05, 3.25), 0.1), phi = 0.65 + TAU * TURNS * spin, spinning = inOut(v, 0.05, 0.3, 2.95, 0.3);
    const down = inOut(v, 3.3, 0.4, 3.75, 0.4), up = inOut(v, 8.75, 0.4, 9.2, 0.45), crouch = Math.max(down, up);
    const laid = timeline(v, { put: [3.3, 0.4], take: [9.15, 0.45] }), flat = laid.put - laid.take;          // 1: the rope is on the grass
    const gone = timeline(v, { let: [3.72, 0.12], grab: [9.03, 0.12] }), free = gone.let - gone.grab;        // 1: the hands have left it

    // the star jumps: three in 1.5 s
    const j = between(v, 4.05, 5.55) * 3, f = j >= 3 ? 0 : j % 1, on = inOut(v, 4.05, 0.15, 5.45, 0.2);
    const air = on * Math.max(0, Math.sin(Math.PI * (f - 0.14) / 0.86)), dip = on * bump(f, 0, 0.14);
    // the sprint
    const s = run(between(v, 5.6, 8.65)), a = TAU * 2 * s, go = inOut(v, 5.45, 0.3, 8.45, 0.35);
    const s2 = run(between(v, 5.75, 8.85)), a2 = -Math.PI / 2 + TAU * 2 * s2 - 0.9 * Math.sin(Math.PI * s2), go2 = inOut(v, 5.65, 0.25, 8.65, 0.3);

    // the child
    const hopRope = spinning * Math.pow(Math.max(0, Math.cos(phi)), 2);
    const stride = v * 3.2;
    kid.reset(); kid.idle(t, LOOP);
    kid.group.position.copy(L(C[0] + RX * Math.sin(a), 0, C[1] + RZ * Math.cos(a)));
    kid.group.rotation.y = turn(YAW, heading(a), go);
    kid.face('happy', 1);
    kid.hop((0.085 * hopRope + 0.19 * air - 0.03 * dip - 0.13 * crouch + 0.045 * go * Math.abs(Math.sin(TAU * stride))) * u);
    kid.lean(0.85 * crouch + 0.3 * go, 0);
    kid.legs(stride, go);
    kid.look(0, 0.18 * air + 0.4 * crouch + 0.05 * hopRope);
    const holding = 1 - free;
    for (const [i, side, sx] of [[0, 'L', 1], [1, 'R', -1]]) {
      // holding the rope: hands out at the hips, wrists circling with it; reaching down for it: at the grass
      const wr = 0.022 * spinning;
      const hx = sx * 0.21, hy = 0.235 + 0.085 * hopRope - wr * Math.cos(phi), hz = 0.07 - wr * Math.sin(phi);
      const tgt = [hx * u, lerp(hy, 0.02, crouch) * u, lerp(hz, 0.15, crouch) * u];
      const hold = Math.max(crouch, 1 - inOut(v, 3.7, 0.3, 8.75, 0.3));
      if (hold > 0) kid.arm(side, tgt, hold);
      if (on > 0) kid.arm(side, [sx * lerp(0.2, 0.38, air) * u, (lerp(0.14, 0.52, air) + 0.19 * air) * u, 0.05 * u], on);
      if (go > 0) { const sw = Math.sin(TAU * stride) * sx; kid.arm(side, [sx * 0.17 * u, (0.27 + 0.07 * sw) * u, (0.02 - 0.15 * sw) * u], go); }
    }

    // the rope: through both hands, over the head and under the feet; or lying on the grass
    kid.handPos('L', hand[0]); kid.handPos('R', hand[1]);
    hand.forEach((h, i) => h.lerp(floor[i], free));
    const [l, r] = hand, c = (1 - Math.cos(phi)) / 2;
    rope.set((q, out) => {
      const bow = Math.pow(Math.sin(Math.PI * q), 0.42), y0 = lerp(l.y, r.y, q), z0 = lerp(l.z, r.z, q);
      const rad = lerp(Math.max(0.02 * u, y0 - 0.012 * u), 0.86 * u + 0.085 * u * hopRope - y0, c);
      const x = lerp(l.x, r.x, q) + Math.sin(TAU * q) * 0.075 * u * holding;
      out.set(x, Math.max(0.012 * u, y0 - rad * bow * Math.cos(phi)), z0 - rad * bow * Math.sin(phi));
      if (flat > 0) out.lerp(ground.set(x + Math.sin(TAU * q) * 0.04 * u, lerp(y0, 0.022 * u, Math.min(1, bow * 1.6)), z0 - (0.27 * bow + 0.025 * Math.sin(TAU * 2 * q)) * u), flat);
    });

    // the dog: hops along beside, then bounds after the child
    const beat = v < 3.3 ? 3 : v < 5.55 ? 3 : 0, joy = inOut(v, 0.2, 0.2, 3.1, 0.2) + inOut(v, 3.9, 0.2, 5.4, 0.2) + inOut(v, 8.9, 0.2, 9.6, 0.25);
    const bound = go2 * Math.abs(Math.sin(Math.PI * 2.6 * v));
    dog.reset(); dog.idle(t, LOOP);
    dog.group.position.copy(L(C[0] + RX * Math.sin(a2), 0, C[1] + RZ * Math.cos(a2)));
    dog.group.rotation.y = turn(0.35 * (1 - go2), heading(a2), go2);
    dog.hop((0.05 * joy * Math.abs(Math.sin(Math.PI * (beat || 2.5) * v * 0.8)) + 0.085 * bound) * u);
    dog.walk(v * 2.6, go2); dog.wag(v * 4, 1); dog.face('happy', 1);
    dog.look(0.25 * (1 - go2), 0.12 * (1 - go2));
  } };
}
export const SCENES = { 'q-lively': make };
