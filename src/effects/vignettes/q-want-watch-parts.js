// Props of q-want-watch: the jeweller's window at night, the watch on its velvet stand, the wet pavement and the coat silhouette.
// All geometry is built in unit space (u = 1 = the kanji's height) in plan coordinates and scaled by u.
import * as THREE from 'three';
import { still, pillow, ball, lathe, tube, sheet, V3 } from './toy-people-kit.js';

export const WATCH = V3(1.035, 0.645, -0.2);
export const GLASS_Z = -0.06;
const BOX = { x0: 0.37, x1: 1.39, y0: 0.17, y1: 1.085 };
const rbox = (w, h, d, x, y, z, e = 0.12) => pillow(w, h, d, e).translate(x, y, z);
const cyl = (rt, rb, h, x, y, z, seg = 32) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
const mesh = (u, geo, mat, name) => { const m = new THREE.Mesh(geo.scale(u, u, u), mat); m.name = name; return m; };
const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const light = (opacity, color = 0xffffff, extra = {}) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...extra });

// a flat soft-edged disc (an additive glow or a shadow): colour in the middle, fading out through vertex alpha
export function soft(u, rx, ry, color, opacity, name, { add = true, flat = false } = {}) {
  const g = new THREE.RingGeometry(0.0001, 1, 40, 8), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); col.push(1, 1, 1, Math.max(0, 1 - r) ** 1.5); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.scale(rx, ry, 1); if (flat) g.rotateX(-Math.PI / 2);
  return mesh(u, g, new THREE.MeshBasicMaterial({ color, opacity, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), name);
}

// the back wall of the display: warm light round the watch, falling off into brown dark
function backWall(u) {
  const w = BOX.x1 - BOX.x0, h = BOX.y1 - BOX.y0, g = new THREE.PlaneGeometry(w, h, 48, 48).translate(BOX.x0 + w / 2, BOX.y0 + h / 2, -0.3);
  const p = g.attributes.position, col = [], lo = new THREE.Color(0x3a1c16), mid = new THREE.Color(0x9a5a2c), hi = new THREE.Color(0xd89450), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), d = Math.hypot((x - 0.9) / 0.66, (y - 0.68) / 0.52), k = Math.max(0, 1 - d);
    c.copy(lo).lerp(mid, Math.min(1, k * 1.8)).lerp(hi, Math.max(0, k - 0.45) * 1.3);
    const fold = 1 + 0.07 * Math.sin(x * 62) * Math.min(1, d);                  // soft curtain folds
    col.push(c.r * fold, c.g * fold, c.b * fold);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return mesh(u, g, new THREE.MeshBasicMaterial({ vertexColors: true }), 'back');
}

