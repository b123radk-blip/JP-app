// Props of フォーク: the silver fork (its own mirror-like shader), the white plate on a dark table, the spaghetti nest
// (twisted by a uniform in the vertex shader), the coil wound on the prongs (grown by draw range), basil and drips.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, lathe, tube, sheet } from './toy-people-kit.js';
import { rand } from './timeline.js';

const TAU = Math.PI * 2;

function silver(tint = 1) {
  return new THREE.ShaderMaterial({ uniforms: { k: { value: tint } }, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 n, p; varying float h; void main(){ n = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.); p = m.xyz; h = position.y / length(modelMatrix[1].xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: `uniform float k; varying vec3 n, p; void main(){ vec3 N = normalize(n), V = normalize(-p); if (dot(N, V) < 0.) N = -N; vec3 r = reflect(-V, N);
      vec3 c = mix(vec3(.22, .19, .19), vec3(.76, .80, .87), smoothstep(-.7, .7, r.y + .18 * sin(p.y * 17. + p.x * 9.)));
      c *= 1. - .68 * exp(-pow((r.x - .3 - .08 * sin(p.y * 7.)) / .15, 2.));
      c += vec3(1., .86, .66) * .75 * exp(-pow((r.x + .55 + .12 * sin(p.y * 11.)) / .19, 2.));
      c += vec3(.75, .85, 1.) * .55 * exp(-pow((r.x - .72) / .12, 2.));
      c += pow(max(0., dot(r, normalize(vec3(-.35, .5, .8)))), 40.) * .9;
      c += .12 * pow(1. - max(0., dot(N, V)), 2.);
      gl_FragColor = vec4(min(c * k, vec3(1.)), 1.);
      #include <colorspace_fragment>
    }` });
}

// the fork: prong tips at y = 0, the end of the handle at y = 0.93; faces +z
export function fork(u) {
  const bend = (y) => y < 0.36 ? 0.055 * (1 - y / 0.36) ** 2 : y < 0.6 ? -0.035 * Math.sin(Math.PI * (y - 0.36) / 0.48) : -0.035 + 0.035 * (y - 0.6) / 0.33;
  const prongs = [-0.075, -0.025, 0.025, 0.075].map((cx) => sheet(18, 14, (s, t) => {
    const y = s * 0.37, grow = Math.min(1, 0.1 + Math.pow(y / 0.2, 0.75) * 0.9), a = t * TAU, x = cx * (0.88 + 0.12 * Math.min(1, y / 0.16));
    return [x + 0.0158 * grow * Math.cos(a), y, bend(y) + 0.012 * grow * Math.sin(a)];
  }));
  const s = new THREE.Shape(), X = 0.0915;
  s.moveTo(-X, 0.35);
  for (const c of [-0.05, 0, 0.05]) { s.lineTo(c - 0.012, 0.35); s.quadraticCurveTo(c, 0.39, c + 0.012, 0.35); }
  s.lineTo(X, 0.35); s.bezierCurveTo(X + 0.004, 0.44, 0.022, 0.46, 0.021, 0.54); s.bezierCurveTo(0.02, 0.66, 0.052, 0.76, 0.052, 0.86);
  s.bezierCurveTo(0.052, 0.95, -0.052, 0.95, -0.052, 0.86); s.bezierCurveTo(-0.052, 0.76, -0.02, 0.66, -0.021, 0.54); s.bezierCurveTo(-0.022, 0.46, -X - 0.004, 0.44, -X, 0.35);
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.005, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -0.008);
  const bent = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend(p.getY(i))); return g; };
  const flat = bent(subdivide(body));
  const line = [[-0.008, 0.56], [-0.016, 0.66], [-0.037, 0.77], [-0.039, 0.87], [-0.022, 0.908], [0, 0.915], [0.022, 0.908], [0.039, 0.87], [0.037, 0.77], [0.016, 0.66], [0.008, 0.56]];
  const g = new THREE.Group(); g.name = 'fork';
  const add = (geo, m, name) => { const x = new THREE.Mesh(geo.scale(u, u, u), m); x.name = name; g.add(x); };
  for (const p of prongs) p.computeVertexNormals();
  add(merge(prongs), silver(1.04), 'prongs'); add(flat, silver(), 'fork-body');
  add(bent(tube(line.map(([x, y]) => [x, y, 0.0165]), 0.0035, 80)), silver(0.55), 'fork-line');
  return g;
}
// split long triangles so that the flat faces can follow the bend
function subdivide(g) {
  let p = Array.from(g.attributes.position.array);
  for (let k = 0; k < 3; k++) {
    const out = [];
    for (let i = 0; i < p.length; i += 9) {
      const v = [0, 3, 6].map((o) => p.slice(i + o, i + o + 3)), len = v.map((a, j) => Math.hypot(...a.map((x, c) => x - v[(j + 1) % 3][c]))), j = len.indexOf(Math.max(...len));
      if (len[j] < 0.035) { out.push(...p.slice(i, i + 9)); continue; }
      const a = v[j], b = v[(j + 1) % 3], c = v[(j + 2) % 3], m = a.map((x, q) => (x + b[q]) / 2);
      out.push(...a, ...m, ...c, ...m, ...b, ...c);
    }
    p = out;
  }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.computeVertexNormals(); return h;
}

