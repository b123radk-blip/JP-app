// 門 (w1584800) "gate": お寺の大きな門が開きました. Morning mist among cedars; a temple gate shut in its white wall, a monk
// before it. 0.9-3.6 the two heavy doors swing inward and golden light falls over the steps: a stone path, maples and a
// far pagoda. 2.6-7.0 the monk walks up and through toward the light. HOLD 3.6-7.9 open. 7.9-9.4 the doors close; the
// monk steps out of the mist again (9.3-10). Loop 10 s.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, mist, fader } from './scene-kit.js';
import { gate, walls, door, monk, cedars, garden, spill, ground, C, FLOOR, DOOR_W } from './q-temple-gate-parts.js';

const LOOP = 10, OPEN = 1.42;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  // the forest behind, hazier the farther, with mist between
  const dawn = at(glow(u, { color: 0x9fc4b4, w: 1.6, h: 1.3, power: 1.5 }), 0.95, 0.7, -0.62);
  at(cedars(u, [[0.4, 0.98, 0.085], [0.53, 1.16, 0.095], [0.72, 0.9, 0.085], [0.95, 1.0, 0.09], [1.14, 1.2, 0.1], [1.28, 0.94, 0.085], [1.39, 1.12, 0.085]], 0x2f5550, 'cedars-far'), 0, 0, -0.55);
  const m1 = at(mist(u, { color: 0xbcd6cc, w: 1.45, h: 0.75, seed: 1 }), 0.98, 0.56, -0.47);
  at(cedars(u, [[0.34, 0.84, 0.09], [0.46, 0.64, 0.08], [1.26, 0.74, 0.085], [1.36, 1.02, 0.095]], 0x13302b, 'cedars-near'), 0, 0, -0.42);
  const m2 = at(mist(u, { color: 0xb8cfc6, w: 1.3, h: 0.22, seed: 4 }), 0.9, 0.08, -0.32);

  const G0 = at(garden(u), C, FLOOR + 0.25, -0.225);
  at(gate(u), 0, 0, 0); at(ground(u), 0, 0, 0); at(walls(u), 0, 0, 0);
  const doors = [1, -1].map((s) => ({ s, g: at(door(u, s), C - s * DOOR_W, FLOOR + 0.004, -0.004) }));
  const M = monk(u); group.add(M.group); const fade = fader(M.group);
  const light = at(spill(u), C, 0.31, 0.345);
  const lamps = [-0.47, 0.47].map((x) => at(glow(u, { color: 0xff9c3c, w: 0.22 }), C + x, 0.215, 0.29));
  const m3 = at(mist(u, { color: 0xc4d6cf, w: 1.24, h: 0.13, seed: 7 }), 0.86, 0.035, 0.37);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const k = (s, d, e = EASE.smooth) => e(between(v, s, s + d));
    dawn.set(0.4, ph); m1.set(1.05, ph); m2.set(0.85, ph); m3.set(0.6, ph);
    lamps.forEach((l, i) => l.set(0.5 + 0.06 * Math.sin(Math.PI * 2 * (ph * 3 + i * 0.4)), ph));
    G0.userData.U.ph.value = ph;

    // the doors: heavy, slow to start, a small thud at the end of the way
    const open = k(0.9, 2.7) - k(7.9, 1.45);
    const th = OPEN * open + 0.025 * bump(v, 3.6, 0.35);
    doors.forEach(({ s, g }) => { g.rotation.y = s * th; });
    const gap = 2 * DOOR_W * (1 - Math.cos(th));
    const U = light.material.uniforms; U.gap.value = gap; U.k.value = Math.min(1, gap * 4); U.ph.value = ph;

    // the monk: up the three steps, through, and away along the path
    const near = v < 8.5, w = near ? between(v, 2.7, 7.2) : 0, far = EASE.smooth(Math.max(0, w - 0.45) / 0.55);
    const z = lerp(0.37, -0.17, w);
    const stair = [0.325, 0.255, 0.195].reduce((h, edge) => h + 0.045 * EASE.smooth(between(edge + 0.03 - z, 0, 0.06)), 0);
    M.group.position.copy(L(C - 0.012, stair + 0.08 * far, z));
    M.group.scale.setScalar(1 - 0.55 * far);
    const walking = EASE.smooth(between(v, 2.7, 3.1)) * (near ? 1 : 0), step = (v - 2.7) * Math.PI * 2 * 1.5;
    M.body.position.y = 0.006 * u * Math.abs(Math.sin(step)) * walking; M.body.rotation.z = 0.035 * Math.sin(step) * walking;
    M.feet.forEach((f, i) => { const p = step + i * Math.PI; f.position.set(0, 0.022 * u * Math.max(0, Math.sin(p)) * walking, -0.018 * u * Math.cos(p) * walking); });
    fade(near ? 1 - k(6.6, 0.7) : k(9.15, 0.8));
  } };
}
export const SCENES = { 'q-temple-gate': make };
