// Props for アナウンサー: promenade, sea wall, waves, lamp post, palm, camera, microphone, streaming hair.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, ring } from './toy-people-kit.js';

export function quay(u) {
  const g = new THREE.Group(); g.name = 'quay';
  const L = [[pillow(1.22, 0.05, 0.56, 0.12).rotateX(0.13).translate(0.82, -0.04, 0.06), 0x6e716c]];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9 - r; i++) L.push([pillow(0.128, 0.078, 0.09, 0.4).translate(0.33 + r * 0.064 + i * 0.133, 0.035 + r * 0.075, -0.21), (i + r) % 3 ? 0x8b8c84 : 0x7a7d76]);
  L.push([pillow(1.2, 0.035, 0.12, 0.35).translate(0.82, 0.168, -0.21), 0xa9a99c]);
  g.add(still(u, L, 'sea-wall', { glow: 0.2 }));
  return g;
}

// a band of sea: a sheet whose upper edge rolls; white foam along the crest
export function wave(u, { w = 1.15, h = 0.3, color = 0x3f6b62, k = 1, amp = 0.035, speed = 2 } = {}) {
  const U = { ph: { value: 0 }, c: { value: new THREE.Color(color) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u, 80, 1).translate(0, h / 2 * u, 0), new THREE.ShaderMaterial({ uniforms: U, transparent: true,
    vertexShader: `uniform float ph; varying vec2 q; varying float top; void main(){ q = uv; vec3 p = position; float x = uv.x * 6.2831853, a = ph * 6.2831853;
      top = ${(h * u).toFixed(5)} + ${(amp * u).toFixed(5)} * (sin(x * ${(3 * k).toFixed(1)} - a * ${speed.toFixed(1)}) + .55 * sin(x * ${(7 * k).toFixed(1)} - a * ${(speed + 2).toFixed(1)} + 1.7)); p.y *= top / ${(h * u).toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform vec3 c; uniform float ph; varying vec2 q; void main(){ float foam = smoothstep(.9, .99, q.y + .025 * sin(q.x * 90. - ph * 31.416)); float st = .5 + .5 * sin(q.x * 40. + q.y * 17. - ph * 12.566);
      vec3 col = c * (.55 + .55 * q.y) + .05 * st * q.y; col = mix(col, vec3(.82, .9, .88), foam); gl_FragColor = vec4(col, smoothstep(0., .06, q.x) * smoothstep(1., .94, q.x));\n#include <colorspace_fragment>\n}` }));
  m.name = 'sea'; m.userData.set = (p) => { U.ph.value = p; }; m.frustumCulled = false;
  return m;
}

export const lampPost = (u) => still(u, [
  [G.cyl(0.015, 0.021, 0.9, 0, 0.45, 0), 0x2c3a40], [G.cyl(0.035, 0.045, 0.06, 0, 0.03, 0), 0x2c3a40], [ring(0.022, 0.008, 0, 0.12, 0), 0x2c3a40], [ring(0.018, 0.006, 0, 0.86, 0), 0x2c3a40],
  [G.cyl(0.05, 0.034, 0.075, 0, 0.945, 0), 0xfff0b0], [G.cyl(0.015, 0.068, 0.04, 0, 1.0, 0), 0x2c3a40], [ball(0.014, 0, 1.028, 0), 0x2c3a40], [ring(0.035, 0.007, 0, 0.906, 0), 0x2c3a40]], 'lamp-post', { glow: 0.3, roughness: 0.45 });

export const bollard = (u) => still(u, [[G.cyl(0.028, 0.034, 0.13, 0, 0.065, 0), 0x22282c], [ball(0.036, 0, 0.135, 0, 1, 0.7, 1), 0x22282c], [ring(0.031, 0.008, 0, 0.09, 0), 0xc8a860]], 'bollard', { glow: 0.25 });

export function palm(u) {
  const g = new THREE.Group(); g.name = 'palm';
  const pts = [[0, 0, 0], [0.0, 0.2, 0], [0.025, 0.4, 0], [0.075, 0.57, 0], [0.14, 0.68, 0]];
  const L = [[tube(pts, 0.022), 0x7a5a3a]];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  for (let i = 1; i < 14; i++) { const p = curve.getPoint(i / 14), d = curve.getTangent(i / 14); L.push([ring(0.023, 0.006).rotateZ(-Math.atan2(d.x, d.y)).translate(p.x, p.y, p.z), 0x5e422a]); }
  L.push([ball(0.028, 0.125, 0.655, 0.02), 0x6a4a28], [ball(0.028, 0.165, 0.66, -0.01), 0x6a4a28]);
  g.add(still(u, L, 'palm-trunk', { glow: 0.25 }));
  const fronds = [];
  [[0.75, 0.25], [0.25, 0.3], [-0.2, 0.33], [-0.55, 0.28], [0.5, 0.33]].forEach(([a, len], i) => {
    const F = new THREE.Group(); F.name = 'frond'; F.position.set(0.14 * u, 0.69 * u, (i - 2) * 0.012 * u);
    const bits = [[tube([[0, 0, 0], [len * 0.45, 0.04, 0], [len, -0.04, 0]], 0.005), 0x4f7a34]];
    for (let j = 1; j < 14; j++) {
      const t = j / 14, x = len * t, y = 0.07 * Math.sin(Math.PI * t) - 0.04 * t * t, l = 0.085 * (1 - 0.55 * t);
      for (const s of [-1, 1]) bits.push([new THREE.SphereGeometry(0.5, 8, 6).scale(l, 0.018, 0.004).translate(l / 2, 0, 0).rotateZ(s * 0.62).translate(x, y, 0), j % 2 ? 0x5c8f3c : 0x487430]);
    }
    F.add(still(u, bits, 'palm-leaves', { glow: 0.3 })); F.userData.a = a; g.add(F); fronds.push(F);
  });
  g.userData.fronds = fronds;
  return g;
}

