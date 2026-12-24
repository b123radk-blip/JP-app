// Props of q-far-off-ship: the layered sea, the green headland, bench, brass telescope, gull, tiny steamer, clouds.
// Built in plan units (u = 1, origin at the word's right edge on the ground).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';

export const HORIZON = [0.665, -0.4];                              // y, z of the sea's far edge
export const TOP = 0.21;                                           // the headland's turf

export function sea(u) {                                           // near dark and clear, far pale haze; soft left and right sides
  const g = new THREE.PlaneGeometry(1, 1, 1, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5, s = p.getX(i) + 0.5;
    const x0 = 0.13 + 0.03 * t, x1 = 1.66 + 0.05 * t;
    p.setXYZ(i, (x0 + (x1 - x0) * s) * u, t * HORIZON[0] * u, (0.02 + (HORIZON[1] - 0.02) * t) * u);
  }
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { ph: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 q; uniform float ph;
      const float TAU = 6.2831853;
      vec3 c(int h){ return vec3(float(h / 65536), float((h / 256) - (h / 65536) * 256), float(h - (h / 256) * 256)) / 255.0; }
      void main(){
        float t = q.y, x = q.x;
        vec3 col = mix(c(0x07384f), c(0x11647f), smoothstep(0.0, 0.32, t));
        col = mix(col, c(0x3d93b0), smoothstep(0.34, 0.42, t));
        col = mix(col, c(0x77bad2), smoothstep(0.55, 0.63, t));
        col = mix(col, c(0xa9d6e6), smoothstep(0.74, 0.8, t));
        col = mix(col, c(0xd8eef4), smoothstep(0.88, 1.0, t));
        float d = 1.0 / (1.16 - t);                                  // waves crowd together toward the horizon
        float row = d * 7.5 + 0.35 * sin(x * 23.0 + d * 3.0) + 0.18 * sin(x * 57.0 - d * 7.0 + ph * TAU);
        float w = sin(row * TAU - ph * TAU * 2.0);
        float broken = smoothstep(0.1, 0.8, sin(x * d * 19.0 + d * 11.0) * 0.6 + sin(x * d * 7.3 - d * 5.0) * 0.6);
        float near = 1.0 - smoothstep(0.1, 0.85, t);
        col += vec3(0.55, 0.7, 0.72) * smoothstep(0.82, 1.0, w) * broken * (0.12 + 0.55 * near);
        col *= 1.0 - 0.22 * smoothstep(0.2, 1.0, -w) * near;
        col = mix(col, c(0x3c6f8c), smoothstep(0.993, 0.997, t));      // the line of the horizon
        float a = smoothstep(0.0, 0.22, x) * (1.0 - smoothstep(0.84, 1.0, x));
        gl_FragColor = vec4(col, a);
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'sea'; mesh.renderOrder = -1;
  return { mesh, set(ph) { m.uniforms.ph.value = ph; } };
}

export function headland(u) {
  const list = [], add = (g, c) => list.push([g, c]);
  const shape = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(...p))); s.lineTo(pts[0][0], pts[0][1]); return s; };
  const slab = (pts, depth, z, c) => add(new THREE.ExtrudeGeometry(shape(pts), { depth, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, z), c);
  slab([[0.64, 0.0], [0.69, 0.05], [0.68, 0.12], [0.73, 0.175], [0.8, TOP - 0.012], [1.2, TOP - 0.012], [1.55, TOP], [1.56, 0.0]], 0.24, -0.02, 0x8d7660);
  slab([[0.715, TOP - 0.035], [0.76, TOP + 0.002], [0.95, TOP + 0.008], [1.2, TOP + 0.004], [1.54, TOP + 0.012], [1.55, TOP - 0.035], [1.3, TOP - 0.05], [1.0, TOP - 0.03], [0.83, TOP - 0.052]], 0.27, -0.025, 0x4f9a36);
  for (let i = 0; i < 26; i++) { const x = 0.73 + ((i * 0.7549) % 1) * 0.76, y = 0.02 + ((i * 0.5698) % 1) * (TOP - 0.08); add(ball(0.022, x, y, 0.235, 1.5, 0.75, 0.35, 8), i % 2 ? 0x7b6654 : 0xa08a72); }
  for (let i = 0; i < 230; i++) {
    const x = 0.77 + ((i * 0.7549) % 1) * 0.75, z = -0.02 + ((i * 0.5698) % 1) * 0.27, lean = ((i % 7) - 3) * 0.16, h = 0.022 + (i % 4) * 0.006;
    add(new THREE.ConeGeometry(0.0045, h, 4).translate(0, h / 2, 0).rotateZ(lean).translate(x, TOP + 0.004, z), [0x6fbd46, 0x3f8a2e, 0x8ccf55][i % 3]);
  }
  for (let i = 0; i < 26; i++) { const x = 0.8 + ((i * 0.5698 + 0.3) % 1) * 0.7, z = 0.06 + ((i * 0.7549) % 1) * 0.19; add(ball(0.008, x, TOP + 0.022, z, 1, 0.7, 1, 8), i % 3 ? 0xfdfbf2 : 0xffd23c); }
  return still(u, list, 'headland', { glow: 0.24 });
}

