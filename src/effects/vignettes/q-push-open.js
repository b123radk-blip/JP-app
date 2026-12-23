// 開 to open (958b): a dim stone hall and a shut two-winged metal door twice a man's height. Loop 10 s: the man lays one
// hand on it (0.2), both (0.8), puts his shoulder to it and his feet slip (1.3..2.3), spits in his hands (2.3), steps back
// (2.9), runs (3.4) and pushes, legs straight; a hair of gold light splits the door (4.2); both wings swing apart onto a
// bright morning valley (4.7..6.2); he stands in the light, arms still out, while it stays wide open (6.2..9.0); it shuts.
import * as THREE from 'three';
import { acts, lerp, bump, wobble, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, shadow } from './scene-kit.js';
import { hall, wing, valley, spill, grit, floorY, X, WW, HH } from './q-push-open-parts.js';

const LOOP = 10, PI = Math.PI, OPEN = 1.36, S = 0.6;
const io = (v, a, b) => EASE.smooth(between(v, a, b));
// keys [time, value, value ...]: eased from each to the next
const track = (v, K) => {
  let i = 0; while (i < K.length - 2 && v >= K[i + 1][0]) i++;
  const f = io(v, K[i][0], K[i + 1][0]); return K[i].slice(1).map((a, j) => lerp(a, K[i + 1][j + 1], f));
};
// where he stands and how: time, x, z, yaw from facing the door (PI = facing us), lean forward, lean onto his right shoulder
const BODY = [[0, 0.91, 0.205, 0.55, 0.06, 0], [0.8, 0.91, 0.195, 0.55, 0.12, 0], [1.3, 0.92, 0.18, 1.55, 0.05, 0.44], [1.7, 0.92, 0.18, 1.55, 0.05, 0.48], [2.2, 0.98, 0.29, 1.55, 0.05, 0.64], [2.55, 0.98, 0.29, 2.75, 0.02, 0], [2.9, 0.98, 0.29, 2.75, 0.02, 0],
  [3.4, 1.11, 0.36, 0.75, -0.06, 0], [3.55, 1.11, 0.36, 0.75, 0.15, 0], [4.05, 0.915, 0.232, 0.72, 0.54, 0], [4.8, 0.91, 0.228, 0.72, 0.56, 0], [6.3, 0.81, 0.15, 0.12, 0.08, 0], [9.1, 0.81, 0.15, 0.12, 0.05, 0], [10, 0.91, 0.205, 0.55, 0.06, 0]];
