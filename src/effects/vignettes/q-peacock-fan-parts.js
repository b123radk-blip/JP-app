// Props for q-peacock-fan: the peacock, the hen, the fan of feathers (drawn by a shader), a folding screen and a mossy terrace.
import * as THREE from 'three';
import { still, sheet, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand, lerp } from './timeline.js';

const sph = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
// a smooth tube along a curve whose radius changes from point to point
function taper(pts, radii, n = 40, m = 18) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), F = c.computeFrenetFrames(n, false);
  return sheet(n, m, (s, t) => {
    const i = Math.round(s * n), p = c.getPointAt(s), k = s * (radii.length - 1), j = Math.min(radii.length - 2, Math.floor(k));
    const r = lerp(radii[j], radii[j + 1], k - j), a = -t * Math.PI * 2;
    return [p.x + r * (Math.cos(a) * F.normals[i].x + Math.sin(a) * F.binormals[i].x), p.y + r * (Math.cos(a) * F.normals[i].y + Math.sin(a) * F.binormals[i].y), p.z + r * (Math.cos(a) * F.normals[i].z + Math.sin(a) * F.binormals[i].z)];
  });
}
const legs = (x, top, c) => {
  const out = [];
  for (const s of [-1, 1]) {
    out.push([tube([[s * x, top, -0.01], [s * x * 1.05, top * 0.5, -0.025], [s * x * 1.1, 0.012, 0]], 0.0085), c]);
    for (const [dx, dz] of [[0, 0.055], [0.035, 0.035], [-0.035, 0.035], [0, -0.028]]) out.push([tube([[s * x * 1.1, 0.014, 0], [s * x * 1.1 + dx, 0.005, dz]], 0.006, 6), c]);
  }
  return out;
};

export function peacock(u) {
  const group = new THREE.Group(); group.name = 'peacock';
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x0b48c8, emissive: 0x061f6a, emissiveIntensity: 0.55, roughness: 0.38, metalness: 0.25, clearcoat: 0.6 });
  group.add(solid(u, blue, 'neck', taper([[0, 0.29, 0.03], [0, 0.37, 0.12], [0, 0.47, 0.115], [0, 0.56, 0.1], [0, 0.615, 0.112]], [0.085, 0.056, 0.033, 0.027, 0.029]), sph(0.08, 0, 0.3, 0.035, 1, 1.05, 1.05)));
  const back = [[sph(0.1, 0, 0.3, -0.045, 0.86, 0.92, 1.45), 0x0d5a58], ...legs(0.042, 0.25, 0x8a7a66), [sph(0.03, 0.042, 0.225, -0.015, 1, 1.5, 1), 0x14404a], [sph(0.03, -0.042, 0.225, -0.015, 1, 1.5, 1), 0x14404a]];
  for (const s of [-1, 1]) {                                        // barred brown wings
    back.push([sph(0.07, s * 0.075, 0.31, -0.06, 0.32, 0.8, 1.45), 0x8a6a42]);
    for (let i = 0; i < 6; i++) back.push([tube([[s * 0.094, 0.352 - i * 0.004, -0.01 - i * 0.022], [s * 0.099, 0.31, -0.03 - i * 0.022], [s * 0.092, 0.27 + i * 0.004, -0.045 - i * 0.022]], 0.0045, 10), i % 2 ? 0x2c2018 : 0xd8c49a]);
  }
  group.add(still(u, back, 'back', { roughness: 0.55 }));
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.63 * u, 0.115 * u); head.scale.setScalar(1.22); group.add(head);
  const h = [[sph(0.038, 0, 0, 0, 0.95, 0.95, 1.08), 0x123f9e]];
  for (const s of [-1, 1]) {
    h.push([sph(0.013, s * 0.028, 0.013, 0.02, 0.7, 0.32, 1.3), 0xf4f1e4], [sph(0.012, s * 0.029, -0.012, 0.016, 0.7, 0.45, 1.3), 0xf4f1e4]);
    h.push([sph(0.0085, s * 0.033, 0.001, 0.025), 0x0a0a0c], [sph(0.0028, s * 0.039, 0.004, 0.031, 1, 1, 1, 8, 6), 0xffffff]);
  }
  h.push([taper([[0, -0.002, 0.03], [0, -0.016, 0.06], [0, -0.044, 0.072]], [0.017, 0.011, 0.002], 14, 10), 0xd8c08c]);
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.2, x = Math.sin(a) * 0.085, y = 0.03 + Math.cos(a) * 0.07;
    h.push([tube([[x * 0.2, 0.03, -0.004], [x * 0.6, y * 0.75, -0.008], [x, y, -0.008]], 0.0022, 10), 0x2a6a70], [sph(0.0105, x, y, -0.008, 1, 1.15, 0.6, 12, 10), 0x1fb4b0]);
  }
  head.add(still(u, h, 'face', { roughness: 0.45 }));
  return { group, head };
}

