// こんな: the fishermen's pub (plank wall, net, lamp, table, bench, stools), the finger-long fish and the fish of light.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, lathe } from './toy-people-kit.js';
import { glow } from './scene-kit.js';

const box = (w, h, d, x, y, z, c, e = 0.18) => {                // a rounded box, light on triangles
  const g = new THREE.SphereGeometry(1, 16, 10), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2 + x, f(p.getY(i)) * h / 2 + y, f(p.getZ(i)) * d / 2 + z);
  g.computeVertexNormals(); return [g, c];
};
const rod = (a, b, r, c) => {
  const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), g = new THREE.CylinderGeometry(r, r, d.length(), 4, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return [g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c];
};

export function pub(u, L) {
  const g = new THREE.Group(); g.name = 'pub';
  const wood = [], floor = [];
  for (let i = 0; i < 11; i++) {                                 // upright planks, lower at the two ends
    const x = 0.39 + i * 0.112, h = 1.1 - 0.12 * ((i - 5) / 5) ** 4;
    wood.push(box(0.11, h, 0.04, x, h / 2, -0.46, [0x4a2f22, 0x54372a, 0x432a1f][i % 3]));
  }
  wood.push(box(1.26, 0.035, 0.06, 0.95, 0.36, -0.445, 0x2e1c14), box(1.14, 0.035, 0.06, 0.95, 1.015, -0.445, 0x2e1c14));
  const net = [];                                                // a fishing net sagging across the wall, with floats
  const sag = (x, y) => [x, y - 0.07 * Math.sin((Math.PI * (x - 0.5)) / 0.9), -0.425];
  for (let k = 0; k < 2; k++) for (let i = -3; i < 13; i++) {
    const pts = [];
    for (let j = 0; j <= 6; j++) { const x = 0.5 + (i + (k ? 6 - j : j) * 0.62) * 0.09; if (x >= 0.5 && x <= 1.4) pts.push(sag(x, 0.99 - j * 0.052)); }
    for (let j = 1; j < pts.length; j++) net.push(rod(pts[j - 1], pts[j], 0.0028, 0x9d8a66));
  }
  for (let i = 0; i < 7; i++) { const p = sag(0.5 + i * 0.15, 0.99); net.push([ball(0.028, p[0], p[1], p[2] + 0.008, 1, 1, 1, 14), i % 2 ? 0x2f7f72 : 0xc4513a]); }
  wood.push(...net);
  for (const [x, y] of [[0.52, 0.5], [1.36, 0.52]]) wood.push([G.torus(0.065, 0.02, Math.PI * 2, x, y, -0.42), 0xe8e0d0], ...[0, 1, 2, 3].map((i) => [G.torus(0.065, 0.023, 0.4, 0, 0, 0).rotateZ(i * Math.PI / 2).translate(x, y, -0.42), 0xb8332a]));
  const wall = still(u, wood, 'wall', { glow: 0.22, roughness: 0.9 }); g.add(wall); wall.position.copy(L(0, 0, 0));
  for (let i = 0; i < 5; i++) floor.push(box(1.45, 0.03, 0.15, 0.82, -0.02 - i * -0.0, -0.38 + i * 0.153, i % 2 ? 0x3a271c : 0x422c20));
  const fl = still(u, floor, 'floor', { glow: 0.14, roughness: 0.9 }); fl.position.copy(L(0, -0.012, 0)); g.add(fl);
  // the lamp
  const lamp = still(u, [[G.cyl(0.006, 0.006, 0.2, 0, 0.14, 0), 0x1c1a18], [lathe([[0.001, 0.055], [0.03, 0.05], [0.065, 0.015], [0.09, -0.02]]), 0x2d5a4c], [ball(0.033, 0, -0.012, 0, 1, 1, 1, 16), 0xffe2a0]], 'lamp', { glow: 0.55 });
  lamp.position.copy(L(1.33, 0.9, -0.33)); g.add(lamp);
  const halo = glow(u, { color: 0xffb455, w: 0.55, h: 0.55 }); halo.position.copy(L(1.33, 0.86, -0.34)); halo.set(0.55); g.add(halo);
  return g;
}

export function table(u, w) {
  const list = [box(w, 0.04, 0.25, 0, 0, 0, 0x9a6638), box(w - 0.08, 0.05, 0.19, 0, -0.035, 0, 0x6c4426)];
  for (const s of [-1, 1]) for (const z of [-0.07, 0.07]) list.push([G.cyl(0.018, 0.024, 0.22, s * (w / 2 - 0.07), -0.13, z), 0x5a381f]);
  for (const [x, z] of [[-w * 0.36, 0.02], [-w * 0.12, -0.07]]) {   // two mugs of beer
    list.push([G.cyl(0.031, 0.028, 0.075, x, 0.057, z), 0xc8861f], [G.torus(0.022, 0.007, Math.PI * 2, x + 0.036, 0.057, z), 0xc8b890], [ball(0.033, x, 0.096, z, 1, 0.45, 1, 16), 0xfff4dc]);
  }
  return still(u, list, 'table', { glow: 0.18, roughness: 0.6 });
}
export const bench = (u) => still(u, [box(0.34, 0.04, 0.17, 0, -0.02, 0, 0x7a4e2c), box(0.035, 0.13, 0.14, -0.13, -0.1, 0, 0x553620), box(0.035, 0.13, 0.14, 0.13, -0.1, 0, 0x553620)], 'bench');
export const stool = (u, h) => still(u, [[G.cyl(0.085, 0.08, 0.03, 0, h - 0.015, 0), 0x7a4e2c], ...[0, 1, 2].map((i) => [G.cyl(0.013, 0.017, h - 0.02, Math.cos(i * 2.1) * 0.05, (h - 0.02) / 2, Math.sin(i * 2.1) * 0.05), 0x553620])], 'stool');

