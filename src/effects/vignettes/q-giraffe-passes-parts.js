// Props of q-giraffe-passes (通る): kitchen wall with a window, curtains, flower box, table things, cat, giraffe.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, pillow, tube, sheet, lathe, lerp } from './toy-people-kit.js';
import { rbox, mat, solid } from './scene-kit.js';

export const WIN = { x0: 0.34, x1: 1.26, y0: 0.34, y1: 1.08 };
const rnd = (i, k) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); };

export function wall(u) {
  const g = new THREE.Group(); g.name = 'kitchen';
  const { x0, x1, y0, y1 } = WIN, m = mat.plaster(u, 0x4f7f7c), z = -0.1;
  const slab = (a, b, c, d) => rbox(b - a, d - c, 0.04, 0.005).translate((a + b) / 2, (c + d) / 2, z);
  g.add(solid(u, m, 'wall', slab(0.16, x0, 0, 1.15), slab(x1, 1.44, 0, 1.15), slab(x0, x1, 0, y0), slab(x0, x1, y1, 1.15)));
  const white = [];
  const bar = (a, b, c, d, dz = 0.02, t = 0.05) => white.push(rbox(b - a, d - c, t, 0.007).translate((a + b) / 2, (c + d) / 2, z + dz));
  bar(x0 - 0.03, x0 + 0.012, y0, y1); bar(x1 - 0.012, x1 + 0.03, y0, y1); bar(x0 - 0.03, x1 + 0.03, y1 - 0.012, y1 + 0.032);
  g.add(solid(u, mat.china(0xf1ece0), 'window-frame', ...white));
  g.add(solid(u, mat.wood(u, 0xb98552), 'sill', rbox(x1 - x0 + 0.1, 0.028, 0.13, 0.01).translate((x0 + x1) / 2, y0 - 0.01, -0.055)));
  const tiles = [];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) tiles.push([rbox(0.074, 0.074, 0.008, 0.003).translate(0.205 + i * 0.079, 0.215 + j * 0.079 - 0.03, -0.077), (i + j) % 2 ? 0xe9e2d0 : 0xd8d4c4]);
  g.add(still(u, tiles, 'tiles', { glow: 0.2 }));
  g.add(solid(u, mat.wood(u, 0x8a5a34), 'floor', rbox(1.28, 0.03, 0.42, 0.006).translate(0.8, -0.018, 0.1)));
  return g;
}
// what is outside: a sky sheet, roofs, plane-tree tops; all behind the window only
export function outside(u) {
  const g = new THREE.Group(); g.name = 'outside';
  const sky = sheet(1, 14, (s, t) => [lerp(0.27, 1.3, s), lerp(0.28, 1.1, t), -0.42]), col = [];
  const low = new THREE.Color(0xfbe6c4), high = new THREE.Color(0x7fbbe4), c = new THREE.Color();
  for (let i = 0; i <= 1; i++) for (let j = 0; j <= 14; j++) { c.copy(low).lerp(high, Math.min(1, j / 11)); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sky.scale(u, u, u);
  const s = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); s.name = 'sky-out'; g.add(s);
  const list = [];
  const house = (x, w, h, roof, wallC) => {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.02, 0); sh.lineTo(0, w * 0.32); sh.lineTo(w / 2 + 0.02, 0); sh.closePath();
    list.push([rbox(w, h - 0.3, 0.02, 0.004).translate(x, (h + 0.3) / 2, -0.38), wallC], [G.slab(sh, 0.02, 0.006).translate(x, h, -0.37), roof],
      [rbox(0.025, 0.06, 0.02, 0.004).translate(x + w * 0.22, h + w * 0.2, -0.38), 0x8a5648], [rbox(0.035, 0.035, 0.01, 0.003).translate(x - w * 0.15, h - 0.03, -0.362), 0x6f94ac], [rbox(0.035, 0.035, 0.01, 0.003).translate(x + w * 0.2, h - 0.03, -0.362), 0x6f94ac]);
  };
  house(0.47, 0.22, 0.58, 0xc0624a, 0xf2dcb8); house(0.72, 0.2, 0.5, 0x6c7f94, 0xe8c9a4); house(1.06, 0.26, 0.6, 0xb05844, 0xf4e6cc);
  for (let i = 0; i < 90; i++) {
    const c2 = i % 3, cx = [0.61, 0.89, 1.2][c2], a = rnd(i, 1) * 6.283, r = Math.sqrt(rnd(i, 2));
    list.push([ball(0.026 + rnd(i, 3) * 0.018, cx + Math.cos(a) * r * 0.1, [0.53, 0.5, 0.56][c2] + Math.sin(a) * r * 0.06, -0.33 + rnd(i, 4) * 0.02, 1, 0.85, 0.6, 9), [0x6f9a4c, 0x83ac58, 0x5c8844][(i * 7) % 3]]);
  }
  g.add(still(u, list, 'roofs', { glow: 0.35 }));
  return g;
}
// a thin curtain with folds, swaying in its lower part (side: -1 left, 1 right)
export function curtain(u, side) {
  const { x0, x1, y0, y1 } = WIN, edge = side < 0 ? x0 : x1;
  const geo = sheet(24, 12, (s, t) => {
    const w = 0.135 * (1 - 0.45 * Math.sin(Math.PI * Math.min(1, (1 - t) * 1.5)) );
    return [edge - side * s * w, lerp(y0 + 0.01, y1 - 0.005, t), -0.055 + 0.012 * Math.sin(s * 22)];
  }).scale(u, u, u);
  const U = { ph: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff0d8, emissiveIntensity: 0.25, transparent: true, opacity: 0.78, side: THREE.DoubleSide, roughness: 0.9 });
  m.onBeforeCompile = (s) => {
    s.uniforms.ph = U.ph; s.uniforms.uu = { value: u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float ph, uu;').replace('#include <begin_vertex>',
      `#include <begin_vertex>\n{ float d = 1. - (transformed.y / uu - ${y0.toFixed(2)}) / ${(y1 - y0).toFixed(2)}; transformed.z += uu * .016 * d * sin(ph * 12.566 + transformed.x / uu * 30.); transformed.x += uu * .012 * d * sin(ph * 6.283 + ${side.toFixed(1)}); }`);
  };
  m.customProgramCacheKey = () => `curtain${side}`;
  const c = new THREE.Mesh(geo, m); c.name = 'curtain'; c.userData.set = (p) => { U.ph.value = p; };
  return c;
}
// one geranium head: a cluster of round five-petal flowers
export function bloom(u, name = 'bloom') {
  const list = [[tube([[0, -0.07, 0], [0.004, -0.035, 0], [0, 0, 0]], 0.0045, 8), 0x4c7a3a]];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = i ? 0.012 + 0.012 * (i > 4) : 0, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.75, z = 0.018 - r * 0.5;
    for (let j = 0; j < 5; j++) { const b = j * 1.2566 + i; list.push([ball(0.0085, x + Math.cos(b) * 0.0075, y + Math.sin(b) * 0.0075, z, 1, 1, 0.45, 8), i % 3 ? 0xe0252c : 0xf03c34]); }
    list.push([ball(0.0032, x, y, z + 0.005, 1, 1, 1, 6), 0xffd060]);
  }
  return still(u, list, name, { glow: 0.4 });
}
export function flowerBox(u, spots) {
  const list = [[pillow(0.62, 0.075, 0.07, 0.2).translate(0.72, 0.357, -0.14), 0x9a5034], [rbox(0.64, 0.016, 0.08, 0.006).translate(0.72, 0.392, -0.14), 0xb06040]];
  for (let i = 0; i < 46; i++) { const x = 0.43 + i * 0.0128 + rnd(i, 1) * 0.01; list.push([ball(0.022, x, 0.405 + rnd(i, 2) * 0.028, -0.135 + rnd(i, 3) * 0.02, 1, 0.7, 0.35, 10), rnd(i, 4) > 0.5 ? 0x4c8a40 : 0x3a7034]); }
  const g = new THREE.Group(); g.name = 'flower-box';
  g.add(still(u, list, 'box', { glow: 0.3 }));
  for (const [x, y] of spots) { const b = bloom(u); b.position.set(x * u, y * u, -0.125 * u); g.add(b); }
  return g;
}
export function breakfast(u) {
  const g = new THREE.Group(); g.name = 'breakfast';
  g.add(solid(u, mat.wood(u, 0xc08a52), 'table-top', rbox(0.64, 0.028, 0.24, 0.01).translate(0, -0.014, 0)));
  const list = [];
  for (const x of [-0.27, 0.27]) list.push([G.cyl(0.018, 0.013, 0.2, x, -0.128, 0.07, 0, 0, 0, 12), 0x8a5a30]);
  // cup on a saucer, egg in its cup, plate
  list.push([lathe([[0, 0], [0.06, 0.002], [0.072, 0.014], [0.064, 0.015], [0, 0.008]]).translate(0.04, 0, 0.02), 0xf4f0e8], [lathe([[0, 0.01], [0.03, 0.012], [0.043, 0.04], [0.045, 0.085], [0.04, 0.086], [0.037, 0.04], [0, 0.03]]).translate(0.04, 0, 0.02), 0xf4f0e8],
    [ball(0.038, 0.04, 0.076, 0.02, 1, 0.12, 1, 20), 0x5a3018], [tube([[0.08, 0.07, 0.02], [0.108, 0.062, 0.02], [0.1, 0.035, 0.02], [0.075, 0.028, 0.02]], 0.008, 16), 0xf4f0e8], [G.torus(0.0445, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0.04, 0.07, 0.02), 0x3a68a8]);
  list.push([lathe([[0, 0], [0.03, 0.002], [0.012, 0.016], [0.012, 0.028], [0.03, 0.05], [0.026, 0.052], [0, 0.035]]).translate(0.19, 0, 0.04), 0x3a68a8], [ball(0.027, 0.19, 0.068, 0.04, 1, 1.3, 1, 24), 0xf6dcb8]);
  // toaster
  list.push([pillow(0.17, 0.11, 0.09, 0.35).translate(-0.17, 0.062, 0), 0xc8ccd4], [rbox(0.11, 0.008, 0.03, 0.003).translate(-0.17, 0.117, 0), 0x22222a], [rbox(0.15, 0.016, 0.085, 0.006).translate(-0.17, 0.008, 0), 0x33333c],
    [rbox(0.014, 0.022, 0.03, 0.006).translate(-0.078, 0.07, 0.01), 0x22222a]);
  g.add(still(u, list, 'table-things', { glow: 0.3 }));
  const s = new THREE.Shape(); s.moveTo(-0.045, -0.045); s.lineTo(0.045, -0.045); s.lineTo(0.045, 0.02); s.bezierCurveTo(0.07, 0.06, 0.01, 0.062, 0, 0.048); s.bezierCurveTo(-0.01, 0.062, -0.07, 0.06, -0.045, 0.02); s.closePath();
  const toast = still(u, [[G.slab(s, 0.012, 0.004), 0xb87830], [G.slab(s, 0.012, 0.002).scale(0.82, 0.82, 1).translate(0, 0.001, 0.005), 0xf4d08c]], 'toast', { glow: 0.3 });
  g.add(toast);
  return { group: g, toast };
}
// a black cat sitting side-on, looking out; .head turns, .tail hangs
export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat'; const K = 0x16141c, D = 0x221e2a;
  g.add(still(u, [[lathe([[0, 0], [0.062, 0.005], [0.07, 0.045], [0.052, 0.1], [0.034, 0.14], [0.02, 0.165], [0, 0.168]]), K], [ball(0.042, 0.04, 0.035, 0, 1.1, 0.95, 1.35, 20), K],
    [tube([[-0.02, 0.1, 0.028], [-0.03, 0.05, 0.05], [-0.032, 0.008, 0.062]], 0.013, 16), D], [ball(0.016, -0.034, 0.011, 0.066, 1.2, 0.75, 1.1, 12), D], [ball(0.016, 0.03, 0.011, 0.066, 1.2, 0.75, 1.1, 12), D]], 'cat-body', { glow: 0.15, roughness: 0.55 }));
  const head = new THREE.Group(); head.name = 'cat-head'; head.position.set(0, 0.19 * u, 0); g.add(head);
  const ear = (s) => new THREE.ConeGeometry(0.022, 0.05, 20, 4).scale(1, 1, 0.6).rotateZ(-s * 0.3).translate(s * 0.033, 0.052, 0);
  const list = [[ball(0.052, 0, 0, 0, 1.08, 0.94, 0.98, 28), K], [ear(1), K], [ear(-1), K], [ear(1).scale(0.55, 0.6, 0.5).translate(0.015, 0.022, 0.011), 0x8a5060], [ear(-1).scale(0.55, 0.6, 0.5).translate(-0.015, 0.022, 0.011), 0x8a5060],
    [ball(0.022, 0, -0.018, 0.04, 1.3, 0.8, 0.9, 14), D], [ball(0.0058, 0, -0.01, 0.062, 1.2, 0.8, 0.8, 8), 0xc87888]];
  for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) list.push([tube([[s * 0.015, -0.018, 0.055], [s * 0.05, -0.016 + j * 0.008, 0.05], [s * 0.085, -0.022 + j * 0.016, 0.035]], 0.0008, 8), 0xd8d4e0]);
  head.add(still(u, list, 'cat-face', { glow: 0.15, roughness: 0.55 }));
  const eyes = new THREE.Group(); eyes.name = 'cat-eyes'; eyes.position.set(0, 0.006 * u, 0); head.add(eyes);
  eyes.add(still(u, [-1, 1].flatMap((s) => [[ball(0.013, s * 0.022, 0, 0.044, 1, 1, 0.55, 16), 0xc8e040], [ball(0.009, s * 0.022, 0, 0.0495, 0.32, 1.05, 0.35, 10), 0x101008], [ball(0.0026, s * 0.022 + 0.004, 0.004, 0.0525, 1, 1, 1, 6), 0xffffff]]), 'cat-eye', { glow: 0.8 }));
  const tail = new THREE.Group(); tail.name = 'cat-tail'; tail.position.set(-0.055 * u, 0.02 * u, 0.02 * u); g.add(tail);
  tail.add(still(u, [[tube([[0, 0, 0], [-0.045, -0.002, 0.03], [-0.06, -0.05, 0.05], [-0.05, -0.11, 0.055], [-0.065, -0.145, 0.055]], 0.014, 32), K], [ball(0.014, -0.065, -0.145, 0.055, 1, 1, 1, 10), K]], 'cat-tail-still', { glow: 0.15, roughness: 0.55 }));
  g.userData = { head, eyes, tail };
  return g;
}

