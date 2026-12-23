// Props of the もっと scene: the checked cloth, two deep plates of tomato spaghetti, the parmesan curls, the heap and the hand grater.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const R_PLATE = 0.215, NEST = 0.05;                      // NEST: top of the pasta above the table
const std = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, emissive: color, emissiveIntensity: 0.14, ...extra });

// a table top (top face at y = 0) under a red and white checked cloth that hangs over the front edge
export function tableCloth(u, w, d) {
  const g = new THREE.Group(); g.name = 'table';
  const m = std(0xf3ead8, 0.9);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position * ${(1 / u).toFixed(5)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <color_fragment>', `#include <color_fragment>
      { float a = step(.5, fract(vAt.x / .13)), b = step(.5, fract((vAt.z + vAt.y) / .13)); vec3 red = vec3(.42, .045, .035); diffuseColor.rgb = mix(diffuseColor.rgb, red, (a + b) * .46); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * .12;');
  };
  g.add(solid(u, m, 'cloth', rbox(w, 0.026, d, 0.01).translate(0, -0.013, 0), rbox(w, 0.09, 0.014, 0.006).translate(0, -0.058, d / 2 - 0.004)));
  g.add(solid(u, mat.wood(u, 0x5c3418), 'table-wood', rbox(w - 0.05, 0.035, d - 0.05, 0.008).translate(0, -0.04, 0)));
  return g;
}

export function plate(u) {
  const china = mat.china(0xf6f3ec); china.side = THREE.DoubleSide;
  const K = R_PLATE / 0.19, P = [[0, 0.004], [0.11, 0.004], [0.135, 0.01], [0.165, 0.036], [R_PLATE, 0.042], [R_PLATE + 0.002, 0.047], [0.185, 0.05], [0.158, 0.046], [0.135, 0.022], [0.11, 0.014], [0, 0.013]].map(([r, y]) => new THREE.Vector2(r * K, y));
  return solid(u, china, 'plate', new THREE.LatheGeometry(P, 56));
}

// a nest of spaghetti with tomato sauce and two basil leaves, standing in a plate
export function pasta(u, seed) {
  const g = new THREE.Group(); g.name = 'pasta';
  const strands = [];
  for (let i = 0; i < 34; i++) {
    const r = 0.035 + 0.062 * rand(i, seed), a0 = rand(i, seed + 1) * 7, span = 3 + 2.5 * rand(i, seed + 2), cx = 0.045 * (rand(i, seed + 3) - 0.5), cz = 0.045 * (rand(i, seed + 4) - 0.5), y = 0.016 + 0.022 * rand(i, seed + 5) * (1 - r * 6);
    const pts = Array.from({ length: 9 }, (_, j) => { const a = a0 + span * j / 8, k = r * (1 + 0.12 * Math.sin(j * 2.1 + i)); return new THREE.Vector3(cx + Math.cos(a) * k, y + 0.007 * Math.sin(j * 1.3 + i), cz + Math.sin(a) * k); });
    strands.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0048, 5));
  }
  g.add(solid(u, std(0xe8a93c, 0.45), 'spaghetti', ...strands));
  const lumps = [];
  for (let i = 0; i < 12; i++) { const a = rand(i, seed + 6) * 7, r = 0.06 * Math.sqrt(rand(i, seed + 7)); lumps.push(G.sphere(0.02 + 0.014 * rand(i, seed + 8), Math.cos(a) * r, 0.033, Math.sin(a) * r, 1.3, 0.42, 1.1)); }
  g.add(solid(u, mat.lacquer(0xa51f12), 'sauce', ...lumps));
  const leaf = (x, z, ry) => G.sphere(0.028, 0, 0, 0, 1.5, 0.16, 0.8).rotateZ(0.25).rotateY(ry).translate(x, 0.052, z);
  g.add(solid(u, std(0x2f7a2a, 0.5), 'basil', leaf(-0.075, 0.06, 0.5), leaf(-0.045, 0.085, -0.7)));
  g.children.forEach((m) => m.geometry.scale(1.16, 1.5, 1.16));
  return g;
}

// one shaving of parmesan: a thin curled ribbon
export function curlGeometry(u) {
  const g = new THREE.CylinderGeometry(0.0105, 0.0105, 0.01, 8, 1, true, 0, 4.2);
  g.scale(u, u, u); return g;
}
export function curls(u, n, name) {
  const m = new THREE.InstancedMesh(curlGeometry(u), std(0xfff0bd, 0.55, { side: THREE.DoubleSide, emissiveIntensity: 0.22, transparent: true }), n);
  m.name = name; m.frustumCulled = false; m.userData.flies = true;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  m.put = (i, x, y, z, k, spin = 0) => { q.setFromEuler(e.set(rand(i, 11) * 6 + spin, rand(i, 12) * 6 + spin * 0.7, rand(i, 13) * 6)); s.setScalar(k * (0.8 + 0.5 * rand(i, 14))); m.setMatrixAt(i, M.compose(p.set(x, y, z), q, s)); };
  return m;
}

