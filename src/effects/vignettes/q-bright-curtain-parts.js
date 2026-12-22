// Props of 明るい q-bright-curtain. Everything is built in plan units (the set group is scaled by u) and drawn by one small
// shader of its own, so one number uK takes the whole room from a murky dim to full colour, and uGap (half the opening
// between the curtains) says which points the sun reaches.
import * as THREE from 'three';
import { mergeColored } from '../pieces/kit-rig.js';
import { pillow, ball, lathe, tube } from './toy-people-kit.js';

export const WIN = { cx: 0.85, hw: 0.38, y0: 0.17, y1: 1.02, z: -0.36 };
export const TABLE = 0.34;                                    // the table top

export const COMMON = /* glsl */`
  uniform float uK, uGap;
  // the sun comes in through the gap, travelling down and toward the viewer: trace a point back to the window
  float sun(vec3 p) {
    float s = (p.z - (${WIN.z.toFixed(3)})) / 0.66;
    vec2 h = p.xy - vec2(-0.42, -0.64) * s;
    float x = h.x - ${WIN.cx.toFixed(3)};
    float soft = 0.008 + 0.016 * s;
    float open = 1.0 - smoothstep(uGap - soft, uGap + soft, abs(x));
    float frame = smoothstep(${WIN.y0.toFixed(3)} - soft, ${WIN.y0.toFixed(3)} + soft, h.y) * (1.0 - smoothstep(${WIN.y1.toFixed(3)} - soft, ${WIN.y1.toFixed(3)} + soft, h.y));
    float bars = mix(1.0, smoothstep(0.008, 0.008 + soft, min(abs(x), abs(h.y - 0.66))), smoothstep(0.03, 0.1, uGap));
    return open * frame * bars * step(0.0, s);
  }
  vec3 room(vec3 c, vec3 n, vec3 p, float patchAmt, float gloss) {
    float lum = dot(c, vec3(0.3, 0.55, 0.15));
    vec3 murk = mix(vec3(lum), c, 0.22) * vec3(0.15, 0.135, 0.125) + vec3(0.006, 0.005, 0.006);
    vec3 L = normalize(vec3(0.3, 0.6, 0.75));
    float d = max(dot(n, L), 0.0);
    vec3 lit = c * (0.50 + 0.55 * d) * vec3(1.0, 0.97, 0.93);
    vec3 col = mix(murk * (0.65 + 0.6 * d), lit, uK);
    float s = sun(p) * patchAmt;
    col += (c * 0.9 + 0.04) * vec3(1.0, 0.84, 0.58) * s * (0.3 + 0.3 * max(n.y, 0.0)) * (1.15 - 0.45 * uK);
    float sp = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 30.0);
    col += vec3(1.0, 0.95, 0.85) * sp * gloss * (0.05 + 0.8 * uK);
    return col;
  }
`;
export const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export function shared() { return { uK: { value: 0 }, uGap: { value: 0.01 }, uInv: { value: new THREE.Matrix4() } }; }
// vertex-coloured (or instance-coloured) surface. opts: patch, gloss, fade (the arms: soft ends at the sides)
export function roomMat(U, { patch = 1, gloss = 0.1, instanced = false, fade = null, side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uPatch: { value: patch }, uGloss: { value: gloss }, ...(fade ? { uA: fade } : {}) },
    vertexColors: !instanced, side, transparent: !!fade,
    vertexShader: `uniform mat4 uInv; varying vec3 vP, vN, vC;
      void main() {
        mat4 m = uInv * modelMatrix;
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
        #endif
        vec4 p = m * vec4(position, 1.0); vP = p.xyz; vN = mat3(m) * normal;
        vC = vec3(1.0);
        #ifdef USE_COLOR
          vC *= color;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vC *= instanceColor;
        #endif
        vec4 mv = modelViewMatrix * (
        #ifdef USE_INSTANCING
          instanceMatrix *
        #endif
          vec4(position, 1.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform float uPatch, uGloss; ${fade ? 'uniform float uA;' : ''} varying vec3 vP, vN, vC; ${COMMON}
      void main() {
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float a = 1.0;
        ${fade ? 'a = uA * smoothstep(0.17, 0.26, vP.x) * (1.0 - smoothstep(1.43, 1.52, vP.x));' : ''}
        gl_FragColor = vec4(room(vC, n, vP, uPatch, uGloss), a); ${END}
      }`,
  });
}
export function prop(U, list, name, opts) {
  const m = new THREE.Mesh(mergeColored(list), roomMat(U, opts)); m.name = name; m.frustumCulled = false; return m;
}

