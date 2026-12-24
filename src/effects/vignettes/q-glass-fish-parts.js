// Props for q-glass-fish. Unit space (u = 1); the scene scales its root by u.
import * as THREE from 'three';
import { still, lathe, ball, pillow, lerp, clamp } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

// ---- glass: glows like honey when hot (heat 1), dark red (0.25), then clear with hard highlights (0) ----
const V = `attribute vec3 aDrop, aGlobe, aFish, nDrop, nGlobe, nFish; uniform vec3 w; uniform vec2 sag; varying vec3 n, e;
void main(){ vec3 p = aDrop * w.x + aGlobe * w.y + aFish * w.z; n = normalize(normalMatrix * (nDrop * w.x + nGlobe * w.y + nFish * w.z));
  float t = clamp(-p.x / .2, 0., 1.); p.yz += sag * t * t; vec4 m = modelViewMatrix * vec4(p, 1.); e = -m.xyz; gl_Position = projectionMatrix * m; }`;
const F = `uniform float heat, fade, ray, solid; uniform vec3 tint; varying vec3 n, e;
void main(){ vec3 N = normalize(n), E = normalize(e); if (dot(N, E) < 0.) N = -N; float f = 1. - clamp(dot(N, E), 0., 1.);
  vec3 R = reflect(-E, N);
  float s1 = pow(max(0., dot(R, normalize(vec3(-.5, .65, .55)))), 60.), s2 = pow(max(0., dot(R, normalize(vec3(.75, .15, .6)))), 130.);
  float band = smoothstep(.45, .6, R.y) * smoothstep(.85, .65, R.y), low = smoothstep(.02, .0, abs(R.y + .55) - .06);
  vec3 clear = tint * (.8 + .45 * f) + vec3(.35, .6, .75) * smoothstep(-.2, .9, N.y) * .45 + vec3(.75, .9, 1.) * (pow(f, 2.) * .75 + band * .3 + low * .25) + vec3(1.) * (s1 + s2 * .5) + ray * (vec3(1., .72, .25) * pow(max(0., -N.y), 1.5) * .8 + vec3(.15, .45, 1.) * pow(max(0., N.x), 2.) * .6);
  if (solid > .9) clear = tint * (.7 + .6 * (1. - f)) + vec3(.2, .45, .7) * pow(f, 2.) + vec3(s1 + s2 * .5);   // the blue thread keeps its colour
  float ca = clamp(mix(.3 + .65 * pow(f, 1.6), .95, solid) + band * .2 + low * .15 + s1 + s2 * .5, 0., 1.);
  vec3 red = vec3(.3, .018, .008) + vec3(.35, .05, 0.) * f, org = mix(vec3(1., .2, .005), vec3(1., .62, .09), pow(1. - f, 1.7));
  vec3 hot = mix(red, org, smoothstep(.3, .75, heat)) + vec3(.5, .4, .15) * pow(1. - f, 4.) * smoothstep(.75, 1., heat) + s1 * .5;
  float h = smoothstep(.02, .3, heat);
  gl_FragColor = vec4(mix(clear, hot, h), mix(ca, .97, h) * fade);
#include <colorspace_fragment>
}`;
export function glassMat(U, tint = 0x5f9fc0, solid = 0) {
  return new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, transparent: true, uniforms: { heat: U.heat, fade: U.fade, ray: U.ray, w: U.w, sag: U.sag, tint: { value: new THREE.Color(tint) }, solid: { value: solid } } });
}
// gives a geometry its three shapes (drop, globe, fish); a geometry without them is the same in all three
function shapes(fish, drop = fish, globe = drop) {
  for (const g of [fish, drop, globe]) g.computeVertexNormals();
  for (const [k, g] of [['Drop', drop], ['Globe', globe], ['Fish', fish]]) { fish.setAttribute('a' + k, g.attributes.position.clone()); fish.setAttribute('n' + k, g.attributes.normal.clone()); }
  return fish;
}

