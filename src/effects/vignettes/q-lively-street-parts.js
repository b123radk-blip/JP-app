// Props for にぎやか: a model of a Japanese side street (paving, eight open stalls with tiled roofs, curtains, shutters,
// paper lanterns, upper storeys) as ONE mesh, and the halos of its lanterns. Its light is its own: blue dusk, then warm
// night, lit zone by zone from front (0) to back (4) by the uniform `on`; shutters roll up and curtains sway in the shader.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const KIND = { solid: 0, lamp: 1, shutter: 2, cloth: 3, window: 4, floor: 5, inside: 6 };
export const zoneOf = (z) => Math.max(0, Math.min(4, (-z - 0.05) / 0.2));
const ON = 'uniform float on[5]; float lit(float z){ float a = 0.; for (int i = 0; i < 5; i++) a += on[i] * max(0., 1. - abs(z - float(i))); return a; }';

export function streetMaterial(U) {
  return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 color; attribute vec4 info; uniform float ph, u; ${ON} varying vec3 c, n, p; varying float k, l, seen;
      void main(){ vec3 q = position; k = info.y; l = lit(info.x); c = color; p = position / u; seen = 1.;
        if (abs(k - 2.) < .5) { float o = smoothstep(0., 1., l); q.y = mix(q.y, info.z * u, o * .97); }
        if (abs(k - 3.) < .5) { float d = max(0., info.z * u - q.y); q.z += sin(ph * 6.2831853 * 4. + p.x * 31. + p.z * 17.) * d * .14 * (.3 + l); }
        n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
    fragmentShader: `${ON} varying vec3 c, n, p; varying float k, l, seen;
      void main(){ vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.); float key = max(0., dot(N, normalize(vec3(.3, .75, .6)))), up = .5 + .5 * N.y;
        vec3 base = c;
        if (abs(k - 5.) < .5) { vec2 g = vec2(p.x * 17. + step(.5, fract(p.z * 10.)) * .5, p.z * 20.); vec2 f = abs(fract(g) - .5); base *= (1. - .28 * step(.43, max(f.x, f.y))) * (.88 + .24 * fract(sin(dot(floor(g), vec2(12.9, 78.2))) * 437.)); }
        vec3 cool = base * vec3(.26, .36, .66) * (.55 + .55 * up + .35 * key), warm = base * vec3(1.12, .82, .54) * (.55 + .4 * key + .12 * up);
        vec3 col = mix(cool, warm, l);
        if (abs(k - 1.) < .5) col = mix(base * vec3(.2, .22, .36), base * 1.08 + vec3(.22, .11, .02), l) * (.78 + .22 * abs(N.z));
        if (abs(k - 4.) < .5) col = mix(vec3(.02, .035, .08), base, l);
        if (abs(k - 6.) < .5) col = mix(cool * .4, base * vec3(1.15, .9, .6), l);
        gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}` });
}

// a builder: add(geometry in units, colour, zone, kind, top, matrix)
function builder(u) {
  const pos = [], nor = [], col = [], info = [], idx = [], c = new THREE.Color();
  return {
    add(geo, color, zone, kind = 0, top = 0, m = null) {
      if (m) geo.applyMatrix4(m);
      const p = geo.attributes.position, n = geo.attributes.normal, base = pos.length / 3; c.set(color);
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) * u, p.getY(i) * u, p.getZ(i) * u); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); info.push(zone, kind, top, 0); }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) idx.push(base + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(base + i);
    },
    mesh(material, name) {
      const g = new THREE.BufferGeometry();
      for (const [key, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['info', info, 4]]) g.setAttribute(key, new THREE.Float32BufferAttribute(a, s));
      g.setIndex(idx); g.computeBoundingSphere(); const m = new THREE.Mesh(g, material); m.name = name; return m;
    },
  };
}
const box = (w, h, d, x, y, z) => rbox(w, h, d, Math.min(w, h, d) * 0.22, 1).translate(x, y, z);
const bulb = (r) => new THREE.SphereGeometry(r, 12, 8);

