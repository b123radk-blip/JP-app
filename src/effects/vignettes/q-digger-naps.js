// 昼休み lunch break (w1426290): a building site at noon. The excavator digs, the roller goes to and fro, the mixer turns, a
// man hammers, all shaking in one rhythm (0-2.5). The steam whistle puffs (2.5) and everything stops mid-movement; a lark.
// The three walk to the planks, sit, put their helmets down and unpack lunch (3.2-5.6). Behind them the excavator lays its
// arm on the earth like a head on paws, its lamp eyes close, the roller leans on it (4-6.4). Hold 6.4-9.5: eating while the
// machines sleep, the sun straight above. Soft fade, loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many, PUFF } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { fader, glow } from './scene-kit.js';
import * as P from './q-digger-naps-parts.js';
const LOOP = 10, STOP = 2.5, S = 0.72;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (x, z, y = 0) => L(x, P.gy(z) + y, z);
  const add = (o, p) => { if (p) o.position.copy(p); group.add(o); return o; };
  add(P.scenery(u), L(0, 0, 0));
  const EX = 0.86, EZ = -0.18, BIG = 1.22;
  const dig = new THREE.Group(); dig.name = 'digger'; add(dig, at(EX, EZ));
  const body = P.excavatorBody(u); body.scale.x = -1; dig.add(body); dig.scale.setScalar(BIG);
  const eyes = P.lamps(u); eyes.group.position.set(0.02 * u, 0.55 * u, 0.045 * u); dig.add(eyes.group);
  const arm = new THREE.Group(); arm.name = 'digger-arm'; arm.position.set(0.1 * u, 0.22 * u, 0.1 * u); arm.rotation.y = -0.85; dig.add(arm);
  const boom = new THREE.Group(), stk = new THREE.Group(), bkt = new THREE.Group(); boom.name = 'boom-j'; stk.name = 'stick-j'; bkt.name = 'bucket-j';
  boom.add(P.boom(u), stk); stk.add(P.stick(u), bkt); bkt.add(P.bucket(u)); arm.add(boom);
  stk.position.x = P.BOOM * u; bkt.position.x = P.STICK * u;
  const roll = P.roller(u); add(roll.group); roll.group.scale.setScalar(1.18);
  const mix = P.mixer(u); add(mix.group, at(0.3, -0.24));
  const men = [
    { opts: { hair: 'sidepart', hairColor: 'black', skin: 'tan', mustache: true, top: 0x3a6a9a, bottom: 0x3a6a9a }, hat: 0xf8d02a, wrap: 0x3a7a5a, flask: 0xd8504a, seat: 0.27, from: [0.57, 0.04], yaw: 0.2 },
    { opts: { hair: 'ponytail', hairColor: 'brown', top: 0x4a8a72, bottom: 0x4a8a72 }, hat: 0xffffff, wrap: 0xe8708a, flask: 0x6aa8e0, seat: 0.45, from: [0.27, -0.04], yaw: 0 },
    { opts: { hair: 'short', hairColor: 'black', skin: 'warm', top: 0xd86a30, bottom: 0x4a5068 }, hat: 0xf8d02a, wrap: 0x4a5aa8, flask: 0xc8ccd4, seat: 0.63, from: [0.92, 0.23], yaw: -0.25 },
  ].map((m, i) => {
    const t = toy(u, { age: 'adult', outfit: 'sweater', shoes: 0x4a3426, ...m.opts }); t.group.scale.setScalar(S); add(t.group);
    const hat = add(P.helmet(u, m.hat)), box = P.lunch(u, m.wrap), sticks = add(P.chopsticks(u)), fl = i === 1 ? add(P.flask(u, m.flask)) : null;
    add(box.closed); add(box.open);
    return { ...m, t, hat, box, sticks, fl, i };
  });
  const flasks = add(P.flasks(u, [[0.27 - 0.085, P.gy(0.1) + 0.085, 0.11, 0xd8504a], [0.63 + 0.085, P.gy(0.1) + 0.085, 0.11, 0xc8ccd4]]), L(0, 0, 0));
  const hammer = add(P.hammer(u)), bird = P.lark(u); add(bird.group);
  const dust = many(PUFF(u, 0xd0ac80), 18, 0.5), puff = many(PUFF(u, 0xffffff), 12, 0.85); group.add(dust, puff);
  const sun = glow(u, { color: 0xfffbd0, w: 0.34, power: 1.4 }); add(sun, L(0.82, 1.08, -0.4));
  const fades = [dig, roll.group, ...men.map((m) => m.t.group)].map(fader);
  const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  // a point of a person's own frame (lengths u) -> group
  const own = (m, x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(u * S).applyAxisAngle(Y, m.t.group.rotation.y).add(m.t.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const w = Math.min(v, STOP), busy = 1 - between(v, STOP, STOP + 0.08);      // the work clock stops at noon
    const beat = w * Math.PI * 2 / 0.62, shake = Math.sin(beat * 3) * busy;
    // excavator: digging, frozen, then lying down
    const d = 0.5 - 0.5 * Math.cos(w * Math.PI * 2 / 2.1 + 0.3), lay = EASE.smooth(between(v, 4.0, 5.6));
    const a1 = lerp(lerp(0.3, 0.85, d), -0.04, lay), a2 = lerp(lerp(-1.25, -0.55, d), -1.05, lay), a3 = lerp(lerp(0.5, -0.5, d), 0.45, lay);
    boom.rotation.z = a1; stk.rotation.z = a2 - a1; bkt.rotation.z = a3;
    const breathe = Math.sin(v * Math.PI * 2 / 2) * between(v, 6.2, 6.8);
    dig.position.copy(at(EX, EZ)); dig.position.y += (shake * 0.004 + breathe * 0.004) * u; dig.scale.set(BIG, BIG * (1 + breathe * 0.008), BIG);
    const shut = EASE.smooth(between(v, 5.3, 6.4));
    eyes.lids.rotation.x = lerp(-0.35, Math.PI / 2, shut);
    // roller: to and fro, frozen, then over to lean on the digger
    const go = EASE.smooth(between(v, 4.3, 5.9)), lean = EASE.in(between(v, 5.7, 6.2));
    const rx = lerp(1.2 + 0.08 * Math.sin(w * 2.2), 1.24, go);
    roll.group.position.copy(at(rx, -0.27)); roll.group.position.y += (Math.abs(shake) * 0.004 + lean * 0.02) * u;
    roll.group.rotation.z = 0.17 * lean + wobble(v, 6.2, 0.5, 3) * 0.04;
    roll.drum.rotation.z = -(rx - 1.2) / 0.11;
    mix.drum.rotation.y = w * Math.PI * 4 / STOP; mix.group.position.copy(at(0.3, -0.24)); mix.group.position.y += shake * 0.004 * u;
    // the three people
    men.forEach((m) => {
      const c = m.t, i = m.i, walk = EASE.smooth(between(v, 3.0 + i * 0.12, 4.3 + i * 0.1)), sit = EASE.smooth(between(v, 4.3 + i * 0.1, 4.75 + i * 0.1));
      const [fx, fz] = m.from, sx = m.seat, sz = 0.1, x = lerp(fx, sx, walk), z = lerp(fz, sz, walk);
      c.reset(); c.idle(t + i, LOOP);
      c.group.position.copy(at(x, z)); c.group.position.y += (shake * 0.003 * (1 - walk)) * u;
      const heading = Math.atan2(sx - fx, sz - fz);
      const work = [0.7, -0.35, -0.6][i];
      c.group.rotation.y = lerp(lerp(work, heading, between(v, 2.9 + i * 0.1, 3.2 + i * 0.1)), m.yaw, between(v, 4.1 + i * 0.1, 4.45 + i * 0.1));
      c.legs(walk * Math.hypot(sx - fx, sz - fz) / (0.36 * S), inOut(v, 3.0 + i * 0.12, 0.2, 4.1 + i * 0.1, 0.2));
      c.sit(sit, 0.085 * u / S);
      c.face(v > 6 ? 'smile' : 'neutral', 1); c.blink(Math.max(bump(v, 1.6 + i * 0.5, 0.18), bump(v, 7.3 + i * 0.4, 0.2)));
      // eating: the right hand goes from the box to the mouth
      const bite = v > 6.0 ? EASE.smooth(Math.max(0, Math.sin((v - 6.0 - i * 0.55) * Math.PI * 2 / 1.7))) * between(v, 6.0, 6.5) : 0;
      const drink = i === 1 ? inOut(v, 7.6, 0.5, 8.6, 0.5) : 0;
      const eat = between(v, 5.5 + i * 0.1, 6.0 + i * 0.1);
      c.look((i - 1) * -0.1 + 0.3 * inOut(v, 7.0 + i * 0.7, 0.3, 7.9 + i * 0.7, 0.3) * (i === 2 ? -1 : 1), -0.22 * sit * (1 - bite * 0.5) - 0.1 * between(v, 0, 0.1) * (1 - walk) + 0.3 * drink, 0);
      c.lean(0.08 * sit + 0.1 * (1 - walk) * busy * (0.5 - 0.5 * Math.cos(beat)), 0);
      // work gestures, frozen at noon and dropped when they walk off
      const workK = 1 - between(v, 2.9, 3.3);
      const swing = 0.5 - 0.5 * Math.cos(beat);
      if (workK > 0) {
        if (i === 0) c.arm('R', [-0.12 * u, (0.42 + 0.22 * swing) * u, (0.2 - 0.05 * swing) * u], workK);
        else { c.arm('R', [-0.07 * u, (0.38 + 0.04 * swing) * u, 0.2 * u], workK); c.arm('L', [0.07 * u, (0.38 - 0.03 * swing) * u, 0.2 * u], workK); }
      }
      // helmet: off the head, onto the earth beside the feet
      const off = EASE.smooth(between(v, 4.8 + i * 0.1, 5.4 + i * 0.1));
      c.head.updateMatrixWorld(true); group.updateMatrixWorld(true);
      const top = group.worldToLocal(c.head.localToWorld(new THREE.Vector3(0, c.dims.headY + c.dims.headR * 0.36, 0)));
      const sideX = [-0.09, -0.09, 0.09][i], down = at(sx + sideX, 0.25, 0.004);
      m.hat.position.copy(top).lerp(down, off); m.hat.position.y += Math.sin(off * Math.PI) * 0.06 * u;
      m.hat.rotation.set(-0.12 * (1 - off), c.group.rotation.y * (1 - off), 0); m.hat.scale.setScalar(lerp(S / 0.82, 0.62, off));
      if (off > 0 && off < 1) c.arm(i ? 'L' : 'R', [sideX * 1.6 * u, lerp(0.6, 0.12, off) * u, 0.12 * u], Math.sin(off * Math.PI));
      m.hat.visible = true;
      // lunch on the lap
      const lap = own(m, 0.0, 0.2, 0.165);
      m.box.closed.visible = v > 4.7 && v < 5.7 + i * 0.1; m.box.open.visible = v >= 5.7 + i * 0.1;
      m.box.closed.position.copy(lap); m.box.open.position.copy(lap); m.box.open.rotation.set(0.45, c.group.rotation.y, 0, 'YXZ');
      if (sit > 0.5) {
        const hold = between(v, 4.7, 5.0);
        c.arm('L', [0.08 * u, 0.215 * u, 0.16 * u], hold * (1 - (off > 0 && off < 1 && i ? Math.sin(off * Math.PI) : 0)));
        const hand = new THREE.Vector3(-0.07, 0.23, 0.17).lerp(new THREE.Vector3(-0.035, 0.37, 0.14), bite).lerp(new THREE.Vector3(-0.04, 0.39, 0.13), drink);
        c.arm('R', hand.multiplyScalar(u).toArray(), eat);
      }
      const hp = c.handPos('R').multiplyScalar(S).applyAxisAngle(Y, c.group.rotation.y).add(c.group.position);
      m.sticks.visible = v > 5.9 && drink < 0.02;
      m.sticks.position.copy(hp).add(tmp.set(0.01 * u, 0.02 * u, 0.035 * u)); m.sticks.rotation.z = -0.15 + 0.3 * bite;
      if (m.fl) {
        const stand = at(sx - 0.085, 0.11, 0.085);
        m.fl.visible = v > 4.9; m.fl.position.copy(stand.lerp(tmp.copy(hp).add(new THREE.Vector3(0, -0.05 * u, 0.04 * u)), Math.min(1, drink * 1.6)));
        m.fl.rotation.set(-0.5 * drink, 0, 0);
      }
      if (i === 0) {                                                 // the hammer stays in his hand until he walks off
        hammer.visible = v < 3.1; hammer.position.copy(hp).add(tmp.set(0, 0, 0.03 * u)); hammer.rotation.set(0, 0, lerp(-1.5, -0.2, swing));
      }
    });
    // dust from the work, the whistle's white cloud
    const src = [[1.34, 0.08, 0.02], [0.44, -0.08, 0.2], [rx - 0.1, -0.22, 0.02]];
    for (let i = 0; i < 18; i++) {
      const [x, z, y] = src[i % 3], q = (w * 1.6 + i * 0.37) % 1, p = at(x + (((i * 0.7549) % 1) - 0.5) * 0.18 * (0.4 + q), z + 0.04, y + q * 0.09);
      dust.set(i, p.x, p.y, p.z, Math.sin(q * Math.PI) * 0.7 * (1 - between(v, STOP, STOP + 0.9)));
    }
    dust.commit();
    for (let i = 0; i < 12; i++) {
      const q = between(v, STOP + i * 0.07, STOP + 1.3 + i * 0.07), p = L(0.225 + (((i * 0.7549) % 1) - 0.35) * 0.16 * q, P.gy(-0.1) + 0.56 + q * (0.22 + (i % 4) * 0.04), -0.08);
      puff.set(i, p.x, p.y, p.z, Math.sin(Math.min(1, q * 1.1) * Math.PI) * (0.6 + (i % 3) * 0.35));
    }
    puff.commit();
    const fly = between(v, 3.0, 9.6);
    bird.group.visible = fly > 0 && fly < 1;
    bird.group.position.copy(L(1.36 - fly * 0.95, 0.9 + 0.07 * Math.sin(fly * 14) + 0.04 * Math.sin(v * 9), -0.2));
    bird.wings.scale.y = 1 + 0.6 * Math.sin(v * 22);
    sun.set(1, 0);
    const f = Math.min(between(v, 0, 0.4), 1 - between(v, 9.55, 10));
    fades.forEach((fd) => fd(f));
    if (f < 0.99) for (const m of men) for (const o of [m.hat, m.box.closed, m.box.open, m.sticks, m.fl]) if (o) o.visible = o.visible && f > 0.5;
    flasks.visible = v > 4.9 && f > 0.5;
    hammer.visible = hammer.visible && f > 0.5;
  } };
}
export const SCENES = { 'q-digger-naps': make };
