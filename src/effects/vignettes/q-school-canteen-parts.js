// Props for 食堂: the canteen model (floor, windows, counter, long tables and benches, rack, cooler, plants) and the
// instanced little people with their lunch trays.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const TABLES = [-0.035, 0.19, 0.415], BENCH = 0.062;            // table z, bench offset from it

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

export function hall(u) {
  const g = new THREE.Group(); g.name = 'hall';
  g.add(solid(u, mat.wood(u, 0xc9a574, { along: 'x' }), 'floor', rbox(1.24, 0.045, 1.0, 0.014).translate(0, -0.023, 0.025)));
  g.add(solid(u, mat.plaster(u, 0xeadfc4), 'walls', rbox(1.24, 0.29, 0.03, 0.008).translate(0, 0.145, -0.465),
    rbox(0.03, 0.12, 0.64, 0.008).translate(-0.605, 0.06, -0.13), rbox(0.03, 0.12, 0.64, 0.008).translate(0.605, 0.06, -0.13)));
  // high windows full of noon
  const panes = [], frames = [];
  for (let i = 0; i < 6; i++) {
    const x = -0.49 + i * 0.196;
    panes.push(new THREE.PlaneGeometry(0.155, 0.11).translate(x, 0.205, -0.448));
    for (const dx of [-0.08, 0, 0.08]) frames.push([box(0.01, 0.125, 0.012).translate(x + dx, 0.205, -0.445), 0x7a8a8a]);
    for (const dy of [-0.06, 0.06]) frames.push([box(0.172, 0.01, 0.014).translate(x, 0.205 + dy, -0.445), 0x7a8a8a]);
  }
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xcdeeff }), 'window-light', ...panes));
  g.add(still(u, frames, 'window-frames'));
  const sun = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.2, depthWrite: false });
  g.add(solid(u, sun, 'sun-patches', ...[-0.4, -0.01, 0.38].map((x) => new THREE.PlaneGeometry(0.15, 0.9).rotateX(-Math.PI / 2).translate(x, 0.0015, 0.03))));

  const wood = [], legs = [], top = [];
  for (const z of TABLES) {
    top.push(rbox(0.95, 0.012, 0.074, 0.005).translate(-0.07, 0.07, z));
    for (const s of [-1, 1]) wood.push(rbox(0.93, 0.01, 0.028, 0.004).translate(-0.07, 0.04, z + s * BENCH));
    for (const x of [-0.5, -0.07, 0.36]) {
      legs.push([box(0.014, 0.066, 0.045).translate(x, 0.032, z), 0x55606a]);
      for (const s of [-1, 1]) legs.push([box(0.012, 0.036, 0.016).translate(x, 0.018, z + s * BENCH), 0x55606a]);
    }
  }
  g.add(solid(u, mat.wood(u, 0xd9a35e, { along: 'x' }), 'tables', ...wood));
  g.add(still(u, legs, 'table-legs'));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xf4efdf, roughness: 0.4 }), 'table-tops', ...top));

  const steel = new THREE.MeshStandardMaterial({ color: 0xc6ced4, roughness: 0.28, metalness: 0.5 });
  g.add(solid(u, steel, 'counter', rbox(0.74, 0.066, 0.075, 0.008).translate(-0.19, 0.033, -0.275),
    rbox(0.76, 0.012, 0.1, 0.004).translate(-0.19, 0.072, -0.275), rbox(0.74, 0.008, 0.012, 0.003).translate(-0.19, 0.056, -0.228),
    // water cooler body, rack posts and shelves
    rbox(0.06, 0.11, 0.055, 0.012).translate(0.3, 0.055, -0.415),
    ...[-0.05, 0.05].flatMap((dx) => [-0.028, 0.028].map((dz) => G.cyl(0.005, 0.005, 0.17, 0.45 + dx, 0.085, -0.3 + dz, 0, 0, 0, 8))),
    ...[0.03, 0.075, 0.12, 0.165].map((y) => rbox(0.11, 0.006, 0.066, 0.002).translate(0.45, y, -0.3))));

  const things = [];
  [0xf3b23c, 0x6fb04a, 0xb4630c, 0xfbf8ee].forEach((c, i) => {                 // the tubs of food
    const x = -0.34 + i * 0.125;
    things.push([pillow(0.09, 0.026, 0.066, 0.3).translate(x, 0.086, -0.28), 0x8a949c], [new THREE.SphereGeometry(1, 16, 8).scale(0.037, 0.013, 0.025).translate(x, 0.098, -0.28), c]);
  });
  for (let i = 0; i < 6; i++) things.push([box(0.075, 0.008, 0.055).translate(-0.51, 0.084 + i * 0.01, -0.275), i % 2 ? 0x2f7f8c : 0x3f98a6]);
  for (const y of [0.04, 0.085, 0.13]) for (let i = 0; i < 2; i++) things.push([box(0.09, 0.008, 0.055).translate(0.45, y + i * 0.01, -0.3), 0x2f7f8c]);
  things.push([lathe([[0, 0], [0.026, 0], [0.029, 0.04], [0.012, 0.062], [0, 0.064]]).translate(0.3, 0.11, -0.415), 0x6cc3ee]);
  for (const [x, z] of [[-0.565, -0.41], [0.565, -0.41], [0.565, 0.47], [-0.575, 0.47]]) {
    things.push([lathe([[0, 0], [0.022, 0], [0.032, 0.048], [0, 0.046]]).translate(x, 0, z), 0xb8663a]);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, r = 0.008 + 0.022 * ((i % 5) / 5);
      things.push([new THREE.SphereGeometry(1, 7, 5).scale(0.012, 0.028, 0.008).rotateZ(Math.cos(a) * 0.7).rotateX(Math.sin(a) * 0.7).translate(x + Math.cos(a) * r, 0.065 + (i % 4) * 0.014, z + Math.sin(a) * r), i % 2 ? 0x3f8f4a : 0x57a85c]);
    }
  }
  g.add(still(u, things, 'fittings', { glow: 0.12 }));
  return g;
}

