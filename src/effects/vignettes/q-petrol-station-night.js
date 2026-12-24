// ガソリンスタンド petrol station (w1040260): night between dark hills, one lit station. The old attendant tips back on his
// chair playing the harmonica; headlamps come out of the dark and a dusty car with a canoe rolls in (1-2.6). He gets up,
// takes the hose off the third pump and puts the nozzle in (2.4-4.4); the dial turns while he wipes the windscreen twice
// (4.6-6.8); he hangs the hose back (6.8-7.6); the car leaves, its tail lights shrinking over the hill (7.6-9.4); he sits
// down again to his harmonica. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { PUMPS, PZ, land, ground, station, pumps, hut, car, chair, harmonica, nozzle, squeegee } from './q-petrol-station-night-parts.js';
const LOOP = 10, SIZE = 0.66, STOP = 0.8, CAR = 0.86, CZ = 0.19, SEGS = 26;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'place'; set.position.copy(L(0, 0, 0)); group.add(set);
  for (const f of [land, ground, station, hut]) set.add(f(u));
  const pm = pumps(u); set.add(pm.group); pm.group.scale.y = 1.14;
  const vw = car(u); group.add(vw.group);
  const old = toy(u, { age: 'elder', hair: 'short', hairColor: 'white', outfit: 'uniform', top: 0x4a78a8, bottom: 0x3c6490, mustache: true, cap: 0xc22f28 });
  group.add(old.group); old.group.scale.setScalar(SIZE);
  const seat = chair(u, 0.13); group.add(seat); seat.position.copy(L(0.3, 0, 0.05));
  const harp = harmonica(u); group.add(harp);
  const gun = nozzle(u); group.add(gun);
  const wiper = squeegee(u); group.add(wiper);
  const hose = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.01 * u, 0.01 * u, 1, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2a34, roughness: 0.4, emissive: 0x23232c }), SEGS);
  hose.name = 'hose'; hose.frustumCulled = false; group.add(hose);

  const sheet = (color, w, h, x, y, z, power) => { const s = glow(u, { color, w, h, power }); s.position.copy(L(x, y, z)); group.add(s); return s; };
  const island = sheet(0xffd9a0, 1.5, 1.15, 0.82, 0.4, -0.3, 1.5);
  const globes = sheet(0xffeec0, 0.82, 0.24, PUMPS[1], 0.467, PZ + 0.06, 1.3);
  const lamp = sheet(0xffb050, 0.5, 0.45, 1.36, 0.27, -0.1, 1.6);
  const heads = sheet(0xfff0c0, 0.3, 0.2, 1.5, 0.11, CZ, 1.4);
  const tails = sheet(0xff2818, 0.2, 0.12, 1.0, 0.11, CZ, 1.3);
  const stars = new THREE.InstancedMesh(new THREE.SphereGeometry(0.004 * u, 6, 4), new THREE.MeshBasicMaterial({ color: 0xdfe8ff }), 70);
  stars.name = 'stars'; stars.userData.flies = true; group.add(stars);
  const d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < 70; i++) {
    d.position.copy(L(0.25 + 1.45 * ((i * 0.7549) % 1), 0.55 + 0.75 * ((i * 0.5698) % 1), -0.75)); d.scale.setScalar(0.5 + 1.1 * rand(i, 3) ** 2); d.updateMatrix(); stars.setMatrixAt(i, d.matrix);
  }

  const hook = () => L(PUMPS[2] + 0.075, 0.245, PZ + 0.02);
  const flap = () => L(STOP + 0.19, 0.115, CZ + 0.11);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the car: out of the dark from the right, a stop, then away over the hill
    const come = EASE.out(between(v, 1.0, 2.6)), go = EASE.smooth(between(v, 7.5, 9.3));
    const cx = v < 7.5 ? lerp(1.75, STOP, come) : lerp(STOP, 0.27, go), cz = lerp(CZ, -0.48, go ** 3), cy = 0.004 + 0.27 * EASE.smooth(between(go, 0.4, 1));
    const size = CAR * (v < 7.5 ? lerp(0.75, 1, come) : lerp(1, 0.18, EASE.smooth(between(go, 0.3, 1))));
    vw.group.visible = v > 1.05 && v < 9.3;
    vw.group.position.copy(L(cx, cy + 0.003 * bump(v, 2.55, 0.35), cz)); vw.group.scale.setScalar(size); vw.group.rotation.y = -0.8 * EASE.smooth(between(go, 0.45, 1)); vw.group.rotation.z = -0.16 * bump(go, 0.5, 0.5);
    vw.wheels.forEach((w) => { w.rotation.z = (v < 7.5 ? (1.75 - cx) : (1.75 - STOP) + (STOP - cx) * 2) / 0.047; });
    const far = between(v, 0.3, 1.1) * (1 - between(v, 2.2, 2.7));
    heads.position.copy(v < 7.5 ? L(v < 1.05 ? 1.55 : cx - 0.27 * size, cy + 0.11, cz + 0.05) : L(cx - 0.27 * size, cy + 0.11 * size, cz)); heads.set(Math.max(far * 0.9, 0.4 * between(v, 1.2, 1.8) * (1 - between(v, 7.9, 8.6))), 0);
    tails.position.copy(L(cx + 0.27 * size * Math.cos(vw.group.rotation.y), cy + 0.11 * size, cz + 0.05)); tails.scale.setScalar(0.35 + 0.65 * size);
    tails.set(vw.group.visible ? 0.85 * between(v, 1.3, 2) * (1 - between(v, 9.0, 9.3)) : 0, 0);

    // the attendant: chair -> the pump and the tank -> windscreen -> pump -> chair
    const rise = EASE.smooth(between(v, 2.1, 2.7)) * (1 - EASE.smooth(between(v, 9.6, 9.99)));
    const path = [[0, 0.3, 0.06], [2.6, 0.3, 0.06], [3.5, 1.17, 0.19], [4.6, 1.17, 0.19], [5.2, 0.66, 0.05], [6.3, 0.66, 0.05], [6.9, 1.17, 0.19], [8.7, 1.17, 0.19], [9.75, 0.3, 0.06], [LOOP, 0.3, 0.06]];
    let i = 0; while (i < path.length - 2 && v >= path[i + 1][0]) i++;
    const [t0, x0, z0] = path[i], [t1, x1, z1] = path[i + 1], k = EASE.smooth(between(v, t0, t1)), moving = Math.abs(x1 - x0) > 0.01;
    const px = lerp(x0, x1, k), pz = lerp(z0, z1, k), walk = moving ? EASE.smooth(between(v, t0, t0 + 0.35)) * (1 - EASE.smooth(between(v, t1 - 0.35, t1))) : 0;
    old.reset(); old.idle(t, LOOP);
    old.group.position.copy(L(px, 0.004, pz));
    old.sit(1 - rise, 0.2 * u); old.lean(-0.14 * (1 - rise), 0.03 * Math.sin(v * Math.PI * 1.6) * (1 - rise));
    const tank = inOut(v, 3.5, 0.3, 4.5, 0.2) + inOut(v, 6.8, 0.2, 7.55, 0.2), wipe = inOut(v, 5.15, 0.2, 6.3, 0.2);
    const turn = moving ? Math.sign(x1 - x0) * 1.25 : 0;
    old.group.rotation.y = 0.3 * (1 - rise) + turn * walk - 0.9 * tank + 0.1 * wipe;
    old.legs(Math.abs(px - x0) / 0.24, walk * rise);
    const play = 1 - EASE.smooth(between(v, 1.6, 2.1)) + EASE.smooth(between(v, 9.7, 10));
    old.face('smile', 1); old.blink(Math.max(play * (0.5 + 0.5 * Math.sin(v * 2.5)) > 0.8 ? 1 : 0, bump(v, 3.2, 0.2), bump(v, 7.9, 0.2)));
    old.look(0.6 * inOut(v, 1.3, 0.4, 2.3, 0.4) + -0.55 * inOut(v, 7.7, 0.5, 8.7, 0.3), -0.12 * tank - 0.2 * wipe, 0.08 * Math.sin(v * Math.PI * 1.6) * play);
    const sway = 0.014 * Math.sin(v * Math.PI * 3.2) * play;
    for (const [s, sx] of [['L', 1], ['R', -1]]) old.arm(s, [(sx * 0.085 + sway) * u, 0.53 * u, 0.19 * u], play);

    // the nozzle: on its hook, carried in his hand, in the tank, carried back
    old.group.updateMatrixWorld(true);
    const stroke = Math.sin(between(v, 5.3, 6.3) * Math.PI * 4);
    if (tank > 0.01) old.arm('R', [-0.06 * u, 0.36 * u, 0.24 * u], Math.min(1, tank));
    if (wipe > 0.01) old.arm('L', [(0.1 + 0.1 * stroke) * u, (0.36 - 0.03 * Math.abs(stroke)) * u, 0.26 * u], wipe);
    const hand = (s) => { const h = old.handPos(s); return h.multiplyScalar(SIZE).applyQuaternion(old.group.quaternion).add(old.group.position); };
    const take = EASE.smooth(between(v, 3.55, 3.85)), put = EASE.smooth(between(v, 4.1, 4.45)), pull = EASE.smooth(between(v, 6.95, 7.2)), back = EASE.smooth(between(v, 7.3, 7.6));
    a.copy(hook()).lerp(hand('R'), take).lerp(flap(), put).lerp(hand('R'), pull).lerp(hook(), back);
    gun.position.copy(a); gun.rotation.z = -0.5 * put * (1 - pull) + 1.2 * (1 - take) + 1.2 * back; gun.rotation.y = -1.1 * put * (1 - pull);
    wiper.visible = wipe > 0.3; if (wiper.visible) { wiper.position.copy(hand('L')); wiper.rotation.z = 0.35 * stroke; wiper.position.y -= 0.045 * u; wiper.position.z += 0.02 * u; }
    harp.visible = play > 0.6; if (harp.visible) { harp.position.copy(hand('L')).add(hand('R')).multiplyScalar(0.5); harp.position.z += 0.03 * u; }

    // the hose hangs from the pump's side to the nozzle
    const from = L(PUMPS[2] + 0.056, 0.34, PZ), to = b.copy(a); const out = put * (1 - pull); to.x += 0.035 * u * (1 - out); to.z += 0.035 * u * out;
    const low = L(0, 0.01, 0).y, mid = c.set((from.x + to.x) / 2 + (0.06 + 0.08 * out) * u, Math.max(low, Math.min(from.y, to.y) - 0.14 * u), (from.z + to.z) / 2 + (0.06 + 0.16 * out) * u);
    const at = (s) => new THREE.Vector3().copy(from).multiplyScalar((1 - s) ** 2).addScaledVector(mid, 2 * s * (1 - s)).addScaledVector(to, s * s);
    let p = at(0);
    for (let j = 0; j < SEGS; j++) {
      const q = at((j + 1) / SEGS), dir = q.clone().sub(p), len = dir.length();
      d.position.copy(p).addScaledVector(dir, 0.5); d.quaternion.setFromUnitVectors(up, dir.normalize()); d.scale.set(1, len * 1.15, 1); d.updateMatrix(); hose.setMatrixAt(j, d.matrix); p = q;
    }
    hose.instanceMatrix.needsUpdate = true;
    pm.needle.rotation.z = -Math.PI * 2 * 3 * EASE.smooth(between(v, 4.45, 6.9));

    island.set(0.3, 0); lamp.set(0.5, 0);
    globes.set(0.35, 0);
  } };
}
export const SCENES = { 'q-petrol-station-night': make };
