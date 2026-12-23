// カレー curry (w1039140): a home table under a warm lamp. A steel ladle lifts out of the enamel pot (0-1.1 s), pours thick
// curry with carrot, potato and meat over the empty half of the plate beside the white rice (1.1-3.7), lets one last drop
// fall (4.1) and goes back (3.9-5). Half rice, half curry, steaming, holds to 8.3; the sauce draws back (8.3-9.4). 9.5 s.
import * as THREE from 'three';
import { acts, timeline, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, steam, shadow } from './scene-kit.js';
import { setting, pot, ladle, pool, stream, chunks, sauceMaterial, POUR } from './q-curry-ladle-parts.js';

const LOOP = 9.5, TILT = 0.66;
const SPOTS = [[0.12, 0.08], [0.3, -0.07], [0.2, -0.14], [0.32, 0.1], [0.07, -0.08], [0.22, 0.16], [0.36, 0.01], [0.09, 0.17], [0.15, -0.01], [0.27, 0.04], [0.05, 0.03], [0.21, -0.06]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const lamp = glow(u, { color: 0xffa648, w: 1.5, h: 1.2 }); lamp.position.copy(L(0.85, 0.6, -0.5)); group.add(lamp);
  const set = setting(u); set.position.copy(L(0.74, 0.23, 0.05)); set.rotation.x = TILT; group.add(set);
  const sauce = pool(u); set.add(sauce.mesh);
  const meat = chunks(u); for (const m of meat) set.add(m);
  const nabe = pot(u); nabe.position.copy(L(1.17, 0.43, -0.28)); nabe.rotation.x = 0.3; group.add(nabe);
  const sh = shadow(u, { w: 0.42, d: 0.22 }); sh.position.copy(L(1.17, 0.432, -0.28)); group.add(sh);
  const spoon = ladle(u); group.add(spoon);
  const fall = stream(u); group.add(fall.mesh);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.018 * u, 16, 12), sauceMaterial()); drop.name = 'last-drop'; drop.userData.flies = true; group.add(drop);
  const hot = steam(u, { w: 0.42, h: 0.4, n: 5 }); hot.position.copy(L(0.92, 0.33, 0.08)); group.add(hot);
  const warm = steam(u, { w: 0.22, h: 0.3, n: 3 }); warm.position.copy(L(0.52, 0.4, 0)); group.add(warm);
  const boil = steam(u, { w: 0.26, h: 0.38, n: 4 }); boil.position.copy(L(1.15, 0.68, -0.22)); group.add(boil);

  const onPlate = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u).applyEuler(set.rotation).add(set.position);
  const inPot = L(1.14, 0.57, -0.26), high = L(1.12, 0.84, -0.08), over = L(0.99, 0.66, 0.11);
  const dummy = new THREE.Object3D(), a = new THREE.Vector3(), mid = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { up: [0, 0.55], over: [0.45, 0.65], tip: [0.85, 0.5], more: [1.5, 2], back: [3.9, 0.5], in: [4.35, 0.7], out: [8.3, 1.1] });
    // ladle: pot -> above the pot -> over the plate -> back the same way
    const go = T.over - T.back, lift = T.up - T.in;
    mid.copy(inPot).lerp(high, lift);
    spoon.position.copy(mid).lerp(over, go);
    const angle = (0.75 * T.tip + 0.5 * T.more) * (1 - EASE.smooth(between(v, 3.9, 4.35)));
    spoon.rotation.z = angle;
    const fill = 1 - 0.95 * between(v, 1.2, 3.6) + 0.95 * between(v, 4.9, 5.9);
    spoon.userData.fill.scale.setScalar(Math.max(0.05, fill));
    spoon.userData.fill.visible = fill > 0.08;

    // the thread of sauce
    a.set(-0.093 * u * Math.cos(angle), -0.093 * u * Math.sin(angle), 0).add(spoon.position);
    const land = onPlate(POUR[0], 0.07, POUR[1]);
    fall.U.uA.value.copy(a); fall.U.uB.value.copy(land);
    fall.U.uHead.value = between(v, 1.1, 1.42) ** 1.5;
    fall.U.uTail.value = between(v, 3.55, 3.95) ** 2;
    fall.U.uW.value = 0.043 * u * (1 - 0.7 * between(v, 3.0, 3.7));
    fall.U.uPh.value = v * 14;
    fall.mesh.visible = v > 1.1 && v < 3.95;
    const d = between(v, 4.02, 4.3);
    drop.visible = d > 0 && d < 1;
    drop.position.copy(a).lerp(land, d * d); drop.scale.set(1, 1 + d * 0.8, 1);

    // the pool: spreads, mounds where it lands, draws back at the end
    const spread = 0.15 * EASE.out(between(v, 1.38, 2.0)) + 0.34 * EASE.smooth(between(v, 1.7, 4.3));
    sauce.U.uR.value = spread * (1 - T.out);
    sauce.U.uHeap.value = 0.045 * between(v, 1.4, 1.8) * (1 - between(v, 3.5, 4.5)) + 0.02 * bump(v, 4.25, 0.5);
    sauce.U.uPour.value = between(v, 1.4, 1.7) * (1 - between(v, 3.8, 5));
    sauce.U.uPh.value = v * 13;
    sauce.mesh.visible = v > 1.38 && v < 9.4;

    // chunks tumble out of the ladle and settle half sunk
    const inv = set.rotation.x;
    const s = a.clone().sub(set.position).applyAxisAngle(new THREE.Vector3(1, 0, 0), -inv).divideScalar(u);
    for (let i = 0; i < 12; i++) {
      const t0 = 1.35 + i * 0.17, f = between(v, t0, t0 + 0.55), [x, z] = SPOTS[i], k = i % 3, j = Math.floor(i / 3);
      const gone = EASE.smooth(between(v, 8.25 + rand(i, 7) * 0.2, 9.05 + rand(i, 7) * 0.2));
      const slide = EASE.out(between(v, t0 + 0.35, t0 + 1.3));
      const px = lerp(lerp(s.x, POUR[0], f), x, slide), pz = lerp(lerp(s.z, POUR[1], f), z, slide);
      dummy.position.set(px * u, (lerp(s.y, 0.07, f * f) - 0.05 * gone) * u, pz * u);
      const spin = (1 - f) * 5;
      dummy.rotation.set((rand(i, 1) - 0.5) * 0.5 + spin, rand(i, 2) * 6.3, (rand(i, 3) - 0.5) * 0.5 + spin * 0.6);
      dummy.scale.setScalar(f > 0 ? (0.9 + rand(i, 4) * 0.25) * (1 - gone) + 0.001 : 0.001);
      dummy.updateMatrix(); meat[k].setMatrixAt(j, dummy.matrix);
    }
    for (const m of meat) m.instanceMatrix.needsUpdate = true;

    const full = between(v, 1.8, 3.8) * (1 - T.out);
    lamp.set(0.3, 0);
    sh.set(0.5, 0);
    hot.set(0.75 * full, (v / LOOP * 3) % 1);
    warm.set(0.45, (v / LOOP * 3 + 0.4) % 1);
    boil.set(0.6, (v / LOOP * 4) % 1);
  } };
}
export const SCENES = { 'q-curry-ladle': make };
