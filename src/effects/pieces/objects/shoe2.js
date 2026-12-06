// shoe2: a lace-up shoe seen from the side (toe +x, outer side +z), resting on y = 0. Task 086-object-shoe2 (for 磨く).
// Three draw calls: sole (dark plate, higher heel block), upper (brown slab with the dark foot opening and padded
// rim), details (cream toe cap, thick white criss-cross laces with small dark eyelets and a knot, raised above the
// instep so they read at seat size).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const SOLE = 0x24262c, UPPER = 0x8a5a33, CREAM = 0xe6dcc4, LACE = 0xffffff, DARK = 0x17181c, RIM = 0xc9a06a;
  // 1. sole: a dark plate along the whole length (y 0..0.03) with a higher heel block at the back
  const sole = solidProp([
    [G.slab(S.poly([[L(-0.17), L(0.002)], [L(0.172), L(0.002)], [L(0.174), L(0.028)], [L(-0.17), L(0.036)]], L(0.009)), L(0.13), 0.18), SOLE],
    [G.slab(S.roundRect(L(0.088), L(0.048), L(0.013), L(-0.127), L(0.037)), L(0.13), 0.22), SOLE],
  ], 0.45, { roughness: 0.9 });
  // 2. upper: side profile, low rounded toe, top line sloping up to the ankle collar; dark opening + padded rim
  const up = S.poly([[L(0.166), L(0.014)], [L(0.177), L(0.048)], [L(0.16), L(0.068)], [L(0.13), L(0.08)], [L(0.08), L(0.092)],
    [L(0.02), L(0.106)], [L(-0.035), L(0.122)], [L(-0.08), L(0.14)], [L(-0.115), L(0.15)], [L(-0.15), L(0.152)],
    [L(-0.172), L(0.126)], [L(-0.172), L(0.022)], [L(-0.156), L(0.014)]], L(0.012));
  const upper = solidProp([
    [G.slab(up, L(0.11), 0.12), UPPER],
    [G.torus(L(0.034), L(0.009)).rotateX(Math.PI / 2).translate(L(-0.128), L(0.152), 0), RIM],
    [G.sphere(L(0.031), L(-0.128), L(0.149), 0, 1.25, 0.42, 0.92), DARK],
  ], 0.45, { roughness: 0.6 });
  // 3. details: cream toe cap over the front, white laces criss-crossed along the instep, dark eyelets
  const cap = S.poly([[L(0.092), L(0.014)], [L(0.176), L(0.014)], [L(0.182), L(0.054)], [L(0.15), L(0.078)], [L(0.098), L(0.07)]], L(0.012));
  const det = solidProp([
    [G.slab(cap, L(0.118), 0.15), CREAM],
    // thick white laces raised ~0.007u above the instep line so they break the top silhouette at seat size, small dark
    // eyelets at the ends, a knot at the front
    ...(() => {
      const pts = [[0.115, 0.09], [0.065, 0.099], [0.015, 0.113], [-0.031, 0.129]].map(([x, y]) => [L(x), L(y)]);
      const hw = L(0.052), r = L(0.013), out = [];
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        for (const s of [1, -1]) out.push([G.cyl(L(0.0075), L(0.0075), r, x, y - r * 0.3, s * hw, Math.PI / 2, 0, 0, 8), DARK]);
        if (i < pts.length - 1) {
          const [x2, y2] = pts[i + 1];
          out.push([G.poly([[x, y, -hw], [x2, y2, hw]], r), LACE], [G.poly([[x, y, hw], [x2, y2, -hw]], r), LACE]);
        }
      }
      return out;
    })(),
    [G.sphere(L(0.018), L(0.122), L(0.094), 0, 1.3, 0.8, 1.1), LACE],
    [G.cyl(L(0.008), L(0.008), L(0.028), L(0.122), L(0.088), 0, 0, 0, 0.9, 8), LACE],
  ], 0.45, { roughness: 0.7 });
  const g = new THREE.Group();
  g.add(sole, upper, det);
  return g;
}