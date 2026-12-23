// Props of q-danger-road: rock faces, the broken road, the bent guard rail, the barrier, the small car and the soft light and
// mist sheets. All geometry is in unit space (plan coordinates: x from the word's right edge, y above the ground).
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, sheet } from './toy-people-kit.js';

export const ROAD = 0.57;
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const noise = (x, y) => Math.sin(x * 41 + Math.sin(y * 23) * 2) * 0.5 + Math.sin(x * 97 - y * 71) * 0.3 + Math.sin(x * 173 + y * 139) * 0.2;

// a rock face in strata: front (facing the viewer) and the broken side. edge(y) = x of the broken side, dir +1: it faces +x.
// The grid's rows follow the strata (q = layer number + 0..1), so every ledge is a clean line.
function cliff({ far, edge, y0, y1, zf, zb, dir = 1, tones, nx = 70 }) {
  const wave = (x, l) => 0.016 * Math.sin(x * 9 + l * 2.3) + 0.007 * Math.sin(x * 31 + l) + 0.05 * (hash(l + 21) - 0.5), STEP = 0.095;
  // blocks: each stratum is broken into stones of uneven width, with a soft joint between them
  const block = (x, l) => { const q = x / 0.12 + hash(l + 31) * 7 + 0.35 * Math.sin(x * 23 + l), i = Math.floor(q), e = q - i, k = Math.min(1, Math.min(e, 1 - e) * 5); return { h: hash(l * 17 + i) - 0.5, k }; };
  const rows = [];
  for (let l = Math.floor((y0 - 0.04) / STEP); l <= Math.ceil((y1 + 0.04) / STEP); l++) for (const f of [0.001, 0.2, 0.45, 0.7, 0.86, 0.999]) rows.push([l, f]);
  const ny = rows.length - 1;
  const bump = (x, l, f) => { const b = block(x, l); return (hash(l + 3) - 0.5) * 0.035 + f * 0.016 + b.h * 0.05 * b.k - 0.014 * (1 - b.k) + noise(x * 0.8, l * 0.37 + f * 0.11) * 0.018; };
  const xAt = (y, l, f) => edge(y) + dir * ((hash(l + 9) - 0.5) * 0.05 + f * 0.018 + noise(y, y * 3) * 0.008);
  const make = (nu, fn) => {
    const col = [], c = new THREE.Color();
    const g = sheet(nu, ny, (s, t) => {
      const [l, f] = rows[Math.round(t * ny)], at = (x) => Math.min(y1, Math.max(y0, (l + f) * STEP - wave(x, l + Math.round(f))));
      const [x, y, z] = fn(s, l, f, at);
      const deep = 0.04 + 0.96 * ((y - y0) / (y1 - y0)) ** 1.5;                          // darkness rises from below
      const b = block(x, l), ledge = (0.7 + 0.3 * f + (f > 0.8 ? 0.3 : 0)) * (0.55 + 0.45 * b.k) * (1 + 0.5 * b.h);
      c.set(tones[((l % tones.length) + tones.length) % tones.length]).multiplyScalar(deep * ledge * (1 + 0.14 * noise(x * 0.5, l * 0.21)));
      col.push(c.r, c.g, c.b); return [x, y, z];
    });
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
  };
  const front = make(nx, (s, l, f, at) => { const k = dir > 0 ? s : 1 - s, xe = xAt(at(edge(0.3)), l, f), x = far + (xe - far) * k; return [x, at(x), zf + bump(x, l, f)]; });
  const side = make(8, (s, l, f, at) => { const k = dir > 0 ? s : 1 - s, y = at(edge(0.3)), x = xAt(y, l, f); return [x - dir * k * 0.05, y, zf + bump(x, l, f) + (zb - zf) * k]; });
  return [front, side];
}
function backwall() {
  const c = new THREE.Color(), top = (x) => 0.36 + 0.05 * Math.sin(x * 13) + 0.025 * Math.sin(x * 31 + 1);
  const rib = (x, y) => Math.sin(x * 38 + Math.sin(y * 11) * 1.4 + Math.sin(x * 9) * 2);
  const g = sheet(60, 24, (s, t) => { const x = 0.5 + 0.9 * s, y = top(x) * t; return [x, y, -0.43 + 0.022 * rib(x, y)]; });
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); c.set(0x3a5074).multiplyScalar((0.15 + 0.85 * (y / top(x)) ** 2) * (1 + 0.3 * rib(x, y))); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
export function rocks(u) {
  const group = new THREE.Group(); group.name = 'gorge';
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, emissive: 0x151a24 });
  const parts = [], add = (geos) => parts.push(...geos);
  const near = [0x85746a, 0x574c47, 0x9a8874, 0x66594f, 0x46403f];
  add(cliff({ far: 0.13, edge: (y) => 0.84 - 0.2 * (1 - y / ROAD) ** 0.8, y0: 0, y1: ROAD - 0.05, zf: 0.13, zb: -0.19, tones: near }));
  add(cliff({ far: 1.46, edge: (y) => 1.23 + 0.12 * (1 - y / ROAD), y0: 0, y1: ROAD - 0.08, zf: -0.2, zb: -0.36, dir: -1, tones: near, nx: 30 }));
  add([backwall()]);
  const rock = new THREE.Mesh(mergeGeometries(parts).scale(u, u, u), mat); rock.name = 'rockfaces'; group.add(rock);
  return group;
}

