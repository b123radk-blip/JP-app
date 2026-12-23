// Props for the three older-relative scenes (grandpa fishing, grandma's cake, the aunt's tree): helpers that move between a
// person's frame and the scene's, a rod or line stretched between two points, a straw hat, and the lake for grandpa.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, V3, ball, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, solid, rbox, mist, glow } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';

export { V3 };
// a point of a person's own frame (as handPos gives it) -> the scene group's frame, and back
export const outOf = (t, p) => { t.group.updateMatrix(); return p.clone().applyMatrix4(t.group.matrix); };
export const into = (t, p) => { t.group.updateMatrix(); return p.clone().applyMatrix4(t.group.matrix.clone().invert()); };
export const hand = (t, side) => outOf(t, t.handPos(side));
// arm to a point of the SCENE group, palm there
export const reachTo = (t, side, p, k = 1) => t.arm(side, into(t, p), k);

const UP = V3(0, 1, 0);
// a mesh built along +y from 0 to 1 is laid from a to b (only its length is scaled)
export function span(mesh, a, b) {
  const d = b.clone().sub(a), l = d.length();
  mesh.position.copy(a); mesh.scale.set(1, l, 1); mesh.quaternion.setFromUnitVectors(UP, d.divideScalar(l));
}
export function stick(u, r0, r1, color, name, rough = 0.6) {
  const g = new THREE.CylinderGeometry(r1 * u, r0 * u, 1, 10).translate(0, 0.5, 0);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: rough })); m.name = name; return m;
}

export function strawHat(u, R, band = 0x7a2e24) {
  const r = R / u, straw = 0xd9b25e, dark = 0xb98e40;
  const list = [[lathe([[r * 1.62, -0.012], [r * 1.66, -0.004], [r * 1.5, 0.004], [r * 1.02, 0.008], [r * 0.96, r * 0.4], [r * 0.82, r * 0.72], [r * 0.45, r * 0.86], [0, r * 0.88]]), straw],
    [G.cyl(r * 1.02, r * 1.045, r * 0.22, 0, r * 0.13, 0, 0, 0, 0, 40), band]];
  for (const k of [1.2, 1.4, 1.58]) list.push([new THREE.TorusGeometry(r * k, 0.0025, 5, 48).rotateX(Math.PI / 2).translate(0, 0.004, 0), dark]);
  const h = still(u, list, 'straw-hat', { glow: 0.25 }); h.material.side = THREE.DoubleSide; return h;
}

// --- the lake ---------------------------------------------------------------------------------------------------------
const FRONT = 0.4, BACK = -0.27, RISE = 0.27;
export const waterY = (z) => RISE * (FRONT - z) / (FRONT - BACK);             // plan units

export function lake(u, L) {
  const g = new THREE.Group(); g.name = 'lake';
  const geo = new THREE.PlaneGeometry(1, 1, 90, 60), p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const near = new THREE.Color(0x1f4a5c), far = new THREE.Color(0xc99a8c), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) + 0.5, b = p.getY(i) + 0.5, z = FRONT + (BACK - FRONT) * b;          // b 0 front .. 1 back
    const q = L(0.14 + (0.2 * b) + a * (1.34 - 0.2 * b), waterY(z), z); p.setXYZ(i, q.x, q.y, q.z);
    c.copy(near).lerp(far, Math.pow(b, 1.7)).toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const uni = { uP: { value: 0 }, uU: { value: u } };
  const wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.15, emissive: 0x16303c, emissiveIntensity: 0.6 });
  wm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = 'uniform float uP; uniform float uU; varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n{ vec3 q = vP / uU; float w = sin(q.z*120.0 + 2.5*sin(q.x*9.0) + uP*6.2832*4.0) * sin(q.x*23.0 - q.z*31.0 - uP*6.2832*2.0);\n diffuseColor.rgb *= 1.0 + 0.3*smoothstep(0.2,1.0,w) - 0.12*smoothstep(0.2,1.0,-w); }');
  };
  const water = new THREE.Mesh(geo, wm); water.name = 'water'; g.add(water);
  // the low red sun and the far shore
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.1 * u, 48), new THREE.MeshBasicMaterial({ color: 0xf2542c })); sun.name = 'sun';
  sun.position.copy(L(1.33, 0.55, -0.255)); g.add(sun);
  const halo = glow(u, { color: 0xff8a4a, w: 0.55 }); halo.position.copy(L(1.33, 0.55, -0.25)); halo.set(0.55); g.add(halo);
  const ridge = (z, x0, x1, base, h, color, seed, name) => {
    const s = new THREE.Shape(); s.moveTo(x0 * u, 0);
    for (let i = 0; i <= 60; i++) { const a = i / 60, e = Math.sin(Math.PI * Math.min(1, a * 1.02));
      s.lineTo((x0 + (x1 - x0) * a) * u, h * u * Math.pow(Math.max(0, e), 0.6) * (0.7 + 0.2 * Math.sin(a * 11 + seed) + 0.1 * Math.sin(a * 31 + seed * 3))); }
    s.lineTo(x1 * u, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color })); m.name = name;
    m.position.copy(L(0, base, z)); g.add(m);
  };
  ridge(-0.245, 0.3, 1.55, 0.25, 0.38, 0x8d7f96, 1, 'far-hill');
  ridge(-0.23, 0.26, 1.0, 0.25, 0.27, 0x4a5566, 4, 'near-hill');
  const fleck = many([[new THREE.SphereGeometry(0.012 * u, 8, 6).scale(1, 0.12, 0.4), 0xffa25a]], 26, 1); fleck.name = 'sun-on-water'; g.add(fleck);
  const fog = mist(u, { color: 0xf6d9cc, w: 1.1, h: 0.17, seed: 2 }); fog.position.copy(L(0.86, 0.3, -0.2)); g.add(fog);
  return { group: g, step(v, loop) {
    uni.uP.value = v / loop; fog.set(0.7, v / loop);
    for (let i = 0; i < 26; i++) {
      const b = i / 26, z = -0.2 + 0.45 * b, ph = 6.2832 * (2 * v / loop + i * 0.618), q = L(1.3 + Math.sin(i * 7.3) * (0.03 + 0.07 * b), waterY(z) + 0.004, z);
      fleck.set(i, q.x, q.y, q.z, (0.6 + 0.6 * Math.sin(ph) ** 2) * (1.3 - 0.6 * b), 0);
    }
    fleck.commit();
  } };
}

