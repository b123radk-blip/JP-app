// どうして: the night kitchen (counter, tiled wall and floor, one lamp), the tilted fish bowl and its goldfish, the cat with a
// wet paw, the magnifying glass and the puddle.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, lathe, tube, ball } from './toy-people-kit.js';
import { mat, solid, rbox, glow, beam } from './scene-kit.js';

export function kitchen(u, L) {
  const g = new THREE.Group(); g.name = 'kitchen';
  const put = (m, x, y, z = 0) => { m.position.copy(L(x, y, z)); g.add(m); return m; };
  const tiles = [];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) tiles.push([rbox(0.098, 0.098, 0.012, 0.004, 1).translate(0.4 + i * 0.1, 0.05 + j * 0.1, 0), (i * 7 + j * 3) % 5 ? 0x34546a : 0x2c485e]);
  put(still(u, tiles, 'wall-tiles', { glow: 0.12, roughness: 0.35 }), 0, 0, -0.4);
  // counter: cupboard body, two doors, a thick wooden top
  put(solid(u, mat.wood(u, 0x55705a, { along: 'y' }), 'cupboard', rbox(0.46, 0.39, 0.28, 0.01).translate(0, 0.195, 0)), 1.14, 0, -0.12);
  put(solid(u, mat.lacquer(0x5e7a62), 'doors', rbox(0.205, 0.32, 0.016, 0.01).translate(-0.11, 0, 0), rbox(0.205, 0.32, 0.016, 0.01).translate(0.11, 0, 0)), 1.14, 0.205, 0.026);
  put(solid(u, mat.metal(0xc9a256), 'knobs', ball(0.014, -0.03, 0, 0), ball(0.014, 0.03, 0, 0)), 1.14, 0.25, 0.046);
  put(solid(u, mat.wood(u, 0x9a6434), 'counter-top', rbox(0.5, 0.035, 0.34, 0.012)), 1.14, 0.405, -0.1);
  // one pendant lamp
  put(still(u, [[G.cyl(0.004, 0.004, 0.2, 0, 0.17, 0), 0x202024], [lathe([[0.1, 0], [0.085, 0.04], [0.035, 0.075], [0.001, 0.08]]), 0x8a2c24]], 'lamp'), 0.82, 1.02, -0.18);
  put(still(u, [[ball(0.032, 0, 0, 0), 0xfff0c0]], 'bulb', { glow: 1 }), 0.82, 1.02, -0.18);
  const cone = put(beam(u, { len: 0.95, r0: 0.07, r1: 0.42, color: 0xffd08a }), 0.82, 1.02, -0.2); cone.rotation.z = -Math.PI / 2; cone.set(0.55);
  put(glow(u, { color: 0xffc070, w: 0.34 }), 0.82, 1.02, -0.14).set(0.7);
  return g;
}
export function bowl(u) {
  const g = new THREE.Group(); g.name = 'bowl';
  const tipped = new THREE.Group(); g.add(tipped); tipped.position.y = 0.105 * u; tipped.rotation.z = 0.28;
  const R = 0.11, prof = (r, a0, a1, n = 20) => [...Array(n + 1)].map((_, i) => { const a = a0 + ((a1 - a0) * i) / n; return new THREE.Vector2(Math.max(0.001, Math.cos(a) * r) * u, Math.sin(a) * r * u); });
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof(R, -1.3, 0.95), 40), mat.glass(0xcfeaf8, 0.2)); glass.name = 'bowl-glass'; glass.renderOrder = 6; tipped.add(glass);
  tipped.add(solid(u, mat.glass(0xe8f8ff, 0.8), 'bowl-rim', G.torus(R * Math.cos(0.95), 0.007, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, R * Math.sin(0.95), 0),
    lathe([[0.001, -0.112], [0.045, -0.11], [0.03, -0.098], [0.001, -0.097]])));
  const water = new THREE.Group(); g.add(water); water.position.y = 0.105 * u;                 // level however the bowl leans
  const wm = new THREE.MeshStandardMaterial({ color: 0x3c9ac8, emissive: 0x1c5a80, transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.1 });
  const body = new THREE.Mesh(new THREE.LatheGeometry([...prof(0.104, -1.3, 0.0), new THREE.Vector2(0.001, 0)], 40), wm); body.name = 'water'; body.renderOrder = 4; water.add(body);
  water.add(solid(u, mat.glass(0xbfeaff, 0.75), 'waterline', G.torus(0.103, 0.0035, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2)));
  const fish = new THREE.Group(); fish.name = 'fish'; g.add(fish);                             // its head is at +x
  fish.add(still(u, [[ball(0.034, 0, 0, 0, 1.25, 0.95, 0.8), 0xff5c00], [ball(0.022, -0.05, 0.012, 0, 1.1, 1.2, 0.25), 0xff8c10], [ball(0.022, -0.05, -0.014, 0, 1.1, 1, 0.25), 0xff8c10], [ball(0.014, -0.005, 0.032, 0, 1.5, 0.8, 0.25), 0xff8c10],
    [ball(0.012, 0.024, 0.01, 0.022), 0xffffff], [ball(0.012, 0.024, 0.01, -0.022), 0xffffff], [ball(0.0065, 0.028, 0.01, 0.031), 0x140a0a], [ball(0.0065, 0.028, 0.01, -0.031), 0x140a0a]], 'goldfish', { glow: 0.85 }));
  return { group: g, fish };
}
export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat';
  const fur = 0xe8dcc8, patch = 0xc07830, dark = 0x241810;
  g.add(still(u, [[lathe([[0.001, 0.002], [0.07, 0.006], [0.082, 0.05], [0.064, 0.12], [0.044, 0.17], [0.001, 0.19]]), fur], [ball(0.05, 0.045, 0.045, -0.02, 1, 1, 1.1), patch],
    [ball(0.022, 0.035, 0.014, 0.06, 1, 0.65, 1.3), fur], [tube([[0.05, 0.02, -0.05], [0.12, 0.02, 0.0], [0.11, 0.025, 0.075], [0.05, 0.022, 0.095]], 0.018), patch], [ball(0.018, 0.05, 0.022, 0.095), patch]], 'cat-body'));
  const paw = new THREE.Group(); paw.name = 'paw'; paw.position.set(-0.04 * u, 0.14 * u, 0.06 * u); paw.scale.setScalar(1.45); g.add(paw);
  paw.add(still(u, [[tube([[0, 0, 0], [-0.045, -0.015, 0.035], [-0.075, 0.03, 0.05]], 0.02), fur], [ball(0.027, -0.08, 0.04, 0.052, 1.1, 0.85, 1.1), 0xe4ddd0], [ball(0.011, -0.104, 0.05, 0.052), 0xe4ddd0], [ball(0.011, -0.108, 0.036, 0.062), 0xe4ddd0], [ball(0.011, -0.104, 0.028, 0.048), 0xe4ddd0], [ball(0.008, -0.09, 0.008, 0.058, 0.8, 1.7, 0.8), 0x3ca8f4], [ball(0.006, -0.07, 0.012, 0.068, 0.8, 1.6, 0.8), 0x3ca8f4]], 'cat-paw', { roughness: 0.8 }));
  const head = new THREE.Group(); head.name = 'cat-head'; head.position.set(0, 0.235 * u, 0.01 * u); g.add(head);
  const list = [[ball(0.078, 0, 0, 0, 1.12, 0.94, 0.96), fur], [ball(0.04, -0.024, -0.025, 0.055, 1, 0.75, 0.8), 0xf8f2e6], [ball(0.04, 0.024, -0.025, 0.055, 1, 0.75, 0.8), 0xf8f2e6], [ball(0.01, 0, -0.008, 0.088, 1.2, 0.8, 0.8), 0xd8707a]];
  for (const s of [-1, 1]) {
    list.push([lathe([[0.001, 0], [0.034, 0.004], [0.018, 0.04], [0.001, 0.062]], 0.55).rotateZ(-s * 0.35).translate(s * 0.052, 0.045, 0), s > 0 ? patch : fur]);
    list.push([lathe([[0.001, 0], [0.019, 0.004], [0.001, 0.04]], 0.3).rotateZ(-s * 0.35).translate(s * 0.052, 0.052, 0.018), 0xe8949c]);
    list.push([ball(0.022, s * 0.033, 0.012, 0.066, 1, 1, 0.55), 0xc8e050], [ball(0.012, s * 0.033 + 0.008, 0.014, 0.077, 0.8, 1.25, 0.5), dark], [ball(0.004, s * 0.033 + 0.012, 0.021, 0.084), 0xffffff]);
    for (let i = -1; i <= 1; i++) list.push([tube([[s * 0.035, -0.022 + i * 0.008, 0.078], [s * 0.12, -0.02 + i * 0.022, 0.06]], 0.0016), 0xfff8ee]);
  }
  head.add(still(u, list, 'cat-face', { glow: 0.3 }));
  return { group: g, head, paw };
}
// the ring is at the origin, the handle hangs toward -x, -y; `grip` is where the hand holds it
export function magnifier(u) {
  const g = new THREE.Group(); g.name = 'magnifier';
  g.add(solid(u, mat.metal(0xd8ae52), 'glass-rim', G.torus(0.062, 0.01, Math.PI * 2, 0, 0, 0, 0)));
  g.add(solid(u, mat.wood(u, 0x3a1c0e), 'glass-handle', tube([[-0.048, -0.048, 0], [-0.1, -0.1, 0]], 0.015), ball(0.018, -0.102, -0.102, 0)));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.058 * u, 40), mat.glass(0xbfe4ff, 0.28)); lens.name = 'lens'; lens.renderOrder = 7; g.add(lens);
  return { group: g, grip: new THREE.Vector3(-0.092 * u, -0.092 * u, 0) };
}
export function puddle(u) {
  const s = new THREE.Shape();
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = 1 + 0.16 * Math.sin(3 * a + 1) + 0.09 * Math.sin(5 * a); s[i ? 'lineTo' : 'moveTo'](0.19 * r * Math.cos(a), 0.17 * r * Math.sin(a)); }
  const m = new THREE.MeshPhysicalMaterial({ color: 0x8ccdf4, emissive: 0x2c6a9c, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 });
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s, 12).rotateX(-Math.PI / 2).scale(u, u, u), m); mesh.name = 'puddle';
  const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.getPoints(60).slice(0, -1).map((q) => new THREE.Vector3(q.x * u, 0, -q.y * u)), true), 90, 0.006 * u, 6, true),
    new THREE.MeshBasicMaterial({ color: 0xd8f2ff })); rim.name = 'puddle-rim'; mesh.add(rim);
  const gleam = glow(u, { color: 0xfff0d0, w: 0.13, h: 0.05 }); gleam.rotation.x = -Math.PI / 2; gleam.position.set(-0.05 * u, 0.006 * u, 0.04 * u); gleam.set(0.9); mesh.add(gleam);
  return mesh;
}