// his palms: time, then left and right as [across, height, forward] from his feet in his own frame (x his u); 9 = on the door
const REST = [0.13, 0.34, 0.02];
const HANDS = [[0, 0.13, 0.34, 0.02, -0.13, 0.34, 0.02], [0.45, 0.13, 0.34, 0.02, -0.07, 0.6, 0.27], [0.8, 0.13, 0.34, 0.02, -0.07, 0.6, 0.27], [1.1, 0.09, 0.57, 0.27, -0.09, 0.57, 0.27], [1.3, 0.17, 0.42, 0.14, -0.13, 0.36, 0.06], [2.2, 0.19, 0.46, 0.14, -0.13, 0.36, 0.06],
  [2.55, 0.035, 0.6, 0.2, -0.035, 0.6, 0.2], [2.9, 0.035, 0.57, 0.2, -0.035, 0.57, 0.2], [3.4, 0.15, 0.45, -0.1, -0.15, 0.45, 0.12], [3.7, 0.15, 0.45, 0.12, -0.15, 0.45, -0.1], [4.05, 0.09, 0.57, 0.3, -0.09, 0.57, 0.3], [4.9, 0.09, 0.57, 0.3, -0.09, 0.57, 0.3],
  [6.2, 0.29, 0.66, 0.17, -0.29, 0.66, 0.17], [9.0, 0.29, 0.67, 0.17, -0.29, 0.67, 0.17], [10, 0.13, 0.34, 0.02, -0.13, 0.34, 0.02]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), y0 = floorY(0);
  const H = hall(u); H.position.copy(L(0, 0, 0)); group.add(H);
  const V = valley(u); V.mesh.position.copy(L(X + 0.04, y0 - 0.02, -0.455)); group.add(V.mesh);
  const wings = [-1, 1].map((s) => { const w = wing(u, s); w.position.copy(L(X + s * WW, y0, -0.01)); group.add(w); return [w, s]; });
  const F = spill(u); F.mesh.position.copy(L(X, y0 + 0.006, 0.0)); F.mesh.rotation.x = 0.197; group.add(F.mesh);
  const man = toy(u * S, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'tee', top: 0xd9c9a4, bottom: 0x3f5270, shoes: 0x4a3020, mustache: true }); group.add(man.group);
  man.group.rotation.order = 'YXZ';
  const ms = shadow(u, { w: 0.22, d: 0.14 }); group.add(ms);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.006 * u, HH * u).translate(0, -HH / 2 * u, 0), new THREE.MeshBasicMaterial({ color: 0xffd66a })); line.name = 'crack'; line.position.copy(L(X, y0 + HH, 0.052)); line.userData.flies = true; group.add(line);
  const halo = glow(u, { color: 0xffb648, w: 0.14, h: 1.25 }); halo.position.copy(L(X, y0 + HH / 2, 0.065)); group.add(halo);
  const bloom = glow(u, { color: 0xffc878, w: 1.25, h: 1.35 }); bloom.position.copy(L(X, 0.55, 0.07)); group.add(bloom);
  const torch = glow(u, { color: 0x6c86c8, w: 0.9, h: 0.9 }); torch.position.copy(L(X - 0.1, 0.95, 0.12)); group.add(torch);
  const motes = many([[G.sphere(0.0045 * u), 0xffe2a0]], 60, 0.9); motes.userData.flies = true; group.add(motes);
  const dust = many(grit().map(([g, c]) => [g.scale(u, u, u), c]), 40, 0.3); dust.userData.flies = true; group.add(dust);
  const P = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const gap = io(v, 4.75, 6.3) - io(v, 9.05, 9.95), crack = io(v, 4.15, 4.5) * (1 - between(v, 9.7, 10));
    for (const [w, s] of wings) w.rotation.y = -s * (OPEN * gap + 0.008 * crack * (1 - io(v, 9.6, 10)));
    const shake = wobble(v, 4.05, 0.35, 9) * 0.006 + wobble(v, 1.3, 0.3, 9) * 0.003 + wobble(v, 9.9, 0.1, 10) * 0.002;
    for (const [w] of wings) w.position.z = (-0.01 - Math.abs(shake)) * u;
    V.set(ph); V.mesh.visible = gap > 0.001;
    line.scale.set(1 + 1.4 * bump(v, 4.5, 0.5), Math.max(0.001, crack), 1); line.visible = crack > 0.002 && gap < 0.02;
    halo.set(0.55 * crack * (1 - between(gap, 0, 0.25)), ph); bloom.set(0.1 * gap, ph); torch.set(0.16 * (1 - gap), ph); F.set(gap, Math.min(1, crack * 0.6 + gap));

    man.reset(); man.idle(t, LOOP);
    const [x, z, yaw, lean, roll] = track(v, BODY), K = track(v, HANDS);
    man.group.position.copy(L(x, floorY(z), z)); man.group.rotation.set(lean, PI + yaw, roll);
    // legs: the slip (scrabbling), the steps back, the run, the walk into the light, the steps home
    const step = (a, b) => io(v, a, a + 0.12) * (1 - io(v, b - 0.12, b));
    const slip = step(1.65, 2.3), back = step(2.9, 3.4), run = step(3.45, 4.05), into = step(4.9, 6.2), home = step(9.1, 9.95);
    man.legs(v * (slip > 0 ? 3.2 : run > 0 ? 3 : 1.8), Math.max(slip * 0.75, back, run, into * 0.6, home * 0.7));
    man.face(v > 3.4 && v < 5 ? 'angry-effort' : v > 6 && v < 9.2 ? 'smile' : 'neutral', 1);
    man.blink(bump(v, 0.6, 0.2) + bump(v, 7.6, 0.2));
    const spit = io(v, 2.4, 2.6) - io(v, 2.9, 3.1), rub = spit * Math.sin(v * 38) * 0.018;
    man.look(0, spit * -0.35 + 0.3 * (io(v, 6, 6.8) - io(v, 9, 9.5)) - 0.12 * (io(v, 0.2, 0.6) - io(v, 2, 2.4)), 0);
    man.lean(0.12 * (io(v, 3.9, 4.1) - io(v, 5, 6)), 0);
    man.arm('L', [K[0] * u * S, (K[1] + rub) * u * S, K[2] * u * S], 1);
    man.arm('R', [K[3] * u * S, (K[4] - rub) * u * S, K[5] * u * S], 1);
    ms.position.copy(L(x, floorY(z) + 0.005, z)); ms.rotation.x = 0.197; ms.set(1, 0);

    for (let i = 0; i < 60; i++) {      // dust dancing in the light
      const f = (ph * 2 + rand(i, 1)) % 1, px = X + (rand(i, 2) - 0.5) * 0.75 * (0.15 + gap), py = 0.12 + 0.85 * rand(i, 3) + 0.08 * Math.sin(2 * PI * f);
      motes.set(i, ...L(px + 0.03 * Math.sin(2 * PI * f + i), py, -0.05 + 0.33 * rand(i, 4)).toArray(), gap * Math.sin(PI * f) * (0.4 + rand(i, 5)), 0);
    }
    motes.commit();
    for (let i = 0; i < 40; i++) {      // grit shaken off the lintel at the blow and as the wings part
      const at = i < 20 ? 4.08 : 4.75, f = between(v, at + rand(i, 6) * 0.4, at + 0.9 + rand(i, 6) * 0.6);
      P.copy(L(X + (rand(i, 7) - 0.5) * 0.7, y0 + HH - (HH - 0.02) * f * f, 0.06 + 0.05 * rand(i, 8)));
      dust.set(i, P.x, P.y, P.z, f > 0 && f < 1 ? (0.5 + rand(i, 9)) * (1 - f * 0.6) : 0, 0);
    }
    dust.commit();
  } };
}
export const SCENES = { 'q-push-open': make };
