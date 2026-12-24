// Props for 鳴る: the hill and stone base, the wooden bell tower with its curved tiled roof, the bronze bell, the striking
// log on ropes, maple, pine, pond, crows, the golden rings of sound. Unit space u = 1.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball, lathe, V3 } from './toy-people-kit.js';
import { solid, mat, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const BX = 1.04, TOP = 0.735, R = 0.185, H = 0.49, STRIKE = 0.37;   // the bell: middle, crown, mouth radius, height
export const BEAM = 0.775;
const wood = 0x6a3420;

export function ground(u) {
  const hill = new THREE.Shape(); hill.moveTo(0.15, 0); hill.splineThru([[0.2, 0.035], [0.45, 0.07], [0.9, 0.085], [1.3, 0.07], [1.52, 0.03]].map(([x, y]) => new THREE.Vector2(x, y))); hill.lineTo(1.52, 0); hill.lineTo(0.15, 0);
  const g = new THREE.Group(); g.name = 'ground';
  const list = [[G.slab(hill, 0.3, 0.02).translate(0, 0, -0.08), 0x23301f], [rbox(1.24, 0.035, 0.46, 0.008).translate(0.81, 0.085, -0.03), 0x6a6468], [rbox(1.17, 0.03, 0.4, 0.008).translate(0.8, 0.115, -0.03), 0x807880]];
  for (let i = 0; i < 11; i++) list.push([rbox(0.094, 0.026, 0.008, 0.004).translate(0.255 + i * 0.109, 0.086, 0.205), i % 2 ? 0x767076 : 0x8a828a]);
  g.add(still(u, list, 'hill', { glow: 0.22, roughness: 0.9 }));
  return g;
}
export function hills(u) {
  const ridge = (pts, z) => { const s = new THREE.Shape(); s.moveTo(1.62, 0); s.lineTo(0.42, 0); s.splineThru(pts.map(([x, y]) => new THREE.Vector2(x, y))); s.lineTo(1.62, 0); return G.extrude(s, 0.004).translate(0, 0, z); };
  const g = new THREE.Group(); g.name = 'hills';
  for (const [name, color, pts, z] of [['far-ridge', 0x5a4a78, [[0.44, 0.12], [0.62, 0.42], [0.82, 0.3], [1.15, 0.52], [1.4, 0.36], [1.62, 0.46]], -0.46], ['near-ridge', 0x2e2a4a, [[0.42, 0.05], [0.6, 0.2], [0.85, 0.16], [1.15, 0.27], [1.38, 0.18], [1.62, 0.3]], -0.4]])
    g.add(solid(u, new THREE.MeshBasicMaterial({ color }), name, ridge(pts, z)));
  return g;
}

// the roof surface: a hipped, curved slope from the eave (v 0) to the ridge (v 1), corners turned up
const roofAt = (a, v, side = 1, lift = 0) => { const half = 0.57 - 0.32 * v, x = 0.89 + a * half; return V3(x, 0.8 + 0.27 * Math.pow(v, 1.5) + 0.085 * Math.pow(Math.abs(a), 4) * (1 - v) + lift, side > 0 ? 0.24 - 0.27 * v : -0.3 + 0.27 * v); };
function slope(side) {
  const nu = 30, nv = 12, P = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...roofAt(i / nu * 2 - 1, j / nv, side).toArray());
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(...(side > 0 ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const curve = (fn, n, r, seg = 20) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => fn(i / n))), seg, r, 7);
export function tower(u) {
  const g = new THREE.Group(); g.name = 'tower';
  const posts = [];
  for (const [x, z] of [[0.43, 0.13], [1.34, 0.13], [0.52, -0.2], [1.27, -0.2]]) posts.push(new THREE.CylinderGeometry(0.027, 0.033, 0.72, 20).translate(x, 0.47, z), new THREE.CylinderGeometry(0.044, 0.05, 0.035, 20).translate(x, 0.145, z));
  posts.push(rbox(1.0, 0.05, 0.05, 0.01).translate(0.895, BEAM + 0.045, 0.13), rbox(0.86, 0.045, 0.045, 0.01).translate(0.895, BEAM + 0.04, -0.2), rbox(0.82, 0.045, 0.045, 0.01).translate(0.89, BEAM, -0.02),
    rbox(0.05, 0.045, 0.36, 0.01).translate(0.48, BEAM + 0.03, -0.035), rbox(0.05, 0.045, 0.36, 0.01).translate(1.31, BEAM + 0.03, -0.035));
  g.add(solid(u, mat.wood(u, wood, { along: 'y' }), 'timber', ...posts));
  const tile = new THREE.MeshStandardMaterial({ color: 0x5a6a86, emissive: 0x222c46, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide });
  const ribs = [];
  for (let i = 0; i <= 18; i++) { const a = i / 18 * 2 - 1; ribs.push(curve((v) => roofAt(a, v, 1, 0.007), 8, 0.0105, 12)); ribs.push(new THREE.SphereGeometry(0.016, 10, 8).translate(...roofAt(a, 0, 1, 0.006).toArray())); }
  g.add(solid(u, tile, 'tiles', slope(1), slope(-1), ...ribs,
    curve((t) => roofAt(t * 2 - 1, 1, 1, 0.012), 6, 0.028), curve((t) => roofAt(t * 2 - 1, 0, 1, -0.008), 12, 0.013, 36),
    ...[-1, 1].map((s) => curve((v) => roofAt(s, v, 1, 0.016), 8, 0.018)), ...[-1, 1].map((s) => tube([[0.89 + s * 0.24, 1.08, -0.03], [0.89 + s * 0.285, 1.115, -0.03], [0.89 + s * 0.27, 1.15, -0.03], [0.89 + s * 0.235, 1.14, -0.03]], 0.015, 20))));
  return g;
}