// a flat piece with a jagged broken end: from x = a to the broken x's (front to back), y0..y0+h
function deck(a, xs, z0, z1, y0, h, left = false) {
  const s = new THREE.Shape(), n = xs.length - 1;
  s.moveTo(a, -z1); xs.forEach((x, i) => s.lineTo(x, -(z1 + (z0 - z1) * i / n))); s.lineTo(a, -z0); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
}
export const EDGE = [0.87, 0.9, 0.845, 0.88, 0.82, 0.84, 0.895, 0.855, 0.885];
export function road(u) {
  const group = new THREE.Group(); group.name = 'road';
  const wet = new THREE.MeshPhysicalMaterial({ color: 0x252a33, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.18, emissive: 0x080b12 });
  const top = new THREE.Mesh(deck(0.13, EDGE, -0.18, 0.17, ROAD - 0.028, 0.028).scale(u, u, u), wet); top.name = 'asphalt'; group.add(top);
  const list = [
    [deck(0.13, EDGE.map((x, i) => x - 0.02 - 0.02 * hash(i)), -0.18, 0.162, ROAD - 0.065, 0.033), 0x7a6a58],
    [deck(1.25, [1.26, 1.22, 1.255, 1.2, 1.23], -0.4, -0.2, ROAD - 0.07, 0.022), 0x2b3039],
    [deck(1.46, [1.26, 1.235, 1.27, 1.225, 1.25], -0.395, -0.205, ROAD - 0.1, 0.03, true), 0x6a5c4f],
  ];
  // broken stones caught in the torn edge
  EDGE.forEach((x, i) => { if (i % 2) list.push([ball(0.016 + 0.008 * hash(i), x - 0.035, ROAD - 0.06 - 0.02 * hash(i + 4), 0.15 - i * 0.038, 1.2, 0.8, 1), 0x5d5148]); });
  group.add(still(u, list, 'bed', { glow: 0.12, roughness: 0.9 }));
  const lines = [];
  for (const x of [0.2, 0.34, 0.48, 0.62, 0.76]) lines.push([pillow(0.085, 0.004, 0.018, 0.2).translate(x, ROAD + 0.004, -0.005), 0xd8d6c8]);
  lines.push([pillow(0.66, 0.004, 0.01, 0.15).translate(0.47, ROAD + 0.004, 0.14), 0xbdbcb0]);
  lines.push([pillow(0.1, 0.003, 0.012, 0.2).translate(1.34, ROAD - 0.044, -0.29), 0x8f8f86]);
  group.add(still(u, lines, 'markings', { glow: 0.35, roughness: 0.4 }));
  return group;
}

