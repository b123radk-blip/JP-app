// Props of q-winter-street: snow ground, street lamp with icicles, bare tree, wall, bench, falling snow and the woman's coat.
// Unit space (u = 1 = the kanji's height), plan coordinates; scaled by u.
import * as THREE from 'three';
import { still, pillow, ball, lathe, tube, sheet, V3 } from './toy-people-kit.js';
import { walker, soft } from './q-want-watch-parts.js';
import { rand } from './timeline.js';

export const floorY = (z) => 0.085 - 0.25 * z;                 // the snow is tipped toward the viewer so its top shows
export const LAMP = V3(0.87, 1.035, -0.06), POOL = [0.84, 0.03];
const rbox = (w, h, d, x, y, z, e = 0.2) => pillow(w, h, d, e).translate(x, y, z);
const mesh = (u, geo, mat, name) => { const m = new THREE.Mesh(geo.scale(u, u, u), mat); m.name = name; return m; };
const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const SNOW = 0xc3d3f4, SNOW2 = 0xa9bce6;

// a tube that tapers from r0 to r1 along a smooth path, ends closed by balls
function taper(out, pts, r0, r1, color, seg = 14) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)));
  const g = sheet(seg, 10, (s, t) => {
    const p = c.getPointAt(s), d = c.getTangentAt(s), n = V3(0, 0, 1).cross(d).normalize(), b = V3().crossVectors(d, n), a = -t * Math.PI * 2, r = r0 + (r1 - r0) * s;
    return p.addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).toArray();
  });
  out.push([g, color], [ball(r0, ...pts[0]), color], [ball(r1, ...pts[pts.length - 1]), color]);
}