// ---- the room ----
function roundRect(path, x0, y0, x1, y1, r) {
  path.moveTo(x0 + r, y0); path.lineTo(x1 - r, y0); path.quadraticCurveTo(x1, y0, x1, y0 + r); path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1); path.lineTo(x0 + r, y1); path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r); path.quadraticCurveTo(x0, y0, x0 + r, y0); return path;
}
const box = (w, h, d, x, y, z, e = 0.14) => pillow(w, h, d, e).translate(x, y, z);
export function walls(U) {
  const s = roundRect(new THREE.Shape(), 0.2, -0.01, 1.5, 1.16, 0.05);
  s.holes.push(roundRect(new THREE.Path(), WIN.cx - WIN.hw, WIN.y0, WIN.cx + WIN.hw, WIN.y1, 0.015));
  const wall = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, WIN.z - 0.035);
  const list = [[wall, 0xe3c9a0]];
  const { cx, hw, y0, y1, z } = WIN, W = 0xf4efe4;
  for (const x of [cx - hw, cx + hw]) list.push([box(0.035, y1 - y0 + 0.04, 0.05, x, (y0 + y1) / 2, z), W]);
  for (const y of [y0, y1]) list.push([box(2 * hw + 0.04, 0.035, 0.05, cx, y, z), W]);
  list.push([box(0.018, y1 - y0, 0.022, cx, (y0 + y1) / 2, z - 0.012, 0.3), W], [box(2 * hw, 0.018, 0.022, cx, 0.66, z - 0.012, 0.3), W]);
  list.push([box(2 * hw + 0.1, 0.035, 0.07, cx, y0 - 0.012, z + 0.015, 0.2), W]);
  // floor boards
  // the curtain rod with its knobs
  list.push([tube([[0.34, 1.085, z + 0.095], [1.36, 1.085, z + 0.095]], 0.014, 20), 0xc99332], [ball(0.028, 0.34, 1.085, z + 0.095), 0xd9a640], [ball(0.028, 1.36, 1.085, z + 0.095), 0xd9a640]);
  return prop(U, list, 'walls', { gloss: 0.06 });
}