export const STALLS = [];
for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
  const s = 1 - 0.09 * i, x = side * (0.45 - 0.075 * i), z = -0.15 - 0.215 * i - (side > 0 ? 0.035 : 0), yaw = -side * 0.62;
  STALLS.push({ i, side, s, x, z, yaw, zone: zoneOf(z), front: (d = 0.12, a = 0) => [x + (Math.sin(yaw) * d + Math.cos(yaw) * a) * s, z + (Math.cos(yaw) * d - Math.sin(yaw) * a) * s] });
}
const CURTAIN = [0xc23b2e, 0x24407e, 0xf0e8d8, 0x24407e, 0xc23b2e, 0xf0e8d8, 0xc23b2e, 0x24407e];
const WOOD = [0x8a5a34, 0x74492c, 0x9a6a3e, 0x6e4a32];

function lantern(B, x, y, z, r, color, zone, halos) {
  B.add(new THREE.SphereGeometry(r, 14, 10).scale(1, 1.22, 1).translate(x, y, z), color, zone, 1);
  for (const k of [-0.62, 0, 0.62]) B.add(new THREE.TorusGeometry(r * Math.sqrt(1 - k * k * 0.7), r * 0.07, 4, 14).rotateX(Math.PI / 2).translate(x, y + k * r, z), 0x7a3a22, zone, 1);
  for (const k of [-1, 1]) B.add(new THREE.CylinderGeometry(r * 0.52, r * 0.52, r * 0.3, 10).translate(x, y + k * r * 1.22, z), 0x221a18, zone);
  halos.push({ x, y, z, r: r * 4.4, zone });
}