export function hen(u) {
  const group = new THREE.Group(); group.name = 'hen';
  const C = 0xac8054, D = 0x80582e;
  const b = [[sph(0.075, 0, 0.14, -0.01, 0.88, 0.9, 1.3), C], [sph(0.05, 0, 0.14, 0.045, 1, 1.05, 1), 0xa8855c], ...legs(0.03, 0.11, 0xb89a60),
    [taper([[0, 0.15, -0.07], [0, 0.175, -0.13], [0, 0.2, -0.18]], [0.04, 0.024, 0.003]), D]];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.push([sph(0.043 - i * 0.008, s * (0.058 - i * 0.003), 0.148 - i * 0.006, -0.01 - i * 0.035, 0.3, 0.75, 1.5), i % 2 ? C : D]);
  group.add(still(u, b, 'henbody'));
  const neck = new THREE.Group(); neck.name = 'henneck'; neck.position.set(0, 0.16 * u, 0.055 * u); group.add(neck);
  const n = [[taper([[0, -0.01, -0.01], [0, 0.045, 0.04], [0, 0.09, 0.062]], [0.042, 0.023, 0.022]), C], [sph(0.03, 0, 0.095, 0.068), 0x946e48],
    [taper([[0, 0.097, 0.09], [0, 0.093, 0.11], [0, 0.087, 0.125]], [0.011, 0.006, 0.0015], 10, 8), 0xe0b860]];
  for (const s of [-1, 1]) n.push([sph(0.0075, s * 0.025, 0.103, 0.079), 0x0c0a08], [sph(0.0022, s * 0.031, 0.106, 0.082, 1, 1, 1, 8, 6), 0xffffff]);
  for (let i = 0; i < 3; i++) n.push([tube([[0, 0.12, 0.062], [(i - 1) * 0.012, 0.15, 0.052]], 0.0022, 6), D], [sph(0.007, (i - 1) * 0.012, 0.152, 0.051, 1, 1, 1, 8, 6), D]);
  neck.add(still(u, n, 'henhead'));
  const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(0, 0.087 * u, 0.088 * u); neck.add(jaw);
  jaw.add(still(u, [[taper([[0, 0, 0], [0, -0.002, 0.018], [0, -0.003, 0.03]], [0.0075, 0.004, 0.001], 8, 8), 0xc89a48]], 'lowerbeak'));
  return { group, neck, jaw };
}

// One InstancedMesh of feathers: a flat vane of barbs with an eye at the tip, `aLit` 0 = the dull green of a folded train.
const VS = `attribute float aLit; varying vec2 vUv; varying float vLit; varying float vR;
void main(){ vUv = uv; vLit = aLit; vec4 p = instanceMatrix * vec4(position, 1.0); vR = uv.y * length(instanceMatrix[1].xyz) / uU;
  gl_Position = projectionMatrix * modelViewMatrix * p; }`;
