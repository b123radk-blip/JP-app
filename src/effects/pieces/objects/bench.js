// bench: a park bench at real size (0.795 x 0.451 x 0.265 u): three brown wooden slats for the seat at half height
// (gaps you can see through), two slats leaning back for the back from 0.6 to 0.95 of the height, on two black metal
// side frames (front leg, seat rail, leaning back support, armrest on a short post). One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const seatWood = 0xb5793f, backWood = 0x7a4a26, metal = 0x26262c; // light seat slats, darker back slats, black metal
  const seatY = L(0.2255), bar = L(0.022), tilt = -0.07;  // seat at 0.5 of the height; bars 0.022 thick; the lean
  const parts = [];
  // 1. the seat: three full-length slats side by side at half height
  const seatSlat = () => G.slab(S.roundRect(L(0.795), L(0.070), L(0.012), 0, 0), L(0.018), 0.25).rotateX(-Math.PI / 2);
  parts.push(...P.row(3, [0, seatY, L(-0.078)], [0, seatY, L(0.078)], (x, y, z) => [seatSlat().translate(0, y, z), seatWood]));
  // 2. the backrest: two slats leaning back (tops toward -z), each just in front of its support
  for (const y of [L(0.305), L(0.395)]) {
    const z = L(-0.0948) - y * 0.0699 + L(0.023);
    parts.push([G.slab(S.roundRect(L(0.78), L(0.065), L(0.010), 0, 0), L(0.016), 0.2).rotateX(tilt).translate(0, y, z), backWood]);
  }
  // 3. two metal side frames at the ends, each shaped like the side of the bench
  for (const sx of [1, -1]) {
    const x = sx * (L(0.3975) - bar / 2);
    parts.push([G.box(bar, L(0.193), L(0.026), x, L(0.0965), L(0.105)), metal]);            // front leg to the rail
    parts.push([G.box(bar, bar, L(0.23), x, L(0.204), 0), metal]);                          // seat rail under the slats
    parts.push([G.box(bar, L(0.451), L(0.026), 0, L(0.2255), L(-0.095)).rotateX(tilt).translate(x, 0, 0), metal]); // back support, leaning
    parts.push([G.box(bar, L(0.020), L(0.205), x, L(0.345), L(-0.0125)), metal]);           // armrest
    parts.push([G.box(bar * 0.9, L(0.12), L(0.020), x, L(0.275), L(0.085)), metal]);        // the post under its front end
  }
  const mesh = solidProp(parts, 0.3, { roughness: 0.85 });
  mesh.name = 'bench';
  return mesh;
}