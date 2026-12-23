// さあ come on (w1005110): a morning hallway. A man sits on his step tying a shoe while his dog dances at the shut front door
// with the leash in its mouth, then tugs his sleeve. 3.0 he slaps his knees, 3.5 stands, 4.2 swings his arm in a big inviting
// circle from inside to outside, 5.2 pulls the door wide: spring light, petals. 5.9-8.6 hold: one foot over the sill, his whole
// arm pointing out, the dog leaping (it first shoots out and back). 8.6-10 the door shuts and he sits again. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { toy, toyDog } from './toy-people.js';
import { glow, shadow } from './scene-kit.js';
import { floorY, sm, orb, stick, track, place, reachTo, point, local } from './q-come-on-parts.js';
import { hallway, frontDoor, outside, DOOR } from './q-come-on-hall-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(outside(u, L), hallway(u, L));
  const door = frontDoor(u); door.position.copy(L(DOOR.x1, floorY(DOOR.z), DOOR.z)); group.add(door);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'auburn', mustache: true, outfit: 'sweater', top: 0x2f5d62, bottom: 0x4a3f55, shoes: 0x5a3018 });
  man.head.add(still(u, [[new THREE.TorusGeometry(0.062, 0.028, 12, 32).rotateX(Math.PI / 2).translate(0, 0.006, 0), 0xd0452e],
    stick([[0.04, 0, 0.066], [0.05, -0.07, 0.092], [0.054, -0.14, 0.094]], 0.022, 0xd0452e)], 'scarf'));
  const dog = toyDog(u);
  dog.head.add(still(u, [stick([[-0.046, 0.032, 0.103], [0, 0.028, 0.125], [0.046, 0.032, 0.103]], 0.009, 0xc8242c),
    stick([[-0.046, 0.032, 0.103], [-0.064, -0.04, 0.1], [-0.02, -0.085, 0.11], [0.03, -0.05, 0.11], [0.046, 0.032, 0.103]], 0.008, 0xc8242c, 32),
    orb(0.014, -0.02, -0.092, 0.11, 0xb8bcc4)], 'leash'));
  group.add(man.group, dog.group);
  const spill = glow(u, { color: 0xffe2a8, w: 0.85, h: 1.15 }); spill.position.copy(L(1.02, 0.62, -0.31)); group.add(spill);
  const sh = shadow(u, { w: 0.3, d: 0.18 }); group.add(sh);
  const N = 34, petals = many([[G.sphere(0.017 * u, 0, 0, 0, 1.3, 0.75, 0.35), 0xffb7cb]], N, 0.7); petals.userData.flies = true; group.add(petals);
  const V = () => new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const open = sm(5.15, 5.75, v) - sm(8.8, 9.5, v);
    const sit = 1 - sm(3.45, 4.0, v) + sm(9.3, 9.85, v);

    // the man
    const P = track(v, [[0, 0.5, -0.08, 0.3], [3.6, 0.5, -0.08, 0.3], [4.2, 0.6, 0.02, 0.15], [4.9, 0.66, -0.12, 0.6], [5.3, 0.66, -0.12, 0.6],
      [5.9, 0.77, -0.15, 0.62], [8.6, 0.77, -0.15, 0.62], [9.45, 0.5, -0.08, 0.3]]);
    man.reset(); man.idle(t, LOOP); place(man, u, L, P);
    man.sit(sit, man.dims.seat);
    const stride = sm(5.45, 5.9, v) - sm(8.5, 8.8, v);
    man.legs(lerp(P.d / 0.36, 0.22, stride), Math.max(P.m, stride * 0.9));
    const tie = 1 - sm(2.2, 2.7, v) + sm(9.6, 9.95, v), slap = sm(2.75, 3.0, v) - sm(3.5, 3.8, v);
    man.lean(0.55 * tie * sit + 0.25 * bump(v, 3.3, 0.6) + 0.1 * stride, 0);
    man.face('smile', v > 3 && v < 9 ? 1 : 0.35); man.blink(bump(v, 1.3, 0.18) + bump(v, 7.3, 0.18));
    man.look(-0.1 * tie + 0.55 * (sm(2.2, 2.6, v) - sm(2.8, 3.1, v)) - 0.4 * bump(v, 4.2, 1.0) - 0.45 * (sm(6.2, 6.6, v) - sm(8.3, 8.7, v)),
      -0.35 * tie - 0.2 * (sm(2.2, 2.6, v) - sm(2.8, 3.1, v)));
    const w = v * 7;
    for (const [s, side] of [[1, 'L'], [-1, 'R']]) {
      man.arm(side, [s * (0.035 + 0.02 * Math.sin(w + s)) * u, (0.1 + 0.012 * Math.cos(w * s)) * u, 0.2 * u], tie * sit);
      if (slap > 0.001) man.arm(side, [s * 0.085 * u, (0.235 + 0.1 * (bump(v, 2.75, 0.35))) * u, 0.14 * u], slap);
    }
    // the dog
    const D = track(v, [[0, 1.02, -0.13, -0.5], [1.7, 1.02, -0.13, -0.5], [2.4, 0.87, 0.03, -1.35], [3.4, 0.9, 0.03, -1.35], [4.2, 1.05, -0.08, -1.0],
      [5.4, 1.05, -0.1, 2.9], [5.75, 1.03, -0.3, 3.1], [6.15, 1.1, -0.47, 3.1], [6.3, 1.12, -0.46, 0], [6.75, 1.03, -0.25, -0.1], [7.2, 1.14, 0.06, -0.9],
      [8.7, 1.14, 0.06, -0.9], [9.5, 1.02, -0.13, -0.5]]);
    const dance = 1 - sm(1.5, 1.8, v) + sm(9.4, 9.9, v), tug = sm(2.3, 2.55, v) - sm(3.0, 3.3, v), leap = sm(7.0, 7.4, v) - sm(8.4, 8.8, v);
    const pull = 0.035 * tug * Math.sin(v * 14);
    const hop = 0.07 * dance * Math.abs(Math.sin(v * Math.PI * 2)) + 0.17 * leap * Math.abs(Math.sin((v - 7) * Math.PI * 1.4));
    dog.reset(); dog.idle(t, LOOP);
    dog.group.position.copy(L(D.x + pull, floorY(D.z), D.z)); dog.group.rotation.y = D.ry + 0.55 * dance * Math.sin(v * Math.PI);
    dog.walk(D.d / 0.16, Math.max(D.m, 0.5 * tug)); dog.wag(t * 3.6, 1); dog.hop(hop * u); dog.face('happy', leap);
    dog.look(0, 0.25 * dance + 0.35 * leap + 0.2 * tug);
    if (tug > 0.001) {                                             // his sleeve is in the dog's teeth
      const mouth = V().copy(L(D.x + pull, floorY(D.z) + 0.215, D.z)); mouth.x += Math.sin(D.ry) * 0.21 * u; mouth.z += Math.cos(D.ry) * 0.21 * u;
      reachTo(man, 'L', mouth, tug);
    }
    // the big circle: from his middle, up and over, out toward the door
    const c = sm(3.95, 4.2, v) - sm(5.0, 5.15, v), a = Math.PI + 2.5 * Math.PI * sm(4.05, 5.05, v);
    if (c > 0.001) point(man, u, 'L', [0.85 + 0.6 * Math.sin(a), 0.15 + 0.9 * Math.cos(a), 0.45], c, 1.25);
    const knob = sm(5.0, 5.15, v) - sm(5.35, 5.55, v);
    if (knob > 0.001) {
      const g = door.userData.knob.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), door.rotation.y).multiplyScalar(u).add(door.position);
      reachTo(man, 'L', g, knob);
    }
    const go = sm(5.55, 5.95, v) - sm(8.55, 8.9, v);
    point(man, u, 'L', [1, 0.22 + 0.04 * bump(v, 6.1, 0.4), 0.3], go, 1.15);
    if (go > 0.001) man.arm('R', [-0.17 * u, 0.36 * u, -0.07 * u], go);

    door.rotation.y = 1.64 * open;
    spill.set(0.45 * open, t / LOOP);
    sh.position.copy(L(D.x, floorY(D.z) + 0.004, D.z)); sh.set(0.5 * (D.z > -0.33 ? 1 : 0), 0);
    for (let i = 0; i < N; i++) {
      const k = (v / 1.7 + rand(i, 1)) % 1, born = v - k * 1.7;
      const on = born > 5.3 && born < 8.4 ? Math.sin(Math.PI * k) * open : 0;
      const p = L(lerp(0.86 + 0.36 * rand(i, 2), 0.45 + 0.9 * rand(i, 3), k), lerp(0.35 + 0.7 * rand(i, 4), 0.14 + 0.35 * rand(i, 5), k) + 0.05 * Math.sin(k * 9 + i),
        lerp(-0.4, 0.3 * rand(i, 6), k));
      petals.set(i, p.x, p.y, p.z, Math.min(1, on * 1.6), k * 7 + i);
    }
    petals.commit();
  } };
}
export const SCENES = { 'q-come-on': make };
