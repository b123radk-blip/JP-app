// Props of q-last-year-tree: the garden shown on both leaves (sky, house wall, fence, bench, grass), the white photo
// border, the old-photograph tint, the blossom tree, the sapling, the man's straw hat, spade and watering can.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { many } from '../pieces/kit-things.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

const box = (w, h, d, x, y, z, c, r = 0.004) => [rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 1).translate(x, y, z), c];

// sky, far hills and sun behind the garden (width 0.58, height 0.84)
function backdrop(u) {
  const g = new THREE.PlaneGeometry(0.58, 0.84, 1, 16).translate(0, 0.42, -0.125), p = g.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.set(0xd9f0fb).lerp(new THREE.Color(0x4f9fe0), Math.min(1, Math.max(0, (p.getY(i) - 0.2) / 0.6))); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, roughness: 1 }));
  m.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;'); };
  m.material.vertexColors = true; m.material.customProgramCacheKey = () => 'year-sky'; m.name = 'sky';
  return m;
}

export function garden(u) {
  const g = new THREE.Group(); g.name = 'garden'; g.add(backdrop(u));
  const hill = (x, r, sy, c, z) => [new THREE.CircleGeometry(r, 48, 0, Math.PI).scale(1, sy, 1).translate(x, 0.17, z), c];
  const far = [hill(0.13, 0.15, 0.85, 0x8cbf86, -0.119), hill(-0.04, 0.13, 0.7, 0xa6cf9c, -0.122)];
  [[0.19, 0.71], [0.215, 0.722], [0.165, 0.715], [-0.21, 0.76], [-0.18, 0.77]].forEach(([x, y]) => far.push([ball(0.028, x, y, -0.118, 1.2, 0.85, 0.15), 0xffffff]));
  g.add(still(u, far, 'far', { glow: 0.45 }));
  const list = [];
  // the house wall with its window and tiled eave
  list.push(box(0.19, 0.5, 0.03, -0.19, 0.25, -0.1, 0xeedfbe), box(0.19, 0.075, 0.036, -0.19, 0.037, -0.098, 0x8a7a68));
  list.push(box(0.105, 0.12, 0.012, -0.195, 0.3, -0.082, 0x7a4a2c), box(0.088, 0.102, 0.006, -0.195, 0.3, -0.075, 0x6f9ab8), box(0.007, 0.104, 0.008, -0.195, 0.3, -0.071, 0x7a4a2c), box(0.09, 0.007, 0.008, -0.195, 0.3, -0.071, 0x7a4a2c), box(0.125, 0.014, 0.03, -0.195, 0.232, -0.075, 0x9a6a40));
  list.push(box(0.215, 0.028, 0.075, -0.183, 0.512, -0.09, 0x3d4a66, 0.012));
  for (let i = 0; i < 8; i++) list.push([G.capsule(0.013, 0.04, 0, 0, 0).rotateX(1.25).translate(-0.275 + i * 0.027, 0.534, -0.088), 0x55668a]);
  // picket fence
  for (let i = 0; i < 9; i++) { const x = -0.072 + i * 0.042; list.push(box(0.024, 0.17, 0.012, x, 0.085, -0.092, 0xf4efe2), [ball(0.012, x, 0.17, -0.092, 1, 1, 0.5), 0xf4efe2]); }
  list.push(box(0.37, 0.016, 0.01, 0.095, 0.05, -0.1, 0xd8d0c0), box(0.37, 0.016, 0.01, 0.095, 0.135, -0.1, 0xd8d0c0));
  // bench
  for (const z of [-0.048, -0.02, 0.008]) list.push(box(0.21, 0.013, 0.024, 0.145, 0.108, z, 0xa8462e));
  for (const y of [0.155, 0.19]) list.push(box(0.21, 0.024, 0.012, 0.145, y, -0.066, 0xa8462e));
  for (const x of [0.055, 0.235]) list.push(box(0.016, 0.105, 0.016, x, 0.052, 0.004, 0x33363e), box(0.016, 0.21, 0.016, x, 0.105, -0.062, 0x33363e), box(0.016, 0.012, 0.075, x, 0.096, -0.028, 0x33363e));
  // grass and stepping stones
  list.push(box(0.575, 0.04, 0.27, 0, -0.02, 0.015, 0x6ea84a, 0.01));
  for (let i = 0; i < 46; i++) { const x = -0.27 + ((i * 0.6180339) % 1) * 0.54, z = -0.075 + ((i * 0.381) % 1) * 0.21; list.push([tube([[x, 0, z], [x + 0.005, 0.016 + 0.008 * (i % 3), z]], 0.0028, 3), i % 2 ? 0x86bf58 : 0x5a9440]); }
  for (const [x, z] of [[-0.2, 0.08], [-0.235, 0.02], [0.23, 0.1]]) list.push([ball(0.026, x, 0.001, z, 1.2, 0.2, 0.9), 0xb8b0a4]);
  g.add(still(u, list, 'home', { glow: 0.3 }));
  return g;
}

