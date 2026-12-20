// post-box-gl: a round red Japanese street post box, slot side facing +z. Size 0.212 x 0.689 x 0.212 u.
// Body cylinder (0.9L across) from base top to 0.85H, hemisphere dome cap (1.0L across) on top with a dark-red
// ring at the junction, black slot at 0.72H under a red ledge on the front, dark-grey base disc. One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = 0.212 * u, H = 0.689 * u;
  const RED = 0xd22a2a, DARKRED = 0x8a1818, BLACK = 0x151515, GREY = 0x3a3a3a;
  const baseT = 0.05 * H, bodyTop = 0.85 * H;
  const bodyR = 0.45 * 0.9 * L, capR = 0.5 * L, baseR = 0.475 * 0.95 * L;
  const parts = [
    // base disc, centred on baseT/2
    [G.cyl(baseR, baseR, baseT, 0, baseT / 2, 0, 0, 0, 0, 28), GREY],
    // body cylinder from base top to 0.85H
    [G.cyl(bodyR, bodyR, bodyTop - baseT, 0, (bodyTop + baseT) / 2, 0, 0, 0, 0, 28), RED],
    // dark-red ring where the dome meets the body, just proud of the body wall
    [G.cyl(bodyR + 0.0035 * u, bodyR + 0.0035 * u, 0.014 * u, 0, bodyTop - 0.007 * u, 0, 0, 0, 0, 28), DARKRED],
    // dome cap: hemisphere on top of the body
    [G.dome(capR, capR, 0, bodyTop, 0), RED],
    // black slot on the front (+z), embedded slightly into the body wall so it reads as an opening
    [G.box(0.5 * L, 0.04 * H, 0.02 * u, 0, 0.72 * H, bodyR - 0.006 * u), BLACK],
    // small red slab ledge over the slot, protruding a little farther than the slot
    [G.box(0.62 * L, 0.018 * u, 0.026 * u, 0, 0.72 * H + 0.04 * H / 2 + 0.009 * u, bodyR - 0.004 * u), RED],
  ];
  const prop = solidProp(parts, 0.3, { roughness: 0.45 });
  prop.name = 'post-box-gl';
  return prop;
}
