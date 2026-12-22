// hood: tall blank baggy hood pulled over the head. Narrow round dome on a skirt
// that flares downward like loose cloth, soft vertical folds, dark rim band.
// No face hole, no peak, no strings.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const TEAL = 0x0f8f86, DARK = 0x16303a, SEAM = 0x46c2b5;
const FOLDS = 12;

// skirt radius (before folds) at height y: dome-base 0.19u flaring to 0.235u at the hem
function skirtR(u, y) {
  const k = Math.min(1, Math.max(0, (y - 0.38 * u) / (0.02 * u - 0.38 * u))); // 0 at dome base, 1 at hem
  return u * (0.185 + 0.065 * (1 - Math.pow(1 - k, 2)));
}

// pleated skirt: rings whose radius ripples with angle, folds deepening toward the hem
function pleatedSkirt(u) {
  const SEG = 96, heights = [0.02, 0.08, 0.16, 0.24, 0.32, 0.375, 0.40].map((h) => h * u);
  const pos = [], idx = [];
  heights.forEach((y, ri) => {
    const amp = 0.008 * u + 0.014 * u * Math.pow(1 - ri / (heights.length - 1), 1.5); // deeper at hem
    for (let s = 0; s <= SEG; s++) {
      const a = (s / SEG) * Math.PI * 2, r = skirtR(u, y) + amp * Math.cos(a * FOLDS);
      pos.push(r * Math.cos(a), y, 1.08 * r * Math.sin(a));
    }
  });
  for (let ri = 0; ri < heights.length - 1; ri++)
    for (let s = 0; s < SEG; s++) {
      const a = ri * (SEG + 1) + s, b = a + SEG + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

export default function build(u, opts = {}) {
  const dome = [];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; dome.push([0.185 * u * Math.pow(Math.cos(a), 1.4), 0.40 * u + 0.12 * u * Math.sin(a)]); }
  const top = G.lathe([[0.001 * u, 0.375 * u], [0.185 * u, 0.375 * u], [0.185 * u, 0.40 * u], ...dome], 0, 0, 0, 0, 0, 0, 28);
  top.scale(1, 1, 1.08);
  const hem = skirtR(u, 0.02 * u);
  const band = G.lathe([[0.001 * u, 0], [hem + 0.008 * u, 0], [hem + 0.008 * u, 0.02 * u], [hem, 0.02 * u]], 0, 0, 0, 0, 0, 0, 28);
  band.scale(1, 1, 1.08);
  const jr = skirtR(u, 0.39 * u) + 0.013 * u; // clear of the fold peaks at the junction
  const seam = G.lathe([[jr, 0.382 * u], [jr, 0.398 * u], [jr - 0.013 * u, 0.398 * u], [jr - 0.013 * u, 0.382 * u]], 0, 0, 0, 0, 0, 0, 28);
  seam.scale(1, 1, 1.08);
  const throat = new THREE.CircleGeometry(0.88 * hem, 28); // dark opening inside the hem
  throat.rotateX(-Math.PI / 2); throat.translate(0, 0.045 * u, 0); throat.scale(1, 1, 1.08);
  return solidProp([[pleatedSkirt(u), TEAL], [top, TEAL], [band, DARK], [seam, SEAM], [throat, DARK]], 0.25, { roughness: 0.85 });
}