// the steel rail: a corrugated beam along a curve, straight along the road, then torn and hanging into the gorge
export function rail(u) {
  const H = ROAD + 0.074, z = -0.165, P = (x, y, zz = z) => new THREE.Vector3(x, y, zz);
  const curve = new THREE.CatmullRomCurve3([P(0.14, H), P(0.38, H), P(0.6, H), P(0.79, H - 0.004), P(0.9, H - 0.025, -0.13), P(0.965, H - 0.09, -0.08), P(0.975, H - 0.19, -0.02), P(1.02, H - 0.29, 0.03)], false, 'centripetal');
  const profile = [[-0.033, 0], [-0.022, 0.014], [-0.008, -0.004], [0.008, -0.004], [0.022, 0.014], [0.033, 0]];
  const beam = sheet(90, profile.length - 1, (s, t) => {
    const c = curve.getPointAt(s), d = curve.getTangentAt(s), n = new THREE.Vector3(-d.y, d.x, 0).normalize();
    const [h, o] = profile[Math.round(t * (profile.length - 1))];
    const tw = s > 0.75 ? (s - 0.75) * 2 : 0;           // the torn end twists a little
    return [c.x + n.x * h * Math.cos(tw), c.y + n.y * h * Math.cos(tw), c.z + o + h * Math.sin(tw)];
  });
  const shade = [1, 1.25, 0.3, 0.3, 1.25, 1], col = [];
  for (let i = 0; i <= 90; i++) for (const k of shade) col.push(k, k, k);
  beam.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x6c7682, roughness: 0.45, metalness: 0.45, side: THREE.DoubleSide, emissive: 0x0c1016 });
  const m = new THREE.Mesh(beam.scale(u, u, u), mat); m.name = 'railbeam';
  const list = [];
  for (const x of [0.18, 0.36, 0.54, 0.72]) {
    list.push([pillow(0.018, 0.11, 0.018, 0.25).translate(x, ROAD + 0.052, z - 0.012), 0x7d8792]);
    list.push([ball(0.008, x, H, z + 0.016, 1, 1, 0.5), 0xffc766]);
  }
  list.push([pillow(0.018, 0.12, 0.018, 0.25).rotateZ(-1.05).translate(0.9, ROAD - 0.005, -0.12), 0x7d8792]);
  list.push([pillow(0.018, 0.1, 0.018, 0.25).rotateZ(1.0).translate(1.0, H - 0.27, 0.012), 0x7d8792], [ball(0.008, 1.018, H - 0.285, 0.045, 1, 1, 0.5), 0xffc766]);
  const group = new THREE.Group(); group.name = 'rail'; group.add(m, still(u, list, 'posts', { glow: 0.3, roughness: 0.4 }));
  return group;
}

// a road barrier with slanted red and white stripes; the lamp on top is its own mesh
export function barrier(u) {
  const W = 0.18, H = 0.052, list = [];
  const stripe = (x0, x1, col) => {
    const s = new THREE.Shape(), c = (x) => Math.max(-W / 2, Math.min(W / 2, x));
    s.moveTo(c(x0), -H / 2); s.lineTo(c(x1), -H / 2); s.lineTo(c(x1 + H), H / 2); s.lineTo(c(x0 + H), H / 2); s.closePath();
    list.push([G.slab(s, 0.016, 0.002).translate(0, 0.085, 0), col]);
  };
  for (let i = 0, x = -W / 2 - H; x < W / 2; i++, x += 0.034) stripe(x, x + 0.034, i % 2 ? 0xe8e6dc : 0xd8342c);
  for (const x of [-0.065, 0.065]) {
    list.push([pillow(0.014, 0.1, 0.014, 0.3).translate(x, 0.05, -0.008), 0x9aa0a8]);
    list.push([pillow(0.024, 0.012, 0.07, 0.3).translate(x, 0.008, 0), 0x2a2c30]);
  }
  list.push([G.cyl(0.02, 0.024, 0.018, 0, 0.12, -0.002, 0, 0, 0, 24), 0x26282c]);
  return still(u, list, 'barrier', { glow: 0.28, roughness: 0.6 });
}

