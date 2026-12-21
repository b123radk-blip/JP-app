// big-feather: a large feather seen from the side, length along x (0.133u), flat cream oval vanes
// above and below a thick brown shaft, a dark tip cap at the right end and a pale quill at the left.
// Front (+z) shows the vane face. Two merged props (vanes+shaft, barbs), 2 draw calls.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { P } from '../object-parts.js';

// A pointed-oval vane: rounded on the left, tapering to a point at the right tip.
const vane = (cx, cy, rx, ry) => {
  const s = new THREE.Shape();
  s.moveTo(cx - rx, cy);
  s.bezierCurveTo(cx - rx * 0.9, cy + ry * 0.7, cx - rx * 0.4, cy + ry * 1.15, cx + rx * 0.6, cy + ry * 0.35);
  s.quadraticCurveTo(cx + rx * 0.86, cy + ry * 0.16, cx + rx, cy);
  s.quadraticCurveTo(cx + rx * 0.86, cy - ry * 0.16, cx + rx * 0.6, cy - ry * 0.35);
  s.bezierCurveTo(cx - rx * 0.4, cy - ry * 1.15, cx - rx * 0.9, cy - ry * 0.7, cx - rx, cy);
  return s;
};

export default function build(u, opts = {}) {
  const half = 0.0665 * u;              // length 0.133u
  const shaftY = 0.0165 * u;            // shaft sits across the overlap of the two vanes
  // Upper vane 0.030 tall (0.018..0.048), lower 0.015 tall (0..0.015): upper about twice the lower.
  const upper = G.slab(vane(-0.008 * u, 0.033 * u, 0.052 * u, 0.015 * u), 0.005 * u, 0.1, { curveSegments: 24 });
  const lower = G.slab(vane(-0.010 * u, 0.0075 * u, 0.038 * u, 0.0075 * u), 0.005 * u, 0.1, { curveSegments: 24 });
  // Shaft: 0.9 of the length (-0.0599..0.0599), thick and dark, proud of the vanes in z.
  const shaft = G.box(0.1198 * u, 0.0075 * u, 0.013 * u, 0, shaftY, 0);
  const tip = G.box(0.0133 * u, 0.0095 * u, 0.0145 * u, 0.0599 * u, shaftY, 0);   // last 0.1: 0.0533..0.0666
  const quill = G.box(0.0067 * u, 0.009 * u, 0.0135 * u, -0.0632 * u, shaftY, 0); // first 0.05: -0.0666..-0.0599
  const body = solidProp([
    [upper, 0xf3e6c8], [lower, 0xf3e6c8],
    [shaft, 0x6f4520],
    [tip, 0x3d2712],
    [quill, 0xeadfc4],
  ], 0.4, { roughness: 0.7 });

  // Barb strokes: short diagonal ticks from the shaft, angled toward the tip, on both faces.
  const barb = (x0, y0, len, ang, th) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return G.box(len, th, 0.0022 * u, x0 + (len / 2) * c, y0 + (len / 2) * s, 0.0042 * u, ang);
  };
  const barbs = [];
  // Shorter toward the pointed right tip, so every tick ends inside its vane.
  for (const [x0, len] of [[-0.045, 0.026], [-0.03, 0.026], [-0.015, 0.024], [0, 0.022], [0.015, 0.018]])
    barbs.push([barb(x0 * u, shaftY + 0.002 * u, len * u, 0.96, 0.0022 * u), 0xdcc793]);
  for (const [x0, len] of [[-0.04, 0.014], [-0.025, 0.014], [-0.01, 0.012], [0.005, 0.01]])
    barbs.push([barb(x0 * u, shaftY - 0.002 * u, len * u, -0.96, 0.002 * u), 0xdcc793]);
  const ticks = solidProp(P.mirror(barbs, 'z'), 0.4, { roughness: 0.7 });

  const group = new THREE.Group();
  group.add(body, ticks);
  return group;
}
