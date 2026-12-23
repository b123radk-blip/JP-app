// Props of q-envelope-hands: walnut desk, a cream envelope (back up, green lining, hinged flap), a folded letter, a
// fountain pen, soft shadows. All lengths in u (built at u = 1, the caller scales); y = up off the desk, -z = away.
import * as THREE from 'three';
import { rand, lerp } from './timeline.js';

export const ENV = { w: 0.62, d: 0.42, hingeY: 0.022, flap: 0.255, mouth: 0.07 };
export const LETTER = { w: 0.42, d: 0.175 };

const smooth = (x) => x * x * (3 - 2 * x);
function noise(x, y, k) {
  const i = Math.floor(x), j = Math.floor(y), a = smooth(x - i), b = smooth(y - j), r = (p, q) => rand(p * 157 + q * 311, k);
  return lerp(lerp(r(i, j), r(i + 1, j), a), lerp(r(i, j + 1), r(i + 1, j + 1), a), b);
}
function texture(w, h, paint, repeat = [1, 1]) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b, a = 255] = paint(x, y); data.set([r, g, b, a], (y * w + x) * 4); }
  const t = new THREE.DataTexture(data, w, h); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
// fine paper fibre: near white, so the material's colour stays the colour
const fibre = () => texture(256, 256, (x, y) => { const v = 232 + 20 * noise(x / 2.2, y / 7, 3) * noise(x / 9, y / 2.5, 5) + 10 * (noise(x / 1.3, y / 1.3, 7) - 0.3); const c = Math.min(255, v); return [c, c, c]; }, [5, 5]);
const walnut = () => texture(512, 256, (x, y) => {
  const warp = noise(x / 90, y / 45, 11) * 38 + noise(x / 30, y / 14, 13) * 7;
  const ring = Math.pow(0.5 + 0.5 * Math.sin((y + warp) * 0.19), 3), pore = noise(x / 7, y / 1.2, 17), tone = noise(x / 160, y / 60, 19);
  const k = 1.08 - 0.34 * ring - 0.16 * Math.max(0, pore - 0.55) + 0.28 * (tone - 0.5) + 0.16 * (1 - x / 512);       // lighter toward the window, left
  return [Math.min(255, 100 * k), Math.min(255, 61 * k), Math.min(255, 39 * k)];
});

function mesh(geo, mat, name, parent) { const m = new THREE.Mesh(geo, mat); m.name = name; parent.add(m); return m; }
// a flat piece of outline [[x, z], ...] lying from height y up by t
function sheet(pts, y, t, bevel = 0.0015) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 4 });
  return g.rotateX(-Math.PI / 2).translate(0, y + bevel, 0);
}
// a soft shadow: a plane w x d whose darkness dies away toward its edges
function shadow(w, d, soft, strength, name, parent, x, y, z) {
  const t = texture(64, 64, (i, j) => { const ex = Math.min(1, (0.5 - Math.abs(i / 63 - 0.5)) * w / soft), ez = Math.min(1, (0.5 - Math.abs(j / 63 - 0.5)) * d / soft); return [0, 0, 0, 255 * strength * smooth(ex) * smooth(ez)]; });
  const m = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), name, parent);
  m.position.set(x, y, z); return m;
}
// a soft line of shade along a fold, a to b ([x, z])
function crease(a, b, y, width, strength, parent) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const m = shadow(len, width, width / 2, strength, 'fold-shade', parent, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
  m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); return m;
}
function roundRect(w, d, r, x = 0, z = 0) {
  const pts = [];
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, q]) => { for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; pts.push([x + sx * (w / 2 - r) + r * Math.cos(a), z + sz * (d / 2 - r) + r * Math.sin(a)]); } });
  return pts;
}

export function desk() {
  const g = new THREE.Group(); g.name = 'desk';
  const wood = walnut(), mat = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.45 });
  wood.repeat.set(0.8, 1.15);
  mesh(sheet(roundRect(1.08, 0.86, 0.025, 0, -0.07), -0.088, 0.058, 0.01), mat, 'desk-top', g);
  return g;
}

