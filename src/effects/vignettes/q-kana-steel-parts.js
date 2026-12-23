// Props of q-kana-steel: the brushed-steel bars of カタカナ (from KanjiVG points), their rivets, the dark workshop wall.
import * as THREE from 'three';
import { KANA } from './q-kana-steel-parts-data.js';

export const WORD = ['ka', 'ta', 'ka', 'na'];
export const CX = [0.34, 0.647, 0.954, 1.261], CY = 0.555;
const SIZE = 0.375 / 109, W = 0.0215;          // box -> plan units; half width of a bar

// fewest straight pieces that stay within eps of the pen's path: the letter turned into cuts and corners
function simplify(p, eps) {
  const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / len; if (d > far) { far = d; at = i; } }
  return far > eps ? [...simplify(p.slice(0, at + 1), eps).slice(0, -1), ...simplify(p.slice(at), eps)] : [a, b];
}

function outline(pts) {                          // thick polyline with mitred corners and ends cut square
  const n = pts.length, P = pts.map((q) => new THREE.Vector2(q[0], q[1]));
  const dir = (i) => P[i + 1].clone().sub(P[i]).normalize(), nor = (d) => new THREE.Vector2(-d.y, d.x);
  P[0].addScaledVector(dir(0), -W * 0.5); P[n - 1].addScaledVector(dir(n - 2), W * 0.5);
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const a = nor(dir(Math.max(0, i - 1))), b = nor(dir(Math.min(n - 2, i)));
    const m = a.clone().add(b).normalize(), k = W / Math.max(0.5, m.dot(a));
    left.push(P[i].clone().addScaledVector(m, k)); right.push(P[i].clone().addScaledVector(m, -k));
  }
  return new THREE.Shape([...left, ...right.reverse()]);
}

export function merge(list) {                    // [[geometry, hex]] -> one geometry with vertex colours
  const pos = [], nor = [], col = [];
  for (const [g0, hex] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, c = new THREE.Color(hex);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

// brushed steel with a band of light that crosses it (uSweep in plan x + 0.45 y)
export function steelMaterial(sweep) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.55, emissive: 0x4a5666 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uSweep = sweep;
    s.vertexShader = 'attribute vec2 aPlan;\nvarying vec2 vPlan; varying vec3 vP; varying float vEdge;\n' + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlan = aPlan; vP = position; vEdge = 1.0 - abs(normal.z);');
    s.fragmentShader = 'uniform float uSweep; varying vec2 vPlan; varying vec3 vP; varying float vEdge;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat br = sin(vP.y * 620.0 + sin(vP.x * 23.0) * 3.0) * 0.5 + sin(vP.y * 1010.0 + 1.7) * 0.5;\ndiffuseColor.rgb *= 0.93 + 0.11 * br + 0.14 * sin(vP.x * 17.0 + vP.y * 29.0);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat d = vPlan.x + vPlan.y * 0.45 - uSweep; float band = exp(-d * d / 0.0022);\ntotalEmissiveRadiance += vec3(0.75, 0.85, 1.0) * band * (0.16 + 1.1 * smoothstep(0.15, 0.7, vEdge)) + vec3(0.12, 0.15, 0.19) * smoothstep(0.2, 0.8, vEdge);');
  };
  return m;
}