export function floor(U) {
  const list = [];
  for (let i = 0; i < 6; i++) list.push([box(1.3, 0.035, 0.118, 0.85, -0.02, -0.3 + i * 0.112, 0.08), i % 2 ? 0xbd7a45 : 0xa9673a]);
  return prop(U, list, 'floor', { gloss: 0.1, patch: 1.7 });
}
export function table(U) {
  const wood = 0xb9773c, dark = 0x8a5228, list = [];
  list.push([box(1.06, 0.045, 0.4, 0.85, TABLE - 0.022, 0.09, 0.14), wood], [box(0.95, 0.055, 0.31, 0.85, TABLE - 0.065, 0.09, 0.14), dark]);
  for (const x of [0.4, 1.3]) for (const z of [-0.05, 0.23]) {
    list.push([lathe([[0, 0], [0.018, 0.002], [0.024, 0.03], [0.017, 0.055], [0.021, 0.1], [0.033, 0.21], [0.026, 0.235], [0.033, 0.25], [0.031, TABLE - 0.06], [0, TABLE - 0.05]], 1, 20).translate(x, 0, z), dark]);
  }
  return prop(U, list, 'table', { gloss: 0.18, patch: 1.7 });
}
// a flat leaf from the origin along +y, cupped a little, with a midrib
function leaf(len, wid, colour, rib, x, y, z, rz, rx) {
  const place = (g) => g.rotateX(rx).rotateZ(rz).translate(x, y, z);
  const g = ball(1, 0, 0, 0, 1, 1, 1, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i), t = (b + 1) / 2;
    p.setXYZ(i, a * wid / 2 * (1 - 0.45 * t * t), t * len, c * 0.006 + 0.022 * a * a * (wid / 0.07) - 0.035 * t * t);
  }
  g.computeVertexNormals();
  return [[place(g), colour], [place(tube([[0, 0, 0.006], [0, len * 0.5, -0.002], [0, len * 0.92, -0.024]], 0.0032, 10)), rib]];
}
export function things(U) {
  const list = [], T = TABLE;
  // the bowl of oranges
  const bx = 0.9, bz = 0.01;
  list.push([lathe([[0, 0.004], [0.07, 0], [0.075, 0.016], [0.115, 0.035], [0.152, 0.075], [0.165, 0.105], [0.158, 0.11], [0.148, 0.102], [0.13, 0.07], [0.09, 0.043], [0, 0.038]], 1, 48).translate(bx, T, bz), 0x1f55c4]);
  list.push([new THREE.TorusGeometry(0.161, 0.008, 10, 56).rotateX(Math.PI / 2).translate(bx, T + 0.107, bz), 0xf6f2ea]);
  list.push([new THREE.TorusGeometry(0.129, 0.0055, 8, 56).rotateX(Math.PI / 2).translate(bx, T + 0.052, bz), 0xf6f2ea]);
  const oranges = [[-0.082, 0.11, 0.035], [0.08, 0.11, 0.04], [0, 0.105, -0.06], [0.0, 0.118, 0.062], [-0.028, 0.19, 0.01], [0.066, 0.18, -0.01]];
  oranges.forEach(([x, y, z], i) => {
    const r = 0.063;
    list.push([ball(r, bx + x, T + y, bz + z, 1, 0.94, 1, 28), i % 2 ? 0xff8a00 : 0xff9d0c]);
    list.push([ball(0.008, bx + x + 0.006, T + y + r * 0.9, bz + z + 0.022, 1.3, 0.6, 1.3), 0x4d6b1e]);
  });
  list.push(...leaf(0.085, 0.045, 0x3f9b2c, 0x9fd05a, bx - 0.02, T + 0.245, bz + 0.03, -0.9, -0.3));
  // the plant in a terracotta pot
  const px = 1.22, pz = 0.05;
  list.push([lathe([[0, 0], [0.052, 0], [0.074, 0.1], [0.086, 0.102], [0.088, 0.13], [0.074, 0.132], [0.07, 0.115], [0, 0.112]], 1, 40).translate(px, T, pz), 0xcf6a38]);
  list.push([ball(0.068, px, T + 0.116, pz, 1, 0.18, 1), 0x3a2517]);
  const L = [[-1.15, 0.13, 0.0], [-0.6, 0.18, 0.2], [-0.1, 0.22, -0.2], [0.45, 0.18, 0.25], [1.1, 0.14, 0.0], [0.15, 0.13, 0.55], [-0.45, 0.11, 0.6], [0.8, 0.09, 0.6]];
  L.forEach(([rz, len, rx], i) => list.push(...leaf(len * 1.05, 0.075, i % 2 ? 0x46b02e : 0x2f9638, 0xb8e070, px, T + 0.12, pz + 0.002 * i, rz, rx)));
  // the open book, propped a little toward the viewer
  const book = [], W = 0.15, D = 0.14;
  for (const s of [-1, 1]) {
    const page = (lift, w, d, th) => {
      const g = new THREE.BoxGeometry(w, th, d, 16, 1, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = p.getX(i) / w + 0.5, q = s > 0 ? t : 1 - t; p.setY(i, p.getY(i) + lift + 0.028 * Math.sin(Math.PI * Math.min(1, q * 1.25)) * (1 - q * 0.6)); p.setX(i, p.getX(i) + s * w / 2); }
      g.computeVertexNormals(); return g;
    };
    book.push([page(0.006, W + 0.014, D + 0.018, 0.012), 0xc4322c], [page(0.018, W, D, 0.014), 0xfff6e0]);
    for (let j = 0; j < 5; j++) {
      const z = -0.046 + j * 0.023, pts = [];
      for (let k = 0; k <= 6; k++) { const q = 0.14 + 0.72 * (k / 6) * (j === 4 ? 0.6 : 1); pts.push([s * q * W, 0.027 + 0.028 * Math.sin(Math.PI * Math.min(1, q * 1.25)) * (1 - q * 0.6), z]); }
      if (s < 0) pts.reverse();
      book.push([tube(pts, 0.0028, 14), 0x6a5a55]);
    }
  }
  book.push([tube([[0.004, 0.03, -0.07], [0.01, 0.033, 0.04], [0.02, 0.01, 0.09], [0.028, -0.02, 0.095]], 0.007, 20), 0xe0a420]);
  for (const [g, c] of book) list.push([g.scale(0.74, 0.74, 0.74).rotateX(0.62).rotateY(0.14).translate(0.67, T + 0.045, 0.22), c]);
  return prop(U, list, 'things', { gloss: 0.3 });
}

