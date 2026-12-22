// iron-weight: black iron kettlebell — flat round base disc, bell body, round-bar handle up. Origin at bottom centre.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u0, opts = {}) {
  const u = u0;
  return solidProp([
    [G.cyl(0.072 * u, 0.072 * u, 0.03 * u, 0, 0.015 * u, 0, 0, 0, 0, 28), 0x1a1a1a],
    [G.lathe([[0.001, 0.028], [0.05, 0.03], [0.056, 0.05], [0.056, 0.075], [0.048, 0.105], [0.036, 0.128], [0.001, 0.14]].map(([r, y]) => [r * u, y * u]), 0, 0, 0, 0, 0, 0, 28), 0x202020],
    // thin dark-charcoal reinforcing band at the bell's widest point (keeps the iron black, not grey)
    [G.torus(0.0565 * u, 0.0035 * u, Math.PI * 2).rotateX(Math.PI / 2).translate(0, 0.062 * u, 0), 0x4d4d4d],
    [G.tube([[-0.04 * u, 0.11 * u, 0], [-0.04 * u, 0.185 * u, 0], [0, 0.197 * u, 0], [0.04 * u, 0.185 * u, 0], [0.04 * u, 0.11 * u, 0]], 0.013 * u, false, 40), 0x0d0d0d],
  ], 0.25, { roughness: 0.35, metalness: 0.6 });
}
