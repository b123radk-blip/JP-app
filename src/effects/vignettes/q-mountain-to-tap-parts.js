// Props for 水道, one flat clear diagram: cut earth, mountain, dam and lake, glass pipes that fill, filter basin, pump
// wheel, house wall, brass tap, white basin, glass, fish. White, deep blue, brass, warm grey. Unit space u = 1.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball, lathe, V3 } from './toy-people-kit.js';
import { solid, mat, rbox } from './scene-kit.js';

export const C = { white: 0xf4f1ea, blue: 0x1250c8, deep: 0x0a2f86, brass: 0xc9973c, grey: 0x8c8076, earth: 0x6d6158, dark: 0x4a413c };
const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return s; };
const slab = (pts, z, d = 0.02) => G.slab(shape(pts), d, 0.006).translate(0, 0, z);
const flat = (u, list, name) => still(u, list, name, { glow: 0.42, roughness: 0.85 });

export function land(u) {
  const g = new THREE.Group(); g.name = 'land';
  const earth = [[slab([[0.64, 0], [1.46, 0], [1.46, 0.68], [1.06, 0.66], [0.99, 0.6], [0.92, 0.45], [0.64, 0.45]], -0.12), C.earth],
    [slab([[0.64, 0.425], [0.93, 0.425], [0.93, 0.462], [0.64, 0.462]], -0.105, 0.03), C.dark]];
  for (let i = 0; i < 5; i++) earth.push([rbox(0.028, 0.006, 0.004, 0.002).translate(0.665 + i * 0.058, 0.445, -0.085), C.white]);
  for (let i = 0; i < 34; i++) { const x = 0.68 + ((i * 0.7549) % 1) * 0.74, y = 0.03 + ((i * 0.5698) % 1) * 0.36; earth.push([ball(0.011 + (i % 3) * 0.005, x, y, -0.108, 1.5, 0.8, 0.3, 10), i % 2 ? C.dark : 0x7c6f64]); }
  const snow = [[1.24, 1.15], [1.33, 1.04], [1.37, 0.985], [1.325, 0.99], [1.29, 0.95], [1.25, 1.0], [1.2, 0.955], [1.165, 0.995], [1.12, 0.98], [1.16, 1.05]];
  earth.push(...[[slab([[0.9, 0.68], [1.05, 0.9], [1.1, 0.93], [1.24, 1.15], [1.34, 1.03], [1.4, 1.0], [1.5, 0.86], [1.5, 0.66]], -0.24), 0x9a948e],
    [slab([[1.24, 1.15], [1.34, 1.03], [1.4, 1.0], [1.5, 0.86], [1.5, 0.66], [1.34, 0.68], [1.3, 0.92]], -0.228, 0.006), 0x736c68], [slab(snow, -0.218, 0.008), C.white]]);
  earth.push(...[[slab([[1.02, 0.655], [1.46, 0.67], [1.46, 0.845], [1.02, 0.845]], -0.11, 0.015), C.blue], [slab([[1.02, 0.835], [1.46, 0.835], [1.46, 0.85], [1.02, 0.85]], -0.088, 0.008), 0x8fc4ff]]);
  earth.push(...[[slab([[0.945, 0.585], [1.055, 0.585], [1.035, 0.875], [0.99, 0.875]], -0.085, 0.035), C.white], [rbox(0.07, 0.018, 0.06, 0.005).translate(1.013, 0.88, -0.068), C.grey]]);
  // the house: a cut wall with the slot the pipe climbs in, a roof; and a small neighbour on the street
  const house = [[slab([[0.19, 0], [0.665, 0], [0.665, 0.75], [0.19, 0.75]], -0.105), 0xc9bfb2], [slab([[0.568, 0.08], [0.632, 0.08], [0.632, 0.585], [0.568, 0.585]], -0.078, 0.004), C.dark],
    [slab([[0.15, 0.735], [0.42, 0.93], [0.7, 0.735]], -0.11, 0.05), C.grey], [slab([[0.14, 0.73], [0.71, 0.73], [0.71, 0.757], [0.14, 0.757]], -0.08, 0.04), C.white],
    [slab([[0.73, 0.46], [0.85, 0.46], [0.85, 0.565], [0.73, 0.565]], -0.11, 0.03), C.white], [slab([[0.715, 0.555], [0.79, 0.625], [0.865, 0.555]], -0.108, 0.035), C.grey]];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) house.push([rbox(0.078, 0.05, 0.008, 0.004).translate(0.245 + i * 0.084 + j * 0.02, 0.36 + j * 0.056, -0.09), 0xd8d0c4]);
  g.add(flat(u, [...earth, ...house], 'land'));
  const win = solid(u, new THREE.MeshBasicMaterial({ color: 0x3a332f }), 'window', rbox(0.04, 0.042, 0.006, 0.004).translate(0.79, 0.515, -0.086));
  g.add(win);
  return { group: g, win };
}