export function ground(u) {
  const x0 = 0.18, x1 = 1.44, z0 = -0.4, z1 = 0.35;
  const g = sheet(64, 44, (s, t) => {
    const x = x0 + s * (x1 - x0), z = z0 + t * (z1 - z0), edge = sm(0, 0.07, s) * sm(0, 0.07, 1 - s) * sm(0, 0.05, 1 - t);
    const bump = 0.008 * Math.sin(x * 17 + z * 9) * Math.sin(z * 23 - x * 5) + 0.012 * Math.exp(-(((z + 0.3) / 0.07) ** 2));
    return [x, floorY(z) - 0.008 + bump - (1 - edge) * 0.035, z];
  });
  const p = g.attributes.position, nor = g.attributes.normal, col = [], c = new THREE.Color();
  const cold = new THREE.Color(0x6f86c4), pale = new THREE.Color(0xa9bdea), warm = new THREE.Color(0xffd595), dim = new THREE.Color(0x2a3a70), L = V3(0.2, 0.9, 0.5).normalize(), n = V3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot((x - POOL[0]) / 0.42, (z - POOL[1]) / 0.3);
    const shade = Math.max(0, n.fromBufferAttribute(nor, i).dot(L));
    c.copy(cold).lerp(pale, sm(0.82, 1, shade)).lerp(warm, (1 - sm(0.15, 1.15, d)) * 0.95);
    c.lerp(dim, Math.max(1 - sm(x0, x0 + 0.12, x), 1 - sm(0, 0.12, x1 - x)) * 0.6);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return mesh(u, g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'snowground');
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  const iron = 0x161e30, trim = 0x34425e, x = 0.6, z = -0.2, y = floorY(z);
  const post = [
    [lathe([[0, 0], [0.055, 0], [0.058, 0.018], [0.042, 0.03], [0.036, 0.09], [0.042, 0.105], [0.027, 0.125], [0.022, 0.2], [0, 0.2]]).translate(x, y - 0.01, z), iron],
    [lathe([[0, 0.17], [0.022, 0.17], [0.015, 1.075], [0, 1.075]]).translate(x, y - 0.02, z), iron],
    [ball(0.028, x, 0.45, z, 1, 0.6, 1), trim], [ball(0.024, x, 1.035, z, 1, 0.6, 1), trim], [ball(0.022, x, 1.175, z, 1, 1.3, 1), trim],
  ];
  taper(post, [[x, 1.065, z], [x, 1.155, z], [x + 0.09, 1.183, z + 0.05], [LAMP.x - 0.03, 1.173, LAMP.z - 0.01], [LAMP.x, 1.125, LAMP.z]], 0.016, 0.01, iron, 30);
  taper(post, [[x, 1.015, z], [x + 0.08, 1.055, z + 0.04], [x + 0.13, 1.125, z + 0.07], [x + 0.1, 1.17, z + 0.055]], 0.008, 0.006, trim);
  post.push([ball(0.032, x, 1.2, z, 1, 0.45, 1), SNOW]);
  taper(post, [[x + 0.02, 1.177, z + 0.012], [x + 0.09, 1.2, z + 0.05], [x + 0.18, 1.198, z + 0.1], [LAMP.x - 0.03, 1.185, LAMP.z - 0.01]], 0.011, 0.014, SNOW);
  g.add(still(u, post, 'post', { glow: 0.3, roughness: 0.55 }));
  const { x: lx, y: ly, z: lz } = LAMP;
  g.add(still(u, [
    [lathe([[0, 0.11], [0.012, 0.105], [0.022, 0.08], [0.062, 0.052], [0.098, 0.035], [0.095, 0.024], [0, 0.03]]).translate(lx, ly, lz), trim],
    [new THREE.TorusGeometry(0.047, 0.008, 10, 40).rotateX(Math.PI / 2).translate(lx, ly - 0.058, lz), trim],
    [ball(0.012, lx, ly - 0.067, lz), trim],
    ...[-0.9, 0.9, Math.PI].map((a) => [tube([[lx + Math.sin(a) * 0.068, ly + 0.03, lz + Math.cos(a) * 0.068], [lx + Math.sin(a) * 0.07, ly - 0.01, lz + Math.cos(a) * 0.07], [lx + Math.sin(a) * 0.046, ly - 0.056, lz + Math.cos(a) * 0.046]], 0.0045, 12), trim]),
  ], 'lantern', { glow: 0.35, roughness: 0.4 }));
  g.add(still(u, [[lathe([[0, 0.093], [0.018, 0.1], [0.042, 0.083], [0.075, 0.055], [0.09, 0.043], [0.065, 0.042], [0, 0.05]]).translate(lx, ly + 0.012, lz), SNOW]], 'capsnow', { glow: 0.42 }));
  g.add(mesh(u, lathe([[0, -0.056], [0.043, -0.054], [0.064, -0.012], [0.066, 0.026], [0, 0.028]]).translate(lx, ly, lz), new THREE.MeshBasicMaterial({ color: 0xffdf9a }), 'glass'));
  for (const [r, o, nm] of [[0.11, 0.85, 'halo1'], [0.26, 0.4, 'halo2']]) { const h = soft(u, r, r, 0xffb255, o, nm); h.position.set(lx * u, (ly - 0.01) * u, (lz + 0.072) * u); g.add(h); }
  // icicles hanging from the arm and the hood
  const ice = [], icicle = (ix, iy, iz, len, r) => ice.push([lathe([[0, -len], [r * 0.25, -len * 0.72], [r * 0.6, -len * 0.35], [r, 0], [0, r * 0.4]]).translate(ix, iy, iz), 0xbfe4ff]);
  for (const [f, len] of [[0.04, 0.06], [0.17, 0.11], [0.27, 0.05], [0.4, 0.085], [0.5, 0.042], [0.62, 0.065]]) icicle(x + 0.02 + f * 0.27, 1.171 + 0.006 * Math.sin(f * 4), z + f * 0.15, len, 0.0095);
  for (const [a, len] of [[-1.3, 0.045], [-0.55, 0.026], [0.6, 0.032], [1.25, 0.05]]) icicle(lx + Math.sin(a) * 0.09, ly + 0.028, lz + Math.cos(a) * 0.09, len, 0.0075);
  g.add(still(u, ice, 'icicles', { glow: 0.6, roughness: 0.15 }));
  // the cone of light
  const H = ly - 0.05 - floorY(POOL[1]), cone = new THREE.CylinderGeometry(0.05, 0.34, H, 48, 24, true), p = cone.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const k = p.getY(i) / H + 0.5; col.push(1, 1, 1, 0.12 + 0.88 * k ** 1.6); }
  cone.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  cone.translate(lx, ly - 0.05 - H / 2, lz);
  const cm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexColors: true,
    vertexShader: 'varying float a; varying vec3 n; varying vec3 e; void main(){ a = color.a; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying float a; varying vec3 n; varying vec3 e; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 2.0); gl_FragColor = vec4(1.0, 0.72, 0.36, a * f * 0.2); }' });
  g.add(mesh(u, cone, cm, 'beam'));
  const pool = soft(u, 0.36, 0.25, 0xffb456, 0.34, 'pool', { flat: true }); pool.position.set(POOL[0] * u, (floorY(POOL[1]) + 0.012) * u, POOL[1] * u); pool.rotation.x = Math.atan(0.25); g.add(pool);
  return g;
}

