// Props of 机 desk: an old pedestal desk (wood grain, green leather, brass), its chair, a banker's lamp, a notebook, a pencil
// cup, a strip of parquet. Everything in unit space (u = 1); the scene scales the whole set.
import * as THREE from 'three';
import { rand } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const fr = (x) => x - Math.floor(x); const tex = (n, fn, rep = true) => {
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = fn(i / n, j / n, i, j); d.set([c[0], c[1], c[2], c[3] ?? 255], (j * n + i) * 4); }
  const t = new THREE.DataTexture(d, n, n); t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
};
// grain running along u
const grain = (a, b) => {
  const w = b + 0.035 * Math.sin(a * 6.283 * 2 + 3 * Math.sin(b * 12.566)) + 0.012 * Math.sin(a * 6.283 * 5 + b * 31);
  return 0.5 + 0.28 * Math.sin(w * 6.283 * 9) + 0.16 * Math.sin(w * 6.283 * 23 + 1.7) + 0.08 * Math.sin(w * 6.283 * 61);
};
const woodTex = () => tex(256, (a, b, i, j) => {
  let k = grain(a, b) + (rand(i, j) - 0.5) * 0.18; if (rand(Math.floor(i / 14), j, 3) > 0.993) k += 0.7;                       // fine old scratches
  return [96 + 62 * k, 52 + 40 * k, 26 + 22 * k];
});
const leatherTex = () => tex(128, (a, b, i, j) => {
  const k = (rand(i, j, 5) - 0.5) * 16 + 9 * Math.sin(a * 6.283 * 2 + 2 * Math.sin(b * 6.283)) * Math.sin(b * 6.283 * 3);
  return [38 + k, 96 + k * 1.4, 66 + k];
});
const parquetTex = () => tex(256, (a, b, i) => {
  const row = Math.floor(b * 6), x = a * 3 + rand(row, 7), plank = Math.floor(x) % 3, seam = fr(x) < 0.012 || fr(b * 6) < 0.035;
  const k = grain(fr(x), b * 1.5 + rand(row, plank)) * 0.5 + rand(plank, row, 2) * 0.8 + (rand(i, row) - 0.5) * 0.1;
  return seam ? [34, 22, 16] : [86 + 46 * k, 58 + 34 * k, 36 + 22 * k];
});
const spotTex = () => tex(64, (a, b) => { const r = Math.hypot(a - 0.5, b - 0.5) * 2; return [255, 255, 255, 255 * Math.max(0, 1 - r) ** 1.6]; }, false);

