// big-feather: a large feather seen from the side, length along x (0.133u), flat cream oval vanes
// above and below a tapered brown shaft, a dark tip cap at the right end and a pale quill at the left.
// Front (+z) shows the vane face. Two merged props (vanes+shaft, barbs), 2 draw calls.
//
// What makes it a feather and not a fan: the vanes have a scalloped, fluffy fringe (not a smooth
// pleated blade), the barbs are many short steep hairs (not a few long radiating ribs), and the
// shaft tapers to a thin point at the tip (not a straight handle bar).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { P } from '../object-parts.js';

const SHAFT_Y = 0.0165;   // shaft centreline height
const U_TOP = 0.046;      // upper vane peak (+0.0022 scallop = 0.0482, brief 0.048)
const U_BASE = 0.021, U_X0 = -0.055, U_XMAX = -0.016, U_TIP = 0.048;
const L_BOT = 0.002, L_X0 = -0.048, L_XMAX = -0.012, L_TIP = 0.032;

const smooth = t => t * t * (3 - 2 * t);
// Upper edge: rises from the narrow base to the peak, then tapers with a pointed tip.
const upperTop = x => x <= U_XMAX
  ? U_BASE + (U_TOP - U_BASE) * smooth((x - U_X0) / (U_XMAX - U_X0))
  : SHAFT_Y + (U_TOP - SHAFT_Y) * Math.pow(1 - (x - U_XMAX) / (U_TIP - U_XMAX), 0.75);
// Lower edge: dips from the narrow base to the lowest point, then tapers with a pointed tip.
const lowerBot = x => x <= L_XMAX
  ? 0.007 + (L_BOT - 0.007) * smooth((x - L_X0) / (L_XMAX - L_X0))
  : SHAFT_Y + (L_BOT - SHAFT_Y) * Math.pow(1 - (x - L_XMAX) / (L_TIP - L_XMAX), 0.75);

// A vane outline: the free edge sampled in small steps, alternating outward / inward by 0.0022u
// (the feathery fringe), the inner edge a near-straight line back to the tip.
const vaneShape = (edgeFn, x0, x1, yInner0, yInner1, sign, u) => {
  const s = new THREE.Shape(), pts = [];
  for (let x = x0, i = 0; x <= x1 + 1e-9; x += 0.005, i++)
    pts.push([x * u, (edgeFn(x) + sign * (i % 2 ? 0.0010 : -0.0010)) * u]);
  pts[0][1] = edgeFn(x0) * u; pts[pts.length - 1] = [x1 * u, edgeFn(x1) * u]; // clean base and tip
  s.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) s.lineTo(...pts[i]);
  s.lineTo(x1 * u, yInner1 * u); s.lineTo(x0 * u, yInner0 * u); s.closePath();
  return s;
};

export default function build(u, opts = {}) {
  const upper = G.slab(vaneShape(upperTop, U_X0, U_TIP, 0.0155, SHAFT_Y, 1, u), 0.005 * u, 0.1, { curveSegments: 8 });
  const lower = G.slab(vaneShape(lowerBot, L_X0, L_TIP, 0.0175, SHAFT_Y, -1, u), 0.005 * u, 0.1, { curveSegments: 8 });
  // Shaft: 0.9 of the length (-0.0599..0.0599), thick only at the base, tapering to a point.
  const shaft = G.slab(new THREE.Shape().setFromPoints([
    [-0.0599, 0.0126], [0.03, 0.0150], [0.0533, 0.0156], [0.0599, SHAFT_Y],
    [0.0533, 0.0174], [0.03, 0.0180], [-0.0599, 0.0204],
  ].map(([x, y]) => new THREE.Vector2(x * u, y * u))), 0.011 * u, 0.15);
  // Tip cap: last 0.1 of the length (0.0533..0.0666), a dark wedge over the shaft point.
  const tip = G.slab(new THREE.Shape().setFromPoints([
    [0.0533, 0.0152], [0.060, 0.0157], [0.0666, SHAFT_Y], [0.060, 0.0173], [0.0533, 0.0178],
  ].map(([x, y]) => new THREE.Vector2(x * u, y * u))), 0.0125 * u, 0.15);
  // Quill: first 0.05 of the length (-0.0666..-0.0599), pale wedge at the left end.
  const quill = G.slab(new THREE.Shape().setFromPoints([
    [-0.0666, SHAFT_Y], [-0.0599, 0.0122], [-0.0599, 0.0208],
  ].map(([x, y]) => new THREE.Vector2(x * u, y * u))), 0.0125 * u, 0.15);
  const body = solidProp([
    [upper, 0xf3e6c8], [lower, 0xf3e6c8],
    [shaft, 0x6f4520],
    [tip, 0x3d2712],
    [quill, 0xeadfc4],
  ], 0.4, { roughness: 0.7 });

  // Barb hairs: many short, steep ticks from the shaft, angled toward the tip, on both faces.
  // Length follows the local vane height, so they stay inside the outline.
  // A barb hair: a tapered triangle from the shaft, pointed at the outer end.
  const barb = (x0, y0, len, ang) => {
    const c = Math.cos(ang), s = Math.sin(ang), w = 0.0028 / 2, px = -s, py = c;
    const pt = (x, y) => new THREE.Vector2(x * u, y * u);
    return G.slab(new THREE.Shape().setFromPoints([
      pt(x0 - px * w, y0 - py * w), pt(x0 + len * c, y0 + len * s), pt(x0 + px * w, y0 + py * w),
    ]), 0.0022 * u, 0.05).translate(0, 0, 0.0042 * u);
  };
  // Deterministic hash jitter so barbs read as hairs, not a comb: length and angle vary hair to hair.
  const hash = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const barbs = [];
  for (let x = -0.045, i = 0; x <= 0.038; x += 0.0035, i++) {
    const len = Math.min(0.024, Math.max(0.005, 0.75 * (upperTop(x) - SHAFT_Y) * (0.75 + 0.45 * hash(i))));
    barbs.push([barb(x, SHAFT_Y + 0.002, len, 0.88 + 0.35 * hash(i + 100)), i % 2 ? 0xcbb27c : 0xd8bf86]);
  }
  for (let x = -0.038, i = 0; x <= 0.022; x += 0.0035, i++) {
    const len = Math.min(0.011, Math.max(0.0035, 0.75 * (SHAFT_Y - lowerBot(x)) * (0.75 + 0.45 * hash(i + 200))));
    barbs.push([barb(x, SHAFT_Y - 0.002, len, -(0.88 + 0.35 * hash(i + 300))), i % 2 ? 0xcbb27c : 0xd8bf86]);
  }
  const ticks = solidProp(P.mirror(barbs, 'z'), 0.4, { roughness: 0.7 });

  const group = new THREE.Group();
  group.add(body, ticks);
  return group;
}