const pasta = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: 0x4a1c04, emissiveIntensity: 0.55 });
const YELLOW = new THREE.Color(0xf6bd4a), RED = new THREE.Color(0xc4300f);
function paint(g, fn) {
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.copy(YELLOW).lerp(RED, Math.max(0, Math.min(1, fn(p.getX(i), p.getY(i), p.getZ(i))))); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}

// the mound on the plate, origin on the plate's floor. m.swirl.value turns it, most in the middle.
export function nest(u) {
  const list = [];
  for (let i = 0; i < 80; i++) {
    const r = 0.045 + 0.2 * Math.pow(rand(i, 1), 0.7), a0 = rand(i, 2) * TAU, len = 1.6 + rand(i, 3) * 2.4, cx = (rand(i, 4) - 0.5) * 0.07, cz = (rand(i, 5) - 0.5) * 0.07;
    const y0 = 0.012 + 0.11 * Math.max(0, 1 - (r / 0.27) ** 2) * (0.3 + 0.7 * rand(i, 6)), pts = [];
    for (let k = 0; k <= 8; k++) { const a = a0 + len * k / 8, rr = r * (1 + 0.14 * Math.sin(k * 1.7 + i)); pts.push([cx + Math.cos(a) * rr, y0 + 0.014 * Math.sin(k * 1.3 + i * 2) - (k === 0 || k === 8 ? 0.02 : 0), cz + Math.sin(a) * rr]); }
    pts.forEach((p) => { p[1] = Math.max(0.008, p[1]); });
    list.push(tube(pts, 0.0078, 32));
  }
  const geo = merge(list);
  paint(geo, (x, y, z) => (y - 0.055) * 8 + 0.25 * Math.sin(x * 31 + z * 17) - Math.hypot(x, z) * 2 + 0.3);
  const m = pasta(), swirl = { value: 0 };
  m.onBeforeCompile = (s) => {
    s.uniforms.swirl = swirl; s.uniforms.uu = { value: u };
    s.vertexShader = 'uniform float swirl, uu;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; { float a = swirl * max(0., 1. - length(position.xz) / (.34 * uu)); transformed.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xz; }');
  };
  const mesh = new THREE.Mesh(geo.scale(u, u, u), m); mesh.name = 'spaghetti'; mesh.swirl = swirl; return mesh;
}
export function sauce(u) {
  const g = new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1 + 0.16 * Math.sin(Math.atan2(z, x) * 5) + 0.09 * Math.sin(Math.atan2(z, x) * 9 + 1); p.setXYZ(i, x * 0.135 * w, y * 0.042 + 0.006 * Math.sin(x * 14) * Math.sin(z * 13), z * 0.115 * w); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g.translate(0, 0.104, 0).scale(u, u, u), new THREE.MeshPhysicalMaterial({ color: 0xb3220c, roughness: 0.25, clearcoat: 1, emissive: 0x4a0a02 })); m.name = 'sauce'; return m;
}

