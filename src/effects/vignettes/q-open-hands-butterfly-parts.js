// Props for q-open-hands-butterfly: the blue butterfly with gold edges, its gold dust, the jasmine sprig, soft garden
// lights far behind and the gold rays that leak between the fingers. Unit space; still() scales.
import * as THREE from 'three';
import { still, ball, tube, sheet } from './toy-people-kit.js';
import { rand } from './timeline.js';

// wing outlines in the wing's own plane: x outward from the body, y up
const FORE = [[0.006, 0.006], [0.05, 0.1], [0.13, 0.15], [0.19, 0.145], [0.195, 0.105], [0.165, 0.05], [0.14, 0.012], [0.07, -0.004], [0.006, -0.008]];
const HIND = [[0.006, -0.004], [0.08, 0.004], [0.135, -0.02], [0.14, -0.065], [0.11, -0.11], [0.07, -0.128], [0.035, -0.1], [0.012, -0.055]];

function outline(pts) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');
  return c.getPoints(60).slice(0, 60).map((p) => new THREE.Vector2(p.x, p.y));
}
function layer(pts, k, centre, z) {
  const shape = new THREE.Shape(outline(pts).map((p) => new THREE.Vector2(centre[0] + (p.x - centre[0]) * k, centre[1] + (p.y - centre[1]) * k)));
  return [new THREE.ShapeGeometry(shape).translate(0, 0, z), new THREE.ShapeGeometry(shape).translate(0, 0, -z)];
}

export function wing(u, side) {
  const list = [];
  for (const [pts, mid, vein] of [[FORE, [0.09, 0.066], 0.19], [HIND, [0.068, -0.052], 0.13]]) {
    for (const [k, colour, z] of [[1.07, 0xffc23a, 0.0006], [0.95, 0x0a1250, 0.0016], [0.83, 0x1238c8, 0.0026], [0.6, 0x1a78f0, 0.0036], [0.34, 0x52c8ff, 0.0046]])
      for (const g of layer(pts, k, k > 0.9 ? mid : [mid[0] * 0.8, mid[1] * 0.8], z)) list.push([g, colour]);
    const tips = outline(pts);
    for (let i = 4; i < 54; i += 4) {                                // gold pearls just inside the edge
      const p = tips[i], x = mid[0] + (p.x - mid[0]) * 0.89, y = mid[1] + (p.y - mid[1]) * 0.89;
      if (x > 0.035) for (const z of [0.004, -0.004]) list.push([ball(0.0042, x, y, z, 1, 1, 0.5, 8), 0xffe08a]);
    }
    for (let i = 0; i < 5; i++) {                                    // veins from the root
      const p = tips[8 + i * 7];
      for (const z of [0.0056, -0.0056]) list.push([tube([[0.008, 0, z], [p.x * 0.45, p.y * 0.5, z], [p.x * 0.72, p.y * 0.74, z]], 0.0012, 10), 0x081048]);
    }
  }
  const m = still(u, list, side > 0 ? 'wing-r' : 'wing-l', { glow: 0.55, roughness: 0.65 });
  if (side < 0) m.scale.x = -1;
  return m;
}

export function body(u) {
  const list = [[ball(0.014, 0, -0.035, 0, 0.8, 2.8, 0.8), 0x14183a], [ball(0.017, 0, 0.008, 0, 0.9, 1.35, 0.9), 0x1c2250], [ball(0.015, 0, 0.038, 0), 0x14183a]];
  for (const s of [-1, 1]) {
    list.push([tube([[s * 0.006, 0.048, 0], [s * 0.028, 0.095, 0.006], [s * 0.05, 0.125, 0.012]], 0.0022, 16), 0xe8b850], [ball(0.0065, s * 0.052, 0.128, 0.012), 0xffd46a], [ball(0.006, s * 0.01, 0.042, 0.01), 0x6090e0]);
    for (let i = 0; i < 3; i++) list.push([tube([[s * 0.008, 0.012 - i * 0.018, 0.008], [s * 0.028, -0.004 - i * 0.022, 0.022], [s * 0.034, -0.03 - i * 0.022, 0.016]], 0.0022, 10), 0x2a2e60]);
  }
  return still(u, list, 'butterfly-body', { glow: 0.3 });
}

