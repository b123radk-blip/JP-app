// Props of レストラン: the green street front with its wide window, awning, door, lantern, menu stand and box trees; the
// warm room behind it (wall, bar, kitchen hatch, tables, chairs); plates, silver covers, glasses; the rain and the wet street.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe, tube, ball } from './toy-people-kit.js';
import { mat, solid, rbox, joined, glow } from './scene-kit.js';
import { rand } from './timeline.js';

export const WIN = { x0: 0.25, x1: 1.12, y0: 0.2, y1: 0.86 };
export function front(u) {
  const g = new THREE.Group(); g.name = 'front';
  const green = mat.lacquer(0x1d5140); green.roughness = 0.5; green.emissiveIntensity = 0.2;
  const trim = mat.lacquer(0x2b6b55), brass = mat.metal(0xd9a945);
  const box = (m, w, h, x, y, z = 0, d = 0.05, r = 0.01) => g.add(solid(u, m, 'facade', rbox(w, h, d, r).translate(x, y, z)));
  box(green, 0.11, 1.12, 0.195, 0.56); box(green, 0.06, 1.12, 1.147, 0.56); box(green, 0.08, 1.12, 1.445, 0.56);
  box(green, 0.87, WIN.y0, 0.685, WIN.y0 / 2, -0.012); box(green, 1.33, 0.27, 0.815, 0.995, -0.012); box(green, 0.24, 0.05, 1.285, 0.835, -0.012);
  for (const x of [0.4, 0.685, 0.97]) { box(trim, 0.25, 0.11, x, 0.1, 0.016, 0.014, 0.006); box(green, 0.21, 0.07, x, 0.1, 0.022, 0.012, 0.005); }
  box(trim, 0.93, 0.035, 0.685, WIN.y0, 0.04, 0.07); box(trim, 0.93, 0.03, 0.685, WIN.y1, 0.02, 0.04); for (const x of [WIN.x0, WIN.x1]) box(trim, 0.028, WIN.y1 - WIN.y0, x, 0.53, 0.02, 0.04);
  box(trim, 1.34, 0.03, 0.815, 0.012, 0.035, 0.07); box(trim, 1.36, 0.05, 0.815, 1.14, 0.02, 0.09, 0.018);
  // the glass door: a wooden leaf, a warm pane, panels and a long brass handle
  box(trim, 0.21, 0.79, 1.285, 0.415, -0.02, 0.04);
  const warm = still(u, [[new THREE.PlaneGeometry(0.13, 0.42).translate(1.285, 0.53, 0.002), 0xc98a45], [lathe([[0.022, 0.652], [0.034, 0.7], [0.036, 0.746]]).translate(1.147, 0, 0.09), 0xffd27a]], 'warm-glass', { glow: 1 }); g.add(warm);
  for (const [w, h, x, y] of [[0.012, 0.42, 1.285, 0.53], [0.13, 0.012, 1.285, 0.6], [0.14, 0.012, 1.285, 0.32], [0.14, 0.012, 1.285, 0.742]]) box(green, w, h, x, y, 0.008, 0.012, 0.004);
  box(green, 0.14, 0.18, 1.285, 0.17, 0.004, 0.014);
  g.add(solid(u, brass, 'handle', tube([[1.218, 0.35, 0.01], [1.218, 0.37, 0.035], [1.218, 0.49, 0.035], [1.218, 0.51, 0.01]], 0.008)));
  // the lantern beside the door
  const iron = brass;
  g.add(solid(u, iron, 'lamp-iron', tube([[1.147, 0.8, 0.02], [1.147, 0.815, 0.08], [1.147, 0.775, 0.09]], 0.006), lathe([[0.001, 0.79], [0.045, 0.755], [0.04, 0.745]]).translate(1.147, 0, 0.09), lathe([[0.03, 0.65], [0.02, 0.635], [0.001, 0.63]]).translate(1.147, 0, 0.09)));
    // the striped awning with a scalloped hem
  const red = [0xa83a30, 0xeadfc6], stripes = [], n = 13, w = 0.96 / n;
  for (let i = 0; i < n; i++) {
    const x = 0.205 + (i + 0.5) * w, c = red[i % 2], pos = [], idx = [];
    for (let j = 0; j <= 6; j++) { const k = j / 6, y = 1.035 - 0.12 * k ** 1.5, z = 0.015 + 0.17 * k; pos.push(x - w / 2, y, z, x + w / 2, y, z); if (j) { const a = (j - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setIndex(idx); s.computeVertexNormals(); s.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    stripes.push([s, c]);
    const hem = new THREE.Shape(); hem.moveTo(-w / 2, 0); hem.lineTo(w / 2, 0); hem.lineTo(w / 2, -0.02); hem.absarc(0, -0.02, w / 2, 0, Math.PI, true); hem.lineTo(-w / 2, 0);
    stripes.push([new THREE.ShapeGeometry(hem, 8).translate(x, 0.917, 0.187), c]);
  }
    // box trees and the menu stand (a framed card, a few plain lines' worth of nothing)
  const leaves = [], pots = [];
  for (const [x, s] of [[0.215, 1], [1.43, 0.9]]) {
    pots.push([lathe([[0.001, 0], [0.042, 0], [0.058, 0.1], [0.064, 0.105], [0.064, 0.118], [0.001, 0.112]]).translate(x, 0, 0.17), 0xa4573a], [G.cyl(0.008, 0.01, 0.06, x, 0.14, 0.17), 0x5a3c26]);
    for (let i = 0; i < 30; i++) { const a = rand(i, 3) * 6.28, b = Math.acos(rand(i, 4) * 2 - 1), r = 0.062 * s; leaves.push([ball(0.025, x + r * Math.sin(b) * Math.cos(a), 0.215 + r * Math.cos(b), 0.17 + r * Math.sin(b) * Math.sin(a), 1, 0.8, 1, 7), [0x3f7a3a, 0x2f6030, 0x54904a][i % 3]]); }
    leaves.push([ball(0.064 * s, x, 0.215, 0.17), 0x2c5a2c]);
  }
  const street2 = still(u, [...stripes, ...pots, ...leaves, [tube([[1.19, 0, 0.19], [1.215, 0.2, 0.17]], 0.007), 0x7a5230], [tube([[1.34, 0, 0.19], [1.315, 0.2, 0.17]], 0.007), 0x7a5230], [rbox(0.15, 0.19, 0.022, 0.008).translate(1.265, 0.24, 0.18), 0x8a5c34], [rbox(0.118, 0.155, 0.006, 0.002).translate(1.265, 0.24, 0.193), 0xf0e6cd],
    [G.torus(0.018, 0.0035, Math.PI * 2, 1.265, 0.283, 0.198, 0), 0xa83a30], ...[0.245, 0.222, 0.199].map((y, i) => [rbox(0.07 - i * 0.012, 0.006, 0.003, 0.001).translate(1.265, y, 0.197), 0x8a7a62])], 'awning-trees-stand', { glow: 0.25 }); street2.material.side = THREE.DoubleSide; g.add(street2);
  g.children.forEach((m) => { m.updateMatrix(); });
  return joined(g);
}

// the room, in its own units (the scene scales it): floor y = 0, back wall at z = -0.56, a hatch to the kitchen
export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const wall = mat.plaster(u, 0xd99a5c), wood = mat.wood(u, 0x6e3f22);
  wall.emissiveIntensity = 0.42;
  const box = (m, w, h, x, y, z, d = 0.04) => g.add(solid(u, m, 'room-part', rbox(w, h, d, 0.01).translate(x, y, z)));
  const Z = -0.56, hx0 = 1.37, hx1 = 1.73, hy0 = 0.73, hy1 = 1.17;
  box(wall, hx0 - 0.35, 1.3, (hx0 + 0.35) / 2, 0.65, Z); box(wall, 0.18, 1.3, hx1 + 0.09, 0.65, Z); box(wall, hx1 - hx0, hy0, (hx0 + hx1) / 2, hy0 / 2, Z); box(wall, hx1 - hx0, 0.3, (hx0 + hx1) / 2, hy1 + 0.15, Z);
  for (const [w, h, x, y] of [[0.42, 0.035, 1.55, hy0], [0.4, 0.025, 1.55, hy1], [0.025, 0.46, hx0, 0.95], [0.025, 0.46, hx1, 0.95]]) box(wood, w, h, x, y, Z + 0.035, 0.06);
  box(wood, 1.5, 0.3, 1.13, 0.15, Z + 0.03, 0.03); box(wood, 1.5, 0.035, 1.13, 0.32, Z + 0.05, 0.05); box(wood, 1.5, 0.03, 1.13, -0.015, -0.3, 0.56);
  // the bar: two shelves of bottles
  const bottles = [], cols = [0x2e6a42, 0x8a2a2a, 0xc48a2c, 0x2a4a6a, 0xd8cfae];
  for (const [s, y] of [[0, 0.66], [1, 0.9]]) {
    box(wood, 0.58, 0.022, 0.7, y, Z + 0.06, 0.09);
    for (let i = 0; i < 8; i++) { const h = 0.11 + 0.04 * rand(i, s), x = 0.46 + i * 0.068; bottles.push([lathe([[0.001, 0], [0.022, 0.002], [0.022, h * 0.62], [0.008, h * 0.76], [0.008, h], [0.001, h]], 1, 12).translate(x, y + 0.012, Z + 0.07), cols[(i * 2 + s) % 5]]); }
  }
  bottles.push([lathe([[0.001, 0], [0.065, 0.004], [0.068, 0.07], [0.074, 0.075], [0.066, 0.078], [0.001, 0.07]]).translate(1.66, 0.75, -0.54), 0xb8763c], [new THREE.PlaneGeometry(0.6, 0.7).translate(1.54, 0.93, -0.86), 0x8fa8a6]);
  g.add(still(u, bottles, 'bar-bottles', { glow: 0.45, roughness: 0.25 }));
  return joined(g);
}
export const linen = () => new THREE.MeshStandardMaterial({ color: 0xf6f0e4, emissive: 0xf6f0e4, emissiveIntensity: 0.16, roughness: 0.9 });
export function diningTables(u, m, list, extra) {      // [[x, z, width, height, depth]]
  const g = new THREE.Group(), wood = [...extra]; g.name = 'dining-tables'; m.side = THREE.DoubleSide;
  for (const [x, z, w, h, d] of list) {
    g.add(solid(u, m, 'cloth', rbox(w, 0.022, d, 0.01).translate(x, h - 0.011, z), lathe([[w * 0.52, h - 0.11], [w * 0.5, h - 0.015]], (d + 0.015) / w / 1.04, 48).translate(x, 0, z)));
    wood.push([G.cyl(0.022, 0.028, h - 0.05, x, (h - 0.05) / 2, z), 0x4a2a18], [lathe([[0.001, 0.022], [0.09, 0.008], [0.092, 0], [0.001, 0]]).translate(x, 0, z), 0x4a2a18]);
  }
  g.add(still(u, wood, 'legs-and-candle', { glow: 0.35 }));
  return joined(g);
}
export function chairs(u, list) {                 // [[x, z, side]]: side -1 the back is to the left, +1 to the right
  const all = [];
  for (const [x0, z0, side] of list) {
  const c = [];
  c.push([rbox(0.17, 0.03, 0.17, 0.012).translate(0, 0.185, 0), 0x8a4a2a]);
  for (const x of [-0.065, 0.065]) for (const z of [-0.065, 0.065]) c.push([G.cyl(0.011, 0.009, 0.19, x, 0.095, z), 0x4a2a18]);
  for (const z of [-0.065, 0.065]) c.push([G.cyl(0.012, 0.012, 0.26, side * 0.078, 0.31, z), 0x4a2a18]);
  c.push([rbox(0.028, 0.07, 0.17, 0.012).translate(side * 0.08, 0.42, 0), 0x6e3a20], [rbox(0.02, 0.035, 0.15, 0.008).translate(side * 0.078, 0.32, 0), 0x6e3a20]);
  all.push(...c.map(([g, col]) => [g.translate(x0, 0, z0), col]));
  }
  return still(u, all, 'chairs', { glow: 0.28 });
}
export function plate(u) {
  const c = [[lathe([[0.001, 0.004], [0.055, 0.006], [0.074, 0.016], [0.077, 0.013], [0.055, 0], [0.001, 0]]), 0xfbf8f0],
    [pillow(0.066, 0.04, 0.05, 0.8).translate(-0.008, 0.024, 0.002), 0xc7752a], [pillow(0.035, 0.02, 0.02, 0.9).rotateY(0.6).translate(0.022, 0.018, 0.022), 0xd98a32]];
  for (let i = 0; i < 6; i++) c.push([ball(0.011, 0.028 + 0.016 * Math.cos(i * 2.1), 0.017 + (i % 2) * 0.007, -0.01 + 0.016 * Math.sin(i * 2.1), 1, 1, 1, 9), 0x4f9a36]);
  for (const [x, z] of [[-0.036, 0.024], [-0.014, 0.034], [0.042, 0.006]]) c.push([ball(0.012, x, 0.019, z, 1, 1, 1, 10), 0xd0342c]);
  return still(u, c, 'plate', { glow: 0.42, roughness: 0.4 });
}
export function cloche(u) {
  const silver = mat.metal(0xc9d0da); silver.roughness = 0.2; silver.emissiveIntensity = 0.22; silver.side = THREE.DoubleSide;
  return solid(u, silver, 'cloche', lathe([[0.078, 0.012], [0.079, 0.018], [0.072, 0.022], [0.068, 0.045], [0.052, 0.068], [0.028, 0.082], [0.001, 0.086]]), G.cyl(0.006, 0.008, 0.018, 0, 0.092, 0), new THREE.SphereGeometry(0.014, 14, 10).translate(0, 0.108, 0));
}
// wine glasses (origin at the foot) and forks with a morsel, as parts for many()
export const glassParts = () => [[lathe([[0.001, 0.056], [0.022, 0.064], [0.03, 0.084], [0.001, 0.086]], 1, 20), 0xa20f2c], [new THREE.TorusGeometry(0.028, 0.0022, 6, 28).rotateX(Math.PI / 2).translate(0, 0.125, 0), 0xfff4dc], [new THREE.TorusGeometry(0.031, 0.0014, 5, 28).rotateX(Math.PI / 2).translate(0, 0.09, 0), 0xbfd0dc],
  [G.tube([[0.028, 0.125, 0], [0.033, 0.085, 0], [0.022, 0.062, 0], [0.004, 0.05, 0]], 0.0016), 0xe8f2f8], [G.tube([[-0.028, 0.125, 0], [-0.033, 0.085, 0], [-0.022, 0.062, 0], [-0.004, 0.05, 0]], 0.0016), 0xe8f2f8], [lathe([[0.001, 0.004], [0.028, 0.002], [0.005, 0.01], [0.004, 0.056]], 1, 12), 0xcfdde8]];
export const forkParts = () => [[G.capsule(0.005, 0.07, 0, 0.02, 0, 0), 0xe4e8ee], ...[-0.009, 0, 0.009].map((x) => [G.capsule(0.0028, 0.022, x, 0.072, 0, 0), 0xe4e8ee]), [pillow(0.022, 0.02, 0.018, 0.7).translate(0, 0.088, 0), 0xc7752a]];

// the wet street: a dark, shining pavement with the window's light lying in it in broken strokes
export function street(u) {
  const g = new THREE.Group(); g.name = 'street';
  const wet = new THREE.MeshPhysicalMaterial({ color: 0x1b2333, emissive: 0x101a2c, roughness: 0.18, clearcoat: 1 });
  g.add(solid(u, wet, 'pavement', rbox(1.34, 0.04, 0.42, 0.012).translate(0.815, -0.02, 0.21)));
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3 * u, 0.4 * u).rotateX(-Math.PI / 2).translate(0.815 * u, 0.002 * u, 0.21 * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float ph; void main(){ float x = .165 + q.x * 1.3, d = 1. - q.y, A = ph * 6.2831853;
      x += .008 * sin(d * 60. - A * 6.) + .005 * sin(d * 137. + A * 9. + x * 20.);
      float w = smoothstep(.23, .3, x) * smoothstep(1.14, 1.07, x), door = exp(-pow((x - 1.285) / .045, 2.));
      float l = (w * (.75 + .25 * sin(x * 47.)) + door * .8) * (.55 + .45 * sin(d * 85. + sin(x * 33.) * 2. - A * 4.)) * (1. - d * .75);
      gl_FragColor = vec4(vec3(1., .62, .26) * l * .75 + vec3(.12, .18, .32) * pow(max(0., sin(x * 19. + 2.)), 8.) * .5, 1.);
      #include <colorspace_fragment>
    }` }));
  m.name = 'reflections'; m.renderOrder = 2; g.add(m);
  g.set = (ph) => { U.ph.value = ph; };
  return g;
}
export const halo = (u, x, y, z, w, h, color, k) => { const s = glow(u, { color, w, h }); s.position.set(x * u, y * u, z * u); s.set(k); return s; };
