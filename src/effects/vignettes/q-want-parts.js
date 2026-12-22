// Props of 欲しい (w1547330): the red kite, the shop stand with its awning, the coin price board and the three coins in the hands.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';

const GOLD = 0xffc21f, GOLD_DARK = 0xd98a00, WOOD = 0xb5763c, WOOD_DARK = 0x8a5428, RED = 0xe3202c, CREAM = 0xfff3da;

// one coin facing +z, radius r (unit space)
const coin = (r, x, y, z) => [
  [G.cyl(r, r, r * 0.34, x, y, z, Math.PI / 2, 0, 0, 32), GOLD_DARK],
  [G.cyl(r * 0.86, r * 0.86, r * 0.44, x, y, z, Math.PI / 2, 0, 0, 32), GOLD],
  [G.torus(r * 0.48, r * 0.11, Math.PI * 2, x, y, z + r * 0.23, 0), GOLD_DARK],
];

// three separate coins, so they can be counted one by one
export function handCoin(u, i) {
  return still(u, coin(0.034, 0, 0, 0), `hand-coin-${i}`, { glow: 0.4 });
}

const diamond = (w, top, bottom) => {
  const s = new THREE.Shape();
  s.moveTo(0, top); s.quadraticCurveTo(w * 0.5, top * 0.55, w, 0); s.quadraticCurveTo(w * 0.45, -bottom * 0.5, 0, -bottom);
  s.quadraticCurveTo(-w * 0.45, -bottom * 0.5, -w, 0); s.quadraticCurveTo(-w * 0.5, top * 0.55, 0, top);
  return s;
};

// the kite: origin where the two spars cross; a tail of bows hangs from the bottom tip
export function kite(u) {
  const group = new THREE.Group(); group.name = 'kite';
  group.add(still(u, [
    [G.slab(diamond(0.212, 0.232, 0.292), 0.026, 0.01).translate(0, 0, -0.013), 0xffffff],
    [G.slab(diamond(0.19, 0.208, 0.266), 0.036, 0.012).translate(0, 0, -0.016), RED],
    [G.slab(diamond(0.092, 0.1, 0.128), 0.044, 0.012).translate(0, 0, -0.018), 0xff6a5e],
    [tube([[0, 0.215, 0.027], [0, -0.02, 0.036], [0, -0.272, 0.027]], 0.008), CREAM],
    [tube([[-0.192, 0, 0.027], [0, 0.028, 0.036], [0.192, 0, 0.027]], 0.008), CREAM],
    [ball(0.017, 0, 0.012, 0.042), CREAM],
  ], 'kite-sail', { glow: 0.38 }));
  const tail = new THREE.Group(); tail.name = 'kite-tail'; tail.position.y = -0.28 * u; group.add(tail);
  const pts = [[0, 0, 0], [0.06, -0.035, 0.04], [0.03, -0.085, 0.075], [0.1, -0.11, 0.1], [0.17, -0.075, 0.1]];
  const bow = (x, y, z, a, c) => [-1, 1].map((s) => [ball(0.027, 0, 0, 0, 1.25, 0.75, 0.5).translate(s * 0.028, 0, 0).rotateZ(a).translate(x, y, z), c])
    .concat([[ball(0.013, x, y, z + 0.01), CREAM]]);
  tail.add(still(u, [[tube(pts, 0.007), CREAM], ...bow(0.05, -0.033, 0.04, -0.6, RED), ...bow(0.038, -0.09, 0.076, 0.5, RED), ...bow(0.165, -0.078, 0.102, 0.7, RED)], 'kite-bows', { glow: 0.35 }));
  return { group, tail };
}

// the stand: origin on the ground, middle of the counter; the awning's top is at about y 1.13
export function stand(u) {
  const list = [
    [pillow(0.5, 0.25, 0.24, 0.2).translate(0, 0.125, 0), WOOD],
    [pillow(0.56, 0.05, 0.3, 0.3).translate(0, 0.27, 0.005), WOOD_DARK],
    [pillow(0.45, 0.16, 0.02, 0.2).translate(0, 0.12, 0.118), 0xcf9255],
    [G.capsule(0.022, 0.78, -0.245, 0.66, -0.13, 0), WOOD_DARK],
    [G.capsule(0.022, 0.78, 0.245, 0.66, -0.13, 0), WOOD_DARK],
    [pillow(0.56, 0.05, 0.1, 0.4).translate(0, 1.085, -0.09), WOOD_DARK],
  ];
  for (let i = 0; i < 7; i++) {                                  // striped awning with a scalloped hem
    const x = (i - 3) * 0.084, c = i % 2 ? CREAM : 0x6f8f94;
    list.push([pillow(0.09, 0.05, 0.2, 0.45).rotateX(0.36).translate(x, 1.09, -0.04), c]);
    list.push([ball(0.044, x, 1.045, 0.054, 1, 0.9, 0.4), c]);
  }
  return still(u, list, 'shop-stand', { glow: 0.25 });
}

// the price: a hanging board full of coins (many, where the child has three); origin at its middle
export function priceBoard(u) {
  const list = [
    [pillow(0.27, 0.2, 0.035, 0.25), WOOD_DARK],
    [pillow(0.245, 0.175, 0.04, 0.25).translate(0, 0, 0.003), CREAM],
  ];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) list.push(...coin(0.026, (i - 1.5) * 0.056, (row - 1) * 0.053, 0.03));
  return still(u, list, 'price-board', { glow: 0.35 });
}