// the album leaf behind a picture; a white photo border with black corners for the old one
export function leaf(u, old) {
  const list = [box(0.6, 0.875, 0.014, 0, 0.415, -0.142, old ? 0xf6f1e4 : 0x2f4a42, 0.006)];
  const c = old ? 0xf8f4e8 : 0x2f4a42, t = old ? 0.03 : 0.014;
  list.push(box(0.6, t, 0.02, 0, 0.845 - t / 2 + 0.012, -0.11, c), box(t, 0.875, 0.02, -0.3 + t / 2, 0.415, -0.11, c), box(t, 0.875, 0.02, 0.3 - t / 2, 0.415, -0.11, c));
  list.push(box(0.6, old ? 0.045 : 0.018, 0.02, 0, -0.033, 0.155, c));
  if (old) for (const [sx, y, a] of [[-1, 0.835, 0], [1, 0.835, -Math.PI / 2], [-1, -0.03, Math.PI / 2], [1, -0.03, Math.PI]]) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.065, 0); s.lineTo(0, -0.065); s.closePath();
    list.push([G.slab(s, 0.006, 0.002).rotateZ(a).translate(sx * 0.297, y, y < 0 ? 0.17 : -0.094), 0x3a2a22]);
  }
  return still(u, list, 'leaf', { glow: old ? 0.4 : 0.25 });
}