export function jasmine(u) {
  const list = [], stem = [[0, 0, 0], [-0.02, 0.14, 0.01], [0.01, 0.28, 0.02], [-0.06, 0.42, 0.01], [-0.12, 0.5, 0]];
  list.push([tube(stem, 0.0065, 40), 0x4f6a30]);
  for (const b of [[[-0.015, 0.13, 0.01], [0.06, 0.2, 0.02], [0.1, 0.29, 0.02]], [[0.008, 0.27, 0.02], [-0.07, 0.3, 0.04], [-0.12, 0.34, 0.05]], [[-0.02, 0.36, 0.015], [0.04, 0.44, 0.01], [0.055, 0.52, 0.01]]]) list.push([tube(b, 0.0042, 20), 0x4f6a30]);
  const leaf = (x, y, z, a, len) => list.push([sheet(12, 4, (s, t) => {
    const w = (t - 0.5) * len * 0.5 * Math.sin(Math.PI * s), c = Math.cos(a), k = Math.sin(a);
    return [x + c * len * s - k * w, y + k * len * s + c * w, z + Math.abs(t - 0.5) * 0.02];
  }), 0x3f6e34], [tube([[x, y, z + 0.003], [x + Math.cos(a) * len * 0.9, y + Math.sin(a) * len * 0.9, z + 0.003]], 0.0016, 8), 0x7a9a4a]);
  for (const [x, y, a, l] of [[-0.02, 0.1, 2.8, 0.11], [-0.02, 0.1, 0.3, 0.12], [0, 0.22, 3.4, 0.1], [0.01, 0.28, 0.1, 0.11], [-0.04, 0.38, 3.0, 0.095], [-0.04, 0.38, 0.9, 0.08], [0.05, 0.19, -0.5, 0.08]]) leaf(x, y, 0.005, a, l);
  for (const [x, y, z, s] of [[0.1, 0.3, 0.035, 1], [-0.125, 0.345, 0.065, 1.1], [0.057, 0.535, 0.025, 0.9], [-0.12, 0.505, 0.015, 1], [-0.07, 0.47, 0.03, 0.75]]) {
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 + x * 20;
      list.push([ball(0.017 * s, x + 0.022 * s * Math.cos(a), y + 0.022 * s * Math.sin(a), z, 1.35, 0.7, 0.3, 10).translate(-x - 0.022 * s * Math.cos(a), -y - 0.022 * s * Math.sin(a), 0).rotateZ(a).translate(x + 0.022 * s * Math.cos(a), y + 0.022 * s * Math.sin(a), 0), 0xfffaf0]);
    }
    list.push([ball(0.007 * s, x, y, z + 0.008), 0xf2d060]);
  }
  for (const [x, y] of [[0.115, 0.335], [0.03, 0.55], [-0.15, 0.52]]) list.push([ball(0.012, x, y, 0.02, 0.8, 1.6, 0.8, 10), 0xf8e8e4]);
  return still(u, list, 'jasmine', { glow: 0.28 });
}

const additive = (uni, vert, frag) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
function quads(u, n, each) {
  const pos = [], corner = [], data = [], idx = [];
  for (let i = 0; i < n; i++) {
    const d = each(i);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(d.x * u, d.y * u, d.z * u); corner.push(a, b); data.push(d.a, d.b, d.c, d.d); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('corner', new THREE.Float32BufferAttribute(corner, 2)); g.setAttribute('data', new THREE.Float32BufferAttribute(data, 4)); g.setIndex(idx);
  return g;
}
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.userData = { uni: m.uniforms, flies: true }; return o; };