// A lunch tray: rice, soup, a dish, chopsticks. Origin under its middle.
function mealGeometry() {
  const paint = (geo, color) => {
    const n = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color), a = new Float32Array(n.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i);
    n.deleteAttribute('uv'); n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n;
  };
  const bowl = (x, z, c, food) => [paint(new THREE.CylinderGeometry(0.0115, 0.0075, 0.009, 8).translate(x, 0.009, z), c), paint(new THREE.SphereGeometry(0.01, 7, 3, 0, 7, 0, 1.6).scale(1, 0.6, 1).translate(x, 0.0125, z), food)];
  return mergeGeometries([paint(new THREE.BoxGeometry(0.058, 0.006, 0.04), 0x2f8290),
    ...bowl(-0.014, 0.006, 0xd9e6f2, 0xffffff), ...bowl(0.014, 0.006, 0x8c2f22, 0xd8a040), ...bowl(0.002, -0.01, 0xf0ead8, 0x68a845),
    paint(new THREE.BoxGeometry(0.04, 0.0025, 0.0025).translate(0, 0.005, 0.018), 0x5a3418)]);
}

// Every little person is instance i of each mesh. pose(i, {...}) places one, H ~ 0.14 u tall at size 1.
export function crowd(u, N) {
  const g = new THREE.Group(); g.name = 'crowd';
  const skin = () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  const make = (name, geo, n = N) => { const m = new THREE.InstancedMesh(geo.scale(u, u, u), skin(), n); m.name = name; m.frustumCulled = false; m.userData.flies = true; g.add(m); return m; };
  const torso = make('torsos', new THREE.LatheGeometry([[0, 0], [0.019, 0.001], [0.022, 0.012], [0.022, 0.034], [0.017, 0.046], [0.007, 0.052], [0, 0.052]].map(([r, y]) => new THREE.Vector2(r, y)), 14).scale(1, 1, 0.76));
  const head = make('heads', new THREE.SphereGeometry(0.0235, 12, 9));
  const hair = make('hairs', new THREE.SphereGeometry(0.025, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.47).rotateX(-0.72).translate(0, 0.0015, -0.0015));
  const eyes = make('eyes', mergeGeometries([-1, 1].map((s) => new THREE.SphereGeometry(0.0032, 6, 5).translate(s * 0.008, -0.001, 0.0222))));
  const arms = make('arms', new THREE.CapsuleGeometry(0.0062, 0.028, 2, 7).translate(0, -0.016, 0), N * 2);
  const hands = make('hands', new THREE.SphereGeometry(0.0072, 8, 6).translate(0, -0.035, 0), N * 2);
  const thighs = make('thighs', new THREE.CapsuleGeometry(0.0082, 0.022, 2, 7).translate(0, -0.014, 0), N * 2);
  const shins = make('shins', new THREE.CapsuleGeometry(0.0074, 0.024, 2, 7).translate(0, -0.015, 0), N * 2);
  const meals = make('meals', mealGeometry(), N);
  meals.material.vertexColors = true;
  const M = new THREE.Matrix4(), T = new THREE.Matrix4(), O = new THREE.Object3D(), C = new THREE.Color();
  const local = (parent, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { O.position.set(x * u, y * u, z * u); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix(); return new THREE.Matrix4().multiplyMatrices(parent, O.matrix); };
  const paint = (mesh, i, c) => mesh.setColorAt(i, C.set(c));
  return {
    group: g,
    dress(i, { top, bottom, hairColor, tone }) {
      paint(torso, i, top); paint(head, i, tone); paint(hair, i, hairColor); paint(eyes, i, 0x2a1c18); paint(meals, i, 0xffffff);
      for (let k = 0; k < 2; k++) { paint(arms, i * 2 + k, top); paint(hands, i * 2 + k, tone); paint(thighs, i * 2 + k, bottom); paint(shins, i * 2 + k, bottom); }
    },
    // x z yaw; sit 0..1; walk 0..1 with phase; eat 0..1 raises the right hand; hold: both arms forward; turn: head
    pose(i, { x, z, yaw = 0, size = 1, sit = 0, walk = 0, phase = 0, eat = 0, lean = 0, turn = 0, nod = 0, hold = 0, work = 0 }) {
      O.position.set(x * u, 0, z * u); O.rotation.set(0, yaw, 0); O.scale.setScalar(Math.max(size, 0.0001)); O.updateMatrix(); M.copy(O.matrix);
      const hip = 0.052 + 0.002 * walk * Math.abs(Math.sin(phase * Math.PI * 2));
      T.copy(local(M, 0, hip, 0, lean)); torso.setMatrixAt(i, T);
      const h = local(T, 0, 0.07, 0, nod, turn); head.setMatrixAt(i, h); hair.setMatrixAt(i, h); eyes.setMatrixAt(i, h);
      for (let k = 0; k < 2; k++) {
        const s = k ? 1 : -1, sw = Math.sin((phase + k * 0.5) * Math.PI * 2) * walk;
        let rx = -sw * 0.5 * s * 0 + sw * 0.5 - 0.55 * sit, rz = s * 0.14;
        if (hold) { rx = -1.05; rz = s * 0.1; }
        if (k === 0 && eat > 0) { rx = -0.9 - 1.35 * eat; rz = 0.25 * eat; }
        if (k === 0 && work) { rx = -1.2 - 0.5 * work; rz = 0.1; }
        const a = local(T, s * 0.026, 0.043, 0, rx, 0, rz); arms.setMatrixAt(i * 2 + k, a); hands.setMatrixAt(i * 2 + k, a);
        const th = local(M, s * 0.01, hip, 0, -sw * 0.65 - 1.5 * sit); thighs.setMatrixAt(i * 2 + k, th);
        shins.setMatrixAt(i * 2 + k, local(th, 0, -0.028, 0, sw * 0.25 + Math.max(0, sw) * 0.5 + 1.5 * sit));
      }
    },
    meal(i, x, y, z, yaw = 0, size = 1) { O.position.set(x * u, y * u, z * u); O.rotation.set(0, yaw, 0); O.scale.setScalar(Math.max(size, 0.0001)); O.updateMatrix(); meals.setMatrixAt(i, O.matrix); },
    commit() { for (const m of g.children) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } },
  };
}
