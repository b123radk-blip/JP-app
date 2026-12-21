// big-feather: a large feather seen from the side, length along x (0.133u), flat cream oval vanes
// above and below a thin brown shaft, a dark tip cap at the right end and a pale quill at the left.
// Front (+z) shows the vane face. One merged prop, 1 draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const ellipse = (cx, cy, rx, ry) => {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
};

export default function build(u, opts = {}) {
  const L = 0.133 * u;
  const shaft = G.box(0.12 * u, 0.004 * u, 0.009 * u, 0, 0.013 * u, 0); // 0.9 of the length, -0.06..0.06, resting on y=0
  const upper = G.slab(ellipse(-0.005 * u, 0.028 * u, 0.05 * u, 0.018 * u), 0.005 * u, 0.1, { curveSegments: 24 });
  const lower = G.slab(ellipse(-0.0025 * u, 0.008 * u, 0.0375 * u, 0.008 * u), 0.005 * u, 0.1, { curveSegments: 24 });
  const tip = G.box(0.012 * u, 0.005 * u, 0.010 * u, 0.054 * u, 0.013 * u, 0); // last 0.1 of the shaft: 0.048..0.06
  const quill = G.box(0.006 * u, 0.005 * u, 0.010 * u, -0.057 * u, 0.013 * u, 0); // first 0.05: -0.06..-0.054
  return solidProp([
    [upper, 0xf3e6c8], [lower, 0xf3e6c8],
    [shaft, 0x8a5a33],
    [tip, 0x4a2f18],
    [quill, 0xe8dcc0],
  ], 0.4, { roughness: 0.7 });
}
