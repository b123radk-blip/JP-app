// Props of q-clean-window: the painted garden, the pane (dirt and wipe mask in one shader), the old white window, cloth, floor light.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solid, rbox, mat } from './scene-kit.js';
import { rand } from './timeline.js';

export const PW = 0.78, PH = 0.9, PX = 0.75, PY = 0.23, PZ = -0.13, R = 0.152, LOOP = 10;

// the five sweeps: [start s, end s, control points in pane coords (x from the middle, y from the sill)]
const SWEEPS = [
  [0.9, 2.1, [[0.34, 0.69], [0.22, 0.79], [0.09, 0.73], [0.09, 0.54], [0.22, 0.51], [0.32, 0.5]]],
  [2.35, 2.85, [[0.33, 0.33], [0.21, 0.35], [0.08, 0.31]]],
  [3.05, 3.55, [[0.08, 0.12], [0.2, 0.08], [0.32, 0.17]]],
  [4.5, 5.35, [[-0.08, 0.77], [-0.22, 0.79], [-0.31, 0.68], [-0.2, 0.53], [-0.08, 0.53]]],
  [5.55, 6.35, [[-0.09, 0.33], [-0.22, 0.37], [-0.31, 0.26], [-0.22, 0.11], [-0.08, 0.1]]],
];
const N = 8;                                   // segments a sweep
export const SEGS = [], SPANS = SWEEPS.map(([t0, t1, pts]) => {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x * PW / 0.72, y * PH / 0.86, 0))), p = c.getSpacedPoints(N);
  const at = (k) => { let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (m * m * (3 - 2 * m) < k) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };   // eased: slow at both ends
  const list = [];
  for (let i = 0; i < N; i++) list.push({ a: p[i], b: p[i + 1], t0: at(i / N), t1: at((i + 1) / N) });
  SEGS.push(...list);
  return { t0, t1, list };
});