// ---- the giraffe ----
// patched or plain hide; whatever lies outside the window opening is not drawn
function hide(u, root, color, patches) {
  const U = { uInv: { value: new THREE.Matrix4() } };
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.22, roughness: 0.82, vertexColors: !patches && color === 0xffffff });
  if (m.vertexColors) m.emissive.set(0x2a2018);
  m.onBeforeCompile = (s) => {
    s.uniforms.uInv = U.uInv; s.uniforms.uu = { value: u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv; uniform float uu; varying vec3 vWin, vHide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWin = (uInv * modelMatrix * vec4(transformed, 1.)).xyz / uu; vHide = position / uu;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWin, vHide; float tone = 0.;
      vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nif (vWin.x < ${(WIN.x0 + 0.005).toFixed(3)} || vWin.x > ${(WIN.x1 - 0.005).toFixed(3)} || vWin.y < ${(WIN.y0 - 0.01).toFixed(3)}) discard;
      ${patches ? `{ vec3 p = vHide * 19.; vec3 i = floor(p), f = fract(p); float a = 8., b = 8., id = 0.;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), h = h3(i + o), r = o + .15 + .7 * h - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h.x; } else b = min(b, d); }
        float k = smoothstep(.1, .2, sqrt(b) - sqrt(a)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.23, .075, .018) * (.8 + .5 * id), k); tone = k; }` : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb * .22, tone);');
  };
  m.customProgramCacheKey = () => `giraffe-${patches ? 'patch' : 'plain'}-${color}`;
  m.userData.before = () => U.uInv.value.copy(root.matrixWorld).invert();
  return m;
}
const clipped = (mesh) => { mesh.onBeforeRender = mesh.material.userData.before; mesh.frustumCulled = false; return mesh; };
// a round tube whose radius changes along a curve
function taper(pts, r0, r1, n = 60, m = 28, flat = 0.85) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), F = c.computeFrenetFrames(n, false);
  return sheet(n, m, (s, t) => {
    const i = Math.round(s * n), p = c.getPointAt(s), r = lerp(r0, r1, Math.sin(s * Math.PI / 2)), a = t * Math.PI * 2, N = F.normals[i], B = F.binormals[i];
    return [p.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r * flat];
  });
}
const colored = (u, mt, list, name) => { const m = still(u, list, name); m.material.dispose(); m.material = mt; return clipped(m); };
export const NECK_TOP = [0.19, 0.5, 0];
export function giraffe(u, root) {
  const patch = hide(u, root, 0xeab45c, true), flat = hide(u, root, 0xffffff, false);
  const neck = new THREE.Group(); neck.name = 'neck'; const head = new THREE.Group(); head.name = 'giraffe-head'; head.rotation.order = 'YXZ';
  const pts = [[-0.1, -0.28, 0], [-0.03, -0.03, 0], [0.07, 0.22, 0], NECK_TOP];
  neck.add(clipped(solid(u, patch, 'neck-hide', taper(pts, 0.14, 0.05))));
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), mane = [];
  for (let i = 0; i < 46; i++) {
    const s = 0.08 + i * 0.02, p = curve.getPointAt(s), t = curve.getTangentAt(s), r = lerp(0.14, 0.05, Math.sin(s * Math.PI / 2));
    const x = p.x - t.y * (r + 0.006), y = p.y + t.x * (r + 0.006);
    mane.push([ball(0.014, 0, 0, 0, 1.6, 0.65, 0.6, 8).rotateZ(Math.atan2(t.x, -t.y) + 0.5).translate(x, y, 0), 0x6a3414]);
  }
  neck.add(colored(u, flat, mane, 'mane'));
  head.position.set(...NECK_TOP.map((v) => v * u)); neck.add(head);
  head.add(clipped(solid(u, patch, 'head-hide', new THREE.SphereGeometry(0.076, 36, 24).scale(1.12, 1, 0.9).translate(0.015, 0.035, 0), taper([[0.03, 0.035, 0], [0.11, 0.012, 0], [0.18, -0.018, 0]], 0.064, 0.042, 20, 28, 0.95))));
  const CREAM = 0xf2dcae, DARK = 0x2a1408, list = [];
  list.push([ball(0.049, 0.18, -0.02, 0, 1.15, 0.92, 1, 24), CREAM], [ball(0.036, 0.165, -0.052, 0, 1.4, 0.55, 0.95, 18), 0xd8b888], [tube([[0.13, -0.046, 0.038], [0.18, -0.042, 0.047], [0.222, -0.036, 0.026]], 0.0035, 16), DARK]);
  for (const s of [-1, 1]) {
    list.push([ball(0.008, 0.212, 0.002, s * 0.027, 1.3, 0.8, 0.8, 10), DARK]);
    list.push([ball(0.028, 0.04, 0.052, s * 0.058, 1, 1, 0.55, 20), 0xfaf2e0], [ball(0.019, 0.046, 0.05, s * 0.071, 1, 1.1, 0.4, 16), 0x1c0e08], [ball(0.0055, 0.052, 0.058, s * 0.08, 1, 1, 0.6, 8), 0xffffff],
      [tube([[0.01, 0.07, s * 0.06], [0.04, 0.084, s * 0.074], [0.072, 0.066, s * 0.062]], 0.0085, 16), 0xc88c40]);
    for (let j = 0; j < 5; j++) { const x = 0.022 + j * 0.011, y = 0.076 + Math.sin((j + 0.6) / 5 * Math.PI) * 0.006; list.push([tube([[x, y, s * 0.074], [x + 0.008 + j * 0.002, y + 0.008, s * 0.09], [x + 0.02 + j * 0.003, y + 0.006, s * 0.097]], 0.0022, 8), DARK]); }
    list.push([tube([[-0.005, 0.09, s * 0.03], [-0.02, 0.15, s * 0.042], [-0.025, 0.18, s * 0.046]], 0.0115, 12), 0xd89c48], [ball(0.021, -0.026, 0.186, s * 0.047, 1, 0.95, 1, 16), 0x3a1c0c]);
    list.push([ball(0.045, 0, 0, 0, 1, 0.38, 0.22, 16).rotateY(s * 0.3).rotateZ(-0.45).translate(-0.078, 0.07, s * 0.075), 0xe0a850], [ball(0.03, 0, 0, 0, 1, 0.38, 0.22, 12).rotateY(s * 0.3).rotateZ(-0.45).translate(-0.078, 0.07, s * 0.075 + 0.007), 0xf4dcc0]);
  }
  head.add(colored(u, flat, list, 'face'));
  // the small one: top of the head, ears, horns, eyes, a bit of neck
  const small = new THREE.Group(); small.name = 'little-giraffe';
  small.add(clipped(solid(u, patch, 'little-hide', new THREE.SphereGeometry(0.062, 28, 20).scale(1.05, 1, 0.9), new THREE.CylinderGeometry(0.03, 0.042, 0.18, 20).translate(-0.015, -0.11, 0))));
  const sm = [[ball(0.037, 0.055, -0.022, 0.012, 1.15, 0.9, 1, 18), CREAM], [ball(0.005, 0.092, -0.012, 0.032, 1, 1, 1, 8), DARK]];
  for (const s of [-1, 1]) sm.push([tube([[s * 0.022, 0.05, 0], [s * 0.032, 0.105, 0]], 0.009, 8), 0xd89c48], [ball(0.018, s * 0.033, 0.11, 0, 1, 1, 1, 12), 0x3a1c0c],
    [ball(0.04, 0, 0, 0, 1, 0.42, 0.25, 14).rotateZ(s * 0.35).translate(s * 0.082, 0.035, 0), 0xe0a850]);
  for (const x of [0.0, 0.048]) sm.push([ball(0.014, x, 0.012, 0.053, 1, 1.15, 0.5, 14), 0x1c0e08], [ball(0.004, x + 0.004, 0.018, 0.061, 1, 1, 1, 8), 0xffffff]);
  small.add(colored(u, flat, sm, 'little-face'));
  return { neck, head, small };
}
export function tongue(u, root) {
  const m = hide(u, root, 0x6a4868, false), g = new THREE.Group(); g.name = 'tongue';
  g.add(clipped(solid(u, m, 'tongue-mesh', new THREE.CapsuleGeometry(0.012, 1, 4, 12).scale(1, 1 / 1.024, 1).translate(0, 0.5, 0))));
  return g;
}