// the coil round the prongs (fork space). grow(k): the strands wind on; all wind together
export function coil(u) {
  const N = 13, SEG = 90, parts = [];
  for (let i = 0; i < N; i++) {
    const f = (i + 0.5) / N, y0 = 0.075 + 0.165 * f + 0.015 * (rand(i, 1) - 0.5), a0 = rand(i, 2) * TAU, turns = 1.7 + rand(i, 3) * 0.8, fat = Math.sin(Math.PI * (0.12 + 0.76 * f)), pts = [];
    for (let k = 0; k <= 30; k++) { const s = k / 30, a = a0 + turns * TAU * s, w = 0.78 + 0.3 * fat + 0.05 * Math.sin(k + i); pts.push([0.11 * w * Math.cos(a), y0 + (s - 0.5) * 0.045 * (i % 2 ? 1 : -1) + 0.008 * Math.sin(a * 2 + i), 0.02 + 0.062 * w * Math.sin(a)]); }
    parts.push(tube(pts, 0.0095, SEG));
  }
  const geo = paint(merge(parts), (x, y, z) => 0.35 + 0.45 * Math.sin(x * 46 + y * 41) * Math.sin(z * 50 + y * 37) + 0.15 * Math.sin(y * 210)), per = parts[0].index.count, each = geo.index.array, order = [], step = per / SEG;
  for (let s = 0; s < SEG; s++) for (let i = 0; i < N; i++) for (let j = 0; j < step; j++) order.push(each[i * per + s * step + j]);
  geo.setIndex(order);
  const m = new THREE.Mesh(geo.scale(u, u, u), pasta()); m.name = 'coil';
  const core = new THREE.Mesh(paint(G.sphere(1, 0, 0, 0, 0.082, 0.082, 0.047), () => 0.75).scale(u, u, u), pasta()); core.name = 'coil-core'; core.position.set(0, 0.158 * u, 0.02 * u);
  const g = new THREE.Group(); g.name = 'coil-set'; g.add(m, core);
  g.grow = (k) => { geo.setDrawRange(0, Math.floor(k * SEG) * N * step); core.scale.setScalar(Math.max(0.001, k)); g.visible = k > 0.005; };
  return g;
}
// a loose end of spaghetti hanging from its origin
export function end(u, len, side) {
  const g = new THREE.Group(); g.name = 'end';
  const geo = tube([[0, 0.01, 0], [side * 0.018, -len * 0.35, 0.008], [side * 0.008, -len * 0.7, 0], [side * 0.03, -len, 0]], 0.0092, 24);
  const m = new THREE.Mesh(paint(merge([geo, G.sphere(0.0092, side * 0.03, -len, 0)]), (x, y) => 0.15 - y * 2.5).scale(u, u, u), pasta()); m.name = 'end-strand'; g.add(m); return g;
}
export const drop = (u) => still(u, [[G.sphere(0.014, 0, 0, 0, 0.9, 1.25, 0.9), 0xc4300f]], 'drip', { glow: 0.5, roughness: 0.2 });

export function plate(u) {
  const g = lathe([[0, 0], [0.26, 0], [0.3, 0.004], [0.425, 0.046], [0.442, 0.052], [0.438, 0.062], [0.418, 0.062], [0.315, 0.026], [0.285, 0.014], [0.15, 0.01], [0, 0.01]], 1, 72);
  const m = new THREE.Mesh(g.scale(u, u, u), new THREE.MeshPhysicalMaterial({ color: 0xe9e6df, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1, emissive: 0x5a554e, emissiveIntensity: 0.5 })); m.name = 'plate'; return m;
}
export function basil(u) {
  const s = new THREE.Shape(); s.moveTo(-0.085, 0); s.bezierCurveTo(-0.04, 0.062, 0.05, 0.055, 0.095, 0); s.bezierCurveTo(0.05, -0.055, -0.04, -0.062, -0.085, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 20 }).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 3.6 * p.getZ(i) ** 2 + 1.6 * p.getX(i) ** 2);
  g.computeVertexNormals();
  return still(u, [[g, 0x2e8a32], [tube([[-0.105, 0.02, 0], [-0.05, 0.009, 0], [0.01, 0.007, 0], [0.085, 0.017, 0]], 0.0032, 20), 0x8fc466]], 'basil', { glow: 0.3, roughness: 0.45 });
}
