// Props for q-bookshelf-fly: walnut bookcase, brass picture lamp, rug, library ladder, the books' layout and materials.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const IN = 0.7, ROWS = [0.102, 0.324, 0.546, 0.768], BZ = -0.072, BD = 0.12;

export function bookcase(u) {
  const g = new THREE.Group(); g.name = 'bookcase';
  const side = mat.wood(u, 0x6b3d22, { along: 'y', light: 0.2 }), flat = mat.wood(u, 0x70421f, { light: 0.22 }), back = mat.wood(u, 0x2e190e, { along: 'y', light: 0.14 });
  const post = (s) => rbox(0.036, 0.94, 0.18, 0.006).translate(s * (IN / 2 + 0.018), 0.53, -0.085);
  const flute = (s, k) => rbox(0.007, 0.84, 0.008, 0.0035).translate(s * (IN / 2 + 0.018) + k * 0.009, 0.53, 0.007);
  g.add(solid(u, side, 'sides', post(-1), post(1), flute(-1, -1), flute(-1, 1), flute(1, -1), flute(1, 1)));
  g.add(solid(u, back, 'back', rbox(IN, 0.9, 0.012, 0.003).translate(0, 0.54, -0.165)));
  g.add(solid(u, flat, 'boards', ...ROWS.map((y) => rbox(IN + 0.004, 0.024, 0.17, 0.006).translate(0, y - 0.012, -0.082)),
    // plinth
    rbox(IN + 0.1, 0.06, 0.2, 0.008).translate(0, 0.03, -0.082), rbox(IN + 0.085, 0.018, 0.19, 0.008).translate(0, 0.068, -0.083),
    // cornice: stepped mouldings
    rbox(IN + 0.072, 0.03, 0.185, 0.006).translate(0, 1.003, -0.083), rbox(IN + 0.1, 0.022, 0.2, 0.01).translate(0, 1.027, -0.078), rbox(IN + 0.128, 0.022, 0.214, 0.006).translate(0, 1.048, -0.074)));
  return g;
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  const brass = mat.metal(0xc89a45), y = 1.125, z = 0.075;
  const arm = (x) => tube([[x, 1.058, -0.07], [x, 1.12, -0.05], [x, 1.155, 0.02], [x, y + 0.012, z]], 0.0065);
  g.add(solid(u, brass, 'lamp-brass', arm(-0.09), arm(0.09), G.cyl(0.026, 0.026, 0.33, 0, y, z, 0, 0, Math.PI / 2, 28),
    G.sphere(0.027, -0.165, y, z, 0.5, 1, 1), G.sphere(0.027, 0.165, y, z, 0.5, 1, 1), rbox(0.24, 0.012, 0.05, 0.004).translate(0, 1.064, -0.07)));
  const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.01 * u, 0.01 * u, 0.29 * u, 12).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4a3418 }));
  bulb.name = 'bulb'; bulb.position.set(0, (y - 0.023) * u, (z + 0.008) * u); g.add(bulb);
  g.userData.bulb = bulb.material;
  return g;
}
export function rug(u) {
  const list = [[0.66, 0x5c1d22], [0.6, 0xb8955a], [0.56, 0x6e252a], [0.4, 0x25324f], [0.36, 0x6e252a]].map(([r, c], i) => [new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2).scale(1, 1, 0.36).translate(0, i * 0.0012, 0), c]);
  return still(u, list, 'rug', { glow: 0.18 });
}
export function ladder(u) {
  const g = new THREE.Group(); g.name = 'ladder';
  const m = mat.wood(u, 0x8a5530, { along: 'y', light: 0.2 }), rail = (x, z) => G.tube([[x * 1.25, 0.012, z], [x * 0.8, 0.6, z]], 0.014);
  const rungs = [0.1, 0.23, 0.36, 0.49].map((y) => rbox(0.17 - y * 0.11, 0.022, 0.05, 0.007).translate(0, y, 0));
  g.add(solid(u, m, 'ladder-wood', rail(-0.085, 0), rail(0.085, 0), ...rungs, G.sphere(0.017, -0.068, 0.6, 0), G.sphere(0.017, 0.068, 0.6, 0)));
  return g;
}

// where every book stands: rows filled from the left, two or three leaning, one lying flat on three short ones
export function layout() {
  const books = [];
  ROWS.forEach((y, row) => {
    let x = -IN / 2 + 0.004, prev = 0.16, i = 0;
    const lean = { 0: 1, 2: 1, 3: 0 }[row] ? 0.24 + row * 0.03 : 0;
    const end = IN / 2 - 0.004;
    const push = (t, h, cx, cy, rz = 0) => books.push({ row, t, h, x: cx, y: y + cy, rz });
    if (row === 1) {                                  // three short books with one lying on them
      for (let k = 0; k < 3; k++) { const t = 0.036 - k * 0.002; push(t, 0.122, x + t / 2, 0.061); x += t + 0.001; }
      push(0.032, 0.11, x - 0.056, 0.122 + 0.016, Math.PI / 2);
      x += 0.001;
    }
    const stop = lean ? end - 0.085 : end;
    while (x < stop - 0.001) {
      const k = row * 31 + i++;
      let t = 0.03 + rand(k, 1) * 0.027; const h = 0.138 + rand(k, 2) * 0.052;
      if (stop - x - t < 0.03) t = stop - x;
      push(t, h, x + t / 2, h / 2); x += t + 0.0008; prev = h;
    }
    if (lean) {
      const t = 0.035, h = 0.165, s = Math.sin(lean), c = Math.cos(lean), bx = x + Math.min(h * s, prev * Math.tan(lean));
      push(t, h, bx + t / 2 * c - h / 2 * s, t / 2 * s + h / 2 * c, lean);
    }
  });
  const colours = [0x84252c, 0x225a40, 0x24396a, 0xc08a2c, 0xdcca9c, 0x77482a, 0x2b6a72, 0x9a3b26];
  let last = -1;
  books.forEach((b, i) => { let c = Math.floor(rand(i, 3) * colours.length); if (c === last) c = (c + 3) % colours.length; last = c; b.color = colours[c]; b.band = rand(i, 4) < 0.5 ? 0 : 1; });
  return books;
}

// matte cloth and leather that keep their colour in the dim room; U.value adds the lamp
export function litMat(color, U, key) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uLamp = U;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (vec3(.14) + vec3(.3, .2, .08) * uLamp);');
  };
  m.customProgramCacheKey = () => `lit-${key}`; return m;
}
// unit geometries: a spine one wide and one tall that bulges toward +z, and its gold lines
export const spineGeo = () => new THREE.CylinderGeometry(0.5, 0.5, 1, 18, 1, false, -Math.PI / 2, Math.PI);
export function bandGeo(ys) {
  const parts = ys.map(([y, h]) => new THREE.CylinderGeometry(0.515, 0.515, h, 18, 1, true, -1.36, 2.72).translate(0, y, 0));
  const g = new THREE.BufferGeometry(), pos = [], nor = [], idx = []; let base = 0;
  for (const p of parts) { pos.push(...p.attributes.position.array); nor.push(...p.attributes.normal.array); for (const i of p.index.array) idx.push(i + base); base += p.attributes.position.count; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
