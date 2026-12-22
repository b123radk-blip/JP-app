// soap-bar: a pink rectangular bar, three broad low ridges across the top, a plain slab front, and a little
// cluster of white lather bubbles on top (task 195b-soap-build-obj-soap-bar.md)
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  // Body: top-view rounded rectangle (x = length, shape-y -> z), extruded as the bar's height. Modest bevel so
  // the front face reads as a flat pink slab, not a pillowy loaf.
  const body = G.slab(S.roundRect(0.058 * u, 0.037 * u, 0.008 * u), 0.0174 * u, 0.15).rotateX(-Math.PI / 2).translate(0, 0.0087 * u, 0);
  // Three raised bars running along z, sunk into the body's top so only a low band of each pokes up: from above
  // they read as uniform bands across the bar, from the front as three gentle bumps, never as teeth.
  const ridges = [-0.0185, 0, 0.0185].map((x) => [G.capsule(0.005 * u, 0.026 * u, 0, 0, 0).rotateX(Math.PI / 2).translate(x * u, 0.0158 * u, 0), 0xf8c3d6]);
  // Lather: flattened white bubbles clustered on the top (an eraser has none). Sunk half into the top.
  const bubbles = [
    [-0.024, 0.007, 0.0036], [-0.010, -0.010, 0.0042], [-0.003, 0.011, 0.0032],
    [0.008, -0.0115, 0.0040], [0.017, 0.009, 0.0034], [0.0245, -0.007, 0.0030],
  ].map(([x, z, r]) => [G.sphere(r * u, x * u, 0.0178 * u, z * u, 1, 0.55, 1), 0xffffff]);
  return solidProp([[body, 0xe88fb0], ...ridges, ...bubbles], 0.35, { roughness: 0.45 });
}
