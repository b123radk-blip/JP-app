// Props of q-night-train-goodbye: the wet platform, the old carriage, lamps, umbrella, beret and coats, the guard. u = 1 inside.
import * as THREE from 'three';
import { still, pillow, tube, ball, ring } from './toy-people-kit.js';
import { rbox, glow } from './scene-kit.js';

const box = (w, h, d, x, y, z, r = 0.01) => rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 2).translate(x, y, z);
export const EDGE = { z0: -0.085, y0: 0.15, z1: 0.3, y1: 0.02 };
export const ground = (z) => EDGE.y0 + (EDGE.y1 - EDGE.y0) * (z - EDGE.z0) / (EDGE.z1 - EDGE.z0);

// wet paving, tilted toward the viewer: it mirrors the lamps and the lit window, and the rain draws rings on it
export function platform(u) {
  const uni = { ph: { value: 0 }, win: { value: 0.83 }, wk: { value: 1 } };
  const x0 = 0.15, x1 = 1.42, len = Math.hypot(EDGE.z1 - EDGE.z0, EDGE.y0 - EDGE.y1);
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float ph, win, wk;
      float h(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
      float streak(float x, float at, float w, float y){ float wob = .006 * sin(y * 55. + ph * 62.83) + .004 * sin(y * 120. - ph * 125.66); return exp(-pow((x - at + wob) / w, 2.)); }
      void main(){
        vec2 p = vec2(${x0.toFixed(2)} + q.x * ${(x1 - x0).toFixed(2)}, q.y * ${len.toFixed(3)});
        float row = floor(p.y / .07), X = p.x / .13 + .5 * mod(row, 2.);
        vec2 f = vec2(fract(X), fract(p.y / .07));
        float gap = 1. - smoothstep(.0, .06, min(f.x, 1. - f.x)) * smoothstep(0., .1, min(f.y, 1. - f.y));
        vec3 c = vec3(.075, .095, .14) * (.8 + .5 * h(vec2(floor(X), row))); c = mix(c, vec3(.015, .018, .03), gap);
        float br = .7 + .3 * sin(q.y * 70. + sin(p.x * 40.));
        c += vec3(1., .72, .36) * br * (streak(p.x, .29, .032, q.y) * 1.05 + streak(p.x, .66, .024, q.y) * .6 + streak(p.x, .93, .02, q.y) * .5 + streak(p.x, 1.13, .017, q.y) * .42);
        c += vec3(1., .66, .3) * br * wk * streak(p.x, win, .13, q.y) * .6 * (.35 + .65 * q.y);
        for (int i = 0; i < 14; i++) { float fi = float(i), t = fract(ph * 7. + h(vec2(fi, 3.)));
          vec2 at = vec2(.18 + 1.2 * h(vec2(fi, 1.)), .03 + ${(len - 0.06).toFixed(3)} * h(vec2(fi, 2.)));
          float d = length((p - at) * vec2(1., 1.6));
          c += vec3(.5, .65, .85) * (1. - smoothstep(.002, .006, abs(d - .008 - .045 * t))) * (1. - t) * .55; }
        float al = smoothstep(0., .07, q.x) * smoothstep(1., .93, q.x);
        gl_FragColor = vec4(c, al);
        #include <colorspace_fragment>
      }` });
  const g = new THREE.PlaneGeometry((x1 - x0) * u, len * u);
  const mesh = new THREE.Mesh(g, m); mesh.name = 'platform';
  mesh.rotation.x = -Math.PI / 2 + Math.atan((EDGE.y0 - EDGE.y1) / (EDGE.z1 - EDGE.z0));
  mesh.position.set((x0 + x1) / 2 * u, (EDGE.y0 + EDGE.y1) / 2 * u, (EDGE.z0 + EDGE.z1) / 2 * u);
  return { mesh, uni };
}

// edge stones, rails, sleepers and the lamp posts
export function fixtures(u) {
  const S = 0x8a8f9c, I = 0x1c222c, list = [];
  for (let i = 0; i < 10; i++) list.push([box(0.116, 0.028, 0.035, 0.22 + i * 0.122, 0.137, -0.095), S]);
  for (let i = 0; i < 9; i++) list.push([box(0.132, 0.11, 0.025, 0.23 + i * 0.134, 0.068, -0.105), 0x2a2e3a]);
  for (const z of [-0.17, -0.3]) list.push([box(1.24, 0.016, 0.014, 0.8, 0.03, z, 0.004), 0x9aa4b4]);
  for (let i = 0; i < 12; i++) list.push([box(0.045, 0.016, 0.2, 0.22 + i * 0.106, 0.012, -0.235), 0x2e2620]);
  // the near lamp post with its curl, then a row going away
  list.push([tube([[0.17, 0.12, -0.075], [0.17, 0.95, -0.075], [0.19, 1.08, -0.075], [0.25, 1.135, -0.075], [0.29, 1.1, -0.075]], 0.011), I]);
  list.push([box(0.04, 0.09, 0.04, 0.17, 0.15, -0.075), I], [ring(0.014, 0.006, 0.17, 0.62, -0.075), I], [new THREE.ConeGeometry(0.052, 0.035, 24).translate(0.29, 1.092, -0.075), I]);
  for (const [x, y, r] of [[0.66, 0.99, 0.034], [0.93, 0.91, 0.027], [1.13, 0.85, 0.022]]) list.push([tube([[x, 0.05, -0.39], [x, y, -0.39]], r * 0.22), I], [new THREE.ConeGeometry(r * 1.3, r * 0.8, 20).translate(x, y + r * 0.95, -0.39), I]);
  return still(u, list, 'fixtures', { glow: 0.22 });
}
export function lamps(u) {
  const g = new THREE.Group(); g.name = 'lamps';
  const list = [[0.29, 1.048, -0.092, 0.038], [0.66, 0.99, -0.39, 0.034], [0.93, 0.91, -0.39, 0.027], [1.13, 0.85, -0.39, 0.022]];
  g.add(still(u, list.map(([x, y, z, r]) => [ball(r, x, y, z, 1, 1, 1, 20), 0xffe6ae]), 'globes', { glow: 1 }));
  for (const [x, y, z, r] of list.slice(0, 2)) { const s = glow(u, { color: 0xffbd66, w: r * 7 }); s.position.set(x * u, y * u, (z + 0.01) * u); s.set(0.55); g.add(s); }
  return g;
}

// the back of the train: green boards, one big open window with a warm compartment behind it
export function carriage(u) {
  const G0 = 0x1f4d38, GD = 0x143526, C = 0xd9c48a, K = 0x15181e, list = [];
  const x0 = 0.52, x1 = 1.36, wx0 = 0.565, wx1 = 1.06, wy0 = 0.54, wy1 = 1.05, zf = -0.135, mid = (x0 + x1) / 2, w = x1 - x0;
  list.push([box(w, wy0 - 0.17, 0.04, mid, (wy0 + 0.17) / 2, zf - 0.02), G0]);
  list.push([box(w, 0.07, 0.04, mid, wy1 + 0.035, zf - 0.02), G0]);
  list.push([box(wx0 - x0, wy1 - wy0, 0.04, (x0 + wx0) / 2, (wy0 + wy1) / 2, zf - 0.02), G0], [box(x1 - wx1, wy1 - wy0, 0.04, (x1 + wx1) / 2, (wy0 + wy1) / 2, zf - 0.02), G0]);
  for (let i = 1; i < 13; i++) list.push([box(0.006, wy0 - 0.24, 0.008, x0 + i * w / 13, (wy0 + 0.19) / 2, zf, 0.002), GD]);
  for (const y of [0.2, wy0 - 0.045]) list.push([box(w, 0.014, 0.012, mid, y, zf + 0.002, 0.004), C]);
  list.push([box(wx1 - wx0 + 0.04, 0.026, 0.055, (wx0 + wx1) / 2, wy0 - 0.004, zf), 0x9a6a3a]);
  for (const x of [wx0 - 0.006, wx1 + 0.006]) list.push([box(0.016, wy1 - wy0, 0.018, x, (wy0 + wy1) / 2, zf + 0.002, 0.005), C]);
  list.push([box(wx1 - wx0 + 0.028, 0.016, 0.018, (wx0 + wx1) / 2, wy1 + 0.004, zf + 0.002, 0.005), C]);
  list.push([box(w + 0.03, 0.055, 0.22, mid, wy1 + 0.085, zf - 0.1, 0.027), 0x39404c]);
  list.push([box(w, 0.05, 0.16, mid, 0.15, zf - 0.09), K], [box(0.035, wy1 - 0.1, 0.18, x0 + 0.018, 0.62, zf - 0.115), GD], [box(0.035, wy1 - 0.1, 0.18, x1 - 0.018, 0.62, zf - 0.115), GD]);
  list.push([box(0.19, 0.36, 0.016, 1.215, 0.79, zf + 0.002, 0.03), C], [box(0.166, 0.336, 0.012, 1.215, 0.79, zf + 0.008, 0.026), 0x6a4c34], [box(0.166, 0.012, 0.008, 1.215, 0.85, zf + 0.016, 0.003), C], [box(0.15, 0.1, 0.008, 1.215, 0.9, zf + 0.012, 0.01), 0x8a7a60]);
  for (const x of [0.66, 0.8, 1.14, 1.28]) list.push([new THREE.CylinderGeometry(0.058, 0.058, 0.03, 32).rotateX(Math.PI / 2).translate(x, 0.092, zf - 0.02), K], [ring(0.05, 0.007, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0.092, zf - 0.002), 0x6a7080], [ball(0.012, x, 0.092, zf), 0x9aa0ac]);
  list.push([box(0.04, 0.025, 0.04, x0 - 0.016, 0.24, zf - 0.05), K], [box(0.012, 0.075, 0.075, x0 - 0.002, 0.45, zf - 0.02, 0.005), K]);
  const g = new THREE.Group(); g.name = 'carriage';
  g.add(still(u, list, 'coach', { glow: 0.3, roughness: 0.45 }));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry((wx1 - wx0 + 0.02) * u, (wy1 - wy0 + 0.02) * u), new THREE.ShaderMaterial({ transparent: true, uniforms: { op: { value: 1 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float op; void main(){ vec3 c = mix(vec3(.66, .36, .16), vec3(1., .80, .48), q.y);
      c += vec3(1., .9, .66) * exp(-dot((q - vec2(.8, .93)) * vec2(3., 4.), (q - vec2(.8, .93)) * vec2(3., 4.)));
      c *= 1. - .2 * step(q.y, .34) - .08 * step(.5, fract(q.x * 9.)) * step(q.y, .34);
      gl_FragColor = vec4(c, op);
      #include <colorspace_fragment>
    }` }));
  inside.material.opacity = 1; inside.name = 'compartment'; inside.position.set((wx0 + wx1) / 2 * u, (wy0 + wy1) / 2 * u, (zf - 0.19) * u); g.add(inside);
  const spill = glow(u, { color: 0xffa64a, w: 0.8, h: 0.75 }); spill.position.set((wx0 + wx1) / 2 * u, 0.79 * u, (zf + 0.004) * u); spill.set(0.16); g.add(spill);
  return { group: g, inside, spill };
}

