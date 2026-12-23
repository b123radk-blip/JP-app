// Props of q-cute-hedgehog: a linen table, a gold-rimmed porcelain cup on its saucer and
// the baby hedgehog (instanced two-toned spines, fine face fur). Everything is in unit space (u = 1); the caller scales.
import * as THREE from 'three';
import { rand, lerp } from './timeline.js';
import { sheet, ball, tube, lathe, V3 } from './toy-people-kit.js';
import { mergeColored, kitMaterial } from '../pieces/kit-rig.js';

export const mesh = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; return m; };
export const solid = (list, name, glow = 0.22, roughness = 0.75) => mesh(mergeColored(list), kitMaterial(glow, { roughness }), name);
const porcelain = () => new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, emissive: 0x34322f, side: THREE.DoubleSide });
const gold = () => new THREE.MeshStandardMaterial({ color: 0xd6a747, roughness: 0.25, metalness: 0.55, emissive: 0x4a3408 });
const hoop = (R, r, y) => new THREE.TorusGeometry(R, r, 10, 72).rotateX(Math.PI / 2).translate(0, y, 0);

// ---- cup and saucer: saucer bottom at y 0, cup rim at y 0.32, rim radius 0.22 ----
export function cupSet() {
  const g = new THREE.Group(); g.name = 'cupset';
  const white = porcelain(), au = gold();
  g.add(mesh(lathe([[0, 0], [0.17, 0], [0.19, 0.008], [0.3, 0.027], [0.34, 0.046], [0.338, 0.055], [0.322, 0.053], [0.2, 0.026], [0.13, 0.019], [0, 0.019]], 1, 72), white, 'saucer'));
  g.add(mesh(hoop(0.336, 0.0055, 0.054), au, 'saucer-rim'));
  g.add(mesh(lathe([[0, 0.02], [0.105, 0.02], [0.116, 0.026], [0.114, 0.042], [0.15, 0.068], [0.19, 0.128], [0.212, 0.215], [0.221, 0.31], [0.219, 0.322], [0.212, 0.324], [0.206, 0.316], [0.197, 0.22], [0.175, 0.13], [0.13, 0.078], [0, 0.07]], 1, 72), white, 'cup'));
  g.add(mesh(hoop(0.2145, 0.0062, 0.322), au, 'cup-rim'));
  g.add(mesh(hoop(0.115, 0.004, 0.032), au, 'foot-rim'));
  const h = mesh(tube([[0.208, 0.265, 0], [0.27, 0.29, 0], [0.32, 0.245, 0], [0.305, 0.17, 0], [0.25, 0.128, 0], [0.175, 0.11, 0]], 0.017, 48), white, 'handle');
  h.rotation.y = -0.18; g.add(h);
  return g;
}

// ---- table: linen cloth with a woven texture, rounded front edge and folds in the drape ----
function weave() {
  const n = 256, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = 222 + 20 * rand(Math.floor(y / 2), 3) * ((x >> 1) % 2) + 20 * rand(Math.floor(x / 2), 7) * ((y >> 1) % 2) + 12 * rand(x * 311 + y, 5) - 6;
    d.set([k, k, k, 255], (y * n + x) * 4);
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2.6);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
export function table(u, top) {
  const x0 = 0.14, x1 = 1.47, back = -0.46, front = 0.43, uv = [];
  const nu = 90, nv = 40;
  const geo = sheet(nu, nv, (s, t) => {
    const x = lerp(x0, x1, s), side = Math.max(0, 1 - Math.min(s, 1 - s) / 0.05);
    let y = top, z;
    if (t <= 0.68) z = lerp(back, front, t / 0.68);
    else {
      const d = (t - 0.68) / 0.32, r = Math.min(1, d / 0.2);
      z = front + 0.022 * Math.sin(r * Math.PI / 2) + d * d * 0.012 * Math.sin(s * 31) + d * 0.022 * Math.sin(s * 17 + 1);
      y = top - 0.022 * (1 - Math.cos(r * Math.PI / 2)) - Math.max(0, d - 0.2) / 0.8 * (top - 0.022);
    }
    y -= 0.04 * side * side;
    uv.push(s, t);
    return [x * u, y * u, z * u];
  });
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const tex = weave();
  return mesh(geo, new THREE.MeshStandardMaterial({ color: 0xc9b694, map: tex, roughness: 0.95, emissive: 0x2a241a, emissiveMap: tex, side: THREE.DoubleSide }), 'cloth');
}
// head stations along z (forward): [z, half width, half height, centre y]
const H = [[-0.092, 0.002, 0.002, 0], [-0.08, 0.06, 0.056, 0], [-0.05, 0.1, 0.09, 0.004], [-0.005, 0.118, 0.103, 0.006], [0.035, 0.108, 0.091, 0],
  [0.065, 0.084, 0.069, -0.008], [0.09, 0.057, 0.048, -0.016], [0.112, 0.035, 0.031, -0.021], [0.132, 0.022, 0.021, -0.023], [0.142, 0.001, 0.001, -0.023]];
