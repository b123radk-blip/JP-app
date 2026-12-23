// Props of そうして: a clay pot, a brass watering can, the window with its own sky, the amaryllis petals.
import * as THREE from 'three';
import { still, ball, tube, lathe, V3 } from './toy-people-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { mat, solid, rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

const POT = [[0.001, 0], [0.07, 0], [0.078, 0.006], [0.102, 0.17], [0.116, 0.172], [0.12, 0.215], [0.113, 0.222], [0.103, 0.218], [0.098, 0.19], [0.001, 0.19]];
export const SOIL = 0.198;
export function pot(u, clay) { const g = new THREE.Group(); g.name = 'pot'; g.add(solid(u, clay, 'clay', lathe(POT, 1, 48))); return g; }
export const soilGeo = () => { const g = new THREE.SphereGeometry(0.1, 36, 20).scale(1, 0.4, 1).translate(0, SOIL - 0.006, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.004 * Math.sin(p.getX(i) * 190) * Math.cos(p.getZ(i) * 170)); g.computeVertexNormals(); return g; };

// a leaf along +y from its root, bending outward to +x, folded along the middle
export function leafGeo(len, w, bend) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, f = p.getY(i) + 0.5, half = w * Math.pow(Math.sin(Math.PI * (0.06 + 0.93 * f)), 0.8); p.setXYZ(i, bend * f * f + Math.abs(a) * half * 0.25, len * (f - 0.25 * f * f * Math.abs(bend) / len), a * half); }
  g.computeVertexNormals(); return g;
}

// one petal along +y, cupped toward +z, deep red with a pale midrib and a green-gold throat
export function petalGeo(u) {
  const g = new THREE.PlaneGeometry(1, 1, 14, 22), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), red = new THREE.Color(0xd8141c), deep = new THREE.Color(0x8e0612), pale = new THREE.Color(0xff6a55), gold = new THREE.Color(0xd8c84a);
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * 2, f = p.getY(i) + 0.5, half = 0.088 * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.08 + 0.92 * Math.pow(f, 0.85))), 0.75);
    p.setXYZ(i, a * half * u, 0.23 * f * u, (0.042 * a * a * Math.sin(Math.PI * f) + 0.05 * f * f - 0.02 * f + 0.004 * Math.sin(a * 9) * f) * u);
    c.copy(red).lerp(deep, Math.abs(a) * 0.55).lerp(pale, Math.max(0, 1 - Math.abs(a) * 5) * 0.75 * f).lerp(gold, Math.max(0, 1 - f * 3.4)); c.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

// the can: origin in the middle of its body; the spout points to -x
export const ROSE = V3(-0.215, 0.085, 0);
export function can(u) {
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a843, roughness: 0.28, metalness: 0.55, emissive: 0x5a3a0c, emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.name = 'can';
  const body = lathe([[0.001, -0.08], [0.074, -0.08], [0.08, -0.072], [0.08, 0.05], [0.076, 0.064], [0.05, 0.078], [0.046, 0.072]], 1, 40);
  g.add(solid(u, brass, 'brass', body,
    G.torus(0.081, 0.006, Math.PI * 2, 0, -0.064, 0).rotateX(0), ...[-0.064, 0.046].map((y) => new THREE.TorusGeometry(0.081, 0.0055, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0)),
    tube([[-0.07, -0.045, 0], [-0.13, 0.005, 0], [-0.19, 0.07, 0]], 0.0135, 20), new THREE.CylinderGeometry(0.031, 0.015, 0.038, 24).rotateZ(0.85).translate(-0.205, 0.083, 0),
    tube([[-0.07, 0.03, 0], [-0.135, 0.035, 0]], 0.006, 8),
    tube([[-0.045, 0.072, 0], [0, 0.15, 0], [0.062, 0.135, 0], [0.11, 0.06, 0], [0.076, -0.03, 0]], 0.0105, 40)));
  return g;
}

