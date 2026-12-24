// Props for q-behind-the-curtain. All geometry in unit space (u = 1); the scene scales its root by u.
import * as THREE from 'three';
import { still, lathe, tube, ball, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const CUR = { xl: 0.335, W: 0.69, Wg: 0.17, hem: 0.066, top: 1.055, bx: 0.69 };
export const edgeX = (o) => CUR.xl + CUR.W + (CUR.Wg - CUR.W) * o;

// ---- the velvet curtain: one sheet, shaped and lit in its shader ----
const CV = `uniform float o, oL, br, ph; varying vec2 q; varying vec3 n; varying float bg, zz;
const float T = 6.2831853;
float g2(float a){ return exp(-a * a); }
vec4 at(float s, float h){
  float y = ${CUR.hem} + h * ${(CUR.top - CUR.hem).toFixed(3)};
  float oh = mix(o, oL, clamp(abs(y - .45) * 1.9, 0., 1.));
  float w = mix(${CUR.W}, ${CUR.Wg}, oh), x = ${CUR.xl} + s * w;
  float c = (1. - oh) * (1. - oh);
  float dx = x - ${CUR.bx};
  float head = .12 * g2(dx / .078) * g2(pow(abs(y - .79) / .12, 1.3));
  float body = .13 * exp(-pow(abs(dx) / (.15 + .012 * br), 4.)) * smoothstep(.8, .6, y) * smoothstep(.02, .42, y);
  float bul = c * (1. + .2 * br) * pow(pow(head, 3.) + pow(body, 3.), .333);
  float amp = (.02 + .032 * oh) * (.65 + .35 * (1. - h)) * max(.12, 1. - 8. * bul);
  float z = amp * sin(s * 6.5 * T + .9 * sin(s * 17.)) + .006 * (1. - h) * sin(ph * T * 2. + s * 9.) + bul;
  y += pow(1. - h, 6.) * .008 * sin(s * 6.5 * T + 1.5);
  return vec4(x, y, z, bul);
}
void main(){ q = uv; vec4 p = at(uv.x, uv.y);
  vec3 a = at(uv.x + .003, uv.y).xyz - at(uv.x - .003, uv.y).xyz, b = at(uv.x, uv.y + .006).xyz - at(uv.x, uv.y - .006).xyz;
  n = normalize(cross(a, b)); bg = p.w; zz = p.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p.xyz, 1.); }`;
const CF = `uniform vec3 base, hi, gold; uniform float o; varying vec2 q; varying vec3 n; varying float bg, zz;
void main(){ vec3 N = normalize(n); if (N.z < 0.) N = -N;
  float d = max(0., dot(N, normalize(vec3(.75, .2, .6)))), sheen = pow(1. - N.z, 1.6);
  vec3 col = base * (.12 + 1.05 * d * d) + hi * sheen * .55 * (.4 + .6 * smoothstep(-.6, .7, N.x)) + hi * bg * 4.2 * (.1 + .9 * d * d);
  col *= 1. - .45 * smoothstep(.0, .7, -N.x) * smoothstep(.0, .05, bg);
  col *= .8 + .28 * smoothstep(0., .35, q.y) * smoothstep(1.02, .55, q.y) + .12;
  float nap = fract(sin(dot(floor(q * vec2(230., 330.)), vec2(12.9, 78.2))) * 43758.5); col *= .94 + .1 * nap;
  float band = step(.022, q.y) * step(q.y, .044) + step(.056, q.y) * step(q.y, .063) + step(.978, q.x) ;
  col = mix(col, gold * (.25 + .9 * d + .4 * sheen), clamp(band, 0., 1.));
  gl_FragColor = vec4(col, 1.);
#include <colorspace_fragment>
}`;
export function curtain() {
  const U = { o: { value: 0 }, oL: { value: 0 }, br: { value: 0 }, ph: { value: 0 }, base: { value: new THREE.Color(0x86101e) }, hi: { value: new THREE.Color(0xc4283a) }, gold: { value: new THREE.Color(0xd9a842) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 180, 90), new THREE.ShaderMaterial({ uniforms: U, vertexShader: CV, fragmentShader: CF, side: THREE.DoubleSide }));
  m.name = 'curtain'; m.frustumCulled = false; return { mesh: m, U };
}

// a tube whose radius runs from r0 to r1 (beak, tail feather, coat sleeve)
export function taper(pts, r0, r1, seg = 20, sides = 12) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, sides, false), p = g.attributes.position, v = new THREE.Vector3(), m = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, m); const r = r0 + (r1 - r0) * i / seg; for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; v.fromBufferAttribute(p, k).sub(m).multiplyScalar(r).add(m); p.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
}

