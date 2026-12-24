// Props for 花見: the old cherry tree, lantern string, river bank, sheet, lunch box, flask, cups, shoes, petals.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';
import { places } from './helpers.js';

export const SLOPE = 0.22;
export const gy = (z) => (0.3 - z) * SLOPE;                 // height of the bank at depth z (plan units)

// one blossom: five notched petals, a flower of radius 1
function flower() {
  const s = new THREE.Shape(), P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4, m = Math.PI * 0.2;
    if (!i) s.moveTo(...P(a - m, 0.3));
    s.quadraticCurveTo(...P(a - 0.6, 1.15), ...P(a - 0.16, 1)); s.lineTo(...P(a, 0.82)); s.lineTo(...P(a + 0.16, 1)); s.quadraticCurveTo(...P(a + 0.6, 1.15), ...P(a + m, 0.3));
  }
  return new THREE.ShapeGeometry(s, 1);
}
export function blossomTree(u) {
  const g = new THREE.Group(); g.name = 'cherry-tree';
  const bark = 0x4a3430;
  const limbs = [[[1.36, 0.05, -0.16], [1.4, 0.32, -0.17], [1.31, 0.58, -0.17], [1.34, 0.8, -0.16], 0.065],
    [[1.34, 0.6, -0.17], [1.1, 0.78, -0.18], [0.82, 0.84, -0.17], [0.46, 0.96, -0.17], 0.03],
    [[1.33, 0.76, -0.17], [1.17, 0.92, -0.16], [0.92, 1.02, -0.17], [0.72, 1.1, -0.17], 0.024],
    [[1.32, 0.74, -0.17], [1.42, 0.92, -0.15], [1.4, 1.05, -0.15], [1.28, 1.14, -0.15], 0.022],
    [[0.82, 0.84, -0.17], [0.66, 0.82, -0.15], [0.5, 0.84, -0.15], [0.3, 0.8, -0.15], 0.012]];
  const list = limbs.map((l) => [tube([l[0], l[1], l[2], l[3]], l[4], 24), bark]);
  for (const [x, z] of [[1.27, -0.12], [1.45, -0.14], [1.37, -0.08]]) list.push([tube([[1.37, 0.2, -0.17], [(x + 1.37) / 2, 0.1, z], [x, 0.09, z + 0.02]], 0.025, 12), bark]);
  g.add(still(u, list, 'tree-wood', { glow: 0.2, roughness: 0.95 }));
  // the canopy: clusters of real blossoms on a roof of soft clumps
  const clumps = [[0.3, 0.9, 0.12], [0.46, 1.01, 0.15], [0.66, 0.96, 0.13], [0.82, 1.09, 0.17], [1.02, 1.0, 0.14], [1.2, 1.09, 0.17], [1.38, 0.96, 0.14], [0.6, 1.14, 0.12], [1.02, 1.17, 0.14], [1.47, 1.1, 0.1], [0.24, 0.79, 0.07], [1.45, 0.82, 0.08], [0.9, 0.91, 0.08], [1.17, 0.88, 0.08]];
  g.add(still(u, clumps.map(([x, y, r], i) => [ball(r * 0.72, x, y, -0.2 - (i % 3) * 0.012, 1.15, 0.85, 0.6, 10), i % 2 ? 0xf3b9cc : 0xf6c9d8]), 'blossom-shade', { glow: 0.55, roughness: 1 }));
  const one = [], f = flower(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const pos = [], fp = f.attributes.position, idx = f.index.array;
  for (let k = 0; k < 6; k++) {                              // one cluster of six blossoms, radius about 1
    const a = k * 1.05, r = k ? 0.75 : 0;
    m.compose(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, k ? rand(k, 1) * 0.4 : 0.45), q.setFromEuler(e.set((rand(k, 2) - 0.5) * 0.9, (rand(k, 3) - 0.5) * 0.9, rand(k, 4) * 6)), new THREE.Vector3(0.52, 0.52, 0.52));
    const v = new THREE.Vector3(); for (const i of idx) { v.fromBufferAttribute(fp, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); }
  }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); one.push(cg);
  const N = 220, inst = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), col = new THREE.Color();
  const tones = [0xffe3ec, 0xffd0de, 0xfff1f5, 0xf7b6cb];
  for (let i = 0; i < N; i++) {
    const c = clumps[i % clumps.length], a = ((i * 0.7549) % 1) * Math.PI * 2, rr = Math.sqrt((i * 0.5698) % 1) * c[2];
    m.compose(new THREE.Vector3((c[0] + Math.cos(a) * rr * 1.1) * u, (c[1] + Math.sin(a) * rr * 0.85) * u, (-0.13 + 0.05 * rand(i, 5) - rr * 0.1) * u), q.setFromEuler(e.set(0, 0, rand(i, 6) * 6)), new THREE.Vector3().setScalar((0.031 + 0.013 * rand(i, 7)) * u));
    inst.setMatrixAt(i, m); inst.setColorAt(i, col.setHex(tones[i % 4]));
  }
  inst.name = 'blossoms'; inst.frustumCulled = false; g.add(inst);
  return g;
}
export function petalShape(u, r, col = 0xffc3d6) {
  const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(0.9, -0.5, 0.85, 0.7, 0.28, 1); s.lineTo(0, 0.72); s.lineTo(-0.28, 1); s.bezierCurveTo(-0.85, 0.7, -0.9, -0.5, 0, -1);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s, 6).scale(r * u, r * u, r * u), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); mesh.name = 'petal'; return mesh;
}
// lanterns on a string: returns { group, lamps: [Group] }
export function lanterns(u, L) {
  const group = new THREE.Group(); group.name = 'lanterns';
  const A = [0.2, 0.83], B = [1.34, 0.8], at = (f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - 0.09 * 4 * f * (1 - f)];
  const str = still(u, [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((f) => new THREE.Vector3(...at(f), 0))), 24, 0.0035, 5), 0x3a2b28]], 'string'); str.position.copy(L(0, 0, -0.09)); group.add(str);
  const lamps = [0.07, 0.29, 0.71, 0.93].map((f, i) => {
    const l = new THREE.Group(); l.name = 'lantern' + i; l.position.copy(L(...at(f), -0.09));
    const body = i % 2 ? 0xfff0d8 : 0xe8584f, list = [[lathe([[0.012, -0.085], [0.03, -0.08], [0.042, -0.055], [0.042, -0.04], [0.03, -0.015], [0.012, -0.01]], 1, 20), body],
      [lathe([[0.001, -0.094], [0.017, -0.092], [0.017, -0.083]]), 0x2a2020], [lathe([[0.017, -0.012], [0.017, -0.003], [0.001, -0.001]]), 0x2a2020]];
    for (const y of [-0.067, -0.047, -0.027]) list.push([new THREE.TorusGeometry(0.04 - Math.abs(y + 0.047) * 0.4, 0.0018, 4, 20).rotateX(Math.PI / 2).translate(0, y, 0), i % 2 ? 0xd9b98a : 0xb83a36]);
    l.add(still(u, list, 'lamp', { glow: 0.55 })); group.add(l); return l;
  });
  return { group, lamps };
}
// grass bank, river, far bank
export function bank(u, L) {
  const g = new THREE.Group(); g.name = 'bank'; const phase = { value: 0 };
  const strip = (name, rows, col, x0, x1) => {                // rows: [y, z] from front to back
    const pos = [], idx = [], n = 24;
    rows.forEach(([y, z], j) => { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, p = L(x, y + (j === rows.length - 1 && name === 'far' ? 0.025 * Math.sin(x * 9) : 0), z); pos.push(p.x, p.y, p.z); } });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); mesh.name = name; g.add(mesh); return mesh;
  };
  strip('grass', [[-0.012, 0.335], [gy(0.3), 0.3], [gy(-0.14), -0.14]], 0x8fbd57, 0.14, 1.52);
  const water = strip('river', [[gy(-0.14), -0.14], [0.19, -0.24], [0.33, -0.34]], 0x4d9fd0, 0.14, 1.52);
  water.material.onBeforeCompile = (s) => {
    s.uniforms.ph = phase;
    s.vertexShader = 'varying vec3 vp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vp = position / ${u.toFixed(5)};`);
    s.fragmentShader = 'varying vec3 vp;\nuniform float ph;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float w = sin(vp.x * 38.0 + vp.y * 90.0 - ph * 6.2832 * 3.0 + 2.0 * sin(vp.y * 70.0)) * sin(vp.y * 130.0 + vp.x * 7.0);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.9, 0.97, 1.0), smoothstep(0.55, 0.9, w) * 0.85);`);
  };
  strip('far', [[0.33, -0.34], [0.385, -0.37], [0.43, -0.4]], 0x6fa84f, 0.34, 1.52);
  const list = [];
  for (let i = 0; i < 46; i++) {                              // grass tufts and pebbles at the water's edge
    const x = 0.16 + ((i * 0.7549) % 1) * 1.33, z = -0.14 + (i % 3 ? 0.01 : 0);
    list.push([ball(0.012 + 0.008 * rand(i, 1), x, gy(z), z, 1.5, i % 3 ? 1.3 : 0.7, 1, 6), i % 3 ? (i % 2 ? 0x6e9c3f : 0x7fae4a) : 0xb8b4a6]);
  }
  for (let i = 0; i < 8; i++) list.push([ball(0.028 + 0.016 * rand(i, 2), 0.4 + i * 0.145, 0.42, -0.4, 1.4, 1, 0.5, 10), i % 3 ? 0xf2bccf : 0x5d9446]);
  const t = still(u, list, 'tufts', { glow: 0.45 }); t.position.copy(L(0, 0, 0)); g.add(t);
  return { group: g, phase };
}
// the picnic sheet: blue, with a white border; its origin is on the bank under its middle
export function sheet(u) {
  const list = [[pillow(1.08, 0.012, 0.37, 0.15), 0x2f6fc4]];
  for (const z of [-0.163, 0.163]) list.push([pillow(1.05, 0.004, 0.009, 0.3).translate(0, 0.006, z), 0xdfeaff]);
  for (const x of [-0.515, 0.515]) list.push([pillow(0.009, 0.004, 0.33, 0.3).translate(x, 0.006, 0), 0xdfeaff]);
  return still(u, list, 'sheet', { glow: 0.3, roughness: 0.9 });
}
// the lacquer box with rice balls, rolled egg and three-colour dumplings
export function lunch(u) {
  const list = [[rbox(0.25, 0.05, 0.13, 0.012).translate(0, 0.025, 0), 0x151014], [rbox(0.255, 0.008, 0.008, 0.003).translate(0, 0.051, 0.064), 0xb8933f], [rbox(0.23, 0.005, 0.11, 0.002).translate(0, 0.05, 0), 0x8e2420]];
  for (let i = 0; i < 3; i++) {
    const x = -0.082 + i * 0.029;
    list.push([ball(0.021, x, 0.072 + (i === 1 ? 0.008 : 0), -0.01 + (i === 1 ? -0.015 : 0.015), 1, 1.05, 0.8, 10), 0xfdfaf0], [rbox(0.022, 0.018, 0.012, 0.003).translate(x, 0.062 + (i === 1 ? 0.008 : 0), 0.008 + (i === 1 ? -0.015 : 0.015)), 0x1f3024]);
  }
  for (let i = 0; i < 3; i++) { const x = -0.001 + i * 0.022; list.push([rbox(0.02, 0.036, 0.04, 0.008).translate(x, 0.069, 0.015), 0xffd23f], [new THREE.TorusGeometry(0.008, 0.002, 4, 12).translate(x, 0.07, 0.036), 0xd99a20]); }
  for (let k = 0; k < 3; k++) {
    const x = 0.065 + k * 0.024;
    [0x8cc063, 0xfdfaf0, 0xf48fb1].forEach((c, j) => list.push([ball(0.0125, x, 0.066 + j * 0.022, 0.035 - j * 0.022, 1, 1, 1, 8), c]));
    list.push([new THREE.CylinderGeometry(0.0028, 0.0028, 0.127, 5).rotateX(-Math.PI / 4).translate(x, 0.095, 0.01), 0xcfa66b]);
  }
  return still(u, list, 'lunch-box', { glow: 0.35, roughness: 0.35 });
}
export function skewer(u) {                                   // origin where the hand holds it
  const list = [[tube([[0, -0.03, 0], [0, 0.1, 0]], 0.0038, 4), 0xcfa66b]];
  [0x8cc063, 0xfdfaf0, 0xf48fb1].forEach((c, j) => list.push([ball(0.019, 0, 0.044 + j * 0.033, 0, 1, 1, 1, 16), c]));
  return still(u, list, 'skewer', { glow: 0.4 });
}
export const riceBall = (u) => still(u, [[ball(0.035, 0, 0, 0, 1.05, 0.95, 0.75, 20), 0xfdfaf0], [pillow(0.038, 0.03, 0.058, 0.3).translate(0, -0.02, 0), 0x1f3024]], 'rice-ball', { glow: 0.35 });
export const flask = (u) => still(u, [[lathe([[0.001, 0], [0.03, 0.002], [0.036, 0.03], [0.034, 0.075], [0.014, 0.1], [0.012, 0.122], [0.017, 0.13], [0.001, 0.131]]), 0x3f8f86], [new THREE.TorusGeometry(0.034, 0.004, 5, 20).rotateX(Math.PI / 2).translate(0, 0.066, 0), 0xf4efe0]], 'flask', { glow: 0.25, roughness: 0.3 });
export const cup = (u) => still(u, [[lathe([[0.001, -0.022], [0.019, -0.022], [0.023, 0.022], [0.019, 0.022], [0.016, -0.012], [0.001, -0.012]]), 0xf6f3ea], [new THREE.TorusGeometry(0.022, 0.0025, 4, 16).rotateX(Math.PI / 2).translate(0, -0.004, 0), 0x3b64a8]], 'cup', { glow: 0.35, roughness: 0.3 });
// grandfather's wide red cup: origin at the middle of the drink
export const sakeCup = (u) => still(u, [[lathe([[0.001, -0.032], [0.022, -0.032], [0.022, -0.02], [0.05, -0.005], [0.066, 0.014], [0.059, 0.014], [0.044, 0.001], [0.001, -0.004]]), 0xc62f2a], [new THREE.TorusGeometry(0.063, 0.0032, 6, 28).rotateX(Math.PI / 2).translate(0, 0.0145, 0), 0xe2b64a], [lathe([[0.001, 0.0], [0.047, 0.001]]), 0x8e1a1c]], 'red-cup', { glow: 0.35, roughness: 0.25 });
export function shoes(u) {
  const list = [], pairs = [0x2b2320, 0xb0413a, 0x8a6a4a, 0x3d4a6b];
  pairs.forEach((c, i) => {
    for (const s of [-1, 1]) {
      const x = i * 0.097 + s * 0.018;
      list.push([ball(0.017, x, 0.017, 0.006, 0.95, 0.8, 2, 10), c], [ball(0.014, x, 0.026, -0.014, 1, 0.9, 1, 8), c], [new THREE.TorusGeometry(0.009, 0.0028, 5, 12).rotateX(Math.PI / 2).translate(x, 0.037, -0.014), 0xe8ddc8], [ball(0.018, x, 0.006, 0, 1, 0.3, 2.1, 10), 0xf1ead8]);
    }
  });
  return still(u, list, 'shoes', { glow: 0.3, roughness: 0.6 });
}
