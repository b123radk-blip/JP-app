// Props of q-two-puzzles, in the table's own frame (y = up off the table top, -z = the far edge): the walnut top, the
// grey thousand-piece puzzle with its frame, and the four thick painted pieces of the easy one in their tray.
import * as THREE from 'three';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

// a jigsaw outline w x h round its middle; e = [bottom, right, top, left]: 1 knob out, -1 hollow, 0 straight
function outline(w, h, e) {
  const C = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], sh = new THREE.Shape();
  sh.moveTo(...C[0]);
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = C[i], [bx, by] = C[(i + 1) % 4], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), s = e[i];
    const K = Math.min(w, h) / L, at = (t, n) => [ax + dx * t + (dy / L) * n * L * s * K, ay + dy * t - (dx / L) * n * L * s * K];
    if (!s) { sh.lineTo(bx, by); continue; }
    const c = (p, q, r) => sh.bezierCurveTo(...p, ...q, ...r);
    c(at(0.3, 0), at(0.45, 0), at(0.41, 0.07)); c(at(0.31, 0.24), at(0.69, 0.24), at(0.59, 0.07)); c(at(0.55, 0), at(0.7, 0), at(1, 0));
  }
  return sh;
}
function slab(shape, depth, bevel, seg, round = 2) {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelOffset: -bevel * 0.7, bevelSegments: round, curveSegments: seg }).translate(0, 0, -depth / 2);
}

export const BIG = { x: 0.29, z: -0.15, w: 0.52, h: 0.46, thick: 0.034 };
// cell (i, j): i left/right, j near/far; middle of the piece on the table
export const cell = (i, j) => [BIG.x + (i - 0.5) * BIG.w / 2, 0.012 + BIG.thick / 2 + 0.006, BIG.z - (j - 0.5) * BIG.h / 2];

const PAINT = /* glsl */`
vec3 paint(vec2 p) {
  vec3 c = mix(vec3(0.62, 0.84, 0.98), vec3(0.08, 0.33, 0.82), smoothstep(0.35, 1.0, p.y));
  vec2 d = (p - vec2(0.57, 0.66)) * vec2(1.13, 1.0); float r = length(d), a = atan(d.y, d.x);
  float ray = step(0.0, cos(a * 12.0)) * smoothstep(0.215, 0.225, r) * (1.0 - smoothstep(0.29, 0.3, r));
  c = mix(c, vec3(1.0, 0.62, 0.03), ray);
  c = mix(c, mix(vec3(1.0, 0.86, 0.08), vec3(1.0, 0.55, 0.02), smoothstep(0.05, 0.19, r)), 1.0 - smoothstep(0.185, 0.192, r));
  float h1 = 0.47 - 1.0 * (p.x - 0.28) * (p.x - 0.28);
  c = mix(c, mix(vec3(0.13, 0.42, 0.08), vec3(0.45, 0.72, 0.1), smoothstep(h1 - 0.25, h1, p.y)), 1.0 - smoothstep(h1, h1 + 0.006, p.y));
  float h2 = 0.29 - 0.8 * (p.x - 0.85) * (p.x - 0.85);
  c = mix(c, mix(vec3(0.04, 0.22, 0.08), vec3(0.14, 0.48, 0.12), smoothstep(h2 - 0.2, h2, p.y)), 1.0 - smoothstep(h2, h2 + 0.006, p.y));
  return c;
}`;