export function envelope() {
  const g = new THREE.Group(); g.name = 'envelope';
  const map = fibre(), paper = (color, o = {}) => new THREE.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: 0.6, roughness: 0.9, emissive: color, emissiveIntensity: 0.27, ...o });
  const cream = paper(0xf6ead0), cream2 = paper(0xfff4dc), lining = paper(0x1f5c46, { emissiveIntensity: 0.14 });
  const hw = ENV.w / 2, hd = ENV.d / 2, mz = -hd + ENV.mouth, r = 0.008;
  shadow(ENV.w + 0.09, ENV.d + 0.09, 0.07, 0.55, 'envelope-shadow', g, 0.018, -0.0095, 0.014);
  mesh(sheet(roundRect(ENV.w, ENV.d, r), -0.008, 0.01), cream, 'back-sheet', g);
  mesh(sheet([[-hw + 0.012, -hd + 0.006], [hw - 0.012, -hd + 0.006], [0.0, mz + 0.012]], 0.0052, 0.0008, 0), lining, 'throat-lining', g);
  // the front layers: side flaps (to the shallow mouth) and the bottom flap over them
  mesh(sheet([[-hw, -hd], [0, mz], [hw, -hd], [hw, hd - r], [hw - r, hd], [-hw + r, hd], [-hw, hd - r]], 0.004, 0.012), cream, 'side-flaps', g);
  mesh(sheet([[-hw + 0.006, hd - 0.002], [-0.012, 0.004], [0, -0.004], [0.012, 0.004], [hw - 0.006, hd - 0.002]], 0.016, 0.003), cream2, 'bottom-flap', g);
  crease([-hw + 0.004, hd - 0.006], [0, -0.004], 0.0165, 0.022, 0.3, g); crease([hw - 0.004, hd - 0.006], [0, -0.004], 0.0165, 0.022, 0.3, g);
  crease([-hw + 0.005, -hd + 0.006], [0, mz + 0.008], 0.0166, 0.02, 0.22, g); crease([hw - 0.005, -hd + 0.006], [0, mz + 0.008], 0.0166, 0.02, 0.22, g);
  // the top flap turns on its fold line: angle 0 = shut (toward +z), near PI = open behind
  const flap = new THREE.Group(); flap.name = 'flap'; flap.position.set(0, ENV.hingeY, -hd); g.add(flap);
  const L = ENV.flap, tri = (inset, k) => [[-hw + inset, k], [hw - inset, k], [0.03 - inset * 0.3, L - 0.014 - inset * 1.2], [0.012, L - 0.002 - inset * 1.7], [0, L - inset * 1.7], [-0.012, L - 0.002 - inset * 1.7], [-0.03 + inset * 0.3, L - 0.014 - inset * 1.2]];
  mesh(sheet(tri(0, 0), 0, 0.004), cream2, 'flap-paper', flap);
  mesh(sheet(tri(0.026, 0.008), -0.0012, 0.0012, 0), lining, 'flap-lining', flap);
  const under = new THREE.Group(); flap.add(under);                    // shade the shut flap casts on what lies under it
  crease([-hw + 0.01, 0.008], [0, L + 0.006], -0.0022, 0.03, 0.4, under); crease([hw - 0.01, 0.008], [0, L + 0.006], -0.0022, 0.03, 0.4, under);
  const edge = new THREE.LineBasicMaterial({ color: 0xbda878 });
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-hw, 0], [-0.03, L - 0.014], [-0.012, L - 0.002], [0, L], [0.012, L - 0.002], [0.03, L - 0.014], [hw, 0]].map(([x, z]) => new THREE.Vector3(x, 0.0042, z))), edge);
  line.name = 'flap-edge'; flap.add(line);
  return { group: g, flap, under };
}

export function letter() {
  const g = new THREE.Group(); g.name = 'letter';
  const map = fibre(), mat = (color) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.85, emissive: color, emissiveIntensity: 0.14, transparent: true });
  const white = mat(0xfbfaf6), back = mat(0xe9e8e2), { w, d } = LETTER;
  mesh(sheet(roundRect(w, d, 0.004), -0.0035, 0.0025, 0.0006), back, 'letter-under', g);
  mesh(sheet(roundRect(w - 0.004, d - 0.016, 0.004, 0, -0.008), 0.0004, 0.0025, 0.0006), white, 'letter-fold', g);
  const edge = new THREE.LineBasicMaterial({ color: 0x9d9a8e, transparent: true });
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-w / 2 + 0.004, d / 2 - 0.016], [w / 2 - 0.004, d / 2 - 0.016]].map(([x, z]) => new THREE.Vector3(x, 0.0042, z))), edge);
  line.name = 'letter-crease'; g.add(line);
  const under = shadow(w + 0.04, d + 0.04, 0.035, 0.35, 'letter-shadow', g, 0.008, -0.0038, 0.008);
  const mats = [white, back, edge, under.material];
  return { group: g, shadow: under, fade(k) { for (const m of mats) m.opacity = k; g.visible = k > 0.01; } };
}

// lies along z, nib away from the viewer; uncapped, the cap beside it
export function pen() {
  const g = new THREE.Group(); g.name = 'pen';
  const lac = new THREE.MeshPhysicalMaterial({ color: 0x2a5aa8, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0b354, roughness: 0.28, metalness: 0.55, emissive: 0x3a2a08 });
  const turn = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 32).rotateX(-Math.PI / 2);
  mesh(turn([[0, -0.17], [0.007, -0.167], [0.013, -0.14], [0.015, -0.02], [0.015, 0.072], [0.012, 0.078], [0.0085, 0.085], [0.0095, 0.115], [0, 0.117]]), lac, 'pen-barrel', g);
  for (const [z, r] of [[-0.09, 0.0156], [0.1, 0.0108]]) mesh(turn([[r - 0.003, -0.004], [r, 0], [r - 0.003, 0.004]]), gold, 'pen-band', g).position.z = -z;
  const nib = new THREE.Shape(); nib.moveTo(-0.009, 0); nib.quadraticCurveTo(-0.017, 0.028, 0, 0.066); nib.quadraticCurveTo(0.017, 0.028, 0.009, 0);
  mesh(new THREE.ExtrudeGeometry(nib, { depth: 0.003, bevelEnabled: false }).rotateX(-Math.PI / 2), gold, 'pen-nib', g).position.set(0, 0.002, -0.112);
  const cap = new THREE.Group(); cap.position.set(-0.064, 0.002, 0.1); g.add(cap);
  mesh(turn([[0, -0.065], [0.01, -0.062], [0.0165, -0.045], [0.0175, 0.058], [0.0155, 0.062], [0, 0.062]]), lac, 'pen-cap', cap);
  mesh(turn([[0.0155, -0.007], [0.0187, -0.004], [0.0187, 0.004], [0.0155, 0.007]]), gold, 'cap-band', cap).position.z = 0.04;
  mesh(new THREE.CapsuleGeometry(0.0042, 0.075, 4, 12).rotateX(Math.PI / 2), gold, 'pen-clip', cap).position.set(0, 0.019, -0.008);
  shadow(0.15, 0.3, 0.03, 0.4, 'pen-shadow', g, -0.017, -0.018, 0.012);
  return g;
}
