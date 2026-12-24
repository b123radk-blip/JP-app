// Props of 最初: the snow meadow (its prints are drawn by its shader), far hill, firs, fence and the red fox.
import * as THREE from 'three';
import { still, ball, lathe, tube, sheet } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

export const ground = (x, z) => 0.045 + (0.34 - z) * 0.64 + 0.014 * Math.sin(x * 7 + z * 4) * Math.sin(z * 8 + 1);
export const MAXP = 14;

export function meadow(u) {
  const X0 = 0.13, X1 = 1.58, Z0 = -0.4, Z1 = 0.38;
  const geo = sheet(70, 40, (s, t) => { const x = X0 + (X1 - X0) * s, z = Z0 + (Z1 - Z0) * t; return [x * u, ground(x, z) * u, z * u]; });
  const U = { uU: { value: 1 / u }, uP: { value: Array.from({ length: MAXP }, () => new THREE.Vector4(0, 0, 0.03, 0)) }, uA: { value: new Float32Array(MAXP) }, uFox: { value: new THREE.Vector3() }, uT: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'uniform float uU; varying vec3 p; void main(){ p = position * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec4 uP[${MAXP}]; uniform float uA[${MAXP}]; uniform vec3 uFox; uniform float uT; varying vec3 p;
    float el(vec2 q, vec2 c, vec2 r){ return (length((q - c) / r) - 1.) * min(r.x, r.y); }
    float h2(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      float x = p.x, z = p.z;
      float roll = sin(x * 5.3 + z * 7. + 1.) * .5 + sin(x * 2.6 - z * 13. + 2.) * .5;
      float drift = smoothstep(-.7, .9, roll);
      vec3 c = mix(vec3(.55, .66, .88), vec3(.93, .93, .97), .25 + .75 * drift);
      c = mix(c, vec3(.99, .86, .86), smoothstep(.55, 1., sin(x * 4.1 - z * 9. + .4)) * .55);
      c = mix(c, vec3(.62, .68, .9), smoothstep(-.12, -.4, z) * .45);
      float fx = length((p.xz - uFox.xy) / vec2(.17, .075));
      c = mix(c, vec3(.36, .45, .72), uFox.z * .6 * (1. - smoothstep(.35, 1.15, fx)));
      for (int i = 0; i < ${MAXP}; i++) {
        if (uA[i] < .01) continue;
        vec4 P = uP[i]; vec2 d = p.xz - P.xy; d.y /= 1.45;
        vec2 f = vec2(cos(P.w), sin(P.w)); vec2 q = vec2(dot(d, f), dot(d, vec2(-f.y, f.x))) / P.z;
        if (dot(q, q) > 4.) continue;
        float k = el(q, vec2(-.42, 0.), vec2(.4, .5));
        k = min(k, el(q, vec2(.22, .56), vec2(.28, .2))); k = min(k, el(q, vec2(.22, -.56), vec2(.28, .2)));
        k = min(k, el(q, vec2(.66, .21), vec2(.29, .18))); k = min(k, el(q, vec2(.66, -.21), vec2(.29, .18)));
        float dish = 1. - smoothstep(1.0, 1.55, length(q));
        c = mix(c, vec3(.68, .76, .94), dish * .55 * uA[i]);
        c += vec3(.12) * smoothstep(.17, .02, abs(length(q) - 1.35)) * smoothstep(0., .8, q.y * f.x) * uA[i];
        c = mix(c, vec3(.07, .15, .42), smoothstep(.06, -.04, k) * uA[i]);
      }
      vec2 g = floor(p.xz * 170.); float tw = h2(g);
      c += vec3(.4) * step(.988, tw) * (.5 + .5 * sin(uT + tw * 900.));
      float a = smoothstep(.13, .34, x + .04 * sin(z * 17.)) * smoothstep(1.58, 1.46, x) * smoothstep(.38, .27, z + .012 * sin(x * 13.));
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` });
  const m = new THREE.Mesh(geo, mat); m.name = 'snow'; m.renderOrder = -1;
  return { mesh: m, U };
}

// a soft ridge far behind: a wavy sheet fading in from the left
export function ridge(u, z, base, top, color, seed) {
  const geo = sheet(60, 8, (s, t) => { const x = 0.3 + 1.3 * s, y1 = top + 0.035 * Math.sin(x * 6 + seed) + 0.018 * Math.sin(x * 15 + seed * 3); return [x * u, (base + (y1 - base) * t) * u, z * u]; });
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, uU: { value: 1 / u } }, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'uniform float uU; varying vec3 p; void main(){ p = position * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 c; varying vec3 p; void main(){ gl_FragColor = vec4(c + .06 * sin(p.x * 9. + p.y * 20.), smoothstep(.3, .55, p.x) * smoothstep(1.6, 1.45, p.x));
      #include <colorspace_fragment>
    }` }));
  m.name = 'ridge'; m.renderOrder = -2;
  return m;
}

