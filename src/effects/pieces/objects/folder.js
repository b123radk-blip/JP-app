// folder: a closed file of papers lying flat: a coloured cover folded round a fat white wad of sheets, the fold at the back
// (-z), the open edge with its sheets toward +z, a tab sticking out and a white label on top. opts.colour: 0 red, 1 yellow,
// 2 blue, 3 green, 4 orange. Several stacked say "work". 1 draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const COLOURS = [0xe04a3f, 0xf2b632, 0x3f8fe0, 0x49b265, 0xf07f2e];
export default function build(u, opts = {}) {
  const L = (x) => x * u, c = COLOURS[Math.abs(Math.round(opts.colour ?? 0)) % COLOURS.length], W = 0.17, H = 0.034, D = 0.12, t = 0.005;
  const b = (w, h, d, x, y, z, col) => [G.box(L(w), L(h), L(d), L(x), L(y), L(z)), col];
  return new THREE.Group().add(solidProp([
    b(W, t, D, 0, t / 2, 0, c), b(W, t, D, 0, H - t / 2, 0, c), b(W, H, t, 0, H / 2, -D / 2 + t / 2, c),
    b(W - 0.012, H - 2 * t, D - 0.012, 0, H / 2, 0.002, 0xfaf7ec),
    b(W - 0.012, 0.0016, 0.001, 0, H * 0.4, D / 2 - 0.0035, 0xb9b2a0), b(W - 0.012, 0.0016, 0.001, 0, H * 0.62, D / 2 - 0.0035, 0xb9b2a0),
    b(0.045, t, 0.014, W * 0.28, H - t / 2, D / 2 + 0.006, c), b(0.06, 0.001, 0.03, -W * 0.18, H + 0.0002, D * 0.12, 0xffffff),
  ]));
}