function station(z) {
  let i = 1; while (i < H.length - 1 && H[i][0] < z) i++;
  const a = H[i - 1], b = H[i], k = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0])));
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
}
export function headPoint(z, th) { const [rx, ry, cy] = station(z); return V3(rx * Math.sin(th), cy + ry * Math.cos(th), z); }
export const headNormal = (z, th) => {
  const dz = headPoint(Math.min(0.14, z + 0.004), th).sub(headPoint(Math.max(-0.09, z - 0.004), th));
  const dt = headPoint(z, th + 0.05).sub(headPoint(z, th - 0.05));
  return dz.cross(dt).normalize();                              // outward
};
export const EYE = { z: 0.058, th: 0.86 };
function faceColor(p, out) {
  const cream = new THREE.Color(0xf3e3c8), tan = new THREE.Color(0xc59a72);
  const eye = Math.hypot(Math.abs(p.x) - 0.064, p.y - 0.036, (p.z - 0.055) * 0.8);
  const bridge = Math.max(0, 1 - Math.abs(p.x) / 0.035) * Math.max(0, Math.min(1, (p.y + 0.01) / 0.04)) * 0.55;
  return out.copy(cream).lerp(tan, Math.min(1, Math.max(0, 1 - eye / 0.055) * 0.85 + bridge));
}
export function headMesh() {
  const geo = sheet(44, 48, (s, t) => { const p = headPoint(lerp(-0.092, 0.142, s), t * Math.PI * 2 - Math.PI); return [p.x, p.y, p.z]; });
  geo.computeVertexNormals();
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), p = V3();
  for (let i = 0; i < pos.count; i++) faceColor(p.fromBufferAttribute(pos, i), c).toArray(col, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = mesh(geo, kitMaterial(0.24, { roughness: 0.9 }), 'head');
  return m;
}
// a tapered hair along +y, length 1, radius 1; banded colours from root to tip
function hair(radial, bands) {
  const hs = bands.length - 1, g = new THREE.CylinderGeometry(1, 1, 1, radial, hs, true).translate(0, 0.5, 0);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = Math.max(0.06, (1 - y) ** 0.65);
    p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k);
    c.set(bands[Math.round(y * hs)]).toArray(col, i * 3);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