function paint(c, S) {
  const g = c.getContext('2d'), X = (x) => x * S, r = (i, k) => rand(i, k);
  const grad = (y0, y1, a, b) => { const l = g.createLinearGradient(0, X(y0), 0, X(y1)); l.addColorStop(0, a); l.addColorStop(1, b); return l; };
  const dot = (x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(X(x), X(y), X(rx), X(ry), rot, 0, 7); g.fill(); };
  g.fillStyle = grad(0, 0.55, '#2f8fe6', '#bfe6ff'); g.fillRect(0, 0, S, S);
  for (const [cx, cy, s] of [[0.22, 0.13, 1], [0.74, 0.22, 0.7]]) for (let i = 0; i < 9; i++) dot(cx + (i - 4) * 0.025 * s, cy + (r(i, 2) - 0.5) * 0.03 * s, 0.04 * s, 0.026 * s, 'rgba(255,255,255,0.8)');
  const hill = (y, amp, col, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, S); for (let i = 0; i <= 40; i++) g.lineTo(X(i / 40), X(y + Math.sin(i * 0.21 + k) * amp + Math.sin(i * 0.57 + k * 3) * amp * 0.3)); g.lineTo(S, S); g.fill(); };
  hill(0.44, 0.05, '#7fb4c4', 1); hill(0.51, 0.035, '#4f9a5a', 4); hill(0.57, 0.012, '#74c24a', 2);
  for (let i = 0; i < 40; i++) dot(r(i, 3), 0.555 + r(i, 4) * 0.03, 0.035, 0.028, i % 2 ? '#3d8a45' : '#56a84c');
  // pond
  g.fillStyle = grad(0.64, 0.92, '#8fd0f0', '#1f6f9a'); g.beginPath(); g.ellipse(X(0.5), X(0.77), X(0.52), X(0.14), 0, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) dot(0.08 + r(i, 5) * 0.84, 0.68 + r(i, 6) * 0.19, 0.02 + r(i, 7) * 0.03, 0.0022, i % 3 ? 'rgba(255,255,255,0.45)' : 'rgba(255,170,195,0.6)');
  // the red bridge and its reflection
  const arch = (y0, rise, w, col) => { g.strokeStyle = col; g.lineWidth = X(w); g.lineCap = 'round'; g.beginPath(); g.moveTo(X(0.2), X(y0)); g.quadraticCurveTo(X(0.5), X(y0 - rise * 2), X(0.8), X(y0)); g.stroke(); };
  arch(0.75, -0.075, 0.028, 'rgba(190,40,30,0.4)');
  arch(0.73, 0.085, 0.038, '#c92f22'); arch(0.722, 0.085, 0.008, '#ee6a4a'); arch(0.665, 0.085, 0.016, '#d93a28');
  for (let i = 0; i <= 8; i++) { const k = i / 8, x = 0.2 + 0.6 * k, y = 0.73 - 4 * 0.085 * k * (1 - k); g.fillStyle = '#c92f22'; g.fillRect(X(x - 0.007), X(y - 0.078), X(0.014), X(0.085)); dot(x, y - 0.082, 0.011, 0.009, '#e8b23c'); }
  // near bank, grass, flowers
  hill(0.91, 0.014, '#4da03a', 5);
  for (let i = 0; i < 160; i++) dot(r(i, 8), 0.915 + r(i, 9) * 0.085, 0.004, 0.012, i % 2 ? '#7cc848' : '#2f7a2c', (r(i, 10) - 0.5));
  for (let i = 0; i < 50; i++) dot(r(i, 11), 0.92 + r(i, 12) * 0.07, 0.007, 0.006, ['#ffd23c', '#ffffff', '#ff6f9a'][i % 3]);
  // cherry trees
  const limb = (pts, w) => { g.strokeStyle = '#4a2c22'; g.lineWidth = X(w); g.lineCap = 'round'; g.beginPath(); g.moveTo(X(pts[0]), X(pts[1])); g.quadraticCurveTo(X(pts[2]), X(pts[3]), X(pts[4]), X(pts[5])); g.stroke(); };
  limb([0.07, 0.9, 0.12, 0.65, 0.09, 0.42], 0.045); limb([0.1, 0.6, 0.18, 0.45, 0.32, 0.36], 0.018); limb([0.09, 0.45, 0.05, 0.3, 0.15, 0.24], 0.016);
  limb([0.95, 0.9, 0.87, 0.65, 0.92, 0.46], 0.04); limb([0.9, 0.55, 0.82, 0.46, 0.7, 0.42], 0.016);
  const bloom = (cx, cy, rx, ry, k) => { for (let i = 0; i < 230; i++) { const a = r(i, k) * 6.283, d = Math.sqrt(r(i, k + 1)), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry; dot(x, y, 0.016, 0.014, ['#f27fa8', '#ff9fc0', '#ffc2d8', '#ffe3ee'][Math.min(3, Math.floor(r(i, k + 2) * 2.6 + (y < cy ? 1.4 : 0)))]); } };
  bloom(0.1, 0.33, 0.19, 0.13, 13); bloom(0.29, 0.34, 0.11, 0.07, 17); bloom(0.04, 0.5, 0.09, 0.08, 21); bloom(0.92, 0.41, 0.15, 0.11, 25); bloom(0.73, 0.4, 0.09, 0.055, 29);
}

