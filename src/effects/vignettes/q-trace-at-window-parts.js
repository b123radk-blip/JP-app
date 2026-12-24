// Props of the tracing: the drawing of a goldfinch on a thistle (ink, colours, the pencil copy), the sheets, the window, the garden.
import * as THREE from 'three';
import { mat, rbox, solid } from './scene-kit.js';

export const SW = 0.46, SH = 0.58;                    // a sheet, in u
const S = SW / 2;                                     // drawing coords: x -1..1, y -1.26..1.26
// the lines, in the order the pencil follows them: beak, eye, back, breast, wing feathers, tail, legs, thistle, stem, prickles
const smooth = (...p) => ({ p }), sharp = (...p) => ({ p, sharp: true });
const EYE = Array.from({ length: 9 }, (_, i) => [-0.22 + 0.055 * Math.cos(i * 0.785), 0.66 + 0.055 * Math.sin(i * 0.785)]);
export const LINES = [
  sharp([-0.43, 0.72], [-0.8, 0.55], [-0.43, 0.47]), sharp([-0.8, 0.55], [-0.45, 0.58]), smooth(...EYE),
  smooth([-0.43, 0.72], [-0.28, 0.9], [0, 0.88], [0.14, 0.66], [0.3, 0.45], [0.55, 0.2], [0.78, -0.03]),
  smooth([-0.43, 0.47], [-0.5, 0.22], [-0.4, -0.04], [-0.15, -0.22], [0.15, -0.25], [0.45, -0.13]),
  smooth([-0.05, 0.36], [0.22, 0.38], [0.45, 0.18], [0.72, -0.08]), smooth([0.72, -0.08], [0.42, -0.02], [0.13, 0.02], [-0.06, 0.18], [-0.05, 0.36]),
  smooth([0.04, 0.27], [0.28, 0.2], [0.5, 0.02]), smooth([0.02, 0.17], [0.22, 0.1], [0.38, 0.0]), smooth([0.14, 0.33], [0.38, 0.24], [0.58, 0.04]),
  sharp([0.78, -0.03], [1.0, -0.36], [0.82, -0.27], [0.8, -0.45], [0.45, -0.13]),
  sharp([-0.12, -0.22], [-0.14, -0.43], [-0.25, -0.47]), sharp([0.14, -0.25], [0.12, -0.44], [0.23, -0.48]),
  sharp([-0.36, -0.6], [-0.4, -0.42], [-0.25, -0.52], [-0.2, -0.38], [-0.08, -0.5], [0.02, -0.37], [0.08, -0.52], [0.22, -0.4], [0.24, -0.6]),
  smooth([-0.36, -0.6], [-0.3, -0.78], [-0.06, -0.86], [0.18, -0.78], [0.24, -0.6], [-0.06, -0.55], [-0.36, -0.6]),
  smooth([-0.06, -0.86], [-0.02, -1.02], [0.06, -1.24]),
  sharp([0.0, -1.03], [0.28, -0.9], [0.34, -1.0], [0.52, -0.86], [0.54, -1.02], [0.74, -0.98], [0.42, -1.14], [0.0, -1.06]),
  sharp([0.02, -1.14], [-0.24, -1.0], [-0.3, -1.1], [-0.55, -1.0], [-0.46, -1.16], [-0.62, -1.2], [-0.22, -1.22], [0.02, -1.16]),
  sharp([-0.3, -0.72], [-0.45, -0.72]), sharp([-0.24, -0.81], [-0.36, -0.91]), sharp([0.14, -0.81], [0.27, -0.9]), sharp([0.21, -0.7], [0.37, -0.69]), sharp([-0.03, -0.96], [-0.14, -0.93]), sharp([0.02, -1.19], [0.16, -1.2]),
];
// every line as evenly spaced points, with where it sits in the whole drawing time (a little for each lift of the pencil)
const PATH = (() => {
  const out = []; let total = 0;
  for (const { p, sharp: sh } of LINES) {
    const v = p.map(([x, y]) => new THREE.Vector3(x * S, y * S, 0));
    let pts;
    if (sh) { pts = [v[0]]; for (let i = 1; i < v.length; i++) for (let j = 1; j <= 6; j++) pts.push(v[i - 1].clone().lerp(v[i], j / 6)); }
    else pts = new THREE.CatmullRomCurve3(v).getPoints((v.length - 1) * 8);
    total += out.length ? 0.012 + 0.75 * pts[0].distanceTo(out.at(-1).pts.at(-1)) : 0;
    const at = [total]; for (let i = 1; i < pts.length; i++) { total += pts[i].distanceTo(pts[i - 1]); at.push(total); }
    out.push({ pts, at });
  }
  for (const l of out) l.at = l.at.map((a) => a / total);
  return out;
})();
// where the pencil point is at progress k (0..1), in sheet units; out.z = how far it is lifted
export function tip(k, out) {
  for (let i = 0; i < PATH.length; i++) {
    const { pts, at } = PATH[i];
    if (k <= at[at.length - 1]) {
      if (k < at[0]) { const prev = PATH[i - 1], f = (k - prev.at[prev.at.length - 1]) / (at[0] - prev.at[prev.at.length - 1]); out.copy(prev.pts[prev.pts.length - 1]).lerp(pts[0], f); out.z = 0.02 * Math.sin(Math.PI * f); return out; }
      let j = 1; while (j < at.length - 1 && at[j] < k) j++;
      return out.copy(pts[j - 1]).lerp(pts[j], at[j] > at[j - 1] ? (k - at[j - 1]) / (at[j] - at[j - 1]) : 0);
    }
  }
  return out.copy(PATH[PATH.length - 1].pts.at(-1));
}
// the lines as ribbons; uniform k hides what is not drawn yet
export function ink(u, width, color, name) {
  const pos = [], s = [], idx = [];
  for (const { pts, at } of PATH) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = width / 2 * (0.75 + 0.25 * Math.sin(i * 0.9)) ;
      const nx = -(b.y - a.y) / l * w, ny = (b.x - a.x) / l * w, n = pos.length / 3;
      pos.push((pts[i].x + nx) * u, (pts[i].y + ny) * u, 0, (pts[i].x - nx) * u, (pts[i].y - ny) * u, 0); s.push(at[i], at[i]);
      if (i) idx.push(n - 2, n - 1, n, n - 1, n + 1, n);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(s, 1)); g.setIndex(idx);
  const U = { k: { value: 2 }, o: { value: 1 }, c: { value: new THREE.Color(color) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'attribute float at; varying float a; void main(){ a = at; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k, o; uniform vec3 c; varying float a; void main(){ if (a > k) discard; gl_FragColor = vec4(c, o);\n#include <colorspace_fragment>\n}' }));
  m.name = name; m.renderOrder = 3; return { mesh: m, set(k, o = 1) { U.k.value = k; U.o.value = o; m.visible = k > 0 && o > 0.01; } };
}
// the colours of the original: flat washes under the ink
export function washes(u, name) {
  const col = [], pos = [];
  const wash = (color, pts, z = 0) => {
    const v = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x * S, y * S, 0)), true, 'catmullrom', 0.25).getPoints(pts.length * 5).slice(0, -1);
    const c = new THREE.Color(color);
    for (const f of THREE.ShapeUtils.triangulateShape(v.map((p) => new THREE.Vector2(p.x, p.y)), [])) for (const i of f) { pos.push(v[i].x * u, v[i].y * u, z * u); col.push(c.r, c.g, c.b); }
  };
  wash(0xb9854e, [[-0.43, 0.72], [-0.28, 0.9], [0, 0.88], [0.14, 0.66], [0.3, 0.45], [0.55, 0.2], [0.78, -0.03], [0.45, -0.13], [0.15, -0.25], [-0.15, -0.22], [-0.4, -0.04], [-0.5, 0.22], [-0.43, 0.47]]);
  wash(0xf6efe0, [[-0.3, 0.72], [-0.02, 0.66], [-0.05, 0.42], [-0.3, 0.38]], 0.0002);
  wash(0xd8261c, [[-0.43, 0.72], [-0.3, 0.86], [-0.14, 0.78], [-0.12, 0.6], [-0.24, 0.46], [-0.43, 0.47], [-0.4, 0.6]], 0.0004);
  wash(0x171012, [[-0.22, 0.89], [0.02, 0.87], [0.12, 0.68], [0.02, 0.5], [-0.02, 0.72]], 0.0006);
  wash(0x171012, [[-0.05, 0.36], [0.22, 0.38], [0.45, 0.18], [0.72, -0.08], [0.42, -0.02], [0.13, 0.02], [-0.06, 0.18]], 0.0006);
  wash(0xffc812, [[0.0, 0.24], [0.2, 0.26], [0.45, 0.08], [0.55, -0.02], [0.3, 0.04], [0.08, 0.08]], 0.0008);
  wash(0x171012, [[0.6, 0.1], [0.78, -0.03], [1.0, -0.36], [0.82, -0.27], [0.8, -0.45], [0.45, -0.13]], 0.0006);
  wash(0xa8409c, [[-0.36, -0.6], [-0.4, -0.42], [-0.25, -0.5], [-0.2, -0.38], [-0.08, -0.48], [0.02, -0.37], [0.08, -0.5], [0.22, -0.4], [0.24, -0.6], [-0.06, -0.58]]);
  wash(0x5c8a3c, [[-0.36, -0.6], [-0.06, -0.55], [0.24, -0.6], [0.18, -0.78], [-0.06, -0.86], [-0.3, -0.78]], 0.0003);
  wash(0x4c8038, [[0.0, -1.03], [0.28, -0.91], [0.52, -0.87], [0.74, -0.98], [0.42, -1.13]]);
  wash(0x4c8038, [[0.02, -1.14], [-0.24, -1.01], [-0.55, -1.01], [-0.62, -1.2], [-0.22, -1.21]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  m.name = name; m.renderOrder = 2; return m;
}
export function paper(u, color, name) {
  const g = new THREE.Group(); g.name = name;
  const sheet = new THREE.Mesh(rbox(SW, SH, 0.004, 0.0015).scale(u, u, u), new THREE.MeshBasicMaterial({ color, transparent: true })); sheet.name = `${name}-sheet`; sheet.renderOrder = 1;
  g.add(sheet); return { group: g, sheet };
}
export function window_(u) {
  const g = new THREE.Group(); g.name = 'window';
  const white = mat.wood(u, 0xd9cdb4, { along: 'y' }), bars = [];
  for (const x of [0.22, 1.41]) bars.push(rbox(0.055, 1.2, 0.07, 0.01).translate(x, 0.6, 0));
  for (const x of [0.518, 0.783, 1.1]) bars.push(rbox(0.016, 1.16, 0.022, 0.004).translate(x, 0.6, 0));
  for (const y of [0.25, 0.62, 0.99]) bars.push(rbox(1.16, 0.016, 0.022, 0.004).translate(0.815, y, 0.001));
  bars.push(rbox(1.24, 0.05, 0.07, 0.01).translate(0.815, 1.18, 0));
  g.add(solid(u, white, 'window-frame', ...bars));
  g.add(solid(u, mat.wood(u, 0xb89a74, { along: 'x' }), 'sill', rbox(1.3, 0.05, 0.14, 0.014).translate(0.815, 0.025, 0.04)));
  return g;
}
export function garden(u) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.19 * u, 1.18 * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q;
    float h(float n){ return fract(sin(n * 91.7) * 43758.5); }
    void main(){ float T = 6.2831853 * ph;
      vec3 c = mix(vec3(.1, .22, .08), vec3(.55, .68, .42), smoothstep(.1, .95, q.y));
      for (int i = 0; i < 42; i++) { float f = float(i); vec2 p = vec2(h(f), h(f + 7.) * .92); p.x += .006 * sin(T + f); float r = .05 + .09 * h(f + 3.);
        vec3 leaf = mix(vec3(.05, .17, .05), vec3(.45, .62, .18), h(f + 11.) * (.4 + p.y * .6)); if (i % 11 == 0) leaf = vec3(.85, .55, .5);
        c = mix(c, leaf, .75 * (1. - smoothstep(r * .35, r, length(q - p)))); }
      c += vec3(1., .82, .45) * .55 * exp(-dot(q - vec2(.85, .9), q - vec2(.85, .9)) * 5.);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` }));
  m.name = 'garden'; return { mesh: m, set(p) { U.ph.value = p; } };
}
export function pencil(u) {          // along +y from the point (origin) to length 1; scale y to the hand's pen
  const g = new THREE.Group(); g.name = 'pencil';
  const m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: c, emissiveIntensity: 0.18 });
  const part = (name, geo, c) => { const o = new THREE.Mesh(geo, m(c)); o.name = name; g.add(o); };
  const R = 0.011 * u;
  part('lead', new THREE.ConeGeometry(R * 0.35, 0.05, 12).rotateX(Math.PI).translate(0, 0.025, 0), 0x2a2a30);
  part('cut-wood', new THREE.CylinderGeometry(R, R * 0.35, 0.16, 12).translate(0, 0.13, 0), 0xe4b880);
  part('shaft', new THREE.CylinderGeometry(R, R, 0.79, 6).translate(0, 0.605, 0), 0xe0a41c);
  return g;
}