export function shop(u) {
  const g = new THREE.Group(); g.name = 'shop';
  const stone = 0x222a40, trim = 0x2f3954, brass = 0xb98a3c, { x0, x1, y0, y1 } = BOX, cx = (x0 + x1) / 2, w = x1 - x0;
  g.add(backWall(u));
  g.add(still(u, [
    [rbox(0.12, 1.17, 0.29, x0 - 0.06, 0.575, -0.19), stone], [rbox(0.08, 1.17, 0.29, x1 + 0.04, 0.575, -0.19), stone],
    [rbox(w + 0.04, 0.13, 0.29, cx, y1 + 0.065, -0.19), stone], [rbox(w + 0.04, y0, 0.29, cx, y0 / 2, -0.19), stone],
    [rbox(w + 0.24, 0.035, 0.1, cx - 0.02, y1 + 0.135, -0.06, 0.25), trim], [rbox(w + 0.22, 0.032, 0.09, cx - 0.02, 0.018, -0.045, 0.25), trim],
    [rbox(0.34, 0.075, 0.015, cx - 0.2, 0.088, -0.042, 0.2), trim], [rbox(0.34, 0.075, 0.015, cx + 0.2, 0.088, -0.042, 0.2), trim],
  ], 'stone', { glow: 0.22, roughness: 0.9 }));
  const f = [];
  for (const y of [y0, y1]) f.push([tube([[x0, y, -0.05], [cx, y, -0.05], [x1, y, -0.05]], 0.016), brass]);
  for (const x of [x0, x1]) f.push([tube([[x, y0, -0.05], [x, (y0 + y1) / 2, -0.05], [x, y1, -0.05]], 0.016), brass]);
  for (const x of [x0, x1]) for (const y of [y0, y1]) f.push([ball(0.022, x, y, -0.047), 0xd8ac58]);
  g.add(still(u, f, 'frame', { glow: 0.3, roughness: 0.35 }));
  g.add(still(u, [[rbox(w, 0.03, 0.25, cx, y0 + 0.012, -0.18, 0.2), 0x4a1c28]], 'floor', { glow: 0.3, roughness: 1 }));
  // the lamp over the watch and its beam
  g.add(still(u, [[cyl(0.008, 0.008, 0.07, WATCH.x, y1 - 0.035, WATCH.z + 0.02), brass], [lathe([[0.012, 0.055], [0.035, 0.045], [0.052, 0.012], [0.058, 0]]).translate(WATCH.x, y1 - 0.115, WATCH.z + 0.02), brass]], 'lamp', { glow: 0.35, roughness: 0.3 }));
  g.add(mesh(u, ball(0.03, WATCH.x, y1 - 0.11, WATCH.z + 0.02, 1.3, 0.5, 1.3), new THREE.MeshBasicMaterial({ color: 0xfff2cc }), 'bulb'));
  const beam = new THREE.CylinderGeometry(0.04, 0.2, 0.66, 40, 1, true).translate(WATCH.x, y1 - 0.45, WATCH.z - 0.02);
  g.add(mesh(u, beam, light(0.055, 0xffc978), 'beam'));
  const halo = soft(u, 0.33, 0.37, 0xffb860, 0.55, 'halo'); halo.position.set(WATCH.x * u, WATCH.y * u, (WATCH.z - 0.08) * u); g.add(halo);
  const pool = soft(u, 0.25, 0.09, 0xffc070, 0.75, 'pool', { flat: true }); pool.position.set(WATCH.x * u, (y0 + 0.03) * u, -0.15 * u); g.add(pool);
  // the pane: a faint tint and two slanting reflections
  const pane = mesh(u, new THREE.PlaneGeometry(w, y1 - y0).translate(cx, (y0 + y1) / 2, GLASS_Z - 0.004), light(0.03, 0x86a8ff), 'glass');
  g.add(pane);
  for (const [px, py, wd, ht] of [[0.52, 0.83, 0.035, 0.34], [0.585, 0.81, 0.012, 0.28], [1.3, 0.36, 0.022, 0.25]]) {
    const s = soft(u, wd, ht, 0xbfd4ff, 0.3, 'shine'); s.position.set(px * u, py * u, GLASS_Z * u); s.rotation.z = -0.62; g.add(s);
  }
  return g;
}

// the velvet stand: a turned foot, a neck and the cushion the strap is wrapped round
export function stand(u) {
  const { x, y, z } = WATCH, v = 0x3c0f26, gold = 0xb08438;
  const v2 = 0x4a1028;
  const s = still(u, [
    [lathe([[0, 0], [0.13, 0], [0.135, 0.014], [0.12, 0.034], [0.06, 0.05], [0.038, 0.09], [0.036, 0.24], [0, 0.24]]).translate(x, BOX.y0 + 0.025, z - 0.045), v],
    [new THREE.TorusGeometry(0.128, 0.006, 10, 48).rotateX(Math.PI / 2).translate(x, BOX.y0 + 0.047, z - 0.045), gold],
    [pillow(0.25, 0.37, 0.09, 0.5).translate(x, y - 0.01, z - 0.085), v2],
    [pillow(0.15, 0.36, 0.085, 0.45).translate(x, y - 0.005, z - 0.055), v],
  ], 'stand', { glow: 0.24, roughness: 1 });
  return s;
}

