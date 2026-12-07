// post-box-lo: a round red Japanese street post box (task 156), resting on y = 0, centred on x and z, slot side +z.
// One draw call: red #d22a2a cylinder body 0.9 of the length across up to 0.85 of the height; a red dome cap (1.0 of the
// length across) on top with a thin dark red #8a1818 ring at the joint; a black #151515 slot box (0.5 of the length wide,
// 0.04 of the height tall) on the front at 0.72 of the height under a small red ledge slab; a dark grey #3a3a3a base disc
// (0.95 of the length across, 0.05 of the height thick) around the bottom. Real 0.4 x 1.3 x 0.4 m.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const LEN = L(0.212), H = L(0.689);
  const red = 0xd22a2a, darkRed = 0x8a1818, black = 0x151515, grey = 0x3a3a3a;
  // body: red cylinder, 0.9 of the length across, from the ground up to 0.85 of the height
  const bodyR = LEN * 0.45, bodyH = H * 0.85;
  const body = G.cyl(bodyR, bodyR, bodyH, 0, bodyH / 2, 0);
  // cap: a dome (hemisphere) a little wider than the body, sitting on the body's top, filling up to the full height
  const capR = LEN * 0.5, capH = H - bodyH;
  const dome = G.dome(capR, capH, 0, bodyH, 0);
  // ring: a thin dark red band where the dome meets the body, just over the body's width
  const ring = G.cyl(bodyR * 1.06, bodyR * 1.06, H * 0.02, 0, bodyH, 0);
  // base: a dark grey disc around the bottom, 0.95 of the length across and 0.05 of the height thick
  const base = G.cyl(LEN * 0.475, LEN * 0.475, H * 0.05, 0, H * 0.025, 0);
  // slot: a black box on the front (+z) at 0.72 of the height, standing a little off the curved surface, with a small
  // red ledge slab over it
  const slotW = LEN * 0.5, slotH = H * 0.04, slotD = LEN * 0.12, slotY = H * 0.72;
  const slotZ = bodyR + slotD / 2 - L(0.01);
  const slot = G.box(slotW, slotH, slotD, 0, slotY, slotZ);
  const ledge = G.box(slotW * 1.25, H * 0.012, slotD * 1.1, 0, slotY + slotH / 2 + H * 0.01, slotZ);

  return solidProp([[body, red], [dome, red], [ring, darkRed], [base, grey], [slot, black], [ledge, red]], 0.5, { roughness: 0.6 });
}