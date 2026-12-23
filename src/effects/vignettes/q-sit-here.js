// ここ here (w1288810): an open-air theatre at dusk, eight identical seats, an old lady in the middle. 0.5 the dog sniffs
// at the far end and jumps on the wrong seat (1.2); she shakes her head, smiles, pats the seat right beside her twice
// (2.8, 3.3: a warm light grows on it) and points straight down (3.8). The dog tilts its head, trots over (4.9), hops
// into the light (5.8), turns once and sits against her; held with her hand on the lit place (7.2-9.1); it hops down
// and goes back to the far end (10 s).
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { glow, shadow, beam } from './scene-kit.js';
import { seats, litSeat, theatre, shawl, finger, seatX, SEAT } from './q-sit-here-parts.js';

const LOOP = 10, HERE = 3, WRONG = 6, U = 1.15, DU = 0.94, FLOOR = 0.23;
const soft = (k) => k * k * (3 - 2 * k);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = theatre(u); set.position.copy(L(0, 0, 0)); group.add(set);
  const row = seats(u); row.position.copy(L(0, 0, -0.02)); group.add(row);
  const lit = litSeat(u); lit.position.copy(L(seatX(HERE), 0.001, -0.018)); lit.scale.setScalar(1.012); group.add(lit);
  const halo = glow(u, { color: 0xffa640, w: 0.62, h: 0.78, power: 1.2 }); halo.position.copy(L(seatX(HERE), 0.37, -0.16)); group.add(halo);
  const spot = glow(u, { color: 0xffd27a, w: 0.26, h: 0.14, power: 1.3 }); spot.position.copy(L(seatX(HERE), SEAT, 0.07)); group.add(spot);
  const pool = glow(u, { color: 0xffb050, w: 0.46, h: 0.13, power: 1.4 }); pool.position.copy(L(seatX(HERE), 0.012, 0.13)); group.add(pool);
  const shaft = beam(u, { len: 0.82, r0: 0.025, r1: 0.125, color: 0xffc468 }); shaft.rotation.z = -Math.PI / 2; shaft.position.copy(L(seatX(HERE) + 0.02, 1.04, 0.02)); group.add(shaft);
  const lamps = [0.2, 1.46].map((x) => { const g = glow(u, { color: 0xffc880, w: 0.2 }); g.position.copy(L(x, 0.625, -0.27)); group.add(g); return g; });
  const lady = toy(u * U, { age: 'elder', hair: 'bun', hairColor: 'white', outfit: 'tee', top: 0x4a5a94, bottom: 0x3c4672, glasses: 0x3a2a22 }); group.add(lady.group);
  const wrap = shawl(u * U); group.add(wrap);
  const tip = finger(u * U); group.add(tip);
  const dog = toyDog(u * DU); group.add(dog.group);
  const under = shadow(u, { w: 0.22, d: 0.14 }); group.add(under);
  const her = L(seatX(2) - 0.04, 0, 0.0);
  const inHer = (x, y, z) => L(x, y, z).sub(her);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const go = (a, b) => soft(between(v, a, b));
    // the light: half with the first pat, full with the second, gone as the dog leaves
    const k = (0.55 * go(2.85, 3.15) + 0.45 * go(3.35, 3.65)) * (1 - go(9.25, 9.85));
    lit.visible = k > 0.01; lit.material.opacity = k;
    const breathe = 1 + 0.06 * Math.sin((v / LOOP) * Math.PI * 10);
    halo.scale.setScalar(0.45 + 0.55 * k); halo.set((0.85 + 0.15 * go(6.9, 7.4)) * k * breathe); spot.set(0.85 * k); pool.set(0.7 * k); shaft.set(k * breathe);
    for (const g of lamps) g.set(0.75);

    // the lady
    const pat = bump(v, 2.6, 0.5) + bump(v, 3.1, 0.5);                 // lifted between the touches
    const reachHere = inOut(v, 2.45, 0.35, 4.55, 0.4), point = inOut(v, 3.65, 0.3, 4.5, 0.3), rest = inOut(v, 6.9, 0.45, 9.2, 0.45);
    const shake = inOut(v, 1.85, 0.2, 2.45, 0.2);
    const lean = 0.17 * reachHere + 0.02 * rest;
    lady.reset(); lady.idle(t, LOOP);
    lady.group.position.copy(her); lady.sit(1, SEAT * u); lady.lean(0.06 * reachHere, lean);
    lady.face('smile', 1); lady.blink(Math.max(bump(v, 0.7, 0.18), bump(v, 5.2, 0.18), bump(v, 8.3, 0.18)));
    const watch = inOut(v, 4.6, 0.4, 6.5, 0.6);
    lady.look(0.38 + 0.22 * Math.sin(v * 13) * shake - 0.38 * shake + 0.25 * watch - 0.05 * rest, -0.08 - 0.22 * reachHere - 0.14 * rest, 0.03 * rest);
    // her left hand: two pats on the seat, a finger down on it, later resting on its front edge beside the dog
    const down = inOut(v, 2.6, 0.25, 3.0, 0.1) + inOut(v, 3.1, 0.25, 3.5, 0.15);
    const patAt = inHer(seatX(HERE) - 0.012, SEAT + 0.1 - 0.075 * Math.min(1, down), 0.075);
    const pointAt = inHer(seatX(HERE) - 0.005, SEAT + 0.1 - 0.012 * bump(v, 4.05, 0.35), 0.085);
    const hand = patAt.lerp(pointAt, point);
    const restAt = inHer(seatX(HERE) - 0.075, SEAT + 0.012, 0.11);
    const use = Math.max(reachHere, rest);
    if (rest > reachHere) hand.copy(restAt);
    lady.arm('L', hand, use);
    lady.arm('R', inHer(seatX(2) - 0.085, SEAT + 0.075, 0.085), 1);
    const p = lady.handPos('L');
    tip.visible = point > 0.05; tip.scale.setScalar(Math.max(0.01, point)); tip.position.copy(p).add(her); tip.position.y -= 0.018 * u; tip.position.z += 0.012 * u;
    wrap.position.copy(her); wrap.position.x += Math.sin(lean) * 0.25 * u; wrap.position.y = her.y + (SEAT + 0.29) * u - 0.02 * lean * u; wrap.position.z += 0.012 * u;
    wrap.rotation.z = -lean;

    // the dog
    const sniff = inOut(v, 0.35, 0.3, 0.9, 0.2), tilt = inOut(v, 4.05, 0.3, 4.6, 0.25);
    const up1 = between(v, 1.05, 1.5), off = between(v, 4.55, 4.95), trot = go(4.95, 5.75), up2 = between(v, 5.75, 6.2);
    const spin = go(6.2, 6.8), sit = inOut(v, 6.75, 0.35, 9.05, 0.2), down2 = between(v, 9.15, 9.5), home = go(9.5, 9.98);
    const X = [seatX(WRONG), seatX(HERE)];
    let x = X[0], y = 0, z = 0.19, ry = -0.35, walk = 0, phase = 0, roll = 0;
    const jump = (from, to, q, h) => lerp(from, to, q) + h * 4 * q * (1 - q);
    if (v < 1.05) { y = 0; ry = -0.45; }
    else if (v < 4.55) { y = jump(0, FLOOR, up1, 0.09); z = lerp(0.19, 0.0, soft(up1)); ry = -0.45; }
    else if (v < 4.95) { y = jump(FLOOR, 0, off, 0.07); z = lerp(0.0, 0.21, soft(off)); ry = lerp(-0.45, -1.45, soft(off)); }
    else if (v < 5.75) { x = lerp(X[0], X[1] + 0.05, trot); z = 0.21; ry = -1.45; walk = bump(v, 4.95, 0.8) ** 0.3; phase = trot * 3; }
    else if (v < 6.2) { x = lerp(X[1] + 0.05, X[1], soft(up2)); y = jump(0, FLOOR, up2, 0.11); z = lerp(0.21, 0.005, soft(up2)); ry = -1.45 - 1.0 * soft(up2); }
    else if (v < 9.15) { x = X[1]; y = FLOOR; z = 0.005; ry = lerp(-2.45, -2 * Math.PI - 0.2, spin); walk = bump(v, 6.2, 0.6) ** 0.4; phase = spin * 2; roll = 0.13 * sit; }
    else if (v < 9.5) { x = lerp(X[1], X[1] + 0.08, soft(down2)); y = jump(FLOOR, 0, down2, 0.07); z = lerp(0.005, 0.2, soft(down2)); ry = lerp(-0.2, 1.45, soft(down2)); }
    else { x = lerp(X[1] + 0.08, X[0], home); z = lerp(0.2, 0.19, home); ry = v < 9.8 ? 1.45 : lerp(1.45, -0.45, between(v, 9.8, 9.99)); walk = bump(v, 9.5, 0.48) ** 0.3; phase = home * 3; }
    dog.reset(); dog.idle(t, LOOP);
    dog.group.position.copy(L(x + 0.04 * sit, y, z + 0.05 * sit)); dog.group.rotation.set(0, ry, roll);
    if (walk > 0.001) dog.walk(phase, walk);
    dog.sit(sit);
    dog.wag(v * 2.4, v > 6.9 ? sit : inOut(v, 4.2, 0.3, 4.9, 0.3));
    dog.face(v > 7.3 && v < 9.0 ? 'happy' : 'neutral', inOut(v, 7.3, 0.3, 8.7, 0.3));
    // head: down to sniff, round to her, tipped sideways, up at her when settled
    const askHer = inOut(v, 1.6, 0.3, 4.6, 0.3), settled = inOut(v, 7.2, 0.4, 8.8, 0.3);
    const q = soft(Math.min(1, sit * 1.2));                      // seated: the look eases to his own seated one
    dog.look(lerp(0.5 * Math.sin(v * 5) * sniff - 0.55 * askHer - 0.1 * settled, -0.1 - 0.1 * settled, q), lerp(-0.55 * sniff + 0.14 * askHer, 0.45 * sit, q), lerp(0.4 * tilt + 0.14 * settled, 0.16 * settled, q));
    under.position.copy(L(x, v >= 1.5 && v < 4.55 || v >= 6.2 && v < 9.15 ? FLOOR - 0.008 : 0.004, z)); under.set(y > 0.01 && y < FLOOR - 0.01 ? 0.3 : 0.8);
  } };
}
export const SCENES = { 'q-sit-here': make };
