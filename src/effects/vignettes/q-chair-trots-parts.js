// Props for 椅子: an oak chair with a woven seat and turned legs (each on its own hip joint), two shopping bags,
// the pavement and soft shadows. All sizes in u; the chair faces +z, its seat top is SEAT high.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball } from './toy-people-kit.js';

export const SEAT = 0.167, HIP = 0.135;               // seat top, and the height of the leg joints
const OAK = 0xa8662a, DARK = 0x7c481c, LIGHT = 0xbc7c36, RUSH = 0xe9cc8a, RUSH2 = 0xc9a25c;

// a turned leg hanging from its joint (y = 0 down to -len): beads, a waist and a small foot
function turned(len) {
  const P = [[0.001, -1], [0.0105, -0.99], [0.013, -0.93], [0.01, -0.88], [0.0125, -0.7], [0.016, -0.52], [0.0185, -0.44],
    [0.012, -0.39], [0.019, -0.33], [0.012, -0.27], [0.0145, -0.22], [0.019, -0.17], [0.019, 0], [0.001, 0.004]];
  return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y * len)), 20);
}
const roundShape = (pts) => { const s = new THREE.Shape(); pts(s); return s; };
// the seat in plan: a little wider at the front
const seatShape = (grow) => roundShape((s) => {
  const f = 0.132 + grow, b = 0.112 + grow, d = 0.104 + grow, r = 0.025;
  s.moveTo(-f + r, -d); s.lineTo(f - r, -d); s.quadraticCurveTo(f, -d, f - 0.002, -d + r);
  s.lineTo(b + 0.001, d - r); s.quadraticCurveTo(b, d, b - r, d); s.lineTo(-b + r, d);
  s.quadraticCurveTo(-b, d, -b - 0.001, d - r); s.lineTo(-f + 0.002, -d + r); s.quadraticCurveTo(-f, -d, -f + r, -d);
});
// bend a flat rail or splat into the curve and rake of the back; the normals are bent with it, so it shades smooth
function rake(g) {
  const p = g.attributes.position, q = g.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, p.getZ(i) - 0.094 - (y - SEAT) * 0.11 + 1.9 * x * x - 0.014);
    n.set(q.getX(i) - q.getZ(i) * 3.8 * x, q.getY(i) + q.getZ(i) * 0.11, q.getZ(i)).normalize(); q.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}

export function chair(u) {
  const group = new THREE.Group(); group.name = 'chair';
  const list = [];
  // seat: the frame (shape y -> -z, so the wide end is the front) with a woven rush panel
  list.push([G.slab(seatShape(0), 0.022, 0.007).rotateX(-Math.PI / 2).translate(0, SEAT - 0.019, 0), OAK]);
  list.push([pillow(0.206, 0.014, 0.17, 0.22).translate(0, SEAT - 0.005, 0.004), RUSH2]);
  // the weave: four triangles of strands running round toward the middle, as a rush seat is woven
  for (let i = 0; i < 8; i++) {
    const k = 1 - i / 8.6, w = 0.098 * k, d = 0.08 * k, y = SEAT + 0.001 + i * 0.0004, c = i % 2 ? RUSH2 : RUSH;
    for (const s of [-1, 1]) {
      list.push([new THREE.CapsuleGeometry(0.0042, w * 2 - 0.01, 3, 8).rotateZ(Math.PI / 2).translate(0, y, 0.004 + s * d), c]);
      list.push([new THREE.CapsuleGeometry(0.0042, d * 2 - 0.01, 3, 8).rotateX(Math.PI / 2).translate(s * w, y, 0.004), c]);
    }
  }
  list.push([pillow(0.225, 0.03, 0.172, 0.18).translate(0, SEAT - 0.031, 0), DARK]);     // the apron
  // back posts: one piece from the seat to the finials, leaning back
  for (const s of [-1, 1]) {
    const post = new THREE.CatmullRomCurve3([[0.096, 0.13, -0.085], [0.098, 0.3, -0.104], [0.108, 0.45, -0.108], [0.116, 0.555, -0.11]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z)));
    list.push([new THREE.TubeGeometry(post, 24, 0.0145, 12), OAK]);
    list.push([ball(0.019, s * 0.117, 0.567, -0.111, 1, 1.15, 1, 16), LIGHT]);
  }
  // crest rail with an arched top, a lower rail and a vase-shaped splat
  const crest = roundShape((s) => { s.moveTo(-0.108, 0.47); s.quadraticCurveTo(0, 0.492, 0.108, 0.47); s.lineTo(0.108, 0.532); s.bezierCurveTo(0.06, 0.54, 0.05, 0.585, 0, 0.585); s.bezierCurveTo(-0.05, 0.585, -0.06, 0.54, -0.108, 0.532); });
  list.push([rake(G.slab(crest, 0.018, 0.006)), LIGHT]);
  const low = roundShape((s) => { s.moveTo(-0.098, 0.217); s.lineTo(0.098, 0.217); s.lineTo(0.098, 0.245); s.quadraticCurveTo(0, 0.258, -0.098, 0.245); });
  list.push([rake(G.slab(low, 0.014, 0.005)), OAK]);
  const splat = roundShape((s) => { s.moveTo(-0.026, 0.245); s.bezierCurveTo(-0.016, 0.3, -0.06, 0.34, -0.052, 0.39); s.bezierCurveTo(-0.046, 0.43, -0.02, 0.43, -0.038, 0.482); s.lineTo(0.038, 0.482); s.bezierCurveTo(0.02, 0.43, 0.046, 0.43, 0.052, 0.39); s.bezierCurveTo(0.06, 0.34, 0.016, 0.3, 0.026, 0.245); });
  list.push([rake(G.slab(splat, 0.012, 0.004)), LIGHT]);
  group.add(still(u, list, 'chair-body', { roughness: 0.45, glow: 0.14 }));
  // legs: front left, front right, back left, back right
  const legs = [[0.104, 0.074], [-0.104, 0.074], [0.092, -0.084], [-0.092, -0.084]].map(([x, z], i) => {
    const j = new THREE.Group(); j.name = `chair-leg-${i}`; j.position.set(x * u, HIP * u, z * u);
    j.add(still(u, [[turned(HIP), OAK], [G.torus(0.016, 0.005, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.004, 0), DARK]], 'chair-leg', { roughness: 0.45, glow: 0.14 }));
    group.add(j); return j;
  });
  return { group, legs };
}