function coat(list, radial, bands, name) {
  const m = new THREE.InstancedMesh(hair(radial, bands), kitMaterial(0.2, { roughness: 0.7 }), list.length);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0), s = V3(), c = new THREE.Color();
  list.forEach((h, i) => {
    q.setFromUnitVectors(up, h.dir);
    m.setMatrixAt(i, mx.compose(h.at, q, s.set(h.r, h.len, h.r)));
    m.setColorAt(i, c.set(h.tint ?? 0xffffff).multiplyScalar(h.shade));
  });
  m.name = name; m.frustumCulled = false;
  return m;
}
// lying back like fur: partly out along the normal, partly toward the tail
function lie(n, out, i) {
  const back = V3(0, -0.2, -1).normalize(), t = back.addScaledVector(n, -back.dot(n)).normalize();
  return n.clone().multiplyScalar(out).addScaledVector(t, 1).add(V3(rand(i, 11) - 0.5, rand(i, 12) - 0.5, rand(i, 13) - 0.5).multiplyScalar(0.45)).normalize();
}
export const SPINES = [0xc9ac86, 0x553626, 0x3f271a, 0xf0ddbc];
export function bodySpines() {
  const list = [], R = [0.172, 0.172, 0.15], N = 760;
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    const d = V3(r * Math.cos(a), y, r * Math.sin(a));
    if (y < -0.35 || (d.z > 0.7 && y < 0.45)) continue;
    const at = V3(d.x * R[0], d.y * R[1], d.z * R[2]).multiplyScalar(0.93), n = V3(d.x / R[0], d.y / R[1], d.z / R[2]).normalize();
    list.push({ at, dir: lie(n, 0.66, i), len: 0.074 + 0.028 * rand(i, 2), r: 0.0084, shade: 0.82 + 0.3 * rand(i, 3) });
  }
  return coat(list, 6, SPINES, 'spines');
}
export function headCoat() {
  const spines = [], fur = [];
  for (let i = 0; i < 900 && spines.length < 270; i++) {          // the spiny crown, from the forehead back
    const z = -0.088 + 0.11 * rand(i, 21), th = (rand(i, 22) - 0.5) * 4.2;
    if (z > 0.036 - 0.052 * Math.abs(th)) continue;
    const n = headNormal(z, th), root = headPoint(z, th);
    if (Math.hypot(Math.abs(root.x) - 0.09, root.y - 0.08, root.z) < 0.042) continue;   // the ears stay clear
    spines.push({ at: headPoint(z, th).addScaledVector(n, -0.004), dir: lie(n, 0.7, i + 900), len: 0.05 + 0.028 * rand(i, 23), r: 0.0072, shade: 0.85 + 0.3 * rand(i, 24) });
  }
  const c = new THREE.Color();
  for (let i = 0; i < 1500; i++) {                                // short soft fur on the face and cheeks
    const z = -0.06 + 0.185 * rand(i, 31), th = (rand(i, 32) - 0.5) * Math.PI * 2;
    const at = headPoint(z, th);
    if (Math.hypot(Math.abs(at.x) - 0.064, at.y - 0.036, at.z - EYE.z) < 0.035) continue;
    if (z < 0.036 - 0.052 * Math.abs(th)) continue;
    const n = headNormal(z, th), small = z > 0.085 ? 0.5 : 1;
    const dir = V3(at.x * 1.5, (at.y) * 0.8, -1).normalize(); dir.addScaledVector(n, -dir.dot(n)).normalize().addScaledVector(n, 0.35).normalize();
    fur.push({ at, dir, len: (0.012 + 0.009 * rand(i, 33)) * small, r: 0.0025 * small, tint: faceColor(at, c).getHex(), shade: 0.9 + 0.1 * rand(i, 34) });
  }
  return [coat(spines, 6, SPINES, 'crown'), coat(fur, 4, [0xffffff, 0xffffff], 'face-fur')];
}
export function ear(s) {
  const g = new THREE.Group(); g.name = 'ear';
  g.add(solid([[ball(0.042, 0, 0.012, 0, 1, 1.05, 0.42, 24), 0x9a7256], [ball(0.031, 0, 0.011, 0.012, 1, 1.05, 0.34, 20), 0xdfa894]], 'ear-shell', 0.22));
  g.position.set(s * 0.095, 0.087, 0.002); g.rotation.set(-0.1, s * 0.35, -s * 0.5);
  return g;
}
// a bead eye with its highlight, and the closed lid line (a soft downward curve)
export function eye(s) {
  const at = headPoint(EYE.z, s * EYE.th), n = headNormal(EYE.z, s * EYE.th);
  const g = new THREE.Group(); g.name = 'eye'; g.position.copy(at).addScaledVector(n, 0.001);
  const bead = new THREE.Group(); bead.name = 'bead';
  bead.add(mesh(new THREE.SphereGeometry(0.022, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: 0.08, clearcoat: 1 }), 'eyeball'));
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const spark = mesh(new THREE.SphereGeometry(0.0058, 16, 12), glint, 'glint'); spark.position.set(-0.007, 0.009, 0.02); bead.add(spark);
  const lid = solid([[new THREE.TorusGeometry(0.022, 0.0044, 8, 28, Math.PI * 0.76).rotateZ(Math.PI * 1.12).translate(0, 0.015, 0), 0x2c180f]], 'lid', 0.1);
  const face = n.clone().add(V3(0, 0, 1.2)).normalize();          // the curve turns to the viewer, clear of the fur
  lid.position.copy(n).multiplyScalar(0.017); lid.quaternion.setFromUnitVectors(V3(0, 0, 1), face);
  g.add(bead, lid);
  return { group: g, set(open) { bead.scale.y = Math.max(0.04, open); bead.visible = open > 0.12; lid.visible = open <= 0.12; } };
}
export function nose() {
  const g = new THREE.Group(); g.name = 'nose'; g.position.set(0, -0.018, 0.14);
  g.add(mesh(new THREE.SphereGeometry(0.0235, 32, 24).scale(1.08, 0.92, 0.9), new THREE.MeshPhysicalMaterial({ color: 0x140d0b, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), 'nose-tip'));
  const spark = mesh(new THREE.SphereGeometry(0.0048, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff4ea }), 'nose-glint'); spark.position.set(-0.008, 0.011, 0.0185); g.add(spark);
  return g;
}
// the yawn: a dark little mouth, a pink tongue and the lower jaw; set(0) tucks all of it away
export function mouth() {
  const g = new THREE.Group(); g.name = 'mouth'; g.position.set(0, -0.05, 0.07);
  const hole = solid([[ball(1, 0, 0, 0, 1, 1, 1, 24), 0x5a2228]], 'maw', 0.1);
  const tongue = solid([[tube([[0, 0, -0.01], [0, -0.004, 0.022], [0, 0.002, 0.045]], 0.008, 20).scale(1.7, 0.8, 1), 0xe98b92], [ball(0.008, 0, 0.002, 0.045, 1.7, 0.8, 1, 16), 0xe98b92]], 'tongue', 0.35);
  const jaw = new THREE.Group(); jaw.name = 'jaw';
  jaw.add(solid([[ball(1, 0, 0, 0.026, 0.033, 0.014, 0.042, 24), 0xead6ba]], 'chin', 0.24));
  g.add(hole, tongue, jaw);
  return { group: g, set(k) {
    g.visible = k > 0.02;
    hole.position.set(0, -0.022 * k, 0.026); hole.scale.set(0.036 * (0.5 + 0.5 * k), 0.044 * k + 0.001, 0.034);
    tongue.position.set(0, -0.046 * k, 0.032 + 0.016 * k); tongue.rotation.x = -0.15 * k; tongue.scale.setScalar(0.4 + 0.85 * k);
    jaw.position.set(0, -0.004 - 0.062 * k, 0); jaw.rotation.x = 0.35 * k;
  } };
}
// a little front paw resting over the rim: pink-tan palm and four toes curling down
export function paw(s) {
  const skin = 0xdca690, list = [[ball(0.03, 0, 0.008, -0.012, 1.05, 0.66, 1.15, 24), skin], [tube([[0, 0.006, -0.03], [-s * 0.01, -0.006, -0.075]], 0.022, 10), 0xe6d0b2]];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.0145, end = [x * 1.3, -0.012, 0.038 - Math.abs(i - 1.5) * 0.006];
    list.push([tube([[x, 0.012, -0.002], [x * 1.2, 0.012, 0.022], end], 0.0075, 14), skin], [ball(0.0075, ...end, 1, 1, 1, 12), 0xcd8f7c]);
  }
  return solid(list, 'paw', 0.26, 0.6);
}
