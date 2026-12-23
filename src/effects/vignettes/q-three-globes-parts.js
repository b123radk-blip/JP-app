// Props for おととし: three snow globes on turned wooden feet, the little town square inside each, the shelf.
// Each globe has its own material so its colour and light can be turned up or down (its year awake or asleep).
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const R = 0.205;               // globe radius, in u
export const FLOOR = -0.085;          // the square's ground below the globe's middle

export function yearMaterial() {
  const uniforms = { uSat: { value: 1 }, uBright: { value: 1 }, uHaze: { value: 0 } };
  const material = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 tint; varying vec3 vC, vN;
      void main() { vC = tint; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uSat, uBright, uHaze; varying vec3 vC, vN;
      void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float d = max(0.0, dot(n, normalize(vec3(0.35, 0.75, 0.6))));
        vec3 c = vC * (0.62 + 0.26 * n.y * 0.5 + 0.34 * d);
        c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, uSat);
        c = mix(c, vec3(0.62, 0.66, 0.74), uHaze) * uBright;
        gl_FragColor = vec4(min(c, vec3(0.97)), 1.0); }` });
  return { material, uniforms };
}

// [[geometry in u, colour], ...] -> one mesh in the year's material.
export function bake(u, year, pieces, name) {
  const pos = [], nor = [], col = [];
  for (const [g0, c] of pieces) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { pos.push(p[i] * u); nor.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) col.push((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, year.material); m.name = name; return m;
}

const F = FLOOR, box = (w, h, d, x, y, z) => rbox(w, h, d, Math.min(w, h, d) * 0.25, 1).translate(x, y, z);

// stage 0: the year before last (empty, a sapling), 1: last year (half built), 2: this year.
export function square(u, year, stage) {
  const P = [];
  const add = (g, c) => P.push([g, c]);
  add(G.cyl(0.182, 0.150, 0.030, 0, F - 0.015, 0, 0, 0, 0, 40), 0xeef3fa);
  add(G.cyl(0.152, 0.11, 0.045, 0, F - 0.048, 0, 0, 0, 0, 40), 0x6b5a4a);
  // cobbled path to the front
  for (let i = 0; i < 20; i++) add(ball(0.011, -0.03 + (i % 4) * 0.021 + (i % 8 > 3 ? 0.01 : 0), F, 0.035 + Math.floor(i / 4) * 0.026, 1, 0.18, 0.8, 8), i % 3 ? 0xb9b2ae : 0x9c9694);
  // the train stop: rails at the back, a platform, a post with a round sign and a bench
  for (const z of [-0.105, -0.075]) add(box(0.29, 0.005, 0.006, -0.005, F + 0.004, z), 0x555a66);
  for (let i = 0; i < 12; i++) add(box(0.009, 0.004, 0.044, -0.137 + i * 0.024, F + 0.001, -0.09), 0x6e4a30);
  add(box(0.075, 0.014, 0.034, -0.11, F + 0.007, -0.045), 0x9aa0aa);
  add(G.cyl(0.0035, 0.0035, 0.095, -0.142, F + 0.055, -0.042), 0x394256);
  add(G.cyl(0.019, 0.019, 0.007, -0.142, F + 0.108, -0.042, Math.PI / 2), 0x2f6fd0);
  add(G.cyl(0.011, 0.011, 0.008, -0.142, F + 0.108, -0.041, Math.PI / 2), 0xf4f1e6);
  add(box(0.042, 0.006, 0.014, -0.103, F + 0.030, -0.052), 0xb07a45);
  add(box(0.042, 0.014, 0.004, -0.103, F + 0.045, -0.060), 0xb07a45);
  // the tree: a sapling, a young tree, a big one
  const tx = -0.078, tz = 0.0;
  if (stage === 0) {
    add(tube([[tx, F, tz], [tx + 0.005, F + 0.055, tz], [tx, F + 0.098, tz]], 0.0065), 0x7a5232);
    for (const [x, y] of [[-0.02, 0.085], [0.023, 0.072], [0.002, 0.11]]) add(ball(0.021, tx + x, F + y, tz, 1, 0.72, 0.8), 0x57b83c);
  } else {
    const k = stage === 1 ? 0.78 : 1.08;
    add(G.cyl(0.008 * k, 0.014 * k, 0.09 * k, tx, F + 0.045 * k, tz), 0x7a5232);
    for (const [x, y, z, r] of [[0, 0.125, 0, 0.047], [-0.037, 0.105, 0.005, 0.033], [0.036, 0.11, 0.008, 0.034], [-0.012, 0.163, 0.004, 0.032], [0.022, 0.150, -0.006, 0.030]]) {
      add(ball(r * k, tx + x * k, F + y * k, tz + z), 0x2f8f4a);
      add(ball(r * k * 0.72, tx + x * k - 0.004, F + (y + r * 0.45) * k, tz + z + 0.004, 1, 0.55, 1), y > 0.14 ? 0xf2f6fc : 0x45a85a);
    }
  }
  // the house
  const hx = 0.066, hz = -0.022, first = P.length;
  const gable = () => { const s = new THREE.Shape(); s.moveTo(-0.052, 0); s.lineTo(0.052, 0); s.lineTo(0, 0.047); s.closePath(); return s; };
  if (stage === 2) {
    add(box(0.104, 0.086, 0.07, hx, F + 0.043, hz), 0xf2dfb4);
    add(G.slab(gable(), 0.062, 0.003).translate(hx, F + 0.085, hz - 0.031), 0xf2dfb4);
    for (const s of [-1, 1]) {
      add(box(0.082, 0.012, 0.086, 0, 0, 0).rotateZ(-s * 0.735).translate(hx + s * 0.030, F + 0.112, hz), 0xd23a2e);
      add(box(0.040, 0.007, 0.088, 0, 0, 0).rotateZ(-s * 0.735).translate(hx + s * 0.018, F + 0.130, hz), 0xf2f6fc);
    }
    add(box(0.016, 0.035, 0.016, hx + 0.031, F + 0.135, hz - 0.012), 0x9d4636);
    add(box(0.030, 0.052, 0.006, hx - 0.016, F + 0.026, hz + 0.036), 0x6a3d24);
    add(ball(0.0035, hx - 0.007, F + 0.026, hz + 0.041), 0xf0c860);
    for (const [x, y] of [[0.025, 0.048], [0, 0.098]]) {
      add(box(0.028, 0.026, 0.006, hx + x, F + y, hz + 0.035), 0xffd66b);
      add(box(0.003, 0.026, 0.003, hx + x, F + y, hz + 0.040), 0x6a3d24);
      add(box(0.028, 0.003, 0.003, hx + x, F + y, hz + 0.040), 0x6a3d24);
    }
  } else if (stage === 1) {
    add(box(0.104, 0.05, 0.07, hx, F + 0.025, hz), 0xf2dfb4);
    add(box(0.028, 0.040, 0.006, hx - 0.016, F + 0.020, hz + 0.036), 0x3c2a20);
    for (const x of [-0.047, -0.016, 0.016, 0.047]) add(box(0.007, 0.05, 0.007, hx + x, F + 0.07, hz + 0.03), 0xc99a5c);
    add(box(0.108, 0.007, 0.008, hx, F + 0.095, hz + 0.03), 0xc99a5c);
    for (const s of [-1, 1]) add(box(0.072, 0.006, 0.008, 0, 0, 0).rotateZ(-s * 0.7).translate(hx + s * 0.027, F + 0.12, hz + 0.03), 0xc99a5c);
    // scaffolding with planks and a ladder
    for (const x of [-0.064, 0.0, 0.064]) add(G.cyl(0.0032, 0.0032, 0.13, hx + x, F + 0.065, hz + 0.055), 0x8a8f99);
    for (const y of [0.058, 0.112]) add(box(0.138, 0.007, 0.022, hx, F + y, hz + 0.054), 0xb8854c);
    add(tube([[hx - 0.064, F + 0.06, hz + 0.058], [hx, F + 0.11, hz + 0.058]], 0.0024), 0x8a8f99);
    for (let i = 0; i < 4; i++) add(box(0.022, 0.003, 0.003, hx + 0.04, F + 0.012 + i * 0.013, hz + 0.070), 0xb8854c);
    for (const x of [0.029, 0.051]) add(box(0.003, 0.06, 0.003, hx + x, F + 0.03, hz + 0.070), 0xb8854c);
    for (let i = 0; i < 6; i++) add(box(0.024, 0.009, 0.012, hx + 0.035 + (i % 2) * 0.027, F + 0.005 + Math.floor(i / 2) * 0.010, 0.066), 0xb5523a);
  } else {
    // only the marked-out plot
    for (const x of [-0.05, 0.05]) for (const z of [-0.035, 0.035]) add(G.cyl(0.003, 0.003, 0.022, hx + x, F + 0.011, hz + z), 0xb07a45);
    add(tube([[hx - 0.05, F + 0.018, hz + 0.035], [hx + 0.05, F + 0.018, hz + 0.035]], 0.0015), 0xd9c9a0);
  }
  // the house a size up, standing on the same spot
  for (const [g] of P.slice(first)) g.translate(-hx, -F, -hz).scale(1.14, 1.14, 1).translate(hx, F, hz);
  return bake(u, year, P, 'square' + stage);
}

// The man in the yellow jacket, 0.125 u tall, origin between his feet: group + the joints that move.
export function man(u, year) {
  const g = new THREE.Group(); g.name = 'man';
  const body = new THREE.Group(); g.add(body);
  body.add(bake(u, year, [[ball(0.021, 0, 0.066, 0, 1, 1.25, 0.8), 0xffc61a], [box(0.034, 0.026, 0.027, 0, 0.055, 0), 0xffc61a],
    [box(0.003, 0.038, 0.002, 0, 0.064, 0.019), 0xb07a10], [ball(0.020, 0, 0.104, 0), 0xf0bd92], [ball(0.0212, 0, 0.111, -0.004, 1, 0.82, 1), 0x3a2618],
    [ball(0.0026, -0.007, 0.103, 0.019), 0x22180f], [ball(0.0026, 0.007, 0.103, 0.019), 0x22180f]], 'manBody'));
  const limb = (name, x, y, pieces) => { const j = new THREE.Group(); j.position.set(x * u, y * u, 0); j.add(bake(u, year, pieces, name)); body.add(j); return j; };
  const arm = (s) => limb('manArm' + s, s * 0.022, 0.080, [[G.capsule(0.0065, 0.030, 0, -0.018, 0, 0), 0xffc61a], [ball(0.0068, 0, -0.040, 0), 0xf0bd92]]);
  const leg = (s) => limb('manLeg' + s, s * 0.010, 0.046, [[G.capsule(0.0075, 0.028, 0, -0.022, 0, 0), 0x2d3c66], [ball(0.0085, 0, -0.040, 0.005, 1, 0.7, 1.4), 0x2a211c]]);
  return { group: g, body, armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1) };
}

export const suitcase = (u, year) => bake(u, year, [[box(0.040, 0.030, 0.016, 0, 0.015, 0), 0x9a4a28], [G.torus(0.008, 0.0022, Math.PI, 0, 0.030, 0), 0x3c2416],
  [box(0.004, 0.031, 0.017, -0.010, 0.015, 0), 0xe0b060], [box(0.004, 0.031, 0.017, 0.010, 0.015, 0), 0xe0b060]], 'suitcase');

// A small green train, nose to +x.
export function train(u, year) {
  const P = [[box(0.115, 0.052, 0.036, 0, 0.040, 0), 0x2e9d6a], [box(0.108, 0.010, 0.038, 0, 0.070, 0), 0xe8ecef], [box(0.117, 0.006, 0.038, 0, 0.030, 0), 0xf3e2a0]];
  for (const x of [-0.035, -0.010, 0.015, 0.040]) P.push([box(0.018, 0.020, 0.004, x, 0.050, 0.018), 0xbfe4ff]);
  for (const x of [-0.035, 0.035]) P.push([G.cyl(0.011, 0.011, 0.040, x, 0.013, 0, Math.PI / 2), 0x2b2e36]);
  P.push([ball(0.006, 0.058, 0.032, 0.008), 0xfff0b0]);
  return bake(u, year, P, 'train');
}

// The turned wooden foot, its top cupping the globe (geometry in u, about the globe's middle).
export const foot = () => lathe([[0, -0.305], [0.158, -0.305], [0.163, -0.292], [0.150, -0.278], [0.128, -0.272], [0.120, -0.252], [0.130, -0.232], [0.112, -0.212], [0.122, -0.192], [0.135, -0.172], [0.128, -0.160], [0.100, -0.170], [0, -0.182]]);

// The sky inside a globe (its far half), darker asleep.
export function dome(u, year) {
  const g = new THREE.SphereGeometry((R - 0.004) * u, 40, 28);
  const material = new THREE.ShaderMaterial({ uniforms: year.uniforms, side: THREE.BackSide,
    vertexShader: 'varying float vY; void main() { vY = normal.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uSat, uBright, uHaze; varying float vY;
      void main() { vec3 c = mix(vec3(0.99, 0.78, 0.55), vec3(0.20, 0.50, 0.88), smoothstep(-0.35, 0.55, vY));
        c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, uSat);
        c = mix(c, vec3(0.62, 0.66, 0.74), uHaze) * uBright * uBright;
        gl_FragColor = vec4(c, 1.0); }` });
  const m = new THREE.Mesh(g, material); m.name = 'dome'; return m;
}

// The glass: clear in the middle, a bright rim and two window reflections.
export function glass(u, at) {
  const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN, vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying vec3 vN, vV;
      void main() { vec3 n = normalize(vN), v = normalize(vV); float f = pow(1.0 - abs(dot(n, v)), 2.6);
        float s = smoothstep(0.955, 0.985, dot(n, normalize(vec3(-0.45, 0.55, 0.70)))) * 0.75 + smoothstep(0.985, 0.996, dot(n, normalize(vec3(0.55, -0.20, 0.80)))) * 0.5;
        gl_FragColor = vec4(vec3(0.85, 0.93, 1.0), clamp(f * 0.8 + s, 0.0, 0.9)); }` });
  const m = new THREE.Mesh(merge(at.map((p) => new THREE.SphereGeometry(R * u, 48, 32).translate(p.x, p.y, p.z))), material); m.name = 'glass'; m.renderOrder = 3; return m;
}
