// The props of q-desk-bell: the big brass bell (the room mirrored in it), the mahogany desk, the pigeon holes, keys, lamp, fern, mice.
import * as THREE from 'three';
import { mat, rbox, solid } from './scene-kit.js';
import { still, ball, lathe, tube } from './toy-people-kit.js';
const V = (a) => new THREE.Vector3(...a);
export const TOP = 0.3, LEAN = 0.2;
export const deskY = (z) => TOP - Math.sin(LEAN) * z;
export const DOORS = [[0.43, 0.93], [0.62, 0.74], [0.62, 0.93], [1.0, 0.74], [1.19, 0.74], [1.19, 0.93]];
const cyl = (r0, r1, h, x, y, z, s = 48) => new THREE.CylinderGeometry(r0, r1, h, s).translate(x, y, z);

// the hotel lobby as the dome mirrors it
function lobby() {
  const W = 256, H = 128, d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / H, u = x / W;                                        // row 0 is the floor
    let c = v < 0.4 ? [60, 22, 12] : v < 0.72 ? [150, 96, 52] : [236, 206, 150];
    if (v > 0.45 && v < 0.68 && (x % 24 < 3 || y % 14 < 2)) c = [70, 36, 18];
    for (const [a, b, rx, ry, col] of [[0.62, 0.72, 0.05, 0.17, [255, 248, 226]], [0.9, 0.7, 0.035, 0.15, [255, 248, 226]], [0.78, 0.55, 0.04, 0.05, [70, 230, 140]], [0.45, 0.6, 0.03, 0.12, [40, 110, 50]], [0.2, 0.85, 0.05, 0.06, [255, 230, 170]]])
      if (Math.abs(u - a) < rx && Math.abs(v - b) < ry) c = col;
    d.set([...c, 255], (y * W + x) * 4);
  }
  const t = new THREE.DataTexture(d, W, H); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export const brass = (env, color = 0xffca55, rough = 0.14) => new THREE.MeshStandardMaterial({ color, metalness: 0.92, roughness: rough, envMap: env, envMapIntensity: 1.35, emissive: 0x6a4a10, emissiveIntensity: 0.35 });