// ---- the coat stand with hat and coat (origin: its foot on the floor) ----
export function coatStand() {
  const W = 0x8a5a30, C = 0xb08a55, D = 0x8a693c, H = 0x5a3a26;
  const list = [[G.cyl(0.016, 0.02, 0.66, 0, 0.35, 0), W], [ball(0.026, 0, 0.69, 0), W]];
  for (const a of [-1, 1]) list.push([taper([[0, 0.14, 0], [a * 0.07, 0.07, 0], [a * 0.13, 0.008, 0.02]], 0.017, 0.012), W], [taper([[0, 0.62, 0], [a * 0.1, 0.63, 0.01], [a * 0.165, 0.69, 0.02]], 0.011, 0.007), W], [ball(0.012, a * 0.165, 0.69, 0.02), W]);
  list.push([lathe([[0.001, 0.2], [0.125, 0.205], [0.128, 0.22], [0.098, 0.36], [0.082, 0.44], [0.102, 0.54], [0.11, 0.585], [0.075, 0.625], [0.03, 0.645], [0.001, 0.648]], 0.55), C]);
  for (const a of [-1, 1]) list.push([taper([[a * 0.085, 0.595, 0], [a * 0.128, 0.5, 0.012], [a * 0.138, 0.34, 0.03]], 0.035, 0.026), C], [ball(0.027, a * 0.138, 0.338, 0.03, 1, 0.45, 1), D],
    [taper([[a * 0.012, 0.52, 0.07], [a * 0.05, 0.6, 0.064], [a * 0.028, 0.645, 0.04]], 0.008, 0.022), D]);
  list.push([G.torus(0.085, 0.011, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).scale(1, 1, 0.57).translate(0, 0.44, 0), H], [pillow(0.03, 0.026, 0.012, 0.3).translate(0.01, 0.44, 0.053), 0xd9a842]);
  for (const y of [0.5, 0.39, 0.32]) list.push([ball(0.009, 0.022, y, y > 0.45 ? 0.058 : y > 0.35 ? 0.057 : 0.063, 1, 1, 0.6), H]);
  const hat = [[lathe([[0.001, 0.058], [0.03, 0.06], [0.047, 0.048], [0.052, 0.004], [0.088, -0.002], [0.092, 0.006], [0.087, -0.01], [0.001, -0.008]]), H], [G.cyl(0.0525, 0.0535, 0.016, 0, 0.012, 0), 0x1c1210]];
  for (const [g, c] of hat) list.push([g.rotateX(0.3).rotateZ(-0.35).translate(0.172, 0.705, 0.035), c]);
  return still(1, list, 'coat-stand', { glow: 0.22 });
}

// ---- a big sleepy macaw; origin: its feet on the perch ----
export function parrot() {
  const BL = 0x1c7ee0, YE = 0xffc21c, DK = 0x1a1a22, g = new THREE.Group(); g.name = 'parrot';
  const body = still(1, [[ball(0.068, 0, 0.088, -0.004, 1, 1.38, 0.95), BL], [ball(0.058, 0, 0.078, 0.022, 0.95, 1.32, 0.8), YE],
    ...[-1, 1].flatMap((a) => [[ball(0.036, a * 0.06, 0.082, 0.004, 0.62, 1.9, 1.1).rotateZ(a * 0.1), 0x1261b8], [ball(0.016, a * 0.027, 0.004, 0.035, 1.1, 0.8, 1.7), 0x6a5a52],
      [taper([[a * 0.012, 0.03, -0.02], [a * 0.03 + 0.035, -0.07, 0.035], [a * 0.035 + 0.075, -0.17, 0.05]], 0.02, 0.004), a < 0 ? BL : 0x1261b8]])], 'parrot-body', { glow: 0.3 });
  const head = new THREE.Group(); head.name = 'parrot-head'; head.position.set(0, 0.19, 0.012);
  head.add(still(1, [[ball(0.057, 0, 0.022, 0), BL], [ball(0.04, 0, 0.05, 0.022, 1.05, 0.65, 0.9), 0x35b04a], ...[-1, 1].map((a) => [ball(0.028, a * 0.026, 0.02, 0.037, 1, 1.05, 0.7), 0xfaf4ea]),
    [taper([[0, 0.028, 0.045], [0, 0.026, 0.083], [0, 0.002, 0.093], [0, -0.022, 0.078]], 0.022, 0.002), DK], [taper([[0, -0.002, 0.045], [0, -0.022, 0.065], [0, -0.016, 0.074]], 0.014, 0.003), DK], [ball(0.022, 0, -0.022, 0.035, 1, 0.8, 0.8), DK]], 'parrot-face', { glow: 0.3 }));
  const eyes = still(1, [-1, 1].flatMap((a) => [[ball(0.0095, a * 0.027, 0.027, 0.056), 0x120c08], [ball(0.0028, a * 0.027 + 0.003, 0.031, 0.065), 0xffffff]]), 'parrot-eyes');
  const lids = still(1, [-1, 1].flatMap((a) => [[ball(0.0108, a * 0.027, 0.028, 0.056), 0xd8d0c4], [tube([[a * 0.016, 0.026, 0.066], [a * 0.027, 0.022, 0.068], [a * 0.038, 0.026, 0.065]], 0.0022, 8), DK]]), 'parrot-lids');
  head.add(eyes, lids); g.add(body, head);
  return { group: g, body, head, open(k) { eyes.visible = k > 0.25; lids.visible = k <= 0.25; } };
}