// height of the unit heap at unit radius r and angle a: a smooth, uneven mountain, 1 at the top, 0 at the rim
export function profile(r, a) {
  const c = Math.pow(Math.max(0, 1 - Math.pow(r, 1.55)), 1.2);                    // a rounded top, steep loose sides, a soft foot
  return c * (1 + 0.07 * r * Math.sin(a * 2 + 1.3 + r * 3) + 0.05 * r * Math.sin(a * 3 - 0.6 - r * 5) + 0.05 * Math.sin(a * 3 + r * 9) * Math.sin(r * 13 + a) + 0.045 * Math.sin(a * 5 - r * 19) * Math.sin(r * 23 - a * 2) + 0.022 * Math.sin(a * 9 + r * 41) * Math.sin(r * 37 + a * 4));
}
export function heap(u) {
  const NR = 34, NA = 72, pos = [], idx = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const r = i / NR, a = j / NA * Math.PI * 2, edge = 1 + 0.06 * Math.sin(a * 2 + 0.7) + 0.04 * Math.sin(a * 3 + 2) + 0.02 * Math.sin(a * 7);
    pos.push(Math.cos(a) * r * edge * u, profile(r, a) * u, Math.sin(a) * r * edge * u);
    if (i < NR && j < NA) { const k = i * (NA + 1) + j; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = std(0xf6e8b8, 0.75, { transparent: true });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.)).xyz * ${(1 / u).toFixed(5)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; float hh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9, 78.2, 37.7))) * 43758.5); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .86 + .2 * hh(vAt * 90.) + .08 * hh(vAt * 43.);');
  };
  const mesh = new THREE.Mesh(g, m); mesh.name = 'heap'; mesh.frustumCulled = false; mesh.userData.flies = true; return mesh;
}

// a one-hand rotary grater: steel drum facing the viewer with its rows of holes, hopper with a wedge of parmesan above, handle along HANDLE
export const HANDLE = new THREE.Vector3(0.5, 0.08, 0.86).normalize();
export function grater(u) {
  const g = new THREE.Group(); g.name = 'grater';
  const steel = mat.metal(0xb9bec4), dark = mat.metal(0x4a4e55);
  const drum = new THREE.Group(); drum.name = 'drum'; g.add(drum);
  drum.add(solid(u, steel, 'drum-shell', new THREE.CylinderGeometry(0.056, 0.056, 0.1, 40).rotateX(Math.PI / 2), G.torus(0.056, 0.005, Math.PI * 2, 0, 0, 0.05), G.torus(0.056, 0.005, Math.PI * 2, 0, 0, -0.05)));
  const holes = [];
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) { const a = (i + j * 0.5) / 14 * Math.PI * 2; holes.push(new THREE.SphereGeometry(0.006, 8, 6).translate(Math.cos(a) * 0.056, Math.sin(a) * 0.056, -0.028 + j * 0.028)); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; holes.push(G.sphere(0.009, Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.051, 1, 1, 0.4)); }
  holes.push(G.sphere(0.012, 0, 0, 0.052, 1, 1, 0.7));
  drum.add(solid(u, dark, 'drum-holes', ...holes));
  g.add(solid(u, steel, 'hopper', rbox(0.014, 0.085, 0.1, 0.006).translate(-0.062, 0.072, 0), rbox(0.014, 0.085, 0.1, 0.006).translate(0.062, 0.072, 0), rbox(0.13, 0.03, 0.012, 0.005).translate(0, 0.045, -0.05)));
  const wedge = new THREE.Shape(); wedge.moveTo(-0.05, 0); wedge.lineTo(0.052, 0); wedge.quadraticCurveTo(0.055, 0.05, 0.03, 0.08); wedge.quadraticCurveTo(0, 0.085, -0.05, 0.035); wedge.closePath();
  const cheese = new THREE.Group(); cheese.name = 'wedge'; g.add(cheese);
  cheese.add(solid(u, std(0xf6dc8c, 0.7), 'wedge-body', new THREE.ExtrudeGeometry(wedge, { depth: 0.058, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).translate(0, 0.052, -0.029)));
  cheese.add(still(u, [[tube([[0.054, 0.056, 0.03], [0.056, 0.1, 0.03], [0.034, 0.133, 0.03], [0, 0.139, 0.03]], 0.008), 0xc28a34]], 'rind'));
  const a = HANDLE, at = (k, y = 0) => [a.x * k, a.y * k + y, a.z * k];
  g.add(solid(u, steel, 'neck', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([at(0.02, 0.03), at(0.085, 0.012), at(0.11)].map((p) => new THREE.Vector3(...p))), 16, 0.012, 10)));
  g.add(solid(u, mat.lacquer(0x1d1f24), 'handle', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([at(0.105), at(0.25)].map((p) => new THREE.Vector3(...p))), 12, 0.021, 16), G.sphere(0.022, ...at(0.25)), G.sphere(0.021, ...at(0.105))));
  return { group: g, drum, cheese };
}
