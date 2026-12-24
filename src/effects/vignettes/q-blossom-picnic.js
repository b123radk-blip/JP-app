// 花見 cherry blossom viewing (w1194660): a family picnics under an enormous cherry tree by a river. Everyone eats and
// pours, only grandfather looks up (0-3.6 s, one petal sinking the whole time). It lands in his red cup (3.6), he holds
// it out (4.0-5.6), they stop and look in (4.3), then all look up at the blossom (5.6), held to 8.8; back to lunch by 10.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import * as P from './q-blossom-picnic-parts.js';
const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), gy = P.gy;
  const bank = P.bank(u, L); group.add(bank.group);
  const tree = P.blossomTree(u); tree.position.copy(L(0, 0, 0)); group.add(tree);
  const lamps = P.lanterns(u, L); group.add(lamps.group);
  const tilt = Math.atan(P.SLOPE);
  const onBank = (obj, x, z, up = 0) => { obj.position.copy(L(x, gy(z) + up, z)); obj.rotation.x = tilt; group.add(obj); return obj; };
  onBank(P.sheet(u), 0.82, 0.04, 0.004);
  onBank(P.shoes(u), 0.96, 0.285);
  const box = onBank(P.lunch(u), 0.65, 0.17, 0.012); box.rotation.x = 0.38; box.scale.setScalar(1.12);
  const spare = P.cup(u); onBank(spare, 1.25, 0.17, 0.034);
  const who = [
    { x: 0.37, z: -0.02, yaw: 0.35, o: { age: 'adult', hair: 'sidepart', hairColor: 'black', glasses: true, outfit: 'sweater', top: 0x8fb4d9, bottom: 0x6b6257 } },
    { x: 0.64, z: -0.07, yaw: 0.12, o: { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0xf6d36b, bottom: 0x8a7f9c } },
    { x: 1.19, z: -0.02, yaw: -0.3, o: { age: 'adult', hair: 'bob', hairColor: 'chestnut', outfit: 'tee', top: 0x9fd1b0, bottom: 0x4f6b8c } },
    { x: 0.91, z: 0.03, yaw: -0.05, o: { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', mustache: true, outfit: 'sweater', top: 0xb0664a, bottom: 0x55504a } },
  ];
  const people = who.map((w) => { const t = toy(u, w.o); t.group.position.copy(L(w.x, gy(w.z) + 0.008, w.z)); t.group.rotation.y = w.yaw; group.add(t.group); return t; });
  const [dad, mum, aunt, pa] = people;
  const bottle = P.flask(u), mumCup = P.cup(u), stick = P.skewer(u), rice = P.riceBall(u), red = P.sakeCup(u), petal = P.petalShape(u, 0.046, 0xffc4d8);
  group.add(bottle, mumCup, stick, rice, red, petal);
  const fall = many([[new THREE.CircleGeometry(0.011 * u, 10).scale(1, 0.7, 1), 0xffc9da]], 16, 0.9); fall.userData.flies = true; group.add(fall);
  fall.material.side = THREE.DoubleSide;
  // a palm target in a person's own frame, from a point given as [sideways, above the bank, forward]
  const hold = (t, side, a, b, k) => t.arm(side, [lerp(a[0], b[0], k) * u, lerp(a[1], b[1], k) * u, lerp(a[2], b[2], k) * u], 1);
  const inHand = (obj, t, side, dx = 0, dy = 0, dz = 0.035) => { const p = t.handPos(side); t.group.updateMatrix(); p.applyMatrix4(t.group.matrix); obj.position.set(p.x + dx * u, p.y + dy * u, p.z + dz * u); };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { show: [3.9, 0.8], stop: [4.3, 0.6], up: [5.6, 0.7], down: [9.0, 0.9], lower: [5.5, 0.7], follow: [2.2, 1.4] });
    const eat = 1 - T.stop + T.down, seen = T.stop - T.up, sky = T.up - T.down;
    bank.phase.value = v / LOOP;
    lamps.lamps.forEach((l, i) => { l.rotation.z = 0.07 * Math.sin((v / LOOP) * Math.PI * 4 + i * 1.7); });
    for (const p of people) { p.reset(); p.idle(t, LOOP); p.sit(1, 0); }
    // father pours for mother, she lifts her cup; aunt eats a dumpling then a rice ball
    const pour = inOut(v, 0.5, 0.7, 2.6, 0.7) , sip = inOut(v, 2.8, 0.6, 3.7, 0.5);
    hold(dad, 'L', [0.09, 0.2, 0.14], [0.19, 0.25, 0.13], pour);
    hold(mum, 'R', [-0.08, 0.2, 0.15], [-0.02, 0.34, 0.11], sip);
    const bite = inOut(v, 0.9, 0.6, 2.0, 0.6) + inOut(v, 2.9, 0.6, 3.8, 0.5);
    hold(aunt, 'R', [-0.11, 0.2, 0.15], [-0.04, 0.33, 0.12], bite);
    hold(aunt, 'L', [0.11, 0.16, 0.13], [0.11, 0.18, 0.13], 0);
    // grandfather's cup: in his lap, held out to the others, back again
    const out = T.show - T.lower;
    hold(pa, 'R', [-0.06, 0.17, 0.17], [-0.13, 0.3, 0.2], out);
    hold(pa, 'L', [0.05, 0.15, 0.16], [-0.02, 0.27, 0.2], out);
    // where they look
    const lookup = 0.5 * sky;
    dad.look(0.3 * eat * (1 - 0) + 0.6 * seen + 0.05 * sky, -0.34 * eat - 0.12 * seen + lookup);
    mum.look(-0.2 * eat + 0.5 * seen, -0.32 * eat - 0.18 * seen + lookup);
    aunt.look(0.12 * eat - 0.55 * seen - 0.08 * sky, -0.3 * eat - 0.14 * seen + lookup);
    const back = 1 - T.follow + T.down;                           // grandfather: head laid back, then down to the cup
    pa.look(-0.28 * out, lerp(-0.34, 0.66, Math.min(1, back + sky)) + 0.25 * out * (1 - sky), 0.04 * sky);
    pa.lean(-0.1 * Math.min(1, back + sky), 0);
    for (const p of [dad, mum, aunt]) p.lean(0.05 * seen - 0.07 * sky, 0);
    people.forEach((p, i) => {
      const open = i < 3 ? sky : sky * 0.8;
      if (open > 0.02) p.face('surprised', 0.42 * open); else p.face(i === 3 ? 'smile' : 'smile', 0.8);
      p.blink(bump((v + i * 1.3) % 4.6, 1.1, 0.18));
    });
    inHand(bottle, dad, 'L', 0.01, -0.045); bottle.rotation.z = -1.1 * pour;
    inHand(mumCup, mum, 'R', 0, 0.02);
    const second = v > 2.6 && v < 8.5;
    inHand(stick, aunt, 'R', 0, 0.005); stick.rotation.z = 0.35; stick.visible = !second;
    inHand(rice, aunt, 'R', 0, 0.022); rice.visible = second;
    const pr = pa.handPos('R'), pl = pa.handPos('L'); pa.group.updateMatrix();
    red.position.copy(pr).add(pl).multiplyScalar(0.5).applyMatrix4(pa.group.matrix); red.position.y += 0.035 * u; red.position.z += 0.02 * u; red.rotation.x = lerp(0.3, 0.62, out);
    // the one petal: a long sinking, turning, into the cup
    const f = v > 9.4 ? 0 : Math.min(1, Math.max(0, (v - 0.2) / 3.4)), end = red.position, from = L(0.93, 0.92, 0.1), s = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
    petal.position.lerpVectors(from, end, s);
    petal.position.x += (0.035 * Math.sin(f * Math.PI) + 0.035 * Math.sin(f * 17) * (1 - f)) * u;
    petal.position.y += 0.012 * u * f; petal.position.z += 0.012 * u * f;
    petal.rotation.set(lerp(f * 11, -0.65, f * f), Math.sin(f * 13) * (1 - f), f * 5 + 0.5);
    const ps = v < 8.8 ? Math.min(1, v / 0.4) : Math.max(0, 1 - (v - 8.8) / 0.5);
    petal.visible = ps > 0.02; petal.scale.setScalar(Math.max(0.02, ps));
    for (let i = 0; i < 16; i++) {                               // the others sink past, clear of the faces
      const g = (v / LOOP * (i % 3 ? 1 : 2) + rand(i, 1)) % 1, x = 0.2 + ((i * 0.7549) % 1) * 1.25, z = i % 2 ? -0.11 : 0.27 - rand(i, 3) * 0.03;
      const low = gy(z) + 0.02, p = L(x + 0.05 * Math.sin(g * 12 + i), lerp(0.98, low, g), z);
      fall.set(i, p.x, p.y, p.z, Math.min(1, g * 8, (1 - g) * 8), g * 9 + i);
    }
    fall.commit();
  } };
}
export const SCENES = { 'q-blossom-picnic': make };
