// snow-ring: twelve white balls evenly spaced on a flat ring, clear gap in the middle.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const parts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    // centre radius 0.385u, ball radius 0.055u: outer diameter 0.88u, inner gap 0.66u,
    // depth squashed to 0.06u so all balls sit on one flat plane. Three pale snow-whites only.
    parts.push([G.sphere(0.055 * u, Math.cos(a) * 0.385 * u, 0.44 * u + Math.sin(a) * 0.385 * u, 0, 1, 1, 0.55), [0xffffff, 0xb8c8dc, 0x6f8ca8][i % 3]]);
  }
  return solidProp(parts);
}