// a strap: a rounded cross-section swept from the lug up (dir 1) or down (dir -1), bending back over the cushion
function strapGeo(dir, len) {
  const at = (s) => [dir * (0.088 + len * s), 0.004 - 0.075 * s ** 2.4];
  return sheet(20, 24, (s, t) => {
    const a = -t * Math.PI * 2 * dir, c = Math.cos(a), sn = Math.sin(a), [yy, zz] = at(s), w = 0.093 - 0.018 * s, end = s > 0.96 ? Math.sqrt(Math.max(0, 1 - ((s - 0.96) / 0.04) ** 2)) : 1;
    return [Math.sign(c) * Math.abs(c) ** 0.4 * w / 2 * end, yy, zz + Math.sign(sn) * Math.abs(sn) ** 0.6 * 0.009];
  });
}
export function watch(u) {
  const g = new THREE.Group(); g.name = 'watch';
  const gold = 0xf0bc4c, pale = 0xffe39a, leather = 0x9a4a22, stitch = 0xf2c890, ink = 0x16224a;
  const strap = [[strapGeo(1, 0.11), leather], [strapGeo(-1, 0.125), leather]];
  for (const dir of [1, -1]) for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {
    const s = 0.08 + i * 0.115, yy = dir * (0.088 + (dir > 0 ? 0.11 : 0.125) * s), zz = 0.013 - 0.075 * s ** 2.4;
    strap.push([ball(0.0032, sx * (0.033 - 0.007 * s), yy, zz, 0.8, 1.8, 0.8), stitch]);
  }
  for (let i = 0; i < 3; i++) strap.push([ball(0.0055, 0, -0.143 - i * 0.024, -0.008 - i * 0.012, 1, 1.2, 0.5), 0x2a120a]);
  strap.push([tube([[-0.043, 0.165, -0.02], [-0.044, 0.19, -0.033], [-0.02, 0.197, -0.036], [0.02, 0.197, -0.036], [0.044, 0.19, -0.033], [0.043, 0.165, -0.02]], 0.0065), gold], [tube([[0, 0.163, -0.008], [0, 0.198, -0.026]], 0.0038), pale]);
  g.add(still(u, strap, 'strap', { glow: 0.42, roughness: 0.55 }));
  const face = (geo) => geo.rotateX(Math.PI / 2);                   // turned shapes: their axis toward the viewer
  const body = [[face(lathe([[0, -0.022], [0.08, -0.022], [0.1, -0.012], [0.106, 0.004], [0.102, 0.016], [0.092, 0.024], [0.084, 0.022], [0.082, 0.012], [0, 0.012]], 1, 64)), gold],
    [new THREE.TorusGeometry(0.093, 0.0045, 10, 64).translate(0, 0, 0.024), pale],
    [cyl(0.02, 0.02, 0.022, 0, 0, 0, 24).rotateZ(Math.PI / 2).translate(0.117, 0, 0), gold], [ball(0.012, 0.129, 0, 0, 0.6, 1.4, 1.4), pale]];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; body.push([tube([[0.106, Math.cos(a) * 0.019, Math.sin(a) * 0.019], [0.128, Math.cos(a) * 0.019, Math.sin(a) * 0.019]], 0.0028, 4), pale]); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) body.push([tube([[sx * 0.053, sy * 0.076, 0.004], [sx * 0.054, sy * 0.1, 0.004], [sx * 0.052, sy * 0.116, -0.008]], 0.011, 12), gold], [ball(0.011, sx * 0.052, sy * 0.116, -0.008), gold]);
  g.add(still(u, body, 'case', { glow: 0.45, roughness: 0.28 }));
  g.add(mesh(u, new THREE.CircleGeometry(0.0835, 64).translate(0, 0, 0.0135), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), 'dial'));
  const marks = [[new THREE.TorusGeometry(0.076, 0.0012, 6, 64).translate(0, 0, 0.015), 0xb89858], [new THREE.TorusGeometry(0.018, 0.0017, 6, 32).translate(0, -0.038, 0.015), 0xa88848]];
  for (let i = 0; i < 12; i++) { const big = i % 3 === 0; marks.push([pillow(big ? 0.0095 : 0.0055, big ? 0.022 : 0.015, 0.006, 0.4).translate(0, 0.064, 0.016).rotateZ(-i / 12 * Math.PI * 2), ink]); }
  g.add(still(u, marks, 'marks', { glow: 0.25, roughness: 0.4 }));
  const hand = (len, wd, color, name, z) => { const h = still(u, [[pillow(wd, len * 1.2, 0.004, 0.75).translate(0, len * 0.4, 0), color]], name, { glow: 0.2, roughness: 0.3 }); h.position.z = z * u; g.add(h); return h; };
  hand(0.044, 0.012, ink, 'hour', 0.019).rotation.z = 1.02;                 // ten past ten
  hand(0.066, 0.009, ink, 'minute', 0.022).rotation.z = -1.05;
  const second = hand(0.068, 0.0035, 0xd03a28, 'second', 0.025);
  g.add(still(u, [[ball(0.008, 0, 0, 0.026, 1, 1, 0.6), gold]], 'pin', { glow: 0.4 }));
  const shine = soft(u, 0.012, 0.055, 0xffffff, 0.35, 'crystal'); shine.position.set(-0.038 * u, 0.028 * u, 0.028 * u); shine.rotation.z = -0.7; g.add(shine);
  return { group: g, second };
}

