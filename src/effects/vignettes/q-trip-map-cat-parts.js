// Props for q-trip-map-cat: an oak table with a picture map (no writing), pins, a wooden train, a ginger cat and a lamp.
// The map's own frame: x to the right, y up out of the paper, z toward the front edge.
import * as THREE from 'three';
import { still, sheet, tube } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const sph = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
const cyl = (rt, rb, h, x, y, z, seg = 18) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
// a flat rounded shape lying on the map: pts [x, z] smoothed, from y0 up to y0 + h
function patch(pts, y0, h) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, -z, 0)), true);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(c.getPoints(80).map((p) => new THREE.Vector2(p.x, p.y))), { depth: h, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 1 });
  return g.rotateX(-Math.PI / 2).translate(0, y0, 0);
}
function mountain(x, z, r, h) {
  return sheet(40, 10, (s, t) => {
    const a = -s * Math.PI * 2, ridge = 1 + 0.22 * Math.sin(a * 5 + x * 20) * (1 - t) + 0.1 * Math.sin(a * 9 + t * 7) * (1 - t);
    const rr = r * Math.pow(1 - t, 1.15) * ridge + 0.004 * (1 - t);
    return [x + Math.cos(a) * rr, 0.012 + h * t, z + Math.sin(a) * rr];
  });
}

export function mapTable(u) {
  const group = new THREE.Group(); group.name = 'maptable';
  group.add(solid(u, mat.wood(u, 0x8a5a2e, { along: 'x' }), 'oak', rbox(1.34, 0.055, 0.9, 0.018).translate(0, -0.047, 0), rbox(1.24, 0.07, 0.8, 0.012).translate(0, -0.11, -0.01)));
  const m = [[rbox(1.1, 0.016, 0.72, 0.004).translate(0, -0.012, 0), 0x8fc4d8]];
  const island = [[-0.5, 0.2], [-0.47, -0.02], [-0.5, -0.2], [-0.32, -0.31], [-0.08, -0.28], [0.12, -0.33], [0.38, -0.29], [0.5, -0.12], [0.46, 0.06], [0.5, 0.22], [0.34, 0.3], [0.14, 0.26], [-0.04, 0.3], [-0.24, 0.24], [-0.38, 0.28]];
  m.push([patch(island.map(([x, z]) => [x * 1.035, z * 1.05]), -0.006, 0.004), 0xe8d9a8], [patch(island, -0.002, 0.005), 0xf4ecd0]);
  m.push([patch([[0.02, 0.265], [0.16, 0.225], [0.34, 0.262], [0.31, 0.293], [0.15, 0.255]], 0.004, 0.003), 0xf0c860]);              // beach
  m.push([patch([[-0.34, -0.19], [-0.24, -0.23], [-0.13, -0.19], [-0.16, -0.12], [-0.26, -0.1], [-0.33, -0.13]], 0.004, 0.003), 0x3c8cc0]); // lake
  for (const [x, z] of [[-0.04, -0.235], [0.075, -0.25], [0.02, -0.19]]) {
    const h = x > 0 && z < -0.2 ? 0.125 : 0.095;
    m.push([mountain(x, z, 0.075, h), 0xb89a70], [mountain(x, z, 0.031, h * 0.42).translate(0, h * 0.6, 0), 0xfcfcf4]);
  }
  for (let i = 0; i < 26; i++) {                                     // woods
    const [cx, cz] = i < 16 ? [-0.39, -0.03] : [0.4, -0.03], x = cx + (rand(i, 1) - 0.5) * 0.14, z = cz + (rand(i, 2) - 0.5) * 0.12, r = 0.018 + rand(i, 3) * 0.01;
    m.push([cyl(0.004, 0.005, 0.025, x, 0.014, z, 6), 0x6a4426], [sph(r, x, 0.026 + r, z, 1, 1.35, 1, 10, 8), [0x3c7a3c, 0x54903c, 0x2c6434][i % 3]]);
  }
  for (const [x, z, h] of [[0.23, -0.22, 0.08], [0.34, -0.22, 0.08], [0.285, -0.245, 0.11]]) m.push([cyl(0.027, 0.03, h, x, h / 2, z), 0xd8d0c0], [cyl(0.001, 0.038, 0.055, x, h + 0.027, z), 0x3c5478]);
  m.push([rbox(0.1, 0.05, 0.03, 0.005).translate(0.285, 0.028, -0.21), 0xc8c0b0], [sph(0.014, 0.285, 0.015, -0.194, 1, 1.3, 0.4), 0x5a3a20]);
  for (let i = 0; i < 6; i++) m.push([rbox(0.022, 0.012, 0.075, 0.002).translate(-0.475 + i * 0.024, 0.01, 0.25), i % 2 ? 0xa8743c : 0x946430]);          // pier
  m.push([sph(0.05, -0.43, 0.012, 0.315, 1, 0.4, 0.45), 0xc04830], [cyl(0.003, 0.003, 0.07, -0.43, 0.05, 0.315, 6), 0x6a4426], [sheet(1, 1, (s, t) => [-0.427 + s * 0.04 * (1 - t), 0.03 + t * 0.055, 0.316]), 0xffffff]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; m.push([sph(0.017, 0.44 + Math.cos(a) * 0.06, 0.01, 0.13 + Math.sin(a) * 0.045, 1, 0.75, 1, 8, 6), i % 2 ? 0x8a8078 : 0xa89c90]); }
  m.push([sph(0.055, 0.44, 0.003, 0.13, 1, 0.14, 0.75), 0x58d8d0]);
  m.push([cyl(0.002, 0.002, 0.06, 0.17, 0.03, 0.268, 6), 0x8a6a40], [new THREE.SphereGeometry(0.038, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0.17, 0.052, 0.268), 0x2a9c90]);
  for (const [x, z] of [[-0.3, 0.33], [-0.14, 0.335], [0.44, 0.31], [0.0, -0.34], [-0.45, -0.3], [0.49, -0.27]]) m.push([tube([[x - 0.035, 0.0, z], [x - 0.018, 0.0, z - 0.013], [x, 0.0, z], [x + 0.018, 0.0, z - 0.013], [x + 0.035, 0.0, z]], 0.0035, 16), 0xf4fcff]);
  group.add(still(u, m, 'map', { roughness: 0.9, glow: 0.22 }));
  return group;
}

