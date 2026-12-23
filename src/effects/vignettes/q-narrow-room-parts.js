// Props of the narrowing study: papered back wall and floor (cut off where the side walls stand), the two thick walls,
// the armchair, the floor lamp, the side table and the open book. Built in unit space (u = 1).
import * as THREE from 'three';
import { glow, mat, rbox, solid, shadow } from './scene-kit.js';

export const BACK = -0.32, FRONT = 0.2, FLARE = 0.045, RAKE = 0.24, THICK = 0.075, TALL = 1.08;
export const flare = (z, s = 1) => (s < 0 ? 0.16 : FLARE) * (z - BACK) / (FRONT - BACK);   // the camera stands left: the left wall opens more
export const floorY = (z) => 0.012 + (FRONT - z) * RAKE;                                        // a raked stage floor, so that its boards are seen
const rake = (geo, top = TALL) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < top - 0.1) p.setY(i, p.getY(i) + (FRONT - p.getZ(i)) * RAKE); return geo; };
const G = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
const cyl = (rt, rb, h, x, y, z, seg = 28, open = false) => G(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), x, y, z);

// wallpaper and floorboards drawn by the shader, from the place on the thing
const PAPER = `if (vAt.y < ${(0.01).toFixed(3)} + (${FRONT.toFixed(3)} - vAt.z) * ${RAKE.toFixed(3)}) discard;   // no paper below the raked floor
  float s = vAt.ACROSS, y = vAt.y; vec2 c = vec2(s / .11, y / .13); c.x += .5 * mod(floor(c.y), 2.);
  vec2 f = fract(c) - .5; float d = abs(f.x) * 1.5 + abs(f.y); float motif = 1. - smoothstep(.26, .30, abs(d - .36) + .2);
  float dot_ = 1. - smoothstep(.07, .09, length(f)); float stripe = smoothstep(.44, .46, abs(fract(s / .055) - .5));
  diffuseColor.rgb *= 1. + .42 * max(motif, dot_) + .09 * stripe;`;
const BOARDS = `float i = floor(vAt.x / .09); float h = fract(sin(i * 91.7) * 4375.5); float seam = 1. - smoothstep(.0015, .004, abs(fract(vAt.x / .09) - .5) * .09 - .0005 < .0 ? 1. : (.5 - abs(fract(vAt.x / .09) - .5)) * .09);
  float grain = sin(vAt.x * 330. + sin(vAt.z * 17. + h * 20.) * 4.) * .5 + .5; float end = step(.996, fract(vAt.z * 1.9 + h));
  diffuseColor.rgb *= (.82 + .34 * h) * (1. - .16 * grain) * (1. - .45 * max(seam, end));`;