export function bigPieces(u) {
  const lit = { value: 0 }, W = BIG.w / 2, H = BIG.h / 2;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLit = lit;
    sh.vertexShader = 'attribute vec3 pic; varying vec3 vPic;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPic = pic;');
    sh.fragmentShader = 'varying vec3 vPic; uniform float uLit;\n' + PAINT + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `float top = smoothstep(0.55, 0.8, vPic.z);
        vec3 wood = vec3(0.55, 0.3, 0.12) * (0.9 + 0.12 * sin(vPic.x * 90.0 + sin(vPic.y * 30.0) * 2.0));
        diffuseColor.rgb = mix(wood, paint(vPic.xy), top);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (0.08 + 0.32 * uLit);');
  };
  const list = [[0, 0, [0, 1, -1, 0]], [1, 0, [0, 0, 1, -1]], [0, 1, [1, -1, 0, 0]], [1, 1, [-1, 0, 0, 1]]].map(([i, j, e]) => {
    const g = slab(outline(W, H, e), BIG.thick, 0.007, 14), p = g.attributes.position, n = g.attributes.normal, pic = [];
    for (let k = 0; k < p.count; k++) pic.push((p.getX(k) + (i + 0.5) * W) / BIG.w, (p.getY(k) + (j + 0.5) * H) / BIG.h, n.getZ(k));
    g.setAttribute('pic', new THREE.Float32BufferAttribute(pic, 3));
    g.rotateX(-Math.PI / 2).scale(u, u, u);
    const mesh = new THREE.Mesh(g, m); mesh.name = `piece-${i}${j}`;
    mesh.position.set(...cell(i, j).map((x) => x * u));
    return mesh;
  });
  return { list, lit };
}

export function tray(u) {
  const { x, z, w, h } = BIG, rim = 0.028, y = 0.022, T = w + 0.012, D = h + 0.012;
  return solid(u, mat.wood(u, 0xb98a52, { along: 'x' }), 'tray',
    rbox(T + rim * 2, 0.014, D + rim * 2, 0.005).translate(x, 0.006, z),
    rbox(T + rim * 2, 0.036, rim, 0.008).translate(x, y, z - D / 2 - rim / 2), rbox(T + rim * 2, 0.036, rim, 0.008).translate(x, y, z + D / 2 + rim / 2),
    rbox(rim, 0.036, D, 0.008).translate(x - T / 2 - rim / 2, y, z), rbox(rim, 0.036, D, 0.008).translate(x + T / 2 + rim / 2, y, z));
}

export const GREY = { x: -0.32, z: -0.2, w: 0.42, h: 0.34, s: 0.033 };
export const table = (u) => solid(u, mat.wood(u, 0x4a2a18, { along: 'x' }), 'table-top', rbox(1.22, 0.06, 0.8, 0.018).translate(0, -0.031, -0.04));
export const greyFrame = (u) => {
  const { x, z, w, h } = GREY, r = 0.024;
  return solid(u, new THREE.MeshStandardMaterial({ color: 0x7d7d80, roughness: 0.8 }), 'grey-frame',
    rbox(w + r * 2, 0.022, r, 0.006).translate(x, 0.01, z - h / 2 - r / 2), rbox(w + r * 2, 0.022, r, 0.006).translate(x, 0.01, z + h / 2 + r / 2),
    rbox(r, 0.022, h, 0.006).translate(x - w / 2 - r / 2, 0.01, z), rbox(r, 0.022, h, 0.006).translate(x + w / 2 + r / 2, 0.01, z),
    rbox(w, 0.004, h, 0.001).translate(x, 0, z));
};

export const greyShape = (e = [1, -1, 1, -1]) => slab(outline(GREY.s, GREY.s, e), 0.008, 0.0016, 2, 1).rotateX(-Math.PI / 2);

// hundreds of pieces, all alike: a heap round the frame, and a few already fitted along its far left corner
export function greyHeap(u, keep) {
  const N = 380, FIT = 26, m = new THREE.InstancedMesh(greyShape().scale(u, u, u), new THREE.MeshStandardMaterial({ roughness: 0.75 }), N + FIT);
  const o = new THREE.Object3D(), c = new THREE.Color(); let n = 0;
  const put = (x, y, z, turn, tilt, shade) => {
    o.position.set(x * u, y * u, z * u); o.rotation.set(tilt, turn, tilt * 0.6); o.updateMatrix(); m.setMatrixAt(n, o.matrix);
    m.setColorAt(n, c.setRGB(shade, shade, shade * 1.03)); n++;
  };
  const { x: fx, z: fz, w, h, s } = GREY;
  for (let i = 0; n < N && i < 3000; i++) {
    const x = -0.59 + rand(i, 1) * 0.55, z = -0.41 + rand(i, 2) * 0.7;
    if (Math.abs(x - fx) < w / 2 + 0.04 && Math.abs(z - fz) < h / 2 + 0.04) continue;
    if (keep.some(([a, b]) => Math.hypot(x - a, z - b) < 0.045)) continue;
    put(x, 0.005 + rand(i, 3) * 0.022, z, rand(i, 4) * 6.28, (rand(i, 5) - 0.5) * 0.5, 0.2 + 0.24 * rand(i, 6));
  }
  for (let i = 0; i < FIT; i++) {
    const col = i < 9 ? i : i < 17 ? i - 9 : i < 22 ? 0 : i - 22, row = i < 9 ? 0 : i < 17 ? 1 : i < 22 ? i - 15 : 2;
    put(fx - w / 2 + s / 2 + col * s, 0.008, fz - h / 2 + s / 2 + row * s, 0, 0, 0.27 + 0.1 * rand(i, 9));
  }
  m.count = n; m.name = 'grey-heap'; m.computeBoundingSphere();
  return m;
}