export function mist(u) {
  const g = new THREE.Group(); g.name = 'mist';
  for (const [x, y, rx, ry, o] of [[0.86, 0.5, 0.66, 0.7, 0.42], [1.17, 0.78, 0.36, 0.46, 0.3], [0.5, 0.32, 0.4, 0.34, 0.25]]) { const m = soft(u, rx, ry, 0x35579e, o, 'haze'); m.position.set(x * u, y * u, -0.46 * u); g.add(m); }
  return g;
}

export function tree(u) {
  const bark = 0x1d1a2c, list = [], snow = [], x = 1.22, z = -0.33, y = floorY(z) - 0.02;
  const limb = (pts, r0, r1, cap = true) => {
    taper(list, pts, r0, r1, bark);
    if (cap) taper(snow, pts.slice(pts.length > 2 ? 1 : 0).map((p) => [p[0], p[1] + r1 + 0.007, p[2] + 0.006]), r1 * 0.9 + 0.006, r1 * 0.7 + 0.002, SNOW, 12);
  };
  limb([[x, y, z], [x - 0.012, 0.36, z], [x + 0.005, 0.56, z], [x - 0.02, 0.74, z]], 0.047, 0.026, false);
  limb([[x - 0.02, 0.73, z], [x - 0.06, 0.9, z], [x - 0.04, 1.02, z], [x - 0.07, 1.14, z]], 0.024, 0.006, false);
  limb([[x, 0.52, z], [x - 0.11, 0.66, z + 0.02], [x - 0.22, 0.7, z + 0.03], [x - 0.32, 0.79, z + 0.04]], 0.022, 0.006);
  limb([[x, 0.64, z], [x + 0.08, 0.76, z], [x + 0.17, 0.79, z + 0.02], [x + 0.2, 0.9, z + 0.02]], 0.019, 0.005);
  limb([[x - 0.02, 0.75, z], [x + 0.06, 0.93, z], [x + 0.14, 1.02, z], [x + 0.15, 1.12, z]], 0.017, 0.005);
  limb([[x - 0.05, 0.88, z], [x - 0.14, 0.96, z + 0.02], [x - 0.25, 0.98, z + 0.03]], 0.013, 0.004);
  limb([[x - 0.16, 0.69, z + 0.025], [x - 0.22, 0.6, z + 0.04], [x - 0.3, 0.6, z + 0.05]], 0.01, 0.004);
  limb([[x - 0.23, 0.71, z + 0.03], [x - 0.24, 0.83, z + 0.02], [x - 0.21, 0.89, z + 0.02]], 0.007, 0.003, false);
  limb([[x + 0.12, 0.78, z + 0.01], [x + 0.2, 0.71, z + 0.03]], 0.007, 0.003);
  limb([[x - 0.045, 1.01, z], [x + 0.03, 1.1, z]], 0.008, 0.003, false);
  list.push([ball(0.085, x, y + 0.008, z + 0.005, 1.2, 0.35, 0.8), SNOW]);
  const g = new THREE.Group(); g.name = 'tree';
  g.add(still(u, list, 'trunk', { glow: 0.24, roughness: 0.9 }), still(u, snow, 'branchsnow', { glow: 0.4 }));
  return g;
}

