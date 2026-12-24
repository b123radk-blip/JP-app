// 部長 head of a department (w1499460): an office. The head, the biggest figure, sits at the big desk across the end; her
// staff queue before it. One lays down a sheet, she looks at him over her glasses, inks the seal and tock: a red round;
// he goes to the back of the queue. Next: tock. The third brings her lunch: tock, a red round on the rice ball; she looks
// at it. Loop 10 s: three turns of 2.2 s (0-6.6), then held 6.6-10: her seal raised, the staff lined up before her.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { ball, still } from './toy-people-kit.js';
import { office, bossDesk, inkpad, seal, sheet, lunch, SLOPE, DESK } from './q-stamp-boss-parts.js';

const LOOP = 10, C = 2.2, SLOT = [0.68, 0.45, 0.225], QZ = 0.08, DX = 1.13, DZ = 0.11;
const RAISED = [0.83, 0.72, 0.11], PAD = [1.04, 0.465, 0.18], HIGH = [0.9, 0.535, 0.19], DOWN = [0.96, 0.485, 0.155];
const KEYS = [[0, RAISED]];
for (let c = 0; c < 3; c++) {
  const s = c * C;
  KEYS.push([s + 0.55, [PAD[0], PAD[1] + 0.05, PAD[2]]], [s + 0.72, PAD], [s + 0.85, [PAD[0], PAD[1] + 0.05, PAD[2]]], [s + 1.15, HIGH], [s + 1.32, DOWN], [s + 1.48, DOWN], [s + 1.75, HIGH]);
}
KEYS.push([6.55, HIGH], [7.2, RAISED], [LOOP, RAISED]);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z, ry = 0) => { o.position.copy(L(x, y, z)); o.rotation.y = ry; group.add(o); return o; };
  put(office(u), 0, 0, 0); put(bossDesk(u), DX, 0, DZ);
  put(inkpad(u), PAD[0], DESK, PAD[2]);
  const stamp = seal(u); group.add(stamp);

  const bu = u * 1.2;
  const boss = toy(bu, { age: 'adult', hair: 'bob', hairColor: 0xb9b6b4, outfit: 'suit', top: 0x1f2f5c, bottom: 0x1f2f5c, tie: 0x1f2f5c, glasses: 0x6a2130 });
  const pin = still(u, [[ball(0.014, 0, 0, 0), 0xffc83a]], 'pin', { glow: 0.6 }); group.add(boss.group, pin);
  const su = u * 0.76;
  const staff = [
    toy(su, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'tee', top: 0xf4f4f0, bottom: 0x4a5568 }),
    toy(su, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'sweater', top: 0xd98c4a, bottom: 0x3f4654 }),
    toy(su, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'tee', top: 0x5fb49c, bottom: 0x59606e }),
  ];
  for (const s of staff) group.add(s.group);
  const meal = lunch(u), things = [sheet(u), sheet(u), meal];
  for (const t of things) group.add(t.group);

  const axis = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), w = new THREE.Vector3();
  const inGroup = (t, p, out) => out.copy(p).applyAxisAngle(axis, t.group.rotation.y).add(t.group.position);
  const local = (t, p) => p.clone().sub(t.group.position).applyAxisAngle(axis, -t.group.rotation.y);

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const fresh = 1 - between(v, 9.2, 9.8);

    // the head of the department
    let i = 1; while (i < KEYS.length - 1 && v > KEYS[i][0]) i++;
    const [t0, p0] = KEYS[i - 1], [t1, p1] = KEYS[i], k = EASE.smooth(between(v, t0, t1));
    boss.reset(); boss.idle(time, LOOP);
    boss.group.position.copy(L(DX, 0, -0.09)); boss.group.rotation.y = -0.22;
    boss.sit(1, 0.25 * u);
    const look = inOut(v, 0.25, 0.3, 0.8, 0.25) + inOut(v, C + 0.25, 0.3, C + 0.8, 0.25);
    const down = inOut(v, 0.85, 0.25, 1.5, 0.3) + inOut(v, C + 0.85, 0.25, C + 1.5, 0.3) + inOut(v, 2 * C + 0.7, 0.3, 2 * C + 2.05, 0.35);
    const stamps = bump(v, 1.22, 0.3) + bump(v, C + 1.22, 0.3) + bump(v, 2 * C + 1.22, 0.3);
    boss.lean(0.14 * down + 0.06 * stamps, 0);
    boss.face(look > 0.4 || (v > 2 * C + 1.45 && v < 2 * C + 2.2) ? 'thinking' : v > 6.9 ? 'smile' : 'neutral', 1);
    boss.look(-0.55 * look - 0.35 * down, -0.14 * look - 0.34 * down + 0.04, 0.07 * inOut(v, 2 * C + 1.5, 0.3, 2 * C + 2.05, 0.3));
    boss.blink(bump(v, 2.05, 0.18) + bump(v, 7.9, 0.18));
    w.copy(L(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k)));
    boss.arm('R', local(boss, w), 1);
    boss.arm('L', local(boss, a.copy(L(DX + 0.11, DESK + 0.035, DZ + 0.01))), 1);
    inGroup(boss, boss.handPos('R', b), stamp.position); stamp.position.z += 0.035 * u; stamp.position.x -= 0.012 * u;
    pin.position.copy(L(DX + 0.04, 0.585, 0.035));

    // the queue: after each turn the front one walks round to the back
    staff.forEach((s, n) => {
      let slot = n, m = 0, done = 0;
      for (let c = 0; c < 3; c++) { const q = between(v, c * C + 1.6, c * C + 2.45); if (q >= 1) done++; else { m = q; break; } }
      slot = (n - done + 3) % 3;
      const e = EASE.smooth(m), to = (slot + 2) % 3, leaving = slot === 0;
      s.reset(); s.idle(time + n * 1.7, LOOP);
      const x = lerp(SLOT[slot], SLOT[to], e), z = QZ - (leaving ? 0.25 * Math.sin(Math.PI * e) : 0);
      s.group.position.copy(L(x, 0, z));
      s.group.rotation.y = leaving ? lerp(0.75, -0.9, EASE.smooth(between(m, 0, 0.45)) - EASE.smooth(between(m, 0.5, 1))) : 0.75;
      s.legs(m * (leaving ? 2 : 0.8), bump(m, 0, 1));
      const turn = v - n * C, lay = inOut(turn, 0.2, 0.45, 1.5, 0.35);

      // the thing: held before the chest, laid on the sloping board, taken back
      const hold = a.copy(L(x + 0.1, 0.34 + (n === 2 ? -0.02 : 0), z + 0.11));
      const thing = things[n], desk = w.copy(L(DX - 0.17, DESK + 0.062, DZ + 0.043));
      if (n === 2) desk.y += 0.024 * u;
      thing.group.position.copy(hold).lerp(desk, lay);
      thing.group.position.y += 0.07 * u * Math.sin(Math.PI * lay);
      thing.group.rotation.set(n === 2 ? 0 : SLOPE * lay, 0.12 * (1 - lay), 0);
      const marked = v > n * C + 1.33 ? fresh : 0;
      thing.mark.visible = marked > 0.02; thing.mark.scale.setScalar(Math.max(0.01, marked));
      for (const [side, sx] of [['L', 1], ['R', -1]]) {
        const hand = b.copy(thing.group.position); hand.x += sx * 0.062 * u; hand.y -= (n === 2 ? 0.058 : 0.04) * u; hand.z -= 0.012 * u;
        s.arm(side, local(s, hand), 1);
      }
      const bow = inOut(turn, 1.6, 0.2, 1.85, 0.2);
      s.lean(0.12 * lay + 0.25 * bow, 0);
      s.face(n === 2 ? 'smile' : 'neutral', 1); s.look(0.15, 0.02 - 0.17 * lay); s.blink(bump(v, 1.3 + n * 2.4, 0.18) + bump(v, 8 + n * 0.3, 0.18));
    });
  } };
}
export const SCENES = { 'q-stamp-boss': make };