export function bench(u) {                                         // white slats on iron-like legs, origin on the ground
  const list = [], add = (g, c) => list.push([g, c]), white = 0xf7f5ee, shade = 0xd5d4cc;
  const slat = (y, z, h, d) => add(rbox(0.3, h, d, 0.005, 1).translate(0, y, z), white);
  for (const z of [-0.028, 0.005, 0.038]) slat(0.11, z, 0.014, 0.028);
  for (const y of [0.165, 0.198, 0.231]) slat(y, -0.052 - (y - 0.165) * 0.2, 0.025, 0.012);
  for (const x of [-0.13, 0.13]) {
    add(tube([[x, 0, 0.045], [x, 0.108, 0.035]], 0.009, 4), shade);
    add(tube([[x, 0, -0.06], [x, 0.11, -0.045], [x, 0.245, -0.075]], 0.009, 10), shade);
    add(tube([[x, 0.11, 0.05], [x, 0.155, 0.042], [x, 0.16, -0.045]], 0.008, 10), white);
  }
  return still(u, list, 'bench', { glow: 0.3 });
}

export function scope(u) {                                         // tube along +x, its middle at the origin
  const list = [], add = (g, c) => list.push([g, c]), brass = 0xd9a441, dark = 0x8a6322;
  add(lathe([[0.001, -0.14], [0.014, -0.14], [0.017, -0.125], [0.02, -0.04], [0.026, -0.038], [0.028, 0.06], [0.033, 0.063], [0.038, 0.14], [0.03, 0.14], [0.001, 0.12]], 1, 24).rotateZ(-Math.PI / 2), brass);
  for (const [x, r] of [[-0.13, 0.019], [-0.04, 0.029], [0.062, 0.035], [0.136, 0.041]]) add(G.cyl(r, r, 0.012, x, 0, 0, 0, 0, Math.PI / 2, 24), dark);
  add(G.cyl(0.031, 0.031, 0.004, 0.141, 0, 0, 0, 0, Math.PI / 2, 24), 0x2b4a63);
  return still(u, list, 'telescope', { glow: 0.3 });
}

export function tripod(u, x, y, z, h) {                            // three wooden legs to a head at height h over y
  const list = [], add = (g, c) => list.push([g, c]);
  for (const [dx, dz] of [[-0.085, 0.03], [0.085, 0.035], [0.01, -0.08]]) add(tube([[x + dx, y, z + dz], [x, y + h - 0.02, z]], 0.01, 6), 0x7a4a24);
  add(ball(0.022, x, y + h - 0.02, z, 1, 1, 1, 12), 0x8a6322);
  return still(u, list, 'tripod');
}

