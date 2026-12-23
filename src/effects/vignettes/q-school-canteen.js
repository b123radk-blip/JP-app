// 食堂 canteen (w1358550): a school canteen as an open model under noon windows: serving counter with tubs and trays, two
// cooks with ladles, a queue that moves on every 2.5 s, three long shared tables full of students eating. A girl in a red
// jacket takes her tray (0-0.7), carries it between the tables (0.7-3.4), two shift aside, she sits (3.6-4.3) and eats
// with everyone (4.3-7.4, the held picture), then brings the tray back to the rack (7.4-9.3) and returns. 10 s loop.
import * as THREE from 'three';
import { acts, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { steam, glow } from './scene-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { hall, crowd, TABLES, BENCH } from './q-school-canteen-parts.js';

const LOOP = 10, SEAT = [-0.07, TABLES[1] - BENCH], AISLE = 0.075;
const TOPS = [0x35528f, 0xf6f6f0, 0xaab4c2, 0x4e8a6c, 0xf6f6f0, 0xf6f6f0, 0x9fc6e6], HAIR = [0x241c19, 0x3b2619, 0x60391f, 0x222028], SKIN = [0xf6cfae, 0xeab98f, 0xfbdcc0, 0xc98f68];
const SLOTS = [-0.57, -0.43, -0.27, -0.11, 0.57];

// seats: every place on both benches of every table, except the girl's gap
const SEATS = [];
TABLES.forEach((z, t) => [-1, 1].forEach((side) => {
  for (let k = 0; k < 9; k++) {
    const x = -0.47 + k * 0.1;
    if (t === 1 && side === -1 && Math.abs(x - SEAT[0]) < 0.03) continue;
    if (!(t === 1 && side === -1) && rand(t * 31 + k, side + 4) < 0.07) continue;
    SEATS.push({ x, z: z + side * BENCH, yaw: side < 0 ? 0 : Math.PI, t, side });
  }
}));
const GIRL = 0, COOKS = [1, 2], QUEUE = [3, 4, 5, 6], FIRST = 7, N = FIRST + SEATS.length;

// the girl's way: [time, x, z]
const WAY = [[0, 0.13, -0.17], [0.7, 0.13, -0.17], [1.5, 0.48, -0.15], [2.2, 0.48, AISLE], [3.4, SEAT[0], AISLE], [3.7, SEAT[0], AISLE], [4.3, SEAT[0], SEAT[1]],
  [7.4, SEAT[0], SEAT[1]], [7.9, SEAT[0], AISLE], [8.7, 0.47, AISLE], [9.2, 0.45, -0.22], [9.4, 0.45, -0.22], [10, 0.13, -0.17]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const model = new THREE.Group(); model.name = 'model'; model.position.copy(L(0.75, 0.39, -0.02)); model.rotation.x = 0.76; group.add(model);
  model.add(hall(u));
  const people = crowd(u, N); model.add(people.group);
  people.dress(GIRL, { top: 0xe0262b, bottom: 0x27335c, hairColor: 0x2c1c14, tone: SKIN[0] });
  for (const i of COOKS) people.dress(i, { top: 0xffffff, bottom: 0x8a8f98, hairColor: 0xffffff, tone: SKIN[i] });
  [...QUEUE, ...SEATS.map((_, k) => FIRST + k)].forEach((i) => people.dress(i, { top: TOPS[Math.floor(rand(i, 1) * TOPS.length)], bottom: 0x2b3350, hairColor: HAIR[Math.floor(rand(i, 2) * HAIR.length)], tone: SKIN[Math.floor(rand(i, 3) * SKIN.length)] }));
  const tail = still(u, [[new THREE.SphereGeometry(0.012, 10, 8).scale(1, 1.7, 1), 0x2c1c14], [new THREE.TorusGeometry(0.008, 0.004, 6, 12).rotateX(1.2).translate(0, 0.018, 0.004), 0xffd23a]], 'ponytail'); model.add(tail);
  const caps = COOKS.map((i) => { const c = still(u, [[new THREE.CylinderGeometry(0.02, 0.019, 0.016, 16).translate(0, 0.026, 0), 0xffffff], [new THREE.SphereGeometry(0.025, 16, 10).scale(1, 0.6, 1).translate(0, 0.038, 0), 0xffffff], [pillow(0.038, 0.04, 0.008, 0.4).translate(0, -0.047, 0.02), 0xf4f1e6]], `cook-hat-${i}`, { glow: 0.2 }); model.add(c); return c; });
  const ladles = COOKS.map((i) => { const l = still(u, [[new THREE.CylinderGeometry(0.0028, 0.0028, 0.046, 8).translate(0, 0.022, 0), 0x9aa4ac], [new THREE.SphereGeometry(0.012, 12, 8, 0, 7, 1.57, 1.57), 0xc8d0d6]], `ladle-${i}`); model.add(l); return l; });
  const vapour = [-0.34, -0.215, -0.09].map((x) => { const s = steam(u, { w: 0.07, h: 0.13, n: 3 }); s.position.set(x * u, 0.105 * u, -0.28 * u); model.add(s); return s; });
  const noon = glow(u, { color: 0xfff2cc, w: 1.3, h: 0.45 }); noon.position.set(0, 0.22 * u, -0.44 * u); model.add(noon);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, w = v / LOOP * Math.PI * 2;

    // the girl
    let k = 0; while (k < WAY.length - 2 && v >= WAY[k + 1][0]) k++;
    const [t0, x0, z0] = WAY[k], [t1, x1, z1] = WAY[k + 1], f = between(v, t0, t1), e = EASE.smooth(f);
    const x = lerp(x0, x1, e), z = lerp(z0, z1, e), far = Math.hypot(x1 - x0, z1 - z0);
    const sit = EASE.smooth(between(v, 3.9, 4.35)) * (1 - EASE.smooth(between(v, 7.3, 7.75)));
    const walk = far > 0.01 ? Math.min(1, Math.sin(Math.PI * f) * 2) * (1 - sit) : 0;
    // facing: the counter, along the way, the table, the way back
    const FACE = [[0, Math.PI], [0.75, Math.PI / 2], [1.55, 0], [2.25, -Math.PI / 2], [3.45, 0], [7.8, Math.PI / 2], [8.65, Math.PI * 0.99], [9.35, -Math.PI / 2], [9.7, -Math.PI]];
    let yaw = Math.PI;
    for (const [at, a] of FACE) { let d = a - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * EASE.smooth(between(v, at, at + 0.25)); }
    const eating = between(v, 4.5, 4.9) * (1 - between(v, 6.9, 7.3));
    const eat = eating * Math.max(0, Math.sin(v * Math.PI * 2 / 1.1)) ** 2;
    const look = (between(v, 2.5, 2.8) - between(v, 3.2, 3.45)) * Math.sin((v - 2.5) * 7);
    const holding = v < 4.3 || v > 7.35 && v < 9.25 || v < 0.01;
    const atTable = between(v, 4.2, 4.5) * (1 - between(v, 7.35, 7.65));
    const G = { x, z, yaw, size: 1.34, sit, walk, phase: (x + z) * 9 + v * 1.2, eat, hold: holding ? 1 : 0, lean: 0.12 * eating, turn: look * 0.7, nod: 0.25 * eat };
    people.pose(GIRL, G);
    // her tray: from the counter into her hands, onto the table, back to the rack
    const hx = x + Math.sin(yaw) * 0.052, hz = z + Math.cos(yaw) * 0.052;
    let tx = hx, ty = 0.082, tz = hz, ts = 1.15;
    if (v < 0.6) { const g = EASE.smooth(between(v, 0.1, 0.6)); tx = lerp(0.13, hx, g); ty = lerp(0.086, 0.082, g); tz = lerp(-0.265, hz, g); ts = 1.15 * between(v, 0, 0.3); }
    tx = lerp(tx, SEAT[0], atTable); ty = lerp(ty, 0.08, atTable); tz = lerp(tz, TABLES[1] - 0.012, atTable);
    if (v > 9.15) { const g = EASE.smooth(between(v, 9.15, 9.4)); tx = lerp(hx, 0.45, g); ty = lerp(0.082, 0.128, g); tz = lerp(hz, -0.3, g); ts = 1.15 * (1 - between(v, 9.7, 10)); }
    people.meal(GIRL, tx, ty, tz, atTable > 0.5 || v < 0.6 || v > 9.3 ? 0 : yaw, ts);
    tail.position.set((x - Math.sin(yaw) * 0.033) * u, 0.16 * u, (z - Math.cos(yaw) * 0.033) * u); tail.rotation.y = yaw; tail.scale.setScalar(1.34);

    // cooks ladle in turn
    COOKS.forEach((i, c) => {
      const work = 0.5 - 0.5 * Math.cos(w * 4 + c * Math.PI), cx = -0.27 + c * 0.19, turn = 0.3 * Math.sin(w * 2 + c * 2);
      people.pose(i, { x: cx, z: -0.352, size: 1.55, work: 0.15 + work * 0.85, turn, lean: 0.08 + 0.12 * work, nod: 0.15 });
      people.meal(i, 0, -1, 0, 0, 0);
      caps[c].position.set(cx * u, 0.184 * u, (-0.352 + 0.01) * u); caps[c].scale.setScalar(1.4);
      ladles[c].scale.setScalar(1.6); ladles[c].position.set((cx - 0.042) * u, (0.122 - 0.022 * work) * u, -0.285 * u); ladles[c].rotation.set(-0.6 + 0.35 * work, 0, 0.15);
    });

    // the queue steps along the counter: one place every 2.5 s
    QUEUE.forEach((i, q) => {
      const s = ((v - 1.2) / 2.5 + q + 4) % 4, n = Math.floor(s), in_ = s - n, leave = n === 3;
      const m = EASE.smooth(Math.min(1, in_ / (leave ? 0.55 : 0.3))), qx = lerp(SLOTS[n], SLOTS[n + 1], m);
      const moving = m > 0 && m < 1 ? Math.min(1, Math.sin(Math.PI * m) * 2) : 0;
      const size = n === 0 ? Math.min(1, in_ / 0.12) * 1.12 : leave ? 1.12 * (1 - between(in_, 0.45, 0.55)) : 1.12;
      const turned = leave ? Math.min(1, between(in_, 0, 0.08)) : moving;
      people.pose(i, { x: qx, z: -0.195, yaw: lerp(Math.PI, Math.PI / 2, turned), size, walk: moving, phase: qx * 11, hold: 1, turn: 0.3 * (1 - moving) * Math.sin(w * 3 + q) });
      people.meal(i, qx + Math.sin(lerp(Math.PI, Math.PI / 2, turned)) * 0.05, 0.078, -0.195 + Math.cos(lerp(Math.PI, Math.PI / 2, turned)) * 0.05, 0, size * 0.95);
    });

    // everybody at the tables
    const shift = EASE.smooth(between(v, 3.35, 3.85)) * (1 - EASE.smooth(between(v, 7.9, 8.5)));
    SEATS.forEach((s, j) => {
      const i = FIRST + j, per = [5, 6, 7, 8][j % 4], p = (w / (Math.PI * 2) * per + rand(j, 5)) % 1;
      const chat = rand(j, 6) < 0.34;
      const turn = chat ? Math.sin(w * 2 + Math.floor(j / 2) * 2.1) * 0.35 + (j % 2 ? -0.45 : 0.45) : 0.08 * Math.sin(w * 3 + j);
      const bite = chat && Math.sin(w + j) > 0 ? 0 : Math.max(0, Math.sin(p * Math.PI * 2)) ** 2;
      let sx = s.x;
      if (s.t === 1 && s.side === -1) { const d = s.x - SEAT[0]; sx += Math.sign(d) * shift * (Math.abs(d) < 0.3 ? 0.035 : 0) - Math.sign(d) * (Math.abs(d) < 0.11 ? 0.022 * (1 - shift) : 0); }
      people.pose(i, { x: sx, z: s.z, yaw: s.yaw, sit: 1, eat: bite, lean: 0.1 + 0.1 * bite, turn, nod: 0.2 * bite - (s.side < 0 ? 0.25 : 0) });
      people.meal(i, sx, 0.08, TABLES[s.t] + s.side * 0.014, s.yaw);
    });
    people.commit();
    vapour.forEach((s, i) => s.set(0.55, (w / (Math.PI * 2) * 4 + i * 0.33) % 1));
    noon.set(0.3, 0);
  } };
}
export const SCENES = { 'q-school-canteen': make };