// a full paper shopping bag, hung from y = 0 (where the hand is) down to y = -BAG
export const BAG = 0.235;
export function bag(u, kind) {
  const paper = kind ? 0xc9965c : 0xd9ab6e, list = [];
  list.push([pillow(0.125, 0.14, 0.082, 0.22).translate(0, -BAG + 0.07, 0), paper]);
  list.push([pillow(0.129, 0.02, 0.086, 0.2).translate(0, -BAG + 0.136, 0), 0xb07f48]);
  for (const z of [-0.03, 0.03]) list.push([G.tube([[-0.034, -0.1, z], [-0.022, -0.035, z * 0.4], [0, 0.004, 0], [0.022, -0.035, z * 0.4], [0.034, -0.1, z]], 0.0055), 0x6e4524]);
  if (kind) {
    list.push([G.capsule(0.019, 0.12, 0.034, -0.075, 0, -0.3), 0xe0a24a]);
    for (let i = 0; i < 3; i++) list.push([G.tube([[-0.035, -0.11, 0], [-0.038 - i * 0.008, -0.05, 0], [-0.062 - i * 0.014, -0.012 - i * 0.022, (i - 1) * 0.02]], 0.0085), i ? 0x4f9a48 : 0x78b450]);
  } else {
    list.push([ball(0.028, -0.028, -0.085, 0.008), 0xd8422e], [ball(0.026, 0.03, -0.09, -0.008), 0xe8892c], [ball(0.022, 0.004, -0.078, 0.02), 0xd8422e]);
    for (let i = 0; i < 3; i++) list.push([ball(0.022, 0.012 + i * 0.016, -0.062 - i * 0.008, -0.012, 0.8, 1.4, 0.6), i % 2 ? 0x3f8a42 : 0x68a844]);
  }
  const m = still(u, list, 'bag', { roughness: 0.85 }); return m;
}

// a soft dark patch on the ground
export function shadow(u, w, d, a = 0.5) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: a }, fade: { value: 1 }, c: { value: new THREE.Color(0x0a050d) } },
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float a, fade; uniform vec3 c; varying vec2 q; void main(){ gl_FragColor = vec4(c, a * fade * (1.0 - smoothstep(0.25, 1.0, length(q)))); }' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, d * u).rotateX(-Math.PI / 2), mat); m.name = 'shadow'; m.renderOrder = 1;
  return m;
}

// an evening pavement: a low slab with a kerb and faint joints
export function pavement(u) {
  const list = [[pillow(1.28, 0.05, 0.86, 0.12).translate(0.79, -0.027, -0.04), 0xa59490], [pillow(1.28, 0.035, 0.05, 0.3).translate(0.79, -0.022, 0.4), 0xc0aea8]];
  for (let i = 1; i < 4; i++) list.push([G.cyl(0.0022, 0.0022, 0.78, 0.15 + i * 0.32, -0.0035, -0.06, Math.PI / 2, 0, 0, 6), 0x877876]);
  return still(u, list, 'pavement', { roughness: 0.95, glow: 0.18 });
}
