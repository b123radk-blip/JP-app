// Props of q-camera-print: the rangefinder camera, its lens with iris and coated glass, and the table. All lengths in unit space times u.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { rand } from './timeline.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
// a studio "room" for the chrome and lacquer to mirror: dark below, two soft boxes above
function studio() {
  const W = 128, H = 64, d = new Uint8Array(W * H * 4);
  const box = (a, b, cx, cy, sx, sy) => Math.max(0, 1 - ((a - cx) / sx) ** 4 - ((b - cy) / sy) ** 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = i / W, b = j / H;                                   // b 0 = straight down
    const base = 30 + 90 * Math.max(0, b - 0.35) + 40 * Math.exp(-(((b - 0.52) / 0.05) ** 2));
    const l = base + 215 * box(a, b, 0.64, 0.7, 0.09, 0.2) + 130 * box(a, b, 0.92, 0.6, 0.05, 0.25) + 110 * box(a, b, 0.3, 0.68, 0.08, 0.14);
    d.set([Math.min(255, l * 1.02), Math.min(255, l), Math.min(255, l * 0.96), 255], (j * W + i) * 4);
  }
  const t = new THREE.DataTexture(d, W, H); t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
// tiling value noise, `cells` blobs across
function grain(cells, sx = 1, size = 128) {
  const d = new Uint8Array(size * size * 4), at = (i, j) => rand((i % cells) + 1, (j % (cells * sx)) + 3);
  const s = (k) => k * k * (3 - 2 * k);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const a = x / size * cells, b = y / size * cells * sx, i = Math.floor(a), j = Math.floor(b), fa = s(a - i), fb = s(b - j);
    const v = (at(i, j) * (1 - fa) + at(i + 1, j) * fa) * (1 - fb) + (at(i, j + 1) * (1 - fa) + at(i + 1, j + 1) * fa) * fb;
    d.set([v * 255, v * 255, v * 255, 255], (y * size + x) * 4);
  }
  const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
export function materials() {
  const env = studio(), M = (color, roughness, metalness, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: env, ...more });
  const bump = grain(22); bump.repeat.set(5, 5);
  const wood = grain(6, 8); wood.repeat.set(0.8, 1.2);
  return {
    env,
    chrome: M(0xd4d2cc, 0.3, 0.8), chromeDark: M(0x85827c, 0.38, 0.8), black: M(0x141416, 0.35, 0.3),
    leather: M(0x1b1a1b, 0.55, 0.1, { bumpMap: bump, bumpScale: 3, envMapIntensity: 0.8 }),
    tick: M(0xe8e4d8, 0.6, 0), red: M(0xb03020, 0.4, 0.2), brass: M(0x8a6a38, 0.35, 0.7),
    window: M(0x0c1822, 0.05, 0.9, { envMapIntensity: 1.6 }),
    frost: M(0xd8cfc0, 0.7, 0, { emissive: 0xffc878, emissiveIntensity: 0.08 }),
    table: M(0x8a5434, 0.42, 0.1, { map: wood, envMapIntensity: 0.5 }),
  };
}
export const mesh = (u, geos, mat, name) => {
  const g = geos.length > 1 ? mergeGeometries(geos.map((x) => (x.index ? x.toNonIndexed() : x))) : geos[0];
  g.scale(u, u, u); const m = new THREE.Mesh(g, mat); m.name = name; return m;
};
// a rounded plate: footprint w x d (seen from above, corner radius r), from y0 to y1, bevelled edges
function plate(w, d, r, y0, y1, b = 0.008) {
  const s = new THREE.Shape(), x = w / 2 - b, z = d / 2 - b, c = r - b;
  s.moveTo(-x + c, -z); s.lineTo(x - c, -z); s.absarc(x - c, -z + c, c, -Math.PI / 2, 0); s.lineTo(x, z - c); s.absarc(x - c, z - c, c, 0, Math.PI / 2);
  s.lineTo(-x + c, z); s.absarc(-x + c, z - c, c, Math.PI / 2, Math.PI); s.lineTo(-x, -z + c); s.absarc(-x + c, -z + c, c, Math.PI, Math.PI * 1.5);
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, y0 + b, 0);
}
// a box with rounded edges facing front: w x h, depth d, centred at (x, y, z)
export function block(w, h, d, x, y, z, r = 0.012, b = 0.004) { return plate(w, h, r, -d / 2, d / 2, b).rotateX(Math.PI / 2).translate(x, y, z); }
const mark = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
// lathe about the z axis: a profile [[r, z], ...], every step its own crisp band
const rings = (pts, seg = 64) => pts.slice(1).map((p, i) => new THREE.LatheGeometry([V2(pts[i][0], pts[i][1]), V2(p[0], p[1])], seg).rotateX(Math.PI / 2));
const cylY = (r, h, x, y, z, seg = 40) => [new THREE.CylinderGeometry(r, r, h - 0.006, seg).translate(x, y, z), new THREE.CylinderGeometry(r - 0.004, r - 0.004, h, seg).translate(x, y, z)];
const knurl = (r, h, x, y, z, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return new THREE.CylinderGeometry(0.0035, 0.0035, h, 5, 1, true).translate(x + Math.sin(a) * r, y, z + Math.cos(a) * r); });

