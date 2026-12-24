// Props of the strawberry cake: wedges with layered cut faces, stand, plate, fork, knife, server, glass, napkin.
import * as THREE from 'three';
import { still, pillow, lathe, tube, ball } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
export const R = 0.3, H = 0.22, SX = 1.15, SY = 1.18, RV = R * SX, HV = H * SY;
const CREAM = 0xf7f3ea, SPONGE = 0xe9b74e, RED = 0xc8121f, SILVER = 0xb9c0c8, PORC = 0xf1f0ee;

function rosette(x, y, z, r, turn) {
  const g = new THREE.SphereGeometry(r, 32, 9, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), h = p.getY(i) / r, k = 1 + 0.22 * Math.cos(8 * a + turn + h * 5) * (1 - h * 0.5);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * (0.85 + 0.45 * h * h), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g.translate(x, y, z);
}
const at = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r];
function cutFace(a, list) {
  const put = (g, c) => list.push([g.rotateY(a - Math.PI / 2), c]);
  const band = (y0, y1, c, t = 0.002) => put(new THREE.BoxGeometry(R - 0.008, y1 - y0, t).translate((R - 0.008) / 2, (y0 + y1) / 2, 0), c);
  band(0.004, 0.066, SPONGE); band(0.066, 0.092, CREAM); band(0.092, 0.132, 0xfbeadf); band(0.132, 0.188, SPONGE); band(0.188, H - 0.004, CREAM);
  band(0.004, 0.012, 0xc4842c, 0.003); band(0.180, 0.188, 0xd9a23c, 0.003);
  for (let i = 0; i < 4; i++) {                     // sliced strawberries in the middle layer
    const x = 0.042 + i * 0.067;
    put(new THREE.SphereGeometry(0.03, 20, 10).scale(1, 0.72, 0.12).translate(x, 0.112, 0), RED);
    put(new THREE.SphereGeometry(0.017, 12, 8).scale(1, 0.62, 0.3).translate(x, 0.112, 0), 0xee6a68);
    put(new THREE.SphereGeometry(0.008, 10, 8).scale(1.3, 0.45, 0.8).translate(x, 0.112, 0), 0xfbd8d0);
  }
  for (let i = 0; i < 46; i++) {                    // the sponge's crumb
    const x = 0.012 + ((i * 0.7549) % 1) * (R - 0.035), y = (i % 2 ? 0.016 : 0.14) + ((i * 0.5698) % 1) * 0.038;
    put(new THREE.SphereGeometry(0.0038, 6, 5).scale(1.4, 0.8, 0.45).translate(x, y, 0), i % 3 ? 0xc98f35 : 0xf6d27c);
  }
}
export function wedge(u, k) {
  const g = new THREE.Group(), cream = [], berry = [], A = Math.PI / 6;
  const prof = [[0, 0.001], [R, 0.001], [R, H - 0.022], [R - 0.004, H - 0.01], [R - 0.012, H - 0.003], [R - 0.024, H], [0, H]];
  cream.push([new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 20, -A, 2 * A), CREAM]);
  cutFace(-A, cream); cutFace(A, cream);
  for (const s of [-1, 0, 1]) { const [x, , z] = at(s * A * 0.66, R - 0.042); cream.push([rosette(x, H - 0.002, z, 0.033, s), 0xfffbf2]); }
  for (let i = 0; i < 9; i++) { const [x, , z] = at((i - 4) * 0.11, R - 0.002); cream.push([ball(0.016, x, 0.012, z, 1, 0.8, 1), 0xfffbf2]); }
  const [bx, , bz] = at(0, 0.165);
  cream.push([rosette(bx, H - 0.002, bz, 0.05, k), 0xfffbf2]);
  const prf = [[0, 0], [0.024, 0.004], [0.043, 0.022], [0.045, 0.04], [0.033, 0.064], [0.016, 0.084], [0, 0.092]];
  const tiltX = Math.cos(k * 1.047) * 0.12, tiltZ = -Math.sin(k * 1.047) * 0.12;
  const sit = (geo) => geo.rotateX(0.14).rotateZ(tiltX + tiltZ).translate(bx, H + 0.028, bz);
  berry.push([sit(lathe(prf)), RED]);
  const rad = (y) => { for (let i = 1; i < prf.length; i++) if (y <= prf[i][1]) return prf[i - 1][0] + (prf[i][0] - prf[i - 1][0]) * (y - prf[i - 1][1]) / (prf[i][1] - prf[i - 1][1]); return 0; };
  for (let i = 0; i < 26; i++) {
    const y = 0.012 + ((i * 0.5698) % 1) * 0.062, a = ((i * 0.7549) % 1) * Math.PI * 2, r = rad(y) + 0.0004;
    berry.push([sit(new THREE.SphereGeometry(0.0036, 6, 4).scale(1, 1.4, 1).translate(Math.cos(a) * r, y, Math.sin(a) * r)), 0xf0c860]);
  }
  for (let i = 0; i < 22; i++) {                     // a dust of sugar
    const [x, , z] = at((((i * 0.7549) % 1) - 0.5) * 0.9, 0.05 + ((i * 0.5698) % 1) * 0.19);
    cream.push([new THREE.SphereGeometry(0.0028, 5, 4).translate(x, H + 0.002, z), 0xffffff]);
  }
  g.add(still(u, cream, 'cream' + k, { glow: 0.2, roughness: 0.96 }), still(u, berry, 'berry' + k, { glow: 0.22, roughness: 0.22 }));
  g.scale.set(SX, SY, SX);
  return g;
}
export const stand = (u) => still(u, [
  [lathe([[0, 0], [0.17, 0], [0.172, 0.014], [0.1, 0.035], [0.05, 0.07], [0.042, 0.13], [0.06, 0.17], [0.14, 0.182], [0.35, 0.186], [0.372, 0.196], [0.368, 0.206], [0.34, 0.2], [0, 0.2]], 1, 64), PORC],
], 'stand', { glow: 0.16, roughness: 0.18 });
export const plate = (u) => still(u, [
  [lathe([[0, 0], [0.13, 0], [0.19, 0.018], [0.232, 0.032], [0.23, 0.04], [0.18, 0.03], [0.13, 0.02], [0, 0.02]], 1, 56), PORC],
  [new THREE.TorusGeometry(0.212, 0.0035, 6, 64).rotateX(Math.PI / 2).translate(0, 0.036, 0), 0x2a4a9a],
], 'plate', { glow: 0.16, roughness: 0.18 });
export const fork = (u) => {
  const l = [[tube([[0, 0.008, 0.13], [0, 0.012, 0.05], [0, 0.008, -0.01]], 0.008), SILVER], [ball(0.012, 0, 0.008, 0.13, 1, 0.6, 1.6), SILVER], [pillow(0.042, 0.007, 0.03, 0.6).translate(0, 0.007, -0.025), SILVER]];
  for (let i = 0; i < 4; i++) l.push([G.cyl(0.0022, 0.0035, 0.07, -0.015 + i * 0.01, 0.007, -0.068, -Math.PI / 2, 0, 0, 8), SILVER]);
  return still(u, l, 'fork', { glow: 0.3, roughness: 0.3 });
};
export function knife(u) {          // origin in the handle's middle; the blade runs along -x
  const s = new THREE.Shape();
  s.moveTo(-0.08, 0.016); s.lineTo(-0.6, 0.012); s.quadraticCurveTo(-0.66, 0.006, -0.665, -0.03); s.quadraticCurveTo(-0.65, -0.055, -0.6, -0.055); s.lineTo(-0.08, -0.058); s.closePath();
  return still(u, [
    [new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -0.002), 0xc7ced8],
    [G.cyl(0.024, 0.024, 0.02, -0.075, 0, 0, 0, 0, Math.PI / 2, 24), SILVER],
    [new THREE.CapsuleGeometry(0.023, 0.13, 6, 20).rotateZ(Math.PI / 2), 0x3a2014],
    [ball(0.006, -0.035, 0, 0.022), SILVER], [ball(0.006, 0.035, 0, 0.022), SILVER],
  ], 'knife', { glow: 0.3, roughness: 0.25 });
}
export function server(u) {          // origin in the handle's middle; the blade points along -x, a step lower
  const s = new THREE.Shape();
  s.moveTo(-0.17, 0.05); s.quadraticCurveTo(-0.3, 0.085, -0.46, 0.006); s.quadraticCurveTo(-0.47, 0, -0.46, -0.006); s.quadraticCurveTo(-0.3, -0.085, -0.17, -0.05); s.closePath();
  return still(u, [
    [new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 12 }).rotateX(Math.PI / 2).translate(0, -0.028, 0), 0xc7ced8],
    [tube([[-0.18, -0.03, 0], [-0.13, -0.022, 0], [-0.09, 0, 0], [-0.04, 0, 0]], 0.01), SILVER],
    [new THREE.CapsuleGeometry(0.02, 0.11, 6, 18).rotateZ(Math.PI / 2), SILVER],
  ], 'server', { glow: 0.3, roughness: 0.22 });
}
export function glass(u) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(lathe([[0, 0.004], [0.062, 0.004], [0.066, 0.02], [0.08, 0.28], [0.074, 0.28], [0.061, 0.025], [0, 0.022]], 1, 40).scale(u, u, u), new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false, clearcoat: 1 }));
  const water = new THREE.Mesh(G.cyl(0.073, 0.061, 0.19, 0, 0.12, 0, 0, 0, 0, 32).scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0x8fc4f0, roughness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }));
  wall.name = 'glass'; water.name = 'water'; wall.renderOrder = 3; water.renderOrder = 2;
  g.add(water, wall, still(u, [[new THREE.TorusGeometry(0.077, 0.004, 8, 48).rotateX(Math.PI / 2).translate(0, 0.28, 0), 0xdcefff], [new THREE.TorusGeometry(0.073, 0.0025, 6, 48).rotateX(Math.PI / 2).translate(0, 0.214, 0), 0x9ccbee]], 'rim', { glow: 0.45, roughness: 0.1 }));
  return g;
}
export const napkin = (u) => still(u, [
  [pillow(0.22, 0.022, 0.15, 0.3).translate(0, 0.012, 0), 0xd9dde6], [pillow(0.2, 0.02, 0.13, 0.3).translate(0.006, 0.03, -0.004), 0xe8ebf1], [pillow(0.19, 0.004, 0.012, 0.6).translate(0.006, 0.041, 0.04), 0x2a4a9a],
], 'napkin', { glow: 0.15, roughness: 1 });
export const cloth = (u) => still(u, [[pillow(1.32, 0.05, 0.75, 0.18).translate(0.82, -0.028, 0), 0x1c2a52]], 'tablecloth', { glow: 0.14, roughness: 1 });
