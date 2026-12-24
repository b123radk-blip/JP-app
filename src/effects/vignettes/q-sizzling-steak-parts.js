// Props for q-sizzling-steak: the steak (crust shader, cut faces), grill pan, stove, board, tools, garnish, the dog. Unit space x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { solid, rbox, mat } from './scene-kit.js';

export const A = 0.29, B = 0.185, H = 0.13, P = 2.5;
const sp = (c, e) => Math.sign(c) * Math.abs(c) ** e;
const outline = (th) => { const k = 1 + 0.025 * Math.sin(3 * th + 1) + 0.012 * Math.sin(7 * th); return [A * sp(Math.cos(th), 2 / P) * k, B * sp(Math.sin(th), 2 / P) * k]; };
export function steakGeo(u) {
  const N = 80, prof = [[0, -1], [0.35, -1], [0.62, -1]];
  for (let i = 0; i <= 10; i++) { const f = -Math.PI / 2 + i / 10 * Math.PI; prof.push([0.82 + 0.18 * sp(Math.cos(f), 0.6), sp(Math.sin(f), 0.7)]); }
  prof.push([0.62, 1], [0.35, 1], [0, 1]);
  const pos = [], idx = [], M = prof.length;
  for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2, [x, z] = outline(th % (Math.PI * 2)); prof.forEach(([s, y]) => pos.push(x * s * u, (y * H / 2 + 0.004 * Math.sin(x * s * 50) * Math.sin(z * s * 60) * Math.abs(y)) * u, z * s * u)); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// c1: how far the browning has climbed from the first face, c2: from the second; lo..hi: the part that is left after cutting
export function steakMat(u) {
  const U = { c1: { value: 0 }, c2: { value: 0 }, lo: { value: -9 }, hi: { value: 9 }, fs: { value: 1 }, uU: { value: 1 / u } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.36, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vAt; uniform float c1, c2, lo, hi, fs;
      float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vAt; if (p.x < lo || p.x > hi) discard;
        float v = abs(n3(p * 17. + vec3(n3(p * 40.))) - .5), w = abs(n3(p * 31. + 7.) - .5);
        vec3 raw = mix(vec3(.36, .012, .018), vec3(.55, .045, .045), n3(p * 12.));
        raw = mix(raw, vec3(.86, .62, .55), max(smoothstep(.05, .012, v), .7 * smoothstep(.035, .01, w)));
        float n = n3(p * 26.), n2 = n3(p * 80.);
        vec3 br = mix(vec3(.13, .038, .008), vec3(.38, .14, .025), n * .8 + n2 * .3);
        float d1 = abs(fract((p.x * .85 + p.z) * 11.) - .5), d2 = abs(fract((p.x * .85 - p.z) * 11.) - .5);
        float bars = 1. - smoothstep(.09, .15, min(d1, d2));
        float yk = p.y / ${H.toFixed(3)} + .5;                  // 0 = the first face, 1 = the other
        float wob = (n3(p * 30.) - .5) * .12;
        float done1 = max(step(yk, .04) * min(1., c1 * 4.), smoothstep(.03, -.03, yk + wob - c1));
        float done2 = max(step(.96, yk) * min(1., c2 * 4.), smoothstep(.03, -.03, (1. - yk) + wob - c2));
        float face = step(yk, .1) * min(1., c1 * 4.) + step(.9, yk) * min(1., c2 * 4.);
        vec3 col = mix(raw, br, max(done1, done2));
        col = mix(col, vec3(.018, .006, .003), bars * face * .92);
        float fat = smoothstep(-.136, -.158, p.z * fs + .01 * sin(p.x * 37.));
        vec3 fc = mix(vec3(.82, .66, .48), vec3(.36, .17, .03), max(done1, done2) * (.55 + .45 * n));
        col = mix(col, fc, fat * (1. - bars * face * .6));
        diffuseColor.rgb = col; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * .28;');
  };
  m.customProgramCacheKey = () => 'q-steak'; m.userData.U = U; return m;
}
// the cut face at x = c: rose in the middle, a brown rim
export function cutFace(u, c) {
  const z = B * Math.max(0, 1 - Math.abs(c / A) ** P) ** (1 / P), N = 48, pos = [c * u, 0, 0], col = [], idx = [];
  const rings = [[0.55, 0xe2646c], [0.74, 0xd8626a], [0.88, 0xa9685a], [0.93, 0x5a2a14], [1, 0x3a1608]];
  const push = (hex) => { const k = new THREE.Color(hex); col.push(k.r, k.g, k.b); }; push(0xd85660);
  for (const [s, hex] of rings) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; pos.push(c * u, sp(Math.sin(a), 0.6) * H / 2 * s * u, sp(Math.cos(a), 0.6) * z * s * u); push(hex); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(0, 1 + i, 1 + j); for (let r = 0; r < rings.length - 1; r++) { const a = 1 + r * N, b = a + N; idx.push(a + i, b + i, a + j, a + j, b + i, b + j); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, side: THREE.DoubleSide }));
  m.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .3;'); };
  m.name = 'cut-face'; return m;
}
export function cutFaces(u, cs) {
  const ms = cs.map((c) => cutFace(u, c)), g = new THREE.BufferGeometry(), pos = [], col = [], nor = [], idx = []; let base = 0;
  for (const m of ms) { const a = m.geometry.attributes; pos.push(...a.position.array); col.push(...a.color.array); nor.push(...a.normal.array); for (const i of m.geometry.index.array) idx.push(i + base); base += a.position.count; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  ms[0].geometry = g; return ms[0];
}
export function seasoning(u) {
  const parts = [];
  for (let i = 0; i < 90; i++) {
    const a = (i * 0.7549) % 1 * Math.PI * 2, r = Math.sqrt((i * 0.5698) % 1) * 0.85, [x, z] = outline(a), y = (i % 2 ? 1 : -1) * (H / 2 + 0.003);
    parts.push([new THREE.SphereGeometry(0.0055, 6, 4).scale(1, 0.6, 1).translate(x * r, y, z * r), i % 3 === 0 ? 0xfff6e8 : i % 3 === 1 ? 0x1a100a : 0x3a2416]);
  }
  return still(u, parts, 'salt-pepper', { glow: 0.3 });
}
export function pan(u) {
  const iron = new THREE.MeshStandardMaterial({ color: 0x2b2a2e, roughness: 0.38, metalness: 0.5, emissive: 0x0e0b0b });
  const body = lathe([[0, -0.065], [0.36, -0.065], [0.395, -0.045], [0.425, 0.035], [0.415, 0.048], [0.395, 0.042], [0.37, -0.012], [0.34, -0.022], [0, -0.022]]).scale(1, 1, 0.74);
  const ridges = [];
  for (let i = -4; i <= 4; i++) { const z = i * 0.052, w = 0.66 * Math.sqrt(1 - (z / 0.27) ** 2); ridges.push(rbox(w, 0.026, 0.022, 0.01).translate(0, -0.013, z)); }
  const g = new THREE.Group(); g.name = 'pan'; const hd = new THREE.Group(); hd.rotation.y = 0.55; hd.scale.setScalar(0.92); g.add(hd);
  g.add(solid(u, iron, 'pan-body', body, ...ridges),
  );
  hd.add(solid(u, iron, 'handle', rbox(0.3, 0.035, 0.06, 0.015).rotateZ(0.12).translate(0.55, 0.045, 0), new THREE.TorusGeometry(0.028, 0.012, 8, 20).rotateX(Math.PI / 2).translate(0.72, 0.066, 0)));
  return g;
}
export function stove(u) {
  const g = still(u, [[rbox(1.06, 0.08, 0.6, 0.02).translate(0, 0.04, 0), 0x17161a], [ring(0.2, 0.028, 0, 0.09, 0), 0x45434a], [G.cyl(0.11, 0.13, 0.05, 0, 0.1, 0), 0x25242a],
    ...[0, 1, 2, 3].map((i) => [rbox(0.2, 0.03, 0.03, 0.01).translate(0.27, 0.15, 0).rotateY(i * Math.PI / 2 + 0.6), 0x111014]),
    ...[-0.36, -0.22].map((x) => [G.cyl(0.03, 0.033, 0.03, x, 0.04, 0.315, Math.PI / 2, 0, 0, 24), 0x8a8890])], 'stove', { glow: 0.12 });
  return g;
}
export function flames(u) {
  const geo = lathe([[0, 0], [0.017, 0.012], [0.02, 0.03], [0.012, 0.06], [0.004, 0.085], [0, 0.095]]).scale(u, u, u);
  const g = new THREE.Group(); g.name = 'flames';
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x2a70ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), 24);
  m.name = 'flame-ring'; m.userData.flies = true; g.add(m);
  const o = new THREE.Object3D();
  g.userData.set = (t) => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.position.set(Math.cos(a) * 0.22 * u, 0.095 * u, Math.sin(a) * 0.22 * u); o.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55); o.scale.set(1.2, 1 + 0.18 * Math.sin(t * Math.PI * 2 * 3 + i * 2.4), 1.2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return g;
}
export function board(u) {
  const g = new THREE.Group(); g.name = 'board';
  g.add(solid(u, mat.wood(u, 0x9a6434), 'board-top', rbox(0.96, 0.05, 0.56, 0.02).translate(0, -0.025, 0), new THREE.TorusGeometry(0.03, 0.012, 8, 20).rotateX(Math.PI / 2).translate(-0.44, 0.004, 0)));
  return g;
}
const steel = () => new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.26, metalness: 0.55, emissive: 0x30343c });
export function tongs(u) {                                       // tips at the origin, holding a thickness H; the grip at GRIP
  const g = new THREE.Group(), m = steel(); g.name = 'tongs';
  g.add(solid(u, m, 'tong-arms', ...[1, -1].flatMap((s) => [tube([[-0.05, s * 0.074, 0], [0.03, s * 0.08, 0], [0.16, s * 0.035, 0], [0.34, s * 0.025, 0], [0.44, 0.0, 0]], 0.011), rbox(0.08, 0.014, 0.06, 0.006).translate(-0.04, s * 0.072, 0)])));
  return g;
}
export function spoon(u) {                                       // bowl at the origin, handle up and to the right
  return solid(u, steel(), 'spoon', new THREE.SphereGeometry(0.055, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.2, 0.6, 1).translate(0, 0.014, 0), ring(0.055, 0.006, 0, 0.014, 0).scale(1.2, 1, 1),
    tube([[0.06, 0.014, 0], [0.12, 0.03, 0], [0.24, 0.02, 0], [0.4, 0, 0]], 0.013));
}
export function knife(u) {                                       // edge's middle at the origin, blade in z (toward the viewer), handle to the back
  const s = new THREE.Shape(); s.moveTo(0.25, 0); s.lineTo(-0.16, 0); s.quadraticCurveTo(-0.24, 0.02, -0.27, 0.12); s.lineTo(0.25, 0.12); s.closePath();
  const g = new THREE.Group(); g.name = 'knife';
  g.add(solid(u, steel(), 'blade', G.slab(s, 0.006, 0.003)), solid(u, mat.lacquer(0x2a1810), 'grip', rbox(0.2, 0.05, 0.035, 0.016).translate(0.345, 0.08, 0)));
  return g;
}
export function rosemary(u) {
  const parts = [[tube([[-0.14, 0.012, 0], [-0.04, 0.02, 0.012], [0.05, 0.022, 0], [0.13, 0.035, -0.012]], 0.006), 0x5a4a28]];
  for (let i = 0; i < 44; i++) { const f = i / 44, x = -0.12 + 0.25 * f, s = i % 2 ? 1 : -1; parts.push([new THREE.SphereGeometry(1, 7, 5).scale(0.005, 0.005, 0.028).translate(0, 0, s * 0.024).rotateX(-s * 0.3 * ((i * 0.57) % 1)).rotateY(s * 0.75).translate(x, 0.02 + 0.014 * f, 0.008 * Math.sin(f * 9)), i % 3 ? 0x3f7a3a : 0x5c9648]); }
  return still(u, parts, 'rosemary', { glow: 0.35 });
}
export function garlic(u) {
  return still(u, [0, 1].flatMap((i) => { const put = (g) => g.rotateY(i * 1.4 - 0.3).translate(i * 0.1, 0, -i * 0.04);
    return [[put(lathe([[0, 0], [0.032, 0.008], [0.04, 0.03], [0.03, 0.055], [0.012, 0.07], [0.003, 0.09], [0, 0.092]]).scale(1, 1, 0.75).rotateZ(1.2).translate(0.03, 0.03, 0)), 0xf2e2c4], [put(ball(0.018, 0.028, 0.032, 0, 0.6, 1, 0.7)), 0xb08858]]; }), 'garlic', { glow: 0.3 });
}
export function butter(u) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffd65a, emissive: 0x7a5a10, roughness: 0.25, clearcoat: 1 });
  return solid(u, m, 'butter', rbox(0.11, 0.05, 0.09, 0.016).translate(0, 0.025, 0));
}
