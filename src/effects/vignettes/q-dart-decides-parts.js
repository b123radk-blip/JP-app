// Props for 決まる (q-dart-decides): the globe with its island, stand, dart, palm, suitcase, hats and lamp.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const R = 0.28, TILT = 0.36;
// the island (and the dart) face up and toward the viewer when the globe is at rest
export const FRONT = new THREE.Vector3(-0.03, 0.43, 0.9).normalize();
export const ISLE = FRONT.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), -TILT);   // in the spinning ball's own frame

export function globeBall(u) {
  const uniforms = { uBlur: { value: 0 }, uIsle: { value: ISLE }, uGrow: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = normalize(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vN; uniform float uBlur; uniform vec3 uIsle; uniform float uGrow;
      float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      vec3 face(vec3 n){
        float h = n3(n*2.3+vec3(3.1,1.2,7.7))*.62 + n3(n*5.3)*.27 + n3(n*13.)*.11;
        float land = smoothstep(.535,.548,h), near = dot(n, uIsle);
        land *= 1. - smoothstep(cos(.60), cos(.48), near);
        vec3 sea = mix(vec3(.012,.13,.15), vec3(.03,.22,.24), smoothstep(.40,.535,h));
        vec3 ochre = mix(vec3(.55,.33,.09), vec3(.36,.20,.06), smoothstep(.55,.72,h + .1*n3(n*22.)));
        vec3 c = mix(sea, ochre, land);
        float s1 = .10 + .09 * uGrow; float wob = near + .006 * (n3(n*30.) - .5);
        c = mix(c, vec3(.12,.46,.46), smoothstep(cos(s1 + .07), cos(s1 + .045), wob));
        c = mix(c, vec3(.82,.64,.30), smoothstep(cos(s1), cos(s1 - .015), wob));
        return c;
      }`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(vN), c = vec3(0.);
        for (int i = -4; i <= 4; i++) { float a = float(i) * .25 * uBlur, s = sin(a), k = cos(a); c += face(vec3(k*n.x + s*n.z, n.y, -s*n.x + k*n.z)); }
        c /= 9.;
        float lat = asin(clamp(n.y,-1.,1.)), lon = atan(n.z, n.x);
        float g = max(1. - smoothstep(.0, .009, abs(fract(lat/.5236+.5)-.5)*.5236), (1. - smoothstep(.0, .009, abs(fract(lon/.5236+.5)-.5)*.5236*cos(lat))) * (1. - clamp(uBlur*8.,0.,1.)));
        c = mix(c, vec3(.60,.52,.30), g * .28 * (1. - smoothstep(cos(.30), cos(.25), dot(n,uIsle))));
        diffuseColor.rgb = c; }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .16;');
  };
  m.customProgramCacheKey = () => 'dart-globe';
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R * u, 64, 44), m); mesh.name = 'globe';
  mesh.userData.blur = (k) => { uniforms.uBlur.value = k; };
  mesh.userData.grow = (k) => { uniforms.uGrow.value = k; };
  return mesh;
}
// stand and meridian ring; origin at the table top, the ball's middle at y = cy
export function stand(u, cy) {
  const g = new THREE.Group(); g.name = 'globe-stand';
  g.add(solid(u, mat.wood(u, 0x4a2814), 'stand-foot', lathe([[0, 0], [0.15, 0], [0.155, 0.018], [0.135, 0.032], [0.09, 0.04], [0.05, 0.05], [0, 0.052]])));
  const brass = mat.metal(0xb8923e), rr = R + 0.022;
  const ring = new THREE.TorusGeometry(rr, 0.011, 12, 80, Math.PI * 1.04).rotateZ(Math.PI / 2 - 0.06 + TILT).translate(0, cy, 0);
  const pins = [1, -1].map((s) => new THREE.CylinderGeometry(0.014, 0.014, 0.05, 14).translate(0, s * (R + 0.012), 0).rotateZ(TILT).translate(0, cy, 0));
  g.add(solid(u, brass, 'meridian', ring, ...pins, lathe([[0, 0.04], [0.045, 0.045], [0.02, 0.06], [0.016, cy - rr - 0.012], [0.028, cy - rr], [0, cy - rr + 0.004]])));
  return g;
}
// a dart along +x: the point at x = TIP, held at the origin
export const TIP = 0.13;
export function dart(u) {
  const g = new THREE.Group(); g.name = 'dart';
  const inner = new THREE.Group(); inner.name = 'dart-body'; inner.scale.setScalar(1.3); g.add(inner);
  const along = (geo, x) => geo.rotateZ(-Math.PI / 2).translate(x, 0, 0);
  inner.add(solid(u, mat.metal(0xc8c4bc), 'dart-point', along(new THREE.ConeGeometry(0.006, 0.05, 12), TIP / 1.3 - 0.025)));
  inner.add(solid(u, mat.metal(0xc09440), 'dart-barrel', along(lathe([[0, -0.036], [0.009, -0.032], [0.015, -0.01], [0.012, -0.004], [0.015, 0.002], [0.012, 0.008], [0.015, 0.014], [0.014, 0.028], [0.007, 0.036], [0, 0.038]], 1, 18), 0.018)));
  const red = new THREE.MeshStandardMaterial({ color: 0xe0231c, emissive: 0xe0231c, emissiveIntensity: 0.45, roughness: 0.55, side: THREE.DoubleSide });
  const s = new THREE.Shape(); s.moveTo(-0.02, 0); s.bezierCurveTo(-0.045, 0.012, -0.075, 0.05, -0.125, 0.052); s.quadraticCurveTo(-0.108, 0.025, -0.108, 0); s.lineTo(-0.02, 0);
  const vanes = [0, 1, 2, 3].map((i) => new THREE.ShapeGeometry(s, 14).rotateX(i * Math.PI / 2 + 0.5));
  inner.add(solid(u, red, 'dart-feathers', ...vanes, along(new THREE.CylinderGeometry(0.0055, 0.0055, 0.1, 10), -0.06)));
  return g;
}
// a tiny palm, origin at the foot, growing along +y
export function palm(u) {
  const list = [[tube([[0, 0, 0], [0.006, 0.035, 0], [0.004, 0.066, 0], [-0.008, 0.094, 0]], 0.0075, 16), 0x8a5a2a]];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4, c = Math.cos(a), s = Math.sin(a);
    const leaf = new THREE.SphereGeometry(0.031, 16, 8).scale(1, 0.13, 0.34).translate(0.03, 0, 0).rotateZ(-0.34).rotateY(-a);
    list.push([leaf.translate(-0.008 + c * 0.002, 0.098, s * 0.002), i % 2 ? 0x3f9a3a : 0x55b446]);
  }
  list.push([ball(0.009, -0.003, 0.088, 0.008), 0x6a3a1a], [ball(0.009, -0.015, 0.09, 0.004), 0x6a3a1a]);
  return still(u, list, 'palm', { glow: 0.45 });
}
export function suitcase(u) {
  const g = new THREE.Group(); g.name = 'suitcase';
  g.add(solid(u, mat.cloth(u, 0x6e3c1e), 'case', rbox(0.34, 0.15, 0.22, 0.028).translate(0, 0.075, 0)));
  const straps = [-0.09, 0.09].map((x) => rbox(0.028, 0.156, 0.226, 0.008).translate(x, 0.075, 0));
  g.add(solid(u, mat.lacquer(0x34190c), 'straps', ...straps, tube([[-0.045, 0.085, 0.112], [-0.035, 0.108, 0.13], [0.035, 0.108, 0.13], [0.045, 0.085, 0.112]], 0.01, 20)));
  const metal = []; for (const x of [-0.16, 0.16]) for (const y of [0.014, 0.136]) metal.push(rbox(0.03, 0.03, 0.226, 0.01).translate(x, y, 0));
  for (const x of [-0.09, 0.09]) metal.push(rbox(0.038, 0.03, 0.01, 0.003).translate(x, 0.1, 0.115));
  g.add(solid(u, mat.metal(0xb8923e), 'fittings', ...metal));
  return g;
}
export function strawHat(u) {
  const list = [[lathe([[0, 0.008], [0.13, 0.002], [0.136, 0.008], [0.128, 0.015], [0.072, 0.016], [0.068, 0.07], [0.055, 0.086], [0, 0.092]]), 0xdcb45c],
    [lathe([[0.0735, 0.018], [0.0715, 0.042]]), 0x24303c]];
  for (const r of [0.09, 0.106, 0.121]) list.push([new THREE.TorusGeometry(r, 0.0022, 6, 56).rotateX(Math.PI / 2).translate(0, 0.0155 - (r - 0.072) * 0.02, 0), 0xb8903c]);
  return still(u, list, 'straw-hat', { glow: 0.22 });
}
export function woolHat(u) {
  const list = [[new THREE.SphereGeometry(0.082, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1).translate(0, 0.035, 0), 0x3f6486]];
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; list.push([new THREE.CapsuleGeometry(0.0095, 0.036, 3, 8).translate(Math.cos(a) * 0.083, 0.026, Math.sin(a) * 0.083), 0xe8dcc4]); }
  for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 23, q = Math.sqrt(1 - y * y), a = i * 2.39996; list.push([ball(0.0125, q * Math.cos(a) * 0.026, 0.145 + y * 0.026, q * Math.sin(a) * 0.026), 0xf0e6d0]); }
  return still(u, list, 'wool-hat', { glow: 0.22, roughness: 0.95 });
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(solid(u, mat.metal(0x8a6a30), 'lamp-foot', lathe([[0, 0], [0.085, 0], [0.085, 0.016], [0.03, 0.035], [0.02, 0.09], [0.034, 0.13], [0.012, 0.18], [0.01, 0.34], [0, 0.34]])));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * u, 0.118 * u, 0.15 * u, 44, 1, true).translate(0, 0.375 * u, 0), new THREE.MeshStandardMaterial({ color: 0xf0c478, emissive: 0xffb450, emissiveIntensity: 0.75, side: THREE.DoubleSide, roughness: 0.9 }));
  shade.name = 'lamp-shade'; g.add(shade);
  const trim = [0.45, 0.3].map((y) => new THREE.TorusGeometry(y > 0.4 ? 0.06 : 0.118, 0.006, 8, 44).rotateX(Math.PI / 2).translate(0, y, 0));
  g.add(solid(u, mat.lacquer(0x6a4418), 'shade-trim', ...trim));
  return g;
}