// the nine strokes in writing order: { mesh, letter, x, y (rest, plan), ends: [[x, y], [x, y]] }
export function strokes(material) {
  const out = [];
  WORD.forEach((k, li) => KANA[k].forEach((raw) => {
    const pts = simplify(raw, 2.3).map(([x, y]) => [CX[li] + (x - 54.5) * SIZE, CY + (54.5 - y) * SIZE]);
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const local = pts.map(([x, y]) => [x - mx, y - my]);
    const bar = new THREE.ExtrudeGeometry(outline(local), { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.0045, bevelSegments: 2 });
    const list = [[bar, 0xf4f8ff]];
    const n = local.length, ends = [0, n - 1].map((i) => {
      const a = new THREE.Vector2(...local[i]), b = new THREE.Vector2(...local[i ? i - 1 : 1]), d = b.sub(a).normalize();
      return a.addScaledVector(d, 0.016);
    });
    for (const e of ends) {
      const washer = new THREE.CylinderGeometry(0.0125, 0.0125, 0.006, 20).rotateX(Math.PI / 2).translate(e.x, e.y, 0.03);
      const head = new THREE.SphereGeometry(0.0082, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(e.x, e.y, 0.033);
      list.push([washer, 0x5a6470], [head, 0xf2f6fa]);
    }
    const g = merge(list), p = g.attributes.position, plan = [];
    for (let i = 0; i < p.count; i++) plan.push(p.getX(i) + mx, p.getY(i) + my);
    g.setAttribute('aPlan', new THREE.Float32BufferAttribute(plan, 2));
    const mesh = new THREE.Mesh(g, material); mesh.name = 'bar-' + out.length;
    out.push({ mesh, letter: li, x: mx, y: my, ends: ends.map((e) => [e.x + mx, e.y + my]) });
  }));
  return out;
}

function panel(w, h, r, depth, x, y, z) {
  const s = new THREE.Shape(), a = -w / 2, b = -h / 2;
  s.moveTo(a + r, b); s.lineTo(-a - r, b); s.quadraticCurveTo(-a, b, -a, b + r); s.lineTo(-a, -b - r);
  s.quadraticCurveTo(-a, -b, -a - r, -b); s.lineTo(a + r, -b); s.quadraticCurveTo(a, -b, a, -b - r);
  s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).translate(x, y, z);
}

export function wall() {
  const list = [[panel(1.3, 0.98, 0.03, 0.02, 0.8, 0.49, -0.13), 0x1c232e]];
  const rivet = (x, y, z, r) => list.push([new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(x, y, z), 0x6d7886]);
  for (let i = 0; i < 4; i++) {                  // one dark sign plate under each letter
    list.push([panel(0.291, 0.39, 0.012, 0.012, CX[i], CY, -0.085), 0x202a38]);
    for (const sx of [-0.126, 0.126]) for (const sy of [-0.175, 0.175]) rivet(CX[i] + sx, CY + sy, -0.067, 0.008);
  }
  list.push([panel(1.26, 0.04, 0.008, 0.05, 0.8, 0.315, -0.12), 0x3a4350], [panel(1.26, 0.025, 0.008, 0.035, 0.8, 0.79, -0.12), 0x3a4350]);
  for (let x = 0.2; x < 1.43; x += 0.122) { rivet(x, 0.315, -0.063, 0.007); rivet(x, 0.945, -0.103, 0.008); rivet(x, 0.045, -0.103, 0.008); }
  // bench rail below with offcuts of bar and a hammer lying on it
  list.push([panel(1.26, 0.05, 0.01, 0.16, 0.8, 0.13, -0.11), 0x4a3728]);
  const off = (w, x, y, a, c) => list.push([panel(w, 0.026, 0.003, 0.02, 0, 0, 0).rotateZ(a).translate(x, y, 0.0), c]);
  off(0.17, 0.4, 0.17, 0, 0x7c8794); off(0.11, 0.46, 0.196, 0.06, 0x8d98a5); off(0.09, 0.73, 0.17, 0, 0x6a7480);
  off(0.2, 1.05, 0.172, 0, 0x8a623f);
  list.push([panel(0.055, 0.085, 0.012, 0.045, 1.17, 0.198, -0.012), 0x59626e]);
  for (const x of [0.5, 1.1]) {
    list.push([new THREE.CylinderGeometry(0.008, 0.008, 0.07, 10).rotateX(Math.PI / 2).translate(x, 0.905, -0.075), 0x4a525e]);
    list.push([new THREE.SphereGeometry(0.052, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.35, 0.9, 1).translate(x, 0.86, -0.04), 0x7d8896]);
    list.push([new THREE.SphereGeometry(0.02, 16, 10).translate(x, 0.858, -0.04), 0xffe2a8]);
  }
  const m = new THREE.Mesh(merge(list), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.35 }));
  m.name = 'wall'; return m;
}
