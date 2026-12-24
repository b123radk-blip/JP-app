// Props for 冷える: melon (chill shader, beads), water, stones, net, bottles, tomatoes, frog, dragonfly, maples, road.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball, lathe, V3 } from './toy-people-kit.js';
import { solid, mat } from './scene-kit.js';
import { rand } from './timeline.js';
export const MX = 0.76, MY = 0.235, MZ = 0.07, RA = 0.31, RB = 0.21;     // melon middle and half sizes
export const waterY = (z) => 0.165 - (z - MZ) * 0.27;                     // the stream leans toward the viewer
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.1, ...o });
export function melon(u) {
  const U = { uCool: { value: 0 }, uU: { value: 1 / u } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.22 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; uniform float uCool;
      float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float ang = atan(vAt.z, vAt.y), jag = (n3(vAt * 38.) - .5) * 1.7 + (n3(vAt * 90.) - .5) * .8;
      float stripe = smoothstep(.05, .5, sin(ang * 11. + jag));
      vec3 skin = mix(vec3(.17, .36, .07), vec3(.008, .05, .015), stripe) * (.85 + .3 * n3(vAt * 60.));
      float level = -${(RB + 0.03).toFixed(3)} + uCool * ${(2 * RB + 0.09).toFixed(3)} + (n3(vAt * 25.) - .5) * .025;
      float cold = 1. - smoothstep(level - .012, level + .012, vAt.y);
      vec3 warm = skin * vec3(1.55, 1.05, .6) + vec3(.035, .018, 0.);
      vec3 cool = skin * vec3(.45, .95, 1.15) + vec3(0., .004, .022);
      diffuseColor.rgb = mix(warm, cool, cold);
      float line = exp(-pow((vAt.y - level) / .011, 2.)) * step(.02, uCool) * step(uCool, .98);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.8, .28, cold);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rim = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2);
      totalEmissiveRadiance += diffuseColor.rgb * .14 + cold * rim * rim * vec3(.015, .24, .6) + line * vec3(.25, .75, .9);`);
  };
  const g = new THREE.Group(); g.name = 'melon';
  g.add(solid(u, m, 'melon-skin', new THREE.SphereGeometry(1, 56, 40).scale(RA, RB, RB)));
  g.add(still(u, [[tube([[RA - 0.004, 0, 0], [RA + 0.022, 0.012, 0], [RA + 0.026, 0.04, 0.006]], 0.008), 0x8a7a34]], 'melon-stem'));
  // cold beads, placed on the upper front of the skin, lowest first
  const N = 90, at = [];
  for (let i = 0; i < N; i++) {
    const x = (((i * 0.7549) % 1) * 2 - 1) * 0.9, a = -0.55 + ((i * 0.5698) % 1) * 2.1, r = Math.sqrt(1 - x * x);
    at.push([x * RA, Math.sin(a) * r * RB, Math.cos(a) * r * RB, 0.0055 + 0.0065 * rand(i, 2) ** 2]);
  }
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(u, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xeafaff, emissive: 0x9ad8f0, emissiveIntensity: 0.45, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82 }), N);
  drops.name = 'beads'; drops.frustumCulled = false; g.add(drops);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V3(), s = V3(), Z = V3(0, 0, 1), n = V3();
  return { group: g, set(cool) {
    U.uCool.value = cool; const level = -(RB + 0.03) + cool * (2 * RB + 0.09);
    at.forEach(([x, y, z, r], i) => {
      const k = Math.min(1, Math.max(0, (level - y - 0.02) / 0.07));
      n.set(x / RA / RA, y / RB / RB, z / RB / RB).normalize(); q.setFromUnitVectors(Z, n);
      M.compose(p.set(x, y, z).addScaledVector(n, r * 0.25).multiplyScalar(u), q, s.set(r * k, r * k * 1.15, r * k * 0.7)); drops.setMatrixAt(i, M);
    }); drops.instanceMatrix.needsUpdate = true;
  } };
}
// the net: cords round the lower half of the melon, gathered up to a root on the right bank
export function net(u) {
  const on = (x, a, k = 1.035) => { const r = Math.sqrt(Math.max(0, 1 - x * x)); return [MX + x * RA * k, MY + Math.sin(a) * r * RB * k, MZ + Math.cos(a) * r * RB * k]; };
  const list = [];
  for (const s of [1, -1]) for (let j = -4; j < 5; j++) {
    const pts = []; for (let i = 0; i <= 8; i++) { const x = j * 0.24 + s * (i / 8 - 0.5) * 0.62; if (Math.abs(x) < 0.99) pts.push(on(x, -0.12 - 1.35 * (i / 8))); }
    if (pts.length > 2) list.push([tube(pts, 0.0032, 20), 0xb99a62]);
  }
  list.push([tube(Array.from({ length: 13 }, (_, i) => on(-0.93 + i * 0.155, -0.12)), 0.006, 40), 0xc4a56c]);
  list.push([tube([on(0.93, -0.1), [1.1, 0.27, 0.05], [1.17, 0.36, -0.07], [1.25, 0.37, -0.13]], 0.007, 24), 0xc4a56c]);
  return still(u, list, 'net', { glow: 0.15 }); }
export function water(u, loop) {
  const U = { ph: { value: 0 } };
  const geo = new THREE.PlaneGeometry(1.42, 0.62, 60, 30).rotateX(-Math.PI / 2).translate(0.86, 0, 0.05), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, waterY(P.getZ(i)));
  geo.scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uU: { value: 1 / u }, uX: { value: 0 } },
    vertexShader: 'varying vec3 at; uniform float uU, uX; void main(){ at = vec3(position.x * uU - uX, position.y * uU, position.z * uU); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 at; uniform float ph; const float T = 6.2831853;
    void main(){ float x = at.x, z = at.z;
      float w = sin(x * 26. + z * 17. + T * ph * 6. + sin(z * 31. + T * ph * 2.) * 1.6) * sin(x * 13. - z * 41. + T * ph * 4.);
      float line = smoothstep(.55, .95, w);
      vec2 e = vec2((x - ${MX.toFixed(3)}) / ${(RA * 0.96).toFixed(3)}, (z - ${MZ.toFixed(3)}) / ${(RB * 0.96).toFixed(3)});
      float d = length(e) - 1., foam = exp(-pow((d - .07 - .03 * sin(x * 60. + T * ph * 8.)) / .07, 2.));
      float wake = step(x, ${MX.toFixed(3)}) * smoothstep(.0, .2, -e.x - .6) * smoothstep(.45, .9, sin((abs(e.y) - e.x * .35) * 17. + T * ph * 7.)) * exp(-abs(e.x + 1.4) * 1.3) * step(.05, d);
      vec3 col = mix(vec3(.015, .24, .27), vec3(.06, .42, .46), smoothstep(-.25, .35, z));
      col = mix(col, vec3(.62, .9, .92), clamp(line * .65 + foam + wake * .7, 0., 1.));
      float a = .42 + line * .25 + foam * .4 + wake * .25;
      a *= smoothstep(.15, .27, x) * smoothstep(1.57, 1.45, x);
      gl_FragColor = vec4(col, a);
      #include <colorspace_fragment>
    }` }));
  m.name = 'water'; m.renderOrder = 2; m.userData.flies = true;
  return { mesh: m, set(t, x0) { U.ph.value = (t / loop) % 1; m.material.uniforms.uX.value = x0; } }; }