export const PINH = 0.085;
export function pin(u) {
  const g = new THREE.Group(); g.name = 'pin';
  g.add(still(u, [[cyl(0.006, 0.003, PINH, 0, PINH / 2, 0, 8), 0xb0b4bc], [sph(0.027, 0, PINH, 0, 1, 1, 1, 16, 12), 0xe0141c], [sph(0.007, -0.009, PINH + 0.015, 0.017, 1, 1, 1, 8, 6), 0xffc0c0]], 'pinmesh', { roughness: 0.3, glow: 0.35 }));
  return g;
}

export function train(u) {
  const g = new THREE.Group(); g.name = 'train';       // drives toward +x; the wheels stand on y = 0
  const list = [];
  for (const [x, c] of [[0.066, 0xd8952c], [-0.012, 0x2c8c74], [-0.086, 0x3c64a8]]) {
    list.push([rbox(0.064, 0.022, 0.046, 0.006).translate(x, 0.028, 0), c]);
    for (const dx of [-0.02, 0.02]) for (const dz of [-0.026, 0.026]) list.push([new THREE.CylinderGeometry(0.014, 0.014, 0.008, 14).rotateX(Math.PI / 2).translate(x + dx, 0.014, dz), 0x4a2c18]);
    if (x < 0.05) list.push([rbox(0.05, 0.034, 0.042, 0.01).translate(x, 0.056, 0), 0xe0b878]);
  }
  list.push([new THREE.CylinderGeometry(0.019, 0.019, 0.042, 18).rotateZ(Math.PI / 2).translate(0.078, 0.055, 0), 0xc83c24], [rbox(0.028, 0.048, 0.044, 0.006).translate(0.046, 0.063, 0), 0xc83c24], [cyl(0.011, 0.008, 0.028, 0.088, 0.083, 0, 12), 0x4a2c18]);
  g.add(still(u, list, 'trainmesh', { roughness: 0.55, glow: 0.25 }));
  return g;
}