export function street(u, U) {
  const B = builder(u), halos = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  // paving: a strip that narrows toward the back, on a base board
  const floor = (y, w0, w1, color, kind) => {
    for (let k = 0; k < 16; k++) {
      const z0 = -k * 0.063, z1 = -(k + 1) * 0.063, a = w0 + (w1 - w0) * k / 16, b = w0 + (w1 - w0) * (k + 1) / 16;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-a, y, z0, a, y, z0, b, y, z1, -b, y, z1], 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const before = zoneOf((z0 + z1) / 2); B.add(g, color, before, kind);
    }
  };
  floor(0, 0.6, 0.3, 0x8d857c, KIND.floor);
  B.add(box(1.22, 0.05, 0.03, 0, -0.026, 0.008), 0x4a3426, 0);
  for (const S of STALLS) {
    const zone = S.zone, m = M.compose(new THREE.Vector3(S.x, 0, S.z), Q.setFromAxisAngle(Y, S.yaw), new THREE.Vector3(S.s, S.s, S.s)).clone();
    const wood = WOOD[(S.i * 3 + (S.side > 0 ? 1 : 0)) % 4], add = (g, color, kind = 0, top = 0) => B.add(g, color, zone, kind, top, m);
    const w = 0.25, top = 0.235;
    add(box(w, 0.24, 0.012, 0, 0.12, -0.1), 0xc08a50, KIND.inside);
    for (let k = 0; k < 9; k++) add(new THREE.CapsuleGeometry(0.008, 0.02 + rand(k, S.i) * 0.014, 4, 8).translate(-0.09 + k * 0.022, 0.166, -0.084), [0x2f6b3a, 0x8a2f22, 0xe8dcc0, 0x3a4a78][(k + S.i) % 4], KIND.inside);
    add(box(w - 0.03, 0.008, 0.028, 0, 0.142, -0.086), wood);
    for (const x of [-w / 2, w / 2]) { add(box(0.016, 0.27, 0.016, x, 0.135, 0.028), wood); add(box(0.012, 0.25, 0.125, x, 0.125, -0.04), 0x5a3c28); }
    add(box(w - 0.012, 0.082, 0.05, 0, 0.041, 0.018), wood);
    for (let k = 0; k < 8; k++) add(box(0.008, 0.07, 0.006, -0.1 + k * 0.0286, 0.042, 0.047), 0xb98550);
    add(box(w + 0.012, 0.012, 0.072, 0, 0.088, 0.022), 0xc99a62);
    // a pot or a grill, bowls
    add(new THREE.CylinderGeometry(0.026, 0.022, 0.028, 18).translate(-0.06, 0.108, 0.02), 0x2a2a2e);
    add(new THREE.TorusGeometry(0.026, 0.004, 6, 18).rotateX(Math.PI / 2).translate(-0.06, 0.123, 0.02), 0x55555c);
    for (const x of [0.02, 0.065]) add(new THREE.SphereGeometry(0.015, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(x, 0.109, 0.03), 0xf0ece0);
    // shutter: ribbed, from the eave down to the counter
    for (let k = 0; k < 9; k++) add(new THREE.CylinderGeometry(0.0085, 0.0085, w - 0.014, 8).rotateZ(Math.PI / 2).scale(1, 1, 0.55).translate(0, 0.101 + k * 0.0152, 0.032), k % 2 ? 0x8b929c : 0x747b87, KIND.shutter, top * S.s);
    // curtains
    const cc = CURTAIN[(S.i * 2 + (S.side > 0 ? 1 : 0)) % 8];
    add(box(w + 0.01, 0.012, 0.014, 0, 0.238, 0.05), 0x3a281c);
    for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(0.056, 0.084, 0.004, 2, 5, 1).translate(-0.0915 + k * 0.061, 0.19, 0.055), cc, KIND.cloth, 0.232 * S.s);
    // tiled roof
    const roof = new THREE.Matrix4().makeRotationX(0.1).setPosition(0, 0.283, -0.022), R = (g, color) => add(g.applyMatrix4(roof), color);
    R(box(w + 0.06, 0.016, 0.12, 0, 0, 0), 0x3d4758);
    for (let k = 0; k < 11; k++) R(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 7).rotateX(Math.PI / 2).translate(-0.15 + k * 0.03, 0.009, 0), 0x56627a);
    R(new THREE.CylinderGeometry(0.011, 0.011, w + 0.08, 10).rotateZ(Math.PI / 2).translate(0, 0.012, -0.058), 0x2c3342);
    // the upper storey
    const h = 0.12 + rand(S.i, S.side + 3) * 0.07;
    add(box(w, h, 0.07, 0, 0.29 + h / 2, -0.085), [0x7a5a42, 0xb8a488, 0x66483a, 0x9a8670][(S.i + (S.side > 0 ? 2 : 0)) % 4]);
    add(box(w + 0.04, 0.018, 0.1, 0, 0.3 + h, -0.078), 0x333c4c);
    for (const x of [-0.06, 0.06]) {
      add(box(0.078, 0.064, 0.008, x, 0.295 + h / 2 + 0.012, -0.05), 0xffc46e, KIND.window);
      for (const dx of [-0.02, 0, 0.02]) add(box(0.004, 0.066, 0.004, x + dx, 0.307 + h / 2, -0.044), 0x3a281c);
      add(box(0.09, 0.007, 0.012, x, 0.272 + h / 2, -0.044), 0x3a281c);
    }
    for (const a of [-0.07, 0.07]) {   // stools
      add(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16).translate(a, 0.046, 0.092), 0xa8432e);
      add(new THREE.CylinderGeometry(0.006, 0.01, 0.042, 8).translate(a, 0.021, 0.092), 0x3a281c);
    }
    for (const a of [-0.128, 0.128]) { const p = new THREE.Vector3(a, 0.205, 0.075).applyMatrix4(m); lantern(B, p.x, p.y, p.z, 0.024 * S.s, a * S.side > 0 ? 0xe8482a : 0xf4d9a0, zone, halos); }
  }
  // strings of lanterns across the street
  [[-0.14, 0.43, 0.37], [-0.42, 0.45, 0.3], [-0.68, 0.45, 0.23]].forEach(([z, y, w], s) => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, y + 0.02, z), new THREE.Vector3(0, y - 0.09, z), new THREE.Vector3(w, y + 0.02, z));
    B.add(new THREE.TubeGeometry(curve, 24, 0.0028, 5), 0x1e1a1a, zoneOf(z));
    for (let k = 1; k < 6; k++) { const p = curve.getPoint(k / 6); lantern(B, p.x, p.y - 0.027, p.z, 0.02 - s * 0.0015, (k + s) % 2 ? 0xe8482a : 0xf6dca4, zoneOf(z), halos); }
  });
  // the far end of the street: dark house fronts with small windows
  [[-0.23, 0.36], [-0.08, 0.46], [0.09, 0.4], [0.23, 0.33]].forEach(([x, h], k) => {
    B.add(box(0.16, h, 0.04, x, h / 2, -1.02), [0x4a4458, 0x3c3a50][k % 2], 4);
    B.add(box(0.18, 0.02, 0.07, x, h + 0.008, -1.01), 0x252a3a, 4);
    for (let j = 0; j < 4; j++) B.add(box(0.032, 0.036, 0.006, x + (j % 2 ? 0.032 : -0.032), h - 0.06 - (j >> 1) * 0.09, -0.995), 0xffb860, 4, KIND.window);
  });
  return { mesh: B.mesh(streetMaterial(U), 'side street'), halos };
}