function rock(u, r, x, y, z, sy, seed, moss = true) {
  const g = new THREE.SphereGeometry(r, 26, 18), P = g.attributes.position, col = [], c = new THREE.Color(), v = V3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    const k = 1 + 0.11 * Math.sin(v.x / r * 3.1 + seed) * Math.sin(v.y / r * 2.7 + seed * 2) + 0.07 * Math.sin(v.z / r * 5 + v.x / r * 4 + seed);
    v.multiplyScalar(k); v.y *= sy; P.setXYZ(i, v.x, v.y, v.z);
    const m = moss ? THREE.MathUtils.smoothstep(v.y / (r * sy) + 0.25 * Math.sin(v.x / r * 7 + seed) * Math.sin(v.z / r * 6), 0.15, 0.55) : 0;
    c.set(0x66706a).lerp(new THREE.Color(0x4f8a24), m).multiplyScalar(0.88 + 0.24 * rand(i, seed)); col.push(c.r, c.g, c.b);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(x, y, z); return g;
}
export function stones(u) {
  const list = [[0.11, 0.24, 0.07, -0.16, 0.8], [0.075, 0.27, 0.03, 0.22, 0.65], [0.085, 1.41, 0.04, 0.23, 0.7], [0.14, 1.45, 0.14, -0.16, 0.85], [0.08, 0.46, 0.2, -0.27, 0.7], [0.055, 0.98, 0.21, -0.26, 0.7], [0.05, 1.1, 0.015, 0.32, 0.6]];
  const vm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x0c140c });
  const group = new THREE.Group(); group.name = 'stones';
  group.add(solid(u, vm, 'mossy', ...list.map(([r, x, y, z, sy], i) => rock(u, r, x, y, z, sy, i + 2))));
  const bed = [];
  for (let i = 0; i < 130; i++) {
    const x = 0.2 + ((i * 0.7549) % 1) * 1.33, z = -0.25 + ((i * 0.5698) % 1) * 0.6, r = 0.028 + 0.025 * rand(i, 1);
    bed.push([ball(r, x, waterY(z) - 0.07, z, 1.2, 0.6, 1, 10), [0x8a8272, 0x9c8a6a, 0x6f7a78, 0xb0a48a, 0x70604c][i % 5]]);
  }
  group.add(still(u, bed, 'pebbles', { glow: 0.15 })); return group;
}
// three bottles [x, z, tint, tilt] standing on the bed: one mesh of glass (coloured by vertex), one of caps and labels
export function bottles(u, list) {
  const glass = [], caps = [];
  for (const [x, z, tint, tilt] of list) {
    const put = (geo) => geo.rotateZ(tilt).translate(x, waterY(z) - 0.09, z);
    glass.push([put(lathe([[0, 0], [0.038, 0.003], [0.045, 0.02], [0.044, 0.15], [0.038, 0.18], [0.019, 0.215], [0.016, 0.26], [0.02, 0.265], [0.02, 0.275], [0, 0.275]])), tint]);
    caps.push([put(G.cyl(0.021, 0.021, 0.018, 0, 0.28, 0, 0, 0, 0, 20)), 0xd8b048], [put(G.torus(0.044, 0.003, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.14, 0)), 0xf4f0e0]);
  }
  const g = new THREE.Group(); g.name = 'bottles';
  const body = still(u, glass, 'bottle-glass'); body.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, emissive: 0x1c4438, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.82 });
  g.add(body, still(u, caps, 'bottle-caps')); return g;
}
export function tomato(u) {
  const list = [[ball(0.048, 0, 0, 0, 1, 0.86, 1, 24), 0xd8261a]];
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; list.push([tube([[0, 0.043, 0], [Math.cos(a) * 0.017, 0.045, Math.sin(a) * 0.017], [Math.cos(a) * 0.031, 0.036, Math.sin(a) * 0.031]], 0.0042, 8), 0x3f7a20]); }
  list.push([tube([[0, 0.04, 0], [0.005, 0.064, 0]], 0.004, 6), 0x3f7a20]);
  const m = still(u, list, 'tomato', { glow: 0.22, roughness: 0.25 }); return m;
}
export function frog(u) {
  const g = new THREE.Group(); g.name = 'frog';
  const skin = 0x8fae2c, burnt = 0xd8682a, belly = 0xe8dc9a;
  const body = [[ball(0.055, -0.005, 0.043, 0, 1.15, 0.82, 1, 28), skin], [ball(0.047, 0.006, 0.033, 0.008, 1.1, 0.68, 1.05, 24), belly], [ball(0.032, -0.022, 0.078, 0, 1.3, 0.45, 1, 20), burnt],
    [ball(0.044, 0.045, 0.068, 0, 1, 0.75, 1.15, 24), skin], [ball(0.017, 0.082, 0.073, 0, 0.5, 0.5, 1.6, 14), burnt]];
  for (const s of [-1, 1]) body.push([ball(0.02, 0.047, 0.098, s * 0.027, 1, 1, 1, 16), skin],
    [tube([[-0.035, 0.035, s * 0.045], [0.012, 0.04, s * 0.085], [-0.05, 0.012, s * 0.075], [-0.005, 0.004, s * 0.095]], 0.012, 20), skin],
    [tube([[0.035, 0.035, s * 0.042], [0.062, 0.022, s * 0.062], [0.078, 0.006, s * 0.055]], 0.009, 14), skin],
    [ball(0.01, 0.084, 0.006, s * 0.055, 1.6, 0.5, 1.3), burnt], [ball(0.01, 0.002, 0.005, s * 0.098, 1.8, 0.5, 1.3), burnt]);
  body.push([tube([[0.078, 0.059, -0.028], [0.09, 0.052, 0], [0.078, 0.059, 0.028]], 0.0022, 14), 0x3a4a14]);
  g.add(still(u, body, 'frog-body', { glow: 0.22, roughness: 0.45 }));
  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const e = V3(0.056, 0.101, s * 0.03), d = V3(0.55, 0.15, s * 0.82).normalize();
    eyes.push([ball(0.0125, e.x + d.x * 0.01, e.y, e.z + d.z * 0.01), 0x171208], [ball(0.0035, e.x + d.x * 0.022, e.y + 0.005, e.z + d.z * 0.022), 0xffffff]);
    lids.push([tube([[0.051, 0.103, s * 0.05], [0.068, 0.096, s * 0.049], [0.077, 0.103, s * 0.035]], 0.0028, 12), 0x26320c]);
  }
  const open = still(u, eyes, 'frog-eyes', { glow: 0.2, roughness: 0.2 }), shut = still(u, lids, 'frog-lids'); g.add(open, shut);
  return { group: g, eyes(k) { open.visible = k < 0.5; shut.visible = k >= 0.5; } }; }