const GINGER = new THREE.Color(0xe0832c), STRIPE = new THREE.Color(0xa84e12), CREAM = new THREE.Color(0xf8ddb0);
// vertex colours: tabby stripes across z, a pale belly below
function tabby(geo, freq, belly = -9) {
  const p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = Math.sin(z * freq + Math.sin(x * 40) * 0.8);
    c.copy(GINGER).lerp(STRIPE, Math.max(0, Math.min(1, (s - 0.35) * 3)));
    if (y < belly) c.lerp(CREAM, Math.min(1, (belly - y) * 40));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return geo;
}
function furMesh(u, geos, name, mtl) {
  const out = new THREE.Group(); out.name = name;
  geos.forEach((g, i) => { const m = new THREE.Mesh(g.scale(u, u, u), mtl); m.name = name + i; out.add(m); });
  return out;
}
export function cat(u) {
  const group = new THREE.Group(); group.name = 'cat';
  const fur = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x2a1202 });
  const body = new THREE.Group(); body.name = 'catbody'; group.add(body);
  body.add(furMesh(u, [tabby(new THREE.SphereGeometry(1, 40, 28).scale(0.092, 0.08, 0.135), 95, -0.035)], 'trunk', fur));
  const head = new THREE.Group(); head.name = 'cathead'; group.add(head);
  head.add(furMesh(u, [tabby(new THREE.SphereGeometry(1, 30, 22).scale(0.072, 0.062, 0.062), 150, -0.028)], 'skull', fur));
  const f = [];
  for (const s of [-1, 1]) {
    f.push([cyl(0.002, 0.028, 0.055, 0, 0, 0, 14).scale(1, 1, 0.55).rotateZ(-s * 0.35).translate(s * 0.043, 0.064, 0), 0xe0832c], [cyl(0.001, 0.015, 0.034, 0, 0, 0, 10).scale(1, 1, 0.4).rotateZ(-s * 0.35).translate(s * 0.043, 0.062, 0.012), 0xf09890]);
    f.push([sph(0.021, s * 0.016, -0.017, 0.052, 1.1, 0.85, 0.8), 0xfbe8c8]);
    for (let i = 0; i < 3; i++) f.push([tube([[s * 0.025, -0.016 - i * 0.006, 0.064], [s * 0.1, -0.008 - i * 0.015, 0.05]], 0.0013, 6), 0xfff8ec]);
  }
  f.push([sph(0.0085, 0, -0.005, 0.068, 1.2, 0.8, 0.8), 0xd06868]);
  head.add(still(u, f, 'catface', { roughness: 0.85 }));
  const shut = still(u, [-1, 1].map((s) => [tube([[s * 0.016, 0.01, 0.059], [s * 0.028, 0.002, 0.062], [s * 0.042, 0.011, 0.052]], 0.0038, 12), 0x3a1c08]), 'shut'); head.add(shut);
  const open = still(u, [-1, 1].flatMap((s) => [[sph(0.012, s * 0.028, 0.009, 0.052, 1, 1.1, 0.6), 0x9ccc30], [sph(0.009, s * 0.028, 0.009, 0.06, 0.35, 1.1, 0.4), 0x10120a]]), 'open', { glow: 0.4 }); head.add(open);
  const legs = [];
  for (const [x, z] of [[-0.048, 0.085], [0.048, 0.085], [-0.055, -0.08], [0.055, -0.08]]) {
    const leg = new THREE.Group(); leg.name = 'catleg'; leg.position.set(x * u, 0.085 * u, z * u); group.add(leg);
    leg.add(still(u, [[new THREE.CapsuleGeometry(0.023, 0.055, 6, 12).translate(0, -0.035, 0), 0xe0832c], [sph(0.027, 0, -0.068, 0.012, 1, 0.65, 1.25), 0xfbe8c8]], 'paw', { roughness: 0.95 }));
    legs.push(leg);
  }
  const tailGeo = (pts) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(c, 36, 0.025, 12), tip = new THREE.SphereGeometry(0.025, 12, 10).translate(...pts[pts.length - 1]);
    return [tabby(g, 120), tabby(tip, 120)];
  };
  const up = furMesh(u, tailGeo([[0, 0.02, -0.11], [0, 0.04, -0.19], [0, 0.11, -0.22], [0.015, 0.17, -0.19]]), 'tailup', fur); body.add(up);
  const curl = furMesh(u, tailGeo([[0, -0.02, -0.12], [0.1, -0.035, -0.11], [0.135, -0.04, -0.01], [0.11, -0.04, 0.09], [0.05, -0.04, 0.14]]), 'tailcurl', fur); body.add(curl);
  return { group, body, head, legs, up, curl, shut, open };
}

export function lamp(u) {
  const group = new THREE.Group(); group.name = 'lamp';
  const brass = new THREE.MeshStandardMaterial({ color: 0x9a7430, roughness: 0.35, metalness: 0.55, emissive: 0x241804 });
  group.add(solid(u, brass, 'lamparm', tube([[0.16, -0.75, -0.1], [0.17, -0.3, -0.1], [0.15, 0.02, -0.06], [0.05, 0.1, 0], [0, 0.07, 0]], 0.014, 40), sph(0.022, 0, 0.065, 0)));
  const shade = new THREE.LatheGeometry([[0.02, 0.06], [0.055, 0.05], [0.09, 0.015], [0.125, -0.055], [0.13, -0.062]].map(([r, y]) => new THREE.Vector2(r, y)), 36);
  const green = new THREE.MeshPhysicalMaterial({ color: 0x1c5a44, roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide, emissive: 0x06160e });
  group.add(solid(u, green, 'shade', shade));
  group.add(still(u, [[sph(0.05, 0, -0.035, 0, 1, 0.8, 1), 0xffe8a8]], 'bulb', { glow: 0.95 }));
  return group;
}