export function umbrella(u) {
  const g = new THREE.Group(); g.name = 'umbrella';
  const R = 0.19, K = 0x2c3648, list = [];
  // eight panels, scalloped between the ribs
  const cv = new THREE.SphereGeometry(R, 64, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), p = cv.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rim = Math.max(0, (R - y) / (R * (1 - Math.cos(Math.PI * 0.36)))), s = Math.abs(Math.sin(Math.atan2(z, x) * 4)); p.setXYZ(i, x * (1 - 0.04 * s * rim), y - R * 0.8 + 0.02 * s * rim * rim, z * (1 - 0.04 * s * rim)); }
  cv.computeVertexNormals();
  const top = new THREE.Mesh(cv.scale(u, u, u), new THREE.MeshPhysicalMaterial({ color: K, emissive: K, emissiveIntensity: 0.35, roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide })); top.name = 'canopy'; g.add(top);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; list.push([tube(Array.from({ length: 6 }, (_, j) => { const f = j / 5 * Math.PI * 0.36; return [Math.cos(a) * R * 1.005 * Math.sin(f), R * 1.005 * Math.cos(f) - R * 0.8, Math.sin(a) * R * 1.005 * Math.sin(f)]; }), 0.0032), 0x8fa0bc]); }
  list.push([ball(0.012, 0, R * 0.22, 0), 0xc9d2e0]);
  g.add(still(u, list, 'ribs', { glow: 0.35 }));
  const stick = still(u, [[new THREE.CylinderGeometry(0.0065, 0.0065, 1, 12).translate(0, 0.5, 0), 0xc9d2e0]], 'stick', { glow: 0.35 }); g.add(stick);
  return { group: g, stick };
}

