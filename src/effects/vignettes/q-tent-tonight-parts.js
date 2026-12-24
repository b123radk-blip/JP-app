// Props of the night in the garden: the sky that turns from orange to night, the house with its lit door and bedroom
// window, the lawn, the canvas tent and the shadows on it, the cat, the hedgehog, the owl and a foot. All units of u.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { rbox as soft } from './scene-kit.js';
import { rand } from './timeline.js';

const at = (g, x, y, z) => g.translate(x, y, z);
const rbox = (w, h, d, r = 0.006) => soft(w, h, d, r, 1);
const idx = (g) => g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]);
const cone = (r, h, seg = 12) => new THREE.ConeGeometry(r, h, seg);
const shader = (uniforms, vert, frag, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: `varying vec2 q; void main(){ q = uv; ${vert} gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 q; ${Object.entries(uniforms).map(([k, v]) => `uniform ${v.value?.isColor ? 'vec3' : 'float'} ${k};`).join(' ')} void main(){ ${frag}\n#include <colorspace_fragment>\n}`, ...o });
const C = (c) => ({ value: new THREE.Color(c) });

// a soft-edged piece of sky: orange and rose at dusk, deep blue at night
export function sky(u) {
  const U = { n: { value: 0 }, a0: C(0xffa04a), a1: C(0x9a5a86), b0: C(0x27447e), b1: C(0x0b1438) };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 * u, 1.45 * u), shader(U, '', `vec3 c = mix(mix(a0, a1, smoothstep(.2, .85, q.y)), mix(b0, b1, smoothstep(.2, .85, q.y)), n);
    vec2 d = (q - vec2(.5, .42)) * vec2(2., 2.); float a = (1. - smoothstep(.62, 1.0, length(d))) * smoothstep(.1, .2, q.y); gl_FragColor = vec4(c, a);`, { transparent: true, depthWrite: false }));
  m.name = 'sky'; m.renderOrder = -2; m.userData.flies = true; m.set = (n) => { U.n.value = n; };
  return m;
}

