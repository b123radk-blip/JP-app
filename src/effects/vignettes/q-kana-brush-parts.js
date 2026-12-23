// Props of q-kana-brush: the wet-ink strokes of あいう (from KanjiVG points), paper, desk, ink stone, brush and seal.
import * as THREE from 'three';
import { KANA } from './q-kana-brush-parts-data.js';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const SIZE = 0.39 / 109;
export const LETTERS = [['a', -0.36], ['i', -0.01], ['u', 0.3]];   // x on the paper
const PRESS = { a: [[0.95, 1], [1, 0.85], [1.05, 0.3]], i: [[1.1, 0.55], [1, 0.9]], u: [[1, 0.9], [1.05, 0.25]] };   // [width, width at the end]

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

const inkShader = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uProg: { value: 0 }, uWet: { value: 0 }, uFade: { value: 1 } },
  vertexShader: 'attribute float aS; attribute float aSide; varying float vS; varying float vSide; varying vec2 vP; void main() { vS = aS; vSide = aSide; vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uProg, uWet, uFade; varying float vS; varying float vSide; varying vec2 vP;
    void main() {
      if (uProg <= 0.001 || vS > uProg + 0.0001) discard;
      vec3 dry = vec3(0.011, 0.009, 0.012) + 0.006 * sin(vP.x * 900.0) * sin(vP.y * 760.0);
      float gloss = exp(-pow(vSide + 0.38 + 0.12 * sin(vS * 17.0), 2.0) / 0.018);
      vec3 wet = vec3(0.002, 0.003, 0.008) + gloss * vec3(0.22, 0.27, 0.36);
      gl_FragColor = vec4(mix(dry, wet, uWet), uFade * (1.0 - 0.25 * smoothstep(0.82, 1.0, abs(vSide)) * (1.0 - uWet)));
      #include <colorspace_fragment>
    }`,
});

// one stroke as a ribbon whose width follows the brush: { mesh, u (uniforms), at(k) -> [x, y] on the paper, len }
function stroke(raw, cx, [wide, tail], n) {
  const src = raw.map(([x, y]) => [cx + (x - 54.5) * SIZE, (54.5 - y) * SIZE]);
  const acc = [0];
  for (let i = 1; i < src.length; i++) acc.push(acc[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const len = acc[acc.length - 1];
  const at = (k) => {
    const d = Math.min(1, Math.max(0, k)) * len; let i = 1;
    while (i < src.length - 1 && acc[i] < d) i++;
    const f = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
    return [src[i - 1][0] + (src[i][0] - src[i - 1][0]) * f, src[i - 1][1] + (src[i][1] - src[i - 1][1]) * f];
  };
  const M = Math.max(24, Math.ceil(len / 0.006)), pos = [], aS = [], side = [], idx = [];
  const width = (k) => 0.0178 * wide * (0.84 + 0.3 * Math.sin(Math.PI * k) * Math.sin(k * 5 + n) + 0.22 * (1 - smooth(0, 0.12, k))) * (1 - (1 - tail) * smooth(0.6, 1, k));
  const dirAt = (k) => { const a = at(k - 0.012 / len), b = at(k + 0.012 / len), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const push = (x, y, s, sd) => { pos.push(x, y, 0.004 + n * 0.0002); aS.push(s); side.push(sd); return aS.length - 1; };
  for (let i = 0; i <= M; i++) {
    const k = i / M, p = at(k), d = dirAt(k), w = width(k);
    push(p[0] - d[1] * w, p[1] + d[0] * w, k, 1); push(p[0] + d[1] * w, p[1] - d[0] * w, k, -1);
    if (i) { const b = i * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); }
  }
  for (const [k, sign] of [[0, -1], [1, 1]]) {   // round ends
    const p = at(k), d = dirAt(k), w = width(k), c = push(p[0], p[1], k, 0), a0 = Math.atan2(d[1], d[0]) + (sign < 0 ? Math.PI : 0);
    for (let j = 0; j <= 12; j++) {
      const a = a0 - Math.PI / 2 + (Math.PI * j) / 12;
      push(p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w, k, 0.75);
      if (j) idx.push(c, aS.length - 2, aS.length - 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setIndex(idx);
  const m = inkShader(), mesh = new THREE.Mesh(g, m); mesh.name = 'ink-' + n; mesh.renderOrder = 2;
  return { mesh, u: m.uniforms, at, len };
}

export function writing() {
  let n = 0;
  return LETTERS.flatMap(([k, cx]) => KANA[k].map((raw, j) => stroke(raw, cx, PRESS[k][j], n++)));
}

export function paper() {                        // long cream sheet, a roll at its left end, a weight along the top
  const g = new THREE.Group(); g.name = 'sheet';
  g.add(solid(1, mat.cloth(1, 0xf1e6c9), 'paper', rbox(1.12, 0.57, 0.008, 0.003).translate(0, 0, -0.004)));
  g.add(still(1, [
    [G.cyl(0.028, 0.028, 0.57, -0.56, 0, 0.012, 0, 0, 0, 28), 0xe6d7b4],
    [G.cyl(0.012, 0.012, 0.63, -0.56, 0, 0.012, 0, 0, 0, 16), 0x3b2418],
    [pillow(0.56, 0.032, 0.022, 0.4).translate(0.04, 0.255, 0.014), 0x23252c],
    [G.sphere(0.018, 0.04, 0.262, 0.028), 0xb89456],
  ], 'fittings'));
  return g;
}

export function desk() {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(1, mat.wood(1, 0x3a2115, { along: 'x' }), 'top', rbox(1.28, 0.055, 0.46, 0.012)));
  return g;
}

export function inkstone() {                     // slate slab, a well of black ink at one end
  const g = new THREE.Group(); g.name = 'inkstone';
  g.add(solid(1, mat.stone(1, 0x3c3d45), 'slate', rbox(0.21, 0.05, 0.14, 0.016),
    new THREE.TorusGeometry(0.047, 0.009, 10, 40).rotateX(Math.PI / 2).scale(1.3, 1, 1).translate(0.022, 0.027, 0)));
  const ink = new THREE.Mesh(new THREE.CircleGeometry(0.047, 40).rotateX(-Math.PI / 2).scale(1.3, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x030306, roughness: 0.08, metalness: 0.3 }));
  ink.position.set(0.022, 0.028, 0); ink.name = 'ink-well'; g.add(ink);
  return g;
}

export function brush() {                        // origin at the tip, handle up +y
  return still(1, [
    [lathe([[0.001, 0], [0.012, 0.018], [0.025, 0.05], [0.028, 0.075], [0.022, 0.1], [0.021, 0.11]]), 0x17131a],
    [G.cyl(0.025, 0.023, 0.05, 0, 0.133, 0, 0, 0, 0, 28), 0x2a1a14],
    [G.torus(0.024, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.158, 0), 0xc9a45c],
    [G.cyl(0.018, 0.02, 0.27, 0, 0.29, 0, 0, 0, 0, 24), 0xbd8a46],
    [G.cyl(0.0205, 0.0205, 0.008, 0, 0.25, 0, 0, 0, 0, 24), 0x8a5f2c],
    [G.cyl(0.0198, 0.0198, 0.008, 0, 0.36, 0, 0, 0, 0, 24), 0x8a5f2c],
    [G.cyl(0.021, 0.019, 0.035, 0, 0.44, 0, 0, 0, 0, 24), 0x2a1a14],
    [G.torus(0.017, 0.0032, Math.PI * 2, 0, 0.472, 0, 0), 0xa8323a],
  ], 'brush');
}

export function sealStamp() {                    // carved stone seal, origin at its printing face
  return still(1, [
    [pillow(0.075, 0.11, 0.06, 0.22).translate(0, 0.063, 0), 0x8d9a86],
    [rbox(0.066, 0.012, 0.052, 0.004).translate(0, 0.006, 0), 0xb42a22],
    [G.sphere(0.031, 0, 0.135, 0, 1, 0.8, 0.85), 0x7c8a76],
  ], 'stamp');
}

export function sealMark() {                     // the red print: a rounded square with pale carved lines
  const g = new THREE.Group(); g.name = 'seal-mark';
  const make = (geo, color, z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.position.z = z; m.renderOrder = 3; g.add(m); return m; };
  make(new THREE.PlaneGeometry(0.082, 0.082), 0xb4261e, 0.005).name = 'red';
  const line = (w, h, x, y) => new THREE.PlaneGeometry(w, h).translate(x, y, 0);
  for (const [w, h, x, y] of [[0.062, 0.006, 0, 0.029], [0.062, 0.006, 0, -0.029], [0.006, 0.052, -0.028, 0], [0.006, 0.052, 0.028, 0]]) make(line(w, h, x, y), 0xf1e2c4, 0.0055).name = 'rim';
  make(new THREE.RingGeometry(0.008, 0.015, 24).translate(0, 0.001, 0), 0xf1e2c4, 0.0056).name = 'ring';
  return g;
}