export function bell(u) {
  const g = new THREE.Group(); g.name = 'bell';                       // origin at the crown: it swings and trembles from there
  const bronze = new THREE.MeshPhysicalMaterial({ color: 0x47755c, emissive: 0x1d3a30, emissiveIntensity: 0.55, roughness: 0.38, metalness: 0.55, clearcoat: 0.3, side: THREE.DoubleSide });
  const prof = [[R * 0.86, -H], [R, -H + 0.004], [R * 1.01, -H + 0.035], [R * 0.93, -H + 0.075], [R * 0.86, -H * 0.55], [R * 0.82, -H * 0.3], [R * 0.76, -H * 0.17], [R * 0.6, -H * 0.11], [R * 0.3, -H * 0.085], [0, -H * 0.082]];
  const rAt = (y) => { for (let i = 1; i < 8; i++) if (prof[i][1] >= y && prof[i - 1][1] <= y) return prof[i - 1][0] + (prof[i][0] - prof[i - 1][0]) * (y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]); return R * 0.85; };
  const parts = [lathe(prof, 1, 56)], band = (y, t = 0.008) => parts.push(G.torus(rAt(y) + 0.001, t, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, y, 0));
  band(-H + 0.022, 0.012); band(-H + 0.085); band(-H * 0.55); band(-H * 0.5); band(-H * 0.2);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.5; parts.push(tube(Array.from({ length: 6 }, (_, i) => { const y = -H + 0.08 + i * (H * 0.8 - 0.08) / 5, r = rAt(y) + 0.002; return [Math.sin(a) * r, y, Math.cos(a) * r]; }), 0.0065, 20)); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 28; i++) { if (i % 7 > 4) continue; const y = -H * 0.23 - j * 0.033, a = i / 28 * Math.PI * 2 + 0.5 + 0.17, r = rAt(y); parts.push(new THREE.SphereGeometry(0.0115, 10, 8).translate(Math.sin(a) * r, y, Math.cos(a) * r)); }
  const sy = STRIKE - TOP;
  for (const a of [-Math.PI / 2 + 0.55, -Math.PI / 2]) parts.push(new THREE.CylinderGeometry(0.04, 0.044, 0.014, 24).rotateZ(Math.PI / 2).rotateY(a + Math.PI / 2 + Math.PI).translate(Math.sin(a) * rAt(sy), sy, Math.cos(a) * rAt(sy)));
  parts.push(G.torus(0.043, 0.015, Math.PI, 0, -0.038, 0, 0), new THREE.CylinderGeometry(0.02, 0.02, 0.05, 16).translate(0, 0.02, 0));
  g.add(solid(u, bronze, 'bronze', ...parts.map((p) => p.index ? p : p.setIndex([...Array(p.attributes.position.count).keys()]))));
  return g;
}

