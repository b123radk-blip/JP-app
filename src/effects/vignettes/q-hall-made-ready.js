// 会場 (w1198660): a big empty hall, cut open at the front; an old caretaker stands alone in the middle and looks round
// (0-1.2) and steps aside. In rhythm: the carpet unrolls to the stage (1.3-2.5), chairs hop into four curved rows (2.2-4.4),
// garlands swing up (3.9-5), lamps sink and light one by one (4.5-6), lectern, vases, glasses rise (5.4-6.4), the doors open
// to golden light (6.4) and the first guests come in and look up. Held ready to 9.4, soft fade, loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { glow, fader } from './scene-kit.js';
import { SLOPE, floorY, DOOR, floor, walls, doors, stage as podium, chairMesh, carpet, roll, garland, lamps as lampSet, lectern, vases, glasses, broom } from './q-hall-made-ready-parts.js';

const LOOP = 10, STAGE = 0.309;
const ROWS = [-0.1, 0.015, 0.13, 0.245], XS = [0.34, 0.435, 0.53, 0.78, 0.875, 0.97];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o) => { group.add(o); return o; };
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); return o; };
  put(add(floor(u)), 0, 0, 0); put(add(walls(u)), 0, 0, 0); put(add(podium(u)), 0, 0, 0);
  const door = doors(u); add(door.group); put(door.group, DOOR.x, floorY(DOOR.z), DOOR.z); door.group.rotation.y = DOOR.yaw;
  const rug = add(carpet(u)), rl = add(roll(u));
  const chairs = add(chairMesh(u, 24));
  const gar = [[0.21, 1.15, 3, 0.085, 1.1, -0.33], [0.2, 1.16, 2, 0.1, 1.165, -0.14]].map(([a, b, n, d, y, z]) => { const m = add(garland(u, a, b, n, d)); put(m, 0, y, z); return { m, y, z }; });
  const LAMPS = [[0.3, 0.88], [0.48, 0.81], [0.66, 0.9], [0.84, 0.81], [1.02, 0.88]], lm = lampSet(u, 5); add(lm.cords); add(lm.bulbs); add(lm.halos);
  const rise = [[lectern(u), 0.49, -0.26], [vases(u, [-0.28, 0.28]), 0.65, -0.25], [glasses(u), 0.76, -0.27]].map(([m, x, z], i) => { put(add(m), x, STAGE, z); return { m, i }; });
  const spill = add(glow(u, { color: 0xffc860, w: 0.5, h: 0.7 })); put(spill, DOOR.x - 0.03, floorY(DOOR.z) + 0.22, DOOR.z + 0.03); spill.rotation.y = -0.6;
  const pool = add(glow(u, { color: 0xffc860, w: 0.34, h: 0.3 })); put(pool, DOOR.x - 0.11, floorY(-0.06) + 0.008, -0.06); pool.rotation.x = -Math.PI / 2 + Math.atan(SLOPE);
  const warm = add(glow(u, { color: 0xffb860, w: 1.2, h: 0.75, power: 1.4 })); put(warm, 0.66, 0.6, -0.34);

  const p = u * 0.52;
  const man = toy(p, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', skin: 'tan', outfit: 'sweater', mustache: true, top: 0xd8b060, bottom: 0x2e5a94, shoes: 0x3a2a20 }); add(man.group);
  const d = man.dims, mid = (d.hip + d.neck) / 2 / p;
  man.group.add(still(p, [[pillow(0.1, 0.1, 0.02, 0.35).translate(0, mid - 0.02, 0.085), 0x2e5a94], [pillow(0.17, 0.06, 0.155, 0.6).translate(0, d.hip / p + 0.02, 0), 0x2e5a94], ...[-1, 1].flatMap((s) => [[pillow(0.02, 0.11, 0.014, 0.4).rotateZ(s * 0.18).translate(s * 0.043, mid + 0.06, 0.078), 0x2e5a94], [ball(0.01, s * 0.035, mid + 0.02, 0.098), 0xe8c050]])], 'overalls'));
  const br = broom(u); man.group.add(br);
  const guests = [{ o: { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'dress', top: 0x1f8a78, shoes: 0x202020 }, to: [1.09, 0.13], at: 6.7 },
    { o: { age: 'adult', hair: 'sidepart', hairColor: 'brown', skin: 'warm', outfit: 'suit', top: 0x262c48, bottom: 0x262c48, tie: 0xb02230, glasses: true }, to: [1.23, 0.08], at: 7.25 }].map((g) => { const t = toy(p, g.o); add(t.group); return { ...g, t }; });
  const blob = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06 * u, 24).rotateX(-Math.PI / 2 + Math.atan(SLOPE)).scale(1, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0x1a0c04, transparent: true, opacity: 0.4, depthWrite: false }), 3); blob.name = 'shadows'; blob.frustumCulled = false; add(blob);

  const fades = [rug, rl, chairs, ...gar.map((g) => g.m), lm.cords, lm.bulbs, lm.halos, ...rise.map((x) => x.m), ...guests.map((g) => g.t.group)].map(fader);
  const manFade = fader(man.group);
  const C = new THREE.Color(), DIM = new THREE.Color(0x8a8070), LIT = new THREE.Color(0xffd880), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { aside: [1.0, 1.2], rug: [1.3, 1.2], open: [6.4, 0.7] });
    const show = v > 9.45 ? 1 - between(v, 9.45, 9.9) : 1;
    fades.forEach((f) => f(show));
    manFade(v > 9.45 ? 1 - between(v, 9.45, 9.7) + between(v, 9.7, 9.95) : 1);

    // the carpet, from the front edge to the stage
    const z0 = 0.33, len = (z0 + 0.2) * Math.hypot(1, SLOPE), k = T.rug;
    put(rug, 0.655, floorY(z0), z0); rug.rotation.x = Math.atan(SLOPE); rug.scale.set(1, 1, Math.max(0.001, k * len)); rug.visible = k > 0.01 && show > 0.01;
    const zr = z0 - k * (z0 + 0.2), rr = 1 - 0.6 * k;
    put(rl, 0.655, floorY(zr) + 0.028 * rr, zr); rl.scale.set(1, rr, rr); rl.rotation.x = -k * 16; rl.visible = v > 1.1 && k < 0.99;

    // chairs hop in from the sides, the back row first, the inner seats first
    for (let r = 0; r < 4; r++) XS.forEach((x, c) => {
      const left = c < 3, rank = left ? 2 - c : c - 3, at = 2.1 + r * 0.42 + rank * 0.12, q = between(v, at, at + 0.8);
      const X = lerp(left ? 0.19 : 1.14, x, EASE.out(q)), z = ROWS[r] - 0.55 * (x - 0.655) ** 2 * (r < 1 ? 0.3 : 1);
      const hop = Math.abs(Math.sin(q * Math.PI * 4)) * 0.028 * (1 - q * 0.6) * (q < 1 ? 1 : 0), click = bump(v, at + 0.8, 0.18);
      P.copy(L(X, floorY(z) + hop, z)); E.set(0, (x - 0.655) * 0.7, Math.sin(q * Math.PI * 8) * 0.14 * (1 - q)); Q.setFromEuler(E);
      const s = q <= 0 ? 0.001 : Math.min(1, q * 6) * 1.04; S.set(s, s * (1 - click * 0.12), s);
      chairs.setMatrixAt(r * 6 + c, M.compose(P, Q, S));
    });
    chairs.instanceMatrix.needsUpdate = true;

    // garlands swing up into place
    gar.forEach((g, i) => {
      const q = between(v, 3.9 + i * 0.35, 4.9 + i * 0.35), swing = (1 - q) * 1.4 + Math.sin(q * 14) * 0.5 * (1 - q) * q * 2 + Math.sin(v * 2 + i) * 0.03 * q;
      g.m.rotation.x = swing; g.m.scale.y = Math.max(0.001, EASE.back(q)); g.m.visible = q > 0.001 && show > 0.01;
    });
    // lamps sink and light up
    let light = 0;
    Q.identity();
    LAMPS.forEach(([x, ly], i) => {
      const at = 4.5 + i * 0.22, q = between(v, at, at + 0.7), on = between(v, at + 0.6, at + 0.95);
      const y = lerp(1.3, ly, EASE.out(q)) + Math.sin(q * 9) * 0.012 * (1 - q), k = q > 0.001 ? 1 : 0.001;
      S.setScalar(k); lm.cords.setMatrixAt(i, M.compose(P.copy(L(x, y, -0.08)), Q, S)); lm.bulbs.setMatrixAt(i, M);
      S.setScalar(Math.max(0.001, on)); lm.halos.setMatrixAt(i, M.compose(P.copy(L(x, y, -0.03)), Q, S));
      lm.bulbs.setColorAt(i, C.copy(DIM).lerp(LIT, on)); lm.halos.setColorAt(i, C.setScalar(on * 0.42)); light += on / 5;
    });
    for (const m of [lm.cords, lm.bulbs, lm.halos]) m.instanceMatrix.needsUpdate = true;
    lm.bulbs.instanceColor.needsUpdate = lm.halos.instanceColor.needsUpdate = true;
    warm.set(0.22 * light * show);
    rise.forEach(({ m, i }) => { const q = between(v, 5.4 + i * 0.3, 5.95 + i * 0.3); m.scale.setScalar(Math.max(0.001, EASE.back(q)) * 1.12); m.visible = q > 0.001 && show > 0.01; });
    // the doors
    const open = T.open * (1 - between(v, 9.45, 9.9));
    door.leaves[0].rotation.y = -open * 1.85; door.leaves[1].rotation.y = open * 1.85;
    spill.set(0.55 * open); pool.set(0.9 * open);

    // the caretaker
    const a = T.aside * (v < 9.7 ? 1 : 0), mx = lerp(0.655, 0.235, a), mz = lerp(0.1, 0.2, a);
    man.reset(); man.idle(t, LOOP); put(man.group, mx, floorY(mz), mz);
    const walking = bump(v, 1.0, 1.2);
    man.group.rotation.y = lerp(0, -1.25, inOut(v, 0.95, 0.25, 1.9, 0.35)) + 0.45 * between(v, 2.0, 2.4) * (v < 9.7 ? 1 : 0);
    man.legs((0.655 - mx) / 0.19, Math.min(1, walking * 2));
    const L1 = inOut(v, 0.15, 0.25, 0.45, 0.25), R1 = inOut(v, 0.6, 0.25, 0.9, 0.25);
    man.face('smile', between(v, 6.0, 6.4) * show); man.blink(Math.max(bump(v, 3.2, 0.2), bump(v, 8.4, 0.2)));
    man.look((R1 - L1) * -0.7 + 0.3 * inOut(v, 2.5, 0.4, 9.2, 0.4) + 0.35 * T.open * show, 0.3 * inOut(v, 4.4, 0.4, 6.0, 0.4) + 0.08 * (L1 + R1), 0);
    man.arm('R', new THREE.Vector3(-0.17 * p, 0.34 * p, 0.12 * p), 1);
    br.position.copy(man.handPos('R')); br.position.z += 0.025 * p; br.position.y -= 0.005 * u; br.scale.setScalar(0.95);
    blob.setMatrixAt(0, M.compose(P.copy(L(mx, floorY(mz) + 0.006, mz)), Q.identity(), S.setScalar(1)));

    // the guests
    guests.forEach((g, i) => {
      const q = between(v, g.at, g.at + 1.2), e = EASE.smooth(q), from = [DOOR.x + 0.02, DOOR.z - 0.02];
      const x = lerp(from[0], g.to[0], e), z = lerp(from[1], g.to[1], e), T0 = g.t;
      T0.reset(); T0.idle(t + i, LOOP); put(T0.group, x, floorY(z), z);
      const vis = v > g.at - 0.05 && show > 0.01; T0.group.visible = vis;
      T0.group.rotation.y = lerp(Math.atan2(g.to[0] - from[0], g.to[1] - from[1]), -0.55, between(q, 0.75, 1));
      T0.legs(e * Math.hypot(g.to[0] - from[0], g.to[1] - from[1]) / 0.19, Math.sin(Math.PI * q) > 0.05 ? Math.min(1, Math.sin(Math.PI * q) * 2) : 0);
      T0.face('smile', 1); T0.look(-0.2, 0.4 * inOut(v, g.at + 0.8, 0.3, g.at + 1.9, 0.4), 0);
      blob.setMatrixAt(i + 1, M.compose(P.copy(L(x, floorY(z) + 0.006, z)), Q.identity(), S.setScalar(vis ? show : 0.001)));
    });
    blob.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-hall-made-ready': make };
