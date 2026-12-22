// Props of 春 (q-spring-twig): bark branch, snow lying on it, petals that unroll in the shader, buds, calyx, stamens,
// leaves, drops and a honey bee. Everything is built in plan units (u = 1); the scene's root scales it.
import * as THREE from 'three';
import { mergeColored } from '../pieces/kit-rig.js';
import { sheet, tube, ball, still, pillow } from './toy-people-kit.js';

const V = (a) => new THREE.Vector3(...a), C = (h) => new THREE.Color(h);
const noise = (a, b) => Math.sin(a * 7.1 + b * 3.3) * 0.5 + Math.sin(a * 13.7 - b * 9.1) * 0.3 + Math.sin(a * 29.3 + b * 17.9) * 0.2;
function paint(g, fn) {                                             // vertex colours from fn(x, y, z, i) -> THREE.Color
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) fn(p.getX(i), p.getY(i), p.getZ(i), i).toArray(c, 3 * i);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
// vertex-coloured lit material; `shine` adds the colour itself as a soft inner light (petals let the morning through)
export function soft({ roughness = 0.6, shine = 0.15, side = THREE.DoubleSide, curl = false, clearcoat = 0 } = {}) {
  const Mat = clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new Mat({ vertexColors: true, roughness, side, transparent: true, ...(clearcoat ? { clearcoat } : {}) });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * ${shine.toFixed(3)};`);
    if (!curl) return;                                              // bend along the length: angle = aCurl * y
    s.vertexShader = 'attribute float aCurl;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float kk = abs(aCurl) < 0.001 ? 0.001 : aCurl, an = kk * position.y, cs = cos(an), sn = sin(an);
        objectNormal = vec3(objectNormal.x, cs * objectNormal.y - sn * objectNormal.z, sn * objectNormal.y + cs * objectNormal.z);`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, sn / kk - position.z * sn, (1.0 - cs) / kk + position.z * cs);`);
  };
  m.customProgramCacheKey = () => `twig-${shine}-${curl}`;
  return m;
}

// one twig: a tapered, knobbly tube with bark rings. { curve, r0, r1 }
export function limb(points, r0, r1) {
  const curve = new THREE.CatmullRomCurve3(points.map(V)), rad = (t) => r0 + (r1 - r0) * t;
  const nu = 90, nv = 20, F = curve.computeFrenetFrames(nu), len = curve.getLength(), P = new THREE.Vector3();
  const g = sheet(nu, nv, (s, a) => {
    const i = Math.round(s * nu), an = -a * Math.PI * 2, l = s * len;
    const knot = 1 + 0.07 * noise(l * 9, Math.sin(an) * 2) + 0.16 * Math.max(0, Math.sin(l * 31)) ** 12;
    const r = rad(s) * knot * (s > 0.985 ? 0.5 : 1);
    curve.getPointAt(s, P).addScaledVector(F.normals[i], Math.cos(an) * r).addScaledVector(F.binormals[i], Math.sin(an) * r);
    return [P.x, P.y, P.z];
  });
  paint(g, (x, y, z, i) => {
    const s = Math.floor(i / (nv + 1)) / nu, a = (i % (nv + 1)) / nv * Math.PI * 2, l = s * len;
    const band = Math.max(0, Math.sin(l * 150 + 2 * noise(l * 4, Math.cos(a)))) ** 6 * (0.5 + 0.5 * noise(l * 23, Math.sin(a) * 3));
    return C(0x3a241d).lerp(C(0x6b493a), 0.5 + 0.5 * noise(l * 6, Math.sin(a) * 1.5)).lerp(C(0xa88570), Math.max(0, band));
  });
  return { curve, rad, geo: g };
}

// snow lying along the top of a limb from a to b; morph 0 = full, 1 = melted into the bark
export function snowCap(L, a, b, thick, seed, mat) {
  const up = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), S = new THREE.Vector3();
  const make = (melt) => sheet(30, 14, (s, q) => {
    const t = a + (b - a) * (melt ? 0.5 + (s - 0.5) * 0.25 : s), phi = (q - 0.5) * 2;
    L.curve.getPointAt(t, P); L.curve.getTangentAt(t, T);
    N.copy(up).addScaledVector(T, -T.y).normalize(); S.crossVectors(T, N);
    if (S.z < 0) S.negate();                                        // S points to the viewer
    const end = Math.sin(Math.PI * Math.min(0.995, Math.max(0.005, s))) ** 0.45, r = L.rad(t);
    const h = melt ? 0 : thick * end * (1 - phi * phi) ** 0.55 * (1 + 0.28 * noise(s * 2 + seed, phi));
    const ang = phi * (melt ? 0.5 : 1.25) * (0.5 + 0.5 * end), R = melt ? r * 0.6 : r * 1.04 + h;
    P.addScaledVector(N, Math.cos(ang) * R).addScaledVector(S, Math.sin(ang) * R);
    return [P.x, P.y, P.z];
  });
  const g = make(false), m = make(true);
  for (const k of [g, m]) { if (k.attributes.normal.getY(15 * 15 + 7) < 0) { const ix = k.index.array; for (let i = 0; i < ix.length; i += 3) { const x = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = x; } k.computeVertexNormals(); } }
  paint(g, (x, y, z) => C(0xdfe9f6).lerp(C(0xffffff), 0.5 + 0.5 * noise(x * 8, z * 20 + y * 6)));
  g.morphAttributes.position = [m.attributes.position]; g.morphAttributes.normal = [m.attributes.normal];
  const mesh = new THREE.Mesh(g, mat); mesh.name = 'snow'; mesh.frustumCulled = false; return mesh;
}

// a petal of length 1 along +y, its inner face +z: narrow claw, broad blade, notched tip
export function petalGeo() {
  const g = sheet(16, 18, (q, t) => {
    const s = q * 2 - 1;
    const w = t < 0.68 ? 0.07 + 0.37 * Math.sin((t / 0.68) * Math.PI / 2) ** 1.6 : 0.44 * Math.sqrt(Math.max(0, 1 - ((t - 0.68) / 0.35) ** 2));
    const tip = 1 - 0.14 * Math.exp(-((s / 0.17) ** 2)) - 0.07 * s ** 4;
    return [s * w, t * (t > 0.6 ? 1 - (1 - tip) * ((t - 0.6) / 0.4) : 1), 0.11 * s * s * Math.min(1, t * 2) + 0.012 * Math.sin(s * 9) * t * t];
  });
  g.computeVertexNormals();
  return paint(g, (x, y) => {
    const vein = 0.5 + 0.5 * Math.sin((x / (0.1 + y * 0.4)) * 14);
    const c = y < 0.45 ? C(0xd63a72).lerp(C(0xf59bbb), y / 0.45) : C(0xf59bbb).lerp(C(0xffe3ee), Math.min(1, (y - 0.45) / 0.45));
    return c.lerp(C(0xe8739c), y > 0.2 && y < 0.8 ? 0.14 * vein : 0);
  });
}
// a closed bud of radius 1 along +z, faint seams where the petals are folded (white: the instance colours it)
export function budGeo() {
  const g = new THREE.SphereGeometry(1, 30, 22).rotateX(Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), r = 1 + 0.06 * Math.cos(a * 5 + z * 2.5);
    p.setXYZ(i, x * r * (z > 0 ? 1 - 0.3 * z * z : 1), y * r * (z > 0 ? 1 - 0.3 * z * z : 1), z * 1.35 + 0.25);
  }
  g.computeVertexNormals();
  return paint(g, (x, y, z) => C(0xffffff).multiplyScalar(0.8 + 0.2 * Math.cos(Math.atan2(y, x) * 5 + z * 2) + (z > 0.7 ? 0.1 : 0)));
}
// five pointed sepals and a little cup, axis +z, size 1
export function calyxGeo() {
  const list = [];
  for (let i = 0; i < 5; i++) {
    const g = sheet(6, 10, (q, t) => { const s = q * 2 - 1; return [s * 0.34 * (1 - t ** 2.6), t * 0.76, 0.3 * t * t + 0.12 * s * s]; });
    g.computeVertexNormals();
    list.push([g.rotateZ(i * Math.PI * 0.4 + Math.PI / 5), 0x8d5440]);
  }
  list.push([ball(0.24, 0, 0, -0.14, 1, 1, 1.2, 16), 0x7d6a35]);
  return mergeColored(list);
}
// the heart: deep pink eye and fine filaments with yellow anthers, axis +z, petal length 1
export function stamenGeo() {
  const list = [[ball(0.14, 0, 0, 0.02, 1, 1, 0.45, 18), 0xb82c5c], [ball(0.05, 0, 0, 0.09, 1, 1, 1, 10), 0x9fb545]];
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, r = 0.17 + 0.16 * ((i * 7) % 5) / 5, h = 0.32 + 0.13 * ((i * 3) % 4) / 4, x = Math.cos(a) * r, y = Math.sin(a) * r;
    list.push([tube([[x * 0.15, y * 0.15, 0.02], [x * 0.55, y * 0.55, h * 0.75], [x, y, h]], 0.0095, 8), 0xfff0f4]);
    list.push([ball(0.033, x, y, h, 1.25, 1, 1, 8), i % 3 ? 0xffc21c : 0xe08a12]);
  }
  return mergeColored(list);
}
// a young leaf of length 1 along +y, folded on its midrib, with a toothed edge
export function leafGeo() {
  const g = sheet(12, 22, (q, t) => {
    const s = q * 2 - 1, w = 0.27 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)) ** 0.9 * (1 - 0.35 * t * t) * (1 + 0.07 * Math.abs(s) ** 8 * Math.sin(t * 60));
    return [s * w, t, 0.16 * Math.abs(s) - 0.12 * t * t];
  });
  g.computeVertexNormals();
  return paint(g, (x, y) => C(0x4f9a1e).lerp(C(0xa9dd3e), Math.min(1, y * 0.8 + (Math.abs(x) < 0.018 ? 0.7 : 0.25 * Math.max(0, Math.sin((y - Math.abs(x) * 1.4) * 42)) ** 8))));
}
export function dropGeo() {                                          // a teardrop of radius 1
  const g = new THREE.SphereGeometry(1, 20, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > 0 ? 1 - 0.75 * y ** 1.5 : 1; p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 1.8 : y, p.getZ(i) * k); }
  g.computeVertexNormals();
  return paint(g, (x, y) => C(0x9fd4ff).lerp(C(0xffffff), x < -0.2 && y > -0.2 ? 0.9 : 0.15));
}

// a honey bee facing -x, about 0.14 long: { group, wings: [left, right] }
export function bee() {
  const group = new THREE.Group(); group.name = 'bee';
  const abdomen = pillow(0.078, 0.056, 0.056, 0.9), p = abdomen.attributes.position, cols = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 1 - 0.3 * Math.max(0, x / 0.039) ** 2; p.setXYZ(i, x, p.getY(i) * k, p.getZ(i) * k); cols.push(Math.sin((x + 0.04) * 205) > 0.1 ? C(0x2b1a10) : C(0xe39a16)); }
  abdomen.computeVertexNormals(); paint(abdomen, (x, y, z, i) => cols[i]); abdomen.rotateZ(-0.3).translate(0.048, -0.008, 0);
  const fuzz = new THREE.SphereGeometry(0.027, 28, 20), q = fuzz.attributes.position;
  for (let i = 0; i < q.count; i++) { const k = 1 + 0.09 * noise(i * 1.7, i * 0.37); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); }
  fuzz.computeVertexNormals(); paint(fuzz, (x, y, z, i) => C(0xb9801f).lerp(C(0x6a4516), 0.5 + 0.5 * noise(i, 2 * i)));
  const parts = mergeColored([[ball(0.02, -0.035, 0, 0, 0.85, 1, 1, 20), 0x261a12], [ball(0.011, -0.042, 0.003, 0.014, 0.8, 1.3, 0.8, 14), 0x0c0806], [ball(0.011, -0.042, 0.003, -0.014, 0.8, 1.3, 0.8, 14), 0x0c0806],
    ...[-1, 1].flatMap((k) => [[tube([[-0.046, 0.013, k * 0.006], [-0.064, 0.032, k * 0.012], [-0.08, 0.026, k * 0.018]], 0.0022, 10), 0x1a110b],
      ...[-0.018, 0.002, 0.022].map((x, j) => [tube([[x, -0.015, k * 0.014], [x + (j - 1) * 0.012, -0.034, k * 0.028], [x + (j - 1) * 0.022 + 0.004, -0.054, k * 0.024]], 0.003, 10), 0x1c120c])])]);
  const body = new THREE.Mesh(mergeColored([[abdomen.clone(), 0xffffff]]), soft({ shine: 0.18, side: THREE.FrontSide })); body.geometry.setAttribute('color', abdomen.attributes.color); body.name = 'abdomen';
  const thorax = new THREE.Mesh(fuzz, soft({ shine: 0.2, roughness: 0.95, side: THREE.FrontSide })); thorax.name = 'thorax';
  const head = new THREE.Mesh(parts, soft({ shine: 0.08, roughness: 0.4 })); head.name = 'head';
  group.add(body, thorax, head);
  const wm = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0x8fa8c0, transparent: true, opacity: 0.55, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const wings = [-1, 1].map((k) => {
    const g = sheet(10, 14, (s, t) => { const w = 0.022 * Math.sin(Math.PI * Math.min(0.98, t * 0.94 + 0.03)) ** 0.7 * (0.6 + 0.5 * t); return [(s - 0.5) * 2 * w + t * 0.028, t * 0.082, 0]; });
    g.rotateX(k * Math.PI / 2); g.computeVertexNormals();
    const w = new THREE.Group(), m = new THREE.Mesh(g, wm); m.name = 'wing'; w.name = 'wing joint'; w.position.set(0.004, 0.022, k * 0.01); w.add(m); group.add(w); return w;
  });
  return { group, wings };
}
// the limbs keep their painted bark; the flower stalks take a plain colour
export function bark(limbs, stalks) {
  const own = limbs.map((l) => l.geo.attributes.color.array);
  const m = still(1, [...limbs.map((l) => [l.geo, 0xffffff]), ...stalks], 'branch', { glow: 0.1, roughness: 0.85 }), c = m.geometry.attributes.color.array;
  let at = 0; for (const a of own) { c.set(a, at); at += a.length; }
  return m;
}
