// どんな "what kind of" (w1009330): a park meadow. Five very different dogs sit in a row facing us. A man walks behind
// the row and bends to each, and each answers in its own way: the tiny one hops (0.6), the long one rolls over (1.7),
// the shaggy one shakes (2.8), the tall one crosses its paws (3.9), the round one bounces (5.0). The dog lady opens
// her hand along the row (6.2): what kind? He stands back, finger on his chin, and looks from dog to dog (6.3 - 9.0),
// then walks back to the start. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { shadow, mat, solid } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';
import { stroll, tinyDog, longDog, shaggyDog, tallDog, cloudDog } from './q-what-kind-dog-parts.js';

const LOOP = 10, X = [0.23, 0.55, 0.86, 1.09, 1.32], Z = 0.17, AT = [0.55, 1.65, 2.75, 3.85, 4.95];
const gy = (z) => (0.2 - z) * 0.2;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  // the meadow: a soft mound leaning to us, tufts and daisies, round trees behind
  const lawn = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1), new THREE.MeshStandardMaterial({ color: 0x5f9a3c, roughness: 0.95 }));
  lawn.name = 'lawn'; lawn.scale.set(0.75 * u, 0.02 * u, 0.43 * u); lawn.rotation.x = Math.atan(0.2); lawn.position.copy(L(0.86, gy(-0.03) - 0.014, -0.03)); group.add(lawn);
  const tuft = many([[G.cone(0.007 * u, 0.04 * u, 0, 0.018 * u), 0x7fb84a], [G.cone(0.006 * u, 0.03 * u, 0.012 * u, 0.012 * u), 0x6aa63e], [G.cone(0.006 * u, 0.028 * u, -0.012 * u, 0.012 * u), 0x8cc456]], 90, 0.3);
  const daisy = many([[G.sphere(0.012 * u, 0, 0.01 * u, 0, 1, 0.45, 1), 0xfffaf0], [G.sphere(0.005 * u, 0, 0.016 * u, 0), 0xf6c231]], 26, 0.4);
  for (const [d, n, s] of [[tuft, 90, 1], [daisy, 26, 2]]) {
    for (let i = 0; i < n; i++) { const a = rand(i, s) * 6.283, r = Math.sqrt(rand(i, s + 9)) * 0.95, x = 0.86 + Math.cos(a) * r * 0.72, z = -0.03 + Math.sin(a) * r * 0.4, p = L(x, gy(z) - 0.004, z); d.set(i, p.x, p.y, p.z, 0.8 + 0.5 * rand(i, s + 3)); }
    d.commit(); group.add(d);
  }
  const trees = [];
  for (const [x, y, r, c] of [[0.48, 0.34, 0.14, 0x3f7d46], [0.66, 0.29, 0.11, 0x56964a], [1.2, 0.4, 0.17, 0x3f7d46], [1.43, 0.3, 0.13, 0x56964a], [0.93, 0.2, 0.12, 0x68a650]]) {
    trees.push([G.cyl(0.018, 0.026, y, x, y / 2, 0), 0x7a5535], [ball(r, x, y + r * 0.4, 0, 1, 0.92, 0.6, 20), c]);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; trees.push([ball(r * 0.42, x + Math.cos(a) * r * 0.8, y + r * 0.4 + Math.sin(a) * r * 0.72, 0.02, 1, 1, 0.7, 10), c]); }
  }
  const wood = still(u, trees, 'trees', { glow: 0.2, roughness: 0.95 }); wood.position.copy(L(0, 0, -0.46)); group.add(wood);

  const dogs = [tinyDog(u), longDog(u), shaggyDog(u), tallDog(u), cloudDog(u)];
  const size = [1.12, 1.0, 1.05, 1.02, 0.98];
  dogs.forEach((d, i) => {
    d.g.position.copy(L(X[i], gy(Z), Z)); d.g.scale.setScalar(size[i]); group.add(d.g);
    const s = shadow(u, { w: [0.17, 0.38, 0.29, 0.2, 0.25][i], d: 0.14 }); s.position.copy(L(X[i], gy(Z) + 0.004, Z)); s.rotation.x += Math.atan(0.2); s.set(0.6); group.add(s);
  });

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x2f5f8a, bottom: 0x6a543c, mustache: true });
  const lady = toy(u, { age: 'adult', hair: 'bun', hairColor: 'auburn', outfit: 'sweater', top: 0xc2416a, bottom: 0x3d4466, skirt: true, glasses: true });
  group.add(man.group, lady.group);
  // the bundle of leashes, hanging from her left hand
  const loops = [[0xd8343a, -0.012, 0], [0x2f7fd0, 0.014, -0.35], [0xf2b62c, 0.002, 0.3]].flatMap(([c, x, r], i) => [
    [G.torus(0.045, 0.0065, Math.PI * 2, 0, 0, 0).scale(0.7, 1.35, 1).rotateZ(r * 0.5).translate(x, -0.07 - i * 0.008, i * 0.007), c],
    [tube([[x, -0.125, i * 0.007], [x + r * 0.1, -0.175, 0.01], [x + r * 0.13, -0.2 - i * 0.012, 0.012]], 0.0055), c],
    [ball(0.011, x + r * 0.13, -0.212 - i * 0.012, 0.012, 1, 1.3, 1, 10), 0xc8ccd4]]);
  const leash = still(u, loops, 'leashes'); group.add(leash);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the man: stops behind each dog in turn, then steps back to the middle
    const stops = [0.35, 0.54, 0.8, 0.98, 1.06];
    let w = { x: stops[0], k: 0, phase: 0, dir: 0, turn: 0 };
    for (let i = 1; i < 5; i++) if (v >= AT[i] - 0.45) w = stroll(v, AT[i] - 0.45, 0.45, stops[i - 1], stops[i]);
    if (v >= 5.95) w = stroll(v, 5.95, 0.7, stops[4], 0.8);
    if (v >= 9.05) w = stroll(v, 9.05, 0.9, 0.8, stops[0]);
    const back = inOut(v, 5.95, 0.7, 9.05, 0.9), mz = lerp(-0.1, -0.24, back);
    let bend = 0, yaw = 0;
    AT.forEach((a, i) => { const k = inOut(v, a - 0.08, 0.3, a + 0.6, 0.25); bend += k; yaw += k * [-0.35, -0.1, 0.05, 0.1, 0.5][i]; });
    const think = inOut(v, 6.5, 0.45, 8.85, 0.35);
    // while he wonders: dog to dog
    const gaze = -0.75 * inOut(v, 6.8, 0.3, 7.45, 0.3) + 0.15 * inOut(v, 7.55, 0.3, 8.1, 0.3) + 0.65 * inOut(v, 8.2, 0.3, 8.75, 0.3);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(w.x, gy(mz), mz)); man.group.rotation.y = w.dir * 0.55 * (w.turn ?? 0);
    man.legs(w.phase, w.k);
    man.lean(0.42 * bend, 0); man.hop(-0.035 * bend);
    man.look(yaw + gaze * think, -0.42 * bend - 0.2 * think, 0.12 * think);
    man.face(think > 0.5 ? 'thinking' : 'smile', think > 0.5 ? think : 1);
    man.blink(bump(v, 2.3, 0.18) + bump(v, 7.5, 0.18));
    const n = man.dims.neck;
    man.arm('R', [-0.012 * u, n + 0.0 * u, 0.135 * u], think);
    man.arm('L', [-0.055 * u, n - 0.17 * u, 0.115 * u], think);
    // the lady: a hand opened along the row, asking
    const ask = inOut(v, 6.0, 0.5, 9.0, 0.5), sweep = inOut(v, 6.5, 0.8, 7.6, 0.8);
    lady.reset(); lady.idle(t, LOOP);
    lady.group.position.copy(L(1.42, gy(-0.14), -0.14)); lady.group.rotation.y = -0.3;
    lady.face('smile', 1); lady.blink(bump(v, 1.2, 0.18) + bump(v, 6.9, 0.18));
    lady.look(lerp(-0.6, -0.15, ask) - 0.35 * sweep, -0.2 + 0.2 * ask, -0.1 * ask);
    lady.arm('R', [(-0.25 - 0.06 * sweep) * u, (0.57 - 0.05 * sweep) * u, (0.17 - 0.08 * sweep) * u], ask);
    lady.arm('L', [0.13 * u, 0.42 * u, 0.13 * u], 1);
    lady.group.updateMatrix(); leash.position.copy(lady.handPos('L')).applyMatrix4(lady.group.matrix); leash.position.z += 0.02 * u; leash.rotation.z = 0.05 * Math.sin((2 * Math.PI * 3 * v) / LOOP);

    // the dogs
    const [tiny, long, shag, tall, cloud] = dogs, sway = (k) => Math.sin((2 * Math.PI * k * v) / LOOP);
    const hop = bump(v, AT[0], 0.38) + bump(v, AT[0] + 0.42, 0.38);
    tiny.g.position.y = L(0, gy(Z) + 0.11 * hop, 0).y;
    tiny.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = -s * (0.72 + 0.04 * sway(3) - 0.45 * hop + 0.25 * bump(v, AT[0] + 0.8, 0.3)); });
    tiny.head.rotation.set(-0.18, 0.05 * sway(2), 0.08 * sway(3));
    const roll = Math.min(1, Math.max(0, (v - AT[1]) / 0.95)), r = roll * roll * (3 - 2 * roll), down = Math.sin(Math.PI * r);
    long.body.rotation.x = r * Math.PI * 2; long.body.position.y = (0.102 - 0.038 * down) * u;
    long.head.position.y = (0.17 - 0.06 * down) * u; long.head.rotation.set(0, -0.15, 0.75 * down + 0.05 * sway(3));
    long.ears.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * (0.12 + 0.5 * down); });
    const sh = inOut(v, AT[2], 0.15, AT[2] + 0.75, 0.25), q = Math.sin(2 * Math.PI * 5 * (v - AT[2]));
    shag.body.rotation.y = 0.22 * sh * q; shag.body.rotation.z = 0.08 * sh * q;
    shag.head.rotation.set(0.03 * sway(2), -0.45 * sh * q, 0.22 * sh * q);
    const cross = inOut(v, AT[3], 0.45, 9.0, 0.5);
    tall.front.rotation.set(-0.55 * bump(v, AT[3], 0.45) - 0.12 * cross, 0, -0.36 * cross);
    tall.front.position.z = (0.035 + 0.03 * cross) * u;
    tall.head.rotation.set(-0.05 - 0.14 * cross, -0.5 - 0.15 * bump(v, AT[3] + 0.5, 0.8), 0.04 * sway(2));
    const b = (v - AT[4]) / 1.0, air = b > 0 && b < 1 ? Math.abs(Math.sin(b * Math.PI * 2)) : 0, land = bump(v, AT[4] - 0.12, 0.24) + bump(v, AT[4] + 0.4, 0.2) + bump(v, AT[4] + 0.9, 0.24);
    cloud.g.position.y = L(0, gy(Z) + 0.1 * air, 0).y; cloud.g.scale.set(0.98 * (1 + 0.14 * land), 0.98 * (1 - 0.16 * land + 0.05 * air), 0.98);
    cloud.body.rotation.z = 0.05 * sway(3);
    man.group.updateMatrix();
  } };
}
export const SCENES = { 'q-what-kind-dog': make };
