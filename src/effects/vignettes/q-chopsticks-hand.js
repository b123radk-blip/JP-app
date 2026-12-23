// 箸 chopsticks (w1476410): on a dark lacquered table a right hand holds lacquer chopsticks the correct way. 10 s loop:
// 0.3-1.5 two dry clicks of the tips; 1.6-2.8 over to a gyoza, open; 2.8-3.1 close (it gives); 3.2-3.8 lift, steam
// trailing; 4.4-5.1 dip its edge in soy; 5.9-7.7 hold it up to the viewer, the sticks lit end to end; 7.7-8.8 back and
// set it down; 8.85 open; 9-10 home. A second pair lies on its rest in front: the still picture of the thing.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { LONG, TOP, PLATE, SAUCE, chopstick, layStick, gyoza, table, plate, soyDish, chopRest, puff, steamSheet, pool, shaft } from './q-chopsticks-hand-parts.js';

const LOOP = 10, BACK = 0.035, TH = 0.06, TILT = 0.3, BIG = 1.25, PIV = [0.8, TOP, 0];
// the table leans toward the viewer: where a point of the flat table really is
const tilt = ([x, y, z]) => { const dy = y - PIV[1], c = Math.cos(TILT), n = Math.sin(TILT); return [x, PIV[1] + dy * c - z * n, dy * n + z * c]; };
const dir = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
const FLAT = [0.93, PLATE + 0.031, -0.02], D0 = tilt(FLAT), AG = dir(-0.85, -0.45, 0.2), SOY = [0.34, TOP, 0.03], DIP = tilt([0.35, SAUCE + 0.03, 0.08]), AD = dir(-0.57, -0.81, 0.14);
const AH = dir(-0.86, -0.36, 0.3), AS = dir(-0.93, -0.27, 0.25);
// the middle between the tips for a dumpling at p held along a
const tipsFor = (p, a, up = 0) => [p[0] + a.x * BACK, p[1] + a.y * BACK + up, p[2] + a.z * BACK];
const HOME = [0.54, 0.5, 0.1], SHOW = [0.48, 0.66, 0.27];
const KEYS = [[0, HOME, AH], [1.6, HOME, AH], [2.35, tipsFor(D0, AG, 0.11), AG], [2.8, tipsFor(D0, AG), AG], [3.2, tipsFor(D0, AG), AG],
  [3.75, tipsFor(D0, AG, 0.17), AG], [4.45, tipsFor(DIP, AD, 0.1), AD], [4.8, tipsFor(DIP, AD), AD], [5.1, tipsFor(DIP, AD), AD],
  [5.45, tipsFor(DIP, AD, 0.11), AD], [6.05, SHOW, AS], [7.6, [0.48, 0.68, 0.28], AS], [8.35, tipsFor(D0, AG, 0.12), AG], [8.75, tipsFor(D0, AG), AG],
  [9.05, tipsFor(D0, AG), AG], [9.35, tipsFor(D0, AG, 0.12), AG], [10, HOME, AH]];
const GAP = [[0, 0.042], [0.35, 0.052], [0.55, 0.0065], [0.72, 0.0065], [0.9, 0.052], [1.1, 0.0065], [1.27, 0.0065], [1.55, 0.042], [2.3, 0.074], [2.8, 0.074],
  [3.08, TH], [8.8, TH], [9.02, 0.074], [9.4, 0.072], [10, 0.042]];

