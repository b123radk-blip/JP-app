// Props for q-watch-parts: a watchmaker's felt bench, the open gold pocket watch with its movement, the loose parts in
// rows, steel tweezers, the magnifying lens with the enlarged screw, and the lamp.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.14, roughness: 0.32, metalness: 0.55, ...o });
export const materials = () => ({
  gold: std(0xe2b448, { emissiveIntensity: 0.2 }), brass: std(0xc9a35a), dark: std(0x6b5630, { roughness: 0.6 }), steel: std(0xc9d1da, { emissiveIntensity: 0.2 }),
  blue: std(0x2b55c8, { emissiveIntensity: 0.3 }), ruby: std(0xd4123c, { emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.2 }), ink: std(0x2a2016, { metalness: 0.1 }),
});
const V = (x, y) => new THREE.Vector2(x, y);
const turned = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => V(Math.max(1e-5, r), y)), seg);
const flat = (torus) => torus.rotateX(Math.PI / 2);

export function gearGeo(r, teeth, spokes = 4, depth = 0.008) {      // lies flat (axis y), unit space
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.87; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  if (spokes) for (let k = 0; k < spokes; k++) { const a0 = (k / spokes) * Math.PI * 2 + 0.17, a1 = ((k + 1) / spokes) * Math.PI * 2 - 0.17, h = new THREE.Path();
    h.absarc(0, 0, r * 0.68, a0, a1, false); h.absarc(0, 0, r * 0.28, a1 - 0.12, a0 + 0.12, true); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.2, bevelSize: r * 0.025, bevelSegments: 1, curveSegments: 6 }).rotateX(-Math.PI / 2);
}
// a screw standing on its tip: head on top with a slot, threaded shaft; size 1 = head radius 1
export function screwGeo(k, seg = 12) {
  const head = turned([[0, 0], [0.5, 0], [1, 0.12], [1, 0.5], [0.82, 0.72], [0, 0.78]], seg).translate(0, 0, 0);
  const shaft = turned([[0, -2.2], [0.3, -2.1], [0.46, -1.7], [0.46, 0.02], [0, 0.02]], seg);
  const list = [head, shaft];
  for (let i = 0; i < 6; i++) list.push(flat(new THREE.TorusGeometry(0.48, 0.1, 5, seg)).rotateZ(0.09).translate(0, -0.25 - i * 0.28, 0));
  return merge(list.map((g) => g.scale(k, k, k)));
}
export const slotGeo = (k) => rbox(2.0, 0.14, 0.3, 0.05).translate(0, 0.76, 0).scale(k, k, k);

export function bench(u) {
  const g = new THREE.Group(); g.name = 'bench';
  const felt = mat.cloth(u, 0x1f5a41);
  g.add(solid(u, felt, 'felt', rbox(1.3, 0.05, 0.8, 0.02).translate(0.02, -0.025, 0.01)));
  g.add(solid(u, mat.wood(u, 0x6a3f22), 'bench-edge', rbox(1.34, 0.065, 0.05, 0.015).translate(0.02, -0.022, 0.43), rbox(1.34, 0.08, 0.04, 0.012).translate(0.02, -0.01, -0.405),
    rbox(0.04, 0.065, 0.84, 0.012).translate(-0.645, -0.022, 0.01)));
  return g;
}

