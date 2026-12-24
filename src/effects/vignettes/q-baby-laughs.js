// 赤ちゃん baby (w1383260): a stern baby in a high chair; three adults try to make it laugh and fail, the old basset hound
// sneezes and the baby laughs with its whole body. 10 s: 0-1.7 father peek-a-boo; 1.7-3.4 grandmother's rattle and
// puffed cheeks, a slow blink; 3.3-5.0 uncle dances with a colander on his head, the baby looks away; 5.0-5.8 they give
// up; 5.7-6.3 sneeze; 6.3-6.8 stare and twitch; 6.8-9.4 laughing (held); 9.4-10 calm again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { ball, still } from './toy-people-kit.js';
import { shadow } from './scene-kit.js';
import { baby, highChair, colander, rattle, basset, livingRoom } from './q-baby-laughs-parts.js';

const LOOP = 10, SEAT = 0.3, BX = 0.68, BZ = 0.08;
const floorY = (z) => -0.16 * z;
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = livingRoom(u); room.position.copy(L(0.82, 0, 0)); group.add(room);
  const put = (o, x, z, ry, y = floorY(z)) => { o.position.copy(L(x, y, z)); o.rotation.y = ry; group.add(o); };
  const chair = highChair(u, SEAT + 0.03); put(chair, BX, BZ, 0, -0.025);
  const kid = baby(u); put(kid.group, BX, BZ, 0, SEAT + 0.012);
  const A = u * 0.9;
  const dad = toy(A, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'sweater', top: 0x3f8a5c, bottom: 0x3a4258, mustache: true });
  const gran = toy(A, { age: 'elder', hair: 'bun', hairColor: 'white', outfit: 'dress', top: 0x9a5aa8, bottom: 0x9a5aa8, glasses: true });
  const uncle = toy(A, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', tie: 0xe2533a, mustache: true });
  put(dad.group, 0.32, -0.06, 0.4); put(gran.group, 1.12, -0.05, -0.4); put(uncle.group, 1.37, -0.12, -0.3);
  const col = colander(A, 0.14); col.position.y = 0.185 * A; col.rotation.set(-0.16, 0, 0.1); uncle.head.add(col);
  const toyR = rattle(A); gran.group.add(toyR);
  const puffs = [-1, 1].map((s) => { const m = still(A, [[ball(0.05, 0, 0, 0, 1, 0.9, 0.8, 24), 0xf6b4a0]], 'puff'); m.position.set(s * 0.09 * A, 0.09 * A, 0.1 * A); gran.head.add(m); return m; });
  const dog = basset(u); put(dog.group, 0.96, 0.34, -0.3); dog.group.scale.setScalar(1.05);
  for (const [x, z, w] of [[BX, BZ, 0.5], [0.32, -0.06, 0.3], [1.12, -0.05, 0.3], [1.37, -0.12, 0.3], [0.96, 0.31, 0.34]]) { const s = shadow(u, { w, d: w * 0.55 }); put(s, x, z, 0, floorY(z) + 0.016); s.set(0.8); }

  return { group, step(t) {
    const C = acts(ctx, t, LOOP), v = C.u < 0 ? 0 : C.v;
    const T = timeline(v, { give: [4.95, 0.6], look: [7.7, 0.45], down: [8.5, 0.45], end: [9.35, 0.6], stare: [6.2, 0.25] });
    const gone = T.end, give = T.give * (1 - timeline(v, { a: [6.3, 0.5] }).a);
    // --- the three adults ---
    for (const p of [dad, gran, uncle]) { p.reset(); p.idle(t, LOOP); p.face('smile', 1); }
    const after = T.look - T.down, atDog = T.down - gone;
    // father: hides behind his hands, then opens them wide
    const hide = inOut(v, 0.05, 0.3, 0.95, 0.18), open = inOut(v, 1.0, 0.18, 1.65, 0.4), pa = Math.max(hide, open);
    for (const [side, s] of [['L', 1], ['R', -1]]) dad.arm(side, mix([s * 0.045, 0.69, 0.175], [s * 0.25, 0.66, 0.11], open / (hide + open || 1)).map((x) => x * A), pa);
    dad.group.rotation.y = 0.4 - 0.3 * inOut(v, 0.0, 0.3, 1.65, 0.4); dad.lean(0.14 * inOut(v, 0.1, 0.4, 1.8, 0.4) + 0.2 * give, 0); dad.blink(bump(v, 3.2, 0.2) + bump(v, 8.1, 0.2));
    dad.look(0.25 + 0.55 * after + 0.15 * atDog, -0.1 - 0.25 * give - 0.3 * atDog, 0);
    // grandmother: rattle and puffed cheeks
    const shake = inOut(v, 1.6, 0.35, 3.1, 0.35), sw = Math.sin(v * Math.PI * 9) * shake;
    gran.arm('R', [(-0.25 + 0.035 * sw) * A, (0.42 + 0.025 * sw) * A, 0.2 * A], shake);
    const hand = gran.handPos('R'); toyR.position.copy(hand); toyR.position.z += 0.045 * A; toyR.position.y += 0.02 * A; toyR.scale.setScalar(1.25); toyR.visible = true; toyR.rotation.z = lerp(2.6, 0.2 + 0.5 * sw, shake);
    const puff = inOut(v, 2.0, 0.3, 3.0, 0.25); puffs.forEach((m) => { m.visible = puff > 0.02; m.scale.setScalar(Math.max(0.01, puff * (1.05 + 0.12 * Math.sin(v * 14)))); });
    gran.face(puff > 0.5 ? 'neutral' : 'smile', 1); gran.lean(0.1 * shake + 0.2 * give, 0); gran.blink(bump(v, 4.5, 0.2) + bump(v, 8.4, 0.2));
    gran.look(-0.3 - 0.2 * after - 0.05 * atDog, -0.12 - 0.22 * give - 0.3 * atDog, 0);
    // uncle: stiff dance
    const dance = inOut(v, 3.25, 0.35, 4.75, 0.3), d = Math.sin((v - 3.25) * Math.PI * 2.4) * dance;
    uncle.arm('R', [-0.25 * A, (0.55 + 0.19 * d) * A, 0.12 * A], dance); uncle.arm('L', [0.23 * A, (0.55 - 0.19 * d) * A, 0.1 * A], dance);
    uncle.lean(0.22 * give, 0.2 * d); uncle.hop(0.035 * Math.abs(d)); uncle.legs(v * 1.2, dance * 0.7);
    uncle.blink(bump(v, 1.2, 0.2) + bump(v, 7.3, 0.2)); uncle.look(-0.3 - 0.45 * after - 0.05 * atDog, -0.08 - 0.25 * give - 0.3 * atDog, -0.1 * d);
    // --- the dog: a sneeze ---
    const pre = inOut(v, 5.45, 0.4, 5.9, 0.1), snap = inOut(v, 5.9, 0.12, 6.05, 0.4), fly = inOut(v, 5.9, 0.16, 6.2, 0.55);
    dog.head.rotation.set(-0.4 * pre + 0.5 * snap + 0.03 * Math.sin(t * Math.PI * 2 * 3 / LOOP), 0.1, 0.03);
    dog.head.position.z = (0.06 + 0.02 * snap) * u;
    dog.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * (2.25 * fly + 0.08 * pre); e.rotation.x = -0.3 * fly; });
    // --- the baby ---
    const laugh = inOut(v, 6.75, 0.3, 9.05, 0.45), ha = Math.sin(v * Math.PI * 5.2) * laugh, ho = Math.abs(Math.sin(v * Math.PI * 2.6)) * laugh;
    const smile = timeline(v, { a: [6.5, 0.25] }).a * (1 - gone);
    if (laugh > 0.25) kid.face.face('happy', lerp(0.6, 1, (laugh - 0.25) / 0.75));
    else if (smile > 0) kid.face.face('smile', smile * (0.8 + 0.2 * Math.sin(v * 30) * (v < 6.75 ? 1 : 0)));
    else kid.face.face('stern', v > 9 ? gone : 1 - T.stare);
    const yaw = -0.3 * inOut(v, 0.2, 0.4, 1.55, 0.3) + 0.28 * inOut(v, 1.8, 0.4, 2.3, 0.25) - 0.75 * inOut(v, 3.8, 0.45, 5.2, 0.4) + 0.1 * inOut(v, 6.1, 0.2, 6.5, 0.3);
    kid.head.rotation.set(-0.04 * T.stare + 0.04 * gone + (v > 5.9 && v < 6.6 ? 0.2 * bump(v, 5.95, 0.65) : 0) - 0.16 * laugh + 0.05 * ha, yaw, 0.14 * ho - 0.07 * laugh);
    kid.face.blink(bump(v, 2.55, 0.65) + bump(v, 0.6, 0.18) + bump(v, 5.3, 0.2) + bump(v, 9.7, 0.2));
    kid.group.position.copy(L(BX, SEAT + 0.012 + 0.026 * ho, BZ));
    kid.trunk.rotation.z = 0.04 * ha; kid.head.position.y = (0.19 + 0.006 * Math.sin(t * Math.PI * 2 * 4 / LOOP)) * u;
    kid.arms.forEach((a, i) => {
      const s = i ? 1 : -1, beat = Math.abs(Math.sin(v * Math.PI * 2.6 + (i ? Math.PI / 2 : 0)));
      a.rotation.set(-1.15 - 0.85 * laugh * beat, 0, s * (0.28 + 0.55 * laugh));
    });
    kid.arms[0].children[1].rotation.set(1.15, 0, 0.3);
    kid.legs.forEach((l, i) => { l.rotation.x = -0.85 * laugh * (0.5 - 0.5 * Math.cos(v * Math.PI * 5.2 + i * Math.PI)); });
  } };
}
export const SCENES = { 'q-baby-laughs': make };
