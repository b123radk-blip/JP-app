// Props of 静か: a pair of golden cymbals, two little stools, a mossy stump and round toy birds.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';

const hinge = (name, ...kids) => { const g = new THREE.Group(); g.name = name; if (kids.length) g.add(...kids); return g; };

// a cymbal: its hollow face looks along +z, the bell and red knob along -z
export function cymbal(u, name) {
  const dish = lathe([[0, -0.036], [0.026, -0.033], [0.042, -0.014], [0.11, -0.002], [0.115, 0.004], [0.108, 0.009], [0.042, -0.002], [0.026, -0.02], [0, -0.022]], 1, 48).rotateX(Math.PI / 2);
  const groove = (R, z) => [new THREE.TorusGeometry(R, 0.0028, 8, 48).translate(0, 0, z), 0xc98a12];
  const rim = [new THREE.TorusGeometry(0.111, 0.006, 8, 48).translate(0, 0, 0.003), 0xffe27a];
  return still(u, [[dish, 0xffc52e], rim, groove(0.062, -0.01), groove(0.086, -0.006), groove(0.07, 0.004), groove(0.092, 0.008),
    [ball(0.019, 0, 0, -0.042, 1, 1, 0.9), 0xe0343c]], name, { glow: 0.35, roughness: 0.4 });
}

// a small round stool; top = height of the seat
export function stool(u, top, name) {
  const wood = 0xc47c46, dark = 0x96562e, list = [[lathe([[0, top - 0.035], [0.07, top - 0.035], [0.084, top - 0.022], [0.082, top - 0.006], [0.07, top], [0, top]]), wood],
    [ring(0.081, 0.006, 0, top - 0.018, 0), dark]];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a), z = Math.sin(a);
    list.push([tube([[x * 0.045, top - 0.03, z * 0.045], [x * 0.062, 0.014, z * 0.062]], 0.014, 8), dark], [ball(0.016, x * 0.062, 0.015, z * 0.062), dark]);
  }
  return still(u, list, name, { glow: 0.25 });
}

export function stump(u, top) {
  const bark = 0x9a6238, list = [[lathe([[0, 0], [0.135, 0], [0.118, 0.02], [0.098, 0.06], [0.094, top - 0.02], [0.086, top], [0, top]]), bark],
    [lathe([[0, top + 0.001], [0.08, top + 0.001], [0, top + 0.004]]), 0xf2cc92], [ring(0.05, 0.004, 0, top + 0.003, 0), 0xc89058], [ring(0.024, 0.004, 0, top + 0.004, 0), 0xc89058]];
  for (const [x, z, r] of [[-0.11, 0.06, 0.04], [-0.07, 0.1, 0.028], [0.11, 0.06, 0.035], [0.085, 0.09, 0.022]]) list.push([ball(r, x, r * 0.55, z, 1.2, 0.8, 1), 0x58b84e]);
  for (const [x, y, z] of [[-0.05, 0.05, 0.11], [0.06, 0.035, 0.12]]) {
    for (let i = 0; i < 5; i++) list.push([ball(0.012, x + 0.013 * Math.cos(i * 1.257), y + 0.013 * Math.sin(i * 1.257), z, 1, 1, 0.6), 0xffffff]);
    list.push([ball(0.008, x, y, z + 0.007), 0xffcb30]);
  }
  return still(u, list, 'stump', { glow: 0.25 });
}