export const WIN = { x: 1.145, y: 0.67, w: 0.47, h: 0.31 };
// the house: walls, roof and chimney, the open lit door, the window frame
export function house(u) {
  const g = new THREE.Group(); g.name = 'house';
  const Z = -0.33, wall = 0x6f6a78, list = [];
  list.push([at(rbox(0.53, 0.86, 0.04), 1.14, 0.43, Z - 0.04), wall]);
  const roof = new THREE.Shape([[-0.31, 0], [0.31, 0], [0, 0.2]].map((p) => new THREE.Vector2(...p)));
  list.push([idx(new THREE.ExtrudeGeometry(roof, { depth: 0.06, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })).translate(1.14, 0.86, Z - 0.05), 0x34394e]);
  for (const s of [-1, 1]) list.push([new THREE.BoxGeometry(0.385, 0.03, 0.11).rotateZ(-s * 0.573).translate(1.14 + s * 0.158, 0.965, Z - 0.015), 0x252a3e]);
  list.push([at(rbox(0.055, 0.13, 0.05), 1.29, 1.0, Z - 0.05), 0x5a4048]);
  // window frame, sill, shutters; door frame and step
  const { x, y, w, h } = WIN;
  for (const s of [-1, 1]) list.push([at(rbox(w + 0.04, 0.022, 0.05), x, y + s * (h / 2 + 0.008), Z), 0xf0e8d8], [at(rbox(0.022, h + 0.03, 0.05), x + s * (w / 2 + 0.008), y, Z), 0xf0e8d8]);
  list.push([at(rbox(w + 0.07, 0.022, 0.08), x, y - h / 2 - 0.025, Z + 0.01), 0x8a6a52]);
  for (const s of [-1, 1]) list.push([at(rbox(0.026, 0.48, 0.05), 1.05 + s * 0.12, 0.24, Z), 0xf0e8d8]);
  list.push([at(rbox(0.27, 0.026, 0.05), 1.05, 0.49, Z), 0xf0e8d8], [at(rbox(0.3, 0.025, 0.1), 1.05, 0.012, Z + 0.03), 0x8a8894]);
  g.add(still(u, list, 'house-shell', { glow: 0.14 }));
  const lit = (w2, h2, c, px, py, name) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w2 * u, h2 * u), new THREE.MeshBasicMaterial({ color: c })); m.position.set(px * u, py * u, (Z - 0.012) * u); m.name = name; g.add(m); return m; };
  lit(0.22, 0.47, 0xffc46a, 1.05, 0.245, 'door-light');
  lit(w, h, 0xd99a58, x, y, 'bedroom-wall');
  return g;
}
// two made beds in the window, seen from the side; y = 0 at the bedroom floor
export function beds(u) {
  const list = [];
  [[-0.112, -1, 0x3f7ab8], [0.108, 1, 0xc4464e]].forEach(([x, head, c]) => {
    list.push([at(rbox(0.018, 0.14, 0.04), x + head * 0.092, 0.07, 0), 0x6a4028], [at(rbox(0.018, 0.085, 0.04), x - head * 0.092, 0.042, 0), 0x6a4028]);
    list.push([at(rbox(0.175, 0.03, 0.04), x, 0.035, 0), 0x7a4c30], [at(rbox(0.17, 0.032, 0.045, 0.012), x, 0.064, 0.002), 0xfff8ee]);
    list.push([at(pillow(0.058, 0.04, 0.04, 0.6), x + head * 0.055, 0.095, 0.006), 0xffffff]);
    list.push([at(rbox(0.11, 0.045, 0.05, 0.012), x - head * 0.032, 0.064, 0.005), c], [at(rbox(0.018, 0.05, 0.054, 0.006), x + head * 0.02, 0.065, 0.005), 0xfff0dc]);
  });
  return still(u, list, 'beds', { glow: 0.3 });
}
export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat';
  const body = [[at(pillow(0.095, 0.05, 0.04, 0.85), 0, 0.045, 0), 0x2e2a30], [ball(0.028, 0.052, 0.078, 0.008), 0x2e2a30], [at(cone(0.01, 0.024), 0.038, 0.108, 0.008), 0x2e2a30], [at(cone(0.01, 0.024), 0.067, 0.108, 0.008), 0x2e2a30],
    [ball(0.0055, 0.046, 0.083, 0.034), 0xffd840], [ball(0.0055, 0.066, 0.083, 0.033), 0xffd840], [ball(0.012, 0.058, 0.068, 0.03, 1.2, 0.8, 0.7), 0xf4ece4], [tube([[-0.04, 0.05, 0], [-0.075, 0.065, 0], [-0.08, 0.11, 0], [-0.062, 0.125, 0]], 0.008, 16), 0x2e2a30]];
  g.add(still(u, body, 'cat-body', { glow: 0.2 }));
  const legs = still(u, [-0.03, -0.012, 0.018, 0.036].map((x, i) => [at(pillow(0.015, 0.036, 0.016, 0.6), x, 0.016, i % 2 ? 0.012 : -0.008), 0x2e2a30]), 'cat-legs');
  g.add(legs); g.userData.legs = legs;
  return g;
}

export function lawn(u) {
  const list = [[at(rbox(1.3, 0.04, 0.66), 0.79, -0.022, 0), 0x2f5a34]];
  for (let i = 0; i < 260; i++) { const h = 0.018 + 0.022 * rand(i); list.push([at(cone(0.005, h, 3), 0.15 + ((i * 0.7549) % 1) * 1.27, h / 2 - 0.004, -0.3 + ((i * 0.5698) % 1) * 0.62), i % 2 ? 0x3c7040 : 0x548a46]); }
  // a low hedge behind the tent
  for (let i = 0; i < 16; i++) list.push([ball(0.05 + 0.025 * rand(i, 2), 0.17 + i * 0.042, 0.035 + 0.02 * rand(i, 3), -0.29, 1, 1, 0.7, 10), i % 2 ? 0x25462e : 0x2e5636]);
  return still(u, list, 'lawn', { glow: 0.14 });
}