// a path with round corners through the points (z fixed per point)
export function path(pts, R = 0.045) {
  const P = pts.map((p) => V3(...p)), c = new THREE.CurvePath(); let from = P[0];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i].clone().add(P[i - 1].clone().sub(P[i]).setLength(Math.min(R, P[i].distanceTo(P[i - 1]) / 2))), b = P[i].clone().add(P[i + 1].clone().sub(P[i]).setLength(Math.min(R, P[i].distanceTo(P[i + 1]) / 2)));
    c.add(new THREE.LineCurve3(from, a)); c.add(new THREE.QuadraticBezierCurve3(a, P[i], b)); from = b;
  }
  c.add(new THREE.LineCurve3(from, P.at(-1))); return c;
}
// glass pipes (one mesh for all) and, inside each, water that fills from its start up to `front` (0..1)
export function pipes(u, curves) {
  const g = new THREE.Group(); g.name = 'pipes';
  const glass = new THREE.MeshStandardMaterial({ color: 0xeef6ff, emissive: 0xb8cce0, emissiveIntensity: 0.55, roughness: 0.15, transparent: true, opacity: 0.3, depthWrite: false });
  const geo = (c, r) => new THREE.TubeGeometry(c, Math.ceil(c.getLength() * 150), r, 10);
  const shell = solid(u, glass, 'pipe-glass', ...curves.map((c) => geo(c, 0.027))); shell.renderOrder = 2; g.add(shell);
  const fills = curves.map((c) => {
    const U = { front: { value: 0 }, flow: { value: 0 }, len: { value: c.getLength() } };
    const m = solid(u, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 q; varying vec3 n; void main(){ q = uv; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float front, flow, len; varying vec2 q; varying vec3 n;
      void main(){ if (q.x > front) discard; float s = q.x * len, d = smoothstep(.82, .98, sin((s * 17. - flow) * 6.2831853));
        vec3 c = mix(vec3(.001, .015, .16), vec3(.004, .085, .56), max(n.z, 0.)); c = mix(c, vec3(.3, .62, 1.), d * .5);
        c = mix(c, vec3(.8, .94, 1.), smoothstep(.04, 0., (front - q.x) * len) * step(front, .999));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }), 'pipe-water', geo(c, 0.0215));
    g.add(m); return { m, U };
  });
  const collars = [];
  for (const c of curves) for (const at of [0.04, 0.96]) { const p = c.getPointAt(at), d = c.getTangentAt(at); collars.push([G.cyl(0.033, 0.033, 0.018, 0, 0, 0, 0, 0, 0, 16).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d)).translate(p.x, p.y, p.z), C.brass]); }
  g.add(still(u, collars, 'collars', { glow: 0.3, roughness: 0.35 }));
  return { group: g, set(i, front, flow) { const f = fills[i]; f.U.front.value = front; f.U.flow.value = flow; f.m.visible = front > 0.002; } };
}

