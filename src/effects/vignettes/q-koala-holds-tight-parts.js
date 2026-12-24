// Props for q-koala-holds-tight: soft furred koala parts (body, head, stretching legs, small gripping hands), a eucalyptus
// with pale peeling bark and sickle leaves, far hills. Plan units, u = 1.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export const MOM = [0x85818c, 0x99959f], BABY = [0xc6c2cc, 0xdcd8e2];
const PALE = 0xece8e4, SKIN = 0x2e272c, NOSE = 0x17141a, CLAW = 0x0c0a0c;

// tufts of fur lying back over an ellipsoid (two independent steps, so they cover it evenly)
function fur(list, [cx, cy, cz], [rx, ry, rz], n, len, cols, comb = [1, -0.35, 0]) {
  const cone = new THREE.ConeGeometry(len * 0.3, len, 5, 1, true).translate(0, len * 0.28, 0), back = new THREE.Vector3(...comb).normalize();
  list.push([new THREE.SphereGeometry(1, 30, 20).scale(rx, ry, rz).translate(cx, cy, cz), cols[0]]);
  for (let i = 0; i < n; i++) {
    const h = 1 - 2 * ((i * 0.7549) % 1), a = ((i * 0.5698) % 1) * 6.28319, s = Math.sqrt(1 - h * h), d = [s * Math.cos(a), h, s * Math.sin(a)];
    const nor = new THREE.Vector3(d[0] / rx, d[1] / ry, d[2] / rz).normalize(), dir = nor.clone().multiplyScalar(0.55).add(back).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(Y, dir);
    list.push([cone.clone().applyQuaternion(q).translate(cx + d[0] * rx * 0.97, cy + d[1] * ry * 0.97, cz + d[2] * rz * 0.97), cols[(i * 7) % 3 === 0 ? 1 : 0]]);
  }
  return list;
}
const part = (u, list, name, glow = 0.3) => still(u, list, name, { glow, roughness: 0.95 });
export function body(u, name, at, r, n, len, cols, belly) {
  const list = fur([], at, r, n, len, cols);
  if (belly) fur(list, [at[0] - r[0] * 0.45, at[1] - r[1] * 0.3, at[2]], [r[0] * 0.45, r[1] * 0.62, r[2] * 0.97], Math.round(n * 0.18), len, [0xd8d4d6, PALE]);
  return part(u, list, name);
}
// a koala's head, nose toward +z, middle at the origin; R its radius. eyes: 'open' and 'shut' are two meshes
export function head(u, R, cols, name) {
  const g = new THREE.Group(); g.name = name;
  const list = fur([], [0, 0, 0], [R * 1.05, R * 0.95, R * 0.92], name === 'mom-head' ? 340 : 200, R * 0.2, cols, [0, -0.5, -1]);
  for (const s of [-1, 1]) {                                     // round ears with white fringes
    fur(list, [s * R * 0.98, R * 0.72, -R * 0.08], [R * 0.52, R * 0.52, R * 0.26], 60, R * 0.34, [cols[0], PALE], [s, 0.7, 0]);
    list.push([G.sphere(R * 0.31, s * R * 0.94, R * 0.69, R * 0.11, 1, 1, 0.6), 0xd9b8bc]);
    fur(list, [s * R * 0.9, R * 0.62, R * 0.19], [R * 0.2, R * 0.2, R * 0.1], 30, R * 0.24, [PALE, PALE], [s * 0.3, -0.5, 1]);
  }
  fur(list, [0, -R * 0.55, R * 0.55], [R * 0.45, R * 0.28, R * 0.34], 50, R * 0.14, [0xd8d4d6, PALE], [0, -1, -0.3]);
  list.push([G.sphere(R * 0.27, 0, -R * 0.1, R * 0.92, 0.92, 1.35, 0.6), NOSE], [G.sphere(R * 0.07, -R * 0.07, R * 0.08, R * 1.07, 1.3, 0.8, 0.5), 0x5a525c],
    [tube([[-R * 0.17, -R * 0.56, R * 0.86], [0, -R * 0.61, R * 0.9], [R * 0.17, -R * 0.56, R * 0.86]], R * 0.025), SKIN]);
  g.add(part(u, list, `${name}-fur`));
  const open = [], shut = [], mum = name === 'mom-head';
  for (const s of [-1, 1]) {
    const x = s * R * 0.45;
    open.push([G.sphere(R * 0.11, x, R * 0.12, R * 0.87), CLAW], [G.sphere(R * 0.032, x - R * 0.04, R * 0.16, R * 0.97), 0xffffff]);
    shut.push([tube([[x + s * R * 0.14, R * 0.24, R * 0.9], [x - s * R * 0.08, R * 0.12, R * 0.97], [x + s * R * 0.14, R * 0.04, R * 0.9]], R * 0.04), CLAW],
      [tube([[x - s * R * 0.14, R * 0.3, R * 0.9], [x + s * R * 0.16, R * 0.34, R * 0.88]], R * 0.028), 0x4a444e]);
  }
  g.userData.open = part(u, open, `${name}-eyes`, 0.4); g.add(g.userData.open);
  if (!mum) { g.userData.shut = part(u, shut, `${name}-shut`, 0.2); g.add(g.userData.shut); }
  return g;
}
// a furry leg that always reaches from a to b: built 1 long along +y, stretched each frame
export function leg(u, r0, r1, len, cols, name) {
  const list = [[new THREE.CylinderGeometry(r1, r0, len, 16, 5, true).translate(0, len / 2, 0), cols[0]], [new THREE.SphereGeometry(r0, 14, 10), cols[0]], [new THREE.SphereGeometry(r1, 14, 10).translate(0, len, 0), cols[0]]];
  const cone = new THREE.ConeGeometry(0.009, 0.034, 5, 1, true).translate(0, 0.008, 0).scale(1, 1, 0.5);
  for (let i = 0; i < 120; i++) {
    const h = (i * 0.7549) % 1, a = ((i * 0.5698) % 1) * 6.28319, r = r0 + (r1 - r0) * h, n = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const q = new THREE.Quaternion().setFromUnitVectors(Y, n.clone().multiplyScalar(0.45).add(new THREE.Vector3(0, -0.8, 0)).normalize());
    list.push([cone.clone().applyQuaternion(q).translate(n.x * r * 0.97, h * len, n.z * r * 0.97), cols[i % 3 ? 0 : 1]]);
  }
  const m = part(u, list, name), a = new THREE.Vector3(), d = new THREE.Vector3();
  m.span = (p, q) => {
    a.set(p[0] * u, p[1] * u, p[2] * u); d.set(q[0] * u, q[1] * u, q[2] * u).sub(a);
    const l = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, l / (len * u), 1);
  };
  return m;
}
// a small koala hand gripping: the pad at the origin, three fingers reaching to -x and curling into the fur (-z), two thumbs below;
// k scales it. `side` -1 mirrors it for the far side
export function pawList(k, side, SKIN = 0x2e272c) {
  const list = [[G.sphere(0.036, 0.006, -0.004, -0.006, 1.2, 1.05, 0.7), SKIN]];
  const digit = (pts) => {
    list.push([tube(pts, 0.0128), SKIN], [G.sphere(0.013, ...pts[0]), SKIN]);
    const [p, q] = [pts[pts.length - 2], pts[pts.length - 1]].map((x) => new THREE.Vector3(...x)), d = q.clone().sub(p).normalize();
    list.push([new THREE.ConeGeometry(0.0075, 0.016, 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d)).translate(q.x + d.x * 0.007, q.y + d.y * 0.007, q.z + d.z * 0.007), CLAW]);
    list.push([G.sphere(0.0129, ...pts[pts.length - 1]), SKIN]);
  };
  digit([[0, 0.016, 0.004], [-0.032, 0.033, 0.012], [-0.055, 0.03, -0.002], [-0.063, 0.022, -0.022]]);
  digit([[-0.006, 0.0, 0.008], [-0.042, 0.006, 0.018], [-0.066, 0.002, 0.004], [-0.073, -0.004, -0.018]]);
  digit([[0, -0.015, 0.006], [-0.033, -0.024, 0.014], [-0.056, -0.028, 0.0], [-0.063, -0.028, -0.022]]);
  digit([[0.012, -0.018, 0.006], [0.0, -0.046, 0.012], [-0.018, -0.056, -0.004], [-0.026, -0.056, -0.022]]);
  digit([[0.028, -0.01, 0.004], [0.026, -0.042, 0.008], [0.014, -0.058, -0.008], [0.008, -0.062, -0.024]]);
  return list.map(([g, c]) => [g.scale(k, k, k * side), c]);
}
export function paws(u, list, name) { const m = part(u, list, name, 0.22); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; return m; }
// fur standing up round the fingers, so that they sit deep in it
export function tuftList(cols, at) { const list = [], cone = new THREE.ConeGeometry(0.008, 0.042, 5, 1, true).translate(0, 0.016, 0);
  for (let i = 0; i < 40; i++) { const x = -0.105 + ((i * 0.7549) % 1) * 0.13, y = -0.08 + ((i * 0.5698) % 1) * 0.135; if (x > -0.06 && x < 0.03 && Math.abs(y) < 0.045) continue; list.push([cone.clone().rotateZ(-1.5 + (i % 5) * 0.16).translate(at[0] + x, at[1] + y, at[2]), cols[i % 2]]); }
  return list; }