export function bell(u) {
  const env = lobby(), gold = brass(env), black = new THREE.MeshPhysicalMaterial({ color: 0x121014, roughness: 0.25, clearcoat: 1, envMap: env, envMapIntensity: 0.5 });
  const g = new THREE.Group(); g.name = 'bell';
  const dome = new THREE.Group(), button = new THREE.Group(); dome.name = 'dome'; button.name = 'button';
  const base = [[0.001, 0], [0.205, 0], [0.214, 0.012], [0.212, 0.03], [0.19, 0.045], [0.001, 0.045]];
  g.add(solid(u, black, 'bell-base', new THREE.LatheGeometry(base.map((p) => new THREE.Vector2(...p)), 56)));
  const prof = [[0.182, 0.045], [0.198, 0.052], [0.197, 0.064], [0.187, 0.072], [0.182, 0.11], [0.165, 0.158], [0.132, 0.2], [0.09, 0.228], [0.045, 0.243], [0.001, 0.248]];
  dome.add(solid(u, gold, 'bell-dome', new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(...p)), 64), cyl(0.04, 0.048, 0.018, 0, 0.25, 0)));
  button.add(solid(u, gold, 'bell-button', cyl(0.015, 0.015, 0.035, 0, 0.268, 0, 20), new THREE.SphereGeometry(0.04, 28, 18).scale(1, 0.55, 1).translate(0, 0.29, 0)));
  g.add(dome, button); g.userData = { dome, button, env };
  return g;
}
export function desk(u, env) {
  const g = new THREE.Group(), wood = mat.wood(u, 0x5c2014, { gloss: 0.72, light: 0.2 }); g.name = 'desk';
  const top = solid(u, wood, 'desk-top', rbox(1.34, 0.05, 0.5, 0.012).translate(0, -0.025, -0.02)); top.position.set(0.8 * u, TOP * u, 0); top.rotation.x = LEAN; g.add(top);
  const y = deskY(0.23) - 0.045, front = [rbox(1.3, y, 0.05, 0.008).translate(0.8, y / 2, 0.18)];
  for (const x of [0.36, 0.8, 1.24]) front.push(rbox(0.36, y * 0.62, 0.025, 0.012).translate(x, y * 0.47, 0.212));
  g.add(solid(u, wood, 'desk-front', ...front));
  g.add(solid(u, brass(env, 0xd9a843, 0.3), 'desk-edge', rbox(1.36, 0.022, 0.022, 0.009).translate(0.8, deskY(0.23) - 0.014, 0.232), rbox(1.33, 0.018, 0.02, 0.008).translate(0.8, 0.02, 0.212)));
  return g;
}
export function holes(u, env) {
  const g = new THREE.Group(), wood = mat.wood(u, 0x7a3a1e, { light: 0.18 }); g.name = 'holes';
  const bits = [], xs = [0.335, 0.525, 0.715, 0.905, 1.095, 1.285], ys = [0.27, 0.46, 0.65, 0.84, 1.03];
  for (const x of xs.map((x) => x).concat(1.475)) bits.push(rbox(0.022, 0.8, 0.09, 0.005).translate(x - 0.0, 0.65, -0.37));
  for (const y of ys) bits.push(rbox(1.16, 0.022, 0.092, 0.005).translate(0.905, y + 0.005, -0.37));
  bits.push(rbox(1.2, 0.04, 0.12, 0.012).translate(0.905, 1.065, -0.36));
  g.add(solid(u, wood, 'hole-frame', ...bits));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x4a2414, emissive: 0x2a1408, roughness: 0.9 }), 'hole-back', rbox(1.14, 0.8, 0.02, 0.004).translate(0.905, 0.65, -0.425)));
  const gold = brass(env, 0xe8b850, 0.25), hooks = [], cords = [];
  for (const [x, y] of [[0.81, 0.74], [0.43, 0.55], [0.62, 0.55], [1.0, 0.55], [1.19, 0.55], [1.38, 0.74], [1.38, 0.55]]) {
    const k = keyGeo(x, y + 0.07, -0.34); hooks.push(...k.gold); cords.push(...k.red);
  }
  const red = new THREE.MeshStandardMaterial({ color: 0xd81e2c, emissive: 0xd81e2c, emissiveIntensity: 0.3, roughness: 0.8 });
  g.add(solid(u, gold, 'keys', ...hooks), solid(u, red, 'tassels', ...cords));
  const swing = new THREE.Group(); swing.name = 'swing-key'; const k = keyGeo(0, 0, 0);
  swing.add(solid(u, gold, 'key', ...k.gold), solid(u, red, 'tassel', ...k.red)); swing.position.set(0.81 * u, 1.0 * u, -0.31 * u); swing.scale.setScalar(1.15); g.add(swing);
  g.userData.swing = swing; return g;
}
// a key hanging from (x, y): ring, shank, bit and a red tassel
function keyGeo(x, y, z) {
  const gold = [new THREE.TorusGeometry(0.018, 0.0055, 8, 20).translate(x, y - 0.022, z), cyl(0.0055, 0.0055, 0.07, x, y - 0.073, z, 10), rbox(0.024, 0.012, 0.008, 0.002).translate(x + 0.012, y - 0.1, z), rbox(0.018, 0.009, 0.008, 0.002).translate(x + 0.009, y - 0.084, z)];
  const red = [new THREE.LatheGeometry([[0.001, 0.075], [0.008, 0.066], [0.006, 0.056], [0.015, 0.035], [0.019, 0], [0.001, 0.004]].map((p) => new THREE.Vector2(...p)), 14).translate(x - 0.036, y - 0.125, z + 0.008),
    new THREE.CapsuleGeometry(0.0035, 0.06, 3, 6).rotateZ(-0.6).translate(x - 0.019, y - 0.042, z + 0.006)];
  return { gold, red };
}
export function lamp(u, env) {
  const g = new THREE.Group(), gold = brass(env, 0xd9a843, 0.28); g.name = 'lamp';
  g.add(solid(u, gold, 'lamp-stand', cyl(0.065, 0.075, 0.024, 0, 0.012, 0, 32), cyl(0.009, 0.009, 0.18, 0, 0.11, 0, 12), new THREE.SphereGeometry(0.016, 16, 12).translate(0, 0.2, 0)));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0f8a50, emissive: 0x0f9a58, emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide });
  g.add(solid(u, glass, 'lamp-shade', new THREE.CylinderGeometry(0.052, 0.052, 0.21, 32, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, 0.21, 0)));
  return g;
}
export function fern(u) {
  const leaves = [], pot = [];
  for (let f = 0; f < 13; f++) {
    const a = -1.35 + (f / 12) * 2.7, len = 0.3 + 0.1 * ((f * 0.618) % 1), z = ((f * 0.7549) % 1) * 0.08 - 0.04;
    const at = (t) => [Math.sin(a) * len * t * 0.8, 0.2 + Math.cos(a * 0.7) * len * 1.25 * t - 0.22 * t * t * (0.4 + Math.abs(a)), z * t];
    leaves.push([tube([at(0), at(0.35), at(0.7), at(1)], 0.004), 0x2c6a30]);
    for (let i = 1; i < 12; i++) for (const s of [-1, 1]) {
      const t = i / 12, p = at(t), q = at(t + 0.04), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + s * 1.0, r = 0.034 * (1 - t * 0.7);
      leaves.push([new THREE.SphereGeometry(1, 8, 6).scale(r, r * 0.3, 0.005).translate(r * 0.9, 0, 0).rotateZ(ang).translate(...p), (i + f) % 3 ? 0x3f9a44 : 0x5cb852]);
    }
  }
  pot.push([lathe([[0.001, 0], [0.065, 0], [0.095, 0.15], [0.11, 0.17], [0.105, 0.2], [0.001, 0.19]]), 0x2f4a78]);
  const g = new THREE.Group(), plant = still(u, leaves, 'fern-leaves', { glow: 0.28 }); g.name = 'fern';
  g.add(plant, still(u, pot, 'fern-pot', { glow: 0.2 })); g.userData.plant = plant; return g;
}
// the very old page boy, from the eyes up and a bit more
export function pageBoy(u) {
  const list = [[ball(0.11, 0, 0, 0, 1, 1.05, 0.95), 0xe6b496]];
  for (const s of [-1, 1]) list.push([ball(0.013, s * 0.04, 0.008, 0.103), 0x2a1c18], [new THREE.CapsuleGeometry(0.011, 0.038, 3, 8).rotateZ(Math.PI / 2 + s * 0.2).translate(s * 0.043, 0.042, 0.1), 0xf4f2ee],
    [ball(0.05, s * 0.108, 0, 0, 0.7, 1, 1), 0xf4f2ee], [ball(0.025, s * 0.115, -0.02, 0.02, 0.6, 1, 0.8), 0xe6b496], [ball(0.032, s * 0.03, -0.05, 0.103, 1.3, 0.55, 0.7), 0xf4f2ee]);
  list.push([ball(0.027, 0, -0.022, 0.108), 0xd9967c], [cyl(0.077, 0.083, 0.08, 0, 0.13, 0), 0xc3202e], [cyl(0.0845, 0.0845, 0.018, 0, 0.103, 0), 0xe8b840], [ball(0.018, 0, 0.178, 0), 0xe8b840],
    [ball(0.11, 0, -0.17, -0.02, 1.2, 0.9, 0.8), 0xc3202e]);
  return still(u, list, 'page-boy', { glow: 0.25 });
}
function paint(list) {
  const out = list.map(([g, c]) => { const n = g.index ? g.toNonIndexed() : g, col = new THREE.Color(c), a = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([col.r, col.g, col.b], i); n.setAttribute('color', new THREE.BufferAttribute(a, 3)); n.deleteAttribute('uv'); return n; });
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const all = new Float32Array(out.reduce((s, x) => s + x.attributes[k].array.length, 0)); let o = 0; for (const x of out) { all.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(all, 3)); }
  return g;
}
const instanced = (u, list, name) => { const m = new THREE.InstancedMesh(paint(list).scale(u, u, u), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x2a2018, emissiveIntensity: 0.6 }), 6); m.name = name; m.frustumCulled = false; return m; };
export function mice(u) {
  const G0 = 0xb4adb4, list = [[ball(0.042, 0, 0.038, -0.005, 1, 1.05, 0.9), G0], [ball(0.04, 0, 0.09, 0.012), G0], [ball(0.018, 0, 0.078, 0.048, 1, 0.8, 1.2), 0xd8d2d6], [ball(0.008, 0, 0.083, 0.072), 0xe56a84]];
  for (const s of [-1, 1]) list.push([ball(0.025, s * 0.038, 0.118, 0.004, 1, 1, 0.35), G0], [ball(0.017, s * 0.038, 0.118, 0.012, 1, 1, 0.3), 0xf0a0ae], [ball(0.007, s * 0.016, 0.097, 0.048), 0x100c10], [ball(0.012, s * 0.02, 0.042, 0.038), 0xf0b4b8]);
  list.push([cyl(0.022, 0.024, 0.026, 0, 0.135, 0.012, 20), 0xd81e2c], [cyl(0.0245, 0.0245, 0.006, 0, 0.126, 0.012, 20), 0xf0c24a]);
  return instanced(u, list, 'mice');
}
// doors: hinge on the left edge (x = 0)
export const doors = (u) => instanced(u, [[rbox(0.166, 0.168, 0.016, 0.006).translate(0.083, 0, 0), 0x9a5026], [rbox(0.12, 0.122, 0.012, 0.005).translate(0.083, 0, 0.007), 0x83401e], [ball(0.012, 0.14, 0, 0.022), 0xf0c24a]], 'doors');