export function gullBody(u) {                                      // faces -x (flies to the left)
  const list = [], add = (g, c) => list.push([g, c]);
  add(ball(0.04, 0, 0, 0, 1.55, 0.8, 0.8), 0xfdfdfa); add(ball(0.025, -0.064, 0.018, 0), 0xfdfdfa);
  add(G.cyl(0.001, 0.008, 0.033, -0.1, 0.014, 0, 0, 0, Math.PI / 2, 8), 0xf5a623);
  for (const s of [-1, 1]) add(ball(0.0045, -0.077, 0.025, s * 0.019, 1, 1, 1, 8), 0x1d1d22);
  add(ball(0.02, 0.072, 0.002, 0, 1.9, 0.3, 1, 10), 0xe4e7ec);
  for (const s of [-1, 1]) { add(G.cyl(0.0045, 0.0045, 0.028, 0.008, -0.04, s * 0.016, 0, 0, 0, 8), 0xf0913a); add(ball(0.009, -0.001, -0.052, s * 0.016, 1.6, 0.45, 1, 8), 0xf0913a); }
  return still(u, list, 'gull-body', { glow: 0.35 });
}
export function wing(u, s) {                                       // hinged at the origin, out to +z (s = 1) or -z
  const tri = (pts, c) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const p of pts.slice(1)) sh.quadraticCurveTo(...p); return [new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }).rotateX(Math.PI / 2).scale(1, 1, s), c]; };
  const list = [tri([[-0.035, 0], [-0.03, 0.08, 0.005, 0.11], [0.04, 0.07, 0.035, 0]], 0xc4ccd6), tri([[0.001, 0.103], [0.015, 0.14, 0.045, 0.16], [0.03, 0.12, 0.026, 0.088]], 0x2c3038)];
  const m = still(u, list, 'gull-wing', { glow: 0.35 }); m.material.side = THREE.DoubleSide;
  return m;
}

export function steamer(u) {                                       // tiny, on the horizon: origin at its waterline
  const list = [], add = (g, c) => list.push([g, c]);
  const hull = new THREE.Shape(); hull.moveTo(-0.033, 0.016); hull.lineTo(0.037, 0.016); hull.lineTo(0.026, 0); hull.lineTo(-0.027, 0); hull.closePath();
  add(new THREE.ExtrudeGeometry(hull, { depth: 0.012, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 }), 0x1e2233);
  add(rbox(0.056, 0.003, 0.014, 0.001, 1).translate(0.001, 0.004, 0.006), 0xc0382c);
  add(rbox(0.034, 0.011, 0.01, 0.002, 1).translate(0, 0.022, 0.006), 0xffffff);
  add(G.cyl(0.0048, 0.0052, 0.019, 0.001, 0.036, 0.006, 0, 0, 0, 10), 0xd23b2e);
  add(G.cyl(0.0052, 0.0052, 0.005, 0.001, 0.046, 0.006, 0, 0, 0, 10), 0x1e2233);
  for (const x of [-0.025, 0.026]) add(G.cyl(0.001, 0.001, 0.028, x, 0.03, 0.006, 0, 0, 0, 5), 0x1e2233);
  return still(u, list, 'steamer', { glow: 0.15 });
}

export function clouds(u) {                                        // smaller and flatter toward the horizon
  const list = [];
  const cloud = (x, y, s) => { for (const [dx, dy, r] of [[0, 0, 0.05], [0.055, -0.006, 0.037], [-0.052, -0.009, 0.034], [0.02, 0.022, 0.035], [0.1, -0.015, 0.022], [-0.095, -0.016, 0.02]]) list.push([ball(r * s, x + dx * s, y + dy * s, -0.42, 1.2, 0.7, 0.2, 14), 0xf4f8fc]); };
  cloud(0.72, 1.02, 0.95); cloud(1.3, 0.9, 0.7); cloud(0.5, 0.82, 0.42); cloud(0.93, 0.745, 0.28); cloud(1.4, 0.715, 0.2);
  return still(u, list, 'clouds', { glow: 0.55 });
}
