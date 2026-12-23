// じゃ: the blue-hour crossroads: paving, the two streets with their lit houses, the street lamp.
import * as THREE from 'three';
import { still, lathe } from './toy-people-kit.js';
import { floorY, box, stick, orb, prop, floor, jitter } from './q-come-on-parts.js';

export const LAMP = { x: 0.8, z: -0.14 };

export function crossroads(u, L) {
  const g = new THREE.Group(); g.name = 'crossroads';
  const list = [...floor(0.2, 1.44, -0.4, 0x414a68, 0x414a68)];
  const strip = (x, z, w, d, ry, c, lift) => {
    const geo = new THREE.BoxGeometry(w, 0.004, d).rotateY(ry).rotateX(Math.atan(0.16)).translate(x, floorY(z) + lift, z);
    list.push([geo, c]);
  };
  // the way they came (straight back) and the two ways on
  strip(0.8, -0.25, 0.2, 0.3, 0, 0x67728f, 0.001); strip(0.52, -0.02, 0.62, 0.22, 0, 0x67728f, 0.002); strip(1.1, -0.02, 0.66, 0.22, 0, 0x67728f, 0.0025);
  for (let i = 0; i < 9; i++) if (i !== 4) strip(0.3 + i * 0.128, -0.02, 0.055, 0.012, 0, 0xc8c8b8, 0.006);
  g.add(prop(u, L, list, 'paving', { roughness: 0.55 }));
  return g;
}

// a house at the end of a street; windows are their own self-lit mesh
export function house(u, L, x, w, h, seed) {
  const z = -0.4, b = floorY(z) - 0.02, g = new THREE.Group(); g.name = 'house';
  const roof = new THREE.Shape(); roof.moveTo(-w / 2 - 0.025, 0); roof.lineTo(w / 2 + 0.025, 0); roof.lineTo(0, 0.13); roof.closePath();
  g.add(prop(u, L, [box(w, h, 0.05, x, b + h / 2, z, 0x1d2440), [new THREE.ExtrudeGeometry(roof, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }).translate(x, b + h - 0.005, z - 0.035), 0x131830],
    box(0.04, 0.09, 0.04, x + w * 0.25, b + h + 0.09, z, 0x131830)], 'walls'));
  const win = [];
  for (let i = 0; i < 4; i++) {
    const wx = x + (i % 2 ? 1 : -1) * w * 0.23, wy = b + h * (i < 2 ? 0.74 : 0.42);
    if ((i + seed) % 4 === 3) continue;
    win.push(box(w * 0.24, 0.09, 0.008, wx, wy, z + 0.028, 0xffc766), box(0.008, 0.09, 0.01, wx, wy, z + 0.033, 0x5a3b28), box(w * 0.24, 0.008, 0.01, wx, wy, z + 0.033, 0x5a3b28));
  }
  g.add(prop(u, L, win, 'windows', { glow: 0.95 }));
  return g;
}

export function lamp(u, L) {
  const { x, z } = LAMP, b = floorY(z), iron = 0x252c3c;
  const g = new THREE.Group(); g.name = 'street-lamp';
  g.add(prop(u, L, [[lathe([[0.001, 0], [0.05, 0], [0.045, 0.025], [0.022, 0.05], [0.016, 0.12], [0.012, 1.02], [0.02, 1.03], [0.001, 1.04]]).translate(x, b, z), iron],
    [lathe([[0.001, 0.1], [0.012, 0.098], [0.085, 0.055], [0.088, 0.045], [0.001, 0.045]]).translate(x, b + 1.06, z), iron], orb(0.014, x, b + 1.17, z, iron),
    ...[-1, 1].map((s) => stick([[x, b + 1.02, z], [x + s * 0.045, b + 1.04, z], [x + s * 0.062, b + 1.11, z]], 0.006, iron))], 'post', { roughness: 0.5 }));
  g.add(prop(u, L, [[lathe([[0.001, 0], [0.03, 0.003], [0.055, 0.065], [0.001, 0.068]]).translate(x, b + 1.04, z), 0xfff0bc]], 'lantern', { glow: 1 }));
  return g;
}
