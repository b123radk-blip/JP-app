// ベッド bed (w1119650): a moonlit bedroom, the bed big in the middle, seen three-quarters from its foot. "I was tired, so
// I went to bed early." A tired woman shuffles in (0-2.3 s), turns her back to the bed (2.3-2.8), falls onto it stiff as a
// board (2.8-3.35); the mattress gives and swings her up once, the pillows hop; the quilt slides up to her chin (4.0-5.0),
// the lamp clicks off (5.1), she sleeps under the slowly breathing quilt (5.1-9.0), then she and the quilt go back softly.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, mat, rbox, solid, fader } from './scene-kit.js';
import { frame, mattress, pillows, quilt, windowPane, lampTable, slipper, TOP } from './q-into-bed-parts.js';

const LOOP = 10, YAW = -1.0, BX = 0.09;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0.02, 0)); set.rotation.x = 0.2; group.add(set);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); return o; };

  set.add(solid(u, mat.wood(u, 0x6e4a34, { along: 'z', light: 0.14 }), 'floor', rbox(1.3, 0.035, 1.02, 0.008).translate(0.89, -0.018, -0.06)));
  set.add(solid(u, mat.plaster(u, 0x39456e, { light: 0.16 }), 'wall', rbox(1.18, 1.14, 0.02, 0.006).translate(0.95, 0.555, -0.575)),
    solid(u, mat.china(0x6f7894), 'skirting', rbox(1.18, 0.045, 0.014, 0.004).translate(0.95, 0.022, -0.558)));
  const win = at(windowPane(u), 0.6, 0.34, -0.565); set.add(win);
  const moonGlow = at(glow(u, { color: 0x6f93e0, w: 0.75, h: 1.0 }), 0.6, 0.68, -0.53); set.add(moonGlow);
  const patch = at(glow(u, { color: 0x6d8ee0, w: 0.6, h: 0.7, power: 1.4 }), 0.4, 0.006, 0.12); patch.rotation.set(-Math.PI / 2, 0, 0.6); set.add(patch);

  const bed = new THREE.Group(); bed.name = 'bed'; at(bed, 0.76, 0, -0.04); bed.rotation.y = YAW; set.add(bed);
  const soft = new THREE.Group(); soft.name = 'bedding'; bed.add(soft);
  const bf = frame(u), mt = mattress(u), pl = pillows(u), qt = quilt(u);
  bed.add(bf); soft.add(mt, ...pl, qt);
  const sh = at(shadow(u, { w: 0.95, d: 1.3 }), 0, 0.004, 0); bed.add(sh); sh.set(0.9);

  const table = at(lampTable(u), 1.33, 0, -0.02); table.rotation.y = -0.35; set.add(table);
  const lampGlow = at(glow(u, { color: 0xffa64a, w: 0.7 }), 1.31, 0.42, 0.05); set.add(lampGlow);
  for (const [i, x, z, r] of [[0, 1.17, 0.34, -0.5], [1, 1.26, 0.37, -0.25]]) { const s = at(slipper(u, `slipper-${i}`), x, 0, z); s.rotation.y = r + Math.PI; set.add(s); }

  const woman = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'pyjamas', top: 0xd89aa8, bottom: 0xc98a9a, shoes: 0xe8d0c0 });
  bed.add(woman.group);
  const fade = fader(woman.group);
  // her way, in bed space: from the room, to the near side, then flat on the mattress with the head on the near pillow
  const inBed = (x, z) => { const dx = x - 0.76, dz = z + 0.04, c = Math.cos(YAW), s = Math.sin(YAW); return new THREE.Vector3((dx * c - dz * s) * u, 0, (dx * s + dz * c) * u); };
  const from = inBed(1.34, 0.4), stand = new THREE.Vector3(0.4 * u, 0, 0.14 * u), lie = new THREE.Vector3(BX * u, (TOP + 0.1) * u, 0.37 * u);
  const walkYaw = Math.atan2(stand.x - from.x, stand.z - from.z);
  const qWalk = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, walkYaw, 0)), qStand = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
  const qLie = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { walk: [0, 2.3, 'linear'], turn: [2.2, 0.55], fall: [2.85, 0.5, 'linear'], cover: [3.95, 1.05], off: [5.1, 0.12], back: [9.05, 0.75], on: [9.4, 0.5] });
    const fall = T.fall * T.fall;
    const see = v < 5 ? between(v, 0, 0.45) : 1 - between(v, 8.95, 9.55);
    const dip = v < 3.33 ? 0 : -0.055 * wobble(v, 3.33, 1.15, 1.35);
    const br = Math.sin((v - 5) * Math.PI * 2 / 1.9) * inOut(v, 4.6, 0.6, 8.6, 0.6);

    woman.reset(); woman.idle(t, LOOP);
    const g = woman.group;
    if (v < 2.85) {
      g.position.lerpVectors(from, stand, T.walk);
      g.quaternion.copy(qWalk).slerp(qStand, T.turn);
      const k = inOut(v, 0, 0.3, 1.95, 0.35);
      woman.legs(v * 0.9, Math.max(k * 0.75, 0.3 * bump(v, 2.25, 0.5)));
    } else {
      g.position.lerpVectors(stand, lie, T.fall); g.position.y = lerp(0, lie.y, T.fall) + 0.035 * u * Math.sin(Math.PI * T.fall) + dip * u;
      g.quaternion.copy(qStand).slerp(qLie, fall * 0.4 + T.fall * 0.6);
    }
    const tired = 1 - between(v, 2.55, 3.2), sway = 1 - between(v, 2.4, 2.85);
    woman.lean(0.2 * tired, 0.05 * Math.sin(v * 4) * sway);
    woman.look(0.75 * between(v, 3.4, 4.4), (-0.28 + 0.05 * Math.sin(v * 3) * sway) * (1 - between(v, 2.85, 3.35)) + 0.04 * br - 0.55 * between(v, 3.4, 4.2));
    const tuck = between(v, 2.9, 3.4);
    woman.arm('L', [0.075 * u, 0.35 * u, 0], tuck); woman.arm('R', [-0.075 * u, 0.35 * u, 0], tuck);
    woman.face(v < 4.4 ? 'sleepy' : 'asleep', 1);
    woman.blink(v < 4.4 ? Math.max(bump(v, 1.0, 0.45), bump(v, 2.45, 0.35), between(v, 3.9, 4.4)) : 1);
    fade(see);

    soft.position.y = 0; pl.forEach((p, i) => { p.position.y = (TOP + 0.04 + dip * 0.7 + 0.07 * bump(v, 3.33 + i * 0.05, 0.4)) * u; p.rotation.z = 0.18 * wobble(v, 3.35, 0.8, 2) * (i ? -1 : 1); });
    mt.position.y = dip * u; qt.position.y = dip * u;
    const cover = T.cover - T.back;
    qt.shape(cover, T.fall * (1 - between(v, 8.95, 9.55)), br, BX);

    const lit = 1 - T.off + T.on;
    table.shade.emissiveIntensity = 0.06 + 0.9 * lit; lampGlow.set(0.55 * lit);
    moonGlow.set(0.32 + 0.16 * (1 - lit)); patch.set(0.28 + 0.3 * (1 - lit));
  } };
}
export const SCENES = { 'q-into-bed': make };
