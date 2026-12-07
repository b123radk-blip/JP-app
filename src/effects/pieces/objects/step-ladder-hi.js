// step-ladder-hi: an open folding step ladder at its real size (0.265 x 0.636 x 0.371 u), standing on y = 0.
// From the side (yaw 90) the legs make an upside-down V: the front rails lean back 15 degrees from the floor to the
// top, the back rails lean forward and meet them at the apex under the orange top cap and its dark hinge plate.
// Between the two front rails four orange treads stack up from 0.2 to 0.8 of the height, facing +z: each a wide flat
// board a quarter of the height deep, so from the front (and from a little above) it shows as a broad tread top and a
// thick front edge, not a round rung. Black rubber feet on the four legs. Grey aluminium rails, one draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const grey = 0xb8bcc2, orange = 0xe08a2a, dark = 0x3a3e44;        // aluminium rails, safety-orange treads, rubber and hinge
  const H = L(0.636), capH = L(0.03), railS = L(0.0254);            // overall height, top cap, rail section (0.04 of height)
  const a = Math.PI / 12, tan = Math.tan(a), offX = L(0.265) * 0.5; // 15 degrees, rail centres half a length either side
  const railTop = H - capH, footH = L(0.016), railBot = L(0.010);   // rails butt under the cap and start inside the feet
  const railLen = (railTop - railBot) / Math.cos(a), midY = (railTop + railBot) / 2;
  // 1. the legs: front pair leaning back, back pair leaning forward, meeting at the top (an upside-down V from the side)
  const parts = [];
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    parts.push([G.box(railS, railLen, railS, 0, 0, 0).rotateX(-sz * a).translate(sx * offX, midY, sz * (railTop - railBot) * tan / 2), grey]);
    parts.push([G.box(L(0.05), footH, L(0.06), sx * offX, footH / 2, sz * (railTop - railBot) * tan + L(0.004)), dark]);
  }
  // 2. the top: a dark hinge plate across the apex where the rails meet, the orange cap 0.6 of the length wide on top
  parts.push([G.box(L(0.27), L(0.03), L(0.09), 0, railTop + L(0.008), 0), dark]);
  parts.push([G.box(L(0.29), capH - L(0.008), L(0.085), 0, H - (capH - L(0.008)) / 2, 0), orange]);
  // 3. four orange treads between the front rails, evenly spaced from 0.2 to 0.8 of the height: a wide flat board
  // 0.3 of the depth deep (0.111u, a tread's real depth), 0.036u thick, level, its nose standing proud of the rails;
  // crisp edges (a small bevel) so the board reads as a flat step, never as a round rung
  const stepD = L(0.371) * 0.3, stepW = offX * 2 + railS, stepT = L(0.036);
  for (const f of [0.2, 0.4, 0.6, 0.8]) {
    const y = H * f, z = (railTop - y) * tan + L(0.006);            // against the leaning front rails, a touch toward +z
    const g = G.slab(S.roundRect(stepW, stepD, L(0.010), 0, 0), stepT, 0.08).rotateX(-Math.PI / 2);
    g.translate(0, y, z); parts.push([g, orange]);
  }
  const mesh = solidProp(parts, 0.3, { roughness: 0.5 });
  mesh.name = 'step-ladder-hi';
  return mesh;
}