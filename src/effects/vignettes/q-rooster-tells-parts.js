// Props of the dawn valley: the rooster on his post, houses, mill, barn with cows, sleepers, hills, sky and the golden call.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';

const VERT = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const shade = (u, w, h, name, body, uniforms, o = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, transparent: true, depthWrite: false, ...o,
    fragmentShader: `varying vec2 q; ${Object.keys(uniforms).map((n) => `uniform float ${n};`).join(' ')} void main(){ ${body}\n#include <colorspace_fragment>\n}` }));
  m.name = name; return m;
};
// sky behind the hills: deep blue, a gold line along the ridge, then the sun (x0 = left edge, plan units)
export function sky(u) {
  const U = { day: { value: 0 } };
  const m = shade(u, 1.2, 1.1, 'sky', `vec2 p = vec2(q.x * 1.2 + .3, q.y * 1.1);
    float ridge = .5 + .06 * sin(p.x * 6.) + .03 * sin(p.x * 13. + 1.);
    vec3 c = mix(vec3(.05, .09, .22), vec3(.015, .025, .09), smoothstep(.45, 1.05, p.y));
    c = mix(c, mix(vec3(.95, .5, .2), vec3(.2, .36, .6), smoothstep(.45, 1.0, p.y)), day * .85);
    float line = exp(-pow((p.y - ridge - .035) / (.012 + .1 * day), 2.)) * smoothstep(1.3, .5, abs(p.x - .75));
    c += vec3(1., .66, .22) * line * (.85 - .3 * day);
    float d = length(p - vec2(.82, .46 + .3 * day));
    c = mix(c, vec3(1., .78, .34), (1. - smoothstep(.082, .09, d)) * smoothstep(0., .25, day));
    c += vec3(.9, .45, .12) * exp(-d * d * 30.) * day * .5;
    float a = smoothstep(0., .16, q.x) * smoothstep(1., .86, q.x) * smoothstep(1., .62, q.y) * smoothstep(0., .1, q.y);
    gl_FragColor = vec4(c, a);`, U);
  m.renderOrder = -3; return { mesh: m, set(d) { U.day.value = d; } };
}
// the call: warm arcs going out from the beak toward the village
export function call(u) {
  const U = { s: { value: 0 }, k: { value: 0 } };
  const m = shade(u, 2.2, 2.2, 'call', `vec2 p = (q - .5) * 2.2; float r = length(p), a = 0.;
    for (int i = 0; i < 6; i++) { float R = (s - float(i) * .55) * .4; if (R < 0.) continue;
      float x = (r - R) / (x0(r - R)); a += exp(-x * x) * smoothstep(0., .08, R) * (1. - smoothstep(.45, .9, R)); }
    float way = smoothstep(.2, .75, dot(p / max(r, .001), normalize(vec2(1., -.6))));
    gl_FragColor = vec4(1., .7, .24, clamp(a * way * k * .75, 0., .7));`, U, { blending: THREE.AdditiveBlending });
  m.material.fragmentShader = 'float x0(float d){ return d < 0. ? .035 : .009; }\n' + m.material.fragmentShader;
  m.renderOrder = 5; return { mesh: m, set(s, k) { U.s.value = s; U.k.value = k; m.visible = k > 0.01; } };
}