// local: the shoulder rests at the origin, the lens looks to +z
export function camera(u) {
  const g = new THREE.Group(); g.name = 'camera';
  g.add(still(u, [[pillow(0.1, 0.11, 0.2, 0.25).translate(0, 0.06, 0.02), 0x3a4048], [G.cyl(0.036, 0.04, 0.085, 0, 0.065, 0.15, Math.PI / 2), 0x15171b], [G.torus(0.041, 0.008, Math.PI * 2, 0, 0.065, 0.19), 0x555c66], [ball(0.031, 0, 0.065, 0.187, 1, 1, 0.3), 0x6aa8d8],
    [pillow(0.035, 0.045, 0.07, 0.4).translate(-0.064, 0.09, 0.06), 0x22252a], [tube([[0, 0.11, -0.06], [0, 0.148, -0.04], [0, 0.148, 0.05], [0, 0.11, 0.07]], 0.009), 0x22252a], [pillow(0.085, 0.09, 0.05, 0.35).translate(0, 0.05, -0.1), 0x22252a], [pillow(0.104, 0.016, 0.16, 0.3).translate(0, 0.045, 0.02), 0xc8ccd4]], 'camera-body', { glow: 0.3, roughness: 0.4 }));
  const red = still(u, [[ball(0.028, 0, 0.14, 0.09), 0xff2a20]], 'camera-lamp', { glow: 1.4 }); g.add(red); g.userData.lamp = red;
  return g;
}

// local: origin in the fist, the foam ball up +y
export const mic = (u) => still(u, [[G.cyl(0.012, 0.009, 0.11, 0, 0.005, 0), 0x22252c], [G.cyl(0.017, 0.017, 0.02, 0, 0.055, 0), 0xc8ccd4], [ball(0.04, 0, 0.095, 0, 1, 1.05, 1), 0x1f62d8]], 'microphone', { glow: 0.4, roughness: 0.95 });

export const bow = (u) => still(u, [[pillow(0.05, 0.022, 0.008, 0.6).rotateZ(-0.55).translate(-0.028, 0.018, -0.004), 0xf8f8f4], [pillow(0.05, 0.022, 0.008, 0.6).rotateZ(0.55).translate(0.028, 0.018, -0.004), 0xf8f8f4], [ball(0.009, 0, -0.07, 0.012, 1, 1, 0.6), 0x3a3020], [ball(0.009, 0, -0.105, 0.012, 1, 1, 0.6), 0x3a3020], [ball(0.026, -0.024, 0, 0, 1.1, 0.7, 0.45), 0xd8303c], [ball(0.026, 0.024, 0, 0, 1.1, 0.7, 0.45), 0xd8303c], [ball(0.012, 0, 0, 0.004), 0xa8202c], [tube([[0, -0.005, 0], [-0.015, -0.045, 0.004]], 0.006), 0xd8303c], [tube([[0, -0.005, 0], [0.015, -0.045, 0.004]], 0.006), 0xd8303c]], 'bow', { glow: 0.35 });

// locks of hair that stream out along +x from the origin; .set(strength, phase)
export function streamer(u, color) {
  const g = new THREE.Group(); g.name = 'streaming-hair';
  const U = { ph: { value: 0 }, amp: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.55, emissive: color, emissiveIntensity: 0.3 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float ph, amp;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ float d = clamp(position.x / ${(0.24 * u).toFixed(5)}, 0., 1.); transformed.y += d * d * amp * ${(0.03 * u).toFixed(5)} * sin(position.x * ${(26 / u).toFixed(3)} - ph * 6.2831853 + position.y * ${(40 / u).toFixed(3)}); }`);
  };
  const geos = [[0.07, 0.25, 0.03], [0.035, 0.28, 0.035], [0, 0.23, 0.036], [-0.035, 0.26, 0.032], [-0.07, 0.2, 0.026]].map(([y, len, r]) => {
    const c = new THREE.CatmullRomCurve3([[0, y, 0], [len * 0.4, y * 1.15 + 0.012, 0], [len, y * 1.5, 0]].map((p) => new THREE.Vector3(...p)));
    const t = new THREE.TubeGeometry(c, 24, r, 8), p = t.attributes.position, v = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = 0; i <= 24; i++) { c.getPointAt(i / 24, o); const f = 1 - 0.92 * (i / 24) ** 1.5; for (let j = 0; j <= 8; j++) { const n = i * 9 + j; v.fromBufferAttribute(p, n).sub(o).multiplyScalar(f).add(o); p.setXYZ(n, v.x, v.y, v.z); } }
    return t.scale(u, u, u);
  });
  for (const geo of geos) { const m = new THREE.Mesh(geo, material); m.name = 'hair-lock'; m.frustumCulled = false; g.add(m); }
  g.userData.set = (a, p) => { U.amp.value = a; U.ph.value = p; };
  return g;
}
export const rope = (u, pts) => still(u, [[tube(pts, 0.008), 0xe0b060]], 'rope', { glow: 0.35 });