export const TENT = { x: 0.47, w: 0.54, h: 0.43, d: 0.2 };
// the canvas tent, ridge along x: the long side faces the viewer and lights up from inside
export function tent(u) {
  const g = new THREE.Group(); g.name = 'tent';
  const { w, h, d } = TENT, U = { lamp: { value: 0 }, night: { value: 0 }, day: C(0xc9a878), dark: C(0x3c4660), warm: C(0xffb648), hot: C(0xffe2a0) };
  const cloth = shader(U, '', `float r = length((q - vec2(.52, .12)) * vec2(1.25, 1.1)); vec3 c = mix(day, dark, night);
    c = mix(c, mix(warm * .82, hot, exp(-r * r * 5.)) * (1.05 - .4 * r), lamp);
    c *= .94 + .06 * sin(q.x * 160.) * sin(q.y * 130.); c *= 1. - .22 * smoothstep(.012, .0, abs(q.x - .5) - .002) - .12 * smoothstep(.035, .0, q.y); gl_FragColor = vec4(c, 1.);`, { side: THREE.DoubleSide });
  const panel = (front) => {
    const geo = new THREE.PlaneGeometry(1, 1, 24, 12), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const s = p.getX(i) + 0.5, t = p.getY(i) + 0.5, sag = Math.sin(Math.PI * s) * Math.sin(Math.PI * t), ww = w - 0.05 * t;
      p.setXYZ(i, (s - 0.5) * ww * u, (t * h - 0.018 * Math.sin(Math.PI * s) * t) * u, (front ? 1 : -1) * (d * (1 - t) - 0.012 * sag) * u); }
    const m = new THREE.Mesh(geo, cloth); m.name = front ? 'tent-front' : 'tent-back'; g.add(m);
  };
  panel(true); panel(false);
  const ends = new THREE.BufferGeometry(), v = [], uv = [];
  for (const s of [-1, 1]) { v.push(s * w / 2, 0, d, s * w / 2, 0, -d, s * (w / 2 - 0.025), h, 0); uv.push(0.1, 0, 0.9, 0, 0.5, 1); }
  ends.setAttribute('position', new THREE.Float32BufferAttribute(v.map((a) => a * u), 3)); ends.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const e = new THREE.Mesh(ends, cloth); e.name = 'tent-ends'; g.add(e);
  const wood = [];
  wood.push([tube([[-w / 2 - 0.02, h - 0.004, 0], [0, h - 0.016, 0], [w / 2 + 0.02, h - 0.004, 0]], 0.01, 16), 0x8a6440]);
  for (const s of [-1, 1]) { wood.push([tube([[s * w / 2, 0, 0], [s * (w / 2 - 0.022), h + 0.028, 0]], 0.009, 2), 0x8a6440]);
    wood.push([tube([[s * (w / 2 - 0.022), h, 0], [s * (w / 2 + 0.07), 0.005, 0.17]], 0.0028, 2), 0xd8ccb0], [at(cone(0.011, 0.04, 8), s * (w / 2 + 0.07), 0.018, 0.17), 0x8a6440]); }
  g.add(still(u, wood, 'poles-and-ropes', { glow: 0.2 }));
  g.userData = { lamp: U.lamp, night: U.night };
  return g;
}