// where the tips are, which way the sticks point and how far apart, at v seconds
function at(v, out, along) {
  let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++;
  const [a, p, d] = KEYS[i], [b, q, e] = KEYS[i + 1], k = EASE.smooth(between(v, a, b));
  out.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); along.copy(d).lerp(e, k).normalize();
}
function gapAt(v) {
  let i = 0; while (i < GAP.length - 2 && v >= GAP[i + 1][0]) i++;
  return lerp(GAP[i][1], GAP[i + 1][1], EASE.smooth(between(v, GAP[i][0], GAP[i + 1][0])));
}
const held = (v) => v > 3.08 && v < 8.8;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const board = new THREE.Group(); board.name = 'board'; board.position.copy(L(...PIV)); board.rotation.x = TILT; group.add(board);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)).sub(board.position); board.add(o); return o; };
  put(table(u), 0.81, TOP - 0.035, 0); put(pool(u), 0.74, TOP + 0.002, 0);
  put(plate(u), 0.75, TOP, -0.03); put(soyDish(u), ...SOY);
  [0.56, 0.74].forEach((x, i) => { const g = put(gyoza(u, `gyoza${i}`), x, FLAT[1], -0.04 + i * 0.01); g.rotation.y = 0.35; g.scale.setScalar(BIG); });
  const picked = gyoza(u, 'gyoza-picked'); group.add(picked);
  const stain = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5).scale(0.04 * u, 0.027 * u, 0.038 * u),
    new THREE.MeshPhysicalMaterial({ color: 0x8a3c0c, emissive: 0x2a0e02, roughness: 0.08, clearcoat: 1, transparent: true, depthWrite: false })); stain.name = 'soy-on-gyoza'; picked.add(stain); stain.position.set(-0.031 * u, -0.001 * u, 0);
  // the second pair, on its rest
  put(chopRest(u), 0.33, TOP, 0.22);
  for (const [i, z] of [[0, 0.195], [1, 0.242]]) {
    const s = chopstick(u, `laid${i}`); board.add(s);
    layStick(s, L(0.82, TOP + 0.009, z + 0.004).sub(board.position), L(0.28, TOP + 0.038, z).sub(board.position));
  }
  const lamp = shaft(u); lamp.position.copy(L(0.68, 0.64, -0.12)); group.add(lamp);
  const h = realHand(u, { side: 'R', size: 0.38, skin: 'light', sleeve: 0x2f3b7a, arm: 0.55 }); group.add(h.group);
  const sticks = [0, 1].map((i) => { const s = chopstick(u, `stick${i}`); group.add(s); return s; });
  const carried = steamSheet(u, 0.13, 0.26, 1, 'steam-carried'), low = steamSheet(u, 0.36, 0.3, 2, 'steam-plate'); group.add(carried, low); low.position.copy(L(0.65, PLATE + 0.075, -0.07));
  const ripple = put(new THREE.Mesh(new THREE.TorusGeometry(u, 0.035 * u, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8904a, transparent: true, depthWrite: false })), SOY[0], SAUCE + 0.003, SOY[2]); ripple.name = 'ripple';
  const glints = [0, 1].map((i) => { const m = puff(u, 40 + i, 0xffe2a8); group.add(m); return m; });
  const Yw = new THREE.Vector3(), elbow = new THREE.Vector3(), tips = new THREE.Vector3(), along = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3();
  const dumplingAt = (v, out) => { if (!held(v)) return out.set(...D0); at(v, out, q); return out.addScaledVector(q, -BACK); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    at(v, tips, along);
    const gap = gapAt(v), pos = L(tips.x, tips.y, tips.z);
    const hold = { at: pos, along, up: [0, 1, 0.25] };
    h.pose(h.sticks(gap * u)).placeSticks(hold);
    Yw.set(0, 1, 0).applyQuaternion(h.group.quaternion);           // the sleeve runs on in line with the fingers, down to the right
    elbow.copy(h.point('wrist')).addScaledVector(Yw, -0.8 * u); elbow.z += 0.06 * u; hold.elbow = elbow; h.placeSticks(hold);
    const lit = inOut(v, 5.6, 0.6, 7.6, 0.6);
    for (const i of [0, 1]) {
      const { from, to } = h.stick(i); from.lerp(to, -0.1); layStick(sticks[i], from, to);
      sticks[i].userData.body.emissiveIntensity = 0.8 + 1.1 * lit;
      // a glint runs from the thick end to the tip while they are shown
      const k = between(v, 6.2 + i * 0.12, 7.3 + i * 0.12), a = Math.sin(Math.PI * k);
      glints[i].position.lerpVectors(from, to, k); glints[i].position.z += 0.008 * u; glints[i].quaternion.copy(sticks[i].quaternion); glints[i].scale.set(0.009, 0.05, 0.009); glints[i].material.uniforms.uA.value = 0.8 * a;
    }
    dumplingAt(v, p); picked.position.copy(L(p.x, p.y, p.z));
    const down = 1 - inOut(v, 3.15, 0.5, 8.3, 0.45); picked.rotation.x = TILT * down;
    const grip = inOut(v, 2.95, 0.2, 8.75, 0.15);
    picked.scale.set(1 + 0.04 * grip, 1 - 0.1 * grip, 1).multiplyScalar(BIG); picked.rotation.z = held(v) ? Math.atan2(-along.y, -along.x) - Math.atan2(-AG.y, -AG.x) : 0; picked.rotation.y = 0.35;
    stain.material.opacity = 0.85 * inOut(v, 4.75, 0.3, 9.2, 0.7); stain.visible = stain.material.opacity > 0.01;
    carried.position.copy(L(p.x, p.y + 0.035, p.z - 0.012)); carried.material.uniforms.uT.value = low.material.uniforms.uT.value = v / LOOP;
    carried.material.uniforms.uA.value = 1 + 0.3 * inOut(v, 3.1, 0.5, 8.3, 0.5);
    const r = between(v, 4.72, 5.7); ripple.scale.setScalar(0.035 + 0.045 * r); ripple.scale.y = 0.08; ripple.material.opacity = 0.8 * Math.sin(Math.PI * r); ripple.visible = r > 0 && r < 1;
  } };
}
export const SCENES = { 'q-chopsticks-hand': make };
