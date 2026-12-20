// step-ladder-gl: open folding step ladder (task 176). Grey rails in an upside-down V, orange steps facing +z.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const GREY = 0xb8bcc2, ORANGE = 0xe08a2a;
const rail = (x, zBot, rx, len, t, H) => { const g = new THREE.BoxGeometry(t, len, t); g.rotateX(rx); g.translate(x, H / 2, zBot / 2); return g; };

export default function build(u, opts = {}) {
  const W = 0.265 * u, H = 0.636 * u, D = 0.371 * u;
  const t = 0.04 * H, lean = 15 * Math.PI / 180, dz = H * Math.tan(lean), len = Math.hypot(H, dz);
  const parts = [];
  for (const sx of [-1, 1]) { // front rails: bottom +z, top toward -z; back rails: opposite
    parts.push([rail(sx * 0.5 * W, dz, -lean, len, t, H), GREY]);
    parts.push([rail(sx * 0.5 * W, -dz, lean, len, t, H), GREY]);
  }
  const depth = 0.18 * D, th = 0.014 * u;
  for (const f of [0.2, 0.4, 0.6, 0.8]) {
    const y = f * H, zf = dz * (1 - f); // front rail centreline z at this height
    parts.push([G.box(0.5 * W, th, depth, 0, y, zf - depth / 2 + t / 2), ORANGE]);
  }
  parts.push([G.box(0.6 * W, 0.03 * u, 0.06 * u, 0, H - 0.015 * u, 0), ORANGE]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([G.box(0.05 * u, 0.012 * u, 0.05 * u, sx * 0.5 * W, 0.006 * u, sz * dz), 0x3a3d42]);
  return solidProp(parts);
}