export function shoes() {
  const list = [];
  for (const a of [-1, 1]) for (const [geo, c] of [[ball(0.034, 0, 0.026, 0.03, 0.95, 0.75, 1.7), 0x08080a], [ball(0.031, 0, 0.034, -0.02, 0.95, 1, 1.05), 0x08080a], [pillow(0.068, 0.012, 0.13, 0.4).translate(0, 0.006, 0.01), 0x2a1a10], [ball(0.007, -a * 0.008, 0.047, 0.062, 1.8, 0.5, 1.2), 0xdfe8ff]])
    list.push([geo.rotateY(a * 0.28).translate(a * 0.058, 0, 0), c]);
  return still(1, list, 'shoes', { glow: 0.06, roughness: 0.18 });
}

// ---- the room: wallpaper, window, pole, floor ----
const UV = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
function panel(w, h, U, frag, name) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: UV, fragmentShader: `uniform float fl, ph; varying vec2 q; void main(){ ${frag}\n#include <colorspace_fragment>\n}` }));
  m.name = name; return m;
}
export function room() {
  const U = { fl: { value: 0 }, ph: { value: 0 } }, g = new THREE.Group(); g.name = 'room';
  const wall = panel(1.24, 1.2, U, `float s = step(.5, fract(q.x * 16.)), l = exp(-pow(length((q - vec2(.86, .55)) * vec2(1.6, 1.2)), 2.) * 2.);
    vec3 c = mix(vec3(.006,.022,.022), vec3(.008,.03,.028), s) * (1. + 4. * l) + vec3(.05,.022,.0) * l;
    c = q.y < .2 ? vec3(.03,.013,.006) * (1. + 2. * l + step(.92, fract(q.x * 8.))) : c;
    gl_FragColor = vec4(c, smoothstep(0., .1, q.x) * smoothstep(1., .93, q.x) * smoothstep(1., .9, q.y));`, 'wall');
  wall.position.set(0.93, 0.6, -0.36);
  const pane = panel(0.48, 0.84, U, `vec3 c = mix(vec3(.02,.04,.1), vec3(.008,.014,.05), q.y) + vec3(.16,.22,.4) * fl * (.3 + q.y);
    float i = floor(q.x * 34.), r = fract(sin(i * 91.7) * 4375.5), drop = fract(q.y * 1.6 + ph * floor(9. + r * 6.) + r);
    c += vec3(.08,.12,.2) * smoothstep(.8, 1., drop) * step(.55, r) * step(.3, fract(q.x * 34.));
    c *= 1. - .6 * step(q.y, .17 + .06 * sin(q.x * 9.) + .025 * sin(q.x * 31.));
    gl_FragColor = vec4(c, 1.);`, 'pane');
  pane.position.set(0.71, 0.56, -0.3);
  const F = 0xbcb4a4, P = 0xc89a3c, frame = [];
  for (const x of [0.47, 0.71, 0.95]) frame.push([pillow(x === 0.71 ? 0.018 : 0.034, 0.87, 0.03, 0.25).translate(x, 0.56, -0.29), F]);
  for (const y of [0.135, 0.5, 0.75, 0.985]) frame.push([pillow(0.51, y === 0.5 || y === 0.75 ? 0.016 : 0.034, 0.032, 0.25).translate(0.71, y, -0.288), F]);
  frame.push([pillow(0.56, 0.028, 0.07, 0.3).translate(0.71, 0.115, -0.27), F]);
  frame.push([G.cyl(0.014, 0.014, 0.82, 0.715, 1.09, 0.0, 0, 0, Math.PI / 2), P]);
  for (const x of [0.3, 1.13]) frame.push([ball(0.028, x, 1.09, 0), P], [ball(0.014, x + (x < 0.7 ? -0.03 : 0.03), 1.09, 0), P]);
  // the gold cord and its tassel by the fixed edge
  frame.push([tube([[0.34, 1.08, 0.04], [0.318, 0.8, 0.07], [0.33, 0.5, 0.075], [0.318, 0.36, 0.075]], 0.008, 40), P], [ball(0.022, 0.318, 0.345, 0.075), P], [lathe([[0.001, 0], [0.038, 0.002], [0.03, 0.05], [0.014, 0.08], [0.001, 0.09]]).translate(0.318, 0.25, 0.075), P]);
  const floor = [[pillow(1.18, 0.02, 0.62, 0.12).translate(0.83, -0.012, -0.06), 0x4a2c1a], [pillow(0.8, 0.006, 0.34, 0.25).translate(0.74, 0.0, 0.02), 0x1f3a4a], [pillow(0.72, 0.006, 0.28, 0.25).translate(0.74, 0.002, 0.02), 0x6a5230]];
  const fl = still(1, floor, 'floor', { glow: 0.2 }); fl.rotation.x = 0.0;
  g.add(wall, pane, still(1, frame, 'window-frame', { glow: 0.14, roughness: 0.4 }), fl);
  return { group: g, U };
}

