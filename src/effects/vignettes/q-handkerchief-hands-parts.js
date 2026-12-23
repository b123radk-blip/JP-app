// Props of q-handkerchief-hands: a stone bowl, a brass tap on a stone post, running water, and a real cloth handkerchief
// (hemmed, embroidered flower) whose shape is computed for every moment: folded, falling, draped, hanging, folding.
import * as THREE from 'three';
import { mat, rbox, solid } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export function basin(u) {
  const g = new THREE.Group(); g.name = 'basin';
  const lathe = (pts, name, m) => solid(u, m, name, new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48));
  g.add(lathe([[0.001, 0], [0.13, 0], [0.135, 0.02], [0.08, 0.035], [0.07, 0.09], [0.09, 0.105], [0.001, 0.105]], 'pedestal', mat.stone(u, 0x8b877c)));
  g.add(lathe([[0.001, 0.1], [0.11, 0.104], [0.2, 0.135], [0.245, 0.19], [0.262, 0.2], [0.262, 0.214], [0.248, 0.22], [0.232, 0.212], [0.19, 0.165], [0.11, 0.135], [0.001, 0.128]], 'bowl', mat.china(0xe9e6dc)));
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.207 * u, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x9cc4cc, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.75 }));
  water.position.y = 0.182 * u; water.name = 'pool'; g.add(water);
  return g;
}
// the post stands at the origin, the spout ends at (-reach, top)
export function tap(u, reach = 0.5, top = 0.8) {
  const g = new THREE.Group(); g.name = 'tap';
  g.add(solid(u, mat.stone(u, 0x77756a), 'post', rbox(0.15, top + 0.06, 0.12, 0.025).translate(0, (top + 0.06) / 2, 0), rbox(0.19, 0.05, 0.16, 0.015).translate(0, top + 0.08, 0)));
  const curve = new THREE.CatmullRomCurve3([[0, top - 0.04, 0.05], [-0.04, top, 0.11], [-reach * 0.45, top + 0.045, 0.24], [-reach * 0.85, top + 0.03, 0.3], [-reach, top - 0.035, 0.3]].map((p) => new THREE.Vector3(...p)));
  const brass = mat.metal(0xb08a3c);
  g.add(solid(u, brass, 'pipe', new THREE.TubeGeometry(curve, 48, 0.023, 14), G.cyl(0.03, 0.03, 0.035, -reach, top - 0.04, 0.3), G.cyl(0.045, 0.045, 0.02, 0, top - 0.04, 0.062, Math.PI / 2), G.cyl(0.012, 0.012, 0.07, -reach * 0.45, top + 0.09, 0.24)));
  const handle = new THREE.Group(); handle.position.set(-reach * 0.45 * u, (top + 0.13) * u, 0.24 * u); handle.name = 'handle';
  handle.add(solid(u, brass, 'cross', G.capsule(0.012, 0.1, 0, 0, 0, Math.PI / 2), new THREE.SphereGeometry(0.02, 16, 12), new THREE.SphereGeometry(0.016, 12, 8).translate(0.062, 0, 0), new THREE.SphereGeometry(0.016, 12, 8).translate(-0.062, 0, 0)));
  g.add(handle); g.userData.handle = handle;
  return g;
}
// a stream of water from y = 0 down to -len; set(k, phase)
export function stream(u, len) {
  const U = { k: { value: 1 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * u, 0.02 * u, len * u, 16, 24, true).translate(0, -len / 2 * u, 0), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; uniform float ph; void main(){ q = uv; vec3 p = position; float w = sin(uv.y * 31. + ph * 6.2831853 * 40.); p.xz *= 1. + .14 * w * (1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: `uniform float k, ph; varying vec2 q; void main(){ float s = .5 + .5 * sin(q.y * 45. + ph * 6.2831853 * 50. + sin(q.x * 19.) * 2.); vec3 c = mix(vec3(.62, .82, .9), vec3(1.), s * s); float gone = step(1. - k, q.y) ; gl_FragColor = vec4(c, (.45 + .3 * s) * gone);\n#include <colorspace_fragment>\n}` }));
  m.name = 'stream'; m.renderOrder = 2; m.userData.flies = true;
  m.set = (k, phase) => { U.k.value = k; U.ph.value = phase; m.visible = k > 0.01; };
  return m;
}
function weave() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f6f8fa'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#8fc3e8'; g.fillRect(36, 36, 440, 440);
  g.lineWidth = 2; for (let i = 36; i < 476; i += 7) { g.strokeStyle = 'rgba(255,255,255,.17)'; g.beginPath(); g.moveTo(i, 36); g.lineTo(i, 476); g.stroke(); g.strokeStyle = 'rgba(40,90,140,.10)'; g.beginPath(); g.moveTo(36, i + 3); g.lineTo(476, i + 3); g.stroke(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(58, 58, 396, 396);
  g.strokeStyle = 'rgba(70,110,150,.55)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(20, 20, 472, 472); g.setLineDash([]);
  // the embroidered flower, lower left
  const fx = 122, fy = 388;
  g.strokeStyle = '#3f7f4a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + 8, fy + 34, fx + 38, fy + 46); g.stroke();
  g.fillStyle = '#4f9a5c'; g.beginPath(); g.ellipse(fx + 40, fy + 24, 24, 11, -0.6, 0, 7); g.fill();
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - 1.3, x = fx + Math.cos(a) * 27, y = fy + Math.sin(a) * 27; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 25, 17, a, 0, 7); g.fill(); g.strokeStyle = '#d4627e'; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = '#f2b632'; g.beginPath(); g.arc(fx, fy, 14, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const N = 40;
// set(fn): fn(a, b, out) puts the cloth's point (a, b in -1..1; b = +1 the top edge) into out, in the group's units
export function handkerchief(u) {
  const geo = new THREE.PlaneGeometry(1, 1, N, N), map = weave(), U = { wet: { value: 0 }, lit: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.92, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.2, transparent: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.wet = U.wet; s.uniforms.lit = U.lit;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float wet, lit; float dampAt(vec2 p){ float a = 0.; vec3 s[4]; s[0] = vec3(.38, .56, .15); s[1] = vec3(.62, .44, .17); s[2] = vec3(.56, .72, .1); s[3] = vec3(.34, .34, .08);
      for (int i = 0; i < 4; i++) { vec2 d = p - s[i].xy; float r = s[i].z * wet * (1. + .08 * sin(d.x * 61. + float(i) * 2.) + .07 * sin(d.y * 47. + d.x * 23.)); a = max(a, 1. - smoothstep(r * .45, r + .03, length(d * vec2(1., 1.25)))); } return a * step(.01, wet); }`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat dm = dampAt(vMapUv); diffuseColor.rgb *= mix(vec3(1.), vec3(.52, .6, .72), dm);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= (1. + lit * 1.5 * (1. - .45 * length(vMapUv - vec2(.5, .62)))) * mix(1., .55, dm);');
  };
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'handkerchief'; mesh.frustumCulled = false;
  const p = geo.attributes.position, uv = geo.attributes.uv, out = new THREE.Vector3();
  mesh.set = (fn) => {
    for (let i = 0; i < p.count; i++) { fn(uv.getX(i) * 2 - 1, uv.getY(i) * 2 - 1, out); p.setXYZ(i, out.x, out.y, out.z); }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  mesh.damp = U.wet; mesh.lit = U.lit;
  return mesh;
}
