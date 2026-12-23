// おまわりさん friendly police officer (w1002120): a sunny corner with a tiny police box. The older officer sits on a
// stool watering a flower; an old lady with a big bundle arrives (0.3..1.9), bows and holds out a map upside down (2.0).
// He stands, takes it, turns it the right way (2.9), scratches his chin (3.5), then points down the street over the red
// bridge with a long arm, bending to her (4.1..6.9, the hold); she looks the wrong way first. He puts her bundle on his
// bicycle and walks with her, showing the way (6.9..9.4). Soft fade; loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { fader, glow } from './scene-kit.js';
import { ground, street, policeBox, lamp, potFlower, stool, can, officerCap, belt, bicycle, map, bundle } from './q-ask-the-way-parts.js';

const LOOP = 10, Y = new THREE.Vector3(0, 1, 0);
const smooth = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(street(u), 0, 0, 0);
  put(policeBox(u), 1.17, ground(-0.2), -0.2).scale.set(1.08, 1.36, 1.08);
  put(lamp(u), 1.08, ground(-0.2) + 0.995, -0.12);
  const halo = put(glow(u, { color: 0xff5a40, w: 0.19 }), 1.08, ground(-0.2) + 0.995, -0.08);
  put(potFlower(u), 0.43, ground(0.2), 0.2);
  put(stool(u), 0.73, ground(0.1), 0.09);

  const cop = toy(u, { age: 'adult', hair: 'short', hairColor: 'grey', skin: 'warm', mustache: 0xbfbfc4, outfit: 'tee', top: 0x9fd0f0, trim: 0x86bde0, bottom: 0x1f2b4a, shoes: 0x17171c });
  cop.group.getObjectByName('torso').add(belt(u));
  const hat = officerCap(u); hat.position.set(0, (cop.dims.headY / u + 0.062) * u, -0.004 * u); hat.rotation.x = -0.1; cop.head.add(hat);
  const lady = toy(u, { age: 'elder', hair: 'bun', hairColor: 'white', outfit: 'sweater', top: 0x8a4a78, trim: 0xe8d8c0, bottom: 0x4a3550, skirt: true, shoes: 0x3a2a24 });
  group.add(cop.group, lady.group);
  const bike = bicycle(u); group.add(bike.group);
  const load = bundle(u), sheet = map(u), pail = can(u); group.add(load, sheet, pail);
  const drops = many([[G.sphere(0.009 * u), 0x9fdcff]], 7, 0.8); drops.userData.flies = true; group.add(drops);
  const fades = [cop.group, lady.group, bike.group, load, pail].map((o) => fader(o));

  const local = (p, v) => v.clone().sub(p.group.position).applyAxisAngle(Y, -p.group.rotation.y).divideScalar(p.group.scale.x);
  const world = (p, v) => v.clone().multiplyScalar(p.group.scale.x).applyAxisAngle(Y, p.group.rotation.y).add(p.group.position);
  const armTo = (p, side, w, k = 1) => { if (k > 0) p.arm(side, local(p, w).toArray(), k); };
  cop.group.scale.set(1.0, 0.98, 1.0); lady.group.scale.setScalar(0.94);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const show = Math.min(between(v, 0, 0.45), 1 - between(v, 9.5, 9.95));
    fades.forEach((f, i) => f(show));
    halo.set(0.55 + 0.15 * Math.sin(v * Math.PI * 0.6), v / LOOP);

    const stand = smooth(between(v, 1.6, 2.3)), go = between(v, 7.4, 9.7), way = go * go * (2 - go);
    const toBike = smooth(between(v, 6.8, 7.4));
    const point = inOut(v, 4.1, 0.45, 6.6, 0.4), chin = inOut(v, 3.5, 0.25, 4.0, 0.2);

    // the officer
    const c = cop; c.reset(); c.idle(t, LOOP);
    const cx = lerp(0.73, 0.71, stand) - 0.2 * way, cz = lerp(0.09, 0.06, stand);
    c.group.position.copy(L(cx, ground(cz), cz));
    c.group.rotation.y = lerp(lerp(lerp(-0.35, 0.55, stand), 0.05, point), -1.15, toBike);
    c.sit(1 - stand, 0.184 * u);
    c.legs(go * 1.3, bump(v, 7.4, 2.3) > 0 ? Math.min(1, between(v, 7.4, 7.7), 1 - between(v, 9.4, 9.7)) : 0);
    c.lean(0.16 * point + 0.1 * (1 - stand), 0.17 * point);
    c.face(v > 6.7 || (v > 4.1 && v < 6.7) ? 'smile' : (chin > 0.3 ? 'thinking' : 'smile'), 1);
    c.blink(bump(v, 1.2, 0.18) + bump(v, 5.6, 0.18) + bump(v, 8.3, 0.18));
    const lookBack = inOut(v, 5.5, 0.3, 6.5, 0.3);
    c.look(point * (0.45 - 0.0 * lookBack) + 0.5 * inOut(v, 1.3, 0.3, 3.5, 0.3) - 0.1 * (1 - stand) + 0.35 * bump(v, 7.9, 1.2), -0.25 * (1 - stand) - 0.2 * inOut(v, 2.6, 0.3, 3.5, 0.3) + 0.08 * point, 0.14 * chin);

    // the old lady: in from the right, a bow, the map; she follows him out
    const l = lady; l.reset(); l.idle(t + 3, LOOP);
    const come = between(v, 0.3, 1.9), lx = lerp(1.44, 1.1, come * (2 - come)) - 0.2 * way, lz = lerp(0.16, 0.14, come);
    l.group.position.copy(L(lx, ground(lz), lz));
    l.group.rotation.y = lerp(lerp(-1.3, -0.65, smooth(between(v, 1.8, 2.1))), -1.15, toBike);
    l.legs(come * 2.6 + go * 1.8, Math.min(1, between(v, 0.3, 0.6), 1 - between(v, 1.6, 1.9)) + Math.min(between(v, 7.4, 7.7), 1 - between(v, 9.4, 9.7)));
    const bow = bump(v, 1.95, 0.8);
    l.lean(0.42 * bow + 0.07, 0); l.face(v > 6.3 ? 'smile' : (v > 3 ? 'thinking' : 'smile'), 1);
    l.blink(bump(v, 2.35, 0.5) + bump(v, 6.0, 0.18));
    const wrong = inOut(v, 4.6, 0.3, 5.35, 0.3), right = inOut(v, 5.45, 0.4, 6.7, 0.4);
    l.look(1.15 * wrong - 0.75 * right, 0.12 * right - 0.05, 0.1 * wrong);
    armTo(l, 'R', L(0.55, ground(0.2) + 0.58, 0.2), 0.9 * inOut(v, 5.7, 0.4, 6.6, 0.3));

    // the map: in her hands, then his, turned the right way round
    const give = smooth(between(v, 2.45, 2.85));
    const hers = world(l, V(0, 0.36, 0.2)), his = world(c, V(lerp(0.05, 0.16, point), 0.44, 0.19));
    sheet.position.lerpVectors(hers, his, give); sheet.position.y += 0.03 * u * bump(v, 2.9, 0.55);
    sheet.rotation.set(-0.15, c.group.rotation.y * 0.4 * give, Math.PI * (1 - smooth(between(v, 2.95, 3.4))));
    const size = Math.min(between(v, 1.9, 2.15), 1 - between(v, 6.7, 7.0)); sheet.scale.setScalar(Math.max(0.001, size * 1.05)); sheet.visible = size > 0;
    const side = V(0.075, -0.01, 0);
    const mapL = sheet.position.clone().add(side), mapR = sheet.position.clone().sub(side);
    armTo(l, 'L', mapL, inOut(v, 1.9, 0.3, 2.75, 0.3)); if (v < 5) armTo(l, 'R', mapR, inOut(v, 1.9, 0.3, 2.75, 0.3));
    armTo(c, 'L', mapL, inOut(v, 2.2, 0.35, 6.7, 0.3));

    // his right hand: the can, the map, his chin, then the long arm down the street
    const water = 1 - between(v, 1.6, 2.1);
    armTo(c, 'R', L(0.54, ground(0.2) + 0.36, 0.19), water);
    armTo(c, 'R', mapR, inOut(v, 2.45, 0.35, 3.3, 0.25));
    if (chin > 0) c.arm('R', [(-0.035 + 0.012 * Math.sin(v * 26)) * u, 0.585 * u, 0.17 * u], chin);
    if (point > 0) c.arm('R', [-0.5 * u, (0.68 + 0.012 * Math.sin(v * 7) * inOut(v, 5.0, 0.3, 6.0, 0.3)) * u, 0.05 * u], point);
    const hand = world(c, c.handPos('R'));
    pail.position.set(hand.x, hand.y, hand.z + 0.015 * u).lerp(L(0.55, ground(0.21) + 0.1, 0.21), smooth(between(v, 1.55, 2.1))); pail.rotation.z = 0.55 * inOut(v, 0.15, 0.35, 1.3, 0.3);
    const pour = inOut(v, 0.45, 0.2, 1.35, 0.2);
    for (let i = 0; i < 7; i++) {
      const f = (v * 1.8 + i / 7) % 1, from = new THREE.Vector3(-0.12 * u, -0.02 * u, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), pail.rotation.z).add(pail.position), to = L(0.43, ground(0.2) + 0.22, 0.2);
      drops.set(i, lerp(from.x, to.x, f), lerp(from.y, to.y, f * f), lerp(from.z, to.z, f), pour * Math.min(1, (1 - f) * 4), 0);
    }
    drops.commit();

    // the bicycle: leaning on the police box, then wheeled out in front of him
    const bx = lerp(1.14, 0.62, toBike) - 0.2 * way, bz = lerp(-0.12, 0.24, toBike);
    bike.group.position.copy(L(bx, ground(bz), bz)); bike.group.rotation.x = -0.13 * (1 - toBike); bike.group.rotation.y = 0.12 * bump(v, 6.8, 0.6);
    for (const w of bike.wheels) w.rotation.z = (bx - 1.14) / -0.095;
    const bars = bike.group.position.clone().add(V(-0.095, 0.335, 0));
    const hold = between(v, 7.1, 7.45);
    armTo(c, 'R', bars.clone().add(V(0, 0, -0.04)), hold); armTo(c, 'L', bars.clone().add(V(0.03, 0, -0.055)), hold);

    // her bundle: on her back, then over onto the carrier
    const back = world(l, V(0, 0.43, -0.17)), carrier = bike.group.position.clone().add(V(0.18, 0.285, 0));
    const move = smooth(between(v, 6.75, 7.5));
    load.position.lerpVectors(back, carrier, move); load.position.y += 0.22 * u * bump(v, 6.75, 0.75);
    load.rotation.y = l.group.rotation.y * (1 - move); load.scale.setScalar(1 - 0.12 * move);
  } };
}
export const SCENES = { 'q-ask-the-way': make };
