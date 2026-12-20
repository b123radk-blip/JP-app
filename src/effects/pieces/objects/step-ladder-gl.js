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
    // Rails at +-0.5 of the length: the full 0.265u width is rail to rail.
    parts.push([rail(sx * 0.5 * W, dz, -lean, len, t, H), GREY]);
    parts.push([rail(sx * 0.5 * W, -dz, lean, len, t, H), GREY]);
  }
  const depth = 0.18 * D, th = 0.016 * u;
  for (const f of [0.2, 0.4, 0.6, 0.8]) {
    const y = f * H, zf = dz * (1 - f); // front rail centreline z at this height
    // Steps span the whole gap between the front rails (1.02 * W, ends embedded).
    parts.push([G.box(1.02 * W, th, depth, 0, y, zf - depth / 2 + t / 2), ORANGE]);
  }
  // Braces link the front and back frames: a grey bar on each side joining the
  // front rail to the back rail, and a grey cross-bar between the two back rails.
  // From straight front/back the back rails line up exactly behind the front
  // ones, so without these a viewer counts only two rails; the cross-bar shows
  // between the front rails (behind a step gap) and the side braces show the
  // second frame splaying away in the three-quarter and side views.
  const bt = t * 0.7, bf = 0.45;
  for (const sx of [-1, 1]) parts.push([G.box(bt, bt, 2 * dz * (1 - bf) + t, sx * 0.5 * W, bf * H, 0), GREY]);
  parts.push([G.box(W + t, bt, bt, 0, 0.5 * H, -0.5 * dz), GREY]);
  // Top cap: a chunky block across the top where front and back rails meet,
  // not a thin board like the steps -- 0.6 of the length wide, deep in z, tall.
  parts.push([G.box(0.6 * W, 0.055 * u, 0.11 * u, 0, H - 0.0275 * u, 0), ORANGE]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([G.box(0.04 * u, 0.012 * u, 0.04 * u, sx * 0.5 * W, 0.006 * u, sz * dz), 0x3a3d42]);
  return solidProp(parts);
}
