// Props for 旅館: valley hills and pines, river with capped stones, the wooden inn, red bridge, lanterns, landlady, shadows.
import * as THREE from 'three';
import { still, ball, lathe, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const FLOOR = 0.2;
const at = (g, x, y, z) => g.translate(x, y, z);
const box = (w, h, d, x, y, z, r = 0.004) => at(rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 1), x, y, z);
const flat = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, ...extra });
export const bridgeY = (x) => x < 0.62 ? 0.15 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 0.18) / 0.48))) + 0.05 * Math.max(0, (x - 0.4) / 0.22) : FLOOR;

// smooth layered mountains with pines behind the inn
export function valley(u, L) {
  const g = new THREE.Group(); g.name = 'valley';
  const ridge = (pts, z, col, name) => {
    const s = new THREE.Shape(), p = (x, y) => { const v = L(x, y, z); return [v.x, v.y]; };
    s.moveTo(...p(pts[0][0], 0.05)); s.lineTo(...p(...pts[0]));
    s.splineThru(pts.slice(1).map((q) => new THREE.Vector2(...p(...q)))); s.lineTo(...p(pts.at(-1)[0], 0.05));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), flat(col)); m.position.z = z * u; m.name = name; g.add(m);
  };
  ridge([[0.34, 0.62], [0.46, 0.86], [0.58, 0.98], [0.72, 0.84], [0.9, 0.9], [1.1, 1.06], [1.28, 0.98], [1.42, 1.14], [1.56, 1.02]], -0.38, 0x31477a, 'far-hill');
  ridge([[0.32, 0.3], [0.42, 0.58], [0.54, 0.66], [0.7, 0.5], [0.9, 0.62], [1.2, 0.56], [1.4, 0.82], [1.56, 0.7]], -0.3, 0x1c2e58, 'near-hill');
  const pine = () => { const s = new THREE.Shape(); s.moveTo(0, 1); for (let i = 0; i < 4; i++) { const y = 1 - (i + 1) * 0.24, w = 0.14 + i * 0.09; s.quadraticCurveTo(w * 0.5, y + 0.08, w, y); s.lineTo(w * 0.45, y + 0.05); } s.lineTo(0, 0); for (let i = 3; i >= 0; i--) { const y = 1 - (i + 1) * 0.24, w = 0.14 + i * 0.09; s.lineTo(-w * 0.45, y + 0.05); s.lineTo(-w, y); s.quadraticCurveTo(-w * 0.5, y + 0.08, i ? -(0.14 + (i - 1) * 0.09) * 0.45 : 0, i ? y + 0.29 : 1); } return new THREE.ShapeGeometry(s, 3); };
  const trees = [], caps = [];
  [[0.36, 0.33, 0.2], [0.43, 0.42, 0.25], [0.5, 0.36, 0.18], [0.57, 0.5, 0.17], [0.36, 0.54, 0.13], [1.43, 0.42, 0.3], [1.5, 0.3, 0.24], [1.38, 0.68, 0.18], [1.46, 0.72, 0.14], [0.47, 0.6, 0.12], [0.62, 0.62, 0.12], [1.52, 0.6, 0.15]].forEach(([x, y, h], i) => {
    const p = L(x, y, -0.27 + (i % 3) * 0.008); trees.push(pine().scale(h * u, h * u, 1).translate(p.x, p.y, p.z));
    caps.push(pine().scale(h * u * 0.45, h * u * 0.32, 1).translate(p.x, p.y + h * u * 0.68, p.z + 0.002 * u));
  });
  for (const [list, col, name] of [[trees, 0x0f2638, 'pines'], [caps, 0x9db4da, 'pine-snow']]) for (const geo of list) { const m = new THREE.Mesh(geo, flat(col)); m.name = name; g.add(m); }
  return g;
}
// the dark river, leaning toward the viewer, with stones under white caps
export function river(u, L) {
  const g = new THREE.Group(); g.name = 'river'; const phase = { value: 0 };
  const geo = new THREE.PlaneGeometry(1.34 * u, 0.44 * u).rotateX(-Math.PI / 2 + 0.34);
  const m = flat(0x16345c);
  m.onBeforeCompile = (s) => {
    s.uniforms.ph = phase;
    s.vertexShader = 'varying vec2 vq;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vq = uv;');
    s.fragmentShader = 'varying vec2 vq;\nuniform float ph;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float w = sin(vq.x * 46.0 - ph * 6.2832 * 4.0 + 3.0 * sin(vq.y * 17.0)) * sin(vq.y * 61.0 + sin(vq.x * 9.0));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.45, 0.63, 0.85), smoothstep(0.55, 0.95, w) * 0.75);`);
  };
  const water = new THREE.Mesh(geo, m); water.name = 'water'; water.position.copy(L(0.82, 0.04, 0.09)); g.add(water);
  const list = [];
  [[0.22, 0.04, 0.2, 0.05], [0.36, 0.01, 0.27, 0.035], [0.48, 0.07, 0.1, 0.045], [0.7, 0.02, 0.24, 0.055], [0.9, 0.06, 0.14, 0.04], [1.07, 0.015, 0.25, 0.038], [1.28, 0.05, 0.18, 0.06], [1.45, 0.02, 0.22, 0.04], [0.3, 0.11, -0.05, 0.04], [0.56, 0.12, -0.02, 0.035]].forEach(([x, y, z, r]) => {
    list.push([ball(r, x, y, z, 1.35, 0.75, 1, 16), 0x3a4254], [ball(r * 0.82, x, y + r * 0.45, z, 1.3, 0.55, 0.95, 14), 0xeaf2ff]);
  });
  const stones = still(u, list, 'stones', { glow: 0.25 }); stones.position.copy(L(0, 0, 0)); g.add(stones);
  return { group: g, phase };
}
// one tiled roof with snow: eaves from x0 to x1, front edge at (y, z), rising back by `rise`
function roof(list, x0, x1, y, rise, zf, zb) {
  const w = x1 - x0, cx = (x0 + x1) / 2, len = Math.hypot(rise, zf - zb), a = Math.atan2(rise, zf - zb);
  const slab = (h, d, yy, zz, col, ww = w, r = 0.004) => list.push([rbox(ww, h, d, Math.min(r, h / 2.2), 1).rotateX(a).translate(cx, y + rise / 2 + yy, (zf + zb) / 2 + zz), col]);
  slab(0.016, len, 0, 0, 0x232a3c);
  slab(0.022, len * 0.78, 0.022, -0.012, 0xe8f0fc, w - 0.03, 0.01);
  for (let x = x0 + 0.014; x < x1; x += 0.034) { list.push([new THREE.CylinderGeometry(0.008, 0.008, len, 5, 1, true).rotateX(a - Math.PI / 2).translate(x, y + rise / 2 + 0.008, (zf + zb) / 2), 0x333d55], [ball(0.0095, x, y, zf, 1, 1, 0.6, 6), 0x4a5672]); }
  for (let i = 0; i < 9; i++) list.push([ball(0.016 + 0.008 * rand(i, y * 9), x0 + 0.04 + (w - 0.08) * i / 8, y + rise * 0.72, zb + (zf - zb) * 0.28, 1.8, 0.7, 1, 8), 0xf2f7ff]);
  list.push([box(w * 0.86, 0.024, 0.03, cx, y + rise + 0.008, zb, 0.01), 0x232a3c], [box(w * 0.82, 0.02, 0.034, cx, y + rise + 0.026, zb, 0.009), 0xf2f7ff]);
}
export const WINDOWS = [ // x, y (bottom), w, h
  [0.78, 0.52, 0.215, 0.17], [1.02, 0.52, 0.215, 0.17], [1.26, 0.52, 0.215, 0.17],
  [0.84, 0.79, 0.19, 0.155], [1.06, 0.79, 0.19, 0.155], [1.27, 0.79, 0.17, 0.155]];
