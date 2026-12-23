// Props of q-last-cicada: an old mossy trunk with roots, the earth under it, grass, a yellow leaf and a true-to-life cicada.
import * as THREE from 'three';
import { still, ball, tube, V3 } from './toy-people-kit.js';
import { kitMaterial } from '../pieces/kit-rig.js';
import { rand } from './timeline.js';

// recolour a still mesh point by point: fn(x, y, z, colour, normal) in unit space
function paint(u, m, fn) {
  const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { col.fromBufferAttribute(c, i); fn(p.getX(i) / u, p.getY(i) / u, p.getZ(i) / u, col, V3().fromBufferAttribute(n, i)); c.setXYZ(i, col.r, col.g, col.b); }
  return m;
}
const noise = (x, y) => Math.sin(x * 1.7 + Math.sin(y * 2.3) * 1.6) * Math.sin(y * 1.3 + Math.sin(x * 1.1) * 2.1);
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export const TRUNK = { x: 0.43, z: -0.15, r: 0.22 };
export function trunk(u) {
  const g = new THREE.CylinderGeometry(TRUNK.r, TRUNK.r, 1.62, 150, 130, true).translate(0, 0.77, 0), p = g.attributes.position, shade = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z);
    const furrow = Math.abs(Math.sin(a * 9 + 1.7 * Math.sin(y * 5.1 + a * 2) + 0.6 * Math.sin(y * 13 + a * 5)));
    const plate = sm(0.05, 0.5, furrow) * (0.8 + 0.2 * Math.sin(y * 31 + Math.sin(a * 17) * 3));
    const flare = 1 + 0.55 * Math.pow(Math.max(0, 0.3 - y) / 0.3, 2) * (1 + 0.5 * Math.sin(a * 5));
    const k = (flare + 0.11 * (plate - 0.7) + 0.02 * noise(a * 14, y * 40)) * (1 - 0.05 * y);
    p.setXYZ(i, x * k, y, z * k); shade[i] = plate;
  }
  g.computeVertexNormals();
  const m = still(u, [[g, 0x5a4636]], 'trunk', { glow: 0.05, roughness: 0.95 }), n = m.geometry.attributes.normal, c = m.geometry.attributes.color;
  const deep = new THREE.Color(0x1a120d), ridge = new THREE.Color(0x6e5844), grey = new THREE.Color(0x83776a), moss = new THREE.Color(0x4d6a22), moss2 = new THREE.Color(0x7d9433), col = new THREE.Color();
  for (let i = 0; i < c.count; i++) {
    const x = m.geometry.attributes.position.getX(i) / u, y = m.geometry.attributes.position.getY(i) / u, a = Math.atan2(x, m.geometry.attributes.position.getZ(i));
    col.copy(deep).lerp(ridge, shade[i]).lerp(grey, shade[i] * sm(0.1, 0.8, noise(a * 5, y * 9)));
    const mk = sm(0.15, 0.6, noise(a * 3.2 + 4, y * 4.6) + 0.75 * (0.35 - y) - 0.55 * Math.max(0, a));
    col.lerp(noise(a * 41, y * 60) > 0 ? moss : moss2, mk * (0.55 + 0.45 * shade[i]));
    col.multiplyScalar(0.7 + 1.1 * Math.pow(Math.max(0, n.getX(i) * 0.85 + n.getZ(i) * 0.2), 2) + 0.2 * noise(a * 60, y * 110));
    c.setXYZ(i, col.r, col.g, col.b);
  }
  m.position.set(TRUNK.x * u, 0, TRUNK.z * u); return m;
}
export const groundY = (z) => 0.02 + (0.27 - z) * 0.3;                    // the earth leans toward the viewer
export function ground(u) {
  const rows = 40, seg = 90, g = new THREE.RingGeometry(0.001, 1, seg, rows), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), r = Math.hypot(a, b), x = 0.79 + a * 0.66, z = -0.04 - b * 0.31;
    p.setXYZ(i, x, groundY(z) + 0.008 * noise(x * 31, z * 37) + 0.004 * noise(x * 90, z * 77) - 0.09 * Math.pow(r, 8), z);
  }
  g.computeVertexNormals();
  const m = still(u, [[g, 0x3b2a1c]], 'ground', { glow: 0.07, roughness: 1 });
  const soil = new THREE.Color(0x4a3422), dark = new THREE.Color(0x1d140e), moss = new THREE.Color(0x46581e);
  return paint(u, m, (x, y, z, c) => { c.copy(dark).lerp(soil, sm(-0.6, 0.7, noise(x * 23, z * 29) + 0.5 * noise(x * 71, z * 83))); c.lerp(moss, sm(0.25, 0.7, noise(x * 9 + 2, z * 11)) * sm(0.55, 0.25, x)); });
}
export function roots(u) {
  const l = [], root = (pts, r0) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => V3(...q))), g = new THREE.TubeGeometry(curve, 30, 1, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 11) / 30, c = curve.getPointAt(k), r = r0 * (1 - 0.85 * k) * (1 + 0.14 * noise(i * 0.9, k * 20)); p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r); }
    g.computeVertexNormals(); l.push([g, 0x4a382a]);
  };
  root([[0.55, 0.24, -0.04], [0.66, 0.12, 0.03], [0.68, 0.09, 0.14], [0.66, 0.02, 0.27]], 0.06);
  root([[0.6, 0.2, -0.14], [0.82, 0.18, -0.17], [1.02, 0.17, -0.13], [1.25, 0.12, -0.12]], 0.065);
  root([[0.35, 0.2, -0.02], [0.3, 0.1, 0.1], [0.22, 0.04, 0.2]], 0.06);
  for (let i = 0; i < 46; i++) { const x = 0.3 + rand(i, 1) * 0.95, z = -0.18 + rand(i, 2) * 0.4, r = 0.006 + rand(i, 3) * 0.013;
    l.push([ball(r, x, groundY(z), z, 1.3, 0.7, 1, 8), rand(i, 4) > 0.6 ? 0x6b6258 : 0x2e2218]); }
  return still(u, l, 'roots', { glow: 0.07, roughness: 1 });
}
export function grass(u) {
  const l = [];
  [[1.28, -0.08, 34, 0.24], [1.14, -0.24, 26, 0.2], [0.2, 0.08, 16, 0.14], [1.36, 0.08, 14, 0.13], [0.88, -0.29, 18, 0.13]].forEach(([cx, cz, n, h], k) => {
    for (let i = 0; i < n; i++) {
      const g = new THREE.PlaneGeometry(0.012, 1, 1, 8), p = g.attributes.position, H = h * (0.5 + 0.6 * rand(k * 40 + i, 5)), lean = (rand(k * 40 + i, 6) - 0.5) * 1.2;
      const x0 = cx + (rand(k * 40 + i, 7) - 0.5) * 0.14, z0 = cz + (rand(k * 40 + i, 8) - 0.5) * 0.08;
      for (let j = 0; j < p.count; j++) { const t = p.getY(j) + 0.5; p.setXYZ(j, x0 + p.getX(j) * (1 - t) + lean * H * t * t, groundY(z0) - 0.02 + H * (t - 0.25 * t * t * Math.abs(lean)), z0 + 0.04 * t * t); }
      g.computeVertexNormals(); l.push([g, [0x54702a, 0x7c8a34, 0x3c5424, 0x97893e][i % 4]]);
    }
  });
  return still(u, l, 'grass', { glow: 0.14 });
}
export function leaf(u) {
  const s = new THREE.Shape(), N = 36, w = (t) => 0.078 * Math.pow(Math.sin(Math.PI * Math.min(0.999, t * 0.92 + 0.03)), 0.85) * (1 - 0.35 * t);
  const pts = [];
  for (let i = 0; i <= N; i++) { const t = i / N; pts.push([w(t) * (i % 3 === 0 ? 1.1 : 1), -0.12 + 0.24 * t]); }
  s.moveTo(0, -0.125); pts.forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(0, 0.135); pts.reverse().forEach(([x, y]) => s.lineTo(-x, y));
  const curl = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 4.2 * p.getX(i) ** 2 + 1.2 * p.getY(i) ** 2); g.computeVertexNormals(); return g; };
  const flat = new THREE.ShapeGeometry(s).toNonIndexed(), l = [[curl(flat), 0xd9a81e]];
  l.push([curl(tube([[0, -0.165, 0.002], [0, -0.05, 0.003], [0.004, 0.05, 0.003], [0, 0.125, 0.002]], 0.0032, 24)), 0x8a5a14]);
  for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { const y = -0.09 + i * 0.038; l.push([curl(tube([[0, y, 0.002], [d * 0.028, y + 0.018, 0.002], [d * w((y + 0.15) / 0.24) * 0.85, y + 0.045, 0.002]], 0.0015, 10)), 0xa87616]); }
  for (const [g, c] of l.slice(1)) l.push([g.clone().translate(0, 0, -0.005), c]);
  const m = still(u, l, 'leaf', { glow: 0.16 });
  return paint(u, m, (x, y, z, c) => { if (noise(x * 90, y * 70) > 0.5) c.multiplyScalar(0.72); });
}