export function watch(u, M) {                      // lies flat, centre at the origin; R = the case radius
  const g = new THREE.Group(); g.name = 'watch'; const R = 0.255;
  g.add(solid(u, M.gold, 'case', turned([[0, 0], [R * 0.9, 0], [R, 0.018], [R * 1.02, 0.045], [R, 0.066], [R * 0.95, 0.072], [R * 0.915, 0.062], [R * 0.9, 0.028], [0, 0.028]], 72),
    flat(new THREE.TorusGeometry(R * 0.955, 0.007, 8, 72)).translate(0, 0.07, 0),
    // crown and bow, to the left
    new THREE.CylinderGeometry(0.02, 0.02, 0.04, 20).rotateZ(Math.PI / 2).translate(-R - 0.018, 0.035, 0),
    new THREE.CylinderGeometry(0.036, 0.036, 0.035, 18).rotateZ(Math.PI / 2).translate(-R - 0.052, 0.035, 0),
    flat(new THREE.TorusGeometry(0.048, 0.009, 10, 36)).translate(-R - 0.1, 0.035, 0),
    new THREE.CylinderGeometry(0.016, 0.016, 0.1, 14).rotateZ(Math.PI / 2).translate(0, 0.04, -R - 0.006)));
  g.add(solid(u, M.dark, 'plate', turned([[0, 0.028], [R * 0.9, 0.028], [R * 0.89, 0.034], [0, 0.034]], 72)));
  // polished bridges with bevels, their screws and jewels
  const arc = (r0, r1, a0, a1) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true);
    return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0.052, 0); };
  g.add(solid(u, M.steel, 'bridges', arc(0.17, 0.215, 0.05, 1.35), arc(0.17, 0.215, 2.0, 2.95), arc(0.19, 0.22, 4.0, 4.55)));
  const pins = [], stones = [], rings = [];
  for (const a of [0.15, 1.25, 2.1, 2.85, 4.12, 4.45]) { const r = a > 3.5 ? 0.205 : 0.193, x = Math.cos(a) * r, z = -Math.sin(a) * r;
    pins.push(screwGeo(0.011).translate(x, 0.064, z)); }
  for (const [x, z, y] of [[0.135, -0.135, 0.068], [-0.15, -0.12, 0.068], [0.06, -0.035, 0.074], [-0.07, -0.08, 0.072], [0.115, 0.085, 0.072], [-0.03, 0.03, 0.064], [0.19, -0.035, 0.068]]) {
    stones.push(G.sphere(0.013, x, y, z, 1, 0.55, 1)); rings.push(flat(new THREE.TorusGeometry(0.016, 0.004, 6, 24)).translate(x, y, z)); }
  g.add(solid(u, M.blue, 'blue-screws', ...pins), solid(u, M.ruby, 'jewels', ...stones), solid(u, M.gold, 'jewel-rings', ...rings));
  const wheel = (name, m, r, teeth, x, z, y) => { const w = solid(u, m, name, gearGeo(r, teeth, 4), turned([[0, -0.02], [0.012, -0.02], [0.012, 0.012], [0.006, 0.018], [0, 0.018]], 14)); w.position.set(x * u, y * u, z * u); g.add(w); w.userData.teeth = teeth; return w; };
  const wheels = [wheel('w1', M.brass, 0.092, 34, 0.06, -0.035, 0.044), wheel('w2', M.gold, 0.066, 26, -0.07, -0.08, 0.048),
    wheel('w3', M.brass, 0.05, 20, 0.115, 0.085, 0.052), wheel('w4', M.steel, 0.036, 16, 0.19, -0.035, 0.05), wheel('w5', M.gold, 0.044, 18, -0.02, -0.165, 0.044)];
  // the balance wheel and its blue steel hairspring
  const bal = new THREE.Group(); bal.position.set(-0.095 * u, 0.064 * u, 0.09 * u); g.add(bal);
  bal.add(solid(u, M.gold, 'balance', flat(new THREE.TorusGeometry(0.083, 0.009, 10, 56)), rbox(0.166, 0.006, 0.012, 0.002), rbox(0.012, 0.006, 0.166, 0.002),
    ...[0.6, 2.2, 3.74, 5.34].map((a) => G.sphere(0.011, Math.cos(a) * 0.091, 0, Math.sin(a) * 0.091)), G.sphere(0.012, 0, 0.012, 0, 1, 0.6, 1)));
  const sp = []; for (let i = 0; i <= 150; i++) { const k = i / 150, a = k * Math.PI * 8, r = 0.012 + 0.05 * k; sp.push(new THREE.Vector3(Math.cos(a) * r, 0.01, Math.sin(a) * r)); }
  bal.add(solid(u, M.blue, 'hairspring', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 220, 0.0026, 5)));
  // the open lid, standing on its hinge at the far side
  const lid = new THREE.Group(); lid.position.set(0, 0.07 * u, -R * u); g.add(lid);
  const inR = [0.3, 0.5, 0.56].map((k) => flat(new THREE.TorusGeometry(R * k * 1.4, 0.0028, 5, 64)).translate(0, -0.006, R));
  lid.add(solid(u, M.gold, 'lid', turned([[0, -0.002], [R * 0.9, -0.004], [R * 0.95, -0.012], [R * 1.01, -0.004], [R, 0.012], [R * 0.85, 0.032], [R * 0.5, 0.045], [0, 0.05]], 72).translate(0, 0, R), ...inR),
    solid(u, M.brass, 'lid-inside', turned([[0, -0.008], [R * 0.4, -0.008], [R * 0.4, -0.004], [0, -0.004]], 56).translate(0, 0, R)),
    solid(u, M.steel, 'lid-ring', flat(new THREE.TorusGeometry(R * 0.4, 0.005, 8, 56)).translate(0, -0.008, R)));
  lid.rotation.x = -2.27;
  return { g, wheels, bal, lid };
}