const PROF = [[0, 0.004], [0.03, 0.02], [0.14, 0.058], [0.36, 0.09], [0.56, 0.083], [0.76, 0.048], [0.9, 0.025], [1, 0.02]];
export function profile(t) {   // a smooth curve through PROF (no creases in the glass)
  let i = 0; while (i < PROF.length - 2 && t > PROF[i + 1][0]) i++;
  const [a, x] = PROF[i], [b, y] = PROF[i + 1], k = clamp((t - a) / (b - a)), d = b - a;
  const slope = (j) => { const p = PROF[Math.max(0, j - 1)], q = PROF[Math.min(PROF.length - 1, j + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); };
  return (2 * k ** 3 - 3 * k * k + 1) * x + (k ** 3 - 2 * k * k + k) * d * slope(i) + (-2 * k ** 3 + 3 * k * k) * y + (k ** 3 - k * k) * d * slope(i + 1);
}
export const LEN = 0.3;
function surface(fn, nu = 48, nv = 40) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv * Math.PI * 2));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
// origin: the end of the pipe (the fish's mouth); the body runs along -x
export function body() {
  const fish = surface((t, a) => [-t * LEN, Math.sin(a) * profile(t) * (t > 0.999 ? 0.3 : 1), Math.cos(a) * profile(t) * 0.62]);
  const drop = surface((t, a) => { const r = 0.064 * Math.sin(Math.PI * t) * (0.65 + 0.7 * t) + 0.012 * (1 - t); return [-0.07 * (1 - Math.cos(Math.PI * t)), Math.sin(a) * r, Math.cos(a) * r]; });
  const globe = surface((t, a) => { const r = 0.095 * Math.sin(Math.PI * t) + 0.014 * (1 - t); return [-0.095 * (1 - Math.cos(Math.PI * t)), Math.sin(a) * r, Math.cos(a) * r]; });
  return shapes(fish, drop, globe);
}
function flat(pts, depth = 0.01) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(...pts[i], ...pts[(i + 1) % pts.length]);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -depth / 2);
}
// fins: origin at the root on the body, so that scaling draws them out
export const dorsal = () => shapes(flat([[0.055, -0.015], [0.015, 0.085], [-0.085, 0.085], [-0.04, 0.035], [-0.065, -0.012]]));
export const belly = () => shapes(flat([[0.04, 0.012], [0.0, -0.06], [-0.07, -0.065], [-0.03, -0.025], [-0.04, 0.012]]));
export const side = () => shapes(flat([[0.012, 0.006], [-0.04, 0.012], [-0.08, -0.04], [-0.035, -0.035], [0, -0.012]], 0.005));
const TAIL = [[0.012, 0.022], [-0.05, 0.035], [-0.11, 0.115], [-0.09, 0.04], [-0.06, 0], [-0.09, -0.04], [-0.11, -0.115], [-0.05, -0.035], [0.012, -0.022]];
export function tail() {
  const fish = flat([...TAIL, [0.02, 0]], 0.012), straight = fish.clone(), P = fish.attributes.position, Q = straight.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const k = Math.max(0, -P.getX(i) / 0.11);
    Q.setXY(i, P.getX(i) * (1 + 0.4 * k), P.getY(i) * (1 - 0.75 * k)); P.setZ(i, P.getZ(i) + Math.sin(k * 2.6) * 0.022 * k);   // the same points: drawn out straight, then curling
  }
  return shapes(fish, straight, straight.clone());
}
// the blue thread laid round the body: a spiral that lies on it, then sinks in
export function thread(out, turns = 1.5, phase = 0, t0 = 0.22, t1 = 0.96) {
  const pts = [];
  for (let i = 0; i <= 120; i++) { const k = i / 120, t = lerp(t0, t1, k), a = phase + k * turns * Math.PI * 2, r = profile(t) * out + (out < 1 ? 0 : 0.004); pts.push(new THREE.Vector3(-t * LEN, Math.sin(a) * r, Math.cos(a) * r * 0.62)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0048, 8, false);
}
export function threads() {
  const a = shapes(thread(0.9)), over = thread(1.04); over.computeVertexNormals(); a.setAttribute('aDrop', over.attributes.position); a.setAttribute('nDrop', over.attributes.normal); return a;   // Drop = still lying on top
}
export function eye() {
  const g = new THREE.Group(); g.name = 'eye';
  const m = (geo, c, n) => still(1, [[geo, c]], n, { glow: 0.3, roughness: 0.15 });
  g.add(m(new THREE.TorusGeometry(0.017, 0.005, 10, 32), 0xbfe4f4, 'eye-ring'), m(ball(0.0125, 0, 0, 0, 1, 1, 0.6), 0x0a1830, 'eye-bead'), m(ball(0.0035, -0.004, 0.004, 0.008), 0xffffff, 'eye-glint'));
  return g;
}

// ---- tools and room ----
// the blow pipe: origin at the glass end, running along +x
export function pipe() {
  const S = 0x8a909c, list = [[G.cyl(0.016, 0.016, 0.8, 0.41, 0, 0, 0, 0, Math.PI / 2, 24), S], [G.cyl(0.013, 0.022, 0.05, 0.025, 0, 0, 0, 0, Math.PI / 2, 24), 0x5a5e68],
    [G.cyl(0.023, 0.023, 0.2, 0.55, 0, 0, 0, 0, Math.PI / 2, 24), 0x3a2418], [G.cyl(0.022, 0.014, 0.04, 0.82, 0, 0, 0, 0, Math.PI / 2, 24), 0xb08a40]];
  for (const x of [0.12, 0.45, 0.65]) list.push([G.cyl(0.0245, 0.0245, 0.012, x, 0, 0, 0, 0, Math.PI / 2, 24), 0xc09848]);
  return still(1, list, 'pipe', { glow: 0.14, roughness: 0.28 });
}
// pincers: origin at the tips, handles along +x
export function pincers() {
  const S = 0xa8b0bc, list = [];
  for (const a of [-1, 1]) list.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, a * 0.004, 0], [0.05, a * 0.012, 0], [0.11, a * 0.013, 0], [0.19, a * 0.022, 0], [0.27, a * 0.018, 0], [0.31, a * 0.005, 0]].map((p) => new THREE.Vector3(...p))), 40, 0.0075, 10), S]);
  list.push([ball(0.012, 0.31, 0, 0), S], [ball(0.012, 0.1, 0, 0, 1, 2.2, 1), 0x5a5e68]);
  return still(1, list, 'pincers', { glow: 0.16, roughness: 0.25 });
}
export function furnace() {
  const g = new THREE.Group(); g.name = 'furnace';
  const bricks = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bricks.push([pillow(0.072, 0.07, 0.07, 0.3).rotateZ(a).translate(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0), i % 3 ? 0x3a1c14 : 0x4a2418]); }
  bricks.push([new THREE.TorusGeometry(0.14, 0.016, 12, 48).translate(0, 0, 0.02), 0x1c1a1c]);
  const U = { ph: { value: 0 } };
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.145, 48), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ float T = ph * 6.2831853, r = length(q); float n = .5 + .25 * sin(q.x * 7. + sin(T * 4.) + q.y * 3.) + .25 * sin(q.y * 9. - T * 7. + sin(q.x * 5. + T * 3.));
      vec3 c = mix(vec3(1., .5, .08), vec3(.22, .02, 0.), smoothstep(.1, 1., r + .25 * n - .12)); gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}` })); mouth.name = 'mouth';
  g.add(mouth, still(1, bricks, 'bricks', { glow: 0.14 }));
  return { group: g, U };
}
export function bench() {
  const g = new THREE.Group(); g.name = 'bench';
  const top = still(1, [[pillow(0.98, 0.04, 0.46, 0.14).translate(0, -0.02, 0), 0x34221c]], 'table-top', { glow: 0.3, roughness: 0.3 }); top.rotation.x = 0.36; top.position.set(0.77, 0.2, 0.04);
  const legs = [];
  for (const x of [0.36, 1.18]) for (const z of [-0.1, 0.14]) legs.push([G.cyl(0.018, 0.022, 0.16, x, 0.08, z), 0x1c1210]);
  legs.push([pillow(1.1, 0.016, 0.54, 0.12).translate(0.8, -0.008, 0), 0x17141a]);
  g.add(top, still(1, legs, 'legs', { glow: 0.2 }));
  return { group: g, top };
}
// the play of light on the table: blue and gold ripples; lies in the table top's plane
export function caustic() {
  const U = { k: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.45).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, ph; varying vec2 q; void main(){ float T = ph * 6.2831853; vec2 p = q * vec2(8., 4.);
      p += .8 * vec2(sin(p.y * 1.3 + T * 3.), cos(p.x * 1.1 - T * 2.)); float a = sin(p.x + T * 2.) + sin(p.x * .5 + p.y * 1.4 - T * 3.) + sin(-p.x * .6 + p.y * 1.7 + T * 2.);
      float line = pow(max(0., 1. - abs(a) * .75), 3.), m = 1. - smoothstep(.35, 1., length(q));
      vec3 c = mix(vec3(.05, .35, 1.), vec3(1., .66, .12), smoothstep(-.4, .4, sin(q.x * 6. + q.y * 4. + T)));
      gl_FragColor = vec4(c * (line * 1.8 + .3) * m * k, 1.);
#include <colorspace_fragment>
}` }));
  m.name = 'caustic'; m.userData.flies = true; m.renderOrder = 2; return { mesh: m, U };
}
