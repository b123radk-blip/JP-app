// 人口 "population" (w1367300): a mountain village. A big notice board shows four painted wooden figures, one above each of
// the four people, in their colours; the fifth place on its shelf is empty. 1.0 a small cry from the house (the window glows), all heads
// turn. 1.4-4.4 the young farmer goes in and comes back with a wrapped baby. 3.9 the old man buttons his jacket, puts on
// his hat, takes a tiny figure from his pocket, climbs the crate and stands it in the fifth place (6.2). All step back and
// look, the goat too. Five figures over five people until 9.1, then baby, hat and figure fade. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, fader } from './scene-kit.js';
import { toy } from './toy-people.js';
import { village, mountains, figure, goat, baby, hat, door, DOOR } from './q-village-plus-one-parts.js';

const LOOP = 10, HOOK = (i) => [0.41 + i * 0.17, i === 4 ? 0.853 : 0.93, -0.1];
const FOLK = [   // in the order of their hooks
  { x: 0.41, o: { age: 'elder', hair: 'bun', outfit: 'dress', top: 0x9a4cb8 }, fig: { top: 0x9a4cb8, hair: 0xc8c4c0, skirt: true } },
  { x: 0.58, o: { age: 'adult', hair: 'ponytail', hairColor: 'brown', outfit: 'dress', top: 0xe0463a }, fig: { top: 0xe0463a, hair: 0x6a4028, skirt: true } },
  { x: 0.75, o: { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'tee', top: 0x2f9e50, bottom: 0x5a4632 }, fig: { top: 0x2f9e50, hair: 0x2a2224 } },
  { x: 0.93, o: { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'suit', top: 0x2e5390, bottom: 0x35405a, mustache: 0xf0eee8 }, fig: { top: 0x2e5390, hair: 0xe8e6e0 } },
];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), pu = u * 0.66;
  const land = new THREE.Group(); land.name = 'land'; land.position.copy(L(0, 0.035, 0)); land.rotation.x = 0.13; group.add(land);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  land.add(mountains(u), village(u));
  const folk = FOLK.map((f) => { const t = toy(pu, f.o); land.add(t.group); return t; });
  const [granny, mum, dad, grandpa] = folk;
  const figs = FOLK.map((f, i) => { const m = figure(u, f.fig); m.position.copy(P(...HOOK(i))); land.add(m); return m; });
  const fifth = figure(u, { top: 0xffc830, hair: 0, baby: true }); land.add(fifth);
  const child = baby(u); land.add(child);
  const topper = hat(pu); grandpa.head.add(topper); const hatY = grandpa.dims.headY + grandpa.dims.headR * 0.72;
  const leaf = door(u); leaf.position.copy(P(DOOR.x - DOOR.w / 2, 0.012, DOOR.z - 0.005)); land.add(leaf);
  const nanny = goat(u); nanny.group.position.copy(P(0.22, 0, 0.2)); nanny.group.rotation.y = 0.75; nanny.group.scale.setScalar(1.05); land.add(nanny.group);
  const warm = glow(u, { color: 0xffc860, w: 0.3, h: 0.36 }); warm.position.copy(P(DOOR.x, 0.32, DOOR.z + 0.05)); land.add(warm);
  const fadeFifth = fader(fifth), fadeChild = fader(child), fadeHat = fader(topper);
  // a point in the land -> a toy's own frame
  const local = (t, p) => p.clone().sub(t.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -t.group.rotation.y);
  const world = (t, q) => q.applyAxisAngle(new THREE.Vector3(0, 1, 0), t.group.rotation.y).add(t.group.position);
  // walk along [[t, x, z]..]: sets place and heading, returns how much the legs move
  const walk = (t, v, keys, rest) => {
    let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
    const [a, ax, az] = keys[i], [b, bx, bz] = keys[i + 1], k = between(v, a, b), dist = Math.hypot(bx - ax, bz - az);
    t.group.position.copy(P(lerp(ax, bx, k), 0, lerp(az, bz, k)));
    const moving = dist > 0.01 ? inOut(v, a, 0.15, b - 0.15, 0.15) : 0;
    let done = 0; for (let j = 0; j < i; j++) done += Math.hypot(keys[j + 1][1] - keys[j][1], keys[j + 1][2] - keys[j][2]);
    t.group.rotation.y = rest + Math.atan2(Math.sin(Math.atan2(bx - ax, bz - az) - rest), Math.cos(Math.atan2(bx - ax, bz - az) - rest)) * moving;
    if (moving > 0) t.legs((done + dist * k) / 0.24, moving);
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [2.0, 0.35], shut: [3.7, 0.4], back: [6.6, 0.6], end: [9.1, 0.7] });
    const hear = inOut(v, 1.05, 0.35, 2.6, 0.5), look = EASE.smooth(between(v, 6.3, 7.0)) * (1 - EASE.smooth(between(v, 9.0, 9.7)));
    folk.forEach((q, i) => {
      q.reset(); q.idle(t + i * 1.7, LOOP);
      q.group.position.copy(P(FOLK[i].x, 0, 0.06 + 0.05 * T.back * (1 - T.end))); q.group.rotation.y = 0;
      q.face(v > 4 && (i !== 3 || v > 6.6) ? 'smile' : 'neutral', 1); q.blink(bump(v, 0.5 + i * 0.4, 0.2) + bump(v, 7.6 + i * 0.25, 0.2));
      q.look(0.75 * hear + (i < 3 ? 0.35 : 0.1) * look, 0.05 * hear + 0.24 * look);
    });
    // the farmer: into the house, out with the baby
    const carry = EASE.smooth(between(v, 2.85, 3.0)) * (1 - T.end);
    walk(dad, v, [[1.45, 0.75, 0.06], [1.85, 0.95, -0.02], [2.4, DOOR.x, 0.0], [2.85, DOOR.x, -0.22], [3.15, DOOR.x, -0.22], [3.65, DOOR.x, 0.02], [4.05, 0.99, -0.01], [4.6, 0.75, 0.06]], 0);
    if (v > 4.6) dad.group.position.z = (0.06 + 0.05 * T.back * (1 - T.end)) * u;
    const hold = carry, cradle = world(dad, new THREE.Vector3(0, 0.34 * u, 0.12 * u));
    for (const [side, s] of [['L', 1], ['R', -1]]) dad.arm(side, [s * 0.055 * u, 0.32 * u, 0.115 * u], hold);
    child.position.copy(cradle); child.rotation.set(0, dad.group.rotation.y, 0.12 + Math.sin(t * 6.283 * 3 / LOOP) * 0.05 * carry);
    fadeChild(carry);
    const down = inOut(v, 4.4, 0.4, 6.0, 0.6);
    dad.look(0.75 * hear + 0.1 * look - 0.12 * down, 0.05 * hear + 0.24 * look - 0.25 * down);
    const turn = inOut(v, 4.3, 0.5, 6.0, 0.5);
    for (const [q, i] of [[granny, 0], [mum, 1]]) q.look(lerp(0.75 * hear + 0.35 * look, 0.45 - i * 0.05, turn), lerp(0.05 * hear + 0.24 * look, -0.06, turn));
    // the old man
    walk(grandpa, v, [[4.6, 0.93, 0.06], [5.1, 0.99, 0.03], [5.55, 0.99, -0.05], [6.45, 0.99, -0.05], [7.1, 0.93, 0.06]], 0);
    grandpa.group.rotation.y *= 0.5;
    const up = EASE.smooth(between(v, 5.25, 5.45)) * (1 - EASE.smooth(between(v, 6.45, 6.7))), hop = bump(v, 5.25, 0.22) + bump(v, 6.45, 0.25);
    grandpa.group.position.y = (0.11 * up + 0.04 * hop) * u;
    if (v > 7.1) grandpa.group.position.z = (0.06 + 0.05 * T.back * (1 - T.end)) * u;
    const reach = inOut(v, 5.55, 0.45, 6.25, 0.35);
    grandpa.group.rotation.y -= 0.3 * reach;
    // buttons: both hands on the chest; then the hat, from his side to his head; then the pocket
    const button = inOut(v, 3.75, 0.25, 4.15, 0.2), wear = inOut(v, 4.2, 0.25, 4.4, 0.25);
    for (const [side, s] of [['L', 1], ['R', -1]]) grandpa.arm(side, [s * 0.02 * u, (0.25 + Math.sin(v * 22 + s) * 0.012) * u, 0.11 * u], button);
    if (wear > 0) grandpa.arm('R', [-0.17 * u, 0.46 * u, 0.07 * u], wear);
    const take = inOut(v, 4.55, 0.3, 6.2, 0.35), pocket = new THREE.Vector3(0.07 * u, 0.2 * u, 0.12 * u);
    const hookAt = P(HOOK(4)[0], 0.7, -0.05), aim = pocket.lerp(local(grandpa, hookAt), reach);
    if (wear === 0 && button === 0) grandpa.arm('L', [aim.x, aim.y, aim.z], take);
    const hung = EASE.smooth(between(v, 5.95, 6.25)), inHand = world(grandpa, grandpa.handPos('L')).add(P(0.02, 0.2, 0.03));
    fifth.position.lerpVectors(inHand, P(...HOOK(4)), hung);
    fifth.rotation.z = wobble(v, 6.2, 0.6, 3) * 0.04;
    fadeFifth(EASE.smooth(between(v, 4.7, 5.0)) * (1 - T.end));
    const on = EASE.smooth(between(v, 4.2, 4.55));
    topper.position.set(lerp(-0.2 * u, 0, on), lerp(hatY - 0.1 * u, hatY, on), lerp(0.05 * u, 0, on)); topper.rotation.z = 0.25 * (1 - on) + 0.06;
    fadeHat(EASE.smooth(between(v, 4.1, 4.3)) * (1 - T.end));
    figs.forEach((m, i) => { m.rotation.z = wobble(v, 6.3 + i * 0.05, 0.5, 3) * 0.012; });
    // door and window
    leaf.rotation.y = 1.9 * (T.open - T.shut) + wobble(v, 1.0, 0.7, 6) * 0.05;
    warm.set(Math.max(inOut(v, 0.95, 0.2, 1.7, 0.4), 0.2 * (T.open - T.shut)) * (1 + 0.15 * Math.sin(v * 18) * inOut(v, 1, 0.1, 1.6, 0.2)), 0);
    nanny.head.rotation.set(-0.45 * look + 0.25 * inOut(v, 0.2, 0.3, 0.7, 0.3), 0.55 * hear + 0.2 * look, 0.3 * inOut(v, 7.6, 0.4, 8.6, 0.4));
  } };
}
export const SCENES = { 'q-village-plus-one': make };
