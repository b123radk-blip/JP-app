// Props for シャツ: a cotton T-shirt whose whole shape is worked out in the vertex shader, the sea, clouds, hill,
// posts, line, pegs and striped socks. All lengths in u.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

// Shirt cloth. aP = (s, t, part, sheet): part 0 body (s -1..1 across, t 0 hem .. 1 shoulder), part ±1 a sleeve
// (s 0 under .. 1 top, t 0 shoulder .. 1 cuff); sheet 1 front, -1 back.
const SHAPE = /* glsl */`
uniform float uFill, uPh, uWave;
const float H = 0.58;
float topAt(float x, float sheet) {
  float ax = abs(x), n = 0.092;
  if (ax < n) { float q = 1.0 - pow(ax / n, 2.0); return H - (sheet > 0.0 ? 0.078 : 0.022) * pow(q, 0.55); }
  return H - (ax - n) / (0.232 - n) * 0.062;
}
float halfW(float t) { return 0.212 - 0.014 * sin(t * 3.14159) + 0.022 * smoothstep(0.55, 0.78, t); }
vec3 shirt(vec4 p) {
  float s = p.x, t = p.y, part = p.z, sh = p.w;
  vec3 q; float a = 0.0, along = 0.0;
  if (abs(part) < 0.5) {
    float x = s * halfW(t);
    q = vec3(x, t * topAt(x, sh), 0.0);
    float belly = pow(max(0.0, cos(s * 1.5708)), 0.7) * sin(3.14159 * clamp(t * 0.82 + 0.08, 0.0, 1.0));
    q.z = sh * (0.006 + 0.012 * belly) + belly * uFill * (sh > 0.0 ? 0.15 : 0.035);
  } else {
    vec2 shTop = vec2(0.232, topAt(0.232, sh)), pit = vec2(halfW(0.68), 0.68 * topAt(halfW(0.68), sh));
    vec2 cTop = shTop + vec2(0.158, -0.112), cLow = cTop + vec2(-0.066, -0.112);
    vec2 v = mix(mix(pit, shTop, s), mix(cLow, cTop, s), t);
    v.y += sin(3.14159 * t) * 0.006 * s;
    q = vec3(v, sh * (0.006 + sin(3.14159 * clamp(s, 0.0, 1.0)) * (0.006 + (0.012 + 0.030 * uFill) * smoothstep(0.0, 0.35, t))));
    along = t; a = smoothstep(0.0, 0.55, t);
    // the sleeve rises and waves about the shoulder
    float side = part, lift = a * (uFill * 0.74 + uWave * (side > 0.0 ? 1.0 : 0.8));
    vec2 o = vec2(0.215, 0.475), d = q.xy - o;
    q.xy = o + vec2(cos(lift) * d.x - sin(lift) * d.y, sin(lift) * d.x + cos(lift) * d.y);
    q.x *= side;
  }
  float free = 1.0 - smoothstep(0.05, H - 0.04, q.y), low = free * free;
  q.x += uFill * low * 0.075;  q.y += uFill * low * 0.045;  q.z += uFill * low * 0.075;
  float f = sin(uPh * 6.28318 * 11.0 + q.x * 17.0 - q.y * 11.0), g = sin(uPh * 6.28318 * 17.0 - q.x * 9.0 - q.y * 23.0);
  q.z += (f * 0.014 + g * 0.006) * (free + along * 0.5) * (0.25 + uFill);
  q.x += f * 0.006 * low * (0.4 + uFill);
  // soft standing folds, deeper when the cloth is limp
  q.z += sin(q.x * 44.0 + q.y * 7.0) * 0.008 * (1.0 - uFill * 0.8) * free;
  return q;
}`;

