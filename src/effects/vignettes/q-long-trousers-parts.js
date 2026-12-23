// Props of q-long-trousers: the far too long trouser legs (rewritten from a path), braces, tape measure, pins and the
// tailor's workshop (mirror, box, stool, cloth rolls, lamp). Geometry in unit space (u = 1) unless a u is taken.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, pillow } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const GREEN = 0x1d7350;
const DARK = new THREE.Color(0x124b35), BASE = new THREE.Color(GREEN), CREASE = new THREE.Color(0x49a57c);
const NS = 72, NM = 22;
// one trouser leg: set(u, points (Vector3, unit space, hip -> hem), piled 0..1)
export function trouserLeg(u) {
  const g = new THREE.BufferGeometry(), N = (NS + 1) * (NM + 1), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), idx = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NM; j++) { const a = i * (NM + 1) + j, b = a + 1, c = a + NM + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NM; j++) {
    const th = (j / NM) * Math.PI * 2, c = i >= NS - 5 ? CREASE : Math.abs(th - Math.PI / 2) < 0.2 ? CREASE : BASE;
    col.set([c.r, c.g, c.b], (i * (NM + 1) + j) * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x0e3c2a, emissiveIntensity: 0.75 }));
  mesh.name = 'trouser-leg'; mesh.frustumCulled = false;
  // the mouth of the leg, dark inside
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1, NM), new THREE.MeshBasicMaterial({ color: DARK, side: THREE.DoubleSide })); mouth.name = 'trouser-mouth';
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)], false, 'centripetal');
  const c = new THREE.Vector3(), t = new THREE.Vector3(), side = new THREE.Vector3(), n = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  const group = new THREE.Group(); group.name = 'leg'; group.add(mesh, mouth);
  return { group, set(points, piled) {
    curve.points = points; curve.updateArcLengths();
    const len = curve.getLength();
    for (let i = 0; i <= NS; i++) {
      const q = i / NS, s = q * len; curve.getPointAt(q, c); curve.getTangentAt(q, t);
      side.copy(X).addScaledVector(t, -t.x).normalize(); n.crossVectors(t, side).normalize();
      // below the ankle (s > 0.3) the empty cloth goes flat and wide, and bunches in thick folds over the foot
      const flat = THREE.MathUtils.smoothstep(s, 0.34, 0.46), bunch = piled * Math.exp(-(((s - 0.33) / 0.075) ** 2));
      const fold = 1 + bunch * (0.04 + 0.27 * Math.sin((s - 0.25) * 200)) + (i >= NS - 5 ? 0.13 : 0);
      const rw = (0.056 - 0.008 * THREE.MathUtils.smoothstep(s, 0.02, 0.3) + 0.016 * flat) * fold, rt = (0.054 - 0.01 * THREE.MathUtils.smoothstep(s, 0.02, 0.3) - 0.031 * flat) * fold;
      const shade = 1 - 0.5 * bunch * Math.max(0, -Math.sin((s - 0.25) * 200));
      for (let j = 0; j <= NM; j++) {
        const th = (j / NM) * Math.PI * 2, a = Math.cos(th) * rw, b = Math.sin(th) * rt, k = (i * (NM + 1) + j) * 3;
        pos[k] = (c.x + side.x * a + n.x * b) * u; pos[k + 1] = (c.y + side.y * a + n.y * b) * u; pos[k + 2] = (c.z + side.z * a + n.z * b) * u;
        const hue = i >= NS - 5 || Math.abs(th - Math.PI / 2) < 0.2 ? CREASE : BASE; col[k] = hue.r * shade; col[k + 1] = hue.g * shade; col[k + 2] = hue.b * shade;
      }
      if (i === NS) { mouth.position.copy(c).addScaledVector(t, -0.002).multiplyScalar(u); mouth.scale.set(rw * 0.92 * u, rt * 0.92 * u, 1);
        mouth.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, n, t.clone())); }
    }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  } };
}
// braces and buttons on the man's torso (hips at 0)
export function braces(u) {
  const list = [];
  for (const s of [-1, 1]) {
    list.push([tube([[s * 0.042, 0.03, 0.08], [s * 0.048, 0.1, 0.087], [s * 0.057, 0.18, 0.085], [s * 0.062, 0.235, 0.05], [s * 0.05, 0.252, -0.005]], 0.0095), 0x8e3b28]);
    list.push([G.sphere(0.012, s * 0.042, 0.038, 0.088, 1, 1, 0.6), 0xe8c56a]);
  }
  list.push([new THREE.TorusGeometry(0.083, 0.011, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.9).translate(0, 0.028, 0), 0x17573d]);
  return still(u, list, 'braces', { glow: 0.3 });
}
// a yellow tape measure round the tailor's neck (torso space)
export function tape(u) {
  const list = [[tube([[-0.052, 0.09, 0.094], [-0.052, 0.19, 0.09], [-0.05, 0.245, 0.045], [-0.03, 0.262, -0.035], [0.03, 0.262, -0.035], [0.05, 0.245, 0.045], [0.056, 0.17, 0.092], [0.06, 0.04, 0.096]], 0.008), 0xf3c63a]];
  for (let i = 0; i < 7; i++) list.push([rbox(0.014, 0.003, 0.004, 0.001).translate(0.058, 0.06 + i * 0.022, 0.104), 0x3a2a14]);
  return still(u, list, 'tape', { glow: 0.35 });
}
export function pin(u) {
  return still(u, [[G.cyl(0.0035, 0.0035, 0.065, 0, 0, 0, 0, 0, Math.PI / 2, 8), 0xe8eef8], [G.sphere(0.013, -0.036, 0, 0), 0xe0352f]], 'pin', { glow: 0.45, roughness: 0.3 });
}
// ---------------- the workshop ----------------
export function workBox(u, w, h, d) {
  const g = new THREE.Group(); g.name = 'box';
  g.add(solid(u, mat.wood(u, 0xa9713f, { along: 'x' }), 'box-body', rbox(w, h - 0.028, d, 0.012).translate(0, (h - 0.028) / 2, 0)));
  g.add(solid(u, mat.wood(u, 0xc08a52, { along: 'x' }), 'box-top', rbox(w + 0.03, 0.03, d + 0.025, 0.01).translate(0, h - 0.015, 0)));
  return g;
}
export function mirror(u) {
  const g = new THREE.Group(); g.name = 'mirror';
  const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; };
  const frame = arch(0.46, 1.02), hole = arch(0.38, 0.93); frame.holes.push(new THREE.Path(hole.getPoints(32).map((p) => new THREE.Vector2(p.x, p.y + 0.045))));
  g.add(solid(u, mat.wood(u, 0x7a4a2a, { along: 'y' }), 'mirror-frame', new THREE.ExtrudeGeometry(frame, { depth: 0.025, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.009, bevelSegments: 3, curveSegments: 32 }).translate(0, 0.07, 0)));
  const glass = new THREE.ShapeGeometry(arch(0.4, 0.95), 32).translate(0, 0.11, 0.008);
  g.add(still(u, [[glass, 0x9db7c2], [rbox(0.018, 0.55, 0.002, 0.001).rotateZ(-0.6).translate(-0.06, 0.68, 0.012), 0xc4d8df],
    [tube([[-0.19, 0.09, 0.01], [-0.23, 0.0, 0.07]], 0.014), 0x6a3e22], [tube([[0.19, 0.09, 0.01], [0.23, 0.0, 0.07]], 0.014), 0x6a3e22]], 'mirror-glass', { glow: 0.2, roughness: 0.35 }));
  return g;
}
export function furnish(u) {
  const list = [], roll = (x, y, c) => {
    list.push([G.cyl(0.058, 0.058, 0.2, x, y, -0.28, Math.PI / 2, 0, 0, 24), c], [G.torus(0.038, 0.005, Math.PI * 2, x, y, -0.178), 0xf4ead8], [G.cyl(0.016, 0.016, 0.008, x, y, -0.178, Math.PI / 2, 0, 0, 12), 0x6a4426]);
  };
  // a shelf of rolls
  for (const [y, cols] of [[0.3, [0x8d2f3c, 0xc9973a, 0x33507e]], [0.51, [0x6c4a78, 0xb9b2a4]]]) {
    list.push([pillow(0.42, 0.022, 0.22, 0.2).translate(1.22, y - 0.07, -0.28), 0x8a5a32]);
    cols.forEach((c, i) => roll(1.09 + i * 0.125 + (cols.length < 3 ? 0.05 : 0), y, c));
  }
  list.push([rbox(0.022, 0.48, 0.03, 0.006).translate(1.015, 0.24, -0.3), 0x6e4626], [rbox(0.022, 0.48, 0.03, 0.006).translate(1.42, 0.24, -0.3), 0x6e4626]);
  // a standing lamp
  list.push([G.cyl(0.011, 0.011, 0.9, 1.32, 0.45, -0.34), 0x3c3430], [G.cyl(0.07, 0.085, 0.022, 1.32, 0.012, -0.34), 0x3c3430],
    [new THREE.CylinderGeometry(0.065, 0.12, 0.14, 40, 1, true).translate(1.32, 0.95, -0.34), 0xffdc92], [G.sphere(0.04, 1.32, 0.9, -0.34), 0xfff2c4]);
  const m = still(u, list, 'furnish', { glow: 0.22 }); m.material = m.material.clone(); m.material.side = THREE.DoubleSide;
  return m;
}
export function stool(u, h) {
  const list = [[G.cyl(0.11, 0.11, 0.03, 0, h - 0.015, 0, 0, 0, 0, 32), 0xb98050]];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) list.push([tube([[x * 0.055, h - 0.02, z * 0.055], [x * 0.08, 0.008, z * 0.08]], 0.014), 0x7a4a28]);
  return still(u, list, 'stool', { glow: 0.22 });
}