export const tufts = (u, list) => part(u, list, 'tufts');

// ---- the tree ----
function bark(u, pts, r0, r1, name, seg = 60) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), geo = new THREE.TubeGeometry(curve, seg, 1, 24, false), p = geo.attributes.position, col = [], c = new THREE.Color(), at = new THREE.Vector3();
  const tones = [0xe8dcc4, 0xd8c4a0, 0xbfa888, 0xece6d8, 0xa8a49c, 0xc88c60].map((x) => new THREE.Color(x));
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, at); const r = r0 + (r1 - r0) * i / seg;
    for (let j = 0; j <= 24; j++) {
      const n = i * 25 + j, a = j / 24 * 6.28319, s = i / seg * 22;
      const patch = Math.sin(s * 1.3 + Math.sin(a * 2) * 2.2) + Math.sin(s * 0.57 - a * 3 + 1.7) + Math.sin(s * 3.1 + a) * 0.5;
      const k = 1 + 0.03 * Math.sin(a * 9 + s) + (patch > 0.9 ? 0.05 : 0);
      p.setXYZ(n, at.x + (p.getX(n) - at.x) * r * k, at.y + (p.getY(n) - at.y) * r * k, at.z + (p.getZ(n) - at.z) * r * k);
      c.copy(tones[patch > 1.5 ? 5 : patch > 0.9 ? 2 : patch > 0.1 ? 1 : patch > -0.9 ? 0 : patch > -1.5 ? 3 : 4]); c.offsetHSL(0, 0, 0.02 * Math.sin(a * 17 + s * 5)); col.push(c.r, c.g, c.b);
    }
  }
  geo.computeVertexNormals(); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, emissive: 0x6a5c48, emissiveIntensity: 0.3 })); m.name = name; return m;
}
export const trunk = (u) => bark(u, [[1.39, -0.02, -0.14], [1.36, 0.3, -0.13], [1.34, 0.55, -0.13], [1.37, 0.85, -0.14], [1.33, 1.17, -0.15]], 0.095, 0.05, 'trunk');
export const limb = (u) => bark(u, [[-0.01, -0.01, -0.02], [-0.25, 0.0, 0], [-0.55, 0.0, 0], [-0.85, -0.005, 0], [-1.05, 0.03, -0.03]], 0.078, 0.03, 'limb');
const LEAF = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.05, -0.035, 0.012, -0.17); s.quadraticCurveTo(-0.022, -0.06, 0, 0); return new THREE.ShapeGeometry(s, 6); })();
export const leafGeo = LEAF;
export function clump(u, n, spread, name, seed = 0) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + seed) * 0.7549) % 1, b = ((i + seed) * 0.5698) % 1;
    const x = (a - 0.5) * spread, y = (b - 0.5) * spread * 0.55;
    list.push([LEAF.clone().scale(0.75, 0.8, 1).rotateZ((a * 7 % 1 - 0.5) * 1.6).rotateY((b * 5 % 1 - 0.5) * 1.2).translate(x, y, (a * 3 % 1 - 0.5) * 0.08), [0x5c8c64, 0x78a474, 0x477458, 0x92b484][i % 4]]);
    if (i % 3 === 0) list.push([tube([[0, 0.02, 0], [x * 0.6, y * 0.6 + 0.015, 0], [x, y, 0]], 0.003), 0x8a5c44]);
  }
  const m = still(u, list, name, { glow: 0.32, roughness: 0.6 }); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; return m;
}
export function hills(u) {
  const hill = (x0, x1, h, z, c, k) => { const s = new THREE.Shape(); s.moveTo(x0, 0); for (let i = 0; i <= 24; i++) { const q = i / 24; s.lineTo(x0 + (x1 - x0) * q, h * Math.pow(Math.sin(Math.PI * Math.min(1, q * 0.94 + 0.03)), 0.6) * (0.8 + 0.2 * Math.sin(q * 9 + k))); } s.lineTo(x1, 0); return [G.slab(s, 0.02, 0.3).translate(0, 0, z), c]; };
  const list = [hill(0.34, 1.55, 0.27, -0.45, 0x8fb0bc, 1), hill(0.5, 1.55, 0.17, -0.42, 0x7c9c70, 3), hill(0.34, 1.2, 0.09, -0.38, 0xa8a458, 5), [rbox(1.1, 0.03, 0.3, 0.012).translate(0.93, -0.012, -0.25), 0x9c8c48]];
  for (let i = 0; i < 22; i++) { const x = 0.45 + ((i * 0.7549) % 1) * 0.95, y = 0.03 + ((i * 0.5698) % 1) * 0.07; list.push([new THREE.SphereGeometry(0.022, 10, 8).scale(1, 0.8, 0.5).translate(x, y + 0.022, -0.36), i % 2 ? 0x4c7450 : 0x62885c], [new THREE.CylinderGeometry(0.003, 0.003, 0.025, 6).translate(x, y, -0.36), 0x8a6c50]); }
  const m = still(u, list, 'hills', { glow: 0.42 }), mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, transparent: true });
  mt.onBeforeCompile = (sh) => {                                 // the far land fades out at the sides instead of ending
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vX;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvX = position.x * ${(1 / u).toFixed(5)};`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vX;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * .42;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= smoothstep(.34, .66, vX) * (1. - smoothstep(1.3, 1.56, vX));');
  };
  mt.customProgramCacheKey = () => 'far-hills'; m.material = mt; return m;
}
// wind-torn clouds racing across: `ph` shifts them one whole picture per 1
export function clouds(u) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3 * u, 1.05 * u).translate(1.0 * u, 0.68 * u, -0.52 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mod(i.x, per), b = mod(i.x + 1., per);
        return mix(mix(h(vec2(a, i.y)), h(vec2(b, i.y)), f.x), mix(h(vec2(a, i.y + 1.)), h(vec2(b, i.y + 1.)), f.x), f.y); }
      void main(){ float x = q.x - ph; vec2 p = vec2(x * 3., q.y * 6.5 + q.x * .6);
        float d = n(p, 3.) * .55 + n(p * 2., 6.) * .28 + n(p * 4., 12.) * .12 + n(p * 8., 24.) * .06;
        float a = smoothstep(.5, .72, d); vec3 c = mix(vec3(.55, .66, .82), vec3(1., .98, .96), smoothstep(.55, .8, d));
        a *= smoothstep(0., .3, q.x) * smoothstep(1., .72, q.x) * smoothstep(0., .25, q.y) * smoothstep(1., .7, q.y);
        gl_FragColor = vec4(c, a * .9);\n#include <colorspace_fragment>\n } ` }));
  m.name = 'clouds'; m.renderOrder = -2; m.userData.flies = true; m.userData.U = U; return m;
}
