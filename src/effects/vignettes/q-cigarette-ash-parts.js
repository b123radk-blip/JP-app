// Props of q-cigarette-ash: dark table, heavy glass ashtray, the cigarette (paper, ember, ash), the potted plant, the
// window, and the smoke (one ribbon mesh drawn by its shader).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball } from './toy-people-kit.js';
import { rbox, solid, mat, glow } from './scene-kit.js';
import { rand } from './timeline.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

export function tabletop(u) {
  const g = new THREE.Group(); g.name = 'table';
  g.add(solid(u, mat.wood(u, 0x2f1a10, { gloss: 0.5, light: 0.1 }), 'table-wood', rbox(1.25, 0.05, 0.62, 0.014).translate(0, -0.025, 0), rbox(1.17, 0.07, 0.04, 0.008).translate(0, -0.08, 0.26)));
  return g;
}
// heavy glass: thick foot, rim with three rests
export function ashtray(u, R = 0.25) {
  const g = new THREE.Group(); g.name = 'ashtray';
  const geo = lathe([[0.001, 0.004], [R * 0.9, 0.004], [R * 0.97, 0.012], [R, 0.07], [R * 0.985, 0.084], [R * 0.93, 0.09], [R * 0.84, 0.087], [R * 0.8, 0.074], [R * 0.72, 0.032], [R * 0.62, 0.024], [0.001, 0.022]], 72);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); for (const at of [2.92, -0.9, 0.9]) { const d = Math.atan2(Math.sin(a - at), Math.cos(a - at)); if (p.getY(i) > 0.05) p.setY(i, p.getY(i) - 0.012 * Math.exp(-d * d * 60)); } }
  geo.computeVertexNormals();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fc4cc, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, emissive: 0x16333a, emissiveIntensity: 0.5 });
  const body = new THREE.Mesh(geo.scale(u, u, u), glass); body.name = 'ashtray-glass'; g.scale.y = 1.2; body.renderOrder = 2; g.add(body);
  const edge = new THREE.MeshBasicMaterial({ color: 0xbfe6ee, transparent: true, opacity: 0.55, depthWrite: false });
  g.add(solid(u, edge, 'ashtray-lights', G.torus(R * 0.985, 0.0028, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.075, 0), G.torus(R * 0.95, 0.0024, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.008, 0)));
  const flecks = [];
  for (let i = 0; i < 26; i++) { const a = rand(i, 1) * 6.28, r = Math.sqrt(rand(i, 2)) * 0.11; flecks.push([ball(0.006 + rand(i, 3) * 0.008, 0.06 + Math.cos(a) * r, 0.024, Math.sin(a) * r * 0.7, 1.4, 0.45, 1), [0x6d6a66, 0x8b8782, 0x4a4643][i % 3]]); }
  g.add(still(u, flecks, 'old-ash', { glow: 0.1 }));
  return g;
}
const R = 0.033;
const along = (geo) => geo.rotateZ(-Math.PI / 2);
const rod = (u, len, material, name) => { const m = new THREE.Mesh(along(new THREE.CylinderGeometry(R * u, R * u, 1, 28, 1, false)).translate(0.5, 0, 0), material); m.scale.x = len * u; m.name = name; return m; };
function ashMaterial(U) {
  return new THREE.ShaderMaterial({ uniforms: U, transparent: true,
    vertexShader: `uniform float bend, len, inv; varying vec3 vP, vN; void main(){ vec3 p = position; float s = clamp(p.x, 0., 1.);
      vP = vec3(p.x * len, p.y, p.z) * inv; float rough = 1. + .09 * sin(p.x * len * inv * 90. + atan(p.z, p.y) * 3.) * sin(atan(p.z, p.y) * 7. + p.x * len * inv * 31.);
      p.yz *= rough * (1. - .12 * s); p.x *= len; p.y -= bend * s * s; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float fade, hot, len; varying vec3 vP, vN;
    float h(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9, 78.2, 37.7))) * 43758.5); }
    void main(){ float n = h(vP * 90.) * .6 + h(vP * 230.) * .4; vec3 c = mix(vec3(.10,.095,.09), vec3(.55,.53,.5), n);
      c *= .55 + .6 * max(dot(normalize(vN), normalize(vec3(-.3,.8,.5))), 0.);
      c *= 1. - .6 * smoothstep(.55, 1., sin(vP.x * 210. + vP.y * 40.) * sin(vP.z * 60. + vP.x * 95.));
      c += vec3(.9,.22,.02) * hot * .6 * smoothstep(.016, .0, vP.x) * (.5 + n);
      gl_FragColor = vec4(c, fade);\n#include <colorspace_fragment>\n}` });
}
export function cigarette(u) {
  const g = new THREE.Group(); g.name = 'cigarette';
  const cork = [[along(new THREE.CylinderGeometry(R, R, 0.13, 32)).translate(0.065, 0, 0), 0xc8883c], [along(new THREE.CylinderGeometry(R * 1.015, R * 1.015, 0.006, 32)).translate(0.122, 0, 0), 0xe6c466], [along(new THREE.CylinderGeometry(R * 1.015, R * 1.015, 0.003, 32)).translate(0.11, 0, 0), 0xe6c466], [ball(R * 0.9, 0.003, 0, 0, 0.12, 1, 1), 0xe8d8b8]];
  for (let i = 0; i < 70; i++) { const a = rand(i, 4) * 6.28; cork.push([ball(0.0032, 0.006 + rand(i, 5) * 0.1, Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, 1.3, 0.6, 0.6), i % 2 ? 0x8a5620 : 0xe0ac62]); }
  g.add(still(u, cork, 'filter', { glow: 0.16 }));
  const paper = rod(u, 0.36, std({ color: 0xf4f0e8, roughness: 0.8, emissive: 0xf4f0e8, emissiveIntensity: 0.14 }), 'paper'); paper.position.x = 0.13 * u; g.add(paper);
  const char = rod(u, 0.012, std({ color: 0x2a1c14, roughness: 1 }), 'char-line'); char.scale.y = char.scale.z = 1.012; g.add(char);
  const U = { heat: { value: 1 }, ph: { value: 0 } };
  const ember = rod(u, 0.02, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float heat, ph; varying vec3 p; void main(){ float a = atan(p.z, p.y); float n = .5 + .5 * sin(a * 7. + p.x * 23. + sin(ph * 6.2831853 * 6.) * 2.) * sin(a * 3. - p.x * 11. + ph * 6.2831853 * 9.);
      vec3 c = mix(vec3(.55,.03,.0), vec3(1.,.42,.03), n); c = mix(vec3(.05,.035,.03) * (1. + n), c, heat); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }), 'ember');
  ember.scale.y = ember.scale.z = 1.02; g.add(ember);
  const halo = glow(u, { color: 0xff5a14, w: 0.12, power: 2.4 }); g.add(halo);
  const piece = (name) => { const V = { bend: { value: 0 }, len: { value: 0.03 * u }, fade: { value: 1 }, hot: { value: 1 }, inv: { value: 1 / u } };
    const geo = along(new THREE.CylinderGeometry(R * u * 0.98, R * u * 0.98, 1, 28, 24, false)).translate(0.5, 0, 0);
    const m = new THREE.Mesh(geo, ashMaterial(V)); m.name = name; m.frustumCulled = false; m.userData.u = V; return m; };
  const ash = piece('ash'), fallen = piece('fallen-ash'); g.add(ash, fallen);
  g.userData = { paper, char, ember, halo, ash, fallen, u: U }; return g;
}

