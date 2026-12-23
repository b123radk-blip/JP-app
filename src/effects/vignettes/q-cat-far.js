// あそこ over there (w1000320), あそこに猫がいます: a dark room at night; the two stand near us, backs turned, before the
// open window; far off on the highest roof the cat, tiny, walks in front of the big full moon and sits, tail curling.
// She points up and out with a long arm, he leans over her shoulder. Loop 10 s: 0-2.7 the cat walks in from the right,
// 1.8-2.8 she points, 2.6 he leans in, 2.7-3.6 the cat sits; 3.6-7.9 the hold; 7.9-8.6 it rises and turns, 8.6-10 walks
// off behind the wall while they lower.
import * as THREE from 'three';
import { acts, timeline, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, solid, rbox } from './scene-kit.js';
import { clamp01 } from '../pieces/util.js';
import { makeRoom, woman, man, finger, pointAt, local, makeCat, floorY, basic } from './q-cat-there-parts.js';

const LOOP = 10, RIDGE = 0.63, SIT = 1.03, OFF = 1.33;
const dim = (obj, k) => obj.traverse((m) => { if (m.material?.color) { m.material.color.multiplyScalar(k); if (m.material.emissiveIntensity) m.material.emissiveIntensity *= k; } });
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = makeRoom(u, L, group, { wall: 0x3a4668, floor: 0x3c3248, rug: 0x222c52, drapes: 0x2c3a6a, roof: 0x141834, lit: 0xd89a50, win: [0.42, 1.4, 0.34, 1.1], moon: [1.04, 0.79, 0.19], rugAt: [0.6, 0.06, 0.7, 0.42] });
  room.at(solid(u, basic(0x222a52), 'ridge-house', rbox(0.6, 0.026, 0.008, 0.004).translate(1.17, RIDGE - 0.012, 0), rbox(0.56, 0.3, 0.006, 0.002).translate(1.19, RIDGE - 0.17, 0),
    rbox(0.05, 0.09, 0.008, 0.005).translate(0.86, RIDGE + 0.02, 0), rbox(0.064, 0.018, 0.01, 0.005).translate(0.86, RIDGE + 0.07, 0)), 0, 0, -0.466);
  room.at(solid(u, basic(0x93a6e0), 'ridge-line', rbox(0.62, 0.008, 0.004, 0.002).translate(1.17, RIDGE - 0.003, 0), rbox(0.064, 0.006, 0.004, 0.002).translate(0.86, RIDGE + 0.08, 0)), 0, 0, -0.461);
  room.at(solid(u, basic(0xe0a458), 'ridge-windows', rbox(0.026, 0.036, 0.004, 0.002).translate(1.0, 0.47, 0), rbox(0.026, 0.036, 0.004, 0.002).translate(1.05, 0.47, 0)), 0, 0, -0.455);
  const her = woman(u), him = man(u), f = finger(u); group.add(her.group, him.group, f);
  for (const o of [her.group, him.group, f]) dim(o, 0.55);
  const cat = makeCat(u, { rim: 0xffd890, rimK: 1.5 }); cat.group.scale.setScalar(0.82); group.add(cat.group);
  cat.group.traverse((m) => { if (m.isMesh) { m.material.color.setScalar(0.16); m.material.emissive.setScalar(0); m.material.emissiveIntensity = 0; m.material.transparent = true; } });
  const fade = (k) => { cat.group.visible = k > 0.01; cat.group.traverse((m) => { if (m.isMesh) m.material.opacity = k; }); cat.rim.rimK.value = 1.5 * k; };
  const pool = glow(u, { color: 0x8fa8e8, w: 0.8, power: 1.6 }); pool.rotation.x = -Math.PI / 2 + 0.19; room.at(pool, 0.62, floorY(0.0) + 0.015, 0.0);
  const where = L(SIT, RIDGE + 0.11, -0.46);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { point: [1.8, 0.9], lean: [2.5, 0.9], sit: [2.7, 0.9], rise: [7.9, 0.6], turn: [8.15, 0.55], down: [8.5, 1] });
    const P = T.point - T.down, lean = T.lean - T.down;
    // the cat: in along the ridge, sit, rise, turn, out again
    const inn = between(v, 0, 2.8), out = between(v, 8.6, 9.95), x = v < 5 ? lerp(OFF, SIT, EASE.out(inn)) : lerp(SIT, OFF, EASE.in(out)), sit = T.sit - T.rise;
    cat.group.position.copy(L(x, RIDGE, -0.458)); fade(clamp01((OFF - x) / 0.14)); cat.group.rotation.y = lerp(-Math.PI / 2 + 0.12, Math.PI / 2, T.turn);
    const walk = v < 5 ? 1 - between(v, 2.4, 2.8) : between(v, 8.5, 8.8), sway = Math.sin((v / LOOP) * Math.PI * 10);
    cat.pose({ walk, phase: (v < 5 ? x : -x) / 0.16, sit, yaw: 0.5 * bump(v, 5.3, 1.8) * sit, pitch: 0.12 * sit, blink: bump(v, 4.4, 0.3), sway: 0.025 * sway,
      tail: [[0, 0.05, -0.08], [0, 0.028, -0.16], [0, 0.07, -0.22], [0, 0.14 + 0.012 * sway, -0.215 + 0.02 * sway], [0, 0.16 + 0.02 * sway, -0.16 + 0.03 * sway]], mixTail: sit });
    her.reset(); her.idle(t, LOOP); her.group.position.copy(L(0.57, floorY(0.12), 0.12)); her.group.rotation.y = 2.35;
    her.face('smile', 0.6); her.look(-0.45 * P, 0.2 * P); her.lean(0.04 * P, 0.06 * P);
    const sh = L(0.65, floorY(0.12) + 0.54, 0.06), dir = where.clone().sub(sh).normalize(); dir.y += 0.22; dir.normalize();
    her.arm('R', local(u, her, sh.clone().addScaledVector(dir, 0.3 * u)), P);
    pointAt(u, her, 'R', f, where, P);
    him.reset(); him.idle(t, LOOP); him.group.position.copy(L(0.24 + 0.04 * lean, floorY(0.2), 0.2)); him.group.rotation.y = 2.5;
    him.face('smile', 0.5); him.lean(0.14 * lean, -0.26 * lean); him.look(-0.5 * lean - 0.2 * P, 0.22 * P, 0.1 * lean);
    if (room.halo) room.halo.set(0.55 + 0.08 * sit);
    pool.set(0.28);
  } };
}
export const SCENES = { 'q-cat-far': make };
