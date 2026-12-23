// Ready-made parts for scenes, so that nobody writes them again: light, mist, steam, shadows, materials, table, room, and
// how to join parts and fade things. All lengths x u. Every sheet has .set(k, phase): strength 0..1, phase 0..1 over the loop.
//   glow(u, { color, w, h })  shadow(u, { w, d })  mist(u, { color, w, h })  steam(u, { w, h, n })  beam(u, { len, r0, r1, color })
//   mat.wood(u, color, { along: 'x' })  mat.plaster(u, c)  mat.cloth(u, c)  mat.stone(u, c)  mat.metal(c)  mat.china(c)  mat.lacquer(c)  mat.glass(c)
//   rbox(w, h, d, r) a box with rounded edges;  solid(u, material, 'name', geometry, geometry ...)   geometries in unit space (u = 1) -> ONE mesh
//   table(u, { w, d, h, color })  top at y = h, standing on y = 0;   room(u, { w, h, d, wall, floor })  back wall + floor, open in front
//   joined(group)  meshes of one material become one mesh;   const f = fader(obj); f(k)  fades everything in obj
import * as THREE from 'three';
import { merge } from '../pieces/shape-kit.js';

// ---- soft sheets ----
const VERT = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
function sheet(geo, name, color, body, { add = true, order = 2, more = '' } = {}) {
  const U = { c: { value: new THREE.Color(color) }, k: { value: 1 }, ph: { value: 0 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: U, vertexShader: VERT,
    fragmentShader: `uniform vec3 c; uniform float k, ph; varying vec2 q; const float T = 6.2831853; ${more} void main(){ float a = 0.; ${body} gl_FragColor = vec4(c, clamp(a * k, 0., 1.));\n#include <colorspace_fragment>\n}` }));
  m.name = name; m.renderOrder = order; m.userData.flies = true;
  m.set = (k, phase = 0) => { U.k.value = k; U.ph.value = phase; m.visible = k > 0.003; return m; };
  return m;
}
const plane = (u, w, h) => new THREE.PlaneGeometry(w * u, h * u);
export const glow = (u, { color = 0xffd9a0, w = 0.5, h = w, power = 2 } = {}) =>
  sheet(plane(u, w, h), 'glow', color, `a = pow(max(0., 1. - length(q - .5) * 2.), ${power.toFixed(2)});`, { order: 3 });
export const shadow = (u, { w = 0.4, d = w * 0.6, color = 0x0a0608 } = {}) =>
  sheet(plane(u, w, d).rotateX(-Math.PI / 2), 'shadow', color, 'a = .55 * (1. - smoothstep(.2, 1., length(q - .5) * 2.));', { add: false, order: 1 });
export const mist = (u, { color = 0x9fb4cc, w = 1.2, h = 0.3, seed = 1 } = {}) =>
  sheet(plane(u, w, h), 'mist', color, `float A = T * ph, s = ${(seed * 1.7).toFixed(2)}; a = .55 + .25 * sin(q.x * 11. + s + sin(A) * 1.6 + q.y * 4.) + .2 * sin(q.x * 23. - q.y * 9. + cos(A) * 1.8 + s * 3.);
    a = max(a, 0.) * .6 * smoothstep(0., .3, q.x) * smoothstep(1., .7, q.x) * smoothstep(0., .35, q.y) * smoothstep(1., .35, q.y);`);
export const steam = (u, { w = 0.14, h = 0.28, n = 1, color = 0xfff6ea } = {}) =>
  sheet(plane(u, w, h).translate(0, h / 2 * u, 0), 'steam', color, `float y = q.y, x = q.x * ${n.toFixed(1)}, id = floor(x), p = ph * T;
    for (int j = -1; j <= 1; j++) { float i = id + float(j); if (i < 0. || i > ${(n - 1).toFixed(1)}) continue; float s = i * 2.4;
      for (int m = 0; m < 2; m++) { float z = s + float(m) * 2.1, X = i + .5 + (.05 + .3 * y) * sin(y * 5. - p * 5. + z) + .12 * y * sin(y * 11. - p * 8. + z * 1.7), d = (x - X) / (.05 + .2 * y); a += exp(-d * d) * (.55 + .45 * sin(y * 7. - p * 6. + z * 3.)); } }
    a *= .3 * smoothstep(0., .12, y) * pow(1. - y, 1.4) * smoothstep(0., .06, q.x) * smoothstep(1., .94, q.x);`, { order: 4 });