export function lampTable() {
  const P = 0xc89a3c, list = [[lathe([[0.001, 0.37], [0.115, 0.375], [0.118, 0.395], [0.001, 0.4]]), 0x6a3a1c], [G.cyl(0.014, 0.022, 0.36, 0, 0.19, 0), 0x6a3a1c],
    [lathe([[0.001, 0], [0.085, 0.004], [0.06, 0.025], [0.001, 0.03]]), 0x6a3a1c], [lathe([[0.001, 0.4], [0.035, 0.402], [0.05, 0.45], [0.032, 0.5], [0.009, 0.52], [0.008, 0.6], [0.001, 0.6]]), 0x2a6a6a], [G.torus(0.102, 0.005, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.545, 0), P]];
  const g = new THREE.Group(); g.name = 'lamp';
  const shade = new THREE.Mesh(new THREE.LatheGeometry([[0.102, 0.545], [0.056, 0.69]].map(([r, y]) => new THREE.Vector2(r, y)), 40), new THREE.MeshBasicMaterial({ color: 0xffcf82, side: THREE.DoubleSide })); shade.name = 'shade';
  g.add(still(1, list, 'lamp-table', { glow: 0.2, roughness: 0.4 }), shade); return g;
}

// candlestick: origin where the hand holds its stem
export function candle() {
  const P = 0xd6a844, g = new THREE.Group(); g.name = 'candlestick';
  g.add(still(1, [[lathe([[0.001, -0.075], [0.06, -0.07], [0.064, -0.058], [0.04, -0.062], [0.018, -0.05], [0.012, -0.03], [0.017, -0.012], [0.013, 0.02], [0.02, 0.05], [0.032, 0.056], [0.03, 0.064], [0.001, 0.064]]), P],
    [G.cyl(0.016, 0.017, 0.11, 0, 0.118, 0), 0xf6ecd4], [ball(0.008, 0.012, 0.155, 0.009, 0.8, 1.8, 0.8), 0xf6ecd4], [G.cyl(0.002, 0.002, 0.016, 0, 0.18, 0), 0x221208]], 'candle-body', { glow: 0.3, roughness: 0.35 }));
  const flame = new THREE.Mesh(lathe([[0.001, 0], [0.012, 0.012], [0.011, 0.028], [0.004, 0.047], [0.001, 0.058]], 1, 16), new THREE.MeshBasicMaterial({ color: 0xffd27a })); flame.name = 'flame'; flame.position.y = 0.184; g.add(flame);
  return { group: g, flame };
}
