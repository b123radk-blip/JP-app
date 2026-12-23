// 勤める to work for a company (w1240825): an old bank, open at the front. Two days in one 10 s loop, each 5 s and the
// same: the sun comes up behind it, a father in glasses and a dark suit walks in from the left (0-0.5 s), lifts his hat
// to the stone lion (0.45-0.95), hangs it on his hook (1.3-1.55), sits at his place behind the brass grille, lamp on
// (2.0-4.15, the held picture: he stamps papers and hands a customer her coins), lamp off, hat on, out into the
// evening (4.5-5).
import * as THREE from 'three';
import { acts, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball, pillow } from './toy-people-kit.js';
import { glow, fader } from './scene-kit.js';
import { bank, safe, counter, lamp, lion, pavement, fedora, briefcase, stamp, coins, sun } from './q-bank-clerk-parts.js';

const LOOP = 10, DAY = 5;
const E = (k) => k * k * (3 - 2 * k);
const ramp = (v, a, b) => E(between(v, a, b));
const win = (v, a, b, c, d) => ramp(v, a, b) - ramp(v, c, d);
// [time, value] keys, eased between
const keys = (v, list) => { let i = 0; while (i < list.length - 2 && v > list[i + 1][0]) i++; const [a, x] = list[i], [b, y] = list[i + 1]; return lerp(x, y, ramp(v, a, b)); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { if (x !== undefined) o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(bank(u), 0, 0, 0); add(pavement(u), 0, 0, 0); add(counter(u), 0, 0, 0);
  add(safe(u), 0.94, 0.54, -0.27);
  const li = add(lion(u), 0.245, -0.02, 0.06); li.rotation.y = 0.45; li.scale.setScalar(1.12);
  const own = (o) => { o.traverse((m) => { if (m.isMesh) m.material = m.material.clone(); }); return o; };

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x27304a, bottom: 0x222a40, shoes: 0x2a1c16, tie: 0xb8342c, glasses: true });
  add(man.group); man.group.scale.setScalar(0.95);
  const badge = still(u, [[pillow(0.038, 0.026, 0.008, 0.4), 0xf2bd3c], [ball(0.006, -0.008, 0, 0.005), 0x27304a]], 'badge', { glow: 0.5 }); badge.position.set(0.048 * u, 0.15 * u, 0.088 * u); man.group.getObjectByName('torso').add(badge);
  own(man.group);
  const hat = own(add(fedora(u))); hat.scale.setScalar(0.88);
  const bag = own(briefcase(u));
  const lady = toy(u, { age: 'elder', hair: 'bun', outfit: 'sweater', top: 0x8a4a66, bottom: 0x44384a, skirt: true });
  add(lady.group, 1.3, 0, 0.2); lady.group.scale.setScalar(0.85); own(lady.group);
  const manFade = fader(man.group), hatFade = fader(hat); man.group.add(bag);
  const bagFade = fader(bag), ladyFade = fader(lady.group);
  const mark = add(stamp(u)), money = add(coins(u));
  const [foot, shade, bulb] = lamp(u); [foot, shade, bulb].forEach((m) => add(m, 0.675, 0.33, 0.14)); own(shade); own(bulb);
  const light = glow(u, { color: 0xffd27a, w: 0.46, h: 0.36 }), sky = glow(u, { color: 0xff8a3c, w: 1.5, h: 1.0 }), halo = glow(u, { color: 0xffdf8a, w: 0.38 });
  add(light, 0.73, 0.41, 0.19); add(sky, 0.92, 0.55, -0.4); add(halo, 0.9, 0.9, -0.38);
  const orb = own(add(sun(u))); const sunFade = fader(orb);
  const head = new THREE.Vector3(), U = (a) => a.map((c) => c * u), seat = 0.22;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, d = v % DAY;
    const here = ramp(d, 0, 0.2) * (1 - ramp(d, 4.82, 5));

    // where he is
    const x = keys(d, [[0, 0.22], [0.5, 0.46], [0.9, 0.46], [1.35, 0.6], [1.55, 0.6], [1.9, 0.94], [4.12, 0.94], [4.38, 0.62], [5, 0.22]]);
    const z = keys(d, [[0, 0.25], [0.9, 0.25], [1.35, -0.09], [1.9, -0.11], [4.12, -0.11], [4.38, -0.09], [4.95, 0.25], [5, 0.25]]);
    const ry = keys(d, [[0, 1.2], [0.4, 1.2], [0.58, -0.75], [0.82, -0.75], [1.0, 1.9], [1.25, 1.9], [1.4, -2.7], [1.5, -2.7], [1.68, 1.45], [1.82, 1.45], [2.0, 0], [4.03, 0], [4.16, -1.55], [4.3, -2.3], [4.55, -0.9], [5, -1.1]]);
    const walking = Math.max(win(d, 0, 0.05, 0.42, 0.55), win(d, 0.9, 1.0, 1.28, 1.38), win(d, 1.52, 1.62, 1.84, 1.94), win(d, 4.1, 4.22, 4.92, 5));
    const sit = win(d, 1.88, 2.05, 4.02, 4.16), at = win(d, 2.0, 2.15, 3.95, 4.1);

    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(x, 0, z)); man.group.rotation.y = ry;
    man.legs((x - z) / (d > 4 ? 0.7 : 0.46), walking * (d > 4 ? 0.7 : 1)); man.sit(sit, seat * u);
    man.face('smile', 0.45); man.blink(Math.max(bump(d, 2.35, 0.16), bump(d, 3.75, 0.16)));
    const tap = Math.max(bump(d, 2.3, 0.26), bump(d, 2.66, 0.26)), give = win(d, 2.95, 3.3, 3.65, 3.9);
    man.look(0.42 * give * ramp(d, 3.05, 3.25), -0.26 * at * (1 - 0.8 * give), 0);
    man.lean(0.12 * at * (1 - give * 0.5) + 0.25 * bump(d, 0.6, 0.4), 0);

    // his hands: briefcase on the way; the hat to the lion, to the hook and back; stamp and coins at the desk
    const lift = win(d, 0.5, 0.68, 0.82, 0.98), hang = win(d, 1.3, 1.45, 1.52, 1.68), take = win(d, 4.18, 4.32, 4.4, 4.56);
    const R = Math.max(lift, hang, take);
    if (R > 0) man.arm('R', U([-0.24, 0.78, 0.1]), R);
    else if (at > 0) man.arm('R', U([-0.1, 0.4 + 0.07 * (1 - tap) - 0.02 * tap, 0.2]), at);
    if (give > 0) man.arm('L', U([lerp(0.07, 0.17, ramp(d, 3.15, 3.5)), 0.39, 0.21]), give);
    else if (at > 0) man.arm('L', U([0.1, 0.37, 0.18]), at);
    man.flush();
    manFade(here);
    group.updateMatrixWorld(true);

    const rh = man.handPos('R').multiplyScalar(man.group.scale.x).applyEuler(man.group.rotation).add(man.group.position);
    head.set(0, (man.dims.headY + 0.082 * u), -0.012 * u); man.head.localToWorld(head); group.worldToLocal(head);
    const hook = L(0.59, 0.6, -0.2), inHand = rh.clone(); inHand.z += 0.02 * u;
    const off = win(d, 0.52, 0.66, 0.84, 0.98);
    const onHook = win(d, 1.42, 1.56, 4.22, 4.44);
    const toHand = Math.max(off, win(d, 1.28, 1.4, 1.5, 1.6), win(d, 4.18, 4.3, 4.42, 4.6));
    hat.position.copy(head).lerp(inHand, toHand).lerp(hook, onHook);
    hat.rotation.set(-0.12 * (1 - onHook) + 0.45 * onHook, 0, 0.3 * off);
    hatFade(Math.max(here, onHook > 0.99 ? 1 : 0));

    const carried = 1 - win(d, 1.85, 2.0, 4.08, 4.2);
    bag.position.copy(man.handPos('L')); bag.position.x += 0.012 * u; bag.position.z += 0.012 * u; bag.rotation.y = -ry * 0.4;
    bagFade(here * carried);

    // the desk
    const holding = ramp(d, 2.05, 2.2) * (1 - ramp(d, 2.8, 2.95));
    mark.position.copy(L(0.85, 0.338, 0.135)).lerp(rh.clone().setY(rh.y - 0.06 * u), holding);
    const paid = ramp(d, 3.15, 3.5), taken = ramp(d, 3.6, 3.95);
    money.position.copy(L(lerp(1.02, 1.11, paid) + 0.08 * taken, 0.345 + 0.04 * bump(d, 3.75, 0.35), 0.15 + 0.05 * taken));
    money.scale.setScalar(Math.max(0.001, win(d, 2.95, 3.15, 3.9, 4.08)));

    const on = win(d, 1.98, 2.08, 4.05, 4.15);
    light.set(0.7 * on, 0); bulb.material.emissiveIntensity = 0.1 + 1.1 * on; bulb.material.color.setScalar(0.45 + 0.55 * on);

    // the customer
    lady.reset(); lady.idle(t + 1.7, LOOP);
    lady.group.rotation.y = -0.75; lady.face('smile', 0.6); lady.look(0, -0.08);
    const reachK = win(d, 3.45, 3.65, 3.95, 4.15);
    if (reachK > 0) lady.arm('R', U([-0.08, 0.4, 0.2]), reachK);
    lady.flush(); ladyFade(win(d, 2.15, 2.5, 4.3, 4.65));

    // the sun over the roof, warm at both ends of the day
    const p = d / DAY, ends = 1 - Math.sin(Math.PI * p);
    orb.position.copy(L(lerp(0.3, 1.42, p), 0.88 + 0.33 * Math.sin(Math.PI * p), -0.42));
    halo.position.copy(orb.position); halo.position.z -= 0.01 * u;
    const sunUp = ramp(d, 0, 0.3) * (1 - ramp(d, 4.7, 5));
    sunFade(sunUp); halo.set(0.6 * sunUp, 0); sky.set(0.55 * ends * ends + 0.05, 0);
  } };
}
export const SCENES = { 'q-bank-clerk': make };