export function inn(u) {
  const list = [], wood = 0x54362a, dark = 0x38231d, light = 0x7a5238;
  // stone footing and the porch floor
  for (let i = 0; i < 46; i++) { const c = i % 16, row = Math.floor(i / 16); list.push([box(0.052, 0.05, 0.05, 0.66 + c * 0.05 + (row % 2) * 0.022, 0.158 - row * 0.048, 0.02, 0.02), [0x4b5366, 0x5b6377, 0x424a5c][(i * 7) % 3]]); }
  list.push([box(0.84, 0.024, 0.2, 1.02, FLOOR - 0.012, 0.0), light], [box(0.84, 0.008, 0.012, 1.02, FLOOR - 0.02, 0.102), dark]);
  // ground floor: walls around the entrance (0.7..1.06) and a boarded right wing with the shoe shelf
  list.push([box(0.04, 0.27, 0.08, 0.68, 0.335, -0.06), wood], [box(0.34, 0.27, 0.08, 1.24, 0.335, -0.08), wood], [box(0.76, 0.05, 0.09, 1.04, 0.46, -0.06), wood]);
  for (const x of [0.68, 1.07, 1.415]) list.push([box(0.028, 0.29, 0.03, x, 0.342, -0.015), dark]);
  for (let i = 0; i < 8; i++) list.push([box(0.006, 0.24, 0.006, 1.11 + i * 0.04, 0.33, -0.038), dark]);
  for (const y of [0.212, 0.262, 0.312]) list.push([box(0.19, 0.008, 0.07, 1.27, y, -0.015), light]);
  for (const x of [1.175, 1.365]) list.push([box(0.01, 0.125, 0.07, x, 0.265, -0.015), light]);
  // the two upper storeys: back wall, pillars between the windows, balcony floor and railing
  for (const [x0, x1, y, h, cols] of [[0.66, 1.39, 0.49, 0.225, [0, 1, 2]], [0.73, 1.37, 0.76, 0.21, [3, 4, 5]]]) {
    list.push([box(x1 - x0, h, 0.03, (x0 + x1) / 2, y + h / 2, -0.11), wood]);
    const edges = cols.flatMap((i) => [WINDOWS[i][0] - WINDOWS[i][2] / 2, WINDOWS[i][0] + WINDOWS[i][2] / 2]);
    for (const x of [x0 + 0.008, (edges[1] + edges[2]) / 2, (edges[3] + edges[4]) / 2, x1 - 0.008]) list.push([box(0.022, h, 0.03, x, y + h / 2, -0.062), dark]);
    for (const i of cols) { const [x, wy, w, wh] = WINDOWS[i]; list.push([box(w + 0.012, 0.012, 0.024, x, wy + wh + 0.006, -0.066), dark], [box(w + 0.012, 0.022, 0.03, x, wy - 0.008, -0.068), dark]); for (const f of [-0.25, 0, 0.25]) list.push([box(0.0045, wh, 0.004, x + f * w, wy + wh / 2, -0.07), 0x6b4a36]); list.push([box(w, 0.004, 0.004, x, wy + wh * 0.62, -0.07), 0x6b4a36]); }
    list.push([box(x1 - x0 + 0.05, 0.018, 0.08, (x0 + x1) / 2, y - 0.004, -0.04), light], [box(x1 - x0 + 0.05, 0.011, 0.012, (x0 + x1) / 2, y + 0.053, 0.004), 0x8a5c3e]);
    for (let x = x0 - 0.015; x <= x1 + 0.02; x += 0.047) list.push([box(0.006, 0.05, 0.006, x, y + 0.029, 0.004), 0x8a5c3e]);
  }
  roof(list, 0.6, 1.45, 0.452, 0.052, 0.085, -0.09);
  roof(list, 0.64, 1.43, 0.715, 0.05, 0.05, -0.1);
  roof(list, 0.66, 1.44, 0.962, 0.11, 0.045, -0.12);
  return still(u, list, 'inn', { glow: 0.3, roughness: 0.85 });
}
export function bridge(u) {
  const list = [], xs = Array.from({ length: 13 }, (_, i) => 0.18 + i * 0.04), red = 0xc4382e;
  for (let i = 0; i < 12; i++) {
    const x0 = xs[i], x1 = xs[i + 1], y0 = bridgeY(x0), y1 = bridgeY(Math.min(0.615, x1)), a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0) + 0.004, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    list.push([rbox(len, 0.012, 0.11, 0.003, 1).rotateX(0.3).rotateZ(a).translate(cx, cy - 0.006, 0.02), 0x8b6a50], [rbox(len * 0.9, 0.006, 0.09, 0.002, 1).rotateX(0.3).rotateZ(a).translate(cx, cy + 0.0005, 0.02), 0xcfdcf2], [rbox(len, 0.028, 0.012, 0.004, 1).rotateZ(a).translate(cx, cy - 0.038, 0.074), red]);
  }
  for (const [z, h] of [[-0.035, 0.075], [0.08, 0.035]]) {
    list.push([tube([0.19, 0.3, 0.42, 0.53, 0.63].map((x) => [x, bridgeY(Math.min(x, 0.615)) + h - (z > 0 ? 0.018 : 0), z]), 0.008, 16), red]);
    for (const x of [0.19, 0.3, 0.41, 0.52, 0.625]) { const y = bridgeY(Math.min(x, 0.615)) - (z > 0 ? 0.034 : 0); list.push([box(0.016, h + 0.022, 0.016, x, y + h / 2 + 0.004, z), red], [ball(0.012, x, y + h + 0.022, z, 1, 1.1, 1, 10), 0x2b2630]); }
  }
  for (const x of [0.26, 0.56]) list.push([box(0.028, 0.16, 0.028, x, 0.075, 0.03, 0.008), 0x8d2a26]);
  list.push([ball(0.07, 0.17, 0.085, 0.0, 1.2, 1.2, 1, 18), 0x3a4254], [ball(0.062, 0.17, 0.14, 0.0, 1.25, 0.5, 1, 16), 0xeaf2ff]);
  return still(u, list, 'bridge', { glow: 0.35 });
}
export function stoneLanterns(u, spots) {                      // one mesh of stone, one of flames; spots: [x, y, z] of each foot
  const g = new THREE.Group(); g.name = 'stone-lanterns';
  const stone = 0x7d879b, list = [], fire = [];
  for (const [x, y, z] of spots) {
    for (const [geo, col] of [[lathe([[0.001, 0], [0.032, 0], [0.03, 0.015], [0.014, 0.022], [0.012, 0.065], [0.03, 0.074], [0.03, 0.084], [0.001, 0.084]], 1, 14), stone],
      ...[-0.02, 0.02].map((dx) => [box(0.008, 0.038, 0.04, dx, 0.103, 0), stone]), [lathe([[0.001, 0.12], [0.046, 0.122], [0.036, 0.135], [0.012, 0.148], [0.001, 0.15]], 1, 14), stone],
      [ball(0.028, 0, 0.142, 0, 1.3, 0.45, 1.2, 12), 0xf0f6ff], [ball(0.01, 0, 0.158, 0, 1, 1.2, 1, 8), stone]]) list.push([geo.translate(x, y, z), col]);
    fire.push([ball(0.017, x, y + 0.103, z, 1, 1, 1, 10), 0xffc257]);
  }
  g.add(still(u, list, 'lantern-stone'), still(u, fire, 'flames', { glow: 1 }));
  return g;
}
// the landlady: kneeling, faces +x of her own group; torso bends at the hips; origin on the floor
export function landlady(u) {
  const g = new THREE.Group(); g.name = 'landlady';
  const kimono = 0x8e4f9c;
  g.add(still(u, [[ball(0.05, -0.012, 0.026, 0, 1.35, 0.55, 1, 20), kimono], [ball(0.016, -0.068, 0.014, 0.018, 1.3, 0.75, 1, 10), 0xf4f0e6]], 'folded-legs', { glow: 0.45 }));
  const torso = new THREE.Group(); torso.position.y = 0.035 * u; g.add(torso);
  torso.add(still(u, [[lathe([[0.001, -0.012], [0.038, 0], [0.033, 0.05], [0.036, 0.075], [0.024, 0.1], [0.008, 0.11], [0.001, 0.11]], 0.85, 20), kimono],
    [lathe([[0.034, 0.028], [0.0355, 0.032], [0.0355, 0.058], [0.034, 0.062]], 0.9, 20), 0xf2c04a], [tube([[0.02, 0.104, -0.016], [0.033, 0.075, 0], [0.02, 0.104, 0.016]], 0.005, 12), 0xfbf6ea],
    [ball(0.012, -0.036, 0.046, 0, 0.8, 1.2, 1.6, 12), 0xf2c04a]], 'torso', { glow: 0.45 }));
  const head = new THREE.Group(); head.position.y = 0.148 * u; torso.add(head);
  head.add(still(u, [[ball(0.041, 0, 0, 0, 1, 1.02, 0.96, 24), 0xf5cfae], [ball(0.043, -0.01, 0.009, 0, 1, 1, 1, 22), 0x241a1c], [ball(0.022, -0.042, 0.035, 0, 1, 0.9, 1.1, 16), 0x241a1c], [ball(0.006, -0.043, 0.055, 0.012, 1, 1, 1, 8), 0xd8423a],
    ...[-0.015, 0.015].map((z) => [ball(0.0048, 0.038, -0.002, z, 0.6, 1.2, 1, 8), 0x1c1416]), ...[-0.023, 0.023].map((z) => [ball(0.007, 0.033, -0.014, z, 0.5, 0.7, 1, 8), 0xf0958a])], 'head', { glow: 0.45 }));
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(0, 0.085 * u, s * 0.033 * u); torso.add(a);
    a.add(still(u, [[tube([[0, 0, 0], [0.006, -0.045, s * 0.008], [0.03, -0.078, 0]], 0.014, 16), kimono], [ball(0.017, 0.008, -0.05, s * 0.007, 1.1, 1.3, 0.6, 12), kimono], [ball(0.011, 0.038, -0.088, 0, 1.3, 0.7, 1, 10), 0xf5cfae]], 'arm', { glow: 0.45 }));
    return a;
  });
  return { group: g, bow(k) { torso.rotation.z = -0.8 * k; head.rotation.z = 0.35 * k; for (const a of arms) a.rotation.z = 0.8 * k; } };
}
// silhouettes behind the paper, unit space, origin at the window's bottom middle
export function shadowFigure(u, kind) {
  const g = new THREE.Group(); g.name = 'shadow-' + kind;
  const m = flat(0x4a2418, { transparent: true });
  const mesh = (parent, list, name) => { for (const geo of list) { const o = new THREE.Mesh(geo.scale(u, u, u), m); o.name = name; parent.add(o); } };
  const dot = (r, x, y, sx = 1, sy = 1) => new THREE.CircleGeometry(r, 16).scale(sx, sy, 1).translate(x, y, 0);
  const bar = (x0, y0, x1, y1, w) => new THREE.PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), w).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const head = (x, y) => [dot(0.024, x, y), dot(0.013, x - 0.018, y + 0.017)];
  const moving = new THREE.Group(); g.add(moving);
  if (kind === 'bed') {
    mesh(g, [dot(0.095, 0, 0.012, 1, 0.14), dot(0.028, 0.055, 0.028, 1, 0.55)], 'bedding');
    mesh(g, [dot(0.035, -0.055, 0.028, 0.9, 1)], 'legs');
    moving.position.set(-0.052 * u, 0.04 * u, 0);
    mesh(moving, [bar(0, 0, 0.012, 0.055, 0.035), ...head(0.022, 0.083), bar(0.01, 0.045, 0.062, 0.035, 0.012), dot(0.048, 0.095, 0.03, 1.1, 0.33)], 'body');
  } else if (kind === 'tray') {
    g.add(moving);
    const s = new THREE.Shape(); s.moveTo(-0.033, 0); s.lineTo(0.033, 0); s.lineTo(0.018, 0.08); s.lineTo(-0.016, 0.08);
    mesh(moving, [new THREE.ShapeGeometry(s), dot(0.022, 0, 0.078), ...head(0, 0.117), bar(0, 0.078, 0.052, 0.062, 0.012), bar(0.025, 0.069, 0.085, 0.069, 0.008), dot(0.012, 0.047, 0.078, 1, 0.8), dot(0.01, 0.073, 0.081, 0.8, 1.1)], 'carrier');
  } else {
    mesh(g, [dot(0.045, -0.035, 0.018, 1, 0.55), dot(0.03, -0.038, 0.05, 0.85, 1.2), ...head(-0.028, 0.104), bar(0.03, 0.022, 0.085, 0.022, 0.008), bar(0.04, 0, 0.042, 0.022, 0.007), bar(0.078, 0, 0.076, 0.022, 0.007), dot(0.012, 0.058, 0.033, 1, 0.85), bar(-0.038, 0.066, -0.005, 0.068, 0.012)], 'sitter');
    moving.position.set(-0.002 * u, 0.072 * u, 0);
    mesh(moving, [dot(0.021, 0.022, 0, 1.15, 0.9), bar(0.035, 0.002, 0.062, 0.017, 0.007), dot(0.006, 0.02, 0.021)], 'teapot');
    const stream = new THREE.Mesh(bar(0.06, 0.082, 0.059, 0.04, 0.004).scale(u, u, u), m); stream.name = 'tea'; g.add(stream); g.userData.stream = stream;
  }
  return { group: g, moving, material: m, stream: g.userData.stream };
}
