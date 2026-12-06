// shower-column: a standing shower column seen from the side, the arm reaching forward (+z), base resting on y = 0.
// Three draw calls: silver (a thin pipe, the gooseneck arm, the collar ring, the neck), steel (the head's coned face
// and domed back), dark (the round base plate, the head's wide dark rim band and the holes on its downward face).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, h]) => [L(r), L(h)]);
  const zp = -0.17, zh = 0.19, yb = 0.94;                  // the pipe's z, the head's z, the head's flat face height
  const silver = 0xe6ebf1, face0 = 0xdfe7ef, steel = 0x7f93a8, dark = 0x2b2f35;
  // the base: a flat round plate on the floor, its edge straight, with a short collar where the pipe rises out of it
  const base = G.lathe(prof([[0.004, 0], [0.135, 0], [0.135, 0.016], [0.118, 0.022], [0.046, 0.026], [0.032, 0.04], [0.022, 0.058]]), 0, 0, L(zp), 0, 0, 0, 26);
  // the head: a wide FLAT plate facing straight down, its bright face coned up to a dark rim, a shallow back
  const face = G.lathe(prof([[0.004, 0.014], [0.05, 0.009], [0.1, 0.003], [0.132, 0], [0.148, 0.006], [0.15, 0.02]]), 0, L(yb), L(zh), 0, 0, 0, 26);
  const band = G.lathe(prof([[0.15, 0.02], [0.15, 0.05], [0.144, 0.058]]), 0, L(yb), L(zh), 0, 0, 0, 26);
  const back = G.lathe(prof([[0.144, 0.058], [0.128, 0.072], [0.088, 0.08], [0.034, 0.085], [0.008, 0.087]]), 0, L(yb), L(zh), 0, 0, 0, 26);
  // the holes on the downward face: one in the middle, then rings of seven and thirteen
  const holes = [[0, 0]].concat([7, 13].flatMap((n, ring) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + ring * 0.31, r = 0.05 + ring * 0.042;
    return [Math.cos(a) * r, Math.sin(a) * r * 0.94];
  })));
  return new THREE.Group().add(
    // 1. the silver frame: a thin pipe, one smooth gooseneck arc forward, a bright collar where it leaves the pipe
    solidProp([[G.cyl(L(0.015), L(0.015), L(0.94), 0, L(0.05 + 0.47), L(zp), 0, 0, 0, 14), silver],
      [G.tube([[0, L(0.7), L(zp)], [0, L(0.9), L(zp)], [0, L(1.01), L(zp + 0.045)], [0, L(1.062), L(zh - 0.11)], [0, L(1.062), L(zh)]], L(0.015), false, 32), silver],
      [G.torus(L(0.038), L(0.014)).rotateX(Math.PI / 2).translate(0, L(0.9), L(zp)), silver],
      [G.cyl(L(0.02), L(0.028), L(0.07), 0, L(1.032), L(zh), 0, 0, 0, 12), silver]], 0.5, { roughness: 0.2, metalness: 0.5 }),
    // 2. the head in a tone of its own: the bright coned face and the domed back over the dark band
    solidProp([[face, face0], [back, steel]], 0.45, { roughness: 0.3, metalness: 0.35 }),
    // 3. the darks: base plate, the head's wide rim band, and the nozzle holes
    solidProp([[base, dark], [band, dark], [G.torus(L(0.03), L(0.013)).rotateX(Math.PI / 2).translate(0, L(0.83), L(zp)), dark],
      ...holes.map(([hx, hz]) => [G.cyl(L(0.011), L(0.011), L(0.016), L(hx), L(yb + 0.004), L(zh + hz), 0, 0, 0, 8), dark])], 0.4)
  );
}