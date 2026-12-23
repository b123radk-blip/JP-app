// Props of もしもし: the two old rooms, the black dial telephones and their receivers, poles, sleeping birds, curlers.
import * as THREE from 'three';
import { still, pillow, ball, lathe, tube, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

const BLACK = 0x17161b, EDGE = 0x3a3942, BRASS = 0xc9a86a;
export const RW = 0.47;                                     // width of a room
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);      // flat things against the wall

// one room, origin on the floor at its middle: papered wall, wainscot, mouldings, floor, a hanging lamp at side s
export function room(u, { paper, stripe, wood, s }) {
  const l = [[pillow(RW, 1.02, 0.04, 0.12).translate(0, 0.51, -0.3), paper]];
  for (let i = 0; i < 7; i++) l.push([box(0.016, 0.72, 0.008).translate(-0.19 + i * 0.063, 0.63, -0.279), stripe]);
  l.push([box(RW, 0.27, 0.02).translate(0, 0.135, -0.27), wood], [pillow(RW + 0.012, 0.025, 0.035, 0.4).translate(0, 0.28, -0.265), wood],
    [pillow(RW + 0.02, 0.035, 0.06, 0.4).translate(0, 1.02, -0.29), wood], [pillow(RW, 0.035, 0.52, 0.12).translate(0, -0.012, -0.04), 0x6b4a34]);
  for (let i = -1; i <= 1; i++) l.push([box(0.1, 0.16, 0.008).translate(i * 0.145, 0.13, -0.257), stripe === wood ? paper : 0x7a5238]);
  const x = s * 0.13;
  l.push([G.cyl(0.003, 0.003, 0.09, x, 0.96, -0.2), BLACK], [lathe([[0.012, 0.06], [0.03, 0.052], [0.065, 0.01], [0.07, 0], [0.062, 0.002]]).translate(x, 0.86, -0.2), 0xe9c878],
    [ball(0.022, x, 0.865, -0.2), 0xfff3c8]);
  return still(u, l, 'room', { glow: 0.36 });
}
// a small round table, top at y = h, leaning a little toward the viewer
export function table(u, h, color) {
  const l = [[lathe([[0, -0.025], [0.115, -0.022], [0.128, -0.008], [0.12, 0.004], [0, 0.006]]), color],
    [lathe([[0.02, -h + 0.03], [0.016, -h * 0.5], [0.028, -h * 0.35], [0.018, -0.02]]), color]];
  for (const a of [0.5, 2.6, 4.7]) l.push([tube([[0, -h + 0.07, 0], [Math.sin(a) * 0.05, -h + 0.05, Math.cos(a) * 0.05], [Math.sin(a) * 0.085, -h + 0.008, Math.cos(a) * 0.085]], 0.012), color]);
  const g = still(u, l, 'table'); g.position.y = h * u; return g;
}
// the black telephone, origin under its middle, facing +z; .wheel turns about its own axis
export function phone(u) {
  const g = new THREE.Group(); g.name = 'phone';
  const body = [[pillow(0.19, 0.075, 0.13, 0.35).translate(0, 0.042, 0), BLACK], [pillow(0.205, 0.022, 0.14, 0.3).translate(0, 0.012, 0), EDGE],
    [pillow(0.11, 0.06, 0.075, 0.45).translate(0, 0.088, -0.015), BLACK]];
  for (const s of [-1, 1]) body.push([pillow(0.024, 0.055, 0.04, 0.5).translate(s * 0.062, 0.115, -0.02), BLACK], [ball(0.008, s * 0.062, 0.142, -0.02), BRASS]);
  g.add(still(u, body, 'phone-body', { glow: 0.25, roughness: 0.35 }));
  const face = new THREE.Group(); face.position.set(0, 0.062 * u, 0.066 * u); face.rotation.x = -0.38; g.add(face);
  face.add(still(u, [[G.cyl(0.062, 0.064, 0.012, 0, 0, 0, Math.PI / 2, 0, 0, 40), 0xefe8d6], [G.torus(0.064, 0.005, Math.PI * 2, 0, 0, 0.006, 0), BRASS]], 'dial-plate', { glow: 0.4 }));
  const wheel = new THREE.Group(); wheel.position.z = 0.012 * u; face.add(wheel);
  const w = [[new THREE.TorusGeometry(0.043, 0.014, 8, 40).scale(1, 1, 0.35), BLACK], [G.cyl(0.026, 0.026, 0.008, 0, 0, 0.002, Math.PI / 2, 0, 0, 24), BRASS]];
  for (let i = 0; i < 10; i++) { const a = -0.3 + i * 0.52; w.push([ball(0.0092, Math.cos(a) * 0.043, Math.sin(a) * 0.043, 0.004, 1, 1, 0.45), 0xefe8d6]); }
  w.push([pillow(0.008, 0.028, 0.008, 0.4).rotateZ(1.0).translate(0.048, -0.036, 0.006), BRASS]);
  wheel.add(still(u, w, 'dial-wheel', { glow: 0.3 }));
  g.wheel = wheel; return g;
}
// the receiver: handle along y (earpiece at +y), cups facing +z, origin at the middle of the grip
export function receiver(u) {
  const l = [[tube([[0, 0.078, 0.006], [0, 0.05, -0.022], [0, 0, -0.03], [0, -0.05, -0.022], [0, -0.078, 0.006]], 0.016), BLACK]];
  for (const s of [-1, 1]) l.push([G.cyl(0.036, 0.026, 0.038, 0, s * 0.08, 0.012, Math.PI / 2, 0, 0, 28), BLACK],
    [ring(0.033, 0.006).rotateX(Math.PI / 2).translate(0, s * 0.08, 0.03), EDGE], [ball(0.022, 0, s * 0.08, 0.028, 1, 1, 0.3), 0x55545e]);
  l.push([lathe([[0.02, 0], [0.026, 0.012], [0.04, 0.026], [0.033, 0.027], [0.012, 0.012]]).rotateX(Math.PI / 2).translate(0, -0.08, 0.026), BLACK],
    [ring(0.039, 0.004).rotateX(Math.PI / 2).translate(0, -0.08, 0.052), BRASS], [ring(0.022, 0.006).translate(0, -0.108, 0.01), BRASS]);
  return still(u, l, 'receiver', { glow: 0.3, roughness: 0.3 });
}
// a telegraph pole with a crossbar and a bird asleep on it (head sunk into its feathers, eyes shut)
export function pole(u, h, s, color) {
  const l = [[G.cyl(0.013, 0.018, h, 0, h / 2, 0), 0x5b4636], [pillow(0.12, 0.022, 0.025, 0.3).translate(0, h - 0.035, 0.004), 0x5b4636],
    [ball(0.013, 0, h + 0.008, 0), 0xbfd8d0]];
  const x = s * 0.04, y = h + 0.012, n = l.length;
  l.push([ball(0.038, x, y, 0.012, 1.05, 0.92, 0.95), color], [ball(0.026, x - s * 0.008, y + 0.03, 0.022), color], [ball(0.024, x, y - 0.008, 0.036, 1, 0.9, 0.6), 0xe8dcc8],
    [tube([[x + s * 0.025, y - 0.005, 0.01], [x + s * 0.052, y - 0.016, 0.008], [x + s * 0.068, y - 0.028, 0.004]], 0.009), color],
    [lathe([[0.008, 0], [0.0001, 0.016]]).rotateX(Math.PI / 2 + 0.5).translate(x - s * 0.008, y + 0.023, 0.046), 0xe0a040]);
  for (const e of [-1, 1]) l.push([tube([[x - s * 0.008 + e * 0.005, y + 0.036, 0.047], [x - s * 0.008 + e * 0.011, y + 0.032, 0.049], [x - s * 0.008 + e * 0.017, y + 0.036, 0.045]], 0.0022), 0x1a1418]);
  for (let i = n; i < l.length; i++) l[i][0].translate(-x, -h, 0).scale(1.4, 1.4, 1.4).translate(x, h, 0);
  return still(u, l, 'pole', { glow: 0.42 });
}
// pink curlers for the top of a head of radius R whose middle is Y up
export function curlers(u, R, Y) {
  const l = [];
  for (const [a, b] of [[-0.75, 0.25], [0, 0.45], [0.75, 0.25], [-0.45, -0.35], [0.45, -0.35]]) {
    const r = R * 1.04, x = Math.sin(a) * r, y = Y + Math.cos(a) * Math.cos(b) * r, z = Math.sin(b) * r;
    l.push([G.capsule(0.022, 0.05, x, y, z, Math.PI / 2 - a), 0xf28ca8]);
    for (const k of [-1, 1]) l.push([ball(0.012, x + Math.cos(a) * k * 0.045, y - Math.sin(a) * k * 0.045, z), 0xc9e4f0]);
  }
  return still(u, l, 'curlers', { glow: 0.35 });
}
