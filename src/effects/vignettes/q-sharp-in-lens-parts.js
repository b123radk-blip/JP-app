// Props of q-sharp-in-lens: the painted harbour town (sharp), its blurred copy made of soft discs, and the glasses.
// Both copies of the town are cut along the two lenses in their shaders: a ray from the eye to the pixel, met with the lens plane.
import * as THREE from 'three';
import { rand } from './timeline.js';

export const lensUniforms = () => ({ uC0: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3(0, 0, 1) }, uR: { value: 0 }, uOn: { value: 0 }, uPh: { value: 0 } });
const LENS = `uniform vec3 uC0, uC1, uN; uniform float uR, uOn; varying vec3 vW;
  bool inLens() { vec3 d = vW - cameraPosition; float k = dot(d, uN); if (uOn < .5 || abs(k) < 1e-5) return false;
    vec3 h = cameraPosition + d * (dot(uC0 - cameraPosition, uN) / k); return distance(h, uC0) < uR || distance(h - uC0, uC1 - uC0) < uR; }`;

// flat shapes in plan units, later ones / larger z in front
export function painter() {
  const tris = [];
  const C = (h) => new THREE.Color(h);
  const api = { tris,
    poly(pts, colour, z = 0, colour2) { const v = pts.map((p) => new THREE.Vector2(p[0], p[1])), ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), a = C(colour), b = colour2 == null ? a : C(colour2);
      for (const f of THREE.ShapeUtils.triangulateShape(v, [])) tris.push({ z, p: f.map((i) => pts[i]), c: f.map((i) => (hi > lo ? a.clone().lerp(b, (hi - pts[i][1]) / (hi - lo)) : a)) }); return api; },
    rect(x, y, w, h, c, z, c2) { return api.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, z, c2); },
    disc(x, y, r, c, z, sy = 1, n = 18) { return api.poly(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r * sy]), c, z); },
    line(a, b, w, c, z) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; return api.poly([[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], c, z); },
    path(pts, w, c, z) { for (let i = 1; i < pts.length; i++) api.line(pts[i - 1], pts[i], w, c, z); return api; }
  };
  return api;
}

