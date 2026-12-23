// いい (w2820690): a perfect day. A green hill above a sparkling lake, three small white clouds, a kite standing steady,
// sails all going one way, butterflies, a dog rolling on its back, a man dozing under a tree with his hat on his face.
// She (10 s): 0.3-1.9 takes off her shoes, 1.95-2.8 opens her arms to the sun, 2.8-6.3 face up, eyes shut, a deep breath
// (the key picture), 6.3-7.3 lets herself fall back into the grass, smiling, 8.0-8.7 sits up, 8.6-9.95 shoes on again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { toy, toyDog } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { SLOPE, ground, meadow, lake, farShore, clouds, tree, kite, kiteString, blanket, basket, sails, butterfly, shoe, strawHat } from './q-perfect-day-parts.js';

const LOOP = 10, TAU = Math.PI * 2;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (m, x, y, z) => { m.position.copy(L(x, y, z)); group.add(m); return m; };
  add(meadow(u), 0, 0, 0); add(farShore(u), 0, 0, 0);
  const water = lake(u); add(water.mesh, 0, 0, 0);
  const sun = add(glow(u, { color: 0xffd060, w: 0.46, power: 1.4 }), 0.34, 1.04, -0.42);
  const sky = add(clouds(u, [[0.6, 1.02, 0.95], [1.02, 0.9, 1.1], [0.66, 0.73, 0.7]]), 0, 0, -0.4), home = sky.position.x;
  add(tree(u), 1.33, ground(-0.21) - 0.01, -0.21);
  add(kiteString(u, [0.37, 0.93, -0.2], [0.24, 0.17, -0.15]), 0, 0, 0);
  const flyer = add(kite(u), 0.37, 0.945, -0.2);
  const boats = sails(u, 3); group.add(boats);

  const bl = add(blanket(u), 0.84, ground(0.04), 0.04); bl.rotation.x = Math.atan(SLOPE);
  const food = add(basket(u), 1.16, ground(0.2), 0.2); food.scale.setScalar(0.85); food.rotation.x = 0.2;

  // she
  const S = 0.78, w = u * S, A = AGES.adult, skin = 0xf6c6a4;
  const her = toy(w, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'tee', skirt: true, top: 0xffb52e, bottom: 0xe8603c, shoes: skin });
  const herAt = new THREE.Group(); herAt.name = 'her'; add(herAt, 0.6, ground(0.07) + 0.004, 0.07);
  herAt.rotation.order = 'YXZ'; herAt.rotation.set(SLOPE * 0.6, -0.68, 0);
  herAt.add(her.group);
  const shoes = [1, -1].map((s) => { const m = shoe(w); m.name = 'her-shoe'; herAt.add(m); return { s, m }; });

  // he: on his back, head to the right, hat over his face
  const him = toy(w, { age: 'adult', hair: 'sidepart', hairColor: 'black', skin: 'warm', outfit: 'tee', top: 0x3f7fc4, bottom: 0xd8c49a, shoes: 0x6a4428 });
  const hat = strawHat(w); hat.position.set(0, him.dims.headY + 0.004 * u, him.dims.headR * 0.9); hat.rotation.x = 1.3; hat.scale.setScalar(1.12); him.head.add(hat);
  add(him.group, 0.8, ground(-0.12) + 0.065, -0.12);
  const lie = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), SLOPE + 0.35)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2));
  him.group.quaternion.copy(lie);

  const dog = toyDog(u * 0.48), roll = new THREE.Group(); roll.name = 'dog-roll'; add(roll, 0.3, ground(0.21) + 0.082, 0.21);
  roll.add(dog.group); dog.group.position.y = -0.066 * u;

  const flies = [0xff8a1c, 0xfff3a0].map((c) => { const b = butterfly(u, c); group.add(b.g); return b; });

  const tmp = new THREE.Vector3(), rest = new THREE.Vector3(), aside = new THREE.Vector3(), target = new THREE.Vector3(), sp = new THREE.Vector3();
  const hipY = 0.045;                               // her hips when she sits on the grass (her units)

  return { group, step(t) {
    const X = acts(ctx, t, LOOP), v = X.u < 0 ? 0 : X.v, ph = v / LOOP;
    const T = timeline(v, { reach: [0.3, 0.55], off: [0.9, 0.55], up: [1.45, 0.45], arms: [1.95, 0.85], fall: [6.3, 1.0], sit: [8.0, 0.7], again: [8.55, 0.45], on: [9.05, 0.45], done: [9.5, 0.45] });
    const reach = T.reach - T.up + T.again - T.done;               // bent forward to her feet
    const off = T.off - T.on;                                       // the shoes: 0 on the feet, 1 on the blanket
    const fall = T.fall - T.sit, spread = T.arms - T.sit;
    water.set(ph);

    her.reset(); her.idle(t, LOOP); her.sit(1, 0);
    const breath = inOut(v, 2.9, 1.1, 4.3, 1.1);
    const lean = 0.62 * reach - 0.2 * breath - 0.95 * fall;
    her.lean(lean, -0.5 * fall);
    her.face('smile', 1);
    her.blink(Math.max(inOut(v, 2.8, 0.45, 7.9, 0.35), bump(v, 0.2, 0.2)));
    const sunward = spread * (1 - fall);
    const lift = 0.02 * breath;
    her.look(-0.05 * spread + 0.25 * reach * off, -0.28 * reach + 0.2 * sunward + 0.12 * breath - 0.45 * fall, 0.12 * fall + 0.08 * sunward);
    const torso = A.neck - A.hip - 0.047;
    shoes.forEach((h) => {
      rest.set(h.s * A.hx * 1.15 * w, 0.03 * w, (A.leg[0] * 0.98 + 0.018) * w);
      aside.set(h.s * 0.2 * w, 0.018 * w, 0.1 * w);
      h.m.position.lerpVectors(rest, aside, off); h.m.position.y += Math.sin(Math.PI * off) * 0.07 * w;
      h.m.rotation.y = h.s * 0.5 * off;
      const side = h.s > 0 ? 'L' : 'R';
      sp.set(h.s * A.sh, hipY + torso * Math.cos(lean), torso * Math.sin(lean)).multiplyScalar(w);   // her shoulder
      if (spread > 0.001) {                                        // wide and up, to the sun
        target.set(h.s * 0.23, 0.11 + lift + 0.01 * fall, 0.07 + 0.05 * fall).multiplyScalar(w).add(sp);
        her.arm(side, target, spread);
      }
      if (reach > 0.001) { tmp.copy(h.m.position); tmp.y += 0.022 * w; her.arm(side, tmp, reach); }
    });

    him.reset(); him.idle(t + 1.3, LOOP); him.face('asleep', 1);
    him.legs(v * 0.8, 0.09);
    him.arm('L', [0.02 * w, 0.46 * w, 0.14 * w], 1); him.arm('R', [-0.02 * w, 0.43 * w, 0.14 * w], 1);

    dog.reset(); dog.idle(t, LOOP); dog.face('happy', 1);
    const wig = Math.sin(TAU * 3 * ph);
    roll.rotation.set(0, 0.55, Math.PI - 0.45 + 0.4 * wig);
    dog.walk(v * 1.2, 0.8); dog.wag(v * 2, 1); dog.look(0.25 * wig, 0.2);

    for (let i = 0; i < 3; i++) {                                  // the sails all go the same way
      const k = (ph + i / 3) % 1, edge = Math.min(1, Math.min(k, 1 - k) * 8), x = 0.5 + 0.82 * k;
      const p = L(x, [0.43, 0.37, 0.485][i] + 0.004 * Math.sin(TAU * 2 * ph + i), -0.325);
      boats.set(i, p.x, p.y, p.z, [1, 1.15, 0.75][i] * edge, -0.14 - 0.02 * Math.sin(TAU * 2 * ph + i));
    }
    boats.commit();
    sky.position.x = home + Math.sin(TAU * ph) * 0.025 * u;
    flyer.rotation.z = -0.14 + 0.025 * Math.sin(TAU * 2 * ph);
    sun.set(0.85 + 0.15 * Math.sin(TAU * ph), ph);
    flies.forEach((f, i) => {
      const c = [[0.36, 0.45, 0.02], [1.02, 0.52, 0]][i], a = TAU * ph + i * 2.1;
      f.g.position.copy(L(c[0] + 0.07 * Math.sin(a) + 0.02 * Math.sin(3 * a), c[1] + 0.05 * Math.sin(2 * a + i), c[2] + 0.04 * Math.cos(a)));
      f.g.rotation.set(0.2, 0.3 * Math.cos(a), 0.25 * Math.sin(2 * a));
      f.flap(0.2 + 1.0 * Math.abs(Math.sin(Math.PI * (30 + i * 4) * ph)));
    });
  } };
}
export const SCENES = { 'q-perfect-day': make };