function skirt(r, h, seed) {
  const g = lathe([[r, 0], [r * 0.8, h * 0.18], [r * 0.45, h * 0.55], [r * 0.14, h * 0.92], [0.001, h]], 1, 44), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 - y / h, k = 1 + 0.17 * Math.sin(a * 9 + seed) * w;
    p.setXYZ(i, x * k, y - 0.22 * h * w * w * (0.6 + 0.4 * Math.sin(a * 9 + seed)), z * k);
  }
  g.computeVertexNormals(); return g;
}
export function firs(u) {
  const list = [];
  [[1.44, -0.06, 0.6], [1.27, -0.25, 0.5], [1.52, -0.28, 0.66], [1.1, -0.36, 0.3], [1.38, -0.34, 0.4]].forEach(([x, z, H], n) => {
    const y = ground(x, z), N = 6;
    list.push([G.cyl(0.012, 0.018, H * 0.25, x, y + H * 0.1, z), 0x2a1c18]);
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), r = H * (0.27 - 0.19 * f), h = H * (0.27 - 0.08 * f), at = y + H * (0.1 + 0.66 * f);
      list.push([skirt(r, h, n + i * 2).translate(x, at, z), i % 2 ? 0x1d4a48 : 0x173c40]);
      list.push([skirt(r * 0.68, h * 0.7, n + i * 2).translate(x, at + h * 0.36, z), 0xdfe8fa]);
    }
  });
  return still(u, list, 'firs', { glow: 0.22 });
}

export function fence(u) {
  const list = [], xs = [0.4, 0.55, 0.7, 0.85, 1.0], z = -0.31;
  xs.forEach((x, i) => {
    const y = ground(x, z);
    list.push([G.cyl(0.013, 0.016, 0.14, x, y + 0.06, z), 0x57372a], [ball(0.022, x, y + 0.133, z, 1, 0.75, 1), 0xf2f4ff]);
    if (i) { const a = xs[i - 1], ya = ground(a, z); for (const h of [0.05, 0.1]) list.push([tube([[a, ya + h, z], [(a + x) / 2, (ya + y) / 2 + h - 0.006, z], [x, y + h, z]], 0.007, 10), 0x6a4634], [tube([[a, ya + h + 0.007, z], [(a + x) / 2, (ya + y) / 2 + h + 0.001, z], [x, y + h + 0.007, z]], 0.004, 10), 0xeef1ff]); }
  });
  return still(u, list, 'fence', { glow: 0.25 });
}