export function beret(u, t) {
  const R = t.dims.headR / u;
  const b = still(u, [[ball(R * 1.02, 0, 0, 0, 1.08, 0.42, 1.06), 0xa8323a], [ring(R * 0.86, 0.01, 0, -R * 0.2, 0), 0x7c222c], [ball(0.012, 0, R * 0.45, 0), 0x7c222c]], 'beret', { glow: 0.3 });
  b.position.set(R * 0.16 * u, t.dims.headY + R * 0.82 * u, -R * 0.12 * u); b.rotation.set(-0.18, 0, -0.2); return b;
}
// the long skirt of a coat, worn from the waist to below the knee; u here is the person's own unit
export function coat(u, color) {
  const pts = [[0.142, 0.17], [0.128, 0.24], [0.107, 0.32], [0.084, 0.39], [0.086, 0.41]].map(([r, y]) => new THREE.Vector2(r, y));
  const list = [[new THREE.LatheGeometry(pts, 32).scale(1, 1, 0.86), color], [ring(0.088, 0.009, 0, 0.388, 0).scale(1, 1, 0.86), 0x2a2420]];
  for (const y of [0.45, 0.5]) list.push([ball(0.008, 0, y, 0.085), 0x2a2420]);
  return still(u, list, 'coat', { glow: 0.3 });
}