// a round bird, standing on y = 0, facing +z. pose(open, flap, doze): wings out 0..1, beat angle, asleep 0..1
export function bird(u, color, belly, name) {
  const g = hinge(name), dark = new THREE.Color(color).multiplyScalar(0.72).getHex();
  const body = still(u, [[ball(0.082, 0, 0.098, 0, 1, 0.95, 1.05, 32), color], [ball(0.064, 0, 0.082, 0.03, 0.95, 0.95, 0.92, 28), belly],
    [ball(0.035, 0, 0.11, -0.095, 0.75, 0.35, 1.5), dark], [ball(0.028, 0, 0.125, -0.092, 0.55, 0.35, 1.4), color],
    ...[-1, 1].flatMap((s) => [[tube([[s * 0.028, 0.04, 0], [s * 0.03, 0.008, 0.008]], 0.0075, 6), 0xff9a2a],
      ...[-1, 0, 1].map((k) => [tube([[s * 0.03, 0.008, 0.008], [s * 0.03 + k * 0.017, 0.006, 0.036 - Math.abs(k) * 0.006]], 0.0065, 6), 0xff9a2a])])], `${name}-body`, { glow: 0.3 });
  const skull = still(u, [[ball(0.062, 0, 0.035, 0, 1, 0.95, 0.95, 32), color],
    [new THREE.ConeGeometry(0.022, 0.042, 20).rotateX(Math.PI / 2).translate(0, 0.022, 0.074), 0xffa020], [ball(0.0075, 0, 0.022, 0.092), 0xffa020],
    ...[-1, 1].map((s) => [ball(0.014, s * 0.042, 0.018, 0.042, 1, 0.75, 0.5), 0xff8a9a]),
    [ball(0.012, 0, 0.096, 0.004, 0.6, 1.5, 0.7), dark], [ball(0.01, 0.014, 0.092, -0.004, 0.6, 1.3, 0.7), dark]], `${name}-head`, { glow: 0.3 });
  const eyes = hinge(`${name}-eyes`), lids = hinge(`${name}-lids`);
  for (const s of [-1, 1]) {
    const e = still(u, [[ball(0.0135, 0, 0, 0, 1, 1.15, 0.7), 0x1c1420], [ball(0.0045, 0.004, 0.005, 0.009), 0xffffff]], `${name}-eye`, { glow: 0.2 });
    e.position.set(s * 0.027 * u, 0.047 * u, 0.055 * u); e.rotation.y = s * 0.45; eyes.add(e);
    const l = still(u, [[new THREE.TorusGeometry(0.014, 0.0042, 8, 16, Math.PI).rotateZ(Math.PI), 0x1c1420]], `${name}-lid`, { glow: 0.1 });
    l.position.set(s * 0.027 * u, 0.049 * u, 0.0585 * u); l.rotation.y = s * 0.45; lids.add(l);
  }
  const head = hinge(`${name}-neck`, skull, eyes, lids);
  const wings = [-1, 1].map((s) => {
    const w = hinge(`${name}-wing`, still(u, [[ball(0.056, s * 0.012, -0.036, -0.012, 0.3, 0.85, 1.1, 24), dark], [ball(0.032, s * 0.016, -0.07, -0.042, 0.3, 0.7, 1.2), dark]], `${name}-feathers`, { glow: 0.3 }));
    w.position.set(s * 0.07 * u, 0.135 * u, 0); g.add(w); return { s, w };
  });
  g.add(body, head);
  g.userData.pose = (open, flap = 0, doze = 0, nod = 0) => {
    for (const { s, w } of wings) w.rotation.z = s * open * (1.6 + 0.85 * flap);
    head.position.set(0, (0.165 - 0.028 * doze) * u, (0.028 - 0.006 * doze) * u);
    head.rotation.set(0.2 * doze + nod, 0, 0.16 * doze);
    const shut = doze > 0.5;
    eyes.visible = !shut; lids.visible = shut;
    body.scale.set(1 + 0.07 * doze, 1 - 0.06 * doze, 1 + 0.04 * doze);
  };
  g.userData.pose(0);
  return g;
}

export const finger = (u, skin = 0xf6b994) => still(u, [[new THREE.CapsuleGeometry(0.0135, 1, 6, 14).scale(1, 0.048, 1).translate(0, 0.03, 0), skin]], 'finger', { glow: 0.3 });
export const RAY = (u) => [[G.sphere(0.017 * u, 0, 0, 0, 3.2, 0.7, 0.7), 0xfff08a]];