export function halos(u, list, U) {   // soft light round every lantern, turned to the viewer
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((h) => [h.x * u, h.y * u, h.z * u, h.r * u])), 4));
  g.setAttribute('zone', new THREE.InstancedBufferAttribute(new Float32Array(list.map((h) => h.zone)), 1));
  g.instanceCount = list.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 at; attribute float zone; ${ON} varying vec2 q; varying float l;
      void main(){ q = uv; l = lit(zone); vec4 p = modelViewMatrix * vec4(at.xyz, 1.); p.xy += position.xy * at.w * length(modelMatrix[0].xyz); p.z += at.w * .3; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec2 q; varying float l; void main(){ float a = pow(max(0., 1. - length(q - .5) * 2.), 2.) * .55 * l; gl_FragColor = vec4(1., .55, .2, a);\n#include <colorspace_fragment>\n}` }));
  m.name = 'lantern light'; m.frustumCulled = false; m.userData.flies = true; m.renderOrder = 3;
  return m;
}

// small single things with the street's own light: cat, drum, the boy's lantern, the waiter's tray
export function small(u, U, name, fill) {
  const B = builder(u); fill((g, color, zone, kind) => B.add(g, color, zone, kind)); return B.mesh(streetMaterial(U), name);
}
export const cat = (u, U) => small(u, U, 'cat', (add) => {
  const fur = 0xf2e6d4, patch = 0xd9822e;
  add(bulb(0.03).scale(1.35, 0.9, 0.85).translate(0, 0.03, 0), fur, 0);
  add(bulb(0.018).scale(1.1, 0.8, 0.9).translate(-0.02, 0.048, 0), patch, 0);
  add(bulb(0.023).translate(0.038, 0.062, 0.008), fur, 0);
  for (const s of [-1, 1]) { add(new THREE.ConeGeometry(0.009, 0.018, 10).translate(0.038 + s * 0.012, 0.087, 0.008), patch, 0); add(bulb(0.0033).translate(0.041 + s * 0.008, 0.066, 0.0295), 0x1c1614, 0); add(bulb(0.009).translate(0.02 + s * 0.015, 0.008, 0.022), fur, 0); }
  add(G.tube([[-0.04, 0.03, 0], [-0.066, 0.04, 0.004], [-0.072, 0.066, 0.006], [-0.064, 0.086, 0.004]], 0.008), patch, 0);
});
export const drum = (u, U) => small(u, U, 'taiko drum', (add) => {
  add(new THREE.LatheGeometry([[0.028, 0], [0.038, 0.018], [0.038, 0.036], [0.028, 0.054]].map((p) => new THREE.Vector2(...p)), 24).translate(0, 0.038, 0), 0xa8301e, 1);
  for (const y of [0.04, 0.09]) add(new THREE.CylinderGeometry(0.029, 0.029, 0.006, 24).translate(0, y + 0.002, 0), 0xf2e8d4, 1);
  for (const x of [-1, 1]) add(box(0.01, 0.052, 0.04, x * 0.024, 0.022, 0), 0x6e4a32, 1);
});