// a leaf along +x from its stalk: pointed oval, folded along the midrib, tip curling down
function leafGeo(len, w) {
  const NX = 18, NY = 8, P = [], C = [], I = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) {
    const a = i / NX, b = j / NY * 2 - 1, half = w / 2 * Math.sin(Math.PI * Math.min(1, a * 0.93 + 0.02) ** 0.75) * (a > 0.97 ? 0.3 : 1);
    const x = 0.02 + a * len, y = -0.035 * a * a * len / 0.15 + Math.abs(b) * half * 0.35 + (b === 0 ? -0.002 : 0);
    P.push(x, y, b * half);
    const vein = j === NY / 2 || (Math.abs(((a * 6 - Math.abs(b) * 1.6) % 1 + 1) % 1 - 0.5) < 0.09 && Math.abs(b) < 0.8), k = vein ? 1.45 : 1 - 0.18 * Math.abs(b);
    C.push(k, k, k);
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j, b = a + NY + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const stalk = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(0.03, 0, 0)), 2, 0.006, 8);
  const all = new THREE.BufferGeometry();
  for (const n of ['position', 'normal']) all.setAttribute(n, new THREE.Float32BufferAttribute([...g.attributes[n].array, ...stalk.attributes[n].array], 3));
  all.setAttribute('color', new THREE.Float32BufferAttribute([...g.attributes.color.array, ...new Array(stalk.attributes.position.count * 3).fill(1.1)], 3));
  const base = g.attributes.position.count; all.setIndex([...g.index.array, ...Array.from(stalk.index.array, (i) => i + base)]); return all;
}
export function plant(u) {
  const g = new THREE.Group(); g.name = 'plant';
  g.add(still(u, [[lathe([[0.001, 0], [0.068, 0], [0.074, 0.008], [0.095, 0.13], [0.108, 0.133], [0.11, 0.163], [0.104, 0.17], [0.092, 0.168], [0.088, 0.145], [0.001, 0.145]], 48), 0xa9512c],
    [lathe([[0.001, 0.158], [0.05, 0.156], [0.09, 0.146]], 40), 0x2c1a10]], 'pot', { glow: 0.1 }));
  const stemMat = std({ color: 0x5b9a34, roughness: 0.7, emissive: 0x5b9a34, emissiveIntensity: 0.2 });
  const joints = [], leaves = []; let parent = g;
  [0.14, 0.13, 0.12].forEach((h, i) => {
    const j = new THREE.Group(); j.name = `stem-joint-${i}`; j.position.y = (i ? [0.14, 0.13][i - 1] : 0.15) * u; parent.add(j); joints.push(j); parent = j;
    j.add(solid(u, stemMat, 'stem', new THREE.CylinderGeometry(0.009 - i * 0.0015, 0.0105 - i * 0.0015, h, 14).translate(0, h / 2, 0), new THREE.SphereGeometry(0.0098 - i * 0.0015, 12, 10)));
  });
  // joint, height on it, turn round the stem, rise, length, width
  [[0, 0.075, 2.95, 0.3, 0.17, 0.095], [0, 0.11, 0.1, 0.35, 0.15, 0.085], [1, 0.035, -2.5, 0.45, 0.16, 0.09], [1, 0.08, -0.55, 0.5, 0.15, 0.082], [2, 0.02, 2.75, 0.55, 0.14, 0.078], [2, 0.06, 0.4, 0.62, 0.13, 0.072], [2, 0.12, 3.5, 0.9, 0.11, 0.06], [2, 0.12, -0.25, 0.85, 0.11, 0.06], [2, 0.12, -1.6, 1.15, 0.08, 0.045]].forEach(([j, y, turn, rise, len, w], i) => {
    const yaw = new THREE.Group(); yaw.name = 'leaf-turn'; yaw.position.y = y * u; yaw.rotation.y = turn; joints[j].add(yaw);
    const pivot = new THREE.Group(); pivot.name = 'leaf-pivot'; yaw.add(pivot);
    const m = std({ color: 0x4fb032, roughness: 0.55, side: THREE.DoubleSide, vertexColors: true, emissive: 0x4fb032, emissiveIntensity: 0.16 });
    const leaf = new THREE.Mesh(leafGeo(len, w).scale(u, u, u), m); leaf.name = 'leaf'; leaf.rotation.x = Math.sin(turn) * 0.0 + (i % 2 ? 0.5 : 0.7); pivot.add(leaf);
    leaves.push({ pivot, leaf, rise });
  });
  g.userData = { joints, leaves, stemMat }; return g;
}