export function sharpMesh(u, p, U, name) {
  const pos = [], col = [];
  for (const t of [...p.tris].sort((a, b) => a.z - b.z)) for (let i = 0; i < 3; i++) { pos.push(t.p[i][0] * u, t.p[i][1] * u, t.z * u); col.push(t.c[i].r, t.c[i].g, t.c[i].b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 color; varying vec3 vC, vW; void main() { vC = color; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${LENS} varying vec3 vC; void main() { if (!inLens()) discard; gl_FragColor = vec4(vC, 1.); \n#include <colorspace_fragment>\n }` }));
  m.name = name; m.frustumCulled = false; return m;
}

// the same picture as soft round patches: colours taken from the shapes on a coarse raster
export function blurMesh(u, p, U) {
  const X0 = 0.14, Y0 = -0.01, S = 0.008, W = 166, H = 142, pix = new Array(W * H).fill(null);
  for (const t of [...p.tris].sort((a, b) => a.z - b.z)) {
    const [a, b, c] = t.p, det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(det) < 1e-9) continue;
    const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0], c[0]) - X0) / S)), i1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0], c[0]) - X0) / S));
    const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1], c[1]) - Y0) / S)), j1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1], c[1]) - Y0) / S));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + i * S, y = Y0 + j * S, l0 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / det, l1 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / det;
      if (l0 >= -0.01 && l1 >= -0.01 && l0 + l1 <= 1.01) pix[j * W + i] = [t.c[0], t.z]; }
  }
  const pos = [], col = [], size = [], alpha = [], step = 0.034;
  for (let gy = 0; gy < 33; gy++) for (let gx = 0; gx < 39; gx++) {
    const n = gy * 39 + gx, x = X0 + (gx + (gy % 2) * 0.5 + (rand(n, 1) - 0.5) * 0.6) * step, y = Y0 + (gy + (rand(n, 2) - 0.5) * 0.6) * step;
    let r = 0, g = 0, b = 0, hit = 0, all = 0, z = -0.35;
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) { const i = Math.round((x - X0) / S) + di, j = Math.round((y - Y0) / S) + dj; all++; const q = i >= 0 && i < W && j >= 0 && j < H && pix[j * W + i]; if (q) { r += q[0].r; g += q[0].g; b += q[0].b; hit++; z = Math.max(z, q[1]); } }
    if (hit < 5) continue;
    pos.push(x * u, y * u, z * u + rand(n, 3) * 0.002 * u); col.push(r / hit, g / hit, b / hit); size.push(0.036 + rand(n, 4) * 0.016); alpha.push(Math.min(1, hit / all * 1.15));
  }
  const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  for (const [k, a, n] of [['aAt', pos, 3], ['aCol', col, 3], ['aSize', size, 1], ['aA', alpha, 1]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n));
  g.instanceCount = size.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uU: { value: u } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 aAt, aCol; attribute float aSize, aA; uniform float uU, uPh; varying vec3 vC, vW; varying vec2 vQ; varying float vA; void main() { vC = aCol; vA = aA; vQ = position.xy; vec3 p = aAt + vec3(position.xy * aSize * uU * (1. + .08 * sin(uPh * 6.2832 + aSize * 900.)), 0.); vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${LENS} varying vec3 vC; varying vec2 vQ; varying float vA; void main() { if (inLens()) discard; float a = vA * (1. - smoothstep(.15, 1., length(vQ))); if (a < .01) discard; gl_FragColor = vec4(vC, a); \n#include <colorspace_fragment>\n }` }));
  m.name = 'blur'; m.frustumCulled = false; m.renderOrder = 2; return m;
}

export function town() {
  const p = painter(), R = (i, k) => rand(i, k + 70);
  // mountains with snow and ridges
  for (const [x, y, w, z] of [[0.48, 0.93, 0.3, -0.34], [1.2, 0.9, 0.24, -0.335], [0.86, 1.05, 0.42, -0.33]]) {
    const b = 0.55, L = x - w, Rt = Math.min(1.43, x + w);
    p.poly([[L, b], [x - w * 0.45, y - 0.19], [x - w * 0.2, y - 0.11], [x, y], [x + w * 0.22, y - 0.12], [x + w * 0.5, y - 0.2], [Rt, b]], 0x5f7fae, z, 0x8aa8cc);
    p.poly([[x, y], [x - w * 0.2, y - 0.11], [x - w * 0.36, y - 0.17], [x - w * 0.22, y - 0.155], [x - w * 0.14, y - 0.2], [x - w * 0.04, y - 0.14], [x + w * 0.05, y - 0.21], [x + w * 0.14, y - 0.14], [x + w * 0.27, y - 0.17], [x + w * 0.34, y - 0.155], [x + w * 0.22, y - 0.12]], 0xffffff, z + 0.002, 0xdbe8fa);
    p.poly([[x, y], [x + w * 0.05, y - 0.08], [x + w * 0.02, y - 0.12], [x + w * 0.16, y - 0.15], [x + w * 0.22, y - 0.12]], 0xa9c2e6, z + 0.003);
    for (let k = 0; k < 9; k++) { const sx = x + (R(k, x * 9 | 0) - 0.5) * w, sy = b + 0.08 + R(k, 2) * (y - b - 0.3); p.line([sx, sy], [sx + (sx - x) * 0.25, sy - 0.06], 0.005, 0x46628f, z + 0.004); }
  }
  // sea with glints
  p.rect(0.2, 0.34, 1.23, 0.25, 0x2a9ad0, -0.27, 0x0c4f94);
  for (let i = 0; i < 150; i++) { const x = 0.21 + R(i, 3) * 1.19, y = 0.36 + R(i, 4) * 0.21, l = 0.012 + R(i, 5) * 0.03; p.rect(x, y, l, 0.0035, i % 3 ? 0x8fe0f2 : 0x06386e, -0.265); }
  // boats: hull, stripe, mast, rigging, sail
  for (const [x, y, s, hull, sail] of [[1.14, 0.46, 1, 0xf6f4ee, 1], [1.31, 0.44, 0.85, 0x1d5f9e, 0], [0.98, 0.425, 0.75, 0xd23a2a, 0]]) {
    p.poly([[x - 0.085 * s, y + 0.035 * s], [x + 0.095 * s, y + 0.035 * s], [x + 0.06 * s, y - 0.012 * s], [x - 0.06 * s, y - 0.012 * s]], hull, -0.22);
    p.rect(x - 0.078 * s, y + 0.018 * s, 0.16 * s, 0.007 * s, sail ? 0xd23a2a : 0xffffff, -0.218);
    p.line([x, y + 0.035 * s], [x, y + 0.26 * s], 0.006, 0x4a2c18, -0.217); p.line([x, y + 0.26 * s], [x - 0.08 * s, y + 0.04 * s], 0.0022, 0x222833, -0.216); p.line([x, y + 0.26 * s], [x + 0.09 * s, y + 0.04 * s], 0.0022, 0x222833, -0.216);
    if (sail) { p.poly([[x + 0.008, y + 0.245], [x + 0.085, y + 0.065], [x + 0.008, y + 0.065]], 0xffffff, -0.215, 0xd9e2ee); for (let k = 1; k < 4; k++) p.line([x + 0.008, y + 0.065 + k * 0.045], [x + 0.078 - k * 0.019, y + 0.065 + k * 0.045], 0.0025, 0x8a98aa, -0.214); }
    else p.poly([[x, y + 0.26 * s], [x + 0.05 * s, y + 0.238 * s], [x, y + 0.222 * s]], 0xffd23a, -0.214);
    p.rect(x - 0.07 * s, y - 0.028 * s, 0.14 * s, 0.006, 0x0a3f74, -0.22);
  }
  // quay
  p.rect(0.2, 0.33, 1.23, 0.045, 0xc9b28c, -0.2, 0x8a7458);
  for (let i = 0; i < 40; i++) p.rect(0.2 + i * 0.031 + (i % 2) * 0.006, 0.338 + (i % 2) * 0.016, 0.003, 0.016, 0x5c4a34, -0.198);
  p.rect(0.2, 0.0, 1.23, 0.34, 0x5d9a3c, -0.19, 0x2f6a24);
  // houses, back row first
  const house = (x, y, w, h, wall, roof, z) => {
    p.rect(x, y, w, h, wall, z); p.rect(x + w * 0.82, y, w * 0.18, h, new THREE.Color(wall).multiplyScalar(0.72).getHex(), z + 0.001);
    const rh = w * 0.48, ax = x + w / 2; p.rect(x + w * 0.68, y + h + rh * 0.25, w * 0.11, rh * 0.62, 0x9a5a44, z + 0.0015); p.rect(x + w * 0.665, y + h + rh * 0.87, w * 0.14, 0.006, 0x3a2420, z + 0.0016);
    p.poly([[x - 0.012, y + h], [x + w + 0.012, y + h], [ax + w * 0.14, y + h + rh], [ax - w * 0.14, y + h + rh]], roof, z + 0.002, new THREE.Color(roof).multiplyScalar(0.8).getHex());
    for (let r = 0; r < 4; r++) { const yy = y + h + rh * (r + 0.5) / 4.4, half = (w / 2 + 0.012) - (w * 0.37) * (r + 0.5) / 4.4; for (let k = -half + 0.006 + (r % 2) * 0.005; k < half - 0.004; k += 0.011) p.disc(ax + k, yy, 0.0052, 0x8f1f12, z + 0.003, 0.75, 8); p.rect(ax - half, yy + 0.004, half * 2, 0.0022, 0xf07a52, z + 0.0031); }
    p.rect(x - 0.014, y + h - 0.004, w + 0.028, 0.007, 0x5a170e, z + 0.004); p.rect(ax - w * 0.15, y + h + rh - 0.003, w * 0.3, 0.007, 0x7a2013, z + 0.004);
    const win = (wx, wy) => { p.rect(wx - 0.015, wy - 0.018, 0.03, 0.038, 0xffffff, z + 0.005); p.rect(wx - 0.011, wy - 0.014, 0.022, 0.03, 0x163a63, z + 0.006); p.rect(wx - 0.0015, wy - 0.014, 0.003, 0.03, 0xffffff, z + 0.007); p.rect(wx - 0.011, wy + 0.001, 0.022, 0.003, 0xffffff, z + 0.007); p.rect(wx - 0.018, wy - 0.023, 0.036, 0.006, 0x6a5040, z + 0.007);
      p.rect(wx - 0.024, wy - 0.017, 0.008, 0.035, 0x2f7a52, z + 0.0065); p.rect(wx + 0.016, wy - 0.017, 0.008, 0.035, 0x2f7a52, z + 0.0065); };
    win(x + w * 0.27, y + h * 0.66); win(x + w * 0.72, y + h * 0.66);
    p.rect(x + w * 0.42, y, w * 0.17, h * 0.42, 0x6b3a1e, z + 0.005); p.disc(x + w * 0.55, y + h * 0.2, 0.003, 0xffd23a, z + 0.006);
  };
  const walls = [0xfff6e4, 0xffd98a, 0xf8f8f4, 0xf3b9a0, 0xbfe0e8, 0xfdecc0], roofs = [0xd8351f, 0xe8502a, 0xbe2a1c, 0xe0421f];
  [[0.22, 0.29], [0.36, 0.305], [0.5, 0.29], [0.77, 0.3], [0.9, 0.285]].forEach(([x, y], i) => house(x, y, 0.11, 0.085, walls[i % 6], roofs[i % 4], -0.17));
  [[0.28, 0.185], [0.43, 0.2], [0.71, 0.19], [0.85, 0.18]].forEach(([x, y], i) => house(x, y, 0.125, 0.092, walls[(i + 2) % 6], roofs[(i + 1) % 4], -0.14));
  // church with spire, clock and arched windows
  p.rect(0.565, 0.24, 0.09, 0.31, 0xffffff, -0.155, 0xe6e6ee); p.rect(0.64, 0.24, 0.015, 0.31, 0xc4c8da, -0.154); p.rect(0.654, 0.24, 0.085, 0.14, 0xf7f7f2, -0.156);
  p.poly([[0.652, 0.378], [0.748, 0.378], [0.73, 0.44], [0.652, 0.44]], 0xb82a1c, -0.152); for (let i = 0; i < 4; i++) p.rect(0.654, 0.39 + i * 0.013, 0.085 - i * 0.005, 0.003, 0x7a170e, -0.151);
  p.poly([[0.552, 0.548], [0.668, 0.548], [0.61, 0.74]], 0x3d5a78, -0.153, 0x24384f); p.line([0.61, 0.74], [0.562, 0.552], 0.005, 0x8fb0cc, -0.152); p.line([0.61, 0.735], [0.61, 0.775], 0.005, 0xffc52a, -0.15); p.line([0.597, 0.762], [0.623, 0.762], 0.005, 0xffc52a, -0.149);
  p.rect(0.553, 0.54, 0.114, 0.012, 0x8a8ea0, -0.149); p.disc(0.61, 0.49, 0.027, 0x1c2430, -0.148); p.disc(0.61, 0.49, 0.022, 0xfff8e0, -0.147); p.line([0.61, 0.49], [0.61, 0.508], 0.004, 0x111111, -0.146); p.line([0.61, 0.49], [0.622, 0.484], 0.004, 0x111111, -0.146);
  for (const [wx, wy] of [[0.595, 0.4], [0.626, 0.4], [0.677, 0.3], [0.712, 0.3]]) { p.rect(wx - 0.008, wy - 0.02, 0.016, 0.042, 0x25507a, -0.148); p.disc(wx, wy + 0.022, 0.008, 0x25507a, -0.147); p.rect(wx - 0.0012, wy - 0.02, 0.0024, 0.048, 0xd8e8f4, -0.146); }
  p.rect(0.595, 0.24, 0.028, 0.055, 0x5a3018, -0.147); p.disc(0.609, 0.295, 0.014, 0x5a3018, -0.147);
  // trees: rounded crowns with leaf dabs
  for (const [x, y, r] of [[0.245, 0.17, 0.042], [0.55, 0.17, 0.04], [0.665, 0.2, 0.033], [1.02, 0.27, 0.04], [0.99, 0.2, 0.05], [1.4, 0.3, 0.035]]) { p.rect(x - 0.005, y - r - 0.02, 0.01, 0.04, 0x5a3a1c, -0.12); p.disc(x, y, r, 0x1f6a2c, -0.118); for (let k = 0; k < 26; k++) { const a = R(k, 11) * 6.3, d = Math.sqrt(R(k, 12)) * r * 0.85; p.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.008, k % 3 ? 0x3f9a3a : 0x86c84a, -0.116 + k * 1e-5, 0.7, 7); } }
  // the hill we stand on
  p.poly([[0.2, 0], [1.43, 0], [1.43, 0.24], [1.3, 0.225], [1.12, 0.19], [0.95, 0.14], [0.75, 0.12], [0.55, 0.14], [0.38, 0.11], [0.2, 0.09]], 0x8fce45, -0.07, 0x3f8a26);
  for (let i = 0; i < 230; i++) { const x = 0.21 + R(i, 13) * 1.2, top = x > 0.95 ? 0.14 + (x - 0.95) * 0.2 : 0.095, y = R(i, 14) * top; p.poly([[x - 0.004, y], [x + 0.004, y], [x + (R(i, 15) - 0.5) * 0.014, y + 0.025]], i % 3 ? 0x2f7a1e : 0xc4ea6a, -0.065); }
  for (let i = 0; i < 26; i++) { const x = 0.23 + R(i, 16) * 0.7, y = 0.012 + R(i, 17) * 0.075, c = i % 2 ? 0xffffff : 0xffd21f; for (let k = 0; k < 5; k++) p.disc(x + Math.cos(k * 1.256) * 0.007, y + Math.sin(k * 1.256) * 0.007, 0.0048, c, -0.06, 1, 7); p.disc(x, y, 0.0042, 0xe8801a, -0.059, 1, 7); }
  // washing line, the woman hanging it out, her basket
  p.line([0.9, 0.12], [0.9, 0.345], 0.012, 0x6a4424, -0.045); p.line([1.4, 0.2], [1.4, 0.405], 0.012, 0x6a4424, -0.045); p.path([[0.9, 0.34], [1.03, 0.335], [1.15, 0.345], [1.4, 0.4]], 0.004, 0x2a2018, -0.044);
  p.poly([[0.915, 0.337], [0.99, 0.335], [0.992, 0.23], [0.97, 0.238], [0.945, 0.225], [0.92, 0.235]], 0xffffff, -0.04, 0xd8e4f4); for (let k = 1; k < 4; k++) p.line([0.915 + k * 0.019, 0.33], [0.917 + k * 0.019, 0.238], 0.003, 0x3a7ad0, -0.039);
  p.poly([[1.215, 0.358], [1.245, 0.364], [1.27, 0.356], [1.295, 0.372], [1.34, 0.385], [1.345, 0.34], [1.31, 0.335], [1.31, 0.272], [1.235, 0.265], [1.233, 0.315], [1.205, 0.312]], 0xe0362a, -0.04); for (let k = 0; k < 4; k++) p.disc(1.272, 0.29 + k * 0.018, 0.0035, 0xffffff, -0.039, 1, 7);
  for (const [x, y] of [[0.925, 0.337], [0.982, 0.335], [1.235, 0.36], [1.33, 0.382]]) p.rect(x - 0.004, y - 0.006, 0.008, 0.022, 0xd9a860, -0.035);
  p.line([1.082, 0.135], [1.09, 0.19], 0.014, 0x3a2a30, -0.033); p.line([1.122, 0.14], [1.114, 0.19], 0.014, 0x3a2a30, -0.033); p.disc(1.075, 0.135, 0.014, 0x241a1a, -0.032, 0.55); p.disc(1.128, 0.14, 0.014, 0x241a1a, -0.032, 0.55);
  p.poly([[1.055, 0.175], [1.15, 0.18], [1.122, 0.265], [1.082, 0.265]], 0x2d52a8, -0.03); p.poly([[1.08, 0.188], [1.124, 0.19], [1.114, 0.26], [1.09, 0.26]], 0xfff2d8, -0.028); p.line([1.085, 0.25], [1.12, 0.25], 0.006, 0xc0392b, -0.027);
  p.poly([[1.082, 0.262], [1.122, 0.262], [1.126, 0.31], [1.078, 0.31]], 0xf2b632, -0.026);
  p.path([[1.084, 0.302], [1.052, 0.308], [1.032, 0.336]], 0.013, 0xf2b632, -0.025); p.path([[1.12, 0.302], [1.15, 0.315], [1.165, 0.342]], 0.013, 0xf2b632, -0.025); p.disc(1.03, 0.339, 0.0085, 0xf0b890, -0.022); p.disc(1.167, 0.346, 0.0085, 0xf0b890, -0.022);
  p.disc(1.1, 0.332, 0.024, 0xf2bc94, -0.021); p.disc(1.104, 0.343, 0.025, 0x4a2a18, -0.022); p.disc(1.124, 0.355, 0.013, 0x4a2a18, -0.022); p.disc(1.092, 0.334, 0.0028, 0x241410, -0.019, 1, 7); p.line([1.085, 0.322], [1.096, 0.32], 0.0028, 0xa04838, -0.019);
  p.poly([[1.035, 0.344], [1.048, 0.338], [1.075, 0.29], [1.14, 0.3], [1.16, 0.343], [1.17, 0.345], [1.155, 0.262], [1.06, 0.255]], 0x6fd0c0, -0.034);
  p.poly([[1.165, 0.175], [1.245, 0.18], [1.232, 0.125], [1.178, 0.122]], 0xb87a32, -0.02); for (let k = 0; k < 5; k++) p.line([1.17 + k * 0.016, 0.172], [1.182 + k * 0.012, 0.126], 0.003, 0x6a4012, -0.018); p.disc(1.19, 0.182, 0.022, 0xffffff, -0.022, 0.7); p.disc(1.222, 0.184, 0.022, 0xe85a8a, -0.0215, 0.7);
  // small clouds
  for (const [x, y] of [[0.3, 0.98], [1.3, 1.02]]) for (let k = 0; k < 6; k++) p.disc(x + (k - 2.5) * 0.028, y + R(k, 19) * 0.018, 0.03, 0xffffff, -0.35, 0.75);
  return p;
}

