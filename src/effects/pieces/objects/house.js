// house: a small house seen from the front (+z), resting on y = 0, centred on x and z. Real 8 x 6.5 x 8 m at 0.53.
// Two draw calls: shell (cream walls, dark-red triangular roof prism with gable ends front and back, brick chimney),
// front details (brown door with gold knob, two pale-blue windows with white sashes and cross frames; windows on the
// back and both sides too, no door there).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const CREAM = 0xf2e4bd, ROOF = 0x8f2a24, BRICK = 0xc06a45;
  const BROWN = 0x7a4a26, GOLD = 0xd9a520, GLASS = 0xbfe3f2, WHITE = 0xf8f8f4;
  const wallH = L(1.895), front = L(1.95), side = L(1.95);   // walls 3.9 x 3.9, roof 4.24 past them
  // shell: walls + roof (triangle in x-y, extruded along z so the gables face front and back) + chimney on the near slope
  const roof = G.slab(S.poly([[-L(2.12), L(1.78)], [L(2.12), L(1.78)], [0, L(3.445)]], L(0.06)), L(4.24), 0.04);
  const shell = [
    [G.box(L(3.9), wallH, L(3.9), 0, wallH / 2, 0), CREAM],
    [roof, ROOF],
    [G.box(L(0.34), L(1.0), L(0.34), L(1.0), L(2.85), L(0.9), 0), BRICK],
    [G.box(L(0.46), L(0.09), L(0.46), L(1.0), L(3.395), L(0.9), 0), BRICK],
  ];
  // a square window facing +z at (x, y) against the wall at z = front: white sash, blue glass, white cross frame
  const winZ = (x, y) => [
    [G.box(L(0.74), L(0.74), L(0.04), L(x), L(y), front + L(0.01)), WHITE],
    [G.box(L(0.60), L(0.60), L(0.045), L(x), L(y), front + L(0.017)), GLASS],
    [G.box(L(0.62), L(0.05), L(0.05), L(x), L(y), front + L(0.025)), WHITE],
    [G.box(L(0.05), L(0.62), L(0.05), L(x), L(y), front + L(0.025)), WHITE],
  ];
  // the same window on a side wall at z = 0, facing +/-x (s = 1 right, -1 left)
  const winX = (s) => {
    const X = s * side;
    return [
      [G.box(L(0.04), L(0.74), L(0.74), X + s * L(0.01), L(1.15), 0), WHITE],
      [G.box(L(0.045), L(0.60), L(0.60), X + s * L(0.017), L(1.15), 0), GLASS],
      [G.box(L(0.05), L(0.05), L(0.62), X + s * L(0.025), L(1.15), 0), WHITE],
      [G.box(L(0.05), L(0.62), L(0.05), X + s * L(0.025), L(1.15), 0), WHITE],
    ];
  };
  // front: door (ground to 0.35 of the height) with a gold knob, windows either side; back and sides get windows only
  const frontWin = [...winZ(1.2, 1.15), ...winZ(-1.2, 1.15)];
  const details = [
    [G.box(L(0.66), L(1.206), L(0.05), 0, L(0.603), front + L(0.015)), BROWN],
    [G.sphere(L(0.035), L(0.22), L(0.55), front + L(0.05)), GOLD],
    ...frontWin, ...P.mirror(frontWin, 'z'), ...winX(1), ...winX(-1),
  ];
  return new THREE.Group().add(solidProp(shell), solidProp(details));
}