export function looseParts(u, M) {                 // exact rows on the felt, each smaller than the last (bench frame)
  const g = new THREE.Group(); g.name = 'loose'; const brass = [], steel = [], blue = [], red = [];
  const xs = [0.1, 0.19, 0.265, 0.33, 0.385, 0.432, 0.473, 0.509, 0.54];
  xs.forEach((x, i) => {
    const k = 1.18 - i * 0.108;
    brass.push(gearGeo(0.038 * k, Math.max(8, Math.round(20 * k)), k > 0.4 ? 4 : 0, 0.007 * k).translate(x, 0.002, -0.21));
    blue.push(screwGeo(0.019 * k, 10).rotateZ(Math.PI / 2).rotateY(-1.0).translate(x, 0.02 * k, -0.11));
    steel.push(new THREE.CapsuleGeometry(0.0075 * k, 0.05 * k, 3, 8).rotateX(Math.PI / 2).rotateY(0.35).translate(x, 0.008 * k, -0.02));
    (i % 3 === 1 ? red : brass).push(G.sphere(0.012 * k, x, 0.008 * k, 0.055, 1, 0.6, 1));
  });
  g.add(solid(u, M.gold, 'l-wheels', ...brass), solid(u, M.steel, 'l-pins', ...steel), solid(u, M.blue, 'l-screws', ...blue), solid(u, M.ruby, 'l-jewels', ...red));
  return g;
}

export function tweezers(u, M, len) {              // tips at the origin, running up +y
  const arm = (s) => { const pts = [[0.001, 0], [0.008, 0.1], [0.021, 0.45], [0.022, 0.75], [0.004, 1]].map(([x, y]) => new THREE.Vector3(s * x, y * len, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.0065, 8); };
  return solid(u, M.steel, 'tweezers', arm(1), arm(-1), G.sphere(0.009, 0, len, 0), G.sphere(0.0065, 0.001, 0, 0), G.sphere(0.0065, -0.001, 0, 0));
}

export function lens(u, M) {                       // faces +z; the magnified view lives inside the ring
  const g = new THREE.Group(); g.name = 'lens'; const R = 0.19;
  g.add(solid(u, M.gold, 'lens-ring', new THREE.TorusGeometry(R, 0.017, 14, 72), new THREE.TorusGeometry(R + 0.018, 0.006, 8, 72)));
  const glass = new THREE.Mesh(new THREE.CircleGeometry(R * u, 56), mat.glass(0xd8efff, 0.12)); glass.name = 'glass'; g.add(glass);
  const view = new THREE.Group(); view.name = 'view'; g.add(view);
  const back = new THREE.Mesh(new THREE.CircleGeometry((R - 0.008) * u, 56), new THREE.MeshBasicMaterial({ color: 0xcfe0cf })); back.name = 'seen'; back.position.z = -0.006 * u; view.add(back);
  const big = new THREE.Group(); big.position.set(0, 0.018 * u, 0.06 * u); view.add(big);
  const spin = new THREE.Group(); big.add(spin);
  spin.add(solid(u, M.blue, 'big-screw', screwGeo(0.062, 36)), solid(u, M.ink, 'big-slot', slotGeo(0.0625)));
  const jaw = (s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.068, 0.02, 0], [s * 0.098, 0.045, 0], [s * 0.125, 0.09, 0], [s * 0.135, 0.12, 0]].map((p) => new THREE.Vector3(...p))), 20, 0.012, 10);
  view.add(solid(u, M.steel, 'big-jaws', jaw(1), jaw(-1), G.sphere(0.013, 0.068, 0.02, 0), G.sphere(0.013, -0.068, 0.02, 0)));
  view.children.at(-1).position.set(0, 0.02 * u, 0.06 * u);
  return { g, view, spin, R };
}

export function rod(u, material, r = 0.012) {      // a jointed-arm segment: rod(a, b) each frame
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * u, r * u, 1, 14).translate(0, 0.5, 0), material); m.name = 'rod';
  const d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  m.put = (a, b) => { d.subVectors(b, a); const l = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, l, 1); };
  return m;
}
export function lamp(u, M) {
  const g = new THREE.Group(); g.name = 'lamp';
  const shade = new THREE.MeshStandardMaterial({ color: 0x1d6a50, emissive: 0x1d6a50, emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide });
  g.add(solid(u, shade, 'shade', turned([[0.135, 0], [0.12, 0.05], [0.085, 0.095], [0.035, 0.118], [0, 0.12]], 48)),
    solid(u, M.gold, 'shade-rim', flat(new THREE.TorusGeometry(0.135, 0.006, 8, 56)), G.sphere(0.022, 0, 0.125, 0), new THREE.CylinderGeometry(0.009, 0.009, 0.4, 12).rotateZ(-1.15).translate(0.2, 0.2, -0.02)));
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.11 * u, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0c4, side: THREE.DoubleSide })); bulb.name = 'bulb'; bulb.position.y = 0.012 * u; g.add(bulb);
  return g;
}
