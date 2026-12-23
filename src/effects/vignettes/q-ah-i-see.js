// ああ (w1565440) "Ah, now I see!": a new, empty room and a thing of boards and screws (loop 10 s). A man on the floor
// turns it (0-1.1), looks through it (1.1-2.0), sits on it and slides off (2.0-3.0), wears it (3.0-3.9), sits with chin
// in hand while the lamp swings (3.9-4.6), and cocks his head right over to look at it (4.6-5.3). Then: eyes wide, mouth
// round, finger up (5.35), fist into palm (5.9), he jumps up and flips it: a chair. Held 6.6-8.5: finger up, lit face,
// the chair upright beside him. He sits on it in the warm light (8.5-9.1); 9.1-10 everything runs back.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, SKINS } from './toy-people.js';
import { glow, room, mat } from './scene-kit.js';
import { track, armKeys, floorY, planks, contact, dress, shine, fromToy } from './q-yes-roll-call-parts.js';
import { chair, lamp, screws, clutter, finger } from './q-ah-i-see-parts.js';
const LOOP = 10, PI = Math.PI;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  at(planks(u, { x0: 0.12, x1: 1.54, color: 0xc89c68, n: 6 }), 0, 0, 0);
  const R = room(u, { w: 1.14, h: 1.02, d: 0.04, wall: 0x8fa8a2, floor: 0xc89c68 }); R.remove(R.children[1]);
  at(R, 0.96, floorY(-0.34) - 0.02, -0.32);
  at(clutter(u), 0.37, floorY(-0.22), -0.22);
  at(screws(u, floorY), 0, 0, 0);
  const light = at(lamp(u), 0.9, 1.2, -0.12);
  const pool = at(glow(u, { color: 0xffc870, w: 0.85, h: 0.95, power: 1.5 }), 0.8, 0.55, -0.27);

  const man = toy(u, { age: 'adult', outfit: 'tee', top: 0xf0ece0, bottom: 0x4a5266, shoes: 0x5a3820, hair: 'sidepart', hairColor: 'brown', skin: 'warm', mustache: true });
  dress(man, u, 0xf0ece0, 'if (!(p.z > 0.0 && abs(p.x) < (p.y - 0.1) * 0.3) && p.y < 0.215) diffuseColor.rgb = vec3(0.23, 0.045, 0.03);');
  group.add(man.group);
  const shade = at(contact(u, 0.36, 0.2), 0.6, 0, 0);
  const thing = chair(u); group.add(thing);
  const tip = finger(u, SKINS.warm); group.add(tip);

  // the chair: [x, lift above the floor, z, rx, ry, rz]
  const ODD = [1.03, 0, -0.03, 0.15, 0.5, 2.45], UP = [1.12, 0, -0.1, 0, -0.35, 0], HEAD = [0.66, 0.49, -0.02, 0, 0.45, PI];
  const HELD = [0.7, 0.13, 0.17, 0, 0.1, 0];
  const CHAIR = [[0, ODD], [0.25, ODD], [0.65, [1.0, 0.03, 0, 0.15, 2.3, 2.0]], [1.05, [1.0, 0.03, 0, 0.15, 1.0, 2.2]], [1.45, HELD], [1.85, HELD], [2.2, ODD], [2.6, ODD], [2.85, [1.1, 0, -0.02, 0.15, 0.5, 1.6]],
    [3.05, [0.95, 0.25, 0.08, 0, 0.6, 2.4]], [3.35, HEAD], [3.8, HEAD], [4.05, [0.95, 0.25, 0.08, 0, 0.6, 2.8]], [4.3, ODD], [6.0, ODD], [6.3, [1.1, 0.27, -0.08, 0, 0.1, 1.2]], [6.65, UP], [9.35, UP], [9.66, [1.08, 0.2, -0.05, 0.1, 0.1, 1.3]], [9.98, ODD], [10, ODD]];
  const v3 = new THREE.Vector3();

  return { group, step(time) {
    const a = acts(ctx, time, LOOP), v = a.u < 0 ? 0 : a.v;
    // the man: x, z, how far down (sit), the height of what he sits on
    const [mx, mz, sit, seat] = track(v, [[0, [0.66, -0.02, 1, 0]], [1.95, [0.66, -0.02, 1, 0]], [2.25, [0.98, 0, 1, 0.19]], [2.6, [0.98, 0, 1, 0.19]], [2.95, [0.68, 0, 1, 0]], [6.05, [0.66, -0.02, 1, 0]], [6.5, [0.7, 0, 0, 0]], [8.5, [0.7, 0, 0, 0]], [8.8, [0.95, -0.01, 0.3, 0.19]], [9.1, [1.12, -0.07, 1, 0.2]], [9.2, [1.12, -0.07, 1, 0.2]], [9.55, [0.7, 0, 0, 0]], [9.95, [0.66, -0.02, 1, 0]], [10, [0.66, -0.02, 1, 0]]]);
    man.reset(); man.idle(time, LOOP);
    man.group.position.copy(L(mx, floorY(mz), mz));
    man.sit(sit, seat * u); man.hop(0.05 * u * bump(v, 6.15, 0.35) + 0.04 * u * bump(v, 2.05, 0.2));
    man.legs(v * 2, bump(v, 8.5, 0.6) + bump(v, 9.2, 0.45));
    const aha = between(v, 5.3, 5.45) - between(v, 8.45, 8.75);
    const cock = between(v, 4.6, 5.0) - between(v, 5.3, 5.45);
    man.lean(track(v, [[0, 0.15], [1.1, 0.1], [2.6, -0.05], [2.85, -0.35], [3.1, 0], [3.9, 0.22], [4.6, 0.25], [5.0, 0.35], [5.4, -0.08], [6.0, 0.05], [6.6, -0.05], [8.8, 0], [10, 0.15]]), 0.4 * cock);
    man.look(track(v, [[0, 0.6], [0.9, 0.6], [1.4, 0.05], [1.9, 0.1], [2.2, 0], [2.8, 0.2], [3.2, 0], [3.9, 0.15], [4.5, 0.45], [5.0, 0.3], [5.4, 0], [6.1, 0.2], [6.6, 0], [8.7, 0.1], [9.2, 0], [10, 0.6]]),
      track(v, [[0, -0.2], [1.4, 0], [3.0, 0], [3.9, -0.15], [4.5, -0.25], [5.0, -0.1], [5.4, 0.22], [6.1, -0.15], [6.6, 0.12], [8.6, 0.1], [9.2, 0], [10, -0.2]]), 1.3 * cock);
    if (aha > 0.02) man.face('surprised', aha); else man.face(v > 8.7 && v < 9.6 ? 'smile' : v > 2.8 && v < 5.3 ? 'thinking' : 'neutral', 1);
    man.blink(bump(v, 0.7, 0.2) + bump(v, 4.2, 0.2) + bump(v, 7.6, 0.18) + bump(v, 8.9, 0.25));
    // hands: L = screen right, R = screen left
    const chin = [-0.03, 0.34, 0.2], knock = [0.0, 0.29, 0.2], finUp = [-0.27, 0.7, 0.14];
    armKeys(man, u, 'L', v, [[0, [0.27, 0.22, 0.1]], [0.9, [0.27, 0.22, 0.1]], [1.4, [0.16, 0.3, 0.2]], [1.85, [0.16, 0.3, 0.2]], [2.25, null], [2.65, [0.3, 0.45, 0.05]], [3.0, null], [3.35, [0.2, 0.55, 0.05]], [3.8, [0.2, 0.55, 0.05]], [4.2, null], [5.55, null], [5.85, [0.03, 0.27, 0.22]], [6.1, [0.03, 0.27, 0.22]], [6.45, null], [8.7, null], [10, [0.27, 0.22, 0.1]]]);
    armKeys(man, u, 'R', v, [[0, null], [1.1, null], [1.4, [-0.16, 0.3, 0.2]], [1.85, [-0.16, 0.3, 0.2]], [2.25, null], [2.65, [-0.3, 0.45, 0.05]], [3.0, null], [3.35, [-0.2, 0.55, 0.05]], [3.8, [-0.2, 0.55, 0.05]], [4.15, chin], [4.55, chin], [4.95, [-0.28, 0.16, 0.14]], [5.25, [-0.28, 0.16, 0.14]],
      [5.45, [-0.27, 0.46, 0.14]], [5.7, [-0.27, 0.46, 0.14]], [5.85, [-0.14, 0.5, 0.18]], [5.98, knock], [6.15, knock], [6.55, finUp], [8.45, finUp], [8.85, null], [10, null]]);

    // the chair
    const q = track(v, CHAIR);
    thing.rotation.set(q[3], q[4], q[5]);
    thing.rotation.z += 0.16 * Math.sin((v - 2.25) * 16) * bump(v, 2.25, 0.4);
    const free = v > 1.2 && v < 2.1 || v > 3.1 && v < 4.1;            // in his hands: no floor under it
    const floorC = floorY(q[2]) + thing.drop(), held = Math.max(0, Math.min(1, between(v, 1.05, 1.45) - between(v, 1.85, 2.2) + between(v, 3.05, 3.35) - between(v, 3.8, 4.15)));
    thing.position.copy(L(q[0], lerp(floorC + q[1], q[1] + floorY(q[2]) + 0.04, free ? held : 0), q[2]));

    // the finger above the raised hand
    const f = between(v, 5.35, 5.5) * (1 - between(v, 5.75, 5.85)) + between(v, 6.4, 6.55) * (1 - between(v, 8.45, 8.65));
    tip.visible = f > 0.02; tip.scale.setScalar(Math.max(0.01, f));
    const h = fromToy(man, man.handPos('R', v3)); tip.position.set(h.x, h.y + 0.055 * u, h.z + 0.01 * u);

    const swing = 0.07 + 0.2 * (between(v, 3.6, 4.0) - between(v, 4.9, 5.5));
    light.rotation.z = swing * Math.sin((v / LOOP) * PI * 2 * 8);
    const warm = between(v, 5.3, 5.6) - between(v, 9.2, 9.9);
    pool.set(0.18 + 0.45 * warm); shine(man, 0.24 + 0.22 * warm);
    pool.position.copy(L(mx + 0.05, 0.55, -0.27));
    shade.position.copy(L(mx, floorY(mz) + 0.004, mz + 0.03));
  } };
}
export const SCENES = { 'q-ah-i-see': make };
