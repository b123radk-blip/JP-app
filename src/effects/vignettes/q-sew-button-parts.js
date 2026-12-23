// Props for q-sew-button: woven striped shirt cloth, mother-of-pearl buttons, thread, needle. All in u (root is scaled by u).
import * as THREE from 'three';
import { rand } from './timeline.js';
import { joined } from './scene-kit.js';

export const R = 0.2;                                   // button radius
export const HOLE = 0.055;                              // holes sit at (±HOLE, ±HOLE)

// blue-and-white stripes with a woven grain; one tile = 0.17 u wide
function weave(tint) {
  const N = 256, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const s = x / N, blue = s < 0.42 || (s > 0.66 && s < 0.72);
    const over = ((x >> 2) + (y >> 2)) % 2 ? 1 : 0.88, n = 0.94 + 0.09 * rand(x * 7 + y * 131, 3);
    const c = blue ? [70, 112, 180] : [226, 231, 238], i = (y * N + x) * 4;
    for (let k = 0; k < 3; k++) data[i + k] = Math.min(255, c[k] * over * n * tint);
    data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  t.repeat.set(1 / 0.17, 1 / 0.17);
  return t;
}
export function clothMat(tint = 1) {
  const map = weave(tint);
  return new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.12, roughness: 0.92, side: THREE.DoubleSide });
}

// a cloth sheet from x0 to x1, its bottom and top edges as functions of x, depth as a function of x, y; uv = position
export function sheet(mat, x0, x1, bottom, top, depth = () => 0, nx = 60, ny = 24) {
  const g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = x0 + (p.getX(i) + 0.5) * (x1 - x0), a = bottom(x), y = a + (p.getY(i) + 0.5) * (top(x) - a);
    p.setXYZ(i, x, y, depth(x, y)); uv.setXY(i, x, y);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

const tubeOf = (pts, r, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 6, false);
export { tubeOf };

// running stitches along a line of points: short dashes added to parent (joined() makes them one mesh)
export function stitches(parent, mat, from, to, n = 30, r = 0.0038) {
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)), len = d.length() / n * 0.66;
  const geo = new THREE.CapsuleGeometry(r, len, 2, 6);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat); m.position.set(...from).addScaledVector(d, (i + 0.5) / n); m.quaternion.copy(q); m.name = 'stitch'; parent.add(m);
  }
}

// the collar point: a folded flap with a little bevel
export function collar(mat, pts) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
  return new THREE.Mesh(g, mat);
}

// mother of pearl: a disc with four true holes, a raised rim, and a shimmer that wanders (uniform phase)
export function pearlMat(phase) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xf1e9e2, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12,
    emissive: 0x4b444a, transparent: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPhase = phase;
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = 'uniform float uPhase;\nvarying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float a = 6.2832 * uPhase;
      float w = vP.x * 3.1 + vP.y * 2.2 + 0.22 * sin(vP.x * 31.0 + sin(vP.y * 23.0 + a)) + 0.3 * sin(a);
      vec3 hue = 0.5 + 0.5 * cos(6.2832 * (w * 1.3 + vec3(0.0, 0.33, 0.67)));
      diffuseColor.rgb *= mix(vec3(1.0), 0.55 + 0.75 * hue, 0.36);
      float band = smoothstep(0.72, 1.0, sin(vP.x * 14.0 - vP.y * 19.0 + a * 2.0 + 2.0 * sin(vP.y * 9.0)));
      diffuseColor.rgb += band * 0.16;`);
  };
  return m;
}
export function buttonMesh(mat) {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.absarc(0, 0, R - 0.012, 0, Math.PI * 2, false);
  for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const h = new THREE.Path(); h.absarc(i * HOLE, j * HOLE, 0.031, 0, Math.PI * 2, true); s.holes.push(h);
  }
  const face = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.026, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 48 }), mat);
  face.position.z = -0.013;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.033, 0.026, 16, 72), mat); rim.position.z = 0.022;
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.006, 8, 64), mat); inner.position.z = 0.024;
  g.add(face, rim, inner);
  for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.008, 8, 24), mat); lip.position.set(i * HOLE, j * HOLE, 0.024); g.add(lip);
  }
  return joined(g);
}

// a soft round shadow on the cloth
export function softDot(strength = 0.55) {
  const N = 64, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x / (N - 1) - 0.5, y / (N - 1) - 0.5) * 2, i = (y * N + x) * 4, k = Math.max(0, Math.min(1, (1 - d) / 0.35));
    data.set([8, 14, 34, 255 * k * k * (3 - 2 * k)], i);
  }
  const t = new THREE.DataTexture(data, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.6, R * 2.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: strength, depthWrite: false }));
  m.userData.k = strength;
  return m;
}

// a steel needle: its tip is the origin, it points along +y
export function needle() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.18, metalness: 0.55, emissive: 0x394150 });
  const g = new THREE.Group(), add = (geo, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); };
  add(new THREE.ConeGeometry(0.0115, 0.09, 14), -0.045);
  add(new THREE.CylinderGeometry(0.0115, 0.0115, 0.3, 14), -0.24);
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.007, 8, 20), mat); eye.scale.y = 2.1; eye.position.y = -0.42; g.add(eye);
  return joined(g);
}