export function guard(u) {
  const N = 0x243250, S = 0xf2c6a4, K = 0x14161c, list = [];
  for (const s of [-1, 1]) list.push([new THREE.CapsuleGeometry(0.022, 0.11, 4, 12).translate(s * 0.028, 0.08, 0), K], [ball(0.028, s * 0.028, 0.02, 0.012, 1, 0.7, 1.3), K]);
  list.push([new THREE.LatheGeometry([[0.0001, 0.12], [0.075, 0.125], [0.06, 0.22], [0.058, 0.3], [0.045, 0.34], [0.0001, 0.35]].map(([r, y]) => new THREE.Vector2(r, y)), 28), N]);
  list.push([ball(0.062, 0, 0.405, 0), S], [new THREE.CylinderGeometry(0.056, 0.064, 0.042, 28).translate(0, 0.462, 0), N], [box(0.085, 0.012, 0.05, 0, 0.445, 0.05, 0.005), K], [ring(0.061, 0.006, 0, 0.447, 0), 0xd8b050]);
  for (const s of [-1, 1]) list.push([ball(0.007, s * 0.022, 0.41, 0.058), K]);
  for (const y of [0.29, 0.245, 0.2]) list.push([ball(0.007, 0, y, 0.062), 0xd8b050]);
  list.push([tube([[0.052, 0.31, 0], [0.085, 0.23, 0.01], [0.085, 0.17, 0.02]], 0.02), N]);
  const g = new THREE.Group(); g.name = 'guard'; g.add(still(u, list, 'guard-body', { glow: 0.28 }));
  const arm = new THREE.Group(); arm.position.set(-0.055 * u, 0.31 * u, 0); g.add(arm);
  arm.add(still(u, [[tube([[0, 0, 0], [-0.06, -0.05, 0.01], [-0.11, -0.05, 0.02]], 0.02), N], [ball(0.022, -0.12, -0.05, 0.022), S], [ring(0.016, 0.004, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.122, -0.078, 0.028), 0xd8b050]], 'guard-arm', { glow: 0.28 }));
  const lamp = new THREE.Group(); lamp.position.set(-0.122 * u, -0.115 * u, 0.028 * u); arm.add(lamp);
  lamp.add(still(u, [[ball(0.024, 0, 0, 0, 1, 1.15, 1), 0x6dffae]], 'green-glass', { glow: 1 }), still(u, [[box(0.038, 0.01, 0.038, 0, 0.029, 0, 0.004), K], [box(0.036, 0.01, 0.036, 0, -0.03, 0, 0.004), K]], 'lamp-caps'));
  const halo = glow(u, { color: 0x45ff9a, w: 0.2 }); halo.position.z = 0.03 * u; lamp.add(halo);
  return { group: g, arm, lamp, halo };
}