// the window: white wood round a pane whose sky is a shader; night 0..1
export function windowFrame(u) {
  const g = new THREE.Group(); g.name = 'window';
  const U = { night: { value: 0 }, sz: { value: new THREE.Vector2(1.22, 0.98) } };
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.22 * u, 0.98 * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float night; uniform vec2 sz; varying vec2 q;
      void main(){ vec3 day = mix(vec3(.78,.9,.98), vec3(.28,.56,.88), q.y), dark = mix(vec3(.13,.17,.36), vec3(.02,.04,.13), q.y); vec3 c = mix(day, dark, night);
        vec2 p = q * sz * 14.; vec2 i = floor(p), f = fract(p) - .5; float h = fract(sin(dot(i, vec2(12.9, 78.2))) * 43758.5);
        c += night * step(.86, h) * smoothstep(.09, .02, length(f)) * .8;
        float hill = .12 + .045 * sin(q.x * 7.) + .025 * sin(q.x * 17. + 2.); c = mix(c, mix(vec3(.33,.52,.3), vec3(.04,.08,.12), night), step(q.y, hill));
        gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n }` }));
  pane.name = 'pane'; pane.position.set(0.8 * u, 0.62 * u, -0.25 * u); g.add(pane);
  const bar = (w, h, x, y, d = 0.04, z = -0.19) => rbox(w, h, d, 0.008).translate(x, y, z);
  g.add(solid(u, mat.wood(u, 0xeee6d6, { along: 'y' }), 'frame', bar(0.065, 1.03, 0.17, 0.62), bar(0.065, 1.03, 1.43, 0.62), bar(1.3, 0.065, 0.8, 1.125), bar(0.022, 0.99, 0.58, 0.62, 0.02), bar(0.022, 0.99, 1.2, 0.62, 0.02), bar(1.24, 0.022, 0.8, 0.9, 0.02)));
  return { group: g, night: U.night };
}
export const sunMoon = (u) => {
  const sun = still(u, [[ball(0.082, 0, 0, 0, 1, 1, 0.2), 0xffd64a]], 'sun', { glow: 1 });
  const s = new THREE.Shape(); s.absarc(0, 0, 0.082, -Math.PI / 2, Math.PI / 2, false); s.absellipse(0, 0, 0.036, 0.082, Math.PI / 2, -Math.PI / 2, true);
  const moon = still(u, [[G.slab(s, 0.008, 0.004).rotateZ(0.4), 0xf4f1dc]], 'moon', { glow: 0.95 });
  return { sun, moon };
};
// a faded little picture of an earlier step: pot, earth and what had grown; stage 0 earth, 1 sprout, 2 bud
export function ghost(u, stage) {
  const list = [[lathe(POT, 1, 28), 0xc4764a], [soilGeo(), 0x4a2e1c]];
  if (stage >= 1) { const h = stage === 1 ? 0.1 : 0.34; list.push([tube([[0, SOIL, 0], [0.008, SOIL + h * 0.6, 0], [0, SOIL + h, 0]], 0.014, 12), 0x6cab3c]);
    for (const s of [-1, 1]) list.push([leafGeo(stage === 1 ? 0.13 : 0.24, stage === 1 ? 0.04 : 0.028, 0.09).rotateY(s < 0 ? Math.PI : 0).translate(0, SOIL + (stage === 1 ? 0.04 : 0), 0.004), 0x5c9e34]); }
  if (stage === 2) list.push([ball(0.042, 0, SOIL + 0.39, 0, 0.85, 1.6, 0.85), 0xb83038], [ball(0.036, 0, SOIL + 0.355, 0, 1, 1, 1), 0x6cab3c]);
  const geo = mergeColored(list).scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x9fb8d8, emissiveIntensity: 0.22, transparent: true, opacity: 0.74, side: THREE.DoubleSide }));
  m.name = 'ghost' + stage; return m;
}