// planks across, on posts: deck top at y = h (plan units)
export function jetty(u, x0, x1, z0, z1, h) {
  const g = new THREE.Group(); g.name = 'jetty';
  const planks = [], posts = [], n = 9, w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) planks.push(rbox(w - 0.008, 0.035, z1 - z0 + 0.015 * Math.sin(i * 4), 0.008).translate(x0 + w * (i + 0.5), h - 0.0175, (z0 + z1) / 2));
  planks.push(rbox(x1 - x0, 0.028, 0.03, 0.008).translate((x0 + x1) / 2, h - 0.048, z1 - 0.03));
  for (const x of [x0 + 0.04, x1 - 0.04]) for (const z of [z0 + 0.04, z1 - 0.02]) posts.push(G.cyl(0.028, 0.032, h + 0.07, x, (h - 0.04) / 2, z, 0, 0, 0, 16));
  g.add(solid(u, mat.wood(u, 0xa47a50, { along: 'z' }), 'planks', ...planks), solid(u, mat.wood(u, 0x634632, { along: 'y' }), 'posts', ...posts));
  return g;
}

export function reeds(u, n, seed) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9 + seed) * 0.5, b = Math.sin(i * 7.1 + seed * 2), x = a * 0.16, z = b * 0.05, h = 0.2 + 0.16 * Math.abs(Math.sin(i * 3.3 + seed)), lean = a * 0.14 + b * 0.02;
    list.push([tube([[x, 0, z], [x + lean * 0.3, h * 0.55, z], [x + lean, h, z]], 0.0045, 8), i % 2 ? 0x55703a : 0x7a8a42]);
    if (i % 3 === 0) list.push([G.capsule(0.012, 0.055, x + lean, h - 0.02, z, -lean * 1.5), 0x5a3420]);
  }
  return still(u, list, 'reeds', { glow: 0.2 });
}

export function fish(u) {
  const list = [[ball(0.055, 0, 0, 0, 1.9, 0.82, 0.55, 28), 0xaebfcc], [ball(0.045, 0.004, 0.02, 0, 2.0, 0.55, 0.58, 24), 0x5d7a92],
    [ball(0.01, 0.075, 0.008, 0.027), 0x14161c], [ball(0.01, 0.075, 0.008, -0.027), 0x14161c], [ball(0.0035, 0.079, 0.011, 0.036), 0xffffff]];
  const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.quadraticCurveTo(-0.03, 0.015, -0.062, 0.05); tail.quadraticCurveTo(-0.038, 0, -0.062, -0.05); tail.quadraticCurveTo(-0.03, -0.015, 0, 0);
  list.push([G.slab(tail, 0.008, 0.003).translate(-0.095, 0, 0), 0x8fa6b8]);
  const fin = new THREE.Shape(); fin.moveTo(-0.035, 0); fin.quadraticCurveTo(-0.01, 0.038, 0.03, 0); fin.lineTo(-0.035, 0);
  list.push([G.slab(fin, 0.006, 0.002).translate(0, 0.038, 0), 0x8fa6b8]);
  const f = still(u, list, 'fish', { glow: 0.3, roughness: 0.3 }); f.userData.flies = true; return f;
}

export function bobber(u) {
  return still(u, [[G.dome(0.024, 0.028, 0, 0, 0), 0xe23a2a], [ball(0.024, 0, 0, 0, 1, 0.8, 1), 0xf4efe4], [G.cyl(0.004, 0.004, 0.03, 0, 0.038, 0, 0, 0, 0, 8), 0xe23a2a]], 'float');
}
export { pillow };