export const LOG = 0.32, LR = 0.047;
export function log(u) {
  const g = new THREE.Group(); g.name = 'log';
  g.add(solid(u, mat.wood(u, 0xa8743e), 'log-wood', lathe([[0, -LOG / 2], [LR - 0.008, -LOG / 2], [LR, -LOG / 2 + 0.01], [LR, LOG / 2 - 0.01], [LR - 0.008, LOG / 2], [0, LOG / 2]], 1, 32).rotateZ(-Math.PI / 2)));
  g.add(still(u, [-0.09, 0.09].map((x) => [G.torus(LR + 0.002, 0.008, Math.PI * 2, 0, 0, 0, 0).rotateY(Math.PI / 2).translate(x, 0, 0), 0xd8c090]).concat([-1, 1].map((s) => [G.torus(LR * 0.55, 0.0035, Math.PI * 2, 0, 0, 0, 0).rotateY(Math.PI / 2).translate(s * (LOG / 2 + 0.001), 0, 0), 0x6a4420])), 'log-bands'));
  return g;
}
export const cord = (u, name, color = 0xc8ae78, r = 0.0075) => solid(u, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, roughness: 0.9 }), name, new THREE.CylinderGeometry(r, r, 1, 8).translate(0, 0.5, 0));

// five-pointed leaves: a crown that lets some go
export function maple(u) {
  const sh = new THREE.Shape(), Rr = [1, 0.42, 0.85, 0.36, 0.62, 0.2, 0.62, 0.36, 0.85, 0.42], A = [90, 65, 30, 0, -35, -90, 215, 180, 150, 115];
  Rr.forEach((r, i) => sh[i ? 'lineTo' : 'moveTo'](Math.cos(A[i] * Math.PI / 180) * r, Math.sin(A[i] * Math.PI / 180) * r));
  const N = 170, mesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x3a0806 }), N);
  mesh.name = 'maple-leaves'; mesh.frustumCulled = false; mesh.userData.flies = true;
  const at = [];
  for (let i = 0; i < N; i++) { const a = i * 2.4, d = Math.sqrt(rand(i, 5)), c = [[1.46, 0.52, 0.13, 0.15], [1.52, 0.36, 0.1, 0.1], [1.41, 0.65, 0.09, 0.08]][i % 3];
    at.push([c[0] + Math.cos(a) * d * c[2], c[1] + Math.sin(a) * d * c[3], 0.02 + rand(i, 1) * 0.12, 0.03 + rand(i, 2) * 0.017, rand(i, 3) * 6]);
    mesh.setColorAt(i, new THREE.Color([0xc8281c, 0xe0481c, 0xa81a20, 0xf06a20][i % 4])); }
  const trunk = still(u, [[tube([[1.47, 0.04, 0.05], [1.44, 0.22, 0.04], [1.49, 0.38, 0.04], [1.44, 0.56, 0.03]], 0.022), 0x3a241c], [tube([[1.45, 0.3, 0.04], [1.39, 0.46, 0.06], [1.4, 0.62, 0.06]], 0.011), 0x3a241c]], 'maple-trunk');
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V3(), s = V3();
  return { mesh, trunk, set(v, t, loop) {
    at.forEach(([x, y, z, k, rz], i) => {
      let X = x, Y = y, Z = z, S = k, turn = rz + Math.sin(t / loop * Math.PI * 8 + i) * 0.1, tip = 0;
      if (i % 4 === 0) {                                              // shaken loose when the ring arrives; new buds at the end
        const start = 6.0 + rand(i, 8) * 1.1, f = Math.min(1, Math.max(0, (v - start) / (1.4 + rand(i, 9))));
        const floor = 0.11 + rand(i, 4) * 0.02;
        Y = y + (floor - y) * f; X = x - (0.12 + 0.18 * rand(i, 6)) * f + 0.035 * Math.sin(f * 11 + i) * (1 - f); Z = z + 0.14 * f; turn += f * 7; tip = f * 5;
        if (v > 8.8) { const b = Math.min(1, (v - 8.8) / 0.35); if (b < 1) S = k * (1 - b); else { X = x; Y = y; Z = z; turn = rz; tip = 0; S = k * Math.min(1, Math.max(0, (v - 9.2) / 0.6)); } }
      }
      M.compose(p.set(X * u, Y * u, Z * u), q.setFromEuler(e.set(tip, 0, turn)), s.setScalar(Math.max(1e-4, S * u))); mesh.setMatrixAt(i, M);
    });
    mesh.instanceMatrix.needsUpdate = true;
  } };
}
export function pine(u) {
  const list = [[tube([[1.5, 0.06, -0.3], [1.53, 0.4, -0.3], [1.47, 0.68, -0.3], [1.49, 0.93, -0.3]], 0.022), 0x3a2622], [tube([[1.51, 0.55, -0.3], [1.4, 0.64, -0.29], [1.33, 0.65, -0.29]], 0.009), 0x3a2622]];
  [[1.49, 0.95, 0.09], [1.42, 0.86, 0.1], [1.54, 0.8, 0.09], [1.34, 0.67, 0.09], [1.52, 0.62, 0.11], [1.45, 0.73, 0.08]].forEach(([x, y, r], j) => {
    for (let i = 0; i < 9; i++) list.push([ball(r * (0.34 + 0.12 * rand(j, i)), x + (i - 4) * r * 0.22, y + 0.022 * rand(i, j) - Math.abs(i - 4) * 0.005, -0.29 + 0.02 * (i % 2), 1.3, 0.75, 1, 12), [0x1f4a3a, 0x2a5a44, 0x173a30][(i + j) % 3]]);
  });
  return still(u, list, 'pine', { glow: 0.35 });
}
export function crow(u) {
  const g = new THREE.Group(); g.name = 'crow'; g.userData.flies = true;
  g.add(still(u, [[ball(0.022, 0, 0, 0, 1.6, 0.9, 0.9, 16), 0x6a5a88], [ball(0.015, 0.034, 0.012, 0), 0x6a5a88], [tube([[0.044, 0.012, 0], [0.062, 0.008, 0]], 0.004, 4), 0x2a2420], [ball(0.016, -0.04, -0.002, 0, 1.6, 0.25, 0.8), 0x6a5a88]], 'crow-body', { glow: 0.1 }));
  const wm = new THREE.MeshBasicMaterial({ color: 0x9a86b8, side: THREE.DoubleSide });
  const wings = [-1, 1].map((s) => { const sh = new THREE.Shape(); sh.moveTo(0.02, 0); sh.quadraticCurveTo(0.012, 0.06, -0.03, 0.09); sh.quadraticCurveTo(-0.022, 0.045, -0.026, 0); const w = solid(u, wm, 'crow-wing', new THREE.ShapeGeometry(sh).rotateX(s * Math.PI / 2)); g.add(w); return [w, s]; });
  return { group: g, flap(a) { for (const [w, s] of wings) w.rotation.x = -s * a; } };
}
export function pond(u, loop) {
  const U = { since: { value: -1 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46 * u, 0.2 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float since, ph; varying vec2 q;
    void main(){ float d = length(q); if (d > 1.) discard;
      vec3 c = mix(vec3(.12, .09, .25), vec3(.55, .25, .22), smoothstep(-.6, .9, q.y + .12 * sin(q.x * 7. + ph * 6.283)));
      float k = since < 0. ? 0. : exp(-since * .45) * smoothstep(0., .25, since);
      float w = smoothstep(.55, .95, sin((d * 4.2 - since * 1.3) * 6.283)) * step(d, since * .7);
      c = mix(c, vec3(1., .75, .38), w * k);
      c = mix(c, vec3(.5, .45, .55), smoothstep(.9, 1., d));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` }));
  m.name = 'pond'; m.rotation.x = -1.2;
  return { mesh: m, set(since, t) { U.since.value = since; U.ph.value = (t / loop) % 1; } };
}
// the sound: slow golden rings from the middle of the bell, one after another, each softer; never over the word or label
export function rings(u) {
  const x0 = 0.13, x1 = 1.58, y0 = 0.005, y1 = 1.19, cy = 0.47;
  const U = { since: { value: -1 }, fade: { value: 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * u, (y1 - y0) * u).translate((x0 + x1) / 2 * u, (y0 + y1) / 2 * u, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uU: { value: 1 / u } },
    vertexShader: 'varying vec2 q; uniform float uU; void main(){ q = position.xy * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float since, fade; varying vec2 q;
    void main(){ vec2 d = q - vec2(${BX}, ${cy}); d.y *= 1.08; float r = length(d), a = 0.;
      for (int i = 0; i < 6; i++) { float s = since - float(i) * .52; if (s <= 0.) continue;
        float R = .17 + s * .27, w = .012 + s * .005, k = smoothstep(0., .25, s) * (1. - smoothstep(.65, 1.1, R)) * (1. - float(i) * .09);
        a += k * (exp(-pow((r - R) / w, 2.)) + .22 * exp(-pow((r - R + .03) / .04, 2.))); }
      a *= smoothstep(.13, .2, q.x) * smoothstep(1.58, 1.46, q.x) * smoothstep(.005, .07, q.y) * smoothstep(1.19, 1.08, q.y) * fade;
      gl_FragColor = vec4(1., .74, .26, clamp(a, 0., .92));
      #include <colorspace_fragment>
    }` }));
  m.name = 'sound-rings'; m.renderOrder = 3; m.userData.flies = true;
  return { mesh: m, set(since, fade) { U.since.value = since; U.fade.value = fade; m.visible = since > 0 && fade > 0.01; } };
}