export const FX = 1.2, FY = 0.3, FR = 0.125;
export function filter(u) {
  const g = new THREE.Group(); g.name = 'filter';
  const back = [[new THREE.CylinderGeometry(FR, FR, 0.02, 40).rotateX(Math.PI / 2).translate(FX, FY, -0.09), 0xe8e4dc]], bits = [];
  for (let i = 0; i < 120; i++) { const x = (((i * 0.7549) % 1) * 2 - 1) * FR * 0.93, y = -FR * 0.9 + ((i * 0.5698) % 1) * FR * 0.72, w = Math.sqrt(FR * FR - y * y) * 0.93; if (Math.abs(x) < w) bits.push([ball(0.0085, FX + x, FY + y, -0.02, 1, 0.8, 0.6, 8), [0xc8b08a, 0xb89c74, 0xd8c4a0][i % 3]]); }
  for (let i = 0; i < 26; i++) { const x = -0.09 + (i % 9) * 0.023 + (i % 2) * 0.006, y = -0.012 + Math.floor(i / 9) * 0.021; bits.push([ball(0.0125, FX + x, FY + y, -0.02, 1.2, 0.85, 0.6, 10), i % 2 ? C.grey : 0xa49a90]); }
  g.add(flat(u, [...back, ...bits], 'sand-stones'));
  g.add(still(u, [[G.torus(FR, 0.014, Math.PI * 2, FX, FY, -0.025, 0), C.brass]], 'filter-rim', { glow: 0.3, roughness: 0.35 }));
  const U = { level: { value: 0 } };
  const water = solid(u, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float level; varying vec2 q; void main(){ if (q.y > level) discard; vec3 c = mix(vec3(.02, .16, .68), vec3(.1, .42, .95), q.y); c = mix(c, vec3(.7, .9, 1.), step(level - .035, q.y));\n gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' }), 'filter-water', new THREE.CircleGeometry(FR - 0.008, 40).translate(FX, FY, -0.072));
  g.add(water);
  return { group: g, set(k) { U.level.value = k; water.visible = k > 0.01; } };
}

export function wheel(u) {
  const g = new THREE.Group(); g.name = 'pump';
  g.add(still(u, [[G.torus(0.082, 0.012, Math.PI * 2, 0, 0, -0.035, 0), C.white], [new THREE.CircleGeometry(0.08, 36).translate(0, 0, -0.07), C.dark]], 'pump-case'));
  const rot = new THREE.Group(); rot.name = 'pump-wheel';
  const list = [[G.cyl(0.018, 0.018, 0.03, 0, 0, 0.012, Math.PI / 2, 0, 0, 20), C.white]];
  for (let i = 0; i < 6; i++) list.push([rbox(0.058, 0.017, 0.016, 0.007).translate(0.04, 0, 0.012).rotateZ(i * Math.PI / 3), C.brass]);
  rot.add(still(u, list, 'vanes', { glow: 0.35, roughness: 0.35 })); g.add(rot);
  return { group: g, turn(a) { rot.rotation.z = a; } };
}

// the tap is modelled around its wall flange and then enlarged by K about it
const K = 1.32, F = [0.47, 0.545, -0.045], big = (x, y, z) => [x, y, z].map((v, i) => F[i] + (v - F[i]) * K);
const H = big(0.43, 0.645, 0.14), S = big(0.36, 0.475, 0.17);
export const TAP = { hx: H[0], hy: H[1], hz: H[2], r: 0.062 * K, sx: S[0], sy: S[1], sz: S[2], k: K, at: F.map((v) => v * (1 - K)) };
export function tap(u) {
  const g = new THREE.Group(); g.name = 'tap';
  const brass = mat.metal(C.brass);
  g.add(solid(u, brass, 'tap-body',
    new THREE.CylinderGeometry(0.05, 0.05, 0.016, 32).rotateX(Math.PI / 2).translate(0.47, 0.545, -0.045),
    tube([[0.47, 0.545, -0.045], [0.455, 0.55, 0.05], [0.425, 0.555, 0.12]], 0.029, 24), ball(0.042, 0.42, 0.555, 0.13, 1, 1, 1, 28),
    tube([[0.42, 0.555, 0.13], [0.385, 0.565, 0.15], [0.362, 0.545, 0.166], [0.36, 0.49, 0.17]], 0.024, 32),
    G.cyl(0.031, 0.029, 0.028, 0.36, 0.487, 0.17, 0, 0, 0, 32), G.cyl(0.014, 0.02, 0.07, 0.425, 0.6, 0.13, 0, 0, 0, 24)));
  const handle = new THREE.Group(); handle.name = 'handle'; const R = TAP.r;
  handle.add(solid(u, brass, 'cross',
    new THREE.CylinderGeometry(0.012, 0.012, R * 2, 16), new THREE.CylinderGeometry(0.012, 0.012, R * 2, 16).rotateZ(Math.PI / 2),
    ...[0, 1, 2, 3].map((i) => ball(0.02, R * Math.cos(i * Math.PI / 2), R * Math.sin(i * Math.PI / 2), 0, 1, 1, 1, 20)), ball(0.024, 0, 0, 0.004, 1, 1, 0.7, 24)));
  handle.add(still(u, [[ball(0.009, 0, 0, 0.022, 1, 1, 0.5, 14), C.white]], 'cap'));
  handle.scale.setScalar(K);
  const body = g.children[0]; body.scale.setScalar(K); body.position.set(...TAP.at.map((v) => v * u));
  g.add(handle);
  return { group: g, handle };
}

export const BX = 0.35, BZ = 0.2, FLOOR = 0.118, GH = 0.225;
export function basin(u) {
  const g = new THREE.Group(); g.name = 'basin';
  const bowl = solid(u, mat.china(C.white), 'bowl', lathe([[0, 0.085], [0.1, 0.09], [0.15, 0.12], [0.168, 0.158], [0.156, 0.164], [0.138, 0.134], [0.095, FLOOR - 0.002], [0, FLOOR - 0.006]], 0.62, 48),
    lathe([[0.062, 0], [0.04, 0.02], [0.032, 0.06], [0.055, 0.092], [0, 0.095]], 0.62, 32));
  bowl.position.set(BX * u, 0, BZ * u); g.add(bowl);
  g.add(still(u, [[G.torus(0.162, 0.005, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).scale(1, 1, 0.62).translate(BX, 0.162, BZ), C.deep]], 'bowl-line'));
  return g;
}
export function glass(u) {
  const g = new THREE.Group(); g.name = 'glass';
  const shell = solid(u, new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, emissive: 0x88aac8, emissiveIntensity: 0.35, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), 'glass-wall',
    lathe([[0, 0], [0.047, 0], [0.051, 0.008], [0.062, GH], [0.059, GH], [0.047, 0.016], [0, 0.014]]));
  shell.renderOrder = 4; g.add(shell);
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xffffff }), 'glass-lip', G.torus(0.0605, 0.003, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, GH, 0)));
  const water = solid(u, new THREE.MeshStandardMaterial({ color: 0x1a68e0, emissive: 0x0c3a98, roughness: 0.15, transparent: true, opacity: 0.85 }), 'glass-water', new THREE.CylinderGeometry(0.056, 0.048, 1, 32).translate(0, 0.5, 0));
  water.position.y = 0.015 * u; water.renderOrder = 3; g.add(water);
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(u, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfe4ff, emissiveIntensity: 0.6, roughness: 0.1 }), 34);
  beads.name = 'cold-beads'; beads.frustumCulled = false; beads.renderOrder = 5; g.add(beads);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V3(), s = V3();
  return { group: g, set(fill, cold) {
    const h = fill * (GH - 0.045); water.scale.y = Math.max(0.001, h); water.visible = fill > 0.01;
    for (let i = 0; i < 34; i++) {
      const a = -1.35 + ((i * 0.7549) % 1) * 2.7, y = 0.025 + ((i * 0.5698) % 1) * 0.135, r = 0.049 + y * 0.064, k = Math.min(1, Math.max(0, cold * 2.2 - (i % 7) * 0.17)) * (0.0036 + 0.0024 * (i % 3) / 2);
      M.compose(p.set(Math.sin(a) * r, y, Math.cos(a) * r).multiplyScalar(u), q, s.set(k, k * 1.35, k * 0.7)); beads.setMatrixAt(i, M);
    }
    beads.instanceMatrix.needsUpdate = true;
  } };
}

export function fish(u) {
  const g = new THREE.Group(); g.name = 'fish'; g.userData.flies = true;
  g.add(still(u, [[ball(0.026, 0, 0, 0, 1.45, 0.95, 0.6, 24), 0xf0a030], [ball(0.013, 0, -0.01, 0.006, 1.8, 0.7, 0.9), C.white], [slab([[-0.03, 0], [-0.062, 0.022], [-0.054, 0], [-0.062, -0.022]], -0.004, 0.006), C.brass],
    [ball(0.0065, 0.022, 0.005, 0.016), 0x10141c], [ball(0.002, 0.024, 0.007, 0.022), 0xffffff]], 'fish-body', { glow: 0.45 }));
  return g;
}
export function whirl(u) {
  const pts = []; for (let i = 0; i <= 50; i++) { const a = i / 50 * Math.PI * 4.5, r = 0.008 + i / 50 * 0.052; pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  return solid(u, new THREE.MeshBasicMaterial({ color: 0xbfe0ff }), 'whirl', tube(pts, 0.0045, 100));
}
