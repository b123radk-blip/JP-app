// light-parcel: tan cardboard box (0.191 x 0.159 x 0.148 u, front +z) wrapped in a red ribbon cross
// (vertical band over the top, horizontal band around the sides, crossing on the front) with a pale
// shipping label low on the front, clear of both bands. 3 draw calls.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { decal } from '../object-parts.js';

const TAN = 0xc99a5e, TAN_D = 0xb8894e, RED = 0xd92626;

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const W = 0.191, H = 0.159, D = 0.148, RW = 0.0186, T = 0.004; // ribbon width 0.035 m, proud by T
  const vx = 0.042, hy = 0.105; // vertical band x, horizontal band y (front cross)
  const box = solidProp([
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), TAN],
    // top flap seam: a thin darker strip across the top, front half only so the ribbon stays the top tell
    [G.box(L(W), L(0.002), L(D / 2 - 0.01), 0, L(H + 0.001), L(D / 4), ), TAN_D],
  ], 0.12, { roughness: 0.85 });
  const rib = solidProp([
    // vertical band: front, top, back (wraps over the top)
    [G.box(L(RW), L(H), L(T), L(vx), L(H / 2), L(D / 2 + T / 2)), RED],
    [G.box(L(RW), L(T), L(D), L(vx), L(H + T / 2), 0), RED],
    [G.box(L(RW), L(H), L(T), L(vx), L(H / 2), L(-D / 2 - T / 2)), RED],
    // horizontal band: front, left, right (wraps around the sides)
    [G.box(L(W), L(RW), L(T), 0, L(hy), L(D / 2 + T / 2)), RED],
    [G.box(L(T), L(RW), L(D), L(-W / 2 - T / 2), L(hy), 0), RED],
    [G.box(L(T), L(RW), L(D), L(W / 2 + T / 2), L(hy), 0), RED],
  ], 0.25, { roughness: 0.5 });
  const label = decal(L(0.053), L(0.0371), (ctx, w, h) => {
    ctx.fillStyle = '#f4efe2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#555'; ctx.fillRect(w * 0.08, h * 0.14, w * 0.55, h * 0.13);
    ctx.fillRect(w * 0.08, h * 0.36, w * 0.8, h * 0.1); ctx.fillRect(w * 0.08, h * 0.52, w * 0.68, h * 0.1);
    ctx.fillStyle = '#222'; for (let x = w * 0.08; x < w * 0.92; x += w * 0.035) ctx.fillRect(x, h * 0.72, w * 0.018, h * 0.22);
  });
  label.position.set(L(-0.052), L(0.026), L(D / 2 + T + 0.0015));
  const g = new THREE.Group(); g.add(box, rib, label); return g;
}