// ---- the fox: faces +x, paws on y = 0 ----
const RED = 0xd9621c, DEEP = 0xc24f12, WHITE = 0xfbf1e4, BLACK = 0x241714;
export function fox(u) {
  const root = new THREE.Group(); root.name = 'fox';
  const group = (name, parent, x, y, z) => { const g = new THREE.Group(); g.name = name; g.position.set(x * u, y * u, z * u); parent.add(g); return g; };
  const body = group('fox-body', root, -0.085, 0.14, 0);          // pivot at the hips
  body.add(still(u, [
    [lathe([[0.001, -0.07], [0.038, -0.058], [0.06, -0.025], [0.064, 0.02], [0.055, 0.075], [0.06, 0.12], [0.066, 0.155], [0.054, 0.19], [0.03, 0.212], [0.001, 0.22]], 1, 32).rotateZ(-Math.PI / 2).scale(1, 1, 0.9).translate(0, 0.004, 0), RED],
    [ball(0.05, 0.19, -0.008, 0, 0.82, 1.08, 0.9), WHITE], [ball(0.04, 0.09, -0.03, 0, 2.3, 0.75, 1), WHITE],
    [tube([[0.15, 0.02, 0], [0.19, 0.065, 0], [0.215, 0.105, 0]], 0.043, 12), RED], [ball(0.035, 0.2, 0.05, 0, 0.9, 1.3, 0.95), WHITE],
  ], 'fox-torso', { glow: 0.34 }));
  const head = group('fox-head', body, 0.228, 0.125, 0);
  const ear = (z, s) => [
    [lathe([[0.03, 0], [0.024, 0.03], [0.011, 0.06], [0.001, 0.078]], 1, 16).scale(0.6, 1, 1).rotateX(z > 0 ? 0.26 : -0.26).translate(-0.01, 0.036, z), RED],
    [lathe([[0.012, 0], [0.008, 0.015], [0.001, 0.03]], 1, 12).scale(0.7, 1, 1).rotateX(z > 0 ? 0.26 : -0.26).translate(-0.01, 0.086, z + s * 0.013), BLACK],
    [lathe([[0.017, 0], [0.012, 0.024], [0.001, 0.047]], 1, 12).scale(0.35, 1, 1).rotateX(z > 0 ? 0.26 : -0.26).translate(0.005, 0.042, z + s * 0.002), 0xf6d6bc],
  ];
  const snout = (r0, r1, len, y, c) => [G.cyl(r1, r0, len, len / 2 + 0.028, y, 0, 0, 0, -Math.PI / 2, 24), c];
  head.add(still(u, [
    [ball(0.058, 0, 0.012, 0, 1, 0.94, 1.08), RED], [ball(0.031, 0.012, -0.01, 0.036, 1.1, 0.85, 1), WHITE], [ball(0.031, 0.012, -0.01, -0.036, 1.1, 0.85, 1), WHITE],
    snout(0.034, 0.012, 0.075, 0.002, RED), snout(0.026, 0.01, 0.07, -0.01, WHITE), [ball(0.014, 0.107, 0.003, 0, 1, 0.9, 1), BLACK],
    ...ear(0.033, 1), ...ear(-0.033, -1),
  ], 'fox-face', { glow: 0.34 }));
  const eyes = still(u, [[ball(0.0095, 0.047, 0.028, 0.03, 0.8, 1.15, 1), BLACK], [ball(0.0095, 0.047, 0.028, -0.03, 0.8, 1.15, 1), BLACK], [ball(0.003, 0.056, 0.033, 0.033), 0xffffff], [ball(0.003, 0.056, 0.033, -0.027), 0xffffff]], 'fox-eyes', { glow: 0.3 });
  head.add(eyes);
  const tail = group('fox-tail', body, -0.04, 0.012, 0);
  const brush = (pts, c, a, b) => { const g = lathe(pts, 1, 24).rotateZ(Math.PI / 2); return [g.translate(a, b, 0), c]; };
  tail.add(still(u, [brush([[0.02, 0], [0.046, 0.05], [0.062, 0.12], [0.052, 0.17], [0.046, 0.185]], RED, 0, 0), brush([[0.046, 0], [0.036, 0.03], [0.018, 0.055], [0.001, 0.072]], WHITE, -0.185, 0)], 'fox-brush', { glow: 0.34 }));
  const legs = [[0.165, -0.01, -0.038, true], [0.165, -0.01, 0.038, true], [0, -0.01, -0.043, false], [0, -0.01, 0.043, false]].map(([x, y, z, front], i) => {
    const hip = group(`fox-hip${i}`, body, x, y, z), knee = group(`fox-knee${i}`, hip, 0, -0.062, 0);
    hip.add(still(u, [[ball(front ? 0.03 : 0.042, 0, -0.005, 0, 0.95, 1.2, 0.75), RED], [G.cyl(0.022, 0.014, 0.064, 0, -0.032, 0), DEEP]], 'fox-thigh', { glow: 0.34 }));
    knee.add(still(u, [[G.cyl(0.0145, 0.0115, 0.062, 0, -0.03, 0), BLACK], [ball(0.0145, 0, 0, 0), BLACK], [ball(0.019, 0.008, -0.058, 0, 1.3, 0.7, 1), BLACK]], 'fox-shin', { glow: 0.2 }));
    return { hip, knee, front };
  });
  return { group: root, body, head, tail, legs, eyes };
}
export { rand };
