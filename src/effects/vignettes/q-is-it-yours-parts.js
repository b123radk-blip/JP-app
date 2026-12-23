// Props of あなた: the wet street (pavement, shop fronts, blurred lights, lamp), the furled red umbrella, the man's hat
// and raincoat skirt, rain.
import * as THREE from 'three';
import { G, still, pillow, ball, tube, mat, solid, rbox } from './q-little-sister-parts.js';

// many soft coloured discs as one additive mesh: [x, y, z, w, h, colour, strength]
export function lights(u, list, name) {
  const geos = list.map(([x, y, z, w, h, c, k, flat]) => {
    const g = new THREE.PlaneGeometry(w * u, h * u); if (flat) g.rotateX(-Math.PI / 2 + 0.17);
    g.translate(x * u, y * u, z * u);
    const col = new THREE.Color(c).multiplyScalar(k), a = new Float32Array(12);
    for (let i = 0; i < 4; i++) col.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  });
  const pos = [], uv = [], col = [], idx = [];
  geos.forEach((g, n) => { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); col.push(...g.attributes.color.array); idx.push(...Array.from(g.index.array, (i) => i + 4 * n)); });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 color; varying vec2 q; varying vec3 c; void main(){ q = uv; c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 q; varying vec3 c; void main(){ float r = length(q - .5) * 2.; float a = (1. - smoothstep(.55, 1., r)) * (.75 + .25 * smoothstep(.3, .75, r)); gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}' }));
  m.name = name; m.renderOrder = 2; m.userData.flies = true;
  return m;
}

export function street(u) {
  const g = new THREE.Group(); g.name = 'street';
  const wet = new THREE.MeshStandardMaterial({ color: 0x252c3c, roughness: 0.18, metalness: 0.45, emissive: 0x0d1220 });
  const slabs = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) slabs.push(rbox(0.238, 0.03, 0.218, 0.006).translate(0.34 + i * 0.242 + (j % 2) * 0.05, -0.015, -0.22 + j * 0.222));
  const ground = solid(u, wet, 'pavement', ...slabs); ground.rotation.x = 0.17; g.add(ground);
  g.add(solid(u, mat.plaster(u, 0x2b2f45), 'shop-wall', rbox(0.66, 1.0, 0.04, 0.01).translate(0.74, 0.5, -0.4), rbox(0.3, 1.14, 0.04, 0.01).translate(1.25, 0.57, -0.42)));
  g.add(still(u, [
    [rbox(0.33, 0.33, 0.012, 0.004).translate(0.7, 0.45, -0.374), 0xd99a48], [rbox(0.012, 0.33, 0.012, 0.003).translate(0.7, 0.45, -0.364), 0x2a1d1a], [rbox(0.33, 0.012, 0.012, 0.003).translate(0.7, 0.52, -0.364), 0x2a1d1a],
    [rbox(0.37, 0.025, 0.04, 0.008).translate(0.7, 0.27, -0.37), 0x3a2a28], [pillow(0.44, 0.07, 0.1, 0.3).translate(0.7, 0.66, -0.35), 0x2f5b5c],
    [rbox(0.09, 0.12, 0.012, 0.004).translate(1.23, 0.82, -0.393), 0xe8b868], [rbox(0.09, 0.12, 0.012, 0.004).translate(1.23, 0.58, -0.393), 0x55708f],
  ], 'shop-windows', { glow: 0.55 }));
  g.add(solid(u, mat.metal(0x2c3138), 'lamp-post', G.cyl(0.014, 0.02, 0.98, 1.36, 0.49, -0.2), G.cyl(0.035, 0.04, 0.05, 1.36, 0.025, -0.2), G.cyl(0.05, 0.025, 0.035, 1.36, 1.075, -0.2)));
  g.add(still(u, [[ball(0.038, 1.36, 1.02, -0.2), 0xffe3a6]], 'lamp', { glow: 1 }));
  const L = [];
  const C = [0xffb45a, 0xff6a5a, 0x5ab8ff, 0xffe09a, 0x7affc8];
  [[0.4, 0.88, 0.13, 0], [0.55, 1.04, 0.08, 2], [0.82, 0.93, 0.11, 1], [0.98, 1.08, 0.07, 3], [1.1, 0.86, 0.14, 4], [0.37, 0.66, 0.07, 1], [0.66, 0.84, 0.06, 3], [1.47, 0.72, 0.1, 2], [1.14, 1.13, 0.09, 0]]
    .forEach(([x, y, d, c]) => L.push([x, y, -0.34, d, d, C[c], 0.62]));
  L.push([1.36, 1.02, -0.17, 0.34, 0.34, 0xffcc77, 0.45]);
  // reflections drawn out toward us on the wet stone
  [[0.45, 0, 0.09], [0.7, 0, 0.3], [1.0, 1, 0.07], [1.12, 4, 0.08], [1.34, 3, 0.11], [0.56, 2, 0.05]].forEach(([x, c, w]) => L.push([x, 0.012, 0.02, w, 0.66, C[c], 0.42, true]));
  g.add(lights(u, L, 'bokeh'));
  return g;
}