// the glass carafe: water inside, clear glass round it, its own bright highlights
export const CARAFE = { x: 0.49, z: 0.07 };
export function carafe(U) {
  const g = new THREE.Group(); g.name = 'carafe';
  const glassy = (pts, colour, alpha, name, order) => {
    const m = new THREE.Mesh(lathe(pts, 1, 48).translate(CARAFE.x, TABLE, CARAFE.z), new THREE.ShaderMaterial({
      uniforms: { uK: U.uK, uC: { value: new THREE.Color(colour) }, uA: { value: alpha } }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vN, vV; void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uK, uA; uniform vec3 uC; varying vec3 vN, vV;
        void main() {
          vec3 n = normalize(vN), v = normalize(vV); if (!gl_FrontFacing) n = -n;
          float f = pow(1.0 - abs(dot(n, v)), 2.0);
          float hi = pow(max(dot(n, normalize(vec3(-0.5, 0.35, 0.8))), 0.0), 40.0) + 0.6 * pow(max(dot(n, normalize(vec3(0.7, 0.1, 0.6))), 0.0), 60.0);
          vec3 col = uC * (0.1 + 0.9 * uK) + vec3(1.0, 0.97, 0.9) * (hi * (0.15 + 0.95 * uK) + f * (0.05 + 0.35 * uK));
          gl_FragColor = vec4(col, clamp(uA + f * 0.55 + hi, 0.0, 1.0)); ${END}
        }`,
    }));
    m.name = name; m.renderOrder = order; g.add(m);
  };
  glassy([[0, 0.012], [0.072, 0.014], [0.082, 0.05], [0.08, 0.095], [0.064, 0.135], [0.055, 0.148], [0, 0.148]], 0x62c4e8, 0.55, 'water', 2);
  glassy([[0, 0.002], [0.07, 0], [0.09, 0.04], [0.09, 0.095], [0.068, 0.15], [0.034, 0.19], [0.03, 0.235], [0.047, 0.28], [0.04, 0.281], [0.026, 0.24]], 0xbfe6f0, 0.14, 'glass', 3);
  return g;
}
// an adult's plain sleeve with a cuff and the wrist, along +y from the elbow (length len), for the hand kit's arm bone
export function sleeve(U, fade, len, hu) {
  const knit = 0x5878a8, cuff = 0x46628c, skin = 0xe9ad86;
  return prop(U, [
    [lathe([[0, -0.02], [0.2 * hu, -0.01], [0.2 * hu, 0.05], [0.12 * hu, len - 0.09 * hu], [0.11 * hu, len - 0.08 * hu]], 1, 24), knit],
    [lathe([[0.1 * hu, len - 0.16 * hu], [0.128 * hu, len - 0.14 * hu], [0.128 * hu, len - 0.05 * hu], [0.1 * hu, len - 0.03 * hu], [0.07 * hu, len - 0.035 * hu]], 1, 24), cuff],
    [lathe([[0.076 * hu, len - 0.12 * hu], [0.074 * hu, len + 0.02 * hu], [0.09 * hu, len + 0.1 * hu], [0, len + 0.12 * hu]], 0.75, 20), skin],
  ], 'sleeve', { fade, patch: 0.3, side: THREE.DoubleSide });
}