export function gull() {
  const p = painter();
  for (const s of [-1, 1]) {
    p.poly([[0, 0.012], [s * 0.05, 0.055], [s * 0.1, 0.07], [s * 0.165, 0.05], [s * 0.1, 0.035], [s * 0.05, 0.012], [0, -0.014]], 0xffffff, 0.001, 0xdfe6f0);
    p.poly([[s * 0.11, 0.0685], [s * 0.175, 0.047], [s * 0.125, 0.043]], 0x20242c, 0.002);
    for (let k = 0; k < 6; k++) { const x = s * (0.028 + k * 0.018); p.line([x, 0.03 + k * 0.005], [x + s * 0.022, 0.012 + k * 0.0048], 0.0032, 0x6a7686, 0.003); }
  }
  p.disc(0, 0, 0.03, 0xffffff, 0.004, 0.6); p.disc(-0.028, 0.012, 0.016, 0xffffff, 0.005); p.poly([[-0.04, 0.016], [-0.062, 0.008], [-0.04, 0.006]], 0xffb018, 0.006); p.disc(-0.031, 0.016, 0.0032, 0x10141a, 0.007, 1, 8); p.poly([[0.024, 0.004], [0.06, -0.008], [0.028, -0.014]], 0xc8d2de, 0.0035);
  return p;
}

