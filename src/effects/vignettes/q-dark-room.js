// 暗い dark (w1154330): two identical rooms side by side, open like two boxes. Both lamps burn (0 to 2 s). The right lamp
// flickers twice (2.0, 2.4), then its light falls away in three steps (2.9 to 4.1) until only cold blue edges of chair and
// lamp are left. A cat's eyes open in the armchair (4.6), look left and right, close (7.4). The longest beat is the pair,
// lit and dark (4.1 to 8). The lamp returns with one flicker (8.0 to 8.3); loop. The left room never changes.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { roomGeometry, room, rim, shade, halo, coldEdges, catEyes, LAMP, FRONT, CHAIR_X, rise } from './q-dark-room-parts.js';

const LOOP = 9.5;
// the right lamp: [second, how strong]
const LAMP_K = [[0, 1], [2, 1], [2.07, 0.3], [2.18, 1], [2.4, 1], [2.47, 0.2], [2.6, 0.92], [2.9, 0.92], [3.02, 0.62], [3.3, 0.62],
  [3.42, 0.34], [3.7, 0.34], [3.82, 0.13], [3.98, 0.13], [4.12, 0], [8, 0], [8.07, 0.8], [8.18, 0.08], [8.34, 1], [LOOP, 1]];
function lampAt(v) {
  let i = 1; while (i < LAMP_K.length - 1 && v > LAMP_K[i][0]) i++;
  const [a, ka] = LAMP_K[i - 1], [b, kb] = LAMP_K[i];
  return lerp(ka, kb, EASE.smooth(between(v, a, b)));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), geo = roomGeometry(u);
  const rooms = [0.47, 1.09].map((x, i) => {
    const g = new THREE.Group(); g.name = i ? 'dark-room' : 'lit-room'; g.position.copy(L(x, 0, 0)); group.add(g);
    const body = room(u, geo, 'room'), lamp = shade(u), glow = halo(u, 0.15, 0.55, 'lamp-glow');
    glow.position.set(LAMP[0] * u, LAMP[1] * u, -0.015 * u);
    g.add(body, rim(u), lamp, glow);
    return { g, body, lamp, glow };
  });
  const right = rooms[1], edges = coldEdges(u), eyes = catEyes(u);
  right.g.add(edges, eyes.group);
  const off = new THREE.Color(0x070a18), on = new THREE.Color(0xffe2a0);
  const set = (r, k) => {
    r.body.material.uniforms.uK.value = k; r.glow.material.uniforms.uK.value = k; r.glow.visible = k > 0.01;
    r.lamp.material.color.copy(off).lerp(on, Math.pow(k, 0.8));
  };
  set(rooms[0], 1);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = lampAt(v); set(right, k);
    const cold = 1 - between(k, 0.02, 0.4);
    edges.material.opacity = 0.8 * cold; edges.visible = cold > 0.01;
    const open = inOut(v, 4.6, 0.35, 7.3, 0.3) * (1 - bump(v, 4.98, 0.45)) * (1 - bump(v, 6.8, 0.4) * 0.9);
    const gaze = inOut(v, 5.35, 0.3, 6.0, 0.3) * -1 + inOut(v, 6.1, 0.3, 6.65, 0.3);
    eyes.group.visible = open > 0.02;
    eyes.group.position.set((CHAIR_X + 0.012 * gaze) * u, (0.232 + rise(FRONT - 0.15)) * u, (FRONT - 0.15) * u);
    eyes.lids.forEach((e) => e.scale.set(1.12, 1.12 * open, 1));
    eyes.pupils.forEach((p) => { p.position.x = 0.01 * gaze * u; });
  } };
}
export const SCENES = { 'q-dark-room': make };
