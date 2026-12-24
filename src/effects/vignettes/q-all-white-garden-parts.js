// Props of q-all-white-garden. Every thing is one mesh with its own snow amount: its colours go under white (upward faces
// first), it swells a little, and soft snow lumps built into it grow from their anchors until the shape is round and white.
import * as THREE from 'three';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';
export const gy = (z) => 0.03 + (0.35 - z) * 0.5;            // the garden leans toward the viewer
const C = (h) => new THREE.Color(h), V2 = (a) => a.map(([r, y]) => new THREE.Vector2(r, y));

const VERT = `attribute vec3 color, aAt; attribute vec2 aKind; uniform float uK, uU; varying vec3 vC, vN, vP; varying float vKind;
  void main() { vC = color; vKind = aKind.x; float g = smoothstep(.25, 1., uK); vec3 p = position;
    if (aKind.x > .5 && aKind.x < 1.5) p = aAt + (position - aAt) * vec3(smoothstep(.2, .75, uK), g * g * .5 + g * .5, smoothstep(.2, .75, uK));
    else p += normal * aKind.y * uU * g * max(normal.y + .5, 0.);
    vP = p / uU; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const FRAG = `uniform float uK, uDust; varying vec3 vC, vN, vP; varying float vKind;
  float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float nz(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
  void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float up = n.y, a = nz(vP * 38.) * .65 + nz(vP * 110.) * .35;
    float thr = (1. - up) * .22 + a * .42, w = smoothstep(thr, thr + .22, uK * 1.12);
    w = max(w, uDust * (.14 + .3 * max(up, 0.)) * (.4 + 1.2 * step(.55, nz(vP * 170.)))); w = clamp(w, 0., 1.);
    bool lump = vKind > .5 && vKind < 1.5, lamp = vKind > 1.5;
    if (lump) w = 1.;
    vec3 snow = vec3(.80, .84, .93), c = mix(vC, snow, w);
    float d = smoothstep(-.45, .95, dot(n, normalize(vec3(-.45, .75, .5))));
    vec3 lit = c * mix(mix(vec3(.42, .42, .5), vec3(.36, .46, .76), w), vec3(1.12, 1.0, .9), d);
    if (lamp) lit = mix(vC * 1.15, lit, smoothstep(.45, .95, uK));
    gl_FragColor = vec4(lit, 1.); 
    #include <colorspace_fragment>
  }`;

// one thing: add(geometry, colour, { at, ry, rz, rx, swell, lamp }) builds it, lump(x,y,z, rx,ry,rz) adds snow on it
export function thing(u, name) {
  const pos = [], nor = [], col = [], at = [], kind = [], idx = [];
  const push = (geo, colour, k, anchor, sw) => { const o = pos.length / 3, p = geo.attributes.position, n = geo.attributes.normal, c = C(colour);
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) * u, p.getY(i) * u, p.getZ(i) * u); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); at.push(anchor[0] * u, anchor[1] * u, anchor[2] * u); kind.push(k, sw); }
    if (geo.index) for (const i of geo.index.array) idx.push(o + i); else for (let i = 0; i < p.count; i++) idx.push(o + i); };
  const api = {
    add(geo, colour, x = 0, y = 0, z = 0, o = {}) { if (o.rx) geo.rotateX(o.rx); if (o.ry) geo.rotateY(o.ry); if (o.rz) geo.rotateZ(o.rz); geo.translate(x, y, z); push(geo, colour, o.lamp ? 2 : 0, [0, 0, 0], o.swell ?? 0.006); return api; },
    lump(x, y, z, rx, ry, rz, o = {}) { const g = new THREE.SphereGeometry(1, o.seg ?? 24, o.seg ? 10 : 16), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * Math.sin(p.getX(i) * 5 + x * 40) * Math.sin(p.getZ(i) * 6 + y * 30); p.setXYZ(i, p.getX(i) * rx * k, p.getY(i) * ry * k, p.getZ(i) * rz * k); }
      g.computeVertexNormals(); const nn = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i) / (rx * rx), p.getY(i) / (ry * ry), p.getZ(i) / (rz * rz)).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
      if (o.rz) g.rotateZ(o.rz); if (o.rx) g.rotateX(o.rx); g.translate(x, y, z); push(g, 0xffffff, 1, [x, y - ry * 0.7, z], 0); return api; },
    mesh() { const g = new THREE.BufferGeometry();
      for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aAt', at, 3], ['aKind', kind, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
      g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uK: { value: 0 }, uDust: { value: 0 }, uU: { value: u } }, side: THREE.DoubleSide }));
      m.name = name; m.frustumCulled = false; return m; }
  };
  return api;
}
const ball = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
const tube = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 10);
const box = (w, h, d, r = 0.006) => rbox(w, h, d, r, 2);

export function ground(u) {
  const t = thing(u, 'lawn'), nx = 90, nz = 40;
  const g = new THREE.PlaneGeometry(1.28, 0.78, nx, nz).rotateX(-Math.PI / 2).translate(0.8, 0, -0.03), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getZ(i))); g.computeVertexNormals();
  const n = p.count; t.add(g, 0x3f8c2c, 0, 0, 0, { swell: 0 });
  const mesh = () => { const m = t.mesh(), c = m.geometry.attributes.color, pp = m.geometry.attributes.position;
    for (let i = 0; i < n; i++) { const x = pp.getX(i) / u, z = pp.getZ(i) / u, path = Math.abs(x - (0.88 + (z + 0.4) * 0.2 + 0.07 * Math.sin(z * 9))), k = rand(i, 5);
      const col = C(path < 0.075 ? (k > 0.5 ? 0xc7a777 : 0xa98a5e) : k > 0.66 ? 0x55a536 : k > 0.33 ? 0x3f8c2c : 0x337524); c.setXYZ(i, col.r, col.g, col.b); }
    return m; };
  for (let i = 0; i < 420; i++) { const x = 0.19 + ((i * 0.7549) % 1) * 1.22, z = -0.4 + ((i * 0.5698) % 1) * 0.73; if (Math.abs(x - (0.88 + (z + 0.4) * 0.2 + 0.07 * Math.sin(z * 9))) < 0.085) continue;
    t.add(new THREE.ConeGeometry(0.006, 0.03 + rand(i, 2) * 0.015, 5), i % 2 ? 0x5cae38 : 0x2f7022, x, gy(z) + 0.012, z, { rz: (rand(i, 3) - 0.5) * 0.7, swell: 0 }); }
  // the cut edge of the soil, and drifts
  t.add(box(1.28, 0.06, 0.03), 0x4a2e1c, 0.8, gy(0.36) - 0.035, 0.352, { swell: 0 });
  for (let i = 0; i < 13; i++) t.lump(0.22 + i * 0.096, gy(0.34) - 0.012 - rand(i, 8) * 0.014, 0.34, 0.06 + rand(i, 9) * 0.035, 0.022 + rand(i, 10) * 0.018, 0.035, { seg: 16 });
  for (const [x, z, rx, rz] of [[0.3, 0.29, 0.13, 0.07], [0.55, 0.3, 0.16, 0.06], [0.84, 0.31, 0.17, 0.06], [1.12, 0.29, 0.18, 0.07], [1.32, 0.2, 0.12, 0.1], [0.5, 0.05, 0.16, 0.09], [0.9, -0.08, 0.22, 0.12], [0.3, -0.3, 0.13, 0.08], [1.08, 0.12, 0.14, 0.08]]) t.lump(x, gy(z) - 0.008, z, rx, 0.028, rz);
  return mesh();
}

export function fence(u) {
  const t = thing(u, 'fence'), z = -0.38, y = gy(z);
  for (let i = 0; i < 9; i++) { const x = 0.24 + i * 0.078; t.add(box(0.034, 0.17, 0.022, 0.008), i % 2 ? 0xa56a36 : 0x96592c, x, y + 0.085, z).lump(x, y + 0.176, z, 0.03, 0.024, 0.024, { seg: 14 }); }
  for (const h of [0.055, 0.125]) { t.add(box(0.66, 0.024, 0.016), 0x84501f, 0.55, y + h, z + 0.016); t.lump(0.55, y + h + 0.016, z + 0.016, 0.33, 0.014, 0.018); }
  return t.mesh();
}

export function house(u) {
  const t = thing(u, 'house'), x = 1.13, z = -0.31, y = gy(z), W = 0.42, H = 0.28;
  t.add(box(W, H, 0.12), 0xd99a48, x, y + H / 2, z);
  const tri = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, 0.17)]);
  t.add(new THREE.ExtrudeGeometry(tri, { depth: 0.11, bevelEnabled: false }), 0xc88a3c, x, y + H, z - 0.055);
  const len = Math.hypot(W / 2, 0.17) + 0.04, a = Math.atan2(0.17, W / 2);
  for (const s of [-1, 1]) { const cx = x + s * (W / 4 + 0.008), cy = y + H + 0.092;
    t.add(box(len, 0.028, 0.17), 0x8c2e22, cx, cy, z, { rz: -s * a });
    for (let i = 1; i < 5; i++) t.add(box(0.006, 0.008, 0.172, 0.002), 0x5e1a14, cx + s * (i / 5 - 0.5) * len * Math.cos(a), cy - (i / 5 - 0.5) * len * Math.sin(a) + 0.015, z, { rz: -s * a });
    t.lump(cx + s * 0.008, cy + 0.02, z, len * 0.56, 0.035, 0.1, { rz: -s * a }); }
  t.lump(x, y + H + 0.19, z, 0.07, 0.04, 0.095);
  t.add(box(0.05, 0.12, 0.05), 0xa54a34, x + 0.12, y + H + 0.16, z - 0.02).lump(x + 0.12, y + H + 0.228, z - 0.02, 0.038, 0.026, 0.038);
  // lit window and door
  const fz = z + 0.063;
  t.add(box(0.11, 0.11, 0.008, 0.002), 0xffc64a, x - 0.085, y + 0.16, fz, { lamp: true });
  for (const [w, h, dx, dy] of [[0.128, 0.012, 0, 0.058], [0.128, 0.012, 0, -0.058], [0.012, 0.118, -0.059, 0], [0.012, 0.118, 0.059, 0], [0.008, 0.11, 0, 0], [0.11, 0.008, 0, 0]]) t.add(box(w, h, 0.016, 0.003), 0x2f6f74, x - 0.085 + dx, y + 0.16 + dy, fz + 0.003, { swell: 0.002 });
  t.lump(x - 0.085, y + 0.095, fz + 0.012, 0.074, 0.022, 0.022).lump(x - 0.085, y + 0.226, fz + 0.008, 0.07, 0.013, 0.015);
  t.add(box(0.09, 0.17, 0.012), 0x2f7a6a, x + 0.09, y + 0.085, fz).add(ball(0.008, 10, 8), 0xf0c040, x + 0.12, y + 0.085, fz + 0.012).lump(x + 0.09, y + 0.176, fz + 0.012, 0.062, 0.016, 0.022);
  return t.mesh();
}

export function birdhouse(u) {
  const t = thing(u, 'birdhouse'), x = 0.3, z = -0.23, y = gy(z);
  t.add(cyl(0.013, 0.016, 0.28), 0x7a4a26, x, y + 0.14, z).add(box(0.1, 0.09, 0.08), 0x2aa39a, x, y + 0.32, z).add(cyl(0.02, 0.02, 0.008, 20), 0x1a0e08, x, y + 0.33, z + 0.042, { rx: Math.PI / 2 }).add(cyl(0.004, 0.004, 0.03, 8), 0x6a3a1a, x, y + 0.3, z + 0.055, { rx: Math.PI / 2 });
  for (const s of [-1, 1]) t.add(box(0.085, 0.016, 0.1), 0xd2452c, x + s * 0.032, y + 0.388, z, { rz: -s * 0.65 }).lump(x + s * 0.034, y + 0.4, z, 0.056, 0.026, 0.062, { rz: -s * 0.65 });
  t.lump(x, y + 0.418, z, 0.036, 0.03, 0.058).lump(x, y + 0.008, z, 0.05, 0.028, 0.05);
  return t.mesh();
}

export function bush(u) {
  const t = thing(u, 'bush'), x = 0.47, z = -0.15, y = gy(z), g = new THREE.SphereGeometry(0.115, 48, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * Math.sin(p.getX(i) * 190) * Math.sin(p.getY(i) * 170) * Math.sin(p.getZ(i) * 210 + 1); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  g.computeVertexNormals(); t.add(g, 0x1f6b35, x, y + 0.1, z, { swell: 0.012 }).add(cyl(0.02, 0.026, 0.05), 0x5a3a20, x, y + 0.012, z);
  for (let i = 0; i < 90; i++) { const a = i * 2.4, v = 1 - 2 * ((i * 0.7549) % 1), r = Math.sqrt(1 - v * v) * 0.114; t.add(ball(0.012, 8, 6), i % 2 ? 0x3c9440 : 0x2c7c38, x + Math.cos(a) * r, y + 0.1 + v * 0.114, z + Math.sin(a) * r); }
  t.lump(x, y + 0.125, z, 0.13, 0.112, 0.13).lump(x, y + 0.035, z, 0.14, 0.055, 0.12);
  return t.mesh();
}

export function bench(u) {
  const t = thing(u, 'bench'), x = 0.68, z = -0.17, y = gy(z), W = 0.3, blue = 0x2466c8;
  for (let i = 0; i < 3; i++) t.add(box(W, 0.016, 0.032), blue, x, y + 0.11, z - 0.022 + i * 0.038).add(box(W, 0.034, 0.014), blue, x, y + 0.155 + i * 0.044, z - 0.05 - i * 0.006);
  for (const s of [-1, 1]) { const sx = x + s * (W / 2 - 0.01);
    t.add(box(0.022, 0.27, 0.022), 0x17468e, sx, y + 0.135, z - 0.055, { swell: 0.008 }).add(box(0.022, 0.17, 0.022), 0x17468e, sx, y + 0.085, z + 0.058).add(box(0.028, 0.018, 0.14), blue, sx, y + 0.175, z + 0.005);
    t.lump(sx, y + 0.188, z + 0.008, 0.033, 0.026, 0.082).lump(sx, y + 0.272, z - 0.058, 0.026, 0.028, 0.026, { seg: 14 }); }
  t.lump(x, y + 0.128, z + 0.015, W * 0.56, 0.052, 0.074).lump(x, y + 0.262, z - 0.062, W * 0.54, 0.038, 0.036).lump(x, y + 0.195, z - 0.05, W * 0.47, 0.065, 0.03);
  return t.mesh();
}

export function barrow(u) {
  const t = thing(u, 'barrow'), x = 1.19, z = 0.07, y = gy(z), red = 0xd42a1e;
  const s = new THREE.Shape([[-0.14, 0.17], [0.14, 0.17], [0.09, 0.07], [-0.07, 0.07]].map(([a, b]) => new THREE.Vector2(a, b)));
  t.add(new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), red, x, y, z - 0.065);
  t.add(tube([[-0.14, 0.18, 0], [0.14, 0.18, 0]].map(([a, b]) => [x + a, y + b, z + 0.075]), 0.009, 4), 0xf05a40);
  t.add(new THREE.TorusGeometry(0.047, 0.017, 10, 28), 0x23232a, x - 0.12, y + 0.064, z + 0.02).add(cyl(0.016, 0.016, 0.06), 0xc9ccd2, x - 0.12, y + 0.064, z + 0.02, { rx: Math.PI / 2 });
  for (let i = 0; i < 6; i++) t.add(box(0.008, 0.085, 0.008, 0.002), 0xb0b4bc, x - 0.12, y + 0.064, z + 0.02, { swell: 0 });
  for (const dz of [-0.05, 0.07]) t.add(tube([[x - 0.12, y + 0.064, z + dz * 0.5], [x + 0.03, y + 0.075, z + dz], [x + 0.21, y + 0.17, z + dz]], 0.008), 0x6a6e78).add(cyl(0.013, 0.013, 0.05), 0x3a2416, x + 0.212, y + 0.171, z + dz, { rz: -1.1 }).add(box(0.014, 0.09, 0.014), 0x6a6e78, x + 0.08, y + 0.042, z + dz);
  t.lump(x, y + 0.175, z, 0.17, 0.095, 0.11).lump(x - 0.09, y + 0.1, z, 0.08, 0.06, 0.07).lump(x, y + 0.03, z, 0.17, 0.05, 0.09);
  return t.mesh();
}

export function can(u) {
  const t = thing(u, 'can'), x = 0.9, z = 0.24, y = gy(z), yl = 0xffc710;
  t.add(cyl(0.062, 0.068, 0.11, 28), yl, x, y + 0.058, z).add(new THREE.TorusGeometry(0.062, 0.006, 8, 28), 0xe0a500, x, y + 0.113, z, { rx: Math.PI / 2 }).add(new THREE.TorusGeometry(0.067, 0.006, 8, 28), 0xe0a500, x, y + 0.012, z, { rx: Math.PI / 2 });
  t.add(tube([[x + 0.05, y + 0.035, z], [x + 0.11, y + 0.085, z], [x + 0.155, y + 0.15, z]], 0.012), yl).add(cyl(0.03, 0.012, 0.035, 20), 0xe0a500, x + 0.166, y + 0.163, z, { rz: -0.7 });
  t.add(tube([[x + 0.03, y + 0.11, z], [x - 0.01, y + 0.17, z], [x - 0.075, y + 0.15, z], [x - 0.063, y + 0.05, z]], 0.009, 30), yl);
  // under snow: a sitting white bird (body, tail, neck along the spout, head, beak)
  t.lump(x - 0.005, y + 0.09, z, 0.098, 0.074, 0.08).lump(x - 0.095, y + 0.11, z, 0.065, 0.024, 0.045, { rz: -0.45 }).lump(x + 0.082, y + 0.11, z, 0.06, 0.035, 0.038, { rz: 0.85 }).lump(x + 0.135, y + 0.165, z, 0.045, 0.04, 0.04).lump(x + 0.182, y + 0.16, z, 0.032, 0.012, 0.014, { rz: -0.2 });
  return t.mesh();
}

export function dwarf(u) {
  const t = thing(u, 'dwarf'), x = 0.33, z = 0.17, y = gy(z), lathe = (p) => new THREE.LatheGeometry(V2(p), 28);
  for (const s of [-1, 1]) t.add(ball(0.03), 0x5a2f18, x + s * 0.032, y + 0.018, z + 0.022).add(tube([[x + s * 0.045, y + 0.12, z], [x + s * 0.078, y + 0.085, z + 0.025], [x + s * 0.04, y + 0.075, z + 0.062]], 0.017), 0x2a58b8).add(ball(0.017, 12, 10), 0xf2b592, x + s * 0.035, y + 0.074, z + 0.066);
  t.add(lathe([[0.001, 0.02], [0.062, 0.025], [0.06, 0.07], [0.044, 0.13], [0.001, 0.14]]), 0x2f66cc, x, y, z).add(cyl(0.06, 0.06, 0.017, 28), 0x3a2416, x, y + 0.06, z).add(box(0.026, 0.02, 0.008, 0.003), 0xf0c040, x, y + 0.06, z + 0.062);
  t.add(ball(0.048), 0xf2b592, x, y + 0.165, z).add(ball(0.014, 12, 10), 0xe58a6a, x, y + 0.165, z + 0.05);
  for (const s of [-1, 1]) t.add(ball(0.006, 8, 6), 0x1a1210, x + s * 0.018, y + 0.179, z + 0.044, { swell: 0 });
  for (const [dx, dy, r] of [[0, 0.118, 0.033], [-0.03, 0.135, 0.025], [0.03, 0.135, 0.025], [-0.014, 0.15, 0.016], [0.014, 0.15, 0.016], [0, 0.092, 0.019]]) t.add(ball(r, 14, 12), 0xe9e4da, x + dx, y + dy, z + 0.038);
  t.add(lathe([[0.058, 0], [0.047, 0.022], [0.034, 0.055], [0.026, 0.074], [0.001, 0.074]]), 0xe0261a, x, y + 0.19, z).add(new THREE.TorusGeometry(0.052, 0.008, 8, 28), 0xb81c12, x, y + 0.193, z, { rx: Math.PI / 2 });
  t.lump(x, y + 0.07, z + 0.012, 0.1, 0.12, 0.09).lump(x, y + 0.15, z + 0.008, 0.07, 0.11, 0.07).lump(x, y + 0.015, z + 0.02, 0.12, 0.038, 0.09);
  return t.mesh();
}

// the tip of the dwarf's cap is its own thing: the last red point but one
export function capTip(u) {
  const t = thing(u, 'cap-tip'), x = 0.33, z = 0.17, y = gy(z) + 0.264;
  t.add(new THREE.LatheGeometry(V2([[0.039, -0.008], [0.028, 0.028], [0.015, 0.058], [0.001, 0.08]]), 24), 0xe0261a, x, y, z, { rz: 0 }).add(ball(0.026, 16, 14), 0xf0331f, x, y + 0.082, z);
  t.lump(x, y + 0.042, z, 0.038, 0.074, 0.038);
  return t.mesh();
}

export const TABLE = { x: 0.64, z: 0.18 };
export function table(u) {
  const t = thing(u, 'table'), { x, z } = TABLE, y = gy(z), wood = 0xa8622c;
  t.add(cyl(0.11, 0.11, 0.022, 40), wood, x, y + 0.14, z).add(new THREE.TorusGeometry(0.11, 0.011, 10, 40), 0x8a4a1e, x, y + 0.14, z, { rx: Math.PI / 2 }).add(cyl(0.014, 0.019, 0.14), 0x6a3a1a, x, y + 0.07, z).add(cyl(0.035, 0.065, 0.022, 28), 0x6a3a1a, x, y + 0.012, z);
  t.lump(x, y + 0.157, z, 0.122, 0.033, 0.11).lump(x, y + 0.02, z, 0.085, 0.03, 0.075);
  return t.mesh();
}

export function apple(u) {
  const t = thing(u, 'apple'), { x, z } = TABLE, y = gy(z) + 0.198;
  const g = new THREE.LatheGeometry(V2([[0.001, -0.042], [0.022, -0.05], [0.046, -0.032], [0.056, 0.004], [0.048, 0.034], [0.028, 0.048], [0.01, 0.044], [0.001, 0.035]]), 40);
  t.add(g, 0xe31b12, x, y, z, { swell: 0.004 }).add(tube([[x, y + 0.036, z], [x + 0.004, y + 0.058, z], [x + 0.015, y + 0.07, z]], 0.0045, 8), 0x4a2a10);
  const leaf = new THREE.SphereGeometry(1, 16, 8).scale(0.027, 0.005, 0.013); t.add(leaf, 0x4aa02c, x - 0.02, y + 0.062, z, { rz: -0.4 });
  t.lump(x, y + 0.012, z, 0.075, 0.072, 0.072);
  return t.mesh();
}
