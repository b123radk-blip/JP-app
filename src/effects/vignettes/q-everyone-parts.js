// Pieces of the "everyone" scene (q-everyone.js): a round patch of lawn with flowers, and a butterfly.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { many } from '../pieces/kit-things.js';

export const TOP = 0.045, HILL = 0.24;                      // the lawn's top, where feet stand, and the hill's (u)

// the little hill behind: [radius, height] from its middle; it is 0.8 as deep as it is wide
const MOUND = [[0, HILL], [0.14, HILL], [0.26, 0.232], [0.37, 0.18], [0.46, 0.09], [0.5, 0]], MID = [1.27, -1.05], FLAT = 0.8;
// how high the ground is at (x, z), in u
export function ground(x, z) {
  const r = Math.hypot(x - MID[0], (z - MID[1]) / FLAT);
  for (let i = 1; i < MOUND.length; i++) if (r <= MOUND[i][0]) { const [a, b] = [MOUND[i - 1], MOUND[i]]; return Math.max(TOP, a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0])); }
  return TOP;
}

// a soft cushion of grass under all of them (nothing below y 0: the meaning label sits there), with daisies
export function lawn(u) {
  const oval = (x, z, rx, rz, h, c) => [G.lathe([[0, 0], [0.94, 0], [1, 0.45], [0.95, 0.88], [0.86, 1], [0, 1]], 0, 0, 0, 0, 0, 0, 56).scale(rx, h, rz).translate(x, 0, z), c];
  const list = [oval(0.84, -0.02, 0.7, 0.24, TOP, 0x5fbe55), oval(0.99, -0.45, 0.36, 0.45, TOP * 0.94, 0x55b04e),
    // the little hill at the back: a flat crown to stand on
    [G.lathe([[0, 0], ...[...MOUND].reverse()], 0, 0, 0, 0, 0, 0, 56).scale(1, 1, FLAT).translate(MID[0], 0, MID[1]), 0x4aa446]];
  const daisy = (x, z, c) => {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; list.push([G.sphere(0.014, x + 0.017 * Math.cos(a), TOP + 0.006, z + 0.017 * Math.sin(a), 1, 0.45, 1), c]); }
    list.push([G.sphere(0.01, x, TOP + 0.012, z), 0xffc52e]);
  };
  [[0.22, 0.09, 0xffffff], [0.47, 0.17, 0xff9ab8], [0.74, 0.19, 0xffffff], [1.02, 0.18, 0xfff0a0], [1.27, 0.17, 0xffffff], [1.45, 0.07, 0xff9ab8],
    [0.74, -0.52, 0xffffff], [1.2, -0.56, 0xff9ab8]].forEach(([x, z, c]) => daisy(x, z, c));
  for (const [g] of list) g.scale(u, u, u);
  const m = solidProp(list, 0.22, { roughness: 0.85 }); m.name = 'lawn'; return m;
}

// a butterfly facing the viewer: two wings that fold and open. flap(a): a = how far the wings are folded (radians)
export function butterfly(u) {
  const group = new THREE.Group(); group.name = 'butterfly'; group.userData.flies = true;
  const oval = (x, y, rx, ry, c, z = 0) => [G.sphere(1).scale(rx * u, ry * u, 0.006 * u).translate(x * u, y * u, z * u), c];
  const wing = many([
    oval(0.05, 0.027, 0.052, 0.042, 0xff8a1e), oval(0.037, -0.03, 0.036, 0.03, 0xffb52e),
    oval(0.062, 0.035, 0.018, 0.016, 0xfff4c0, 0.004), oval(0.042, -0.033, 0.012, 0.011, 0xfff4c0, 0.004),
  ], 2, 0.45);
  const body = solidProp([
    [G.capsule(0.011 * u, 0.06 * u), 0x3a2418], [G.sphere(0.017 * u, 0, 0.05 * u, 0), 0x3a2418],
    ...[-1, 1].flatMap((s) => [[G.poly([[0, 0.055 * u], [s * 0.028 * u, 0.098 * u]], 0.003 * u), 0x3a2418], [G.sphere(0.007 * u, s * 0.028 * u, 0.098 * u, 0), 0x3a2418]]),
  ], 0.2);
  group.add(wing, body);
  const flap = (a) => {
    wing.set(0, 0, 0, 0, 1, 0, -a); wing.set(1, 0, 0, 0, 1, 0, Math.PI + a); wing.commit();
  };
  flap(0.3);
  return { group, flap };
}