// the shadows on the cloth, drawn in the plane of the front side: x across, y up the slope from the ground
export function shadows(u) {
  const material = new THREE.MeshBasicMaterial({ color: 0x4a1c06, transparent: true, opacity: 0, depthWrite: false });
  const mesh = (name, shapes) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapes, 16).scale(u, u, u), material); m.name = name; m.renderOrder = 3; return m; };
  const oval = (x, y, rx, ry, a = 0) => new THREE.Shape(new THREE.EllipseCurve(x, y, rx, ry, 0, Math.PI * 2, false, a).getPoints(32));
  const poly = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(...p))); return s; };
  const dad = mesh('shadow-father', [poly([[-0.085, 0], [-0.07, 0.09], [-0.025, 0.125], [0.03, 0.12], [0.068, 0.085], [0.078, 0], [-0.085, 0]]), oval(0.004, 0.172, 0.05, 0.056)]);
  const boy = mesh('shadow-boy', [poly([[-0.055, 0], [-0.045, 0.06], [-0.015, 0.082], [0.025, 0.078], [0.047, 0.05], [0.052, 0], [-0.055, 0]]), oval(0, 0.117, 0.041, 0.042)]);
  // a dog made with two hands: head and ears, and a lower jaw that barks
  const dog = new THREE.Group(); dog.name = 'shadow-dog';
  const head = poly([[-0.05, -0.052], [-0.055, 0], [-0.04, 0.034], [-0.012, 0.048], [0.02, 0.043], [0.044, 0.024], [0.092, 0.016], [0.104, 0.004], [0.096, -0.01], [0.02, -0.012], [0.004, -0.052], [-0.05, -0.052]]);
  head.holes.push(new THREE.Path(new THREE.EllipseCurve(0.012, 0.018, 0.008, 0.008, 0, Math.PI * 2, true, 0).getPoints(16)));
  dog.add(mesh('dog-head', [head, poly([[-0.04, 0.026], [-0.052, 0.075], [-0.036, 0.096], [-0.018, 0.072], [-0.01, 0.04], [-0.04, 0.026]])]));
  const jaw = mesh('dog-jaw', [poly([[0, 0], [0.04, -0.008], [0.082, -0.016], [0.074, -0.032], [0.03, -0.038], [-0.01, -0.03], [0, 0]])]); jaw.position.set(0.004 * u, -0.012 * u, 0); dog.add(jaw);
  const bird = new THREE.Group(); bird.name = 'shadow-bird';
  bird.add(mesh('bird-body', [oval(0, 0, 0.022, 0.036), oval(0.006, 0.042, 0.019, 0.017), poly([[0.022, 0.048], [0.05, 0.038], [0.022, 0.032], [0.022, 0.048]])]));
  const wing = (s) => { const m = mesh('bird-wing', [poly([[0, 0.012], [s * 0.04, 0.05], [s * 0.1, 0.062], [s * 0.14, 0.085], [s * 0.115, 0.05], [s * 0.135, 0.048], [s * 0.1, 0.025], [s * 0.115, 0.016], [s * 0.05, -0.012], [0, -0.014], [0, 0.012]])]); bird.add(m); return m; };
  const arm = (from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const s = new THREE.Shape([[nx * 0.022, ny * 0.022], [dx + nx * 0.015, dy + ny * 0.015], [dx - nx * 0.015, dy - ny * 0.015], [-nx * 0.022, -ny * 0.022]].map((p) => new THREE.Vector2(...p)));
    const m = mesh('shadow-arm', [s]); m.position.set(from[0] * u, from[1] * u, 0); return m; };
  const arms = [arm([-0.085, 0.09], [-0.03, 0.22]), arm([0.1, 0.075], [0.01, 0.235])];
  const g = new THREE.Group(); g.add(dad, boy, dog, bird, ...arms);
  return Object.assign(g, { userData: { material, dad, boy, dog, jaw, bird, arms, wings: [wing(-1), wing(1)] } });
}

