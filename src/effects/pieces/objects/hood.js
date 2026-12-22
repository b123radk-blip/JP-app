// hood: tall blank baggy hood pulled over the head. A straight, smooth cylinder
// skirt hanging down over the head and neck, a round dome on top, a thin dark
// band ringing the bottom rim. No pleats, no face hole, no peak, no strings.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const TEAL = 0x0f8f86, DARK = 0x16303a, SEAM = 0x46c2b5;

// Straight skirt: constant radius 0.25u from the rim (0.02u, above the band)
// to the dome base (0.40u) — 0.38u tall, 0.5u across. Dome: round, scaled
// hemisphere 0.12u tall on top. One lathe, so skirt and dome join seamlessly.
export default function build(u, opts = {}) {
  const R = 0.25 * u;
  const bodyPts = [[0.001 * u, 0.02 * u], [R, 0.02 * u], [R, 0.40 * u]];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2); // quarter ellipse: r falls, y rises
    bodyPts.push([R * Math.cos(a), 0.40 * u + 0.12 * u * Math.sin(a)]);
  }
  const body = G.lathe(bodyPts, 0, 0, 0, 0, 0, 0, 32);
  body.scale(1, 1, 1.08); // clears the face front-to-back
  // Dark rim band: 0.02u tall, a touch wider than the skirt, ringing the hem.
  const band = G.lathe(
    [[0.001 * u, 0], [R + 0.008 * u, 0], [R + 0.008 * u, 0.02 * u], [R, 0.02 * u]],
    0, 0, 0, 0, 0, 0, 32);
  band.scale(1, 1, 1.08);
  // Pale seam ring where the dome meets the skirt: a thin smooth line, standing
  // just proud of both surfaces (dome radius there is ~0.249u). Third colour,
  // no folds or ridges.
  const seam = G.lathe(
    [[R + 0.004 * u, 0.392 * u], [R + 0.004 * u, 0.408 * u], [R - 0.002 * u, 0.408 * u], [R - 0.002 * u, 0.392 * u]],
    0, 0, 0, 0, 0, 0, 32);
  seam.scale(1, 1, 1.08);
  return solidProp([[body, TEAL], [band, DARK], [seam, SEAM]], 0.25, { roughness: 0.85 });
}