export function camera(u, M) {
  const g = new THREE.Group(); g.name = 'camera';
  const add = (list, mat, name, to = g) => { const m = mesh(u, list, mat, name); to.add(m); return m; };
  add([plate(0.72, 0.215, 0.09, 0.004, 0.092), plate(0.725, 0.218, 0.092, 0.38, 0.49)], M.chrome, 'plates');
  add([plate(0.708, 0.2, 0.085, 0.085, 0.385, 0.004)], M.leather, 'leather');
  add([plate(0.716, 0.208, 0.088, 0.088, 0.096, 0.002), plate(0.716, 0.208, 0.088, 0.374, 0.382, 0.002)], M.chromeDark, 'trim');
  // viewfinder, rangefinder and illumination windows in the top plate
  const win = [[-0.235, 0.13, 0.072], [0.265, 0.068, 0.056]];
  add(win.map(([x, w, h]) => block(w + 0.024, h + 0.022, 0.012, x, 0.435, 0.11)), M.black, 'frames');
  add(win.map(([x, w, h]) => block(w, h, 0.008, x, 0.435, 0.117)), M.window, 'windows');
  add([block(0.066, 0.04, 0.008, 0.11, 0.446, 0.111)], M.tick, 'illum');
  // strap lugs, hinge screws, feet
  add([-1, 1].flatMap((s) => [new THREE.TorusGeometry(0.022, 0.006, 8, 20).translate(s * 0.374, 0.33, 0), block(0.014, 0.05, 0.03, s * 0.36, 0.33, 0, 0.006, 0.002)]), M.chrome, 'lugs');
  add([[-0.31, 0.44], [0.33, 0.44], [-0.31, 0.047], [-0.22, 0.047]].flatMap(([x, y]) => rings([[0.012, 0.105], [0.01, 0.112], [0.001, 0.113]], 20).map((q) => q.translate(x, y, 0))), M.chromeDark, 'screws');
  // the slot the picture comes out of
  add([block(0.33, 0.03, 0.012, 0.175, 0.045, 0.108, 0.008, 0.003)], M.chromeDark, 'slotlip');
  add([block(0.306, 0.012, 0.006, 0.175, 0.045, 0.115, 0.004, 0.001)], new THREE.MeshBasicMaterial({ color: 0x020202 }), 'slot');
  // top: rewind knob, speed dial
  add([...cylY(0.052, 0.042, -0.28, 0.509, 0, 40), ...knurl(0.052, 0.036, -0.28, 0.509, 0, 36), ...cylY(0.025, 0.02, -0.28, 0.538, 0), ...cylY(0.045, 0.03, 0.09, 0.502, -0.01), ...knurl(0.045, 0.026, 0.09, 0.502, -0.01, 32)], M.chromeDark, 'knobs');
  add([...cylY(0.032, 0.016, 0.19, 0.496, 0.02)], M.black, 'collar');
  const button = new THREE.Group(); button.name = 'button'; g.add(button);
  add([...cylY(0.022, 0.05, 0.19, 0.518, 0.02), ...cylY(0.028, 0.012, 0.19, 0.546, 0.02)], M.chrome, 'shutter', button);
  const lever = new THREE.Group(); lever.name = 'lever'; lever.position.set(0.285 * u, 0.5 * u, 0.01 * u); g.add(lever);
  add([...cylY(0.032, 0.028, 0, 0.004, 0), plate(0.12, 0.034, 0.016, 0.012, 0.028, 0.004).translate(0.062, 0, 0)], M.chrome, 'arm', lever);
  add(cylY(0.022, 0.026, 0.118, 0.028, 0, 24), M.black, 'tip', lever);
  // folding flash on its hinge
  add([block(0.19, 0.118, 0.06, -0.085, 0.574, 0, 0.022, 0.008), block(0.07, 0.03, 0.05, -0.085, 0.498, 0, 0.006, 0.003)], M.chrome, 'flashbox');
  add([new THREE.CylinderGeometry(0.011, 0.011, 0.12, 20).rotateZ(Math.PI / 2).translate(-0.085, 0.51, 0.012), block(0.162, 0.09, 0.008, -0.085, 0.575, 0.031, 0.014, 0.002)], M.black, 'flashframe');
  const glass = add([block(0.146, 0.074, 0.008, -0.085, 0.575, 0.036, 0.01, 0.002), ...Array.from({ length: 9 }, (_, i) => new THREE.CylinderGeometry(0.004, 0.004, 0.066, 8).translate(-0.085 + (i - 4) * 0.015, 0.575, 0.039))], M.frost, 'frost');
  const lens = makeLens(u, M); lens.group.position.set(0, 0.235 * u, 0.1 * u); g.add(lens.group);
  return { group: g, button, lever, lens, glass };
}

