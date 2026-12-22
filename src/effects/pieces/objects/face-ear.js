// face-ear: flattened teardrop, taller than wide, smooth dome front (+z), flatter back, all brown
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const BROWN = 0x2b1c12;

export default function build(u, opts = {}) {
  // teardrop lathe: narrow bottom, widest 0.10u radius just below the middle, rounded top
  // 0.20u wide x 0.25u tall (taller than wide), squashed in z so the back stays flatter than the front dome
  const body = G.lathe(
    [[0.07 * u, 0.025 * u], [0.08 * u, 0.04 * u], [0.095 * u, 0.08 * u],
     [0.10 * u, 0.13 * u], [0.095 * u, 0.18 * u], [0.075 * u, 0.22 * u],
     [0.04 * u, 0.245 * u], [0, 0.25 * u]],
    0, 0, 0, 0, 0, 0, 24).scale(1, 1, 0.38);
  // darker base where the ear sticks on, same squashed profile so no seam shows
  const foot = G.lathe(
    [[0, 0], [0.045 * u, 0.005 * u], [0.075 * u, 0.03 * u], [0.082 * u, 0.038 * u]],
    0, 0, 0, 0, 0, 0, 24).scale(1, 1, 0.38);
  // smooth front dome, 0.18u across, centred on the widest part; base sunk into the body
  const dome = G.dome(0.09 * u, 0.055 * u).rotateX(Math.PI / 2).translate(0, 0.13 * u, 0.01 * u);
  return solidProp([[body, BROWN], [foot, 0x170d06], [dome, 0x4a3320]]);
}
