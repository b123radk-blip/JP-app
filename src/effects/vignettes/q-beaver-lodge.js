// 建てる to build (w1257330): a beaver builds its house in a mountain river. Loop 10 s: it surveys the empty water with one
// eye shut (0-0.9), gnaws down a young tree (0.9-2), the trunk rolls out and is set upright (2-2.9), logs go on layer by
// layer from its paws (2.9-4.7), mud goes on with slaps of the flat tail (4.7-5.7), roof branches and a doorstep (5.5-6.4),
// willow window, leaf curtain, light and smoke (6.3-7); it pats on the last mud and the house stands (7-9.3); fade back.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { steam, glow, fader } from './scene-kit.js';
import { still, ball } from './toy-people-kit.js';
import { gy, river, stones, land, firs, beaver, logGeo, sapling, stump, mound, windowSet, doorstep } from './q-beaver-lodge-parts.js';
const LOOP = 10, CX = 1.0, CZ = -0.02, R = 0.32, H = 0.36;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'place'; set.position.copy(L(0, 0, 0)); group.add(set);   // built in plan units
  const water = river(u); set.add(water.mesh);
  for (const f of [stones, land, firs]) set.add(f(u));
  const bv = beaver(u); group.add(bv.group); bv.group.scale.setScalar(1.12); bv.tail.scale.setScalar(1.2);
  const tree = sapling(u), cut = stump(u); group.add(tree, cut); cut.position.copy(L(0.25, gy(0.22), 0.22));

  // the house: everything of it in one group that fades at the loop's end
  const house = new THREE.Group(); house.name = 'lodge'; group.add(house);
  const mud = mound(u); house.add(mud); mud.position.copy(L(CX, gy(CZ) - 0.02, CZ));
  const slots = [];   // [x, y, z, yaw, tilt, length, radius, at]
  const layers = [[11, 0.028, 1.04], [10, 0.085, 1.0], [10, 0.148, 0.93], [9, 0.212, 0.82]];
  layers.forEach(([n, y, k], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5 * (j % 2)) / n * Math.PI * 2 + 1.2, front = Math.sin(a) > 0.75 && j === 2;
      if (front) continue;   // room for the window
      slots.push([CX + Math.cos(a) * R * k, gy(CZ) + y, CZ + Math.sin(a) * R * k * 0.82, Math.PI / 2 - a + (rand(i, j) - 0.5) * 0.35, (rand(i, j + 9) - 0.5) * 0.3,
        0.17 + 0.05 * rand(i, j + 3), 0.022 + 0.006 * rand(i, j + 5), 2.9 + j * 0.45 + i * 0.035]);
    }
  });
  for (let i = 0; i < 24; i++) {   // the roof: branches leaning in to the top
    const a = i / 12 * Math.PI * 2 + 0.2 + (i >= 12 ? 0.26 : 0), k = i < 12 ? 0.6 : 0.32;
    slots.push([CX + Math.cos(a) * R * k, gy(CZ) + H * (i < 12 ? 0.77 : 0.93), CZ + Math.sin(a) * R * k * 0.82, -a, -0.62, 0.19, 0.014 + 0.004 * rand(i, 11), 5.5 + i * 0.027]);
  }
  const logMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x2a1a0c });
  const logs = new THREE.InstancedMesh(logGeo(), logMat, slots.length); logs.name = 'logs'; logs.frustumCulled = false; house.add(logs);
  const patAt = [];
  for (let i = 0; i < 16; i++) {
    const a = 1.57 + (rand(i, 21) - 0.5) * 3.4, h = 0.1 + 0.62 * ((i * 0.7549) % 1), k = Math.sqrt(1 - h * h * 0.8);
    if (Math.abs(a - 1.57) < 0.45 && h > 0.25 && h < 0.7) continue;
    patAt.push([L(CX + Math.cos(a) * R * k * 1.03, gy(CZ) + H * h, CZ + Math.sin(a) * R * k * 0.86), Math.PI / 2 - a]);
  }
  const pats = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036 * u, 14, 10).scale(1.25, 0.75, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.5, emissive: 0x1c1208 }), patAt.length);
  pats.name = 'pats'; pats.frustumCulled = false; house.add(pats);
  const win = windowSet(u), winAt = L(CX + 0.02, gy(CZ) + 0.14, CZ + R * 0.87);
  win.room.position.copy(winAt); win.frame.position.copy(winAt); win.frame.position.z += 0.008 * u;
  win.leaf.position.copy(winAt).add(new THREE.Vector3(-0.022 * u, 0.047 * u, 0.02 * u)); house.add(win.room, win.frame, win.leaf);
  const stone = doorstep(u); house.add(stone);
  const smoke = steam(u, { w: 0.13, h: 0.34, n: 2 }); smoke.position.copy(L(CX + 0.04, gy(CZ) + H + 0.04, CZ)); house.add(smoke);
  const chimney = still(u, [[ball(0.04, 0, 0, 0, 1, 0.8, 1), 0x4d3524]], 'vent'); chimney.position.copy(L(CX + 0.04, gy(CZ) + H + 0.01, CZ)); house.add(chimney);
  const lamp = glow(u, { color: 0xffb04a, w: 0.34, h: 0.3 }); lamp.position.copy(winAt); lamp.position.z += 0.05 * u; house.add(lamp);
  const fade = fader(house);

  // the pile of gnawed logs
  const pile = new THREE.InstancedMesh(logs.geometry, logMat, 6); pile.name = 'pile'; group.add(pile);
  const d = new THREE.Object3D(); d.rotation.order = 'YXZ';
  const put = (mesh, i, p, yaw, tilt, len, r, s) => {
    d.position.copy(p); d.rotation.set(0, yaw, tilt); d.scale.set(len * u * s, r * u * s, r * u * s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
  };
  [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]].forEach(([c, r], i) => put(pile, i, L(1.29 + c * 0.052 - 0.015, gy(0.25) + 0.024 + r * 0.043, 0.25 - 0.01 * r), 1.35 + 0.1 * rand(i, 1), 0, 0.15, 0.025, 1));
  const post = new THREE.InstancedMesh(logs.geometry, logMat, 1); post.name = 'trunk'; post.frustumCulled = false; group.add(post);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    water.set(v / LOOP);
    const gone = between(v, 9.25, 9.9), back = EASE.smooth(between(v, 9.3, 10));
    fade(v > 9.25 ? 1 - gone : 1); house.visible = v > 2.8 && gone < 0.999;

    // the beaver's path: at the tree, then beside the house, at last facing us with the tail to it
    const toSite = EASE.smooth(between(v, 2.1, 2.9)) * (1 - back);
    const turn = EASE.smooth(between(v, 4.6, 5.0)) * (1 - EASE.smooth(between(v, 5.8, 6.2)));
    const bx = lerp(0.5, 0.56, toSite) - 0.05 * turn, bz = lerp(0.14, 0.2, toSite);
    const walk = bump(v, 2.1, 0.8) + bump(v, 9.3, 0.7);
    bv.group.position.copy(L(bx, gy(bz) - 0.008 + 0.03 * walk * Math.abs(Math.sin(v * 14)), bz));
    const gnaw = inOut(v, 0.9, 0.25, 1.75, 0.2), work = inOut(v, 2.8, 0.2, 4.5, 0.2), patK = inOut(v, 6.9, 0.3, 9.0, 0.3), survey = 1 - between(v, 0.75, 0.95) + between(v, 9.7, 10);
    let yaw = 0.55; yaw = lerp(yaw, -0.85, EASE.smooth(between(v, 0.8, 1.05)) * (1 - between(v, 1.9, 2.2)));
    yaw = lerp(yaw, 0.95, toSite); yaw = lerp(yaw, -1.5, turn); yaw = lerp(yaw, 0.8, EASE.smooth(between(v, 6.7, 7.1)) * (1 - back));
    bv.group.rotation.y = yaw; bv.group.rotation.z = 0.07 * walk * Math.sin(v * 14);
    bv.body.rotation.x = 0.3 * gnaw + 0.22 * work + 0.12 * patK; bv.body.position.y = 0.004 * u * Math.sin(v / LOOP * Math.PI * 8);
    bv.head.rotation.set(0.2 * gnaw + 0.05 * Math.sin(v * 38) * gnaw - 0.1 * survey, 0.08 * Math.sin(v * 38) * gnaw - 0.35 * patK * (1 - bump(v, 8.0, 1.0)), 0.16 * survey);
    bv.wink(survey > 0.5 ? 1 : 0); bv.blink(bump(v, 8.3, 0.25));
    const place = work * Math.max(0, Math.sin((v - 2.9) * Math.PI / 0.45 * 1));
    const pat = patK * Math.abs(Math.sin((v - 7) * Math.PI * 1.6)) * (1 - 0.75 * bump(v, 8.1, 0.9));
    bv.arms.forEach((a, i) => {
      const s = i ? 1 : -1;
      a.rotation.set(-0.7 * gnaw - 0.55 * work - 0.7 * place - patK * (0.45 + (i ? 0.75 * pat : 0.1)) - (i ? 1.35 * survey : 0), 0, s * (i ? 0.35 * survey : 0));
    });
    const slap = turn * Math.max(0, Math.sin((v - 4.8) * Math.PI * 2.6));
    bv.tail.rotation.set(0.1 + 1.25 * slap + 0.25 * turn, 0, 0);

    // the young tree: gnawed, falls toward the water, rolls out and stands up as the first post
    const fall = EASE.in(between(v, 1.55, 2.0));
    cut.visible = v > 1.5 && back < 0.5;
    tree.visible = v < 2.05 || v > 9.3;
    tree.position.copy(L(0.25, gy(0.22), 0.22));
    tree.rotation.z = v > 9.3 ? 0 : -1.45 * fall + 0.03 * Math.sin(v * 38) * gnaw;
    tree.scale.setScalar(v > 9.3 ? Math.max(0.001, back) : 1);
    const roll = EASE.smooth(between(v, 2.05, 2.55)), up = EASE.back(between(v, 2.55, 2.9));
    post.visible = v >= 2.05 && v < 4.4;
    const py = lerp(gy(0.22) + 0.03, gy(CZ) + 0.025, roll);
    const sink = between(v, 3.9, 4.4);
    put(post, 0, L(lerp(0.5, CX, roll), lerp(py, gy(CZ) + 0.2, up) - 0.2 * sink, lerp(0.22, CZ, roll)), 0, lerp(0, Math.PI / 2, up), 0.4, 0.02, 1);
    post.instanceMatrix.needsUpdate = true;

    // logs leave the paws one after another and drop into their places
    const paws = L(bx + 0.14, gy(bz) + 0.17, bz);
    slots.forEach(([x, y, z, yw, tl, len, r, at], i) => {
      const k = between(v, at, at + 0.34), e = EASE.smooth(k);
      const p = L(x, y, z).lerp(paws, 1 - e); p.y += 0.12 * u * Math.sin(Math.PI * e);
      put(logs, i, p, yw, tl * e, len, r, k <= 0 ? 0 : 0.5 + 0.5 * e);
    });
    logs.instanceMatrix.needsUpdate = true;
    const mh = EASE.smooth(between(v, 3.0, 5.6));
    mud.visible = mh > 0.01; mud.scale.set(R * 0.97, Math.max(0.01, H * mh), R * 0.8);
    chimney.visible = v > 5.9;
    patAt.forEach(([p, yw], i) => { const k = between(v, 4.75 + i * 0.06, 5.15 + i * 0.06); d.position.copy(p); d.rotation.set(0, yw, 0); d.scale.setScalar(k > 0 ? 0.3 + 0.7 * EASE.smooth(k) : 0); d.updateMatrix(); pats.setMatrixAt(i, d.matrix); });
    pats.instanceMatrix.needsUpdate = true;
    const st = EASE.out(between(v, 5.9, 6.3));
    stone.visible = st > 0; stone.position.copy(L(CX + 0.01, gy(CZ + 0.29) - 0.004 + 0.2 * (1 - st), CZ + 0.29)); stone.rotation.x = 0.2;
    const wk = EASE.back(between(v, 6.2, 6.5)), lk = EASE.back(between(v, 6.45, 6.75)), on = EASE.smooth(between(v, 6.75, 7.1));
    win.frame.visible = win.room.visible = wk > 0.01; win.frame.scale.setScalar(Math.max(0.01, 1.2 * wk)); win.room.scale.setScalar(Math.max(0.01, 1.2 * wk));
    win.leaf.visible = lk > 0.01; win.leaf.scale.setScalar(Math.max(0.01, 1.2 * lk)); win.leaf.rotation.z = -0.28 + 0.07 * Math.sin(v * Math.PI * 2 * 4 / LOOP);
    win.room.material.color.setRGB(lerp(0.01, 1, on), lerp(0.006, 0.55, on), lerp(0.004, 0.16, on));
    lamp.set(0.5 * on * (1 - gone), v / LOOP);
    smoke.set(1.8 * EASE.smooth(between(v, 7.0, 7.7)) * (1 - gone), v / LOOP * 3);
  } };
}
export const SCENES = { 'q-beaver-lodge': make };