export function ground(u) {
  const g = new THREE.Group(); g.name = 'ground';
  g.add(mesh(u, rbox(1.2, 0.03, 0.47, 0.84, -0.016, 0.16, 0.08), std(0x27324e, 0.25, 0.25, { emissive: 0x0b1020 }), 'pavement'));
  const seams = [];
  for (let i = 0; i < 5; i++) seams.push([tube([[0.34 + i * 0.24, 0, -0.03], [0.31 + i * 0.25, 0, 0.37]], 0.003, 4), 0x0b0e18]);
  seams.push([tube([[0.27, 0, 0.17], [1.42, 0, 0.17]], 0.003, 4), 0x0b0e18]);
  g.add(still(u, seams, 'seams', { glow: 0.2 }));
  for (const [x, z, rx, rz, o] of [[1.0, 0.1, 0.3, 0.22, 0.9], [0.7, 0.18, 0.2, 0.18, 0.6], [1.25, 0.2, 0.12, 0.17, 0.5], [1.03, 0.2, 0.05, 0.2, 1], [0.52, 0.16, 0.05, 0.19, 0.8], [1.18, 0.17, 0.028, 0.18, 0.8], [0.82, 0.22, 0.02, 0.17, 0.8]]) {
    const s = soft(u, rx, rz, 0xffa448, o, 'wet', { flat: true }); s.position.set(x * u, 0.004 * u, z * u); g.add(s);
  }
  g.rotation.x = 0.2; g.position.set(0, 0.025 * u, 0);        // tipped a little so its wet top shows
  return g;
}

// a dark material that catches the window's warm light along the edges turned toward it (+x and up)
function rimmed(color, rim, k = 1) {
  const m = std(color, 0.95);
  m.onBeforeCompile = (s) => {
    s.uniforms.rimCol = { value: new THREE.Color(rim).multiplyScalar(k) };
    s.fragmentShader = 'uniform vec3 rimCol;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float f = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.0); totalEmissiveRadiance += rimCol * f * smoothstep(-0.15, 0.75, normal.x + 0.35 * normal.y); }');
  };
  m.customProgramCacheKey = () => 'want-rim';
  return m;
}
// a tapered bone of length len along +y with round ends
const bone = (len, r0, r1) => {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = (1 - i / 6) * Math.PI / 2; pts.push([Math.cos(a) * r0, -Math.sin(a) * r0]); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push([Math.cos(a) * r1, len + Math.sin(a) * r1]); }
  return lathe(pts, 1, 20);
};
export const BODY = { thigh: 0.205, shin: 0.2, upper: 0.15, fore: 0.135, hip: 0.42, ankle: 0.028, hand: 0.098 };

