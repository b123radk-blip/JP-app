// Props of 考える: the stone chess table and stools, the big pieces, the pigeon on its books, maple leaves and the autumn park.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, pillow, ball, tube, lathe, ring } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export function table(u) {
  const g = new THREE.Group(); g.name = 'table';
  g.add(solid(u, mat.stone(u, 0x9b948a), 'pedestal', lathe([[0, 0], [0.15, 0], [0.155, 0.025], [0.085, 0.05], [0.055, 0.12], [0.06, 0.26], [0.11, 0.32], [0, 0.32]])));
  return g;
}
// the top and board, to be tilted: origin at the middle of the playing surface
export function board(u) {
  const g = new THREE.Group(); g.name = 'board';
  g.add(solid(u, mat.stone(u, 0xa9a298), 'tabletop', new THREE.CylinderGeometry(0.29, 0.29, 0.045, 64).translate(0, -0.028, 0), ring(0.29, 0.022, 0, -0.028, 0)));
  const squares = [[pillow(0.44, 0.014, 0.4, 0.15).translate(0, -0.004, 0), 0x5a4636]];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) squares.push([rbox(0.049, 0.006, 0.044, 0.001).translate(-0.1715 + i * 0.049, 0.002, -0.154 + j * 0.044), (i + j) % 2 ? 0x5f4a3a : 0xd9c9a4]);
  g.add(still(u, squares, 'squares'));
  return g;
}
const base = [[0, 0], [0.03, 0], [0.031, 0.008], [0.022, 0.016], [0.02, 0.022]];
export function piece(u, kind, ivory) {
  const c = ivory ? 0xf3e8cc : 0x2b2630, parts = [];
  if (kind === 'pawn') parts.push([lathe([...base, [0.011, 0.05], [0.019, 0.055], [0.01, 0.06], [0, 0.06]]), c], [ball(0.018, 0, 0.074, 0), c]);
  if (kind === 'rook') parts.push([lathe([...base, [0.018, 0.07], [0.027, 0.076], [0.027, 0.1], [0.02, 0.1], [0.018, 0.09], [0, 0.09]]), c]);
  if (kind === 'king') parts.push([lathe([...base, [0.012, 0.085], [0.023, 0.092], [0.013, 0.098], [0.022, 0.125], [0, 0.13]]), c], [pillow(0.01, 0.04, 0.01, 0.3).translate(0, 0.148, 0), c], [pillow(0.03, 0.01, 0.01, 0.3).translate(0, 0.152, 0), c]);
  if (kind === 'bishop') parts.push([lathe([...base, [0.011, 0.064], [0.022, 0.07], [0.012, 0.075], [0.021, 0.096], [0.017, 0.115], [0, 0.132]]), c], [ball(0.008, 0, 0.136, 0), c], [pillow(0.004, 0.035, 0.044, 0.5).rotateZ(-0.6).translate(0.008, 0.108, 0), ivory ? 0x8a7656 : 0x08060a]);
  if (kind === 'knight') {
    const s = new THREE.Shape(); s.moveTo(-0.022, 0); s.lineTo(0.02, 0); s.quadraticCurveTo(0.022, 0.03, 0.002, 0.05); s.quadraticCurveTo(0.02, 0.05, 0.04, 0.042);
    s.quadraticCurveTo(0.052, 0.05, 0.046, 0.066); s.quadraticCurveTo(0.025, 0.09, 0.01, 0.1); s.lineTo(0.004, 0.122); s.lineTo(-0.008, 0.1); s.quadraticCurveTo(-0.04, 0.07, -0.022, 0);
    parts.push([lathe([...base, [0, 0.024]]), c], [G.slab(s, 0.024, 0.006).translate(0, 0.02, 0), c], [ball(0.0045, 0.014, 0.102, 0.019), ivory ? 0x3a3028 : 0x9a90a0]);
  }
  const m = still(u, parts, `piece-${kind}`, { glow: ivory ? 0.2 : 0.12 });
  const g = new THREE.Group(); g.name = `${kind}-${ivory ? 'ivory' : 'black'}`; g.add(m); g.scale.setScalar(1.16); return g;
}
export function stool(u) {
  return solid(u, mat.stone(u, 0x8f897f), 'stool', lathe([[0, 0], [0.11, 0], [0.115, 0.02], [0.085, 0.06], [0.075, 0.12], [0.095, 0.17], [0.125, 0.185], [0.128, 0.205], [0.115, 0.22], [0, 0.22]]));
}
export function books(u) {
  return still(u, [0x8a3a2e, 0x2f5263].flatMap((c, i) => {
    const y = 0.023 + i * 0.046, w = 0.2 - i * 0.015, x = i * 0.008;
    return [[pillow(w, 0.044, 0.15, 0.2).translate(x, y, 0), c], [pillow(w - 0.008, 0.03, 0.153, 0.2).translate(x + 0.01, y, 0.002), 0xf0e6cc], [pillow(0.02, 0.046, 0.154, 0.2).translate(x - w / 2 + 0.012, y, 0), c]];
  }), 'books');
}
// feet at y 0, facing +x
export function pigeon(u) {
  const g = new THREE.Group(); g.name = 'pigeon';
  const legs = [-1, 1].map((s) => {
    const leg = new THREE.Group(); leg.name = `leg${s}`; leg.position.z = s * 0.028 * u;
    leg.add(still(u, [[tube([[0, 0.052, 0], [-0.004, 0.028, 0], [0.004, 0.007, 0]], 0.0065), 0xd8655a], ...[-0.5, 0, 0.5].map((a) => [tube([[0.004, 0.006, 0], [0.02 * Math.cos(a) + 0.008, 0.005, 0.022 * Math.sin(a)], [0.034 * Math.cos(a) + 0.008, 0.004, 0.036 * Math.sin(a)]], 0.0045), 0xd8655a]), [tube([[0.004, 0.007, 0], [-0.018, 0.004, 0]], 0.004), 0xd8655a]], 'foot', { glow: 0.2 }));
    g.add(leg); return leg;
  });
  const body = new THREE.Group(); body.name = 'pbody'; body.position.y = 0.05 * u; g.add(body);
  const parts = [[ball(0.066, 0.0, 0.052, 0, 1.3, 0.95, 0.95), 0x9aa3b0], [ball(0.05, 0.043, 0.068, 0, 1, 1.15, 0.98), 0x8d95a6],
    [lathe([[0, 0], [0.034, 0.01], [0.026, 0.07], [0.012, 0.11], [0, 0.112]]).scale(0.55, 1, 1.1).rotateZ(1.82).translate(-0.04, 0.058, 0), 0x6f7785], [pillow(0.03, 0.012, 0.055, 0.6).rotateZ(0.25).translate(-0.147, 0.031, 0), 0x2c2f38]];
  for (const s of [-1, 1]) {
    parts.push([ball(0.052, -0.018, 0.062, s * 0.046, 1.5, 0.78, 0.38), 0xb7bfca], [ball(0.028, -0.07, 0.05, s * 0.052, 1.9, 0.55, 0.3), 0x7b8392]);
    for (const x of [-0.035, -0.062]) parts.push([tube([[x + 0.012, 0.09, s * 0.058], [x, 0.065, s * 0.067], [x - 0.016, 0.04, s * 0.056]], 0.0055), 0x2e313c]);
  }
  body.add(still(u, parts, 'pigeon-body', { glow: 0.16 }));
  const neck = new THREE.Group(); neck.name = 'pneck'; neck.position.set(0.055 * u, 0.082 * u, 0); body.add(neck);
  neck.add(still(u, [[lathe([[0, 0], [0.037, 0], [0.029, 0.03], [0.021, 0.062], [0, 0.07]]).rotateZ(-0.25), 0x4f8676], [ball(0.028, 0.008, 0.026, 0, 1.05, 0.95, 1.08), 0x6a5f8e]], 'pigeon-neck', { glow: 0.22 }));
  const head = new THREE.Group(); head.name = 'phead'; head.position.set(0.018 * u, 0.072 * u, 0); neck.add(head);
  const face = [[ball(0.031, 0.004, 0.006, 0, 1.1, 1, 1), 0x8b93a3], [lathe([[0, 0], [0.011, 0], [0.006, 0.022], [0, 0.034]]).rotateZ(-1.8).translate(0.032, 0.004, 0), 0x33323a], [ball(0.008, 0.037, 0.011, 0, 1.4, 0.8, 1), 0xf2f0ea]];
  for (const s of [-1, 1]) face.push([ball(0.0095, 0.015, 0.012, s * 0.0265, 1, 1, 0.5), 0xf08a2c], [ball(0.0048, 0.016, 0.012, s * 0.031, 1, 1, 0.55), 0x140c0a], [ball(0.0016, 0.018, 0.0145, s * 0.0335), 0xffffff]);
  head.add(still(u, face, 'pigeon-head', { glow: 0.2 }));
  g.userData = { legs, body, neck, head }; return g;
}
const mapleShape = () => {
  const P = [[0, -0.032], [0.008, -0.014], [0.034, -0.02], [0.028, -0.002], [0.045, 0.012], [0.02, 0.016], [0.022, 0.036], [0.008, 0.028], [0, 0.048], [-0.008, 0.028], [-0.022, 0.036], [-0.02, 0.016], [-0.045, 0.012], [-0.028, -0.002], [-0.034, -0.02], [-0.008, -0.014]];
  const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s;
};
export function leaf(u, c) {
  return still(u, [[G.slab(mapleShape(), 0.004, 0.0015).rotateX(-Math.PI / 2), c], [tube([[0, 0.004, 0.03], [0.004, 0.004, 0.055]], 0.003), 0x7a3a16]], 'maple-leaf', { glow: 0.3 });
}
// trunks and crowns of small leaves at the back, and leaves lying about
export function park(u) {
  const g = new THREE.Group(); g.name = 'park';
  const trees = [[0.5, 0.82, -0.55, 0.3], [1.38, 0.74, -0.5, 0.3]];
  g.add(still(u, trees.flatMap(([x, y, z, r]) => [[G.cyl(0.022, 0.04, y, x, y / 2, z, 0, 0, 0, 14), 0x4c342a], [tube([[x, y * 0.6, z], [x + 0.08, y * 0.8, z], [x + 0.14, y * 0.98, z]], 0.012), 0x4c342a], [tube([[x, y * 0.5, z], [x - 0.08, y * 0.72, z], [x - 0.12, y * 0.9, z]], 0.011), 0x4c342a]]), 'trunks'));
  const cols = [0xd8782a, 0xc9521f, 0xe8a533, 0xb8601c];
  const crowns = cols.map((c, k) => {
    const d = many([[new THREE.ShapeGeometry(mapleShape()).scale(u, u, u), c]], 90, 0.3);
    let n = 0;
    trees.forEach(([x, y, z, r], t) => { for (let i = 0; i < 45; i++, n++) {
      const j = n + k * 113, a = rand(j, 1) * 6.283, q = Math.sqrt(rand(j, 2));
      const lobe = [[0, 0.16], [-0.18, 0.04], [0.19, 0.07]][i % 3];
      d.set(n, (x + lobe[0] + Math.cos(a) * q * r * 0.8) * u, (y + 0.06 + lobe[1] + Math.sin(a) * q * r * 0.62) * u, (z + (rand(j, 3) - 0.5) * 0.08) * u, 0.6 + rand(j, 4) * 0.7, rand(j, 5) * 6);
    } });
    d.commit(); d.userData.flies = true; d.name = `crown${k}`; g.add(d); return d;
  });
  const lying = many([[new THREE.ShapeGeometry(mapleShape()).rotateX(-Math.PI / 2 + 0.35).scale(u * 0.8, u * 0.8, u * 0.8), 0xd0661f]], 34, 0.4);
  for (let i = 0; i < 34; i++) lying.set(i, (0.2 + rand(i, 11) * 1.2) * u, (0.006 + rand(i, 13) * 0.004) * u, (-0.3 + rand(i, 12) * 0.62) * u, 0.7 + rand(i, 14) * 0.5, rand(i, 15) * 0.4);
  lying.commit(); lying.name = 'lying-leaves'; g.add(lying);
  const earth = new THREE.Mesh(new THREE.CircleGeometry(u, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; void main(){ vec2 q = p.xz / ${u.toFixed(5)}; float r = length(q), n = sin(q.x*41. + sin(q.y*57.)*2.) * sin(q.y*71. + q.x*23.);
      gl_FragColor = vec4(vec3(.36,.24,.12) * (1. + .22*n), smoothstep(1., .65, r)); }` }));
  earth.name = 'earth'; earth.scale.set(0.74, 1, 0.36); earth.position.set(0.76 * u, 0.002 * u, 0); earth.rotation.x = 0.1; earth.renderOrder = -1; g.add(earth);
  return g;
}