export function shirt(u) {
  const P = [], idx = [];
  const grid = (part, sheet, ni, nj, sMin) => {
    const base = P.length / 4;
    for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) P.push(sMin + (1 - sMin) * i / ni, j / nj, part, sheet);
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
      const a = base + j * (ni + 1) + i, b = a + 1, c = a + ni + 1, d = c + 1;
      const flip = (sheet < 0) !== (part < -0.5);
      if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  };
  for (const sheet of [1, -1]) { grid(0, sheet, 56, 52, -1); grid(1, sheet, 16, 18, 0); grid(-1, sheet, 16, 18, 0); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('aP', new THREE.Float32BufferAttribute(P, 4));
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 4 * 3), 3));
  g.setIndex(idx);
  const uniforms = { uFill: { value: 0 }, uPh: { value: 0 }, uWave: { value: 0 }, uWet: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide,
    vertexShader: SHAPE + /* glsl */`
    attribute vec4 aP; varying vec4 vP; varying vec3 vN, vQ, vV;
    void main() {
      vec4 p = aP; vec3 q = shirt(p);
      float e = 0.004;
      vec3 a = shirt(p + vec4(e, 0, 0, 0)) - shirt(p - vec4(e, 0, 0, 0)), b = shirt(p + vec4(0, e, 0, 0)) - shirt(p - vec4(0, e, 0, 0));
      vec3 n = normalize(cross(a, b)); if (p.z < -0.5) n = -n; if (p.z > 0.5) n = -n; // sleeve grids run s upward, t outward
      if (abs(p.z) < 0.5) { if (n.z < 0.0) n = -n; } else if (n.z < 0.0) n = -n;
      vN = normalize(normalMatrix * n); vQ = q; vP = p;
      vec4 mv = modelViewMatrix * vec4(q, 1.0); vV = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
    fragmentShader: /* glsl */`
    uniform float uWet, uFill; varying vec4 vP; varying vec3 vN, vQ, vV;
    const float H = 0.58;
    float line(float d, float w) { return 1.0 - smoothstep(w * 0.5, w, abs(d)); }
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      float s = vP.x, t = vP.y, part = vP.z, sheet = vP.w;
      vec3 N = normalize(vN);
      bool inside = (sheet < 0.0);
      vec3 sun = normalize(vec3(0.72, 0.55, 0.45));
      float d = dot(N, sun) * 0.5 + 0.5;
      vec3 shade = vec3(0.60, 0.68, 0.80), lit = vec3(0.965, 0.955, 0.925);
      vec3 col = mix(shade, lit, smoothstep(0.3, 0.92, d));
      float seam = 0.0, stitch = 0.0, rib = 0.0;
      float dash = step(0.3, fract(vQ.x * 85.0 + vQ.y * 85.0));
      if (abs(part) < 0.5) {
        float x = s * (0.212 - 0.014 * sin(t * 3.14159) + 0.022 * smoothstep(0.55, 0.78, t));
        float n = 0.092, ax = abs(x), qq = max(0.0, 1.0 - pow(ax / n, 2.0));
        float top = ax < n ? H - (sheet > 0.0 ? 0.078 : 0.022) * pow(qq, 0.55) : H - (ax - n) / 0.14 * 0.062;
        float y = t * top;
        float nd = ax < n + 0.022 ? length(vec2(ax / (n + 0.022), max(0.0, H + 0.004 - y) / ((sheet > 0.0 ? 0.078 : 0.022) + 0.026))) : 2.0;
        if (nd < 1.0) { rib = 1.0; seam = max(seam, line(nd - 0.97, 0.06)); }
        stitch = max(line(y - 0.030, 0.0042), line(y - 0.047, 0.0042)) * dash;
        seam = max(seam, line(y - 0.058, 0.003) * 0.35);
        if (t > 0.66) seam = max(seam, line(abs(x) - (0.214 + 0.018 * pow(max(0.0, (t - 0.68) / 0.32), 1.5)), 0.006));
        if (ax > n + 0.02) seam = max(seam, line(y - (top - 0.012), 0.004) * 0.8);
        if (t < 0.66) seam = max(seam, line(abs(s) - 0.955, 0.016) * 0.6);
      } else {
        stitch = max(line(t - 0.86, 0.022), line(t - 0.74, 0.0) ) * step(0.35, fract(s * 22.0));
        stitch = max(line(t - 0.82, 0.022), line(t - 0.90, 0.022)) * step(0.35, fract(s * 22.0));
        seam = max(line(t - 0.03, 0.04), line(t - 0.985, 0.03));
      }
      if (rib > 0.5) { float ang = atan(vQ.x, H + 0.05 - vQ.y); col *= 0.90 + 0.09 * smoothstep(-0.3, 0.6, sin(ang * 70.0)); }
      col *= 1.0 - seam * 0.24; col *= 1.0 - stitch * 0.34;
      col *= 0.975 + 0.045 * noise(vQ.xy * 260.0);
      // wet: greyer and bluer in patches that sink to the hem
      float w = uWet * smoothstep(0.42, 0.75, noise(vQ.xy * 9.0 + 3.0) + (0.34 - vQ.y) * 0.9);
      col = mix(col, col * vec3(0.72, 0.80, 0.90), w);
      col *= 1.0 - 0.05 * uWet;
      // the sun through thin cotton, the seams showing darker against it
      float glow = exp(-dot(vQ.xy - vec2(0.10, 0.40), vQ.xy - vec2(0.10, 0.40)) * 22.0);
      col += vec3(0.11, 0.085, 0.02) * glow * (1.0 - seam * 1.6 - stitch * 1.4) * (0.55 + 0.45 * uFill) * (1.0 - 0.5 * uWet);
      if (inside) col *= vec3(0.74, 0.78, 0.86);
      // a thin darker rim keeps the cut readable against cloud and sky
      float edge = abs(part) < 0.5 ? max(smoothstep(0.955, 1.0, abs(s)) * step(t, 0.68), smoothstep(0.985, 1.0, t)) : max(smoothstep(0.93, 1.0, abs(s * 2.0 - 1.0)), smoothstep(0.975, 1.0, t));
      col *= 1.0 - 0.22 * edge;
      gl_FragColor = vec4(min(col, vec3(0.975)), 1.0);
    }` });
  const m = new THREE.Mesh(g, mat); m.name = 'shirt'; m.frustumCulled = false; m.scale.setScalar(u);
  return { mesh: m, uniforms };
}

const sheetMat = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec2 vUv; uniform float uPh, uK;\n' + frag });
const quad = (u, w, h, frag, name, order) => {
  const uniforms = { uPh: { value: 0 }, uK: { value: 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), sheetMat(frag, uniforms));
  m.name = name; m.renderOrder = order; return { mesh: m, uniforms };
};

// The sea to the horizon (uv.y 1), its sides fading into the sky; a far headland with a small white lighthouse.
export const sea = (u, w, h) => quad(u, w, h, /* glsl */`
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 p = vUv; float d = 1.0 - p.y / 0.93;
    float side = smoothstep(0.0, 0.1, p.x) * smoothstep(1.0, 0.82, p.x);
    float head = 0.93 + 0.07 * smoothstep(0.0, 1.0, 1.0 - abs(p.x - 0.80) / 0.17) * (0.8 + 0.2 * sin(p.x * 60.0));
    if (p.y > 0.93) { if (p.y > head || abs(p.x - 0.80) > 0.17) discard; gl_FragColor = vec4(0.30, 0.47, 0.56, side); return; }
    vec3 col = mix(vec3(0.42, 0.72, 0.84), vec3(0.04, 0.27, 0.50), smoothstep(0.0, 0.75, d));
    float rows = d * d * 40.0 + d * 22.0;
    float wav = sin(rows * 6.28 + sin(p.x * 23.0 + rows) * 1.4 - uPh * 6.28 * 4.0);
    col += 0.055 * wav;
    float cap = smoothstep(0.86, 1.0, wav) * step(0.80, hash(floor(vec2(p.x * 26.0 - uPh * 0.0, rows))));
    col = mix(col, vec3(0.86, 0.93, 0.95), cap * 0.7 * (0.5 + 0.5 * sin(uPh * 6.28 * 3.0 + p.x * 40.0 + rows * 3.0)));
    float fade = side * smoothstep(0.0, 0.2, p.y);
    gl_FragColor = vec4(col, fade);
  }`, 'sea', -3);

// A heap cloud: soft round puffs on a flat-ish base.
export const cloud = (u, w, h, name) => quad(u, w, h, /* glsl */`
  void main() {
    vec2 p = (vUv - 0.5) * vec2(2.0, 1.0);
    float m = 0.0;
    vec3 c[5]; c[0] = vec3(-0.55, -0.08, 0.20); c[1] = vec3(-0.22, 0.04, 0.31); c[2] = vec3(0.14, 0.10, 0.36); c[3] = vec3(0.48, -0.03, 0.26); c[4] = vec3(0.70, -0.13, 0.15);
    for (int i = 0; i < 5; i++) m = max(m, 1.0 - smoothstep(c[i].z * 0.62, c[i].z, length(p - c[i].xy)));
    m *= smoothstep(-0.30, -0.14, p.y);
    vec3 col = mix(vec3(0.80, 0.86, 0.93), vec3(0.96, 0.965, 0.975), smoothstep(-0.2, 0.25, p.y));
    gl_FragColor = vec4(col, m * uK * 0.93);
  }`, name, -2);

// A grassy hill crest: a smooth mound, darker lower down.
export function hill(u) {
  const mound = (w, h, peak, depth) => { const s = new THREE.Shape(); s.moveTo(-w, 0);
    s.bezierCurveTo(-w * 0.72, 0.01, -w * 0.45, h, peak, h); s.bezierCurveTo(w * 0.5, h, w * 0.75, 0.012, w, 0); s.quadraticCurveTo(0, -0.035, -w, 0);
    return G.slab(s, depth, 0.022); };
  return still(u, [[mound(0.70, 0.175, 0.02, 0.08).translate(0, 0, -0.07), 0x6a9a3e], [mound(0.56, 0.10, 0.16, 0.04).translate(0, -0.004, 0.015), 0x598a34]], 'hill');
}

export function post(u, height, lean) {
  const parts = [
    [lathe([[0, 0], [0.030, 0], [0.028, height * 0.5], [0.025, height - 0.008], [0.019, height], [0, height + 0.002]]), 0x8a6642],
    [G.torus(0.028, 0.0035, Math.PI * 2, 0, height - 0.035, 0).rotateX(0), 0xd8d0bc],
  ];
  parts[1] = [G.cyl(0.0292, 0.0292, 0.022, 0, height - 0.035, 0), 0xcfc3a4];
  for (const [x, h] of [[-0.012, 0.35], [0.008, 0.62], [0.016, 0.18]]) parts.push([G.capsule(0.0022, 0.10, x, height * h, 0.0275), 0x5e442b]);
  const m = still(u, parts, 'post'); m.rotation.z = lean; return m;
}

export function line(u, pts) { return still(u, [[tube(pts, 0.0042), 0xe4dcc4]], 'line'); }

// A wooden clothes peg, its middle on the line: two bevelled arms and the wire spring.
export function peg(u) {
  const arm = (dz, rx) => pillow(0.022, 0.092, 0.012, 0.3).rotateX(rx).translate(0, -0.006, dz);
  return still(u, [[arm(0.011, -0.09), 0xd29a55], [arm(-0.011, 0.09), 0xb98344],
    [G.torus(0.014, 0.0028, Math.PI * 2, 0, 0.004, 0.016, 0), 0x8d949c], [pillow(0.025, 0.006, 0.008, 0.4).translate(0, 0.004, 0.018), 0x8d949c]], 'peg');
}
