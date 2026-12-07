// post-box-hi: round red Japanese street post box on a pavement base, slot side facing +z (task 157-object-post-box-hi.md)
// real 0.4 x 1.3 x 0.4 m = 0.212u x 0.689u x 0.212u; base grey disc, red body to 0.85 h, dark red ring, red dome cap,
// black slot with a red ledge on the front. One solidProp: 1 draw call.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u) {
  const W = 0.212 * u, H = 0.689 * u;                       // width, height
  const red = 0xd22a2a, dark = 0x8a1818, black = 0x151515, grey = 0x3a3a3a;
  const baseR = 0.475 * W, baseH = 0.05 * H;                // 0.95 across, 0.05 of the height thick
  const bodyR = 0.45 * W, bodyY = baseH + 0.85 * H;         // 0.9 across, body top at 0.85 of the height
  const slotY = 0.72 * H, slotW = 0.5 * W, slotH = 0.04 * H;
  // slot: a flat rounded black panel, essentially flush with the front (like a picture book draws the opening),
  // not a tab sticking out. Its back reaches inside the body so the curved edges never gap:
  // body surface at the panel's corner x is sqrt(r^2-(w/2)^2), and the panel is 0.004u deeper than that.
  const slotFace = bodyR + 0.0015 * u;                                   // ~flush with the body
  const slotEdge = Math.sqrt(bodyR * bodyR - (slotW / 2) * (slotW / 2)) - 0.004 * u;
  const slotD = slotFace - slotEdge, slotZ = slotFace - slotD / 2;
  // ledge: small red slab above the slot, a touch prouder than the slot so it reads as the shelf over the opening
  const ledW = 0.62 * W, ledH = 0.018 * u, ledFace = bodyR + 0.003 * u;
  const ledEdge = Math.sqrt(bodyR * bodyR - (ledW / 2) * (ledW / 2)) - 0.004 * u;
  const ledD = ledFace - ledEdge, ledY = slotY + slotH / 2 + ledH / 2;
  const domeR = 0.5 * W, domeH = 0.1 * H, ringR = domeR + 0.002 * u, ringH = 0.024 * H;
  return solidProp([
    [G.cyl(baseR, baseR, baseH, 0, baseH / 2, 0, 0, 0, 0, 28), grey],
    [G.cyl(bodyR, bodyR, 0.85 * H, 0, baseH + 0.425 * H, 0, 0, 0, 0, 28), red],
    [G.cyl(ringR, ringR, ringH, 0, bodyY, 0, 0, 0, 0, 28), dark],          // the ring where the dome meets the body
    [G.dome(domeR, domeH, 0, bodyY, 0), red],                              // dome cap
    // the slot: flat rounded panel, front almost flush with the round body
    [G.slab(S.roundRect(slotW, slotH, slotH * 0.3), slotD, 0.1).translate(0, slotY, slotZ), black],
    // the ledge over it
    [G.slab(S.roundRect(ledW, ledH, ledH * 0.3), ledD, 0.1).translate(0, ledY, ledFace - ledD / 2), red],
  ]);
}