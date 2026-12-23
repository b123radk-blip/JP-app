// Props of ナイフ: the table knife (polished blade with a running glint, horn handle, silver ring), a toasted slice of
// country bread on a plate, the butter layer the knife leaves on it, the curl, a butter dish and a jam pot.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const shapeOf = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const c of pts.slice(1)) c.length === 6 ? s.bezierCurveTo(...c) : c.length === 4 ? s.quadraticCurveTo(...c) : s.lineTo(...c); return s; };
const slab = (shape, depth, bevel) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 28 }).translate(0, 0, -depth / 2);

// local frame: the hand holds around x = 0, the blade points to -x, its flat faces +z, the cutting edge is below
export function knife(u) {
  const g = new THREE.Group(); g.name = 'knife';
  const blade = slab(shapeOf([[-0.12, 0.013], [-0.19, 0.015, -0.23, 0.033, -0.3, 0.036], [-0.44, 0.04], [-0.49, 0.041, -0.508, 0.012, -0.497, -0.012], [-0.484, -0.04, -0.45, -0.043, -0.41, -0.043], [-0.3, -0.044, -0.23, -0.03, -0.19, -0.016], [-0.12, -0.013]]), 0.004, 0.003);
  const glint = { value: 1 };
  const steel = new THREE.MeshStandardMaterial({ color: 0x8d979f, roughness: 0.24, metalness: 0.55 });
  steel.onBeforeCompile = (s) => {
    s.uniforms.uGlint = glint; s.uniforms.uK = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform float uK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = position * uK;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform float uGlint;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float y = vK.y / 0.05; float sheen = 0.2 + 0.34 * smoothstep(-0.05, 0.45, y) - 0.14 * smoothstep(-0.5, -0.9, y) + 0.3 * exp(-pow((y + 0.62) * 6.0, 2.0));
      float d = vK.x - uGlint + vK.y * 0.9; float g = exp(-pow(d / 0.022, 2.0)) + 0.35 * exp(-pow((d - 0.055) / 0.01, 2.0));
      totalEmissiveRadiance += vec3(0.8, 0.86, 0.93) * sheen + vec3(1.0, 0.97, 0.9) * g * 0.8;`);
  };
  blade.scale(1, 1.22, 1);
  g.add(solid(u, steel, 'blade', blade));
  const horn = mat.lacquer(0x3a2217);
  const handle = new THREE.LatheGeometry([[0, -0.108], [0.019, -0.106], [0.021, -0.07], [0.0195, -0.01], [0.023, 0.06], [0.03, 0.11], [0.027, 0.128], [0.015, 0.138], [0, 0.14]].map((p) => new THREE.Vector2(...p)), 28).rotateZ(-Math.PI / 2).scale(1, 1.08, 0.82);
  g.add(solid(u, horn, 'handle', handle));
  const ring = (x, r, w) => new THREE.CylinderGeometry(r, r, w, 28).rotateZ(Math.PI / 2).scale(1, 1.08, 0.82).translate(x, 0, 0);
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.25, metalness: 0.55, emissive: 0x70767c }), 'ring',
    ring(-0.114, 0.025, 0.018), ring(-0.101, 0.0225, 0.005), ...[0.0, 0.06].map((x) => new THREE.SphereGeometry(0.007, 12, 8).scale(1, 1, 0.5).translate(x, 0, 0.0185))));
  return { group: g, glint };
}

const butterMat = () => mat.china(0xffe08a);
export function curl(u) {
  const s = new THREE.Shape(), N = 60, P = (i, off) => { const a = i / N * Math.PI * 3.4, r = 0.012 + 0.031 * i / N + off; return [Math.cos(a) * r, Math.sin(a) * r]; };
  s.moveTo(...P(0, 0)); for (let i = 1; i <= N; i++) s.lineTo(...P(i, 0)); for (let i = N; i >= 0; i--) s.lineTo(...P(i, 0.008));
  return solid(u, butterMat(), 'curl', slab(s, 0.07, 0.003).rotateY(0.45));
}
export const smear = (u) => solid(u, butterMat(), 'smear', new THREE.SphereGeometry(1, 20, 12).scale(0.05, 0.014, 0.008).translate(-0.42, -0.012, 0.005), new THREE.SphereGeometry(1, 14, 10).scale(0.022, 0.01, 0.007).translate(-0.36, -0.022, 0.005));

// slice outline in the bread's own x / z (z > 0 toward the viewer), the domed crust at the back
const OUT = [[-0.17, 0.135], [0.17, 0.135], [0.205, 0.13, 0.2, 0.07, 0.19, 0.02], [0.245, -0.03, 0.22, -0.13, 0.1, -0.14], [0.05, -0.17, -0.05, -0.17, -0.1, -0.14], [-0.22, -0.13, -0.245, -0.03, -0.19, 0.02], [-0.2, 0.07, -0.205, 0.13, -0.17, 0.135]];
const flat = (shape, h, bevel) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }); return g.rotateX(Math.PI / 2).translate(0, h - bevel, 0); };
// toasted crumb: pale at the rim, browned in patches, with small pores
function toastMat(u) {
  const m = new THREE.MeshStandardMaterial({ color: 0xf0d6a0, roughness: 0.85, emissive: 0x5a3a14, emissiveIntensity: 0.35 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvT = position * ${(1 / u).toFixed(5)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vT; float th(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float tn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1., 0.)), f.x), mix(th(i + vec2(0., 1.)), th(i + 1.), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 q = vT.xz; float rim = length(q / vec2(.2, .14)), brown = smoothstep(1.05, .35, rim) * (.45 + .7 * tn(q * 22.)) + .25 * tn(q * 60.);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.56, .27, .08), clamp(brown * .8, 0., .85));
      vec2 c = q * 85., g = fract(c) - .5 + (vec2(th(floor(c)), th(floor(c) + 7.)) - .5) * .5; float pore = 1. - smoothstep(.1, .1 + .22 * th(floor(c) + 3.), length(g * vec2(1., 1.5)));
      diffuseColor.rgb *= 1. - .4 * pore * step(.45, th(floor(c) + 11.));`);
  };
  return m;
}
export const TOP = 0.064;   // bread top above the table surface (plate included)
export function bread(u) {
  const g = new THREE.Group(); g.name = 'bread';
  const crumb = flat(shapeOf(OUT), 0.046, 0.008);
  g.add(still(u, [[crumb.clone().scale(1.075, 0.86, 1.09).translate(0, 0.014, 0), 0x8a4a1c]], 'crust', { glow: 0.22 }), solid(u, toastMat(u), 'crumb', crumb.scale(0.955, 1, 0.945).translate(0, 0.018, 0)));
  return g;
}
// the butter layer: two bands (back and front), each revealed from the right as its front passes; ridged, soft edged
export function spread(u) {
  const uni = { uA: { value: 1 }, uB: { value: 1 }, uFade: { value: 1 } };
  const geo = new THREE.PlaneGeometry(0.34, 0.235, 90, 70).rotateX(-Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), e = Math.max(0, 1 - Math.pow(Math.pow(x / 0.17, 4) + Math.pow(z / 0.117, 4), 1));
    const ridge = 0.5 + 0.5 * Math.sin(z * 190 + Math.sin(x * 23) * 1.8);
    p.setY(i, Math.min(1, e * 2.2) * (0.004 + 0.008 * ridge * ridge + 0.002 * Math.sin(x * 70 + z * 40)) - 0.001);
  }
  geo.computeVertexNormals(); geo.scale(u, u, u);
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffe07a, emissive: 0x7a5a14, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.15, transparent: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uK: { value: 1 / u } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform float uK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = position * uK;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform float uA, uB, uFade;').replace('#include <color_fragment>', `#include <color_fragment>
      float wav = sin(vK.z * 130.0) * 0.009 + sin(vK.x * 90.0 + vK.z * 60.0) * 0.006;
      float front = vK.z + wav * 0.5 < 0.005 ? uA : uB;
      float edge = pow(abs(vK.x / 0.168), 4.0) + pow(abs(vK.z / 0.112), 4.0) + wav * 14.0;
      if (vK.x < front + wav || edge > 0.93) discard;
      diffuseColor.a *= uFade * (1.0 - smoothstep(0.7, 0.93, edge) * 0.45);`);
  };
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'butter-layer'; return { mesh, uni };
}
export function plate(u) {
  const lathe = (pts) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 56);
  return still(u, [[lathe([[0, 0], [0.2, 0], [0.285, 0.026], [0.282, 0.032], [0.215, 0.018], [0, 0.017]]).scale(1, 1, 0.74), 0xf6f3ec], [new THREE.TorusGeometry(0.265, 0.0045, 8, 72).rotateX(Math.PI / 2).scale(1, 1, 0.74).translate(0, 0.027, 0), 0x2f5f9e]], 'plate', { glow: 0.28, roughness: 0.3 });
}
export function butterDish(u) {
  const g = new THREE.Group(); g.name = 'butter-dish';
  g.add(solid(u, mat.china(0x9fc0d8), 'dish', rbox(0.29, 0.03, 0.2, 0.014).translate(0, 0.015, 0)));
  g.add(solid(u, butterMat(), 'block', rbox(0.21, 0.095, 0.13, 0.016).translate(0, 0.077, 0)));
  const groove = solid(u, mat.china(0xffe58a), 'groove', rbox(1, 0.004, 0.055, 0.002)); g.add(groove);
  return { group: g, groove };
}
export function jam(u) {
  const g = new THREE.Group(); g.name = 'jam';
  const lathe = (pts) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 36);
  g.add(solid(u, mat.lacquer(0x9a1626), 'jam-inside', lathe([[0, 0.008], [0.07, 0.008], [0.078, 0.03], [0.078, 0.12], [0.06, 0.135], [0, 0.135]])));
  g.add(solid(u, mat.glass(0xdcebf0, 0.22), 'jar', lathe([[0, 0], [0.078, 0], [0.087, 0.02], [0.087, 0.14], [0.068, 0.165], [0.068, 0.19]])));
  g.add(still(u, [[G.cyl(0.076, 0.076, 0.034, 0, 0.195, 0, 0, 0, 0, 36), 0xc9a24a], [G.torus(0.073, 0.006, Math.PI * 2, 0, 0.212, 0).rotateX(0), 0xe0bd66], [pillow(0.1, 0.055, 0.02, 0.5).translate(0, 0.075, 0.086), 0xf2ead8]], 'lid'));
  g.children.at(-1).geometry.computeBoundingSphere();
  return g;
}
