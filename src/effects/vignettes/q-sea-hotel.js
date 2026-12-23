// ホテル hotel (w1122650): dusk by the sea, a model of a white grand hotel. Loop 10 s: a car with two suitcases on its roof
// pulls up (0-1.3); the porter takes the cases on his brass cart and the guest walks in along the red carpet, the porter after him (1.3-4.4);
// an upper window lights, its curtain opens and the guest steps out on the balcony (3.3-4.5); room after room lights up
// (4.6-6.2) and the full hotel shines by the sea (6.2-8.6, the long hold); the windows go out one by one (8.6-9.8).
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow } from './scene-kit.js';
import { still } from './toy-people-kit.js';
import { hotel, grounds, sea, car, suitcase, cart, person, flag, COLS, FLOOR, BASE, FRONT, TUR } from './q-sea-hotel-parts.js';

const LOOP = 10, HERO = { x: 0.095, k: 4 };
const sm = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const rig = new THREE.Group(); rig.name = 'rig'; rig.position.copy(L(0.8, 0.11, -0.01)); rig.rotation.x = 0.2; group.add(rig);
  const water = sea(u); water.position.set(0.04 * u, -0.02 * u, -0.19 * u); water.rotation.x = -0.45; rig.add(water);
  rig.add(grounds(u), hotel(u));
  const wind = { value: 0 };
  [[-TUR, 0xd8303c], [TUR, 0xf2c14e]].forEach(([x, c]) => { const f = flag(u, c, wind); f.position.set(x * u, (BASE + 6 * FLOOR + 0.235) * u, (FRONT - 0.065) * u); rig.add(f); });

  // the rooms: one instanced pane each, dark until lit
  const rooms = [];
  for (let k = 0; k < 6; k++) for (const x of [...COLS, -TUR, TUR]) rooms.push({ x, k, z: Math.abs(x) > 0.25 ? FRONT + 0.015 : FRONT + 0.002, hero: x === HERO.x && k === HERO.k });
  const panes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.048 * u, 0.07 * u), new THREE.MeshBasicMaterial(), rooms.length);
  panes.name = 'windows'; panes.frustumCulled = false; rig.add(panes);
  const bars = [];
  const o = new THREE.Object3D();
  rooms.forEach((r, i) => {
    o.position.set(r.x * u, (BASE + r.k * FLOOR + 0.051) * u, (r.z + 0.001) * u); o.updateMatrix(); panes.setMatrixAt(i, o.matrix);
    bars.push([new THREE.BoxGeometry(0.004, 0.07, 0.003).translate(r.x, BASE + r.k * FLOOR + 0.051, r.z + 0.003), 0xd8ccb6],
      [new THREE.BoxGeometry(0.058, 0.006, 0.006).translate(r.x, BASE + r.k * FLOOR + 0.089, r.z + 0.003), 0xd8ccb6]);
    r.on = r.hero ? 3.3 : 4.55 + rand(i, 7) * 1.6; r.off = r.hero ? 9.45 : 8.6 + rand(i, 9) * 0.8;
  });
  rig.add(still(u, bars.filter((b, i) => !(rooms[i >> 1].hero && i % 2 === 0)), 'bars', { glow: 0.3 }));

  const hy = BASE + HERO.k * FLOOR;
  const curtains = [-1, 1].map((s) => {
    const c = still(u, [[new THREE.BoxGeometry(0.024, 0.07, 0.003), 0xb3263a]], 'curtain', { glow: 0.25 });
    rig.add(c); return { c, s };
  });
  const tenant = person(u, 0xf2b630, 0x26415e, 'tenant'); rig.add(tenant);

  const auto = car(u); rig.add(auto);
  const bags = [suitcase(u, 0xa5622f), suitcase(u, 0xd9a441)]; bags.forEach((b) => rig.add(b));
  const porter = person(u, 0xd02b30, 0x8e1620, 'porter'), guest = person(u, 0xf2b630, 0x26415e, 'guest'), trolley = cart(u);
  porter.scale.setScalar(1.22); rig.add(porter, guest, trolley);

  const spray = many([[new THREE.SphereGeometry(0.0055 * u, 6, 4), 0xcfeaff]], 36, 0.8); spray.userData.flies = true; rig.add(spray);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.042 * u, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f1dc }));
  moon.name = 'moon'; moon.position.copy(L(1.34, 0.88, -0.4)); group.add(moon);
  const halo = glow(u, { color: 0xbfd0ff, w: 0.28, h: 0.28 }); halo.position.copy(L(1.34, 0.88, -0.41)); group.add(halo);
  const warm = glow(u, { color: 0xffb04a, w: 1.0, h: 1.1 }); warm.position.copy(L(0.8, 0.52, -0.28)); group.add(warm);
  const door = glow(u, { color: 0xffc86a, w: 0.34, h: 0.22 }); door.position.set(0, 0.07 * u, (FRONT + 0.09) * u); rig.add(door);

  const col = new THREE.Color(), DARK = new THREE.Color(0x263a5e), LIT = new THREE.Color(0xffc860);
  const at = (obj, x, y, z) => obj.position.set(x * u, y * u, z * u);
  // walk a path of [time, x, z]; returns where, which way and whether moving
  const path = (v, pts) => {
    let i = 0; while (i < pts.length - 2 && v > pts[i + 1][0]) i++;
    const [t0, x0, z0] = pts[i], [t1, x1, z1] = pts[i + 1], k = sm(v, t0, t1), moving = Math.hypot(x1 - x0, z1 - z0) > 0.001 && v > t0 && v < t1;
    const turning = sm(v, t0, t0 + 0.3) * (1 - sm(v, t1 - 0.3, t1));
    return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), turning, yaw: Math.atan2(x1 - x0, z1 - z0), moving, dist: k * Math.hypot(x1 - x0, z1 - z0), k };
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    water.material.uniforms.ph.value = wind.value = v / LOOP;

    // the car: in from the right, waits, backs out again
    const inK = sm(v, 0.1, 1.3), outK = sm(v, 3.35, 4.4), cx = lerp(0.52, 0.19, inK) + outK * 0.34;
    const cs = sm(v, 0.1, 0.5) * (1 - sm(v, 3.9, 4.4));
    auto.visible = cs > 0.01; at(auto, cx, 0.004 + bump(v, 1.25, 0.25) * 0.004, 0.225); auto.scale.setScalar(Math.max(0.001, cs * 1.15));

    // porter and cart: wait by the door, fetch the cases, go in; a fresh cart comes back out at the end
    const pw = v < 8.2
      ? path(v, [[1.9, -0.12, 0.07], [2.6, 0.025, 0.17], [3.35, 0.025, 0.17], [4.35, -0.005, -0.13]])
      : path(v, [[8.6, -0.01, -0.13], [9.4, -0.01, 0.07], [9.9, -0.12, 0.07]]);
    const gone = v > 4.35 && v < 8.6;
    porter.visible = trolley.visible = !gone;
    at(porter, pw.x - 0.035, 0.006, pw.z - 0.012); porter.rotation.y = lerp(0.15, pw.yaw, pw.turning);
    porter.userData.walk(pw.dist / 0.07, pw.turning);
    at(trolley, pw.x + 0.04, 0.006, pw.z); trolley.rotation.y = 0;

    bags.forEach((b, i) => {
      const hop = sm(v, 2.6 + i * 0.3, 3.05 + i * 0.3);
      const roof = [cx + (i ? 0.043 : -0.013), 0.12, 0.225], deck = [pw.x + 0.04, 0.056 + i * 0.043, pw.z];
      const p = roof.map((r, c) => lerp(r, deck[c], hop));
      at(b, p[0], p[1] + Math.sin(hop * Math.PI) * 0.07, p[2]);
      const s = hop < 1 ? cs : 1; b.visible = !gone && v < 8.6 && s > 0.01; b.scale.setScalar(Math.max(0.001, s));
    });

    // the guest: steps out of the car, walks the carpet, goes in
    const gw = path(v, [[1.3, 0.12, 0.22], [2.0, 0.005, 0.2], [3.0, 0.0, -0.13]]);
    const gs = sm(v, 1.2, 1.45);
    guest.visible = v > 1.2 && v < 3.05; guest.scale.setScalar(Math.max(0.001, gs * 1.18));
    at(guest, gw.x, 0.006, gw.z); guest.rotation.y = lerp(-1.75, -3.1, sm(v, 1.85, 2.2)); guest.userData.walk(gw.dist / 0.07, gw.turning);

    // rooms
    let lit = 0;
    rooms.forEach((r, i) => {
      const k = sm(v, r.on, r.on + 0.3) * (1 - sm(v, r.off, r.off + 0.35)); lit += k;
      panes.setColorAt(i, col.copy(DARK).lerp(LIT, k));
    });
    panes.instanceColor.needsUpdate = true;
    const open = sm(v, 3.55, 4.0) * (1 - sm(v, 9.15, 9.5));
    curtains.forEach(({ c, s }) => { at(c, HERO.x + s * (0.012 + 0.017 * open), hy + 0.051, FRONT + 0.008); c.scale.x = 1 - 0.55 * open; c.visible = v > 3.5 && v < 9.55; });
    const out = sm(v, 3.85, 4.5) * (1 - sm(v, 8.6, 9.15));
    tenant.visible = v > 3.85 && v < 9.2;
    at(tenant, HERO.x, hy + 0.012, FRONT + lerp(-0.012, 0.022, out));
    tenant.scale.setScalar(0.7); tenant.rotation.y = 0.25 * Math.sin(v * Math.PI * 0.8) * bump(v, 5, 3);
    tenant.userData.walk(v * 2, Math.sin(Math.PI * out) ** 2);

    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2 + rand(i, 2), age = (v * 12 / LOOP + rand(i, 3)) % 1, r = 0.008 + age * 0.045;
      spray.set(i, (-0.35 + Math.cos(a) * r) * u, (0.11 + Math.sin(age * Math.PI) * 0.045 - age * 0.085) * u, (0.11 + Math.sin(a) * r) * u, Math.min(1, age * 6, (1 - age) * 4), 0);
    }
    spray.commit();
    warm.set(0.06 + 0.3 * lit / rooms.length, 0); door.set(0.45, 0); halo.set(0.55, 0);
  } };
}
export const SCENES = { 'q-sea-hotel': make };
