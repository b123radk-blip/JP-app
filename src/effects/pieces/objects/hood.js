// hood: tall blank baggy hood, straight teal skirt, round dome, dark rim band
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const R = 0.25 * u, TEAL = 0x0e6b6b, DARK = 0x14252a;
  const dome = [];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; dome.push([R * Math.cos(a), 0.33 * u + 0.12 * u * Math.sin(a)]); }
  const body = G.lathe([[0.001 * u, 0.02 * u], [R, 0.02 * u], [R, 0.33 * u], ...dome], 0, 0, 0, 0, 0, 0, 28);
  body.scale(1, 1, 1.08);
  const band = G.lathe([[0.001 * u, 0], [1.06 * R, 0], [1.06 * R, 0.02 * u], [R, 0.02 * u]], 0, 0, 0, 0, 0, 0, 28);
  band.scale(1, 1, 1.08);
  const seam = G.lathe([[1.01 * R, 0.31 * u], [1.01 * R, 0.335 * u], [R, 0.335 * u], [R, 0.31 * u]], 0, 0, 0, 0, 0, 0, 28);
  seam.scale(1, 1, 1.08);
  return solidProp([[body, TEAL], [band, DARK], [seam, 0x3aa5a5]], 0.25, { roughness: 0.85 });
}