export function dragonfly(u) {
  const g = new THREE.Group(); g.name = 'dragonfly'; g.userData.flies = true;
  const list = [[tube([[-0.11, 0.004, 0], [-0.05, 0.008, 0], [0, 0.012, 0]], 0.0065, 16), 0xd8301c], [ball(0.018, 0.008, 0.015, 0, 1.3, 1, 1), 0xa82414], [ball(0.015, 0.036, 0.017, 0), 0x7a1a10], [ball(0.008, 0.043, 0.022, 0.009), 0x201008], [ball(0.008, 0.043, 0.022, -0.009), 0x201008]];
  for (const s of [-1, 1]) for (const x of [-0.012, 0.014]) list.push([tube([[x, 0.008, s * 0.01], [x, -0.008, s * 0.03], [x + 0.006, -0.026, s * 0.036]], 0.002, 8), 0x201008]);
  g.add(still(u, list, 'fly-body'));
  const wm = new THREE.MeshStandardMaterial({ color: 0xe8f8ff, emissive: 0xa8d8e8, emissiveIntensity: 0.5, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const wings = [-1, 1].map((s) => { const w = solid(u, wm, 'fly-wing', new THREE.CircleGeometry(0.5, 20).scale(0.028, 0.1, 1).rotateX(Math.PI / 2).translate(0.018, 0, s * 0.05), new THREE.CircleGeometry(0.5, 20).scale(0.028, 0.085, 1).rotateX(Math.PI / 2).translate(-0.016, 0, s * 0.044)); w.position.y = 0.025 * u; g.add(w); return [w, s]; });
  return { group: g, flap(a) { for (const [w, s] of wings) w.rotation.x = -s * a; } }; }
// five-pointed maple leaf, one instanced mesh for both boughs
export function maples(u) {
  const sh = new THREE.Shape(), R = [1, 0.42, 0.85, 0.36, 0.62, 0.2, 0.62, 0.36, 0.85, 0.42], A = [90, 65, 30, 0, -35, -90, 215, 180, 150, 115];
  R.forEach((r, i) => sh[i ? 'lineTo' : 'moveTo'](Math.cos(A[i] * Math.PI / 180) * r, Math.sin(A[i] * Math.PI / 180) * r));
  const spots = [[0.42, 1.02, 0.17, 30], [0.62, 1.1, 0.1, 18], [1.33, 0.98, 0.17, 44], [1.16, 1.1, 0.13, 24], [1.45, 0.72, 0.12, 22]], N = spots.reduce((a, s) => a + s[3], 0);
  const mesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x0c2408 }), N);
  mesh.name = 'maple-leaves'; mesh.frustumCulled = false; mesh.userData.flies = true;
  const leaf = []; let n = 0;
  for (const [x, y, r, count] of spots) for (let i = 0; i < count; i++, n++) {
    const a = i * 2.4, d = Math.sqrt((i + 0.5) / count) * r;
    leaf.push([x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.62, -0.2 + rand(n, 1) * 0.08, 0.04 + rand(n, 2) * 0.022, (rand(n, 3) - 0.5) * 2.4 + 3.14]);
    mesh.setColorAt(n, new THREE.Color([0x2f6a1c, 0x4a8c22, 0x66a82c, 0x25581c][n % 4]));
  }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V3(), s = V3();
  return { mesh, set(t, loop, L) {
    leaf.forEach(([x, y, z, k, rz], i) => { const w = Math.sin(t / loop * Math.PI * 6 + i * 0.7) * 0.09; M.compose(p.copy(L(x, y, z)), q.setFromEuler(e.set(w, w, rz + w)), s.setScalar(k * u)); mesh.setMatrixAt(i, M); });
    mesh.instanceMatrix.needsUpdate = true;
  } };
}
// the far side: the green bank in shade, the glaring road on top of it, trunks and the root the net is tied to
export function valley(u) {
  const bank = (pts, z, d) => { const s = new THREE.Shape(); s.moveTo(1.6, 0.1); s.lineTo(0.34, 0.1); s.splineThru(pts.map(([x, y]) => new THREE.Vector2(x, y))); s.lineTo(1.6, 0.1); return G.slab(s, d, 0.02).translate(0, 0, z); };
  const g = new THREE.Group(); g.name = 'valley';
  const list = [[bank([[0.36, 0.66], [0.5, 0.69], [0.8, 0.745], [1.1, 0.73], [1.4, 0.75], [1.56, 0.775]], -0.45, 0.02), 0x315a2a], [bank([[0.35, 0.25], [0.55, 0.36], [0.8, 0.33], [1.05, 0.4], [1.3, 0.38], [1.6, 0.48]], -0.34, 0.03), 0x1d3c22]];
  for (let i = 0; i < 70; i++) { const x = 0.42 + ((i * 0.7549) % 1) * 1.14, y = 0.22 + ((i * 0.5698) % 1) * 0.34; list.push([ball(0.03 + 0.022 * rand(i, 4), x, y * (x < 0.55 ? 0.75 : 1), -0.33, 1.2, 0.8, 0.5, 12), [0x2a5424, 0x386a2a, 0x1f4420, 0x477a30][i % 4]]); }
  for (let i = 0; i < 14; i++) list.push([ball(0.045 + 0.02 * rand(i, 7), 0.37 + 0.025 * Math.sin(i * 2.3), 0.18 + i * 0.038, -0.34 - (i % 3) * 0.035, 1, 0.85, 0.7, 14), [0x2a5424, 0x386a2a, 0x315a2a][i % 3]]);
  g.add(still(u, list, 'banks', { glow: 0.2, roughness: 0.9 }));
  g.add(still(u, [[tube([[1.55, 0.1, -0.2], [1.42, 0.45, -0.24], [1.45, 0.8, -0.25], [1.36, 1.02, -0.23]], 0.03), 0x4a3420], [tube([[1.44, 0.78, -0.24], [1.22, 1.02, -0.22], [1.0, 1.1, -0.22]], 0.012), 0x4a3420],
    [tube([[0.44, 0.62, -0.3], [0.4, 0.86, -0.27], [0.46, 1.03, -0.22]], 0.02), 0x4a3420],
    [tube([[1.5, 0.3, -0.2], [1.3, 0.38, -0.14], [1.24, 0.34, -0.1], [1.2, 0.18, -0.08]], 0.022), 0x5a3e24]], 'trunks'));
  const ry = (x) => 0.66 + 0.09 * (x - 0.35) + 0.025 * Math.sin((x - 0.35) * 5);
  const strip = (lo, hi, z, d) => { const sh = new THREE.Shape(), xs = Array.from({ length: 25 }, (_, i) => 0.36 + i * 0.05);
    xs.forEach((x, i) => sh[i ? 'lineTo' : 'moveTo'](x, ry(x) + lo)); xs.reverse().forEach((x) => sh.lineTo(x, ry(x) + hi)); return G.slab(sh, d, 0.006).translate(0, 0, z); };
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xe9e3cd }), 'road', strip(-0.01, 0.095, -0.43, 0.02)));
  const posts = [[strip(0.04, 0.05, -0.405, 0.004), 0xf0b830], [strip(-0.035, -0.005, -0.4, 0.02), 0x8a887c]];
  for (let i = 0; i < 8; i++) { const x = 0.45 + i * 0.145; posts.push([G.cyl(0.008, 0.008, 0.085, x, ry(x) + 0.125, -0.41, 0, 0, 0, 10), 0xb8bcc0]); }
  posts.push([tube(Array.from({ length: 9 }, (_, i) => [0.45 + i * 0.127, ry(0.45 + i * 0.127) + 0.155, -0.405]), 0.01, 40), 0xd4d8dc]);
  g.add(still(u, posts, 'guardrail', { glow: 0.35 })); return g;
}
export function cicada(u) {
  const list = [[ball(0.024, 0, 0, 0, 0.85, 1.5, 0.8), 0x4a3418], [ball(0.017, 0, 0.038, 0.004, 1.15, 0.8, 1), 0x2a1c0c], [ball(0.007, -0.016, 0.044, 0.012), 0x8a1c10], [ball(0.007, 0.016, 0.044, 0.012), 0x8a1c10]];
  for (const s of [-1, 1]) list.push([ball(0.018, s * 0.015, -0.028, 0.012, 0.55, 2.2, 0.2), 0xb8c8b8], [tube([[s * 0.01, 0.015, 0], [s * 0.042, 0.03, 0], [s * 0.046, 0.01, -0.008]], 0.0028, 8), 0x2a1c0c]);
  return still(u, list, 'cicada', { glow: 0.3 }); }