export const ground = (x, z) => 0.05 + Math.max(0, 0.1 - z) * 0.72 + 0.018 * Math.sin(x * 9 + z * 11);
export function valley(u, B) {
  const nx = 40, nz = 24, geo = new THREE.PlaneGeometry(1, 1, nx, nz), p = geo.attributes.position, col = [];
  const a = new THREE.Color(0x2c4a3c), b = new THREE.Color(0x1c3040), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const fx = p.getX(i) + 0.5, fz = p.getY(i) + 0.5, x = 0.36 + fx * 1.12, z = 0.2 - fz * 0.55, edge = Math.min(1, Math.min(fx, 1 - fx) * 7);
    const y = fz > 0.99 ? ground(x, z) : ground(x, z) * (0.3 + 0.7 * edge) - (fz < 0.01 ? 0.05 : 0);
    p.setXYZ(i, B.maxX + x * u, B.minY + y * u, z * u);
    c.copy(a).lerp(b, fz).multiplyScalar(0.9 + 0.2 * Math.sin(x * 23 + Math.sin(z * 31) * 2) * Math.sin(z * 40)); col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })); m.name = 'valley'; return m;
}
export function hills(u) {
  const make = (base, amp, ph, color, name) => {
    const s = new THREE.Shape(); s.moveTo(-0.56, 0.05);
    for (let i = 0; i <= 40; i++) { const x = -0.56 + i * 0.028, e = Math.min(1, Math.min(i, 40 - i) / 7); s.lineTo(x, 0.05 + (base - 0.05 + amp * Math.sin(x * 6 + ph) + amp * 0.4 * Math.sin(x * 15 + ph * 2)) * e); }
    s.lineTo(0.56, 0.05);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s).scale(u, u, u), new THREE.MeshBasicMaterial({ color })); m.name = name; return m;
  };
  return [make(0.52, 0.055, 1.2, 0x17284a, 'far-hill'), make(0.43, 0.04, 4, 0x122138, 'near-hill')];
}
// one house (origin at the ground, front +z): walls, a hipped-gable roof with eaves, chimney, door
export function house(u, w, wall, roof, name) {
  const s = new THREE.Shape(); s.moveTo(-w * 0.64, 0); s.lineTo(w * 0.64, 0); s.lineTo(0, w * 0.52); s.closePath();
  return still(u, [[G.slab(new THREE.Shape([[-0.5, 0], [0.5, 0], [0.5, 0.7], [0, 1.08], [-0.5, 0.7]].map((p) => new THREE.Vector2(p[0] * w, p[1] * w))), w * 0.6, 0.004).translate(0, 0, 0), wall],
    [new THREE.BoxGeometry(w * 0.66, w * 0.07, w * 0.78).rotateZ(0.65).translate(-w * 0.27, w * 0.9, 0), roof],
    [new THREE.BoxGeometry(w * 0.66, w * 0.07, w * 0.78).rotateZ(-0.65).translate(w * 0.27, w * 0.9, 0), roof],
    [G.cyl(w * 0.07, w * 0.07, w * 0.34, w * 0.27, w * 1.05, -w * 0.1), 0x3a3038],
    [new THREE.BoxGeometry(w * 0.18, w * 0.34, 0.006).translate(-w * 0.2, w * 0.17, w * 0.305), 0x2a2030]], name, { glow: 0.12 });
}
export function sleeper(u, cap) {          // a head in a nightcap, origin at the chin
  const g = new THREE.Group(); g.name = 'sleeper';
  g.add(still(u, [[ball(0.03, 0, 0.03, 0), 0xf0c29c], [ball(0.0042, -0.01, 0.034, 0.028), 0x251a1e], [ball(0.0042, 0.012, 0.034, 0.028), 0x251a1e], [ball(0.006, 0, 0.024, 0.029), 0xe0a080],
    [G.torus(0.028, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.05, 0), 0xf4f0e6],
    [tube([[0, 0.052, 0], [0.006, 0.078, 0], [0.028, 0.082, 0], [0.042, 0.062, 0]], 0.014), cap], [ball(0.022, 0, 0.056, -0.002, 1, 0.7, 1), cap], [ball(0.011, 0.045, 0.055, 0), 0xf4f0e6]], 'nightcap-head', { glow: 0.55 }));
  return g;
}
export function cow(u) {
  return still(u, [[ball(0.036, 0, 0, 0, 0.9, 1.1, 1), 0xe8e2d8], [ball(0.028, 0, -0.026, 0.02, 1.05, 0.75, 1), 0xe6a6a0], [ball(0.018, -0.02, 0.014, 0.022, 1, 1.2, 0.6), 0x2c2422],
    [ball(0.005, -0.016, 0.01, 0.038), 0x140e10], [ball(0.005, 0.016, 0.01, 0.038), 0x140e10], [ball(0.016, -0.045, 0.012, 0, 1.3, 0.6, 0.5), 0x3a2c28], [ball(0.016, 0.045, 0.012, 0, 1.3, 0.6, 0.5), 0x3a2c28],
    [tube([[-0.018, 0.035, 0], [-0.033, 0.048, 0], [-0.034, 0.064, 0]], 0.006), 0xd8c8a0], [tube([[0.018, 0.035, 0], [0.033, 0.048, 0], [0.034, 0.064, 0]], 0.006), 0xd8c8a0]], 'cow', { glow: 0.45 });
}
export function wheel(u) {
  const list = [[G.torus(0.078, 0.008, Math.PI * 2, 0, 0, 0), 0x8a6038], [G.torus(0.05, 0.005, Math.PI * 2, 0, 0, 0), 0x8a6038], [ball(0.014, 0, 0, 0.008), 0x50341c]];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; list.push([new THREE.BoxGeometry(0.082, 0.008, 0.008).translate(0.041, 0, 0).rotateZ(a), 0x6e4a2a], [new THREE.BoxGeometry(0.018, 0.03, 0.03).translate(0.086, 0, 0).rotateZ(a), 0xa87844]); }
  return still(u, list, 'mill-wheel', { glow: 0.35 });
}

