// Props of q-village-dusk: a model valley in unit space (plan x, height, z): land, firs, thatched houses, windows, water,
// lane, bridge, water wheel, the walker. Everything static shares one painted light that turns from gold to blue (uniform d).
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export function height(x, z) {
  const ridge = 1 + 0.28 * Math.sin(x * 9.5 + 1) + 0.14 * Math.sin(x * 23 + z * 11) + 0.08 * Math.sin(z * 37 + x * 5);
  const side = 0.27 * sm(0.48, 0.68, Math.abs(x - 0.82)) * sm(0.37, 0.02, z);
  const back = 0.2 * sm(-0.24, -0.45, z);
  const edge = sm(0.14, 0.23, x) * sm(1.54, 1.44, x) * sm(-0.55, -0.45, z);
  return 0.018 + Math.max(side, back) * ridge * edge;
}

// ---- the painted light ----
export const U = { d: { value: 0 }, v: { value: 0 }, off: { value: 0 }, warm: { value: 0 } };
const VS = `attribute vec3 color; varying vec3 c, n, at;
  void main(){ vec3 p = position; vec3 nn = normal; c = color; at = position;
    #ifdef USE_INSTANCING
    p = (instanceMatrix * vec4(p, 1.)).xyz; nn = mat3(instanceMatrix) * nn; at = p;
    #endif
    #ifdef USE_INSTANCING_COLOR
    c *= instanceColor;
    #endif
    n = normalize(mat3(modelMatrix) * nn); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const NOISE = 'float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }';
const painted = (grain = '') => new THREE.ShaderMaterial({ uniforms: { d: U.d, warm: U.warm }, side: THREE.DoubleSide, vertexShader: VS,
  fragmentShader: `uniform float d, warm; varying vec3 c, n, at; ${NOISE} void main(){ vec3 N = normalize(n); if (!gl_FrontFacing) N = -N; vec3 col = c; ${grain}
    float s = max(0., dot(N, normalize(vec3(-.8, .5, .35))));
    vec3 day = col * (vec3(.62, .58, .58) + vec3(1.15, .82, .45) * s + .12 * N.y);
    vec3 eve = col * (vec3(.20, .27, .50) + vec3(.16, .22, .40) * max(N.y, 0.) + vec3(.10, .08, .16) * s);
    float near = smoothstep(.5, .1, length((at.xz - vec2(.84, -.03)) * vec2(1., 1.5))) * step(at.y, .3) * warm;
    gl_FragColor = vec4(mix(day, eve, d) + col * vec3(.42, .19, .04) * near, 1.);\n#include <colorspace_fragment>\n}` });
export const PAINT = painted('col *= .9 + .2 * n3(at * 55.);');
const THATCH = painted('col *= .62 + .5 * n3(at * vec3(330., 45., 330.)) + .3 * n3(at * 40.);');
const mesh = (geo, name, material = PAINT) => { const m = new THREE.Mesh(geo, material); m.name = name; return m; };

export function land() {
  const W = 1.39, D = 0.88, g = new THREE.PlaneGeometry(W, D, 110, 80).rotateX(-Math.PI / 2).translate(0.845, 0, -0.085), p = g.attributes.position;
  const col = new Float32Array(p.count * 3), meadow = new THREE.Color(0x75803a), wood = new THREE.Color(0x1e3020), dry = new THREE.Color(0x968440), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = height(x, z); p.setY(i, h);
    c.copy(meadow).lerp(dry, Math.max(0, Math.sin(x * 31 + z * 9) * Math.sin(z * 40 - x * 13)) * 0.6).lerp(wood, sm(0.035, 0.085, h));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const rim = mergeColored([[rbox(W, 0.05, 0.05, 0.02).translate(0.845, -0.008, 0.355), 0x3a2a1c]]);
  return [mesh(g, 'land'), mesh(rim, 'land-edge')];
}

// a fir: five ragged, drooping skirts of needles
function firGeo() {
  const pos = [], col = [], idx = [], N = 11;
  for (let t = 0; t < 4; t++) {
    const y = 0.14 + t * 0.205, R = 0.36 * (1 - t * 0.19), base = pos.length / 3;
    pos.push(0, y + 0.3 - t * 0.012, 0); col.push(1.15, 1.15, 1.15);
    for (let i = 0; i < N * 2; i++) {
      const a = i / (N * 2) * Math.PI * 2 + t * 0.7, r = R * (i % 2 ? 0.62 : 1) * (0.85 + 0.3 * rand(i, t));
      pos.push(Math.cos(a) * r, y - (i % 2 ? 0 : 0.05), Math.sin(a) * r); col.push(0.72, 0.72, 0.72);
    }
    for (let i = 0; i < N * 2; i++) idx.push(base, base + 1 + (i + 1) % (N * 2), base + 1 + i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export function firs(N = 700) {
  const m = new THREE.InstancedMesh(firGeo(), PAINT, N), mat = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  let n = 0;
  for (let i = 0; n < N && i < 9000; i++) {
    const x = 0.17 + rand(i, 1) * 1.35, z = -0.52 + rand(i, 2) * 0.86, h = height(x, z);
    if (h < 0.05) continue;
    const k = 0.04 + 0.03 * rand(i, 3);
    m.setMatrixAt(n, mat.compose(p.set(x, h - 0.012, z), q.setFromAxisAngle(s.set(0, 1, 0), rand(i, 4) * 6), s.set(k * 0.95, k, k * 0.95)));
    m.setColorAt(n++, c.setHex([0x2c4a2c, 0x1f3a28, 0x3a5430, 0x29452f][i % 4]));
  }
  m.count = n; m.name = 'firs'; m.frustumCulled = false; return m;
}

// ---- houses: [x, z, roof width, turn] ----
export const HOUSES = [[0.6, -0.17, 0.17, 0.35], [0.85, -0.2, 0.19, -1.15], [1.08, -0.15, 0.165, -0.3], [0.5, 0.01, 0.165, 1.2], [0.77, -0.035, 0.2, 0.12], [1.02, -0.005, 0.175, -0.5], [0.64, 0.135, 0.16, -0.25], [1.2, 0.02, 0.155, -0.55]];
export const BIG = 1.1;
export const shapeOf = (w) => ({ wall: w * 0.34, rise: w * 0.73, depth: w * 0.95, half: w * 0.36 });
function place([x, z, , turn]) { return new THREE.Matrix4().makeRotationY(turn).setPosition(x, height(x, z), z); }
export function houses() {
  const roofs = [], walls = [];
  HOUSES.forEach((h, i) => {
    const w = h[2] * BIG, { wall, rise, depth, half } = shapeOf(w), M = place(h), H = w * 0.5, T = w * 0.11;
    const s = new THREE.Shape(), eave = wall - w * 0.06, top = wall + rise * 0.86;
    s.moveTo(-H, eave); s.quadraticCurveTo(-H * 0.55, wall + rise * 0.55, -w * 0.07, top - w * 0.02); s.quadraticCurveTo(0, top + w * 0.035, w * 0.07, top - w * 0.02); s.quadraticCurveTo(H * 0.55, wall + rise * 0.55, H, eave);
    s.lineTo(H - T, eave - w * 0.035); s.quadraticCurveTo(H * 0.42, wall + rise * 0.4, 0, top - T * 1.5); s.quadraticCurveTo(-H * 0.42, wall + rise * 0.4, -H + T, eave - w * 0.035); s.closePath();
    const roof = new THREE.ExtrudeGeometry(s, { depth: depth - w * 0.08, bevelThickness: w * 0.045, bevelSize: w * 0.03, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -(depth - w * 0.08) / 2);
    const straw = [0x8e6e44, 0x7c6040, 0x99784a][i % 3];
    roofs.push([roof.applyMatrix4(M), straw]);
    roofs.push([G.cyl(w * 0.05, w * 0.05, depth * 1.04, 0, top + w * 0.015, 0, Math.PI / 2, 0, 0, 12).applyMatrix4(M), 0x4a3420]);
    for (let j = 0; j < 4; j++) walls.push([G.cyl(w * 0.013, w * 0.013, w * 0.15, 0, top + w * 0.035, (j - 1.5) * depth * 0.26, 0, 0, Math.PI / 2, 6).applyMatrix4(M), 0x2a1c12]);
    const add = (g, col) => walls.push([g.applyMatrix4(M), col]);
    add(rbox(half * 2, wall, depth * 0.86, w * 0.01, 2).translate(0, wall / 2, 0), 0xe6dcc4);
    const gable = new THREE.Shape(); gable.moveTo(-half * 1.08, wall); gable.lineTo(half * 1.08, wall); gable.lineTo(0, top - T * 1.3); gable.closePath();
    add(new THREE.ExtrudeGeometry(gable, { depth: depth * 0.86, bevelEnabled: false }).translate(0, 0, -depth * 0.43), 0xddd2ba);
    const beam = (bw, bh, x, y, z, bd = w * 0.018) => add(rbox(bw, bh, bd, w * 0.004, 1).translate(x, y, z), 0x33221a);
    for (const f of [1, -1]) {
      const z = f * depth * 0.433;
      beam(half * 2.06, w * 0.03, 0, wall, z); beam(half * 1.2, w * 0.022, 0, wall + rise * 0.3, z); beam(w * 0.02, rise * 0.52, 0, wall + rise * 0.3, z - f * 0.001, w * 0.01);
      for (const x of [-half, -half * 0.38, half * 0.38, half]) beam(w * 0.028, wall, x, wall / 2, z);
      beam(w * 0.022, depth * 0.001 + wall, f * half, wall / 2, 0, w * 0.03);
    }
    add(rbox(half * 2.1, w * 0.035, depth * 0.9, w * 0.008, 1).translate(0, w * 0.012, 0), 0x6a625a);
  });
  return [mesh(mergeColored(roofs), 'roofs', THATCH), mesh(mergeColored(walls), 'walls')];
}
// shoji windows and the glow around them; each lights at its house's own second
export function windows(times) {
  const panes = { p: [], uv: [], at: [], i: [] }, halos = { p: [], uv: [], at: [], i: [] };
  const quad = (o, g, at) => { const base = o.p.length / 3; for (let k = 0; k < 4; k++) { o.p.push(g.attributes.position.getX(k), g.attributes.position.getY(k), g.attributes.position.getZ(k)); o.uv.push(g.attributes.uv.getX(k), g.attributes.uv.getY(k)); o.at.push(at); } for (const i of g.index.array) o.i.push(base + i); };
  HOUSES.forEach((h, n) => {
    const w = h[2] * BIG, { wall, rise, depth, half } = shapeOf(w), M = place(h), at = times[n];
    const win = (pw, ph, x, y, z0, turn) => { const z = z0 + (turn ? 0 : depth * 0.022);
      const make = (kw, kh, out) => new THREE.PlaneGeometry(kw, kh).rotateY(turn).translate(x + Math.sin(turn) * out, y, z + Math.cos(turn) * out).applyMatrix4(M);
      quad(panes, make(pw, ph, 0.002), at); quad(halos, make(pw * 2.6, ph * 2.8, 0.008), at);
    };
    const z = depth * 0.44;
    for (const x of [-0.69, 0.69]) win(half * 0.52, wall * 0.66, x * half, wall * 0.52, z, 0);
    win(half * 0.62, rise * 0.16, 0, wall + rise * 0.16, z, 0);
    for (const s of [-1, 1]) win(depth * 0.3, wall * 0.55, s * (half + 0.001), wall * 0.52, depth * 0.14, s * Math.PI / 2);
  });
  const make = (o, name, halo) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); g.setAttribute('at', new THREE.Float32BufferAttribute(o.at, 1)); g.setIndex(o.i);
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: halo, depthWrite: !halo, side: THREE.DoubleSide, blending: halo ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute float at; varying vec2 q; varying float a; void main(){ q = uv; a = at; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float v, off, d; varying vec2 q; varying float a; void main(){ float lit = smoothstep(a, a + .45, v) * (1. - off);
        ${halo ? 'float r = max(0., 1. - length(q - .5) * 2.); gl_FragColor = vec4(1., .56, .16, r * r * lit * .8);'
    : 'float bar = max(1. - step(.07, abs(q.x - .5)), 1. - step(.06, abs(q.y - .5))); bar = max(bar, max(step(.42, abs(q.x - .5)), step(.4, abs(q.y - .5)))); vec3 dark = mix(vec3(.11, .09, .08), vec3(.04, .05, .10), d); vec3 warm = mix(vec3(1., .46, .06), vec3(1., .74, .22), 1. - length(q - .5) * 1.4); gl_FragColor = vec4(mix(mix(dark, warm, lit), dark * .9 + vec3(.14, .05, 0.) * lit, bar), 1.);'}
        \n#include <colorspace_fragment>\n}` });
    const x = mesh(g, name, m); x.userData.flies = true; if (halo) x.renderOrder = 4; return x;
  };
  return [make(panes, 'windows', false), make(halos, 'window-glow', true)];
}

// ---- water, lane, bridge ----
function ribbon(pts, width, y) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 60, p = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const c = curve.getPointAt(i / N), t = curve.getTangentAt(i / N), w = width * (0.85 + 0.25 * Math.sin(i * 0.5));
    for (const s of [-1, 1]) { p.push(c.x - t.z * s * w / 2, y, c.z + t.x * s * w / 2); uv.push((s + 1) / 2, i / N); }
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return { g, curve };
}
const WATER = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 q; varying vec3 at; void main(){ q = uv; at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform float v, d; varying vec2 q; varying vec3 at; void main(){ float T = 6.2831853 / 9.6;
    float w = sin(at.z * 210. + at.x * 60. - v * T * 6.) * sin(at.x * 130. - at.z * 40. + v * T * 3.);
    vec3 sky = mix(vec3(.93, .72, .42), vec3(.20, .30, .60), d), deep = mix(vec3(.30, .50, .62), vec3(.06, .10, .28), d);
    vec3 c = mix(deep, sky, .55 + .45 * sin(at.x * 17. + at.z * 9.)) + mix(vec3(.30, .24, .12), vec3(.12, .16, .28), d) * smoothstep(.55, 1., w);
    gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` });
const STREAM = [[1.4, -0.34], [1.36, -0.08], [1.31, 0.1], [1.15, 0.2], [0.93, 0.218], [0.74, 0.245], [0.65, 0.29], [0.6, 0.36]];
export const LANE = [[0.97, 0.345], [0.9, 0.29], [0.875, 0.225], [0.86, 0.155], [0.8, 0.11], [0.775, 0.065]];
export function water() {
  const stream = ribbon(STREAM, 0.055, 0.0215), bank = ribbon(STREAM, 0.076, 0.0195), lane = ribbon(LANE, 0.036, 0.023);
  const pools = [], bunds = [], tufts = [];
  [[0.4, 0.27, 0.32, 0.14, 0.026], [0.37, 0.185, 0.28, 0.1, 0.046], [0.34, 0.11, 0.23, 0.085, 0.066]].forEach(([x, z, w, dz, y], n) => {
    const s = new THREE.Shape(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); s[i ? 'lineTo' : 'moveTo'](Math.sign(c) * Math.abs(c) ** 0.6 * w / 2, (Math.sign(q) * Math.abs(q) ** 0.8 * dz) / 2 + c * c * dz * 0.22); }
    pools.push(new THREE.ShapeGeometry(s, 32).rotateX(-Math.PI / 2).translate(x, y, z));
    bunds.push([G.tube(s.getPoints().slice(0, 40).map((v) => [x + v.x, y, z - v.y]), 0.007, true), 0x8a8a3c]);
    bunds.push([new THREE.ExtrudeGeometry(s, { depth: y - 0.01, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(x, 0.006, z), 0x66542c]);
    for (let i = 0; i < 26; i++) { const a = rand(i, n + 3) * 6.28, r = Math.sqrt(rand(i, n + 9)) * 0.85; tufts.push([new THREE.SphereGeometry(0.004, 5, 4).scale(0.8, 1.7, 0.8).translate(x + Math.cos(a) * r * w / 2, y + 0.003, z + Math.sin(a) * r * dz / 2), 0x9ab040]); }
  });
  const poolGeo = merge(pools.map((g) => g)); poolGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(poolGeo.attributes.position.count * 2), 2));
  const out = [mesh(stream.g, 'stream', WATER), mesh(mergeColored([[bank.g, 0x50483a]]), 'bank'), mesh(mergeColored([[lane.g, 0xc0a474]]), 'lane'), mesh(poolGeo, 'paddies', WATER), mesh(mergeColored([...bunds, ...tufts]), 'bunds')];
  // the little arched bridge where the lane crosses
  const br = [], at = (g, col) => br.push([g.rotateY(0.14).translate(0.875, 0.02, 0.222), col]);
  for (let i = -4; i <= 4; i++) at(rbox(0.062, 0.008, 0.012, 0.003, 1).translate(0, 0.02 * (1 - (i / 5) ** 2), i * 0.0115), i % 2 ? 0x8a5c34 : 0x9a6a3c);
  for (const s of [-1, 1]) {
    at(G.tube([[s * 0.034, 0.028, -0.05], [s * 0.034, 0.055, 0], [s * 0.034, 0.028, 0.05]], 0.0042), 0xa8462c);
    for (const k of [-0.046, 0, 0.046]) at(G.cyl(0.004, 0.004, 0.036, s * 0.034, k ? 0.018 : 0.038, k, 0, 0, 0, 8), 0x7a3422);
  }
  out.push(mesh(mergeColored(br), 'bridge'));
  return { list: out, path: lane.curve };
}
export function wheel() {
  const R = 0.07, list = [];
  for (const z of [-0.018, 0.018]) list.push([G.torus(R, 0.0065, Math.PI * 2, 0, 0, z), 0x7a5230], [G.torus(R * 0.72, 0.004, Math.PI * 2, 0, 0, z), 0x6a4428]);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; list.push([rbox(R * 2.1, 0.007, 0.006, 0.002, 1).rotateZ(a / 2).translate(0, 0, 0.02), 0x8a603a], [rbox(0.026, 0.007, 0.046, 0.002, 1).rotateZ(a).translate(Math.cos(a) * R, Math.sin(a) * R, 0), 0xa87848]); }
  list.push([G.cyl(0.014, 0.014, 0.07, 0, 0, 0, Math.PI / 2, 0, 0, 16), 0x33221a]);
  return mesh(mergeColored(list), 'water-wheel');
}
// a tiny person in a dark coat; legs swing from the hip
export function walker() {
  const g = new THREE.Group(); g.name = 'walker';
  g.add(mesh(mergeColored([[G.lathe([[0.001, 0.078], [0.012, 0.074], [0.016, 0.055], [0.021, 0.028], [0.001, 0.028]], 0, 0, 0), 0x7a3040], [G.sphere(0.0145, 0, 0.091, 0), 0xe8b890], [G.dome(0.0165, 0.012, 0, 0.096, 0), 0xc8a860]]), 'walker-body'));
  g.legs = [-1, 1].map((s) => { const leg = mesh(mergeColored([[G.capsule(0.0055, 0.022, 0, -0.015, 0), 0x241c22]]), 'walker-leg'); leg.position.set(s * 0.008, 0.033, 0); g.add(leg); return leg; });
  return g;
}