const FS = `uniform float uW1, uW2; varying vec2 vUv; varying float vLit; varying float vR;
float ell(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c) / r; float d = length(q) - 1.0; return 1.0 - smoothstep(-fwidth(d), fwidth(d), d); }
void main(){
  vec2 p = vec2((vUv.x - 0.5) * 0.3, vUv.y);
  float hw = mix(0.012, 0.125, smoothstep(0.08, 0.8, p.y));
  if (p.y > 0.85) hw = 0.125 * sqrt(max(0.0, 1.0 - pow((p.y - 0.85) / 0.149, 2.0)));
  float s = fract(p.y * 46.0 - abs(p.x) * 120.0), fw = fwidth(p.y * 46.0 - abs(p.x) * 120.0);
  float barb = 1.0 - smoothstep(0.5, 0.5 + max(fw, 0.1), abs(s - 0.5) * 1.6);
  float ax = abs(p.x), inside = 1.0 - smoothstep(hw - 0.012, hw + 0.004, ax);
  float alpha = inside * mix(0.45 + 0.55 * barb, barb * 0.8, smoothstep(0.4, 1.0, ax / max(hw, 0.001)));
  vec3 col = mix(vec3(0.0, 0.17, 0.17), vec3(0.04, 0.43, 0.24), barb);
  col = mix(col, vec3(0.36, 0.42, 0.08), smoothstep(0.5, 0.85, p.y) * barb * 0.6);
  float shaft = 1.0 - smoothstep(0.0035, 0.0075, ax); col = mix(col, vec3(0.66, 0.58, 0.3), shaft * step(p.y, 0.74)); alpha = max(alpha, shaft * step(p.y, 0.74));
  float e0 = ell(p, vec2(0.0, 0.835), vec2(0.092, 0.118)), e1 = ell(p, vec2(0.0, 0.835), vec2(0.077, 0.099)), e2 = ell(p, vec2(0.0, 0.828), vec2(0.06, 0.077));
  float e3 = ell(p, vec2(0.0, 0.815), vec2(0.044, 0.054)), e4 = ell(p, vec2(0.0, 0.803), vec2(0.028, 0.035)) * (1.0 - ell(p, vec2(0.0, 0.765), vec2(0.011, 0.018)));
  col = mix(col, vec3(0.93, 0.72, 0.2), e0); col = mix(col, vec3(0.12, 0.3, 0.1), e1); col = mix(col, vec3(0.79, 0.38, 0.12), e2);
  col = mix(col, vec3(0.0, 0.79, 0.76), e3); col = mix(col, vec3(0.3, 0.07, 0.6), e4); alpha = max(alpha, e0);
  if (alpha < 0.03) discard;
  float lum = dot(col, vec3(0.3, 0.55, 0.15));
  vec3 dull = vec3(0.14, 0.24, 0.15) * (0.55 + 1.1 * lum) + col * 0.1;
  vec3 c = mix(dull, col, vLit);
  float ring = exp(-pow((vR - uW1) / 0.035, 2.0)) + exp(-pow((vR - uW2) / 0.035, 2.0));
  c += ring * vLit * (col * 0.32 + vec3(0.14, 0.11, 0.04));
  gl_FragColor = vec4(c, alpha);
}`;
export function featherFan(u, count) {
  const g = new THREE.PlaneGeometry(0.3, 1).translate(0, 0.5, 0);
  const lit = new THREE.InstancedBufferAttribute(new Float32Array(count), 1); g.setAttribute('aLit', lit);
  const uni = { uW1: { value: -1 }, uW2: { value: -1 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: `const float uU = ${u.toFixed(5)};\n` + VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(g, m, count); mesh.name = 'train'; mesh.frustumCulled = false; mesh.renderOrder = 3;
  return { mesh, lit, uni };
}
// the dark green down behind the eyes, a wedge that opens with the fan
export function fanBack(u) {
  const uni = { uSpread: { value: 0 }, uR: { value: 0.46 * u } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uSpread, uR; varying vec2 vP; void main(){
      float a = abs(atan(vP.x, vP.y)), r = length(vP) / uR; if (a > uSpread) discard;
      float s = 0.5 + 0.5 * sin(atan(vP.x, vP.y) * 90.0);
      vec3 c = mix(vec3(0.0, 0.07, 0.09), vec3(0.015, 0.16, 0.08), r) * (0.8 + 0.4 * s);
      gl_FragColor = vec4(c, 0.96 * (1.0 - smoothstep(0.75, 1.0, r)) * smoothstep(0.0, 0.12, uSpread - a));
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.46 * u, 64), m); mesh.name = 'fanback'; mesh.renderOrder = 2;
  return { mesh, uni };
}

// a folding screen: dark teal panels in a zigzag, gold leaf in squares that glints slowly
export function screen(u) {
  const group = new THREE.Group(); group.name = 'screen';
  const uni = { uPh: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni,
    vertexShader: `varying vec3 vW; void main(){ vW = position / ${u.toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uPh; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        vec2 q = vec2(vW.x, vW.y) * 16.0; vec2 c = floor(q), f = fract(q);
        float panel = mod(floor((vW.x - 0.15) / 0.22), 2.0);
        vec3 col = mix(vec3(0.001, 0.010, 0.013), vec3(0.003, 0.022, 0.027), panel);
        float cloud = 0.5 + 0.3 * sin(vW.x * 7.0 + sin(vW.y * 9.0) * 1.6) + 0.2 * sin(vW.y * 13.0 - vW.x * 5.0);
        float leaf = step(0.72, h(c) * 0.55 + cloud * 0.55) * step(0.06, f.x) * step(0.06, f.y);
        float glint = 0.5 + 0.5 * sin(uPh * 6.2832 + h(c + 7.0) * 6.2832);
        col += vec3(0.20, 0.12, 0.02) * leaf * (0.08 + 0.2 * h(c + 3.0) + 0.16 * glint * glint * h(c + 9.0));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
  const gold = new THREE.MeshStandardMaterial({ color: 0x8a6420, roughness: 0.4, metalness: 0.5, emissive: 0x2a1c04 });
  const W = 0.22, frames = [];
  for (let i = 0; i < 6; i++) {
    const x0 = 0.15 + i * W, z0 = i % 2 ? -0.2 : -0.27, z1 = i % 2 ? -0.27 : -0.2;
    const p = sheet(1, 1, (s, t) => [(x0 + s * W) * u, (-0.05 + t * 1.15) * u, lerp(z0, z1, s) * u]);
    group.add(new THREE.Mesh(p, m));
    for (const y of [-0.04, 1.1]) frames.push(tube([[x0, y, z0 + 0.004], [x0 + W, y, z1 + 0.004]], 0.007, 4));
    frames.push(tube([[x0, -0.04, z0 + 0.004], [x0, 1.1, z0 + 0.004]], 0.006, 4));
    if (i === 5) frames.push(tube([[x0 + W, -0.04, z1 + 0.004], [x0 + W, 1.1, z1 + 0.004]], 0.006, 4));
  }
  group.add(solid(u, gold, 'frames', ...frames));
  group.children.forEach((c, i) => { c.name = c.name || 'panel' + i; });
  return { group, uni };
}

// stone flags with moss in the joints; its own y = 0 is the top
export function terrace(u) {
  const group = new THREE.Group(); group.name = 'terrace';
  const tiles = [[], []], cols = [0.14, 0.5, 0.83, 1.19, 1.48], rows = [-0.27, -0.07, 0.14, 0.36];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x0 = cols[c] + (r === 1 && c && c < 4 ? 0.09 : 0), x1 = cols[c + 1] + (r === 1 && c < 3 ? 0.09 : 0), z0 = rows[r], z1 = rows[r + 1];
    tiles[(r + c) % 2].push(rbox(x1 - x0 - 0.014, 0.07, z1 - z0 - 0.014, 0.012).translate((x0 + x1) / 2, -0.036 - rand(r, c) * 0.004, (z0 + z1) / 2));
  }
  group.add(solid(u, mat.stone(u, 0x4c5450), 'flags', ...tiles[0]), solid(u, mat.stone(u, 0x414a46), 'flags2', ...tiles[1]));
  const moss = [];
  for (let i = 0; i < 230; i++) {
    const r = i % 4, x = 0.15 + rand(i, 1) * 1.32, z = r === 3 ? 0.35 : rows[r] + (rand(i, 2) - 0.5) * 0.035;
    moss.push([new THREE.SphereGeometry(0.008 + rand(i, 3) * 0.015, 8, 6).scale(1.6, 0.45, 1).translate(x, -0.007, z), [0x3e6a24, 0x557f2a, 0x2c5222][i % 3]]);
  }
  group.add(still(u, moss, 'moss', { roughness: 1, glow: 0.2 }));
  return group;
}