export function walker(u) {
  const coat = rimmed(0x151a2c, 0xffa850, 1.25), dark = rimmed(0x0d0f18, 0xff9848, 0.9), hair = rimmed(0x100b0c, 0xffb060, 1.1), skin = rimmed(0x744434, 0xffb878, 1.2), hand = rimmed(0x8a5540, 0xffc080, 1.0);
  hand.emissive.set(0x1c0c06); skin.emissive.set(0x170a05);
  const part = (parent, geo, mat, name) => { const m = mesh(u, geo, mat, name); parent.add(m); return m; };
  const root = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group();
  root.name = 'walker'; hips.name = 'hips'; torso.name = 'torso'; head.name = 'head';
  root.add(hips, torso);
  part(hips, lathe([[0, 0.2], [0.1, 0.19], [0.104, 0.205], [0.095, 0.3], [0.082, 0.39], [0.075, 0.44], [0.066, 0.462], [0, 0.468]], 0.66, 48), coat, 'skirt');
  // the torso turns about the waist: its geometry is written relative to y = BODY.hip
  const T = (geo) => geo.translate(0, -BODY.hip, 0);
  torso.position.y = BODY.hip * u;
  part(torso, T(lathe([[0, 0.4], [0.074, 0.41], [0.075, 0.46], [0.09, 0.55], [0.104, 0.605], [0.102, 0.632], [0.078, 0.657], [0.038, 0.672], [0, 0.676]], 0.62, 48)), coat, 'chest');
  for (const sx of [-1, 1]) part(torso, T(ball(0.04, sx * 0.076, 0.618, 0, 1.1, 0.95, 0.95)), coat, 'shoulder');
  part(hips, new THREE.TorusGeometry(0.075, 0.009, 10, 48).rotateX(Math.PI / 2).scale(1, 1, 0.67).translate(0, 0.458, 0), dark, 'belt');
  part(torso, T(lathe([[0.038, 0.655], [0.05, 0.668], [0.047, 0.698], [0.039, 0.694], [0.033, 0.668]], 0.9, 32)), coat, 'collar');
  part(torso, T(cyl(0.024, 0.027, 0.06, 0, 0.685, 0, 20)), skin, 'neck');
  head.position.y = (0.708 - BODY.hip) * u; torso.add(head);
  part(head, ball(0.05, 0, 0.038, 0, 0.94, 1.12, 1.04), skin, 'skull');
  part(head, ball(0.03, 0, 0.007, 0.025, 1.05, 0.8, 1.1), skin, 'jaw');
  part(head, ball(0.014, 0, 0.032, 0.056, 0.75, 1.1, 1.1), skin, 'nose');
  for (const sx of [-1, 1]) part(head, ball(0.012, sx * 0.047, 0.035, -0.002, 0.5, 1.2, 0.9), skin, 'ear');
  part(head, new THREE.SphereGeometry(0.056, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-0.6).scale(0.96, 1.1, 1.06).translate(0, 0.043, -0.005), hair, 'hair');
  part(head, ball(0.036, 0, 0.082, 0.012, 1.15, 0.6, 1.25), hair, 'fringe');
  const limb = (len, r0, r1, mat, name) => part(root.userData.limbs, bone(len, r0, r1), mat, name);
  const limbs = new THREE.Group(); limbs.name = 'limbs'; root.userData.limbs = limbs;
  const legs = [-1, 1].map((sx) => {
    const thigh = limb(BODY.thigh, 0.038, 0.029, dark, 'thigh'), shin = limb(BODY.shin, 0.029, 0.022, dark, 'shin');
    const shoe = new THREE.Group(); shoe.name = 'shoe'; part(shoe, ball(0.033, 0, -0.004, 0.022, 0.85, 0.7, 1.6), dark, 'toe'); limbs.add(shoe);
    return { sx, thigh, shin, shoe };
  });
  const arms = [-1, 1].map((sx) => {
    const upper = limb(BODY.upper, 0.033, 0.026, coat, 'upperarm'), fore = limb(BODY.fore, 0.027, 0.021, coat, 'forearm');
    const palm = new THREE.Group(); palm.name = 'hand';
    part(palm, pillow(0.046, 0.052, 0.022, 0.6).translate(0, 0.028, 0), hand, 'palm');
    part(palm, cyl(0.023, 0.025, 0.016, 0, 0.002, 0, 20).scale(1, 1, 0.75), coat, 'cuff');
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.0122 * sx, len = [0.036, 0.042, 0.04, 0.03][i]; part(palm, bone(len, 0.0062, 0.0052).rotateZ((1.5 - i) * 0.06 * sx).translate(x, 0.05, 0), hand, 'finger'); }
    part(palm, bone(0.032, 0.008, 0.006).rotateZ(sx * 0.75).translate(-sx * 0.019, 0.016, 0.002), hand, 'thumb');
    limbs.add(palm);
    return { sx, upper, fore, palm };
  });
  return { root, limbs, torso, head, hips, legs, arms };
}