// the cicada: head up (+y), back toward +z. Body 0.3u, wings reach 0.44u from the head.
export function cicada(u) {
  const group = new THREE.Group(); group.name = 'cicada';
  const body = still(u, [
    [ball(1, 0, 0.042, 0.002, 0.07, 0.064, 0.05, 40), 0x24301a], [ball(1, 0, 0.092, 0.002, 0.069, 0.031, 0.046, 32), 0x4a5a24],
    [ball(1, 0, 0.122, 0, 0.056, 0.027, 0.036, 32), 0x1f2a18],
    [tube([[-0.034, -0.016, 0.038], [0, 0.004, 0.052], [0.034, -0.016, 0.038]], 0.0075, 16), 0x6c7a30],
    [tube([[-0.014, -0.006, 0.047], [0, 0.012, 0.056], [0.014, -0.006, 0.047]], 0.0055, 12), 0x8a8a3c],
    ...[-1, 1].flatMap((s) => [[tube([[s * 0.012, 0.085, 0.048], [s * 0.022, 0.055, 0.056], [s * 0.012, 0.025, 0.053]], 0.005, 16), 0x7d9a34],
      [tube([[s * 0.04, 0.082, 0.038], [s * 0.05, 0.05, 0.038], [s * 0.038, 0.02, 0.04]], 0.0055, 16), 0x6f8c2c],
      [tube([[s * 0.02, 0.138, 0.022], [s * 0.05, 0.155, 0.014], [s * 0.072, 0.153, 0]], 0.0022, 12), 0x3a3018],
      [ball(1, s * 0.022, -0.004, -0.034, 0.024, 0.036, 0.012, 20), 0xb9b08c]]),
    [tube([[0, 0.12, -0.033], [0, 0.07, -0.052], [0, 0.01, -0.05]], 0.006, 16), 0x8a7a4a],
    [ball(0.0052, 0, 0.133, 0.031), 0xd04a28], [ball(0.0052, -0.012, 0.121, 0.036), 0xd04a28], [ball(0.0052, 0.012, 0.121, 0.036), 0xd04a28],
  ], 'cbody', { glow: 0.22, roughness: 0.38 });
  paint(u, body, (x, y, z, c) => { if (z < -0.02 && y > -0.05 && Math.abs(x) > 0.045) c.lerp(new THREE.Color(0x9a8c58), 0.5); else if (noise(x * 150, y * 110) > 0.55) c.multiplyScalar(0.65); });
  const eyes = still(u, [[ball(0.026, -0.062, 0.122, 0.006, 0.95, 1, 0.95, 28), 0x52240f], [ball(0.026, 0.062, 0.122, 0.006, 0.95, 1, 0.95, 28), 0x52240f],
    [ball(0.0038, -0.068, 0.132, 0.029), 0xfff6e0], [ball(0.0038, 0.056, 0.132, 0.029), 0xfff6e0]], 'ceyes', { glow: 0.3, roughness: 0.12 });
  const prof = [];
  for (let i = 0; i <= 56; i++) { const t = i / 56; prof.push(new THREE.Vector2(0.001 + 0.062 * Math.pow(Math.sin(Math.PI * (0.02 + 0.58 * t)), 0.9) * (1 - 0.05 * Math.pow(1 - ((t * 7) % 1), 6)), -0.17 + 0.178 * t)); }
  const ab = still(u, [[new THREE.LatheGeometry(prof, 36).scale(1, 1, 0.74), 0x1c2016]], 'cabdomen', { glow: 0.22, roughness: 0.45 });
  paint(u, ab, (x, y, z, c) => {
    const seg = ((y + 0.17) / 0.178 * 7) % 1;
    if (z < -0.005) c.set(seg > 0.78 ? 0x6e6440 : 0xa89c72); else if (seg > 0.8) c.set(0x7a7a44); else if (Math.abs(x) > 0.045) c.set(0x6d705c);
  });
  group.add(body, eyes, ab);

  // wings: membrane and veins, built along -y from the root
  const wing = (s, len, wid, name) => {
    const g = new THREE.Group(); g.name = name;
    const X = (x) => s * x * wid, Y = (y) => -y * len;
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    sh.bezierCurveTo(X(0.6), Y(0.03), X(1.05), Y(0.5), X(0.72), Y(0.9));
    sh.bezierCurveTo(X(0.55), Y(1.04), X(0.12), Y(1.02), X(0), Y(0.88));
    sh.bezierCurveTo(X(-0.18), Y(0.6), X(-0.14), Y(0.2), 0, 0);
    const mem = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24).scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0xcfe6d8, emissive: 0x6a7a5c, emissiveIntensity: 0.6, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.27, side: THREE.DoubleSide, depthWrite: false }));
    mem.name = `${name}-membrane`;
    const v = [], line = (pts, r, col = 0x3c3a1e) => v.push([tube(pts.map(([x, y]) => [X(x), Y(y), 0.0012]), r, 24), col]);
    line([[0, 0], [0.4, 0.07], [0.76, 0.3], [0.87, 0.6], [0.72, 0.9]], 0.0042, 0x6f8a2e);
    line([[0.72, 0.9], [0.45, 1.01], [0.12, 0.98], [0, 0.88], [-0.11, 0.55], [-0.08, 0.25], [0, 0]], 0.0016);
    line([[0, 0], [0.28, 0.18], [0.55, 0.4], [0.68, 0.64], [0.8, 0.74]], 0.0022, 0x56682a);
    line([[0.55, 0.4], [0.5, 0.66], [0.58, 0.82], [0.62, 0.95]], 0.0014); line([[0.28, 0.18], [0.3, 0.48], [0.34, 0.7], [0.4, 0.99]], 0.0016);
    line([[0, 0], [0.12, 0.3], [0.13, 0.62], [0.18, 0.99]], 0.0018); line([[0, 0], [-0.02, 0.4], [-0.02, 0.66], [-0.02, 0.86]], 0.0015);
    line([[0.8, 0.74], [0.6, 0.72], [0.5, 0.66], [0.34, 0.7], [0.13, 0.62], [-0.02, 0.66], [-0.11, 0.55]], 0.0012);
    line([[0.82, 0.8], [0.62, 0.86], [0.58, 0.82], [0.4, 0.86], [0.17, 0.8], [-0.02, 0.8]], 0.001);
    g.add(mem, still(u, v, `${name}-veins`, { glow: 0.3, roughness: 0.3 })); return g;
  };
  const wings = [-1, 1].map((s) => { const g = new THREE.Group(); g.add(wing(s, 0.355, 0.108, 'fore')); const h = wing(s, 0.22, 0.09, 'hind'); h.position.z = -0.006 * u; h.rotation.z = s * 0.14; g.add(h); group.add(g); return { s, g }; });

  // legs: instanced bones between hip, knee, foot and claw
  const mat = kitMaterial(0.22, { roughness: 0.45 }); mat.vertexColors = false; mat.color.set(0x5c4c26);
  const bone = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.7, 1, 1, 10).translate(0, 0.5, 0), mat, 18), joint = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat, 18);
  bone.name = 'clegs'; joint.name = 'cjoints'; bone.frustumCulled = joint.frustumCulled = false; group.add(bone, joint);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V3(0, 1, 0), R = [0.0105, 0.0072, 0.0044];
  const legs = (fold, twitch) => {
    let i = 0;
    for (const s of [-1, 1]) [[0.085, 0.045, 0.085], [0.045, 0.01, 0.005], [0.005, -0.04, -0.09]].forEach(([y, ky, fy]) => {
      const mix = (a, b) => V3(s * a[0], a[1], a[2]).lerp(V3(s * b[0], b[1], b[2]), fold);
      const pts = [V3(s * 0.04, y, -0.03), mix([0.112, y + ky * 0.8, -0.04], [0.07, y + 0.008, -0.098]), mix([0.132 + twitch, y + fy * 0.7, -0.082], [0.02, y - 0.026, -0.094]), mix([0.152 + twitch, y + fy, -0.088], [0.012, y - 0.046, -0.078])];
      for (let j = 0; j < 3; j++, i++) {
        const d = V3().subVectors(pts[j + 1], pts[j]), len = d.length();
        Q.setFromUnitVectors(UP, d.normalize());
        bone.setMatrixAt(i, M.compose(pts[j].clone().multiplyScalar(u), Q, V3(R[j] * u, len * u, R[j] * u)));
        joint.setMatrixAt(i, M.compose(pts[j + 1].clone().multiplyScalar(u), Q, V3(1, 1, 1).multiplyScalar(R[j] * 0.8 * u)));
      }
    });
    bone.instanceMatrix.needsUpdate = joint.instanceMatrix.needsUpdate = true;
  };
  return { group, abdomen: ab, wings, legs };
}
export function shimmer(u) {                                             // rings of trembling light round the song
  const U = { uK: { value: 0 }, uP: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78 * u, 0.9 * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform float uK,uP; varying vec2 vUv; void main(){
      float r=length(vUv), a=atan(vUv.y,vUv.x);
      float w=pow(0.5+0.5*sin(r*30.0-uP+0.22*sin(a*5.0+uP*0.5)),2.5);
      float e=smoothstep(0.3,0.55,r)*(1.0-smoothstep(0.6,1.0,r));
      gl_FragColor=vec4(1.0,0.82,0.45,uK*e*(0.2*w+0.05)); }` }));
  m.name = 'shimmer'; return { mesh: m, U };
}
