// Props of q-fish-is-there: the pond water (rings in its shader), the koi (one mesh, one shader), pads, frog, stone lantern, rim.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, ball, tube } from './toy-people-kit.js';
import { solid, mat, rbox, glow } from './scene-kit.js';
import { rand } from './timeline.js';

export const RX = 0.6, RZ = 0.58;
export function water(u) {
  const U = { ph: { value: 0 }, ring: { value: [0, 1, 2].map(() => new THREE.Vector4()) } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 72).scale(RX * u, RZ * u, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'uniform float ph; varying vec2 q; varying vec2 e; void main(){ e = uv * 2. - 1.; q = vec2(e.x * ' + RX + ', -e.y * ' + RZ + '); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; uniform vec4 ring[3]; varying vec2 q; varying vec2 e; const float T = 6.2831853;
    void main(){ float A = ph * T;
      vec3 c = mix(vec3(.004,.024,.020), vec3(.002,.008,.010), smoothstep(-.3, .5, q.y));
      c += vec3(.030,.050,.085) * smoothstep(-.05, -.55, q.y + .03 * sin(q.x * 13. + sin(A)));                       // sky in the far water
      float w = sin(q.y * 70. + sin(q.x * 9. + A) * 2.2 + A) * sin(q.x * 7. - q.y * 11. + cos(A) * 1.5);
      c += vec3(.010,.022,.028) * smoothstep(.55, 1., w);
      vec2 l = q - vec2(.30, -.17); c += vec3(.20,.085,.02) * exp(-l.x * l.x * 260. - l.y * l.y * 14.) * (.6 + .4 * sin(l.y * 95. + A * 3.));   // the lantern in the water
      for (int i = 0; i < 3; i++) { float age = ring[i].z; if (age <= 0. || age >= 1.) continue; float d = length(q - ring[i].xy);
        for (int j = 0; j < 3; j++) { float r = age * .36 - float(j) * .045; if (r <= 0.) continue; float x = (d - r) / .008; c += vec3(.20,.30,.34) * exp(-x * x) * (1. - age) * (1. - float(j) * .3) * ring[i].w; } }
      c *= 1. - .55 * smoothstep(.7, 1., length(e));
      gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = 'water'; m.userData.u = U; return m;
}

// ---- the koi: x forward (nose +x), y up, z side; lengths in u ----
const PROF = [[0, 0], [0.02, 0.034], [0.06, 0.05], [0.12, 0.064], [0.22, 0.077], [0.36, 0.082], [0.52, 0.072], [0.68, 0.05], [0.84, 0.028], [1, 0.019]];
const rad = (s) => { let i = 1; while (i < PROF.length - 1 && PROF[i][0] < s) i++; const [a, x] = PROF[i - 1], [b, y] = PROF[i], k = (s - a) / (b - a); return x + (y - x) * k; };
const sx = (s) => 0.29 - s * 0.49;
const col = (h) => new THREE.Color(h);
const WHITE = col(0xf6efe2), ORANGE = col(0xe8580f), RED = col(0xc7350b), FIN = col(0xf2e4d2), DARK = col(0x120a08), GOLD = col(0xd9a63a), LIP = col(0xf0b89a);
function patch(s, phi) {   // phi: 0 = top of the back, +-PI = belly
  const w = 0.022 * Math.sin(phi * 3 + s * 19) + 0.01 * Math.sin(s * 37 - phi * 2);
  for (const [a, p, rs, rp] of [[0.14, 0, 0.075, 0.9], [0.43, 0.5, 0.13, 1.2], [0.55, -0.2, 0.08, 0.8], [0.8, -0.3, 0.1, 1.1]]) if (((s - a + w) / rs) ** 2 + ((phi - p + w * 6) / rp) ** 2 < 1) return s > 0.3 && phi > 0.6 ? RED : ORANGE;
  return WHITE;
}
function grid(nu, nv, at, part) {   // at(a, b) -> [x, y, z, colour, ua, ub]
  const P = [], C = [], Q = [], K = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y, z, c, a, b] = at(i / nu, j / nv); P.push(x, y, z); C.push(c.r, c.g, c.b); Q.push(a, b); K.push(part); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(Q, 2)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(K, 1));
  g.setIndex(I); g.computeVertexNormals(); return g;
}
function paint(geo, c, part) {
  const g = geo.index ? geo : geo.setIndex([...Array(geo.attributes.position.count).keys()]), n = g.attributes.position.count;
  const out = new THREE.BufferGeometry(); out.setAttribute('position', g.attributes.position); out.setAttribute('normal', g.attributes.normal);
  out.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  out.setAttribute('aUv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); out.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(n).fill(part), 1)); out.setIndex(g.index); return out;
}
function koiGeo() {
  const geos = [grid(72, 48, (a, b) => { const s = a, phi = (b - 0.5) * Math.PI * 2, r = rad(s); return [sx(s), Math.cos(phi) * r * 0.9, -Math.sin(phi) * r, patch(s, phi), s, phi]; }, 0)];
  // tail: a long forked veil, lying half flat so it reads from above
  geos.push(grid(14, 20, (a, b) => { const v = b * 2 - 1, len = 0.2 * (0.6 + 0.4 * Math.abs(v) ** 1.4), z = v * (0.016 + 0.1 * a ** 0.85);
    return [sx(0.96) - a * len, z * 0.45 + 0.006 * Math.sin(v * 9) * a, z * 0.9, a < 0.45 && v > 0.1 ? ORANGE : FIN, a, v]; }, 1));
  const fan = (s, side, a0, a1, len, y) => grid(8, 12, (a, b) => { const ang = a0 + (a1 - a0) * b, l = len * a * (0.75 + 0.25 * Math.sin(b * Math.PI)); return [sx(s) - Math.sin(ang) * l, y - a * a * 0.02, side * (rad(s) * 0.85 + Math.cos(ang) * l), FIN, a, b * 2 - 1]; }, 1);
  for (const side of [1, -1]) geos.push(fan(0.24, side, 0.1, 1.15, 0.125, -0.012), fan(0.58, side, 0.55, 1.3, 0.07, -0.022));
  geos.push(grid(16, 3, (a, b) => { const s = 0.3 + a * 0.42; return [sx(s) - b * 0.035, rad(s) * 0.86 + b * 0.045 * Math.sin(Math.PI * (0.12 + a * 0.8)), b * b * 0.02, b > 0.5 ? FIN : patch(s, 0), b, a * 2 - 1]; }, 1));
  for (const side of [1, -1]) {
    const s = 0.1, z = side * rad(s) * 0.86, y = rad(s) * 0.45;
    geos.push(paint(new THREE.SphereGeometry(0.0175, 18, 14).translate(sx(s), y, z), GOLD, 2), paint(new THREE.SphereGeometry(0.012, 16, 12).translate(sx(s) + 0.002, y + 0.008, z + side * 0.008), DARK, 2), paint(new THREE.SphereGeometry(0.0042, 8, 6).translate(sx(s) + 0.008, y + 0.0185, z + side * 0.013), col(0xffffff), 2));
    geos.push(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.272, -0.012, side * 0.024], [0.296, -0.028, side * 0.05], [0.272, -0.04, side * 0.072]].map((p) => new THREE.Vector3(...p))), 12, 0.0042, 6), LIP, 1.0 + 1));
  }
  geos.push(paint(new THREE.TorusGeometry(0.017, 0.0065, 10, 24).rotateY(Math.PI / 2).translate(0.289, -0.002, 0), LIP, 3), paint(new THREE.SphereGeometry(0.014, 14, 10).scale(0.5, 1, 1).translate(0.286, -0.002, 0), DARK, 3));
  const g = new THREE.BufferGeometry(), I = []; let base = 0;
  for (const name of ['position', 'normal', 'color', 'aUv', 'aPart']) { const size = geos[0].attributes[name].itemSize; g.setAttribute(name, new THREE.Float32BufferAttribute(geos.flatMap((x) => Array.from(x.attributes[name].array)), size)); }
  for (const x of geos) { for (const i of x.index.array) I.push(i + base); base += x.attributes.position.count; }
  g.setIndex(I); return g;
}
export function koi(u) {
  const U = { swim: { value: 0 }, bend: { value: 1 }, deep: { value: 1 }, shine: { value: 0 }, mouth: { value: 0 }, warm: { value: 0 } };
  const m = new THREE.Mesh(koiGeo(), new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 color; attribute vec2 aUv; attribute float aPart; uniform float swim, bend, mouth, deep; varying vec3 vC, vN, vV, vP; varying vec2 q; varying float part;
    void main(){ vec3 p = position; float b = clamp((.16 - p.x) / .55, 0., 1.);
      p.z += bend * .06 * pow(b, 1.6) * sin(p.x * 11. + swim);
      if (aPart > .5 && aPart < 1.5) { p.y += .014 * b * sin(swim * 1.0 + p.x * 16. + p.z * 22.) * bend + .008 * abs(p.z) * 8. * sin(swim + p.x * 9.); }
      if (aPart > 2.5) p.yz = vec2(-.002, 0.) + (p.yz - vec2(-.002, 0.)) * (.62 + mouth * .75);
      p.z += deep * .016 * sin(p.x * 31. + swim * 2.);
      vC = color; q = aUv; part = aPart; vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(p, 1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float deep, shine, warm, swim; varying vec3 vC, vN, vV, vP; varying vec2 q; varying float part;
    void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n; vec3 l = normalize(vec3(-.35, .75, .55));
      vec3 c = vC; float a = 1., spark = 0.;
      if (part < .5) { vec2 g = vec2(q.x * 24., q.y * 6.2); float row = floor(g.x); vec2 f = vec2(fract(g.x), fract(g.y + mod(row, 2.) * .5) - .5);
        float d = length(vec2(f.x, f.y * 1.25)), body = smoothstep(.2, .28, q.x) * (1. - smoothstep(.9, 1., q.x));
        c *= 1. - body * .3 * smoothstep(.1, .0, abs(d - .72)); 
        float sweep = exp(-pow((vP.x + .3 - fract(swim * .0796) * .9) * 9., 2.));
        spark = body * smoothstep(.55, .1, d) * pow(max(0., sin(row * 2.3 + floor(g.y + mod(row, 2.) * .5) * 4.1 + swim * 1.0)), 6.) + body * sweep * .35 * smoothstep(.75, .2, d);
        if (q.x > .2 && q.x < .235 && abs(q.y) < 2.2) c *= .8; }
      if (part > .5 && part < 1.5) { c *= .86 + .14 * sin(q.y * 34.); a = mix(.96, .55, q.x); }
      float dif = .42 + .7 * max(dot(n, l), 0.);
      vec3 o = c * dif + vec3(.9, .95, 1.) * pow(max(dot(reflect(-l, n), v), 0.), 22.) * (.25 + shine * .35);
      o += vec3(1., .82, .5) * spark * shine * 1.1;
      o += c * vec3(.28, .13, .02) * warm + vec3(.05, .14, .16) * pow(1. - abs(dot(n, v)), 2.);
      vec3 murk = vec3(.050, .15, .13);
      float d = clamp(deep, 0., 1.);
      o = mix(o, murk * (.6 + .9 * dot(vC, vec3(.33))), smoothstep(0., .8, d));
      a *= 1. - smoothstep(.55, 1., d) * 1.;
      gl_FragColor = vec4(o, a);\n#include <colorspace_fragment>\n}` }));
  m.name = 'koi'; m.renderOrder = 1; m.scale.setScalar(u); m.userData.u = U; m.userData.flies = true; return m;
}

export function pad(u, r, turn, flower = false) {
  const g = new THREE.Group(); g.name = 'lilypad';
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.absarc(0, 0, r, 0.22, Math.PI * 2 - 0.22, false); shape.lineTo(0, 0);
  const parts = [[G.slab(shape, 0.006, 0.004).rotateX(-Math.PI / 2), 0x2f6b34]];
  for (let i = 0; i < 9; i++) { const a = 0.55 + i * (Math.PI * 2 - 1.1) / 8; parts.push([tube([[0, 0.009, 0], [Math.cos(a) * r * 0.85, 0.009, -Math.sin(a) * r * 0.85]], 0.0028), 0x55924a]); }
  parts.push([G.torus(r * 0.975, 0.0045, Math.PI * 2 - 0.46, 0, 0, 0, 0.23).rotateX(-Math.PI / 2).translate(0, 0.007, 0), 0x4f8a42]);
  const leaf = still(u, parts, 'pad-leaf', { glow: 0.12 }); leaf.rotation.y = turn; g.add(leaf);
  if (flower) {
    const petals = [];
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8 - ring; i++) { const a = i / (8 - ring) * Math.PI * 2 + ring * 0.4, lift = 0.35 + ring * 0.4, len = 0.042 - ring * 0.006;
      petals.push([new THREE.SphereGeometry(len, 14, 10).scale(1, 0.18, 0.45).translate(len * 0.85, 0, 0).rotateZ(lift).rotateY(a).translate(0, 0.016 + ring * 0.006, 0), [0xf0a6c0, 0xf7c4d4, 0xffe4ea][ring]]); }
    petals.push([ball(0.014, 0, 0.038, 0), 0xf2c23c]);
    const f = still(u, petals, 'lotus', { glow: 0.3 }); f.position.set(-0.03 * u, 0, 0.01 * u); g.add(f);
  }
  return g;
}

export function frog(u) {
  const G1 = 0x6f9e2c, G2 = 0x4d7a1e, PALE = 0xd9dc8a, group = new THREE.Group(), head = new THREE.Group(); group.name = 'frog'; head.name = 'frog-head';
  const body = [[ball(0.05, 0, 0.045, -0.012, 1, 0.82, 1.15), G1], [ball(0.036, 0, 0.033, 0.018, 1.05, 0.8, 1), PALE]];
  for (const s of [1, -1]) {
    body.push([ball(0.03, s * 0.048, 0.028, -0.028, 0.75, 0.85, 1.35), G2], [tube([[s * 0.055, 0.02, -0.04], [s * 0.065, 0.008, 0.01], [s * 0.052, 0.006, 0.04]], 0.0095), G1]);
    body.push([tube([[s * 0.028, 0.038, 0.025], [s * 0.038, 0.012, 0.045], [s * 0.035, 0.005, 0.058]], 0.0095), G1]);
    for (const t of [-1, 0, 1]) body.push([tube([[s * 0.035, 0.005, 0.058], [s * 0.035 + t * 0.014, 0.004, 0.076]], 0.004), G2]);
  }
  const face = [[ball(0.042, 0, 0, 0.008, 1.12, 0.72, 1), G1], [ball(0.034, 0, -0.012, 0.018, 1.15, 0.6, 1), PALE], [tube([[-0.036, -0.004, 0.036], [0, -0.007, 0.05], [0.036, -0.004, 0.036]], 0.0026), 0x2c3a10]];
  for (const s of [1, -1]) face.push([ball(0.019, s * 0.027, 0.027, 0.008), G1], [ball(0.0145, s * 0.029, 0.03, 0.018), 0xe8b93a], [ball(0.0088, s * 0.03, 0.031, 0.029), 0x140c06], [ball(0.003, s * 0.027, 0.036, 0.0365), 0xffffff]);
  group.add(still(u, body, 'frog-body', { glow: 0.18 })); head.add(still(u, face, 'frog-face', { glow: 0.18 })); head.position.set(0, 0.078 * u, 0.012 * u); group.add(head);
  group.userData.head = head; return group;
}

export function lantern(u) {
  const g = new THREE.Group(); g.name = 'lantern';
  const lathe = (pts, seg = 6) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg).toNonIndexed();
  const flat = (geo) => { geo.computeVertexNormals(); return geo; };
  g.add(solid(u, mat.stone(u, 0x8d8f86, { light: 0.1 }), 'lantern-stone',
    G.lathe([[0, 0], [0.08, 0], [0.082, 0.02], [0.05, 0.04], [0.032, 0.055], [0.027, 0.13], [0.033, 0.14], [0.027, 0.15], [0.03, 0.19], [0.066, 0.21], [0.07, 0.232], [0, 0.233]], 0, 0, 0),
    rbox(0.014, 0.075, 0.014, 0.004).translate(-0.036, 0.269, 0.036), rbox(0.014, 0.075, 0.014, 0.004).translate(0.036, 0.269, 0.036), rbox(0.014, 0.075, 0.014, 0.004).translate(-0.036, 0.269, -0.036), rbox(0.014, 0.075, 0.014, 0.004).translate(0.036, 0.269, -0.036),
    G.lathe([[0, 0.303], [0.11, 0.305], [0.115, 0.318], [0.075, 0.335], [0.042, 0.358], [0.022, 0.375], [0, 0.378]], 0, 0, 0),
    G.lathe([[0, 0.374], [0.014, 0.376], [0.012, 0.386], [0.024, 0.398], [0.018, 0.414], [0, 0.428]], 0, 0, 0)));
  const fire = new THREE.Mesh(rbox(0.062 * u, 0.07 * u, 0.062 * u, 0.008 * u), new THREE.MeshBasicMaterial({ color: 0xffb04a })); fire.position.y = 0.268 * u; fire.name = 'lantern-fire'; g.add(fire);
  const halo = glow(u, { color: 0xff9a30, w: 0.34, power: 1.8 }); halo.position.set(0, 0.268 * u, 0.06 * u); g.add(halo); g.userData.halo = halo;
  return g;
}

// the stones round the water, one mesh, and a few iris leaves at the back
export function rim(u) {
  const g = new THREE.Group(); g.name = 'rim';
  const geos = [];
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * Math.PI * 2 + rand(i, 1) * 0.08, r = 0.048 + rand(i, 2) * 0.026;
    const s = new THREE.SphereGeometry(r, 16, 12), p = s.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), f = 1 + 0.16 * Math.sin(x * 61 + i) * Math.sin(z * 53 + i * 2) + 0.1 * Math.sin(y * 89 + i); p.setXYZ(k, x * f * 1.25, y * f * 0.72, z * f); }
    s.computeVertexNormals(); s.rotateY(-a + Math.PI / 2).translate(Math.cos(a) * (RX + 0.012), 0.004, Math.sin(a) * (RZ + 0.012)); geos.push(s);
  }
  g.add(solid(u, mat.stone(u, 0x565c56, { light: 0.08 }), 'rim-stones', ...geos));
  return g;
}
export function reeds(u) {
  const parts = [];
  for (let i = 0; i < 11; i++) { const x = (rand(i, 3) - 0.5) * 0.17, h = 0.13 + rand(i, 4) * 0.17, lean = (rand(i, 5) - 0.5) * 0.14;
    parts.push([new THREE.ConeGeometry(0.011, h, 8, 6).scale(1, 1, 0.3).translate(0, h / 2, 0).rotateZ(-lean * 2.4).translate(x, 0, rand(i, 6) * 0.04), i % 3 ? 0x2e5a34 : 0x4a7a3a]); }
  return still(u, parts, 'iris-leaves', { glow: 0.12 });
}