export function wallBench(u) {
  const g = new THREE.Group(); g.name = 'wallbench';
  const stones = [0x2c3452, 0x343c5c, 0x262e4a], wall = [], wz = -0.385, base = floorY(wz);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    const a = Math.max(0.22, 0.22 + (i - (row % 2) * 0.5) * 0.14), b = Math.min(1.42, 0.22 + (i + 1 - (row % 2) * 0.5) * 0.14);
    if (b - a > 0.03) wall.push([rbox(b - a - 0.008, 0.058, 0.07, (a + b) / 2, base + 0.022 + row * 0.062, wz, 0.25), stones[(i + row) % 3]]);
  }
  g.add(still(u, wall, 'wall', { glow: 0.2, roughness: 0.95 }));
  const cap = sheet(80, 16, (s, t) => {
    const x = 0.2 + s * 1.24, a = -t * Math.PI * 2, end = sm(0, 0.04, s) * sm(0, 0.04, 1 - s), r = (0.036 + 0.007 * Math.sin(x * 26) + 0.004 * Math.sin(x * 61)) * (0.2 + 0.8 * end);
    const c = Math.cos(a), sn = Math.sin(a);
    return [x, base + 0.182 + (sn > 0 ? sn * r * 1.15 : sn * r * 0.4), wz + c * 0.052];
  });
  g.add(still(u, [[cap, SNOW]], 'wallsnow', { glow: 0.36 }));
  // the bench
  const bx = 0.4, bz = -0.24, y = floorY(bz), wood = 0x6b3f2a, iron = 0x141a2a, b = [];
  for (const dz of [-0.04, 0, 0.04]) b.push([rbox(0.37, 0.017, 0.033, bx, y + 0.115, bz + dz, 0.3), wood]);
  for (const dy of [0.17, 0.215]) b.push([rbox(0.37, 0.033, 0.015, bx, y + dy, bz - 0.064, 0.3), wood]);
  for (const sx of [-0.165, 0.165]) {
    b.push([tube([[bx + sx, y - 0.01, bz + 0.065], [bx + sx, y + 0.07, bz + 0.045], [bx + sx, y + 0.11, bz + 0.055], [bx + sx, y + 0.17, bz + 0.05], [bx + sx, y + 0.165, bz - 0.01], [bx + sx, y + 0.16, bz - 0.06]], 0.011), iron]);
    b.push([tube([[bx + sx, y - 0.01, bz - 0.08], [bx + sx, y + 0.11, bz - 0.055], [bx + sx, y + 0.23, bz - 0.075]], 0.012), iron]);
  }
  g.add(still(u, b, 'bench', { glow: 0.3, roughness: 0.7 }));
  g.add(still(u, [
    [rbox(0.34, 0.06, 0.13, bx, y + 0.145, bz + 0.002, 0.55), SNOW], [rbox(0.19, 0.04, 0.11, bx - 0.05, y + 0.166, bz, 0.8), SNOW],
    [rbox(0.38, 0.038, 0.04, bx, y + 0.244, bz - 0.066, 0.45), SNOW],
    [ball(0.022, bx - 0.165, y + 0.178, bz + 0.035, 1.1, 0.6, 1.2), SNOW], [ball(0.022, bx + 0.165, y + 0.178, bz + 0.035, 1.1, 0.6, 1.2), SNOW],
    [ball(0.06, bx - 0.19, y - 0.005, bz + 0.02, 1.4, 0.45, 1), SNOW2], [ball(0.07, bx + 0.17, y - 0.012, bz, 1.5, 0.42, 1), SNOW2],
    [ball(0.07, 1.34, floorY(-0.31) - 0.012, -0.31, 1.4, 0.55, 0.9), SNOW2], [ball(0.07, 0.62, floorY(-0.23) - 0.022, -0.23, 1.2, 0.5, 1), SNOW2],
  ], 'drifts', { glow: 0.34 }));
  return g;
}