function garden() {
  if (typeof document === 'undefined') return new THREE.DataTexture(new Uint8Array([120, 180, 220, 255]), 1, 1);
  const c = document.createElement('canvas'); c.width = c.height = 1024; paint(c, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function pane(u) {
  const f = (x) => x.toFixed(4), calls = SEGS.map((s) => `d = min(d, sd(p, vec2(${f(s.a.x)}, ${f(s.a.y)}), vec2(${f(s.b.x)}, ${f(s.b.y)}), ${f(s.t0)}, ${f(s.t1)}));`).join('\n        ');
  const material = new THREE.ShaderMaterial({
    uniforms: { map: { value: garden() }, v: { value: 0 }, back: { value: 0 }, rest: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform float v, back, rest; varying vec2 q;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float sd(vec2 p, vec2 a, vec2 b, float t0, float t1){ float k = clamp((v - t0) / (t1 - t0), 0., 1.); vec2 ab = (b - a) * k; float h_ = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-7), 0., 1.); return length(p - a - ab * h_) + step(k, 0.) * 9.; }
      void main(){
        vec2 p = vec2((q.x - .5) * ${PW.toFixed(3)}, q.y * ${PH.toFixed(3)});
        float d = 9.;
        ${calls}
        d += (ns(p * 60.) - .5) * .012;
        float clean = max(1. - smoothstep(${(R - 0.012).toFixed(3)}, ${R.toFixed(3)}, d), rest);
        float grow = smoothstep(0., .25, back * 1.5 - ns(p * 9.) * .5 - .0) ;
        clean *= 1. - max(grow * min(1., back * 1.3), smoothstep(.8, 1., back));
        vec2 uvg = vec2(q.x * .98 + .01, q.y);
        vec3 col = texture2D(map, uvg).rgb * 1.08;
        float t = v / ${LOOP.toFixed(1)};
        for (int i = 0; i < 14; i++) { float fi = float(i); vec2 c = vec2((h(vec2(fi, 1.)) - .5) * .7 + .05 * sin(6.283 * (2. * t + h(vec2(fi, 2.)))), fract(h(vec2(fi, 3.)) - t * (1. + mod(fi, 2.))) * .96 - .05);
          vec2 e = p - c; float an = 6.283 * (3. * t + h(vec2(fi, 4.))); e = mat2(cos(an), -sin(an), sin(an), cos(an)) * e;
          col = mix(col, vec3(1., .5, .66), 1. - smoothstep(.7, 1., length(e / vec2(.013, .008)))); }
        col += vec3(.05) * smoothstep(.06, .0, abs(fract((p.x - p.y * .55) * 2.1) - .5) - .03);
        float g = -.55 + clamp((v - 6.9) / 1.3, 0., 1.) * 1.6, band = p.x + p.y * .6 - g;
        col += vec3(1., .97, .88) * .5 * exp(-band * band / .0006) * step(6.9, v) * step(v, 8.2);
        vec3 bl = texture2D(map, uvg, 6.).rgb; float lum = dot(bl, vec3(.3, .6, .1));
        vec3 dirt = vec3(.105, .098, .082) + lum * vec3(.13, .125, .11);
        dirt *= .75 + .5 * ns(p * 11.) + .25 * (ns(vec2((p.x + p.y * .7) * 55., (p.y - p.x * .7) * 5.)) - .5);
        dirt += vec3(.07, .065, .05) * smoothstep(.62, .9, ns(vec2(p.x * 70., p.y * 3.5))) + vec3(.09, .08, .06) * step(.965, h(floor(p * 260.)));
        dirt *= 1. - .35 * smoothstep(.5, .0, p.y) * ns(p * 30.);
        vec3 o = mix(dirt, col, clean);
        o += vec3(.12) * smoothstep(.016, .0, abs(d - ${R.toFixed(3)})) * ns(p * 90.) * (1. - rest) * (1. - back);
        gl_FragColor = vec4(o, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(PW * u, PH * u), material); m.name = 'pane'; return m;
}

// the wall with its hole, and the old painted window: frame, thin bars, sill, a brass catch
export function window_(u) {
  const g = new THREE.Group(); g.name = 'window';
  const paint = new THREE.MeshStandardMaterial({ color: 0xd9d3c4, roughness: 0.5 });
  const wallMat = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 c; varying vec2 q; void main(){ vec2 p = q / ${u.toFixed(5)};
      if (abs(p.x - ${PX}) < ${PW / 2} && abs(p.y - ${(PY + PH / 2).toFixed(3)}) < ${PH / 2}) discard;
      float n = fract(sin(dot(floor(p * 90.), vec2(12.99, 78.23))) * 43758.5);
      float a = smoothstep(.16, .42, p.x) * smoothstep(1.55, 1.2, p.x) * smoothstep(-.06, .04, p.y) * smoothstep(1.38, 1.02, p.y);
      gl_FragColor = vec4(c * (.96 + .08 * n), a);
      #include <colorspace_fragment>
    }` });
  const x0 = PX - PW / 2, x1 = PX + PW / 2, y1 = PY + PH;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1.4 * u, 1.4 * u).translate(0.86 * u, 0.68 * u, (PZ - 0.004) * u), wallMat); wall.name = 'wall'; wall.renderOrder = -1; g.add(wall);
  const bar = (w, h, x, y, d = 0.045, z = PZ + 0.022) => rbox(w, h, d, 0.008).translate(x, y, z);
  g.add(solid(u, paint, 'frame', bar(0.052, PH + 0.09, x0 - 0.012, PY + PH / 2), bar(0.052, PH + 0.09, x1 + 0.012, PY + PH / 2), bar(PW + 0.09, 0.052, PX, y1 + 0.012), bar(PW + 0.09, 0.046, PX, PY),
    bar(0.03, PH, PX, PY + PH / 2, 0.026, PZ + 0.014), bar(PW, 0.014, PX, PY + PH * 0.34, 0.018, PZ + 0.01), bar(PW, 0.014, PX, PY + PH * 0.67, 0.018, PZ + 0.01),
    bar(PW + 0.18, 0.036, PX, PY - 0.035, 0.11, PZ + 0.055), bar(PW + 0.13, 0.022, PX, PY - 0.064, 0.05, PZ + 0.03), bar(PW + 0.14, 0.036, PX, y1 + 0.048, 0.06, PZ + 0.03)));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xb08a48, roughness: 0.35, metalness: 0.55 }), 'catch', G.capsule(0.007, 0.045, PX + 0.004, PY + 0.4, PZ + 0.04, 0), G.sphere(0.011, PX + 0.004, PY + 0.43, PZ + 0.042)));
  return { g, paint, wallMat };
}

// a crumpled soft yellow cloth, flat against the glass
export function cloth(u) {
  const geo = new THREE.SphereGeometry(1, 48, 32), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.y, v.x), k = 1 + 0.2 * Math.sin(a * 5 + v.z * 3) * (1 - Math.abs(v.z)) + 0.1 * Math.sin(a * 9 + 2), f = 1 + 0.35 * Math.sin(v.x * 9 + v.y * 4) * Math.sin(v.y * 7 - v.x * 3);
    p.setXYZ(i, v.x * 0.112 * k * u, v.y * 0.095 * k * u, v.z * 0.022 * f * u); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat.cloth(u, 0xf2c22c)); m.name = 'cloth'; return m;
}

// the floor, leaning toward the viewer, and the bright shape of the window on it
export function floor(u) {
  const g = new THREE.Group(); g.name = 'floor';
  const wood = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; void main(){ float row = floor(q.y * 5.), n = sin(q.x * 140. + sin(q.y * 90. + row * 4.) * 3.) * sin(q.x * 37. + row * 2.1);
      vec3 c = vec3(.062, .034, .02) * (1. + .18 * n + .22 * sin(row * 7.3)) * (1. - .6 * smoothstep(.06, .0, abs(fract(q.y * 5.) - .5) - .44));
      float a = smoothstep(0., .2, q.x) * smoothstep(1., .8, q.x) * smoothstep(0., .25, q.y);
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` });
  const boards = new THREE.Mesh(new THREE.PlaneGeometry(1.5 * u, 0.5 * u).rotateX(-Math.PI / 2), wood); boards.name = 'boards'; g.add(boards);
  const light = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k; varying vec2 q; void main(){ float x = (q.x - .5) * 1.3 + .5 - (1. - q.y - .5) * .24; float y = (q.y - .5) * 1.12 + .5;
      float in_ = smoothstep(0., .04, x) * smoothstep(1., .96, x) * smoothstep(0., .08, y) * smoothstep(1., .92, y);
      float bars = smoothstep(.02, .045, abs(x - .5)) * smoothstep(.025, .07, abs(fract(y * 3. + .5) - .5) + step(.83, y) + step(y, .17));
      gl_FragColor = vec4(vec3(1., .82, .5) * in_ * bars * k * .62, 1.); }` });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.04 * u, 0.42 * u).rotateX(-Math.PI / 2), light); patch.name = 'light-patch'; patch.position.y = 0.002 * u; g.add(patch);
  return { g, light };
}