// big soft round lights far behind, drifting a little
export function bokeh(u) {
  const g = quads(u, 26, (i) => ({ x: 0.4 + rand(i, 1) * 1.05, y: 0.12 + rand(i, 2) * 0.95, z: -0.5 - rand(i, 3) * 0.1, a: 0.025 + 0.055 * rand(i, 4) ** 2, b: rand(i, 5), c: 0.1 + 0.2 * rand(i, 6), d: 0 }));
  return mesh(g, additive({ uU: { value: u }, uPh: { value: 0 } },
    'attribute vec2 corner; attribute vec4 data; uniform float uU, uPh; varying vec2 q; varying vec2 k; void main(){ q = corner; k = data.yz; vec3 p = position + vec3(sin(uPh*6.2832 + data.y*20.0)*0.012, cos(uPh*6.2832 + data.y*31.0)*0.012, 0.0)*uU; p.xy += corner*data.x*uU; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }',
    `uniform float uPh; varying vec2 q; varying vec2 k; void main(){ float r = length(q); if (r > 1.0) discard; vec3 c = k.x < 0.55 ? vec3(1.0,0.62,0.25) : k.x < 0.8 ? vec3(1.0,0.85,0.55) : vec3(0.35,0.65,0.6);
      gl_FragColor = vec4(c, k.y * smoothstep(1.0, 0.65, r) * (0.85 + 0.15*sin(uPh*12.566 + k.x*40.0)));
      #include <colorspace_fragment>
    }`), 'bokeh');
}

// gold lines from one point (their root), slowly swinging; uK is their strength
export function rays(u, n = 16) {
  const g = quads(u, n, (i) => ({ x: 0, y: 0, z: 0, a: (i / n) * Math.PI * 2 + rand(i, 1) * 0.3, b: 0.2 + 0.17 * rand(i, 2), c: 0.004 + 0.006 * rand(i, 3), d: rand(i, 4) }));
  return mesh(g, additive({ uU: { value: u }, uPh: { value: 0 }, uK: { value: 1 } },
    'attribute vec2 corner; attribute vec4 data; uniform float uU, uPh; varying vec2 q; varying float s; void main(){ q = corner; float a = data.x + 0.14*sin(uPh*6.2832*2.0 + data.w*9.0); float t = corner.y*0.5+0.5; vec2 d = vec2(cos(a), sin(a)); s = 0.65 + 0.35*sin(uPh*6.2832*3.0 + data.w*25.0); vec3 p = position; p.xy += (d*t*data.y + vec2(-d.y, d.x)*corner.x*data.z*(0.4+t))*uU; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }',
    `uniform float uK; varying vec2 q; varying float s; void main(){ float t = q.y*0.5+0.5; gl_FragColor = vec4(1.0, 0.76, 0.28, uK * s * (1.0 - abs(q.x)) * smoothstep(1.0, 0.3, t) * smoothstep(0.1, 0.4, t));
      #include <colorspace_fragment>
    }`), 'rays');
}

// gold dust: small twinkling motes round the butterfly
export function dust(u, n = 60) {
  const g = quads(u, n, (i) => { const a = rand(i, 1) * 6.2832, r = Math.sqrt(rand(i, 2)); return { x: Math.cos(a) * r * 0.21, y: Math.sin(a) * r * 0.16, z: 0.02 + 0.05 * rand(i, 3), a: 0.003 + 0.005 * rand(i, 4), b: rand(i, 5), c: 0, d: 0 }; });
  return mesh(g, additive({ uU: { value: u }, uPh: { value: 0 }, uK: { value: 0 } },
    'attribute vec2 corner; attribute vec4 data; uniform float uU, uPh; varying vec2 q; varying float s; void main(){ q = corner; vec3 p = position; float f = fract(data.y + uPh*2.0); p.y += f*0.05*uU; s = sin(3.1416*f); p.xy += corner*data.x*2.0*uU; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }',
    `uniform float uK; varying vec2 q; varying float s; void main(){ float r = length(q); if (r > 1.0) discard; gl_FragColor = vec4(1.0, 0.82, 0.35, uK*s*(1.0-r));
      #include <colorspace_fragment>
    }`), 'dust');
}

// the light held inside the closed hands: one soft warm ball of light
export function core(u) {
  const g = quads(u, 1, () => ({ x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, d: 0 }));
  return mesh(g, additive({ uU: { value: u }, uK: { value: 1 } },
    'attribute vec2 corner; uniform float uU; varying vec2 q; void main(){ q = corner; vec3 p = position; p.xy += corner*vec2(0.11, 0.15)*uU; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }',
    `uniform float uK; varying vec2 q; void main(){ float r = length(q); if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(mix(vec3(1.0,0.55,0.12), vec3(1.0,0.88,0.5), k*k), uK * k * k * (3.0 - 2.0*k) * 1.2);
      #include <colorspace_fragment>
    }`), 'core');
}