// The woman: the walker of q-want-watch in a wine-red long coat, with a knitted hat, a thick scarf, long hair and a quiet face.
export function woman(u) {
  const w = walker(u), std = (color, e = 0.3, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: e, roughness });
  const mats = { coat: std(0x9c2740), dark: std(0x171524, 0.35), hair: std(0x3a1d16, 0.3), skin: std(0xeebb98, 0.3), glove: std(0x241d2c, 0.4), scarf: std(0xe9d9b4, 0.28), hat: std(0x1f6a70, 0.35), eye: std(0x23141a, 0.1), lip: std(0xb85a58, 0.3), nose: std(0xe89a88, 0.3) };
  const by = { chest: 'coat', shoulder: 'coat', collar: 'coat', upperarm: 'coat', forearm: 'coat', cuff: 'coat', belt: 'dark', thigh: 'dark', shin: 'dark', toe: 'dark', palm: 'glove', finger: 'glove', thumb: 'glove', hair: 'hair', fringe: 'hair', neck: 'skin', skull: 'skin', jaw: 'skin', nose: 'nose', ear: 'skin' };
  for (const root of [w.root, w.limbs]) root.traverse((o) => { if (!o.isMesh) return; if (by[o.name]) o.material = mats[by[o.name]]; if (o.name === 'skirt' || o.name === 'thigh') o.visible = false; });   // the long coat covers them
  const add = (parent, geo, mat, name) => { const m = mesh(u, geo, mats[mat], name); parent.add(m); return m; };
  add(w.hips, lathe([[0, 0.15], [0.122, 0.13], [0.13, 0.147], [0.115, 0.26], [0.09, 0.38], [0.076, 0.44], [0.068, 0.465], [0, 0.47]], 0.96, 48), 'coat', 'longcoat');
  add(w.hips, tube([[0.012, 0.15, 0.124], [0.01, 0.27, 0.108], [0.008, 0.38, 0.088], [0.006, 0.45, 0.068]], 0.0035), 'dark', 'seam');
  add(w.torso, tube([[0.01, 0.0, 0.049], [0.012, 0.1, 0.064], [0.012, 0.17, 0.062]], 0.0035), 'dark', 'seam2');
  for (const y of [0.04, 0.105]) add(w.torso, ball(0.0085, 0.028, y, 0.063, 1, 1, 0.6), 'scarf', 'button');
  // head, written about the head group's origin
  for (const sx of [-1, 1]) {
    add(w.head, tube([[sx * 0.011, 0.048, 0.05], [sx * 0.019, 0.0445, 0.052], [sx * 0.028, 0.049, 0.047]], 0.0027, 12), 'eye', 'eye');
    add(w.head, ball(0.008, sx * 0.028, 0.026, 0.043, 1, 0.7, 0.4), 'nose', 'cheek');
    add(w.head, ball(0.022, sx * 0.042, 0.022, -0.012, 0.8, 2.2, 1.1), 'hair', 'lock');
  }
  add(w.head, tube([[-0.01, 0.01, 0.052], [0, 0.0075, 0.055], [0.01, 0.01, 0.052]], 0.0025, 10), 'lip', 'mouth');
  add(w.head, ball(0.046, 0, 0.0, -0.034, 1.15, 1.45, 0.8), 'hair', 'longhair');
  const dome = new THREE.SphereGeometry(0.063, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(1, 1.02, 1.08).rotateX(-0.28).translate(0, 0.067, -0.006);
  add(w.head, dome, 'hat', 'hat');
  add(w.head, new THREE.TorusGeometry(0.059, 0.012, 10, 48).rotateX(Math.PI / 2).scale(1, 1, 1.09).rotateX(-0.28).translate(0, 0.064, -0.005), 'hat', 'hatband');
  add(w.head, ball(0.023, 0, 0.135, -0.03), 'scarf', 'bobble');
  // the thick scarf: two rolls round the neck and two hanging ends
  const scarf = new THREE.Group(); scarf.name = 'scarf'; scarf.position.y = (0.68 - 0.42) * u; w.torso.add(scarf);
  add(scarf, new THREE.TorusGeometry(0.043, 0.023, 14, 40).rotateX(Math.PI / 2).scale(1.08, 1, 1.02).rotateX(0.12), 'scarf', 'roll');
  add(scarf, new THREE.TorusGeometry(0.038, 0.018, 12, 40).rotateX(Math.PI / 2).rotateZ(0.14).translate(0, 0.022, -0.002), 'scarf', 'roll2');
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0.03 * u, -0.01 * u, 0.058 * u); scarf.add(tail);
  add(tail, pillow(0.045, 0.16, 0.018, 0.35).translate(0.006, -0.08, 0.008), 'scarf', 'end');
  for (let i = 0; i < 4; i++) add(tail, ball(0.0055, -0.009 + i * 0.01, -0.165, 0.008, 0.8, 2, 0.8), 'scarf', 'fringe2');
  for (const y of [-0.12, -0.135]) add(tail, pillow(0.047, 0.007, 0.022, 0.4).translate(0.006, y, 0.008), 'coat', 'stripe');
  for (const l of w.legs) l.shin.scale.set(0.9, 0.6, 0.9);
  for (const a of w.arms) a.palm.scale.setScalar(1.08);
  const all = [];
  for (const root of [w.root, w.limbs]) root.traverse((o) => { if (o.isMesh && o.visible) all.push(o); });
  const shared = new Set(all.map((m) => m.material));
  for (const m of shared) m.userData.base = [m.color.clone(), m.emissiveIntensity ?? 0];
  // 0..1: how much she is there (she comes out of the dark and goes back into it)
  const fade = (k) => {
    w.root.visible = w.limbs.visible = k > 0.003;
    for (const m of shared) {
      const [c, e] = m.userData.base, lit = k ** 1.7;
      m.color.copy(c).multiplyScalar(lit); if (m.emissive) m.emissiveIntensity = e * lit;
      const t = k < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = k;
    }
  };
  return { ...w, scarf, tail, fade };
}