// the lamp's light, added in the shader: every desk surface near the lamp turns warm; without it the room is cool and dim
export const light = { uK: { value: 0 }, uPos: { value: V(0, 0, 0) }, uR: { value: 1 } };
function lit(params) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, light);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = mat3(modelMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform float uK; uniform vec3 uPos; uniform float uR;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      vec3 toL = uPos - vW; float dl = length(toL) / uR;
      float fall = 1.0 / (1.0 + dl * dl * dl * 1.6), face = 0.25 + 0.75 * max(0.0, dot(normalize(vWN) * (gl_FrontFacing ? 1.0 : -1.0), normalize(toL)));
      gl_FragColor.rgb *= mix(vec3(0.66, 0.73, 0.92), vec3(0.95, 0.9, 0.85), uK);
      gl_FragColor.rgb += diffuseColor.rgb * vec3(1.7, 1.15, 0.6) * fall * face * uK;`);
  };
  m.customProgramCacheKey = () => 'qdesk';
  return m;
}
export function materials() {
  const wood = woodTex();
  const std = (color, roughness, o = {}) => lit({ color, roughness, emissive: color, emissiveIntensity: 0.14, ...o });
  return {
    wood: lit({ map: wood, roughness: 0.42, emissiveMap: wood, emissive: 0xffffff, emissiveIntensity: 0.16 }),
    dark: lit({ map: wood, color: 0x8a7468, roughness: 0.55, emissiveMap: wood, emissive: 0x8a7468, emissiveIntensity: 0.1 }),
    leather: lit({ map: leatherTex(), roughness: 0.6, emissive: 0x0d2417, emissiveIntensity: 0.6 }),
    brass: std(0xc79a45, 0.3, { metalness: 0.5 }), paper: std(0xe8ddc0, 0.8), cover: std(0x7c2a24, 0.45), black: std(0x222026, 0.5),
    cup: std(0x2c4a72, 0.2), pencil: std(0xd39a28, 0.4), tip: std(0xd2a878, 0.7),
    glass: new THREE.MeshStandardMaterial({ color: 0x14704a, roughness: 0.12, metalness: 0.15, emissive: 0x1d9a62, emissiveIntensity: 0.2, side: THREE.DoubleSide }),
    parquet: lit({ map: parquetTex(), roughness: 0.5, emissive: 0x1a100a }),
    spot: spotTex(),
  };
}
// a box with bevelled edges; uv from the position, so the grain has one size everywhere (turn: grain upright)
export function rbox(w, h, d, x = 0, y = 0, z = 0, r = 0.006, turn = false) {
  const g = new THREE.BoxGeometry(2, 2, 2, 5, 5, 5).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  const half = [w / 2, h / 2, d / 2], rr = Math.min(r, ...half);
  const map = (t, H) => { const i = Math.round((t + 1) * 2.5); return [-H, -H + rr * 0.35, -H + rr, H - rr, H - rr * 0.35, H][i]; };
  for (let i = 0; i < p.count; i++) {
    const face = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const q = [p.getX(i), p.getY(i), p.getZ(i)].map((t, a) => map(t, half[a]));
    const inner = q.map((t, a) => Math.max(rr - half[a], Math.min(half[a] - rr, t)));
    const o = V(q[0] - inner[0], q[1] - inner[1], q[2] - inner[2]).normalize();
    const c = [inner[0] + o.x * rr, inner[1] + o.y * rr, inner[2] + o.z * rr];
    p.setXYZ(i, c[0] + x, c[1] + y, c[2] + z); n.setXYZ(i, o.x, o.y, o.z);
    const [a, b] = face[0] > 0.5 ? [c[2] + z, c[1] + y] : face[1] > 0.5 ? [c[0] + x, c[2] + z] : [c[0] + x, c[1] + y];
    uv.setXY(i, (turn ? b : a) * 1.5 + x * 0.37, (turn ? a : b) * 2.4 + y * 0.21);
  }
  return g;
}
const lathe = (pts, x = 0, y = 0, z = 0, seg = 20) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(Math.max(1e-4, r), h)), seg).translate(x, y, z);
const tube = (pts, r, seg = 20, sides = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), seg, r, sides);
const ball = (r, x, y, z) => new THREE.SphereGeometry(r, 12, 8).translate(x, y, z);
function merge(list) {
  const geos = list.map((g) => (g.index ? g.toNonIndexed() : g)), out = new THREE.BufferGeometry();
  for (const [key, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const a = new Float32Array(geos.reduce((s, g) => s + g.attributes.position.count * size, 0));
    let o = 0; for (const g of geos) { a.set(g.attributes[key].array, o); o += g.attributes.position.count * size; }
    out.setAttribute(key, new THREE.BufferAttribute(a, size));
  }
  return out; }
// { material: [geometries] } -> a named group with one mesh per material
function build(M, name, parts) {
  const g = new THREE.Group(); g.name = name;
  for (const [k, list] of Object.entries(parts)) { const m = new THREE.Mesh(merge(list), M[k]); m.name = `${name}-${k}`; g.add(m); }
  return g; }

export const DESK = { top: 0.5, px: 0.3, pw: 0.27, front: 0.19, rows: [0.4, 0.284, 0.168] };
function drawerParts(x, y, parts) {
  const f = DESK.front;
  parts.wood.push(rbox(0.238, 0.104, 0.022, x, y, f), rbox(0.196, 0.064, 0.01, x, y, f + 0.012, 0.005));
  parts.brass.push(tube([[x - 0.045, y + 0.008, f + 0.02], [x - 0.036, y - 0.008, f + 0.038], [x, y - 0.015, f + 0.042], [x + 0.036, y - 0.008, f + 0.038], [x + 0.045, y + 0.008, f + 0.02]], 0.0065),
    ball(0.012, x - 0.045, y + 0.008, f + 0.02), ball(0.012, x + 0.045, y + 0.008, f + 0.02), ball(0.006, x, y + 0.028, f + 0.018));
}
export function desk(M) {
  const { top, px, pw, rows } = DESK, P = { wood: [], brass: [], dark: [], leather: [] };
  P.wood.push(rbox(0.94, 0.042, 0.48, 0, top - 0.021, 0, 0.016), rbox(0.9, 0.014, 0.44, 0, top - 0.047, 0, 0.005),
    rbox(0.34, 0.05, 0.016, 0, 0.428, 0.17), rbox(0.34, 0.25, 0.016, 0, 0.33, -0.17));
  P.leather.push(rbox(0.78, 0.008, 0.34, 0, top - 0.001, 0.005, 0.003));for (const z of [-0.148, 0.158]) P.brass.push(rbox(0.75, 0.003, 0.004, 0, top + 0.003, z, 0.001));
  for (const x of [-0.373, 0.373]) P.brass.push(rbox(0.004, 0.003, 0.31, x, top + 0.003, 0.005, 0.001));
  for (const s of [-1, 1]) {
    const x = s * px;
    for (const e of [-1, 1]) P.wood.push(rbox(0.018, 0.36, 0.39, x + e * (pw / 2 - 0.009), 0.275, 0, 0.006, true));
    P.wood.push(rbox(pw + 0.022, 0.026, 0.415, x, 0.098, 0, 0.01));                                   // plinth moulding
    for (const y of [0.342, 0.226, 0.108]) P.wood.push(rbox(pw - 0.02, 0.012, 0.02, x, y, 0.185, 0.003));
    P.dark.push(rbox(pw - 0.02, 0.35, 0.012, x, 0.275, -0.18), rbox(pw - 0.03, 0.01, 0.37, x, 0.114, 0));
    for (const e of [-1, 1]) for (const z of [-0.16, 0.16])
      P.wood.push(lathe([[0, 0], [0.016, 0], [0.019, 0.012], [0.015, 0.022], [0.028, 0.06], [0.031, 0.074], [0.026, 0.082], [0.026, 0.09]], x + e * 0.105, 0, z));
  }
  for (const s of [-1, 1]) rows.forEach((y, i) => { if (!(s < 0 && i === 0)) drawerParts(s * px, y, P); });
  return build(M, 'desk', P);
}
// the one drawer that opens (top left)
export function drawer(M) {
  const P = { wood: [], brass: [], dark: [] }, x = -DESK.px, y = DESK.rows[0];
  drawerParts(x, y, P);
  for (const e of [-1, 1]) P.wood.push(rbox(0.012, 0.08, 0.35, x + e * 0.108, y - 0.008, 0.005, 0.004));
  P.dark.push(rbox(0.21, 0.008, 0.35, x, y - 0.044, 0.005, 0.002), rbox(0.21, 0.07, 0.01, x, y - 0.012, -0.165, 0.003));
  return build(M, 'drawer', P);
}
export function chair(M) {
  const P = { wood: [], cover: [], brass: [] };
  P.wood.push(rbox(0.25, 0.035, 0.24, 0, 0.29, 0, 0.014));
  P.cover.push(rbox(0.2, 0.028, 0.19, 0, 0.315, 0.008, 0.014));
  for (const s of [-1, 1]) {
    P.wood.push(tube([[s * 0.11, 0, 0.125], [s * 0.103, 0.15, 0.105], [s * 0.103, 0.29, 0.1]], 0.016),
      tube([[s * 0.11, 0, -0.14], [s * 0.103, 0.18, -0.105], [s * 0.103, 0.3, -0.105], [s * 0.108, 0.45, -0.125], [s * 0.112, 0.57, -0.155]], 0.017, 28),
      tube([[s * 0.106, 0.11, 0.112], [s * 0.106, 0.11, -0.117]], 0.008, 4));
  }
  P.wood.push(tube([[-0.106, 0.11, 0], [0.106, 0.11, 0]], 0.008, 4),
    tube([[-0.118, 0.56, -0.153], [0, 0.58, -0.172], [0.118, 0.56, -0.153]], 0.026), tube([[-0.105, 0.4, -0.115], [0, 0.4, -0.13], [0.105, 0.4, -0.115]], 0.012));
  for (const x of [-0.045, 0, 0.045]) P.wood.push(tube([[x, 0.4, -0.129], [x, 0.48, -0.146], [x, 0.56, -0.167]], 0.01, 8));
  for (const s of [-1, 1]) P.brass.push(ball(0.009, s * 0.103, 0.29, 0.116));
  return build(M, 'chair', P);
}
// banker's lamp: origin at the middle of its foot
export function lamp(M) {
  const P = { brass: [], black: [] };
  P.brass.push(lathe([[0, 0], [0.078, 0], [0.08, 0.008], [0.072, 0.016], [0.045, 0.022], [0.02, 0.034], [0.012, 0.045], [0, 0.046]]).scale(1, 1, 0.68),
    tube([[0, 0.03, -0.005], [0, 0.12, -0.04], [0, 0.205, -0.055], [0, 0.245, -0.035]], 0.0085), ball(0.016, 0, 0.245, -0.035),
    tube([[-0.14, 0.215, 0], [-0.135, 0.245, -0.025], [0, 0.248, -0.04], [0.135, 0.245, -0.025], [0.14, 0.215, 0]], 0.0065, 32));
  for (const s of [-1, 1]) P.brass.push(ball(0.014, s * 0.142, 0.213, 0));
  const g = build(M, 'lamp', P); const shade = new THREE.CylinderGeometry(0.068, 0.068, 0.265, 32, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 0.205, 0);
  const caps = [-1, 1].map((s) => new THREE.CircleGeometry(0.068, 24, 0, Math.PI).rotateY(Math.PI / 2).translate(s * 0.1325, 0.205, 0));
  const glass = new THREE.Mesh(merge([shade, ...caps]), M.glass); glass.name = 'lamp-shade'; g.add(glass); const rim = [-1, 1].map((s) => tube([[-0.133, 0.205, s * 0.068], [0.133, 0.205, s * 0.068]], 0.0045, 2));
  const trim = new THREE.Mesh(merge(rim), M.brass); trim.name = 'lamp-rim'; g.add(trim);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0x3a3428 });
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.19, 6, 16).rotateZ(Math.PI / 2).translate(0, 0.203, 0), bulbMat); bulb.name = 'lamp-bulb'; g.add(bulb);
  const chain = new THREE.Group(); chain.name = 'chain'; chain.position.set(0.085, 0.202, 0.045); const beads = new THREE.Mesh(merge([0, 1, 2, 3, 4, 5].map((i) => ball(0.0042, 0, -0.009 * i, 0)).concat(ball(0.009, 0, -0.06, 0))), M.brass); beads.name = 'chain-beads';
  chain.add(beads); g.add(chain);
  return { g, bulbMat, chain };
}
export function notebook(M) {
  return build(M, 'notebook', {
    cover: [rbox(0.19, 0.008, 0.14, 0, 0.004, 0, 0.003), rbox(0.19, 0.008, 0.14, 0, 0.034, 0, 0.003), rbox(0.014, 0.038, 0.14, -0.093, 0.019, 0, 0.006)],
    paper: [rbox(0.178, 0.023, 0.13, 0.001, 0.019, 0, 0.002)],
    black: [rbox(0.012, 0.042, 0.144, 0.062, 0.019, 0, 0.002)],
  });
}
export function pencilCup(M) {
  const P = { cup: [lathe([[0, 0], [0.038, 0], [0.043, 0.008], [0.047, 0.095], [0.045, 0.1], [0.041, 0.096], [0.038, 0.016], [0, 0.014]], 0, 0, 0, 28)], pencil: [], tip: [], black: [] };
  [[-0.02, 0.01, 0.2], [0.012, -0.015, -0.1], [0.022, 0.012, -0.3], [-0.004, -0.004, 0.05]].forEach(([x, z, a], i) => {
    const h = 0.16 + 0.012 * (i % 3), at = (g) => g.rotateZ(a).rotateX(z * 4).translate(x, 0.015, z);
    P.pencil.push(at(new THREE.CylinderGeometry(0.0085, 0.0085, h, 6).translate(0, h / 2, 0)));
    P.tip.push(at(new THREE.CylinderGeometry(0.0025, 0.0085, 0.022, 10).translate(0, h + 0.011, 0)));
    P.black.push(at(new THREE.ConeGeometry(0.0027, 0.009, 8).translate(0, h + 0.026, 0)));
  });
  return build(M, 'pencil-cup', P);
}
export function parquet(M) {
  const g = rbox(1.27, 0.03, 0.66, 0, -0.015, 0, 0.01), uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 1.25, p.getZ(i) * 1.9);
  const m = new THREE.Mesh(g, M.parquet); m.name = 'floor'; return m;
}
// a soft flat patch lying down: a shadow (dark, normal) or light (additive)
export function patch(M, w, d, color, opacity, add = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, map: M.spot, transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.name = add ? 'glow' : 'shadow'; return m;
}
// the light falling from the shade: a soft slanted sheet of glow, fading downward
export function beam() {
  const g = new THREE.CylinderGeometry(0.11, 0.21, 0.2, 32, 1, true).scale(1, 1, 0.55).translate(0, -0.1, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: light.uK },
    vertexShader: 'varying float vY; varying float vF; void main() { vY = -position.y / 0.2; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uK; varying float vY; varying float vF; void main() { gl_FragColor = vec4(1.0, 0.78, 0.4, uK * 0.2 * vF * vF * (1.0 - vY)); }' });
  const m = new THREE.Mesh(g, mat); m.name = 'beam'; return m;
}
