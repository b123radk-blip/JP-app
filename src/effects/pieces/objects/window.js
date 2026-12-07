// window: a house window seen from the front (+z), in a wall-less frame, with curtains. Three draw calls: the white
// parts (a square ring of frame bars round the glass, a cross of two bars splitting the glass into 4 panes, the sill
// ledge sticking out toward +z at the bottom, and one diagonal white streak on the glass), the pale-blue glass pane,
// and the two soft-red curtains hanging down the left and right edges, gathered with a wavy (scalloped) hem just above
// the sill. Sizes 0.53 x 0.636 x 0.064 u (real 1 x 1.2 x 0.12 m); rests on y = 0, centred on x and z.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const W = 0.53, H = 0.636, fw = 0.045, Df = 0.021;                 // total size, frame bar width, frame depth
  const Wi = W - 2 * fw, Hi = H - 2 * fw, cy = H / 2;                // the glass opening inside the frame, its middle
  const root = new THREE.Group();

  // white parts, one mesh: the frame ring (a rounded slab with a rounded hole), the sill, the cross of two bars,
  // and the diagonal reflection streak standing proud of the glass in the top-left pane
  const ring = new THREE.Shape();
  ring.copy(S.roundRect(L(W), L(H), L(0.012), 0, L(cy)));
  const hole = new THREE.Path(S.roundRect(L(Wi), L(Hi), L(0.010), 0, L(cy)).getPoints(8));
  ring.holes.push(hole);
  const streak = G.box(L(0.16), L(0.013), L(0.004), L(-Wi / 4), L(cy + Hi / 4), L(0.008), 0.9);
  root.add(solidProp([
    [G.slab(ring, L(Df), 0.15), 0xf5f2ea],
    [G.box(L(W), L(0.045), L(0.064), 0, L(0.0225), 0), 0xf5f2ea],     // the sill, sticking out toward the viewer
    [G.box(L(0.026), L(Hi + 0.008), L(0.016), 0, L(cy), L(0.004)), 0xf5f2ea],
    [G.box(L(Wi + 0.008), L(0.026), L(0.016), 0, L(cy), L(0.004)), 0xf5f2ea],
    [streak, 0xffffff],
  ], 0.4));

  // the glass: one flat pale-blue pane filling the opening, its edges tucked behind the frame bars
  root.add(solidProp([[G.slab(S.roundRect(L(Wi + 0.008), L(Hi + 0.008), L(0.008), 0, L(cy)), L(0.008), 0.15), 0x9fd0ea]],
    0.35, { roughness: 0.2 }));

  // the curtains: a soft-red slab down each edge, its hem scalloped (three shallow dips) just above the sill
  const cw = L(0.095), y0 = L(0.060), y1 = L(0.630), dip = L(0.018);
  const curtain = (side) => {
    const xo = side * (L(W / 2 - 0.004)), xi = xo - side * cw, s = new THREE.Shape();   // outer edge, inner edge
    s.moveTo(xo, y1); s.lineTo(xi, y1); s.lineTo(xi, y0);
    for (let i = 0; i < 3; i++) s.quadraticCurveTo(xi + side * cw * (i + 0.5) / 3, y0 - dip, xi + side * cw * (i + 1) / 3, y0);    s.closePath();
    return G.slab(s, L(0.014), 0.2).translate(0, 0, L(0.020));
  };
  root.add(solidProp([[curtain(-1), 0xcf5b62], [curtain(1), 0xcf5b62]], 0.25, { roughness: 0.85 }));

  return root;
}