// 皆さん: a small theatre: raked rows of people (instanced), velvet parapets, curtain, the stage boards.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { still, ball, pillow } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const ROWS = 5, PER = 11;
const SKIN = [0xf2c9a4, 0xe0a87c, 0xc48658, 0x8d5a3a, 0xf6d6bc], HAIR = [0x2a1c14, 0x5a3418, 0xc99a48, 0xa8a8ae, 0x8a3a1c, 0x181418];
const CLOTH = [0xd8454a, 0xe89a2c, 0x3aa66a, 0x8a5cc8, 0xf0d044, 0xe8e2d4, 0x2f9aa8, 0xd86a9a, 0x6a7ac8, 0xa8c850];

// a material that stays readable where the light is turned up: colour times instance colour, a part of it glowing
function seen() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.22;'); };
  return m;
}

export function house(u, L) {
  const group = new THREE.Group(); group.name = 'house';
  const people = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < PER; c++) {
    const i = people.length, x = 0.27 + c * 0.11 + (r % 2) * 0.05 + 0.012 * r * (c < 2 ? 1 : 0) + (rand(i, 1) - 0.5) * 0.014;
    people.push({ i, r, x, y: 0.17 + r * 0.175 + (rand(i, 2) - 0.5) * 0.012, z: -0.02 - r * 0.095, s: 0.94 + 0.12 * rand(i, 3) });
  }
  const make = (name, list, colors) => {
    const geo = mergeColored(list).scale(u, u, u), mesh = new THREE.InstancedMesh(geo, seen(), people.length);
    mesh.name = name; mesh.frustumCulled = false;
    return { mesh, base: people.map((p) => new THREE.Color(colors(p.i))) };
  };
  const pick = (list, k) => (i) => list[Math.floor(rand(i, k) * list.length)];
  const cloth = pick(CLOTH, 4), skin = pick(SKIN, 5), W = 0xffffff;
  const sph = (r, x, y, z, sx, sy, sz, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z);
  const head = make('heads', [[sph(0.047, 0, 0.048, 0, 1, 1.04, 0.98), W]], skin);
  const hair = make('hair', [[new THREE.SphereGeometry(0.0525, 18, 9, 0, Math.PI * 2, 0, 1.38).rotateX(-0.3).translate(0, 0.051, -0.002), W]], pick(HAIR, 6));
  const eyes = make('eyes', [...[-1, 1].map((s) => [sph(0.0065, s * 0.017, 0.048, 0.0445, 1, 1.2, 0.6, 8, 6), W]),
    [new THREE.TorusGeometry(0.012, 0.0028, 4, 10, Math.PI * 0.8).rotateZ(Math.PI * 1.1).translate(0, 0.032, 0.0445), W]], () => 0x2a1410);
  const body = make('bodies', [[sph(0.058, 0, -0.05, 0, 1, 1.05, 0.7, 18, 14), W]], cloth);
  const sleeve = make('sleeves', [[new THREE.CapsuleGeometry(0.015, 0.075, 3, 8).translate(0, -0.042, 0), W]], cloth);
  const hand = make('hands', [[sph(0.022, 0, -0.103, 0, 0.9, 1.15, 0.6, 10, 8), W]], skin);
  const all = [head, hair, eyes, body, sleeve, hand];
  for (const a of all) group.add(a.mesh);

  // the rows: a step under each, a velvet front with a brass rail
  const set = [], box = (w, h, d, x, y, z, c, e = 0.15) => set.push([pillow(w, h, d, e).translate(x, y, z), c]);
  for (let r = 0; r < ROWS; r++) {
    const y = 0.17 + r * 0.175, z = -0.02 - r * 0.095;
    box(1.34, 0.07, 0.035, 0.87, y - 0.105, z + 0.045, 0x8c1c2e, 0.3);
    set.push([G.cyl(0.006, 0.006, 1.3, 0.87, y - 0.07, z + 0.052, 0, 0, Math.PI / 2, 8), 0xb8904a]);
    box(1.34, 0.11, 0.03, 0.87, y - 0.11, z - 0.045, 0x2a0e18);
  }
  box(1.34, 0.6, 0.02, 0.91, 0.72, -0.48, 0x2c1226, 0.12);
  for (let i = 0; i < 4; i++) set.push([G.cyl(0.034, 0.042, 1.13, 1.55 + (i % 2) * 0.02, 0.575, 0.0 - i * 0.12, 0, 0, 0, 14), i % 2 ? 0x7c1426 : 0x9a1c30]);
  const swag = new THREE.Shape(); swag.moveTo(0.22, 1.19); swag.lineTo(1.58, 1.19); swag.lineTo(1.58, 1.13);
  for (let i = 5; i >= 0; i--) swag.quadraticCurveTo(0.22 + (i + 0.5) * 0.2267, 1.04, 0.22 + i * 0.2267, 1.13);
  set.push([G.slab(swag, 0.02, 0.008).translate(0, 0, -0.45), 0x8c1a2c]);
  for (let i = 0; i < 5; i++) box(1.4, 0.035, 0.085, 0.87, -0.022, 0.1 + i * 0.087, i % 2 ? 0x5a3a26 : 0x66432c);
  const fixed = still(u, set, 'theatre', { glow: 0.12, roughness: 0.8 }); fixed.position.copy(L(0, 0, 0)); group.add(fixed);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), dark = new THREE.Color(0.1, 0.1, 0.17);
  const place = (a, i, pos, k, rx, ry, rz) => { a.mesh.setMatrixAt(i, m.compose(pos, q.setFromEuler(e.set(rx, ry, rz)), s.setScalar(k))); };
  return {
    group, people,
    // one person: lit 0..1, how far the face is lifted (0..1), how high the hand is (0..1), its swing (-1..1), the head's turn
    set(who, lit, up, raise, swing, turn) {
      const { i, x, y, z, s: k } = who, at = L(x, y, z);
      const pitch = 0.45 * (1 - up) - 0.12 * up;
      for (const a of [head, hair, eyes]) place(a, i, p.copy(at), k, pitch, turn, 0);
      place(body, i, p.copy(at), k, 0, 0, 0);
      p.copy(at); p.x -= 0.05 * k * u; p.y -= (0.025 - 0.028 * raise) * u; p.z += (0.012 + 0.034 * raise) * u;
      const a = -0.12 - 2.82 * raise + 0.3 * swing * raise;
      place(sleeve, i, p, k, 0, 0, a); place(hand, i, p, k, 0, 0, a);
      for (const part of all) { c.copy(part.base[i]).multiply(dark).lerp(part.base[i], lit); part.mesh.setColorAt(i, c); }
    },
    commit() { for (const a of all) { a.mesh.instanceMatrix.needsUpdate = true; a.mesh.instanceColor.needsUpdate = true; } },
  };
}