export function casement(u) {
  const g = new THREE.Group(); g.name = 'window';
  const U = { open: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(0.3 * u, 0.56 * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float open; varying vec2 q; void main(){ vec3 shut = vec3(.006,.011,.022), air = mix(vec3(.30,.55,.55), vec3(.12,.27,.55), q.y);
      air += vec3(.2,.25,.22) * exp(-dot(q - vec2(.6,.3), q - vec2(.6,.3)) * 9.); gl_FragColor = vec4(mix(shut, air, open), 1.);\n#include <colorspace_fragment>\n}` }));
  sky.name = 'window-sky'; g.add(sky);
  const wood = mat.wood(u, 0x2a1c16, { along: 'y', light: 0.2 });
  g.add(solid(u, wood, 'window-frame', rbox(0.03, 0.62, 0.035, 0.006).translate(-0.165, 0, 0.01), rbox(0.03, 0.62, 0.035, 0.006).translate(0.165, 0, 0.01), rbox(0.36, 0.03, 0.035, 0.006).translate(0, 0.295, 0.01), rbox(0.38, 0.035, 0.07, 0.008).translate(0, -0.297, 0.03)));
  const sashes = [-1, 1].map((s) => { const h = new THREE.Group(); h.name = 'sash'; h.position.set(s * 0.15 * u, 0, 0.025 * u);
    h.add(solid(u, wood, 'sash-bars', ...[0.008, 0.142].map((x) => rbox(0.016, 0.56, 0.016, 0.004).translate(-s * x, 0, 0)), ...[0.272, 0.03, -0.272].map((y) => rbox(0.15, 0.016, 0.016, 0.004).translate(-s * 0.075, y, 0)))); g.add(h); return h; });
  g.userData = { u: U, sashes }; return g;
}

// the smoke: one fine thread from the ember, breaking into curls, then round the plant like a scarf
export function smoke(u) {
  const N = 220, P = [], I = [];
  for (let k = 0; k < 4; k++) for (let i = 0; i <= N; i++) { for (const side of [-1, 1]) P.push(i / N, side, k); if (i < N) { const a = k * (N + 1) * 2 + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const U = { E: { value: new THREE.Vector3() }, C: { value: new THREE.Vector3() }, u: { value: u }, ph: { value: 0 }, reach: { value: 0.4 }, from: { value: 0 }, wind: { value: 0 }, k: { value: 1 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 E, C; uniform float u, ph, wind; varying float s, e, st, flat_; const float T = 6.2831853;
    vec3 way(float t, float n){
      vec3 p;
      vec3 A = E + vec3(0., .26, 0.) * u, B = C + vec3(-.2, .08, .02) * u;
      if (t < .26) p = E + vec3(0., t, 0.) * u;
      else if (t < .52) { float a = (t - .26) / .26, b = 1. - a; p = b*b*b * A + 3.*b*b*a * (A + vec3(0., .2, 0.) * u) + 3.*b*a*a * (B + vec3(-.02, .2, -.04) * u) + a*a*a * B; }
      else { float a = (t - .52) / .48, q = 3.14159 + a * 15.7; float r = .13 + .05 * sin(a * 3.14159); p = C + vec3(cos(q) * r, .2 - .34 * a - sin(q) * .045 + .45 * smoothstep(.8, 1., a) * .3, -sin(q) * r * .7) * u; p = mix(B, p, smoothstep(0., .08, a)); }
      float c = smoothstep(.13, .42, t), w = ph * T;
      p += vec3(sin(t * 34. - w * 9. + n * 2.1) * .026 + sin(t * 71. - w * 17. + n * 5.) * .011, sin(t * 43. - w * 11. + n * 3.7) * .02, cos(t * 29. - w * 8. + n) * .025) * c * u * (1. + n * .35);
      p += vec3(.012 * n * c, .006 * n * c, 0.) * u * sin(t * 13. - w * 5. + n);
      p += vec3(-.75 - .1 * n, .3 + .06 * n, 0.) * u * wind * wind * (.3 + t);
      return p; }
    void main(){ s = position.x; e = position.y; st = position.z; vec3 a = way(s, st), b = way(s + .004, st); vec3 d = normalize(b - a + vec3(1e-6)); flat_ = smoothstep(.15, .65, length(d.xy));
      vec3 side = normalize(vec3(-d.y, d.x, 0.) + vec3(1e-6)); float w = (.0038 + .013 * smoothstep(.15, .7, s) * (1. + .4 * st)) * u;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(a + side * w * e, 1.); }`,
    fragmentShader: `uniform float reach, from, k, ph; varying float s, e, st, flat_; void main(){
      float a = flat_ * pow(max(0., 1. - e * e), 1.6) * smoothstep(0., .012, s) * (1. - smoothstep(reach - .16, reach, s)) * smoothstep(from - .1, from + .02, s + .02) * (1. - smoothstep(.86, 1., s));
      float core = st < .5 ? 1. : .0;
      a *= mix(.13, mix(.95, .36, smoothstep(.12, .55, s)), core);
      a *= .72 + .28 * sin(s * 52. - ph * 6.2831853 * 13. + st * 2. + e * 2.);
      if (st > .5) a *= smoothstep(.2, .45, s);
      gl_FragColor = vec4(mix(vec3(.30,.52,1.), vec3(.55,.65,.85), smoothstep(.3, .9, s)), a * k);\n#include <colorspace_fragment>\n}` }));
  m.name = 'smoke'; m.frustumCulled = false; m.renderOrder = 5; m.userData = { u: U, flies: true }; return m;
}