// a flat tapered feather along a curve, width w, thin in z
function feather(pts, w) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), N = 18, M = 8, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = c.getPoint(t), d = c.getTangent(t), r = Math.max(0.0006, w * Math.sin(Math.PI * (0.1 + 0.9 * t)) ** 0.7), nx = -d.y, ny = d.x, l = Math.hypot(nx, ny) || 1;
    for (let j = 0; j < M; j++) { const th = (j / M) * Math.PI * 2, s = Math.cos(th) * r / l; pos.push(a.x + nx * s, a.y + ny * s, a.z + Math.sin(th) * r * 0.28); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M); idx.push(a, b, a + M, b, b + M, a + M); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
const idxd = (g) => { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); return g; };
const F = (pts, w) => idxd(feather(pts, w));
const COPPER = 0xc4531c, GOLD = 0xf0a030, DARK = 0x0f3c34, GREEN = 0x1c6a4e, RED = 0xd8241c;

// the rooster, facing +x, feet at the origin. Joints: neck (turns, stretches), jaw, wings, tail.
export function rooster(u) {
  const g = new THREE.Group(); g.name = 'rooster';
  const body = [[ball(0.1, -0.005, 0.17, 0, 1.28, 0.92, 0.85).rotateZ(0), 0x8e3414], [ball(0.075, 0.055, 0.185, 0, 1, 1.05, 0.9), 0x2a1a22], [ball(0.055, -0.09, 0.2, 0, 1.3, 0.9, 0.8), COPPER]];
  for (let i = 0; i < 16; i++) { const a = (i * 0.7549) % 1, b = (i * 0.5698) % 1, x = -0.12 + 0.11 * a, z = (b - 0.5) * 0.12; body.push([F([[x + 0.03, 0.245 - Math.abs(z) * 0.5, z], [x - 0.03, 0.235 - Math.abs(z) * 0.7, z * 1.3], [x - 0.07, 0.17, z * 1.5]], 0.011), i % 2 ? GOLD : COPPER]); }
  for (const s of [-1, 1]) {
    body.push([tube([[s * 0.008, 0.115, s * 0.04], [s * 0.012, 0.06, s * 0.038], [s * 0.01, 0.012, s * 0.038]], 0.011), 0xe8a820], [ball(0.033, 0.005, 0.11, s * 0.04, 1, 1.2, 0.9), 0x241820]);
    for (const [dx, dz] of [[0.045, -0.018], [0.052, 0.004], [0.045, 0.024], [-0.032, 0]]) body.push([tube([[s * 0.01, 0.014, s * 0.038], [s * 0.01 + dx * 0.6, 0.012, s * 0.038 + dz], [s * 0.01 + dx, -0.006, s * 0.038 + dz * 1.3]], 0.0065), 0xe8a820]);
  }
  g.add(still(u, body, 'rooster-body', { glow: 0.42, roughness: 0.5 }));

  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(-0.11 * u, 0.2 * u, 0); g.add(tail);
  const tf = [];
  for (let i = 0; i < 9; i++) { const k = i / 8, z = (((i * 0.7549) % 1) - 0.5) * 0.08, h = 0.25 - k * 0.15, back = 0.11 + 0.1 * Math.sin(Math.PI * (k * 0.8 + 0.1));
    tf.push([F([[0.015, 0, z * 0.3], [-0.035, h * 0.85, z], [-back, h, z * 1.4], [-back - 0.07, h * 0.45 - 0.02, z * 1.6], [-back - 0.07 + k * 0.02, -0.06 - 0.03 * (1 - k), z * 1.7]], 0.021 - k * 0.004), [DARK, GREEN, DARK, 0x16283c][i % 4]]); }
  tail.add(still(u, tf, 'sickle-feathers', { glow: 0.55, roughness: 0.35 }));

  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'wing'; w.position.set(0.045 * u, 0.215 * u, s * 0.085 * u); g.add(w);
    const list = [[ball(0.05, -0.045, -0.008, 0, 1.25, 0.72, 0.28), COPPER]];
    for (let i = 0; i < 7; i++) list.push([F([[-0.02 - i * 0.004, 0.012 - i * 0.012, s * 0.008], [-0.1, -0.008 - i * 0.012, s * 0.014], [-0.185 + i * 0.008, -0.035 - i * 0.01, s * 0.008]], 0.014), [DARK, GREEN, 0x7a2a10, DARK][i % 4]]);
    for (let i = 0; i < 5; i++) list.push([F([[0, 0.02 - i * 0.011, s * 0.016], [-0.05, 0.008 - i * 0.012, s * 0.022], [-0.105 + i * 0.006, -0.012 - i * 0.009, s * 0.018]], 0.011), i % 2 ? GOLD : COPPER]);
    w.add(still(u, list, 'wing-feathers', { glow: 0.45, roughness: 0.45 }));
    return w;
  });

  const neck = new THREE.Group(); neck.name = 'neck'; neck.rotation.order = 'YZX'; neck.position.set(0.075 * u, 0.215 * u, 0); g.add(neck);
  const nk = [[tube([[-0.015, -0.01, 0], [0.025, 0.06, 0], [0.04, 0.125, 0]], 0.036), COPPER], [ball(0.044, 0.048, 0.14, 0, 1.05, 1, 0.9), 0xd86a1c]];
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 * 3 + i * 0.1, row = Math.floor(i / 12), y = 0.125 - row * 0.038, x = 0.04 - row * 0.022, r = 0.032 + row * 0.008, c = Math.cos(a), s = Math.sin(a);
    nk.push([F([[x + c * r * 0.8, y + 0.01, s * r], [x + c * r * 1.2 - 0.012, y - 0.035, s * r * 1.2], [x + c * r * 1.15 - 0.03, y - 0.085, s * r * 1.25]], 0.0085), [GOLD, 0xe0781c, COPPER][i % 3]]); }
  for (let i = 0; i < 5; i++) nk.push([ball(0.017 - Math.abs(i - 2) * 0.002, 0.02 + i * 0.017, 0.188 + [0, 0.014, 0.02, 0.012, -0.004][i], 0, 0.85, 1.5, 0.42), RED]);
  nk.push([ball(0.015, 0.075, 0.098, 0.012, 0.75, 1.6, 0.5), RED], [ball(0.015, 0.075, 0.098, -0.012, 0.75, 1.6, 0.5), RED], [ball(0.019, 0.064, 0.14, 0.028, 1.1, 1, 0.5), RED], [ball(0.019, 0.064, 0.14, -0.028, 1.1, 1, 0.5), RED]);
  for (const s of [-1, 1]) nk.push([ball(0.0105, 0.064, 0.154, s * 0.038), 0xffb020], [ball(0.0058, 0.067, 0.154, s * 0.047), 0x120808], [ball(0.0022, 0.07, 0.157, s * 0.052), 0xffffff]);
  nk.push([tube([[0.075, 0.146, 0], [0.105, 0.145, 0], [0.128, 0.13, 0]], 0.008), 0xf0b830], [ball(0.016, 0.082, 0.144, 0, 1.2, 0.85, 1), 0xf0b830]);
  neck.add(still(u, nk, 'rooster-head', { glow: 0.45, roughness: 0.5 }));
  const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(0.075 * u, 0.133 * u, 0); neck.add(jaw);
  jaw.add(still(u, [[tube([[0, 0, 0], [0.022, -0.002, 0], [0.042, 0, 0]], 0.0058), 0xd8941c]], 'lower-beak', { glow: 0.45 }));
  return { group: g, neck, jaw, tail, wings };
}