function patterned(u, color, body, cut, light) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, emissive: color, emissiveIntensity: light });
  const U = { uU: { value: 1 / u }, uL: { value: -9 }, uR: { value: 9 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uL, uR;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${cut ? `{ float e = (vAt.z - (${BACK.toFixed(3)})) / ${(FRONT - BACK).toFixed(3)}; if (vAt.x < uL - 0.16 * e || vAt.x > uR + ${FLARE.toFixed(3)} * e) discard; }\n` : ''}{ ${body} }`);
  };
  m.customProgramCacheKey = () => `narrow-${cut}-${body.length}`; m.userData.U = U; return m;
}

// the back wall and floor in plan x (0 = the word's right edge); uL / uR cut them at the side walls
export function stageSet(u) {
  const paper = patterned(u, 0x4d7a62, PAPER.replace('ACROSS', 'x'), true, 0.3);
  const boards = patterned(u, 0x9a6234, BOARDS, true, 0.22);
  const skirt = patterned(u, 0xe8dcc0, '', true, 0.2);
  const group = new THREE.Group(); group.name = 'stage';
  group.add(solid(u, paper, 'back', G(new THREE.PlaneGeometry(1.7, TALL), 0.8, TALL / 2, BACK)),
    solid(u, boards, 'floor', rake(G(new THREE.PlaneGeometry(1.7, FRONT - BACK).rotateX(-Math.PI / 2), 0.8, 0.012, (BACK + FRONT) / 2))),
    solid(u, skirt, 'skirting', G(rbox(1.7, 0.055, 0.016), 0.8, 0.04 + floorY(BACK), BACK + 0.008), G(rbox(1.7, 0.02, 0.02), 0.8, TALL - 0.02, BACK + 0.01)));
  // a framed landscape above the chair
  const P = (g, x, y, z) => G(g, 0.845 + x, 0.86 + y, BACK + z);
  group.add(solid(u, mat.metal(0xc9a14c), 'frame', P(rbox(0.21, 0.018, 0.022), 0, 0.084, 0.012), P(rbox(0.21, 0.018, 0.022), 0, -0.084, 0.012), P(rbox(0.018, 0.168, 0.022), -0.096, 0, 0.012), P(rbox(0.018, 0.168, 0.022), 0.096, 0, 0.012)),
    solid(u, mat.china(0xd9e6ee), 'canvas-sky', P(new THREE.PlaneGeometry(0.18, 0.155), 0, 0, 0.006)),
    solid(u, mat.china(0x3f7a4a), 'canvas-hills', P(new THREE.CircleGeometry(0.075, 24, 0, Math.PI).scale(1, 0.75, 1), -0.014, -0.076, 0.008), P(new THREE.CircleGeometry(0.048, 24, 0, Math.PI), 0.042, -0.076, 0.01)),
    solid(u, mat.china(0xf0a038), 'canvas-sun', P(new THREE.CircleGeometry(0.02, 20), 0.043, 0.032, 0.008)));
  return { group, cut(l, r) { for (const m of [paper, boards, skirt]) { m.userData.U.uL.value = l; m.userData.U.uR.value = r; } } };
}

// a thick wall; s = -1 left, +1 right; its inner face is at x = 0 (at the back), flaring outward toward the viewer
export function sideWall(u, s) {
  const d = FRONT - BACK, mid = (FRONT + BACK) / 2, g = new THREE.Group(); g.name = s < 0 ? 'wall-left' : 'wall-right';
  const shear = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + s * flare(p.getZ(i), s)); geo.computeVertexNormals(); return geo; };
  const paper = patterned(u, 0x6c9a7c, PAPER.replace('ACROSS', 'z'), false, 0.42);
  g.add(solid(u, mat.plaster(u, 0x8a7a68, { light: 0.16 }), 'core', shear(rake(G(new THREE.BoxGeometry(THICK, TALL, d, 1, 1, 4), s * THICK / 2, TALL / 2, mid)))),
    solid(u, paper, 'inner', shear(G(new THREE.PlaneGeometry(d, TALL, 4, 1).rotateY(-s * Math.PI / 2), -s * 0.002, TALL / 2, mid))),
    solid(u, mat.china(0xf1e6cc), 'trim', shear(rake(G(rbox(0.022, 0.075, d), -s * 0.009, 0.042, mid))), shear(G(rbox(0.02, 0.03, d), -s * 0.008, TALL - 0.015, mid)),
      G(rbox(THICK + 0.024, 0.075, 0.022), s * (THICK / 2 - 0.009 + flare(FRONT, s)), 0.042, FRONT + 0.006), G(rbox(THICK + 0.024, 0.032, 0.022), s * (THICK / 2 - 0.008 + flare(FRONT, s)), TALL, FRONT + 0.006),
      G(rbox(0.012, TALL, 0.012), s * (0.002 + flare(FRONT, s)), TALL / 2, FRONT + 0.002)));
  return g;
}

// a wing armchair 0.46 wide, seat top at 0.135
export function armchair(u) {
  const g = new THREE.Group(); g.name = 'armchair';
  const cloth = mat.cloth(u, 0xa8452e, { light: 0.24 }), arms = [];
  for (const s of [-1, 1]) arms.push(G(rbox(0.075, 0.2, 0.25, 0.028), s * 0.187, 0.14, -0.005),
    G(new THREE.CylinderGeometry(0.046, 0.046, 0.255, 24).rotateX(Math.PI / 2), s * 0.184, 0.245, -0.003),
    G(new THREE.SphereGeometry(0.046, 24, 14).scale(1, 1, 0.35), s * 0.184, 0.245, 0.124));
  g.add(solid(u, cloth, 'frame', ...arms, G(rbox(0.34, 0.085, 0.24, 0.02), 0, 0.075, -0.015), G(rbox(0.37, 0.4, 0.08, 0.038), 0, 0.31, -0.135),
      G(new THREE.CylinderGeometry(0.05, 0.05, 0.37, 24).rotateZ(Math.PI / 2), 0, 0.49, -0.135)),
    solid(u, mat.cloth(u, 0xbd5638, { light: 0.24 }), 'cushion', G(rbox(0.29, 0.05, 0.2, 0.024), 0, 0.112, 0.005)),
    solid(u, mat.wood(u, 0x4a2a18), 'legs', ...[-1, 1].flatMap((s) => [-0.11, 0.09].map((z) => cyl(0.018, 0.011, 0.035, s * 0.175, 0.028, z, 12)))));
  const sh = shadow(u, { w: 0.62, d: 0.38 }); sh.position.set(0, 0.015 * u, 0); g.add(sh);
  return g;
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(solid(u, mat.metal(0xc09a4a), 'stand', cyl(0.048, 0.056, 0.016, 0, 0.02, 0), cyl(0.009, 0.009, 0.74, 0, 0.39, 0, 12), G(new THREE.SphereGeometry(0.018, 16, 10), 0, 0.52, 0)));
  const shade = new THREE.MeshStandardMaterial({ color: 0xf4d9a0, emissive: 0xffc870, emissiveIntensity: 0.6, roughness: 0.8, side: THREE.DoubleSide });
  g.add(solid(u, shade, 'shade', cyl(0.045, 0.072, 0.11, 0, 0.8, 0, 32, true)),
    solid(u, mat.metal(0xc09a4a), 'rims', G(new THREE.TorusGeometry(0.072, 0.005, 8, 32).rotateX(Math.PI / 2), 0, 0.745, 0), G(new THREE.TorusGeometry(0.045, 0.005, 8, 32).rotateX(Math.PI / 2), 0, 0.855, 0)));
  const gl = glow(u, { w: 0.34, h: 0.4, color: 0xffc06a }); gl.position.set(0, 0.76 * u, -0.012 * u); gl.set(0.4); g.add(gl);
  return g;
}

export function sideTable(u) {
  const g = new THREE.Group(); g.name = 'side-table';
  g.add(solid(u, mat.wood(u, 0x6a3a1e), 'wood', cyl(0.068, 0.068, 0.018, 0, 0.235, 0), cyl(0.012, 0.017, 0.2, 0, 0.125, 0, 16), cyl(0.028, 0.055, 0.025, 0, 0.027, 0)),
    solid(u, mat.china(0xf2eee4), 'cup', cyl(0.03, 0.02, 0.045, 0, 0.27, 0), cyl(0.045, 0.036, 0.007, 0, 0.248, 0), G(new THREE.TorusGeometry(0.013, 0.004, 8, 16), 0.032, 0.272, 0)));
  return g;
}

// an open book, its covers toward the viewer; `page` turns about the spine
export function book(u) {
  const g = new THREE.Group(); g.name = 'book';
  const half = (s, geo, dz) => G(G(geo, s * 0.047, 0, dz).rotateY(-s * 0.22), 0, 0, 0);
  g.add(solid(u, mat.lacquer(0x1f4f86), 'cover', half(-1, rbox(0.098, 0.128, 0.01, 0.004), 0.006), half(1, rbox(0.098, 0.128, 0.01, 0.004), 0.006), G(rbox(0.016, 0.13, 0.016, 0.006), 0, 0, 0.004)),
    solid(u, mat.china(0xfbf4e2), 'pages', half(-1, rbox(0.088, 0.126, 0.012, 0.003), -0.004), half(1, rbox(0.088, 0.126, 0.012, 0.003), -0.004)),
    solid(u, mat.metal(0xd8b060), 'gilt', half(-1, rbox(0.056, 0.008, 0.004, 0.001), 0.012).translate(0, 0.028, 0), half(1, rbox(0.056, 0.008, 0.004, 0.001), 0.012).translate(0, 0.028, 0)));
  const page = new THREE.Group(); page.name = 'page';
  const leaf = solid(u, new THREE.MeshStandardMaterial({ color: 0xfffaea, emissive: 0xfff2d0, emissiveIntensity: 0.35, side: THREE.DoubleSide }), 'leaf', G(new THREE.PlaneGeometry(0.086, 0.122, 8, 1), 0.043, 0, 0));
  page.add(leaf); g.add(page);
  return { group: g, page };
}