// turn everything under `root` into an old brown photograph, with a little fixed grain
export function sepia(root) {
  root.traverse((o) => {
    const m = o.material; if (!m || !m.isMeshStandardMaterial || m.userData.sepia) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.userData.sepia = true;
    m.onBeforeCompile = (s, r) => {
      before.call(m, s, r);
      s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { float l = dot(gl_FragColor.rgb, vec3(.299, .587, .114)); l = clamp((l - .5) * .86 + .53, 0., 1.);
          vec3 tone = mix(vec3(.17, .09, .04), vec3(.66, .47, .28), smoothstep(0., .6, l)); tone = mix(tone, vec3(.94, .84, .64), smoothstep(.55, 1., l));
          tone += .055 * (fract(sin(dot(floor(gl_FragCoord.xy * .7), vec2(12.99, 78.23))) * 43758.5) - .5); gl_FragColor.rgb = tone; }`);
    };
    m.customProgramCacheKey = () => `${key}-sepia`;
  });
}

// a young cherry: trunk, boughs, and a crown of many five-petal blossoms. Origin at its foot.
export function blossomTree(u, rand) {
  const g = new THREE.Group(); g.name = 'tree';
  const bark = 0x6a4232;
  g.add(still(u, [
    [lathe([[0.048, 0], [0.03, 0.03], [0.023, 0.12], [0.019, 0.27], [0.015, 0.4], [0, 0.42]]), bark],
    [tube([[0, 0.27, 0], [-0.06, 0.4, 0.005], [-0.14, 0.5, 0.01], [-0.17, 0.58, 0]], 0.011), bark], [tube([[0, 0.33, 0], [0.06, 0.47, 0], [0.13, 0.54, 0.01], [0.17, 0.62, 0]], 0.011), bark],
    [tube([[0, 0.39, 0], [-0.02, 0.52, 0], [-0.04, 0.66, 0]], 0.01), bark], [tube([[0.005, 0.38, 0], [0.04, 0.56, 0.01], [0.075, 0.7, 0]], 0.008), bark],
  ], 'trunk'));
  const crown = new THREE.Group(); crown.name = 'crown'; crown.position.y = 0.4 * u; g.add(crown);
  const C = [[-0.165, 0.55, 0.085], [-0.09, 0.65, 0.1], [0.015, 0.71, 0.105], [0.11, 0.66, 0.095], [0.175, 0.57, 0.075], [-0.035, 0.56, 0.095], [0.075, 0.545, 0.075], [-0.11, 0.49, 0.055]];
  crown.add(still(u, C.map(([x, y, r], i) => [ball(r * 0.66, x, y - 0.4, -0.012 * (i % 3), 1, 0.85, 0.6), 0xe58aa8]), 'puffs', { glow: 0.38 }));
  const s = new THREE.Shape(), R = 0.019;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2, P = (d, r) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
    if (!i) s.moveTo(...P(-0.63, R * 0.4));
    s.bezierCurveTo(...P(-0.62, R * 1.1), ...P(-0.3, R * 1.28), ...P(0, R * 0.98)); s.bezierCurveTo(...P(0.3, R * 1.28), ...P(0.62, R * 1.1), ...P(0.63, R * 0.4));
  }
  const petals = new THREE.ShapeGeometry(s, 3).scale(u, u, u);
  const N = 380, flowers = [0xffc4d8, 0xffdbe8].map((c, n) => { const m = many([[petals.clone(), c], [ball(R * 0.25, 0, 0, 0.002, 1, 1, 0.5, 6).scale(u, u, u), 0xd85a80]], N / 2, 0.5); m.name = `blossom-${n}`; crown.add(m); return m; });
  const at = [];
  for (let i = 0; i < N; i++) {
    const [x, y, r] = C[i % C.length], a = rand(i, 1) * Math.PI * 2, q = Math.sqrt(rand(i, 2)) * 1.02;
    at.push([x + Math.cos(a) * r * q, y - 0.4 + Math.sin(a) * r * q * 0.88, r * 0.62 * Math.sqrt(Math.max(0, 1 - q * q * 0.9)) + 0.006 * rand(i, 3), 0.72 + 0.45 * rand(i, 4), rand(i, 5) * 6.3]);
  }
  // wind 0..1 shakes the crown; phase in seconds
  function rustle(wind, v) {
    crown.rotation.z = -0.05 * wind * (1 + 0.6 * Math.sin(v * 5.5)); crown.position.x = 0.008 * u * wind * Math.sin(v * 5.5 + 1);
    for (let i = 0; i < N; i++) {
      const [x, y, z, k, rz] = at[i], w = wind * 0.009 * Math.sin(v * 9 + x * 40 + i);
      flowers[i % 2].set(i >> 1, (x + w) * u, (y + w * 0.6) * u, z * u, k, rz + wind * 0.35 * Math.sin(v * 8 + i));
    }
    flowers.forEach((f) => f.commit());
  }
  return { group: g, rustle };
}

export function sapling(u) {
  const leafAt = (x, y, a) => [ball(0.027, 0, 0, 0, 1.35, 0.6, 0.35).rotateZ(a).translate(x, y, 0.004), 0x2c6a24];
  return still(u, [[tube([[0, -0.01, 0], [0.003, 0.05, 0], [-0.002, 0.11, 0]], 0.008), 0x3a2418], leafAt(0.033, 0.07, 0.45), leafAt(-0.034, 0.093, -0.45), leafAt(0.025, 0.125, 0.8), leafAt(-0.014, 0.14, -1.1),
    [ball(0.024, 0, 0, 0, 1, 0.75, 1), 0x6a4a30]], 'sapling', { glow: 0.35 });
}

// for the head group (R head radius, hc head middle)
export function strawHat(u, R, hc) {
  const m = still(u, [
    [lathe([[1.0 * R, 0.6 * R], [1.75 * R, 0.52 * R], [1.82 * R, 0.6 * R], [1.2 * R, 0.68 * R], [1.08 * R, 1.08 * R], [0.8 * R, 1.34 * R], [0.01, 1.4 * R]]), 0xe8c676],
    [ring(1.13 * R, 0.09 * R, 0, 0.8 * R, 0), 0x8a3a2a],
  ], 'straw-hat', { glow: 0.3 });
  m.position.y = hc * u; m.rotation.x = -0.12; return m;
}
// grip at the origin, blade down along -y; length 0.36 (the man's units)
export function spade(u) {
  return still(u, [[G.capsule(0.011, 0.29, 0, -0.12, 0), 0xa8763f], [G.capsule(0.01, 0.05, 0, 0.035, 0, Math.PI / 2), 0x6a4a30], [pillow(0.022, 0.11, 0.1, 0.45).translate(0, -0.31, 0), 0x50565e]], 'spade');
}
// the hand holds the top handle at the origin; the spout runs to +z
export function wateringCan(u) {
  const C = 0x3f86a8;
  return still(u, [
    [lathe([[0, -0.13], [0.062, -0.128], [0.066, -0.11], [0.058, -0.045], [0.03, -0.035], [0, -0.035]]), C],
    [tube([[0, -0.045, -0.045], [0, 0.0, -0.022], [0, 0.0, 0.03], [0, -0.042, 0.045]], 0.01), C],
    [tube([[0, -0.11, 0.05], [0, -0.075, 0.105], [0, -0.04, 0.165]], 0.014), C], [ball(0.028, 0, -0.035, 0.172, 1, 1, 0.55), C],
  ], 'can', { glow: 0.3 });
}