const irisMat = () => new THREE.ShaderMaterial({
  uniforms: { uAp: { value: 0.75 } },
  vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uAp; varying vec2 p;
  void main(){
    float r = length(p), a = atan(p.y, p.x) + (1.0 - uAp) * 1.3, s = 6.28318 / 7.0;
    float d = r * mix(cos(mod(a, s) - s * 0.5), 1.0, 0.2) * 1.05, w = fwidth(d) * 1.5;
    float f = fract((a - (r - uAp) * 1.5) / s);
    vec3 blade = mix(vec3(0.13, 0.14, 0.17), vec3(0.46, 0.47, 0.52), f * f) * (1.05 - 0.35 * r);
    blade += vec3(0.4) * (1.0 - smoothstep(0.0, 0.07, f));
    blade = mix(vec3(0.75, 0.76, 0.8), blade, smoothstep(0.0, 0.035, d - uAp));
    vec3 hole = vec3(0.012, 0.01, 0.03) + vec3(0.12, 0.05, 0.22) * smoothstep(0.55, 0.0, length(p - vec2(0.1, -0.12)));
    gl_FragColor = vec4(mix(hole, blade, smoothstep(-w, w, d - uAp)), 1.0);
  }`,
});
// coating reflections on a curved shell, additive: a blue crescent, a violet one, a window glint
const coatMat = (k, turn) => new THREE.ShaderMaterial({
  uniforms: { uK: { value: k }, uR: { value: 1 }, uT: { value: turn } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'uniform float uR; varying vec2 p; void main(){ p = position.xy / uR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uK, uT; varying vec2 p;
  float arc(vec2 q, vec2 dir, float rad, float wid){ float r = length(q); return exp(-pow((r - rad) / wid, 2.0)) * pow(max(0.0, dot(q / max(r, 0.001), normalize(dir))), 5.0); }
  void main(){
    float c = cos(uT), s = sin(uT); vec2 q = mat2(c, s, -s, c) * p;
    vec3 col = vec3(0.12, 0.38, 1.0) * arc(q, vec2(-0.7, 0.7), 0.72, 0.15) * 1.3
      + vec3(0.55, 0.18, 0.95) * arc(q, vec2(0.6, -0.8), 0.66, 0.17) * 1.2
      + vec3(0.2, 0.3, 0.9) * pow(min(1.0, length(p)), 5.0) * 0.45
      + vec3(0.9, 0.95, 1.0) * exp(-dot(q - vec2(-0.34, 0.4), q - vec2(-0.34, 0.4)) / 0.008)
      + vec3(0.6, 0.5, 1.0) * exp(-dot(q - vec2(0.27, -0.3), q - vec2(0.27, -0.3)) / 0.002) * 0.7;
    gl_FragColor = vec4(col * uK, 1.0);
    #include <colorspace_fragment>
  }`,
});
function makeLens(u, M) {
  const group = new THREE.Group(); group.name = 'lens';
  const add = (list, mat, name, to) => { const m = mesh(u, list, mat, name); to.add(m); return m; };
  add(rings([[0.183, 0], [0.183, 0.016], [0.176, 0.024], [0.13, 0.024]]), M.chrome, 'mount', group);
  add(rings([[0.168, 0.024], [0.168, 0.044], [0.13, 0.044]]), M.black, 'apring', group);
  add(Array.from({ length: 13 }, (_, i) => mark(0.004, 0.014, 0.004, 0, 0.156, 0.046).rotateZ((i - 6) * 0.17)), M.tick, 'apticks', group);
  add(rings([[0.114, 0.0], [0.114, 0.1]]).map((q) => q.scale(-1, 1, 1)), new THREE.MeshBasicMaterial({ color: 0x07070a, side: THREE.DoubleSide }), 'tube', group);
  const front = new THREE.Group(); front.name = 'front'; group.add(front);
  const focus = new THREE.Group(); focus.name = 'focus'; front.add(focus);
  add(rings([[0.16, 0.042], [0.166, 0.05], [0.166, 0.082], [0.158, 0.092], [0.132, 0.092]]), M.black, 'focusring', focus);
  add(Array.from({ length: 56 }, (_, i) => { const a = i / 56 * Math.PI * 2; return mark(0.009, 0.009, 0.034, Math.sin(a) * 0.167, Math.cos(a) * 0.167, 0.066); }), M.chromeDark, 'knurl', focus);
  add(Array.from({ length: 36 }, (_, i) => mark(0.0045, i % 3 ? 0.011 : 0.021, 0.004, 0, i % 3 ? 0.147 : 0.143, 0.093).rotateZ(i / 36 * Math.PI * 2)), M.tick, 'ticks', focus);
  add([new THREE.SphereGeometry(0.011, 16, 10).translate(0, -0.158, 0.092)], M.red, 'mark', focus);
  add(rings([[0.134, 0.085], [0.134, 0.126], [0.128, 0.134], [0.118, 0.134], [0.112, 0.124], [0.11, 0.1]]), M.chrome, 'bezel', front);
  add(rings([[0.116, 0.135], [0.103, 0.137], [0.101, 0.11]]), M.black, 'inner', front);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.103 * u, 64), irisMat()); iris.name = 'iris'; iris.position.z = 0.108 * u; front.add(iris);
  // two curved glass shells
  const shell = (rim, h, z, k, turn, name) => {
    const R = (rim * rim + h * h) / (2 * h), geo = new THREE.SphereGeometry(R, 40, 10, 0, Math.PI * 2, 0, Math.asin(rim / R)).rotateX(Math.PI / 2).translate(0, 0, h - R);
    geo.scale(u, u, u); const mat = coatMat(k, turn); mat.uniforms.uR.value = rim * u;
    const m = new THREE.Mesh(geo, mat); m.name = name; m.position.z = z * u; front.add(m);
  };
  shell(0.1, 0.016, 0.112, 0.18, 2.2, 'glassIn'); shell(0.102, 0.026, 0.128, 0.42, 0, 'glassOut');
  return { group, front, focus, iris };
}
export function table(u, M) {
  const top = plate(1.27, 0.6, 0.05, 0, 0.04, 0.012);
  const m = mesh(u, [top], M.table, 'table'); m.position.set(0, 0, 0); return m;
}