export function glasses(u, R) {
  const g = new THREE.Group(); g.name = 'glasses';
  const black = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.28, metalness: 0.3, transparent: true });
  const add = (geo, m = black, name = 'frame') => { const x = new THREE.Mesh(geo, m); x.name = name; g.add(x); return x; };
  const tube = (pts, r) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x * u, y * u, z * u))), 40, r * u, 10));
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
  for (const s of [-1, 1]) {
    const c = s * (R + 0.028);
    add(new THREE.TorusGeometry(R * u, 0.0125 * u, 12, 72), black).position.x = c * u;
    add(new THREE.TorusGeometry((R - 0.028) * u, 0.0032 * u, 6, 20, 0.7), glint, 'glint').position.set(c * u, 0, 0.002 * u); g.children.at(-1).rotation.z = 1.95;
    tube([[c + s * R, 0.03, 0], [c + s * (R + 0.04), 0.028, 0.015], [c + s * (R + 0.065), 0, 0.1], [c + s * (R + 0.07), -0.06, 0.17]], 0.011);
    add(new THREE.SphereGeometry(0.02 * u, 14, 10)).position.set((c + s * R) * u, 0.03 * u, 0);
  }
  tube([[-0.04, 0.045, 0], [0, 0.07, 0.01], [0.04, 0.045, 0]], 0.01);
  return { group: g, mats: [black, glint] };
}