// an open cone of light along +x (turn it): narrow end at the origin
export function beam(u, { len = 0.6, r0 = 0.015, r1 = 0.15, color = 0xffe6b0 } = {}) {
  const m = sheet(new THREE.CylinderGeometry(r1 * u, r0 * u, len * u, 28, 12, true).rotateZ(-Math.PI / 2).translate(len / 2 * u, 0, 0), 'beam', color, 'float f = 1. - abs(q.x * 2. - 1.); a = .24 * pow(max(0., 1. - q.y), 1.1) * smoothstep(0., .04, q.y) * (.35 + .65 * f);', { order: 3 });
  return m;
}

// ---- materials (the grain is computed from the place on the thing: no uv needed) ----
const NOISE = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const GRAIN = {
  wood: 'vec3 g = vec3(p.x * 1.6, p.y * 9., p.z * 9.); float r = .5 + .5 * sin(p.y * 46. + p.z * 38. + n3(g) * 7. + n3(p * 3.) * 5.), f = n3(vec3(p.x * 9., p.y * 210., p.z * 210.)); tint = mix(1.12, .62, r * .55 + f * .4);',
  plaster: 'tint = .93 + .12 * n3(p * 9.) + .06 * (n3(p * 60.) - .5);',
  cloth: 'tint = .92 + .1 * n3(p * 12.) + .07 * sin(p.x * 420.) * sin((p.y + p.z) * 420.);',
  stone: 'tint = .74 + .3 * n3(p * 7.) + .2 * n3(p * 40.);',
};
function grained(kind, u, color, { along = 'x', gloss = 0.42, light = 0.14 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1 - gloss, metalness: 0, emissive: color, emissiveIntensity: light });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; float tint = 1.; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 p = vAt.${{ x: 'xyz', y: 'yxz', z: 'zyx' }[along]}; ${GRAIN[kind]} } diffuseColor.rgb *= tint;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= tint;');
  };
  m.customProgramCacheKey = () => `kit-${kind}-${along}`; return m;
}
const smooth = (color, o) => new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.12, ...o });
export const mat = {
  wood: (u, color = 0x7a4a28, o) => grained('wood', u, color, o),
  plaster: (u, color = 0xd8cbb4, o) => grained('plaster', u, color, { gloss: 0.05, ...o }),
  cloth: (u, color = 0x4a6a8a, o) => grained('cloth', u, color, { gloss: 0.1, ...o }),
  stone: (u, color = 0x7a7a80, o) => grained('stone', u, color, { gloss: 0.2, ...o }),
  metal: (color = 0xb8923e) => smooth(color, { roughness: 0.32, metalness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  china: (color = 0xf4f0e8) => smooth(color, { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
  lacquer: (color = 0x7a1f1a) => smooth(color, { roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }),
  glass: (color = 0xcfe4ee, opacity = 0.22) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.06, clearcoat: 1, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
};

// ---- building ----
// a box with evenly rounded edges of radius r and clean, flat faces
export function rbox(w, h, d, r = 0.008, s = 3) {
  const n = 2 * s + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2], R = Math.min(r, ...H), v = [0, 0, 0], c = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    [p.getX(i), p.getY(i), p.getZ(i)].forEach((x, a) => { const k = Math.round((x + 0.5) * n), e = k <= s ? -R + R * Math.tan(k / s * Math.PI / 4) * 1 : R * (1 - Math.tan((n - k) / s * Math.PI / 4)); c[a] = k <= s ? R - H[a] : H[a] - R; v[a] = k <= s ? e : e; });
    const l = Math.hypot(...v) || 1; p.setXYZ(i, ...c.map((x, a) => x + v[a] / l * R)); N.setXYZ(i, ...v.map((x) => x / l));
  }
  g.computeBoundingSphere(); return g;
}
export function solid(u, material, name, ...geos) {
  const m = new THREE.Mesh((geos.length > 1 ? merge(geos.map((g) => g.index ? g : withIndex(g))) : geos[0].clone()).scale(u, u, u), material);
  m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); m.name = name; return m;
}
const withIndex = (g) => g.setIndex([...Array(g.attributes.position.count).keys()]);

export function table(u, { w = 1.1, d = 0.5, h = 0.3, color = 0x7a4a28, thick = 0.035, legs = true } = {}) {
  const g = new THREE.Group(), m = mat.wood(u, color), x = w / 2 - 0.05, z = d / 2 - 0.05; g.name = 'table';
  g.add(solid(u, m, 'table-top', rbox(w, thick, d, 0.01).translate(0, h - thick / 2, 0)));
  if (legs && h > 0.1) g.add(solid(u, mat.wood(u, color, { along: 'y' }), 'table-legs', ...[[x, z], [-x, z], [x, -z], [-x, -z]].map(([a, b]) => rbox(0.045, h - thick, 0.045, 0.008).translate(a, (h - thick) / 2, b)),
    rbox(w - 0.12, 0.05, 0.02, 0.004).translate(0, h - thick - 0.025, z)));
  return g;
}
export function room(u, { w = 1.25, h = 0.9, d = 0.5, wall = 0xd8cbb4, floor = 0x8a5a34, skirting = 0xf0e8da } = {}) {
  const g = new THREE.Group(); g.name = 'room';
  g.add(solid(u, mat.plaster(u, wall), 'wall', rbox(w, h, 0.02, 0.006).translate(0, h / 2, -d / 2)), solid(u, mat.wood(u, floor), 'floor', rbox(w, 0.03, d, 0.006).translate(0, -0.015, 0)),
    solid(u, mat.china(skirting), 'skirting', rbox(w - 0.01, 0.04, 0.012, 0.003).translate(0, 0.02, -d / 2 + 0.015)));
  return g;
}

export function joined(g) {
  const by = new Map(); for (const m of [...g.children]) if (m.isMesh && !m.isSkinnedMesh && !m.children.length) { m.updateMatrix(); by.set(m.material, [...(by.get(m.material) ?? []), m]); }
  for (const [material, list] of by) {
    if (list.length < 2) continue;
    const geos = list.map((m) => { const x = m.geometry.clone().applyMatrix4(m.matrix); return x.index ? x : withIndex(x); }), names = Object.keys(geos[0].attributes).filter((n) => geos.every((x) => x.attributes[n])), geo = new THREE.BufferGeometry(), idx = [];
    let base = 0; for (const x of geos) { for (const i of x.index.array) idx.push(i + base); base += x.attributes.position.count; }
    for (const n of names) { const size = geos[0].attributes[n].itemSize, out = new Float32Array(base * size); let o = 0; for (const x of geos) { out.set(x.attributes[n].array, o); o += x.attributes[n].array.length; } geo.setAttribute(n, new THREE.BufferAttribute(out, size)); }
    geo.setIndex(idx); geo.computeBoundingSphere(); list.forEach((m) => g.remove(m)); const m = new THREE.Mesh(geo, material); m.name = `${list[0].name}-set`; g.add(m);
  }
  return g;
}
export function fader(obj) {
  const all = new Map(); obj.traverse((o) => { for (const m of [o.material].flat()) if (m && !all.has(m)) all.set(m, [m.uniforms?.k ? null : m.opacity, m.transparent, m.depthWrite]); });
  return (k) => { obj.visible = k > 0.01; for (const [m, [op, clear, dw]] of all) if (op != null) { m.opacity = op * k; const see = clear || k < 0.995; if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.depthWrite = dw; } };
}
