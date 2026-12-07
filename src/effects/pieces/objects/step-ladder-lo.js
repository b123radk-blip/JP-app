// step-ladder-lo: an open folding step ladder standing on the floor (object task 154-object-step-ladder-lo.md).
// From the side the four grey rails make an upside-down V meeting at the top; the orange steps face +z. One mesh.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u) {
  const W = 0.265 * u, H = 0.636 * u, D = 0.371 * u, GREY = 0xb8bcc2, ORANGE = 0xe08a2a;
  const t = 0.04 * H, lean = 15 * Math.PI / 180, tan = Math.tan(lean), DARK = 0x2b2e33, GREY2 = 0x9aa0a8;
  const L = H / Math.cos(lean), d = (L / 2) * Math.sin(lean), half = 0.5 * W;       // rail length (floor to top), half the foot spread
  // front rails lean back (top toward -z, foot at +z), back rails lean forward and meet the front ones at the top
  const rail = (x, s) => [G.box(t, L, t, 0, 0, 0).rotateX(-s * lean).translate(x, H / 2, s * d), GREY];
  // four steps between the two front rails, evenly from 0.2 to 0.8 of the height, on the rails' own line.
  // A real step ladder's tread is a thick board that overhangs the side rails, so head-on it reads as a flat
  // step, not a rung: 0.085 H thick, a little wider than the rail span so it sticks out on both sides.
  const step = (k) => {
    const y = (0.2 + 0.2 * k) * H, z = 2 * d - y * tan + 0.012 * u;
    return [G.box(half * 2 + 1.5 * t, 0.085 * H, 0.18 * D, 0, y, z), ORANGE];
  };
  // dark rubber feet under the four rails, and a grey hinge plate at the top where the front and back rails meet
  // (no bar below the cap: a folding ladder has none; the top is the orange cap over a grey meeting plate)
  const foot = (x, s) => [G.box(t * 1.5, 0.05 * H, t * 1.8, x, 0.025 * H, s * 2 * d), DARK];
  return solidProp([rail(half, 1), rail(-half, 1), rail(half, -1), rail(-half, -1),
    [G.box(0.6 * W, 0.05 * H, 0.10 * D, 0, H - 0.025 * H, 0), ORANGE],
    [G.box(0.62 * W, 0.03 * H, 0.12 * D, 0, H - 0.062 * H, 0), GREY2],
    ...[0, 1, 2, 3].map(step), foot(half, 1), foot(-half, 1), foot(half, -1), foot(-half, -1)]);
}