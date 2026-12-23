// ええ (w1001140) "Yes, that's fine": a park bench in late golden light, leaves falling (loop 10 s). A lady reads alone
// in the middle, her bags on both sides. An old gentleman with a stick comes (0.3-1.4), lifts his hat (1.4-2.1) and shows
// the bench: may I? (2.2-3.2). She looks up, smiles, nods softly twice, eyes closing (3.2-4.4), takes her bags on her
// knees and moves over (4.4-5.4), and holds a hand to the free place with two slow nods while it glows (5.4-7.5). He sits
// (7.4-8.4), bows, both look into the leaves (8.4-9.0). 9.0-10 everything goes back.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow } from './scene-kit.js';
import { track, armKeys, floorY, planks, contact, wear, headAt, fromToy } from './q-yes-roll-call-parts.js';
import { bench, handbag, shopping, book, ladyHat, scarf, gentHat, cane, tree, crown, falling } from './q-yes-of-course-parts.js';
const LOOP = 10, SEAT = 0.155, ZB = -0.13;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const fy = floorY(ZB);
  at(planks(u, { x0: 0.12, x1: 1.5, color: 0xa8967c, n: 5 }), 0, 0, 0);
  at(tree(u), 1.4, floorY(-0.32), -0.32);
  at(crown(u, floorY), 0, 0, 0);
  const air = at(falling(u), 0, 0, 0);
  at(bench(u), 0.87, fy, ZB).scale.y = SEAT / 0.2;

  const lady = toy(u, { age: 'adult', outfit: 'sweater', top: 0x2f7a78, bottom: 0x4a3a58, shoes: 0x3a241c, skirt: true, hair: 'bob', hairColor: 'auburn' });
  wear(lady, ladyHat(u, lady)); lady.group.getObjectByName('torso').add(scarf(u, lady)); group.add(lady.group);
  const man = toy(u, { age: 'elder', outfit: 'suit', top: 0x6a5a48, bottom: 0x3e3830, shoes: 0x2a1a14, tie: 0x7a2a2a, hair: 'bald-with-sides', hairColor: 'white', mustache: 0xe8e4dc, glasses: 0x3a2c24 });
  group.add(man.group);
  const hat = gentHat(u, man), stick = cane(u), bag = handbag(u), shop = shopping(u), read = book(u);
  group.add(hat, stick, bag, shop, read);
  const manShade = at(contact(u, 0.24, 0.13), 0, 0, 0);
  const free = at(glow(u, { color: 0xffd060, w: 0.46, h: 0.6, power: 1.2 }), 0.66, fy + 0.34, ZB - 0.07);
  const seatGlow = at(glow(u, { color: 0xffe490, w: 0.36, h: 0.16, power: 0.9 }), 0.66, fy + SEAT + 0.03, ZB + 0.1);

  const crownY = man.dims.headY / u + man.dims.headR / u * 0.6;
  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    air.update(v / LOOP);
    const back = between(v, 9.0, 9.95);

    // the lady
    const gather = EASE.smooth(between(v, 4.4, 4.85)) - EASE.smooth(between(v, 9.45, 9.95));
    const slide = EASE.smooth(between(v, 4.75, 5.35)) - EASE.smooth(between(v, 9.0, 9.55));
    const lx = lerp(0.82, 1.04, slide);
    lady.reset(); lady.idle(time, LOOP);
    lady.group.position.copy(L(lx, fy, ZB));
    lady.sit(1, SEAT * u); lady.hop(0.02 * u * Math.max(bump(v, 4.75, 0.6), bump(v, 9.0, 0.55)));
    const nod = bump(v, 3.25, 0.6) + bump(v, 3.95, 0.6) + bump(v, 5.75, 0.75) + bump(v, 6.65, 0.75);
    const reading = 1 - between(v, 2.3, 2.8) + between(v, 9.2, 9.8);
    lady.look(track(v, [[0, 0], [2.3, 0], [2.9, -0.45], [4.4, -0.4], [5.0, 0], [5.6, -0.35], [7.6, -0.35], [8.4, -0.5], [8.8, 0.15], [9.3, 0], [10, 0]]),
      -0.3 * reading - 0.46 * nod + 0.25 * bump(v, 8.5, 0.6), 0.08 * nod);
    lady.face(v > 2.6 && v < 9.2 ? 'smile' : 'neutral', 1);
    lady.blink(Math.min(1, 1.4 * nod) + bump(v, 1.0, 0.2) + bump(v, 8.0, 0.2));
    const lap = (sx) => [sx, 0.32, 0.16];
    armKeys(lady, u, 'L', v, [[0, lap(0.06)], [4.3, lap(0.06)], [4.7, [0.22, 0.3, 0.06]], [5.0, lap(0.1)], [9.4, lap(0.1)], [9.65, [0.22, 0.3, 0.06]], [10, lap(0.06)]]);
    armKeys(lady, u, 'R', v, [[0, lap(-0.06)], [4.3, lap(-0.06)], [4.6, [-0.2, 0.3, 0.05]], [5.0, lap(-0.08)], [5.35, lap(-0.08)], [5.75, [-0.35, 0.4, 0.15]], [7.45, [-0.35, 0.4, 0.15]], [7.9, lap(-0.08)], [9.4, lap(-0.08)], [9.65, [-0.2, 0.3, 0.05]], [10, lap(-0.06)]]);
    // bags: on the seat beside her, then on her knees
    const putBag = (o, sx, lapx, liftY) => {
      o.position.copy(L(lerp(sx, lx + lapx, gather), fy + lerp(SEAT, SEAT + liftY, gather) + 0.1 * Math.sin(Math.PI * gather), lerp(ZB + 0.02, ZB + 0.17, gather)));
    };
    putBag(bag, 0.58, -0.09, 0.075); putBag(shop, 1.1, 0.095, 0.06);
    const shut = between(v, 4.35, 4.7) - between(v, 9.55, 9.9);
    read.position.copy(L(lx, fy + lerp(lerp(0.345, 0.29, between(v, 2.3, 2.8) - between(v, 9.2, 9.8)), 0.25, shut), ZB + 0.21));
    read.rotation.x = -0.35; read.scale.setScalar(Math.max(0.01, 1 - shut));

    // the gentleman
    const come = EASE.smooth(between(v, 0.2, 1.4)) - EASE.smooth(back);
    const step = EASE.smooth(between(v, 7.35, 7.95)) - EASE.smooth(between(v, 9.0, 9.45)), sit = EASE.smooth(between(v, 7.8, 8.35)) - EASE.smooth(between(v, 9.0, 9.35));
    const mx = lerp(lerp(0.22, 0.37, come), 0.66, step), mz = lerp(lerp(0.1, 0.07, step), ZB, sit), my = lerp(floorY(mz), fy, sit);
    man.reset(); man.idle(time + 1.3, LOOP);
    man.group.position.copy(L(mx, my, mz)); man.group.rotation.y = lerp(0.55, -0.05, step);
    const walking = bump(v, 0.2, 1.2) + bump(v, 7.35, 0.6) + bump(v, 9.0, 0.95);
    man.legs(v * 1.7, Math.min(1, walking * 1.6)); man.sit(sit, (SEAT + 0.005) * u);
    const bow = bump(v, 2.45, 0.7) + bump(v, 8.3, 0.65);
    man.lean(0.22 * bow, 0);
    man.look(track(v, [[0, 0.1], [1.4, 0.2], [2.7, 0.3], [3.1, 0.55], [3.5, 0.3], [7.3, 0.3], [8.0, 0.1], [8.55, 0.5], [9.0, 0], [10, 0.1]]), -0.35 * bow + 0.22 * bump(v, 8.75, 0.45));
    man.face('smile', 1); man.blink(bump(v, 0.7, 0.2) + bump(v, 6.3, 0.2));
    // the hat comes off with the free (left) hand
    const off = EASE.smooth(between(v, 1.55, 2.05)) - EASE.smooth(between(v, 9.0, 9.6));
    const hold = [-0.11, 0.36 - 0.08 * sit, 0.2], may = [0.3, 0.3, 0.16];
    armKeys(man, u, 'L', v, [[0, null], [1.2, null], [1.55, [0.19, 0.74, 0.08]], [2.1, hold], [2.4, may], [3.6, may], [4.2, hold], [9.0, hold], [9.3, [0.19, 0.74, 0.08]], [9.75, null], [10, null]]);
    man.arm('R', [-0.19 * u, 0.36 * u, lerp(0.1, 0.2, sit) * u]);
    const onHead = headAt(man, crownY * u, -0.012 * u).applyEuler(man.group.rotation).add(man.group.position);
    const inHand = fromToy(man, man.handPos('L')); inHand.y += 0.012 * u; inHand.z += 0.045 * u;
    hat.position.lerpVectors(onHead, inHand, off);
    hat.rotation.set(lerp(-0.05, 0.9, off), man.group.rotation.y, lerp(0, -0.2, off));
    const grip = fromToy(man, man.handPos('R')); grip.z += 0.03 * u;
    stick.position.copy(grip); stick.scale.y = Math.max(0.5, (grip.y - L(0, floorY(mz + 0.03), 0).y) / (0.346 * u));
    manShade.position.copy(L(mx, floorY(mz) + 0.004, mz));

    const k = between(v, 5.15, 5.7) - between(v, 7.6, 8.1);
    free.set(0.7 * k); seatGlow.set(0.9 * k);
  } };
}
export const SCENES = { 'q-yes-of-course': make };
