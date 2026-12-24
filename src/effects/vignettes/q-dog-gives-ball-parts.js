// Props of くれる q-dog-gives-ball: the beach (sand, shallow sea with foam), the tennis ball, the old boot with a
// starfish on it, the driftwood branch.
import * as THREE from 'three';
import { still, sheet, tube, lathe, pillow } from './toy-people-kit.js';
import { mat } from './scene-kit.js';

export const gy = (z) => 0.035 - z * 0.24;
export const BALL_R = 0.052;

export function beach(u) {
  const g = new THREE.Group(); g.name = 'beach';
  // sand: a slab with a ragged edge at the sides
  const edge = (t, s) => (s ? 1.42 + 0.03 * Math.sin(t * 17) : 0.2 + 0.035 * Math.sin(t * 13 + 2) + 0.05 * t ** 3);
  const slab = (z0, z1, lift) => sheet(24, 48, (s, t) => { const z = z0 + (z1 - z0) * t, x = edge(t, 0) + (edge(t, 1) - edge(t, 0)) * s; return [x * u, (gy(z) + lift + 0.004 * Math.sin(x * 31 + z * 17)) * u, z * u]; });
  const sandM = mat.stone(u, 0xd9bd8d), wetM = new THREE.MeshStandardMaterial({ color: 0x9c835f, roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide });
  sandM.side = THREE.DoubleSide;
  const sand = new THREE.Mesh(slab(0.34, -0.1, 0), sandM); sand.name = 'sand';
  const wet = new THREE.Mesh(slab(-0.1, -0.24, 0), wetM); wet.name = 'wet-sand';
  const U = { ph: { value: 0 } };
  const sea = new THREE.Mesh(slab(-0.23, -0.55, 0.004), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: 'uniform float ph; varying vec3 p; uniform mat4 unused; void main(){ p = position; vec3 q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }',
    fragmentShader: `uniform float ph; varying vec3 p; const float T = 6.2831853; void main(){ float x = p.x * ${(1 / u).toFixed(4)}, z = p.z * ${(1 / u).toFixed(4)};
      float d = clamp((-.23 - z) / .3, 0., 1.); vec3 c = mix(vec3(.45,.70,.70), vec3(.07,.30,.44), d);
      float w = sin(z * 95. - T * ph * 4. + sin(x * 11. + T * ph) * 1.8); c = mix(c, vec3(.93,.97,.97), smoothstep(.82, 1., w) * (.75 - .45 * d));
      float shore = -.235 + .014 * sin(T * ph * 3.) + .012 * sin(x * 19. + T * ph * 2.); c = mix(c, vec3(.97), smoothstep(.022, .004, abs(z - shore)));
      gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  sea.name = 'sea';
  const bits = [];
  for (let i = 0; i < 26; i++) {
    const x = 0.26 + ((i * 0.7549) % 1) * 1.1, z = -0.15 + ((i * 0.5698) % 1) * 0.46, r = 0.006 + 0.007 * ((i * 0.3247) % 1);
    bits.push([new THREE.SphereGeometry(r, 8, 5).scale(1.4, 0.55, 1).translate(x, gy(z) + 0.004, z), [0xefe0c8, 0xb59a78, 0xe4b9a0, 0x8d7a66][i % 4]]);
  }
  g.add(sand, wet, sea, still(u, bits, 'shells'));
  return { group: g, set(ph) { U.ph.value = ph; } };
}

export function ball(u) {
  const R = BALL_R, seam = [];
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2, b = 0.42 * Math.cos(2 * a), c = Math.PI / 2 - (Math.PI / 2 - 0.55) * Math.cos(2 * a); seam.push([R * 1.005 * Math.sin(c) * Math.cos(a + 0.4 * Math.sin(2 * a)), R * 0.55 * Math.sin(2 * a), R * 1.005 * Math.sin(c) * Math.sin(a + 0.4 * Math.sin(2 * a))]); }
  const onBall = seam.map((p) => new THREE.Vector3(...p).setLength(R * 1.004).toArray());
  return still(u, [[new THREE.SphereGeometry(R, 32, 22), 0xe6e62a], [tube(onBall.concat([onBall[0]]), 0.0045), 0xfbfbf0]], 'ball', { glow: 0.3, roughness: 0.9 });
}

// an old rubber boot; its origin is the rim of the shaft, where the dog holds it
export function boot(u) {
  const rubber = 0x3f6b52, list = [
    [lathe([[0.052, -0.17], [0.047, -0.1], [0.05, -0.04], [0.058, 0], [0.05, 0.004], [0.044, -0.02]]), rubber],
    [pillow(0.105, 0.075, 0.17, 0.75).translate(0, -0.175, 0.04), rubber],
    [pillow(0.115, 0.022, 0.185, 0.5).translate(0, -0.213, 0.042), 0x262a26],
    [new THREE.TorusGeometry(0.055, 0.007, 8, 24).rotateX(Math.PI / 2), 0x2d4f3c],
    [new THREE.SphereGeometry(0.014, 10, 8).scale(1, 0.8, 0.4).translate(-0.02, -0.12, 0.048), 0x6e7a4a],
  ];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; list.push([new THREE.ConeGeometry(0.014, 0.05, 12).translate(0, 0.025, 0).scale(1, 1, 0.5).rotateZ(a).translate(0.012, -0.075, 0.052), 0xf0753a]); }
  list.push([new THREE.SphereGeometry(0.016, 12, 8).scale(1, 1, 0.6).translate(0.012, -0.075, 0.055), 0xf58a45]);
  return still(u, list, 'boot', { glow: 0.28 });
}

export function branch(u) {
  const wood = 0x8d6e52, pale = 0xa98a6a, list = [
    [tube([[-0.25, -0.01, 0], [-0.14, 0.012, 0.008], [-0.03, -0.004, -0.006], [0.1, 0.008, 0.004], [0.2, 0.03, -0.004], [0.27, 0.022, 0]], 0.02), wood],
    [tube([[-0.15, 0.01, 0.006], [-0.2, 0.075, 0.012], [-0.245, 0.09, 0.01]], 0.011), pale],
    [tube([[0.08, 0.008, 0.002], [0.13, 0.085, -0.008], [0.12, 0.13, -0.012]], 0.012), pale],
    [tube([[0.19, 0.028, 0], [0.25, 0.085, 0.01]], 0.009), wood],
  ];
  for (const [x, y, z, r] of [[-0.25, -0.01, 0, 0.022], [0.27, 0.022, 0, 0.021], [-0.245, 0.09, 0.01, 0.012], [0.12, 0.13, -0.012, 0.013], [0.25, 0.085, 0.01, 0.01]]) list.push([new THREE.SphereGeometry(r, 10, 7).translate(x, y, z), 0xc8ab88]);
  return still(u, list, 'branch', { glow: 0.22 });
}