export function hedgehog(u) {
  const list = [[ball(0.05, 0, 0.042, 0, 1.25, 0.82, 0.9), 0x5a4432], [ball(0.028, -0.058, 0.032, 0.01, 1.2, 0.85, 0.9), 0xd8b48c], [ball(0.008, -0.091, 0.033, 0.014), 0x181010], [ball(0.006, -0.066, 0.043, 0.033), 0x181010], [ball(0.01, -0.046, 0.058, 0.026), 0xb08a66]];
  for (let i = 0; i < 90; i++) { const a = ((i * 0.7549) % 1) * 6.283, b = 0.12 + ((i * 0.5698) % 1) * 1.4, n = new THREE.Vector3(Math.cos(a) * Math.cos(b) + 0.28, Math.sin(b), Math.sin(a) * Math.cos(b)).normalize();
    if (n.x < -0.5) continue;
    const s = cone(0.006, 0.032, 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n));
    list.push([s.translate(Math.cos(a) * Math.cos(b) * 0.062 + 0.006, 0.042 + Math.sin(b) * 0.041, Math.sin(a) * Math.cos(b) * 0.045), i % 3 ? 0x8a6a4a : 0xd8c4a0]); }
  for (const x of [-0.035, 0.03]) list.push([ball(0.012, x, 0.008, 0.028, 1.2, 0.7, 1), 0xc89a78]);
  return still(u, list, 'hedgehog', { glow: 0.3 });
}
export function owl(u) {
  const list = [[at(pillow(0.085, 0.115, 0.07, 0.85), 0, 0.058, 0), 0x8a6a4c], [ball(0.03, 0, 0.042, 0.022, 1, 1.25, 0.6), 0xd8c09a]];
  for (const s of [-1, 1]) list.push([ball(0.022, s * 0.019, 0.085, 0.028, 1, 1, 0.55), 0xe8d8b8], [ball(0.012, s * 0.018, 0.086, 0.043), 0xffc020], [ball(0.0055, s * 0.018, 0.086, 0.054), 0x100c08],
    [at(cone(0.012, 0.03, 8).rotateZ(-s * 0.45), s * 0.032, 0.118, 0), 0x6a4c34], [at(pillow(0.026, 0.07, 0.05, 0.8).rotateZ(s * 0.2), s * 0.04, 0.052, 0), 0x6a4c34], [ball(0.009, s * 0.017, 0.004, 0.02, 1, 0.6, 1.3), 0xd09030]);
  list.push([at(cone(0.008, 0.022, 8).rotateX(2.6), 0, 0.069, 0.045), 0xd09030]);
  return still(u, list, 'owl', { glow: 0.3 });
}
// a shin and a foot in a striped sock, lying out along +x, toes up
export function sockFoot(u) {
  const list = [], tube2 = (x, len, r, c) => list.push([new THREE.CylinderGeometry(r, r, len, 18).rotateZ(Math.PI / 2).translate(x + len / 2, 0.034, 0), c]);
  tube2(0, 0.085, 0.034, 0x4a78b8);
  for (let i = 0; i < 6; i++) tube2(0.085 + i * 0.016, 0.0165, 0.028, i % 2 ? 0xfff4e4 : 0xd8383e);
  list.push([ball(0.03, 0.184, 0.035, 0), 0xfff4e4], [at(pillow(0.048, 0.095, 0.056, 0.8).rotateZ(-0.2), 0.194, 0.064, 0), 0xd8383e], [ball(0.028, 0.205, 0.106, 0, 0.95, 0.9, 1), 0xfff4e4]);
  return still(u, list, 'sock-foot', { glow: 0.34 });
}

export const bunny = () => [[at(pillow(0.05, 0.065, 0.04, 0.85), 0, 0, 0), 0xf2d0d8], [ball(0.028, 0, 0.05, 0), 0xf6dce2], [at(pillow(0.015, 0.058, 0.012, 0.8).rotateZ(0.18), -0.015, 0.1, 0), 0xf6dce2], [at(pillow(0.015, 0.058, 0.012, 0.8).rotateZ(-0.3), 0.022, 0.097, 0), 0xf6dce2], [ball(0.004, -0.01, 0.054, 0.027), 0x201820], [ball(0.004, 0.01, 0.054, 0.027), 0x201820]];
export const carried = (u, extra = [], w = 0.15) => still(u, [[pillow(w, 0.085, 0.06, 0.55), 0xf4f2fa], ...extra], 'pillow', { glow: 0.3 });
