// おばあさん grandmother (w1002330): a farmhouse kitchen; grandma bakes a cake. 10 s: 0 the last cake fades and she walks to
// the range; 1.1 the door opens, its glow on her face; 1.8 she draws out a high golden cake in thick mitts and 2.8 carries
// it to the table; 4.5 sugar falls from high up like snow; 6.0 a tiny pinch, a taste, a nod; 7.1 she blows a kiss of flour
// from her palm; 7.8 hands on hips behind the steaming cake, proud, until the loop starts again. The cat's head follows.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { room, table, steam, glow, shadow } from './scene-kit.js';
import { V3, hand, reachTo, outOf } from './q-grandpa-fishing-parts.js';
import { range, window_, pans, apron, cake, mitt, sifter, chair, cat } from './q-grandma-cake-parts.js';

const LOOP = 10, TOP = 0.27, SC = 1.15;
const smooth = (k) => k * k * (3 - 2 * k);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const walls = room(u, { w: 1.2, h: 1.02, d: 0.56, wall: 0xc9a77e, floor: 0x7c4a30 }); put(walls, 0.91, 0, -0.02);
  const oven = range(u); put(oven.group, 0.35, 0, -0.14); oven.group.rotation.y = 0.72;
  put(window_(u), 1.2, 0.76, -0.27);
  put(pans(u), 0.66, 0.96, -0.25);
  const tb = table(u, { w: 0.5, d: 0.27, h: TOP, color: 0x9a6a40 }); put(tb, 0.93, 0, 0.13);
  put(chair(u), 1.33, 0, 0.03).rotation.y = -0.4;
  const puss = cat(u); put(puss.group, 1.32, 0.245, 0.05); puss.group.rotation.y = -0.3; puss.group.scale.setScalar(1.12);
  const gm = toy(u, { age: 'elder', hair: 'bun', hairColor: 'white', glasses: 0x6a4a2c, outfit: 'dress', top: 0x3f6b74, bottom: 0x3f6b74, shoes: 0x4a2c22, skin: 'light' });
  gm.group.scale.setScalar(SC); group.add(gm.group); gm.group.add(apron(u));
  const ck = cake(u); group.add(ck.group);
  const mitts = [mitt(u), mitt(u)]; group.add(...mitts);
  const shaker = sifter(u); group.add(shaker);
  const snow = many([[new THREE.SphereGeometry(0.0055 * u, 7, 5), 0xffffff]], 100, 0.9); snow.userData.flies = true; snow.name = 'sugar'; group.add(snow);
  const vapour = steam(u, { w: 0.15, h: 0.24, n: 2 }); group.add(vapour);
  const face = glow(u, { color: 0xff8a32, w: 0.55 }); put(face, 0.45, 0.42, 0.04);
  const under = shadow(u, { w: 0.3, d: 0.16 }); group.add(under);

  // she stands at the range (turned to it) or behind the table (turned to us)
  const AT_OVEN = [0.63, -0.08], AT_TABLE = [0.92, -0.1], TURN = -1.2;
  const IN = V3(0.375, 0.242, -0.11), OUT = V3(0.485, 0.33, 0.0), SET = V3(0.9, TOP + 0.004, 0.13);
  const REST_M = [V3(1.09, TOP + 0.035, 0.17), V3(1.14, TOP + 0.045, 0.1)], REST_S = V3(0.73, TOP + 0.036, 0.15);
  const P = (p) => L(p.x, p.y, p.z);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const toOven = smooth(between(v, 0.15, 1.15)), back = smooth(between(v, 2.75, 3.9));
    const where = toOven * (1 - back);                                   // 1 at the range
    const walking = Math.max(bump(v, 0.15, 1.0), bump(v, 2.75, 1.15));
    const x = lerp(AT_TABLE[0], AT_OVEN[0], where), z = lerp(AT_TABLE[1], AT_OVEN[1], where);
    const door = inOut(v, 1.1, 0.45, 2.75, 0.55), pinch = inOut(v, 5.95, 0.35, 6.3, 0.25), taste = inOut(v, 6.3, 0.35, 6.85, 0.3);
    const shake = inOut(v, 4.35, 0.45, 5.55, 0.4), kiss = inOut(v, 7.05, 0.35, 7.55, 0.3), proud = v > 5 ? smooth(between(v, 7.6, 8.1)) : 1 - smooth(between(v, 0.1, 0.6));
    const nod = bump(v, 6.75, 0.32) + bump(v, 7.07, 0.28);

    gm.reset(); gm.idle(t, LOOP);
    gm.group.position.copy(L(x, 0, z)); gm.group.rotation.y = TURN * where;
    under.position.copy(L(x, 0.004, z)); under.set(0.7);
    gm.legs(v * 1.9, walking);
    gm.face('smile', 0.45 + 0.5 * proud); gm.blink(Math.max(bump(v, 3.3, 0.22), bump(v, 8.8, 0.22), taste));
    gm.lean(0.16 * inOut(v, 1.45, 0.4, 2.25, 0.4), 0);
    const atCake = inOut(v, 3.6, 0.5, 6.0, 0.4);
    gm.look(0.1 * shake - 0.14 * kiss, -0.1 - 0.28 * where - 0.26 * atCake + 0.2 * taste - 0.22 * nod + 0.12 * proud + 0.2 * kiss, 0.3 * shake);

    // the cake: hidden in the closed range, out with the mitts, onto the table; it fades before the loop starts
    const draw = smooth(between(v, 1.85, 2.75)), carry = smooth(between(v, 2.75, 3.9)), down = smooth(between(v, 3.8, 4.25));
    const fwd = V3(Math.sin(gm.group.rotation.y), 0, Math.cos(gm.group.rotation.y));
    const held = V3(x + fwd.x * 0.22, 0.34, z + fwd.z * 0.22);
    let c = SET;
    if (v >= 0.7 && v < 4.25) c = IN.clone().lerp(OUT, draw).lerp(held, carry).lerp(SET, down);
    ck.group.position.copy(P(c));
    const vis = v < 0.7 ? 1 - smooth(between(v, 0.2, 0.65)) : 1;
    ck.group.scale.setScalar(1.15 * Math.max(0.001, vis)); ck.group.visible = vis > 0.01;
    ck.dust(v < 0.7 ? 1 : v < 4.6 ? 0 : smooth(between(v, 4.7, 5.6)));
    oven.step(door, Math.max(door, 0.12));
    face.set(0.4 * door);

    // hands: each target is blended on from where the arm rests, so no gesture cuts into the next
    const work = inOut(v, 0.9, 0.7, 4.3, 0.45), blow = smooth(between(v, 7.35, 7.6));
    const side = V3(fwd.z, 0, -fwd.x);                                   // her left
    for (const [s, name] of [[1, 'L'], [-1, 'R']]) {
      const p = outOf(gm, gm.handPos(name));
      const toward = (q, k) => { if (k > 0) p.lerp(q, k); };
      const own = (a, b, c) => outOf(gm, V3(a * u, b * u, c * u)), hip = own(s * 0.135, 0.31, 0.02);
      toward(P(c).addScaledVector(side, s * 0.14 * u).addScaledVector(fwd, -0.03 * u).add(V3(0, 0.025 * u, 0)), work);
      if (s > 0) toward(hip, shake);
      else {
        toward(L(0.76 + 0.026 * Math.sin(v * 26) * bump(v, 4.6, 1.1), 0.54, 0.18), shake);
        toward(P(SET).add(V3(-0.05 * u, 0.19 * u, -0.02 * u)), pinch);
        toward(own(-0.02, gm.dims.neck / u + 0.05, 0.15), taste);
        toward(own(-0.05 - 0.13 * blow, gm.dims.neck / u + 0.03, 0.16 + 0.05 * blow), kiss);
      }
      toward(hip, proud);
      reachTo(gm, name, p, 1);
    }

    const onHands = smooth(between(v, 0.75, 1.2)) * (1 - smooth(between(v, 4.25, 4.6)));
    ['L', 'R'].forEach((name, i) => {
      const h = hand(gm, name), m = mitts[i];
      m.position.copy(P(REST_M[i])).lerp(h, onHands); m.position.y += 0.08 * u * Math.sin(Math.PI * onHands);
      m.rotation.set(lerp(-Math.PI / 2, 0.5, onHands), gm.group.rotation.y * onHands, i ? -0.2 : 0.2);
    });
    const inR = smooth(between(v, 4.3, 4.65)) * (1 - smooth(between(v, 5.6, 5.95)));
    const rh = hand(gm, 'R');
    shaker.position.copy(P(REST_S)).lerp(rh.clone().add(V3(0.025 * u, -0.005 * u, 0.045 * u)), inR);
    shaker.rotation.z = -1.9 * inR * smooth(between(v, 4.55, 4.8)) * (1 - smooth(between(v, 5.35, 5.55))) + 0.2 * Math.sin(v * 26) * bump(v, 4.6, 1.1);

    const mouthOfShaker = shaker.position;
    for (let i = 0; i < 70; i++) {
      const born = 4.65 + 0.9 * (i / 70), k = between(v, born, born + 0.55), end = P(SET).add(V3((rand(i, 1) - 0.5) * 0.17 * u, (0.175 + 0.01 * rand(i, 3)) * u, (rand(i, 2) - 0.5) * 0.14 * u));
      const q = mouthOfShaker.clone().lerp(end, k); q.x += 0.012 * u * Math.sin(k * 9 + i);
      snow.set(i, q.x, q.y, q.z, k > 0 && k < 1 ? 0.6 + 0.7 * rand(i, 4) : 0, 0);
    }
    const lips = outOf(gm, V3(-0.02 * u, gm.dims.neck + 0.075 * u, 0.15 * u));
    for (let i = 0; i < 30; i++) {
      const k = between(v, 7.38 + 0.2 * rand(i, 5), 8.3 + 0.3 * rand(i, 6)), e = 1 - (1 - k) * (1 - k);
      snow.set(70 + i, lips.x + (-0.22 * e + (rand(i, 7) - 0.5) * 0.14 * k) * u, lips.y + (0.02 * e + (rand(i, 8) - 0.5) * 0.14 * k) * u, lips.z + 0.18 * e * u, k > 0 && k < 1 ? Math.sin(Math.PI * k) * (0.8 + 0.8 * rand(i, 9)) : 0, 0);
    }
    snow.commit();
    vapour.position.copy(P(c)).add(V3(0, 0.19 * u, -0.02 * u)); vapour.set((v < 0.7 ? vis : smooth(between(v, 1.6, 2.4))) * 0.6, v / LOOP * 3);

    // the cat: whole head after the cake
    const cp = v >= 0.7 && v < 1.6 ? P(SET).lerp(ck.group.position, smooth(between(v, 0.7, 1.6))) : ck.group.position, dx = cp.x - puss.group.position.x, dz = cp.z - puss.group.position.z, dy = cp.y - (puss.group.position.y + 0.19 * u);
    puss.head.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)) * 0.8 - 0.06 * bump(v, 4.7, 1.2), Math.max(-1.35, Math.min(1.35, Math.atan2(dx, dz) - puss.group.rotation.y)), 0.14 * bump(v, 8.4, 1.0));
    puss.group.scale.set(1.12, 1.12 * (1 + 0.015 * Math.sin((v / LOOP) * 25.1)), 1.12);
  } };
}
export const SCENES = { 'q-grandma-cake': make };