// a furled umbrella along +x: crook handle, shaft, folded red canopy, ferrule. The origin is where the hand holds it.
export function umbrella(u) {
  const g = new THREE.Group(); g.name = 'umbrella';
  const can = new THREE.LatheGeometry([[0.008, 0], [0.03, 0.012], [0.052, 0.07], [0.047, 0.17], [0.03, 0.27], [0.012, 0.34], [0.005, 0.36]].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  const p = can.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), f = 1 + 0.2 * Math.abs(Math.sin(4 * a + y * 7)) - 0.1; p.setXYZ(i, p.getX(i) * f, y, p.getZ(i) * f); }
  can.computeVertexNormals(); can.rotateZ(-Math.PI / 2).translate(0.04, 0, 0).scale(u, u, u);
  const red = new THREE.Mesh(can, new THREE.MeshPhysicalMaterial({ color: 0xd4141e, emissive: 0xd4141e, emissiveIntensity: 0.3, roughness: 0.35, clearcoat: 0.8 })); red.name = 'canopy';
  g.add(red, still(u, [
    [tube([[0.06, 0, 0], [-0.04, 0, 0], [-0.1, 0, 0]], 0.009, 12), 0xc9ced6],
    [tube([[-0.07, 0, 0], [-0.12, 0, 0], [-0.152, 0.012, 0], [-0.155, 0.045, 0], [-0.13, 0.064, 0], [-0.103, 0.05, 0]], 0.0155, 32), 0xc98a48], [ball(0.016, -0.103, 0.05, 0), 0xc98a48],
    [G.cyl(0.015, 0.015, 0.014, -0.075, 0, 0, 0, 0, Math.PI / 2), 0xf0c65a], [G.cyl(0.002, 0.007, 0.06, 0.425, 0, 0, 0, 0, Math.PI / 2), 0xd8dde4],
    [new THREE.TorusGeometry(0.052, 0.007, 6, 28).rotateY(Math.PI / 2).translate(0.15, 0, 0), 0x8e0d14], [ball(0.009, 0.15, 0.028, 0.048), 0xf0c65a],
  ], 'umbrella-metal', { glow: 0.45 }));
  return g;
}

export function hat(u, t) {
  const R = t.dims.headR / u, y = t.dims.headY / u + R * 0.58;
  const m = still(u, [
    [G.lathe([[0.001, 0], [R * 1.5, 0], [R * 1.55, 0.012], [R * 1.45, 0.014], [R * 0.95, 0.01]], 0, 0, 0), 0x4a3b2c],
    [G.lathe([[R * 0.98, 0.008], [R * 0.92, R * 0.55], [R * 0.75, R * 0.8], [R * 0.35, R * 0.74], [0.001, R * 0.72]], 0, 0, 0), 0x55442f],
    [G.cyl(R * 0.975, R * 1.0, 0.026, 0, 0.026, 0), 0x241c17],
  ], 'hat');
  m.position.y = y * u; m.rotation.x = -0.16; t.head.add(m);
}
// the lower part of the raincoat, the belt and collar; on the torso (origin at the hips)
export function raincoat(u, color) {
  const g = new THREE.Group(); g.name = 'raincoat';
  const geo = new THREE.LatheGeometry([[0.14, -0.17], [0.12, -0.08], [0.095, 0.01], [0.09, 0.06]].map(([r, y]) => new THREE.Vector2(r, y)), 40, 0.14, Math.PI * 2 - 0.28).scale(u, u, 0.8 * u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.22, roughness: 0.55, side: THREE.DoubleSide })); m.name = 'coat-tails';
  g.add(m, still(u, [
    [G.cyl(0.096, 0.096, 0.028, 0, 0.04, 0).scale(1, 1, 0.82), 0x7a5a30], [rbox(0.03, 0.032, 0.012, 0.003).translate(0, 0.04, 0.08), 0xe0b44c],
    ...[0.09, 0.13, 0.17].map((y) => [ball(0.009, 0.022, y, 0.087), 0x3a2a1a]),
  ], 'belt'));
  return g;
}