// the fish as it really is, on its plate
export function catchOnPlate(u) {
  const g = still(u, [[lathe([[0.001, 0], [0.075, 0.003], [0.105, 0.018], [0.096, 0.02], [0.07, 0.01], [0.001, 0.009]]), 0xf4f1e8],
    [ball(1, -0.006, 0.03, 0, 0.038, 0.017, 0.012), 0x7fa6c0], [ball(1, -0.006, 0.024, 0.002, 0.034, 0.011, 0.012), 0xdfe6e8],
    [ball(1, 0.038, 0.037, 0, 0.011, 0.016, 0.004), 0x5c86a4], [ball(1, 0.038, 0.022, 0, 0.011, 0.012, 0.004), 0x5c86a4], [ball(0.004, -0.028, 0.034, 0.012, 1, 1, 1, 8), 0x101418]], 'plate', { glow: 0.3, roughness: 0.4 });
  return g;
}

// a great fish of light, 0.8 u long, head to the left; set(k, phase): strength and shimmer
export function dreamFish(u) {
  const uni = { k: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vE; varying vec3 vP; uniform float ph;
      void main(){ vec3 p = position; p.y += sin(p.x * ${(9 / u).toFixed(3)} - ph * 6.2832) * ${(0.012 * u).toFixed(5)} * smoothstep(0.0, ${(0.4 * u).toFixed(5)}, p.x);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vE = -mv.xyz; vP = position / ${u.toFixed(5)}; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vE; varying vec3 vP; uniform float k; uniform float ph;
      void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vE))), 1.6);
        float sc = pow(abs(sin(vP.x * 75.0 + sin(vP.y * 95.0) * 1.6)), 8.0);
        float wave = pow(0.5 + 0.5 * sin((vP.x * 2.2 + vP.y * 1.5 - ph * 2.0) * 6.2832), 4.0);
        vec3 c = mix(vec3(0.1, 0.5, 0.95), vec3(0.45, 0.98, 0.95), max(wave, max(rim, sc * 0.7)));
        gl_FragColor = vec4(c, k * (0.42 + 0.5 * rim + 0.2 * sc + 0.15 * wave)); }` });
  const body = new THREE.SphereGeometry(1, 48, 28), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), t = (x + 1) / 2, thin = 1 - 0.72 * Math.max(0, (t - 0.45) / 0.55) ** 1.3;
    p.setXYZ(i, x * 0.31 - 0.05, p.getY(i) * 0.115 * thin, p.getZ(i) * 0.06 * thin);
  }
  body.computeVertexNormals();
  const fin = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(...pts[i], ...pts[i + 1]); return new THREE.ShapeGeometry(s, 16); };
  const g = new THREE.Group(); g.name = 'dream-fish';
  for (const geo of [body,
    fin([[0.23, 0.015], [0.3, 0.05], [0.4, 0.14], [0.34, 0.0], [0.4, -0.14], [0.3, -0.05], [0.23, -0.015]]),
    fin([[-0.16, 0.1], [-0.08, 0.2], [0.04, 0.17], [0.03, 0.12], [0.1, 0.08]]), fin([[-0.1, -0.09], [-0.06, -0.17], [0.05, -0.15], [0.01, -0.11], [0.06, -0.08]]),
    new THREE.TorusGeometry(0.02, 0.006, 8, 24).translate(-0.27, 0.025, 0.04), new THREE.SphereGeometry(0.009, 12, 8).translate(-0.27, 0.025, 0.045),
    new THREE.TorusGeometry(0.085, 0.004, 6, 24, 2.0).rotateZ(-1.0).translate(-0.27, 0, 0.052)]) {
    const me = new THREE.Mesh(geo.scale(u, u, u), m); me.name = 'fish-light'; me.renderOrder = 5; g.add(me);
  }
  g.userData.flies = true;
  return Object.assign(g, { set(k, ph) { uni.k.value = k; uni.ph.value = ph; g.visible = k > 0.005; } });
}

// the fisherman's sou'wester and beard, for his head (dims: headY, headR in u)
export function oldSalt(u, headY, R) {
  const c = 0x8a857c, list = [], Y = headY, yellow = 0xf2bb18;
  for (let i = 0; i <= 16; i++) { const a = -1.35 + (i / 16) * 2.7, f = Math.cos(a); list.push([ball(R * 0.2, Math.sin(a) * R * 0.86, Y - R * (0.42 + 0.34 * f), Math.cos(a) * R * 0.78, 1, 1.1, 0.8, 12), c]); }
  for (let i = -3; i <= 3; i++) list.push([ball(R * 0.2, i * R * 0.13, Y - R * (0.94 - 0.03 * Math.abs(i)), R * 0.62, 1, 1.2, 0.8, 12), c]);
  for (const s of [-1, 1]) list.push([ball(R * 0.12, s * R * 0.16, Y - R * 0.34, R * 0.98, 1.9, 0.8, 0.8, 12), c]);
  list.push([G.dome(R * 1.1, R * 0.78, 0, Y + R * 0.46, -R * 0.06), yellow],
    [lathe([[R * 1.06, R * 0.04], [R * 1.42, -R * 0.1], [R * 1.4, -R * 0.15], [R * 1.04, -R * 0.02]]).rotateX(-0.16).translate(0, Y + R * 0.47, -R * 0.1), yellow]);
  return still(u, list, 'old-salt', { glow: 0.25 });
}