// a small rounded car, nose to +x, wheels on y = 0
export function car(u) {
  const group = new THREE.Group(), body = new THREE.Group(); group.name = 'car'; body.name = 'carbody';
  const shape = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p); return s; };
  const shell = shape([[-0.125, 0.032], [0.12, 0.032], [0.142, 0.04, 0.14, 0.058], [0.138, 0.084, 0.108, 0.088], [0.066, 0.096], [0.038, 0.14, 0.012, 0.146], [-0.05, 0.156, -0.092, 0.14], [-0.122, 0.124, -0.128, 0.09], [-0.138, 0.04, -0.125, 0.032]]);
  const front = shape([[0.004, 0.096], [0.054, 0.096], [0.03, 0.132, 0.008, 0.136], [0.004, 0.136]]);
  const rear = shape([[-0.096, 0.096], [-0.01, 0.096], [-0.01, 0.138], [-0.07, 0.14, -0.088, 0.128], [-0.098, 0.116, -0.096, 0.096]]);
  const list = [[G.slab(shell, 0.12, 0.014), 0x86b4c4]];
  for (const w of [front, rear]) list.push([G.slab(w, 0.152, 0.002), 0x172436]);
  list.push([pillow(0.03, 0.022, 0.15, 0.5).translate(0.128, 0.044, 0), 0x3a444e], [pillow(0.03, 0.022, 0.15, 0.5).translate(-0.123, 0.044, 0), 0x3a444e]);
  list.push([pillow(0.022, 0.006, 0.004, 0.3).translate(-0.03, 0.084, 0.076), 0x2c3e4a], [pillow(0.012, 0.018, 0.014, 0.6).translate(0.055, 0.103, 0.082), 0x86b4c4]);
  list.push([pillow(0.003, 0.055, 0.003, 0.4).translate(0.0, 0.063, 0.0745), 0x3d5a68]);
  for (const x of [-0.078, 0.082]) list.push([G.cyl(0.04, 0.04, 0.149, x, 0.032, 0, Math.PI / 2, 0, 0, 32), 0x10141a]);
  body.add(still(u, list, 'shell', { glow: 0.2, roughness: 0.35 }));
  const lamps = (x, col, name) => {
    const mat = new THREE.MeshBasicMaterial({ color: col });
    const geo = mergeGeometries([-0.046, 0.046].map((z) => pillow(0.014, 0.018, 0.028, 0.7).translate(x, 0.07, z)));
    const m = new THREE.Mesh(geo.scale(u, u, u), mat); m.name = name; body.add(m);
    return mat;
  };
  const head = lamps(0.139, 0xfff0c4, 'headlamp'), tail = lamps(-0.133, 0x7a1410, 'taillamp');
  group.add(body);
  const wheels = [-0.078, 0.082].map((x, i) => {
    const l = [];
    for (const z of [-0.068, 0.068]) {
      l.push([G.torus(0.023, 0.01, Math.PI * 2, 0, 0, z), 0x15161a], [G.cyl(0.018, 0.018, 0.014, 0, 0, z, Math.PI / 2, 0, 0, 24), 0xaab0b8]);
      for (let k = 0; k < 3; k++) l.push([pillow(0.03, 0.006, 0.004, 0.3).rotateZ(k * Math.PI / 3).translate(0, 0, z + Math.sign(z) * 0.0075), 0x3b4048]);
    }
    const w = still(u, l, `wheels${i}`, { glow: 0.2, roughness: 0.6 }); w.position.set(x * u, 0.032 * u, 0); group.add(w); return w;
  });
  const fade = [];
  group.traverse((o) => { if (o.isMesh) { if (!fade.includes(o.material)) { o.material = o.material.clone(); o.material.transparent = true; fade.push(o.material); } } });
  const all = []; group.traverse((o) => { if (o.isMesh) all.push(o.material); });
  return { group, body, wheels, head, tail, mats: [...new Set(all)], meshes: group };
}

// soft additive sheets: a round glow, or drifting mist (phase 0..1 over the loop, periodic)
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const soft = (frag, color, extra = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { color: { value: new THREE.Color(color) }, k: { value: 1 }, phase: { value: 0 }, ...extra }, vertexShader: VERT,
  fragmentShader: `uniform vec3 color; uniform float k; uniform float phase; varying vec2 vUv; ${frag}` });
export function glow(u, color, w, h, name, power = 2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), soft(`void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), ${power.toFixed(1)}); gl_FragColor = vec4(color, a * k); }`, color));
  m.name = name; m.renderOrder = 3; return m;
}
export function mist(u, color, w, h, seed, name) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), soft(`void main(){
    float a = 6.2831853 * phase;
    float n = 0.55 + 0.25 * sin(vUv.x * 11.0 + ${seed.toFixed(2)} + sin(a) * 1.6 + vUv.y * 4.0) + 0.2 * sin(vUv.x * 23.0 - vUv.y * 9.0 + cos(a) * 1.8 + ${seed.toFixed(2)} * 3.0);
    float e = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
    gl_FragColor = vec4(color, max(0.0, n) * e * k); }`, color));
  m.name = name; m.renderOrder = 2; return m;
}
// the two headlight beams: open cones from the lamps out to nothing (brightest near the lamps, soft at their rims)
export function beams(u, len) {
  const geos = [-0.046, 0.046].map((z) => new THREE.CylinderGeometry(0.14, 0.014, len, 28, 12, true).rotateZ(-Math.PI / 2).translate(len / 2, 0, 0).rotateZ(-0.045).translate(0, 0, z));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { k: { value: 1 }, len: { value: len * u } },
    vertexShader: 'uniform float len; varying float vD; varying vec3 vN; varying vec3 vV; void main(){ vD = position.x / len; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float k; varying float vD; varying vec3 vN; varying vec3 vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 1.6) * pow(max(0.0, 1.0 - vD), 1.1) * smoothstep(0.0, 0.04, vD); gl_FragColor = vec4(1.0, 0.9, 0.66, a * 0.22 * k); }' });
  const mesh = new THREE.Mesh(mergeGeometries(geos).scale(u, u, u), mat); mesh.name = 'beams'; mesh.renderOrder = 4;
  return { mesh, mat };
}
// a little rounded stone for many()
export function stone(u) {
  const g = new THREE.SphereGeometry(0.017 * u, 9, 7), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = 1 + 0.3 * noise(p.getX(i) / u * 3, p.getY(i) / u * 3 + p.getZ(i) / u); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f); }
  g.computeVertexNormals(); return g;
}
