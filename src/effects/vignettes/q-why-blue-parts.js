// なぜ: the hilltop (grass, flowers, far hills, one small cloud), the old straw hat, and the fan of colours in the sunlight.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, lathe, ball, ring, sheet } from './toy-people-kit.js';
import { rand } from './timeline.js';
import { many } from '../pieces/kit-things.js';

// height (u) of the near hill at (x, z): a round top, falling to the sides and toward us
export function hillY(x, z) {
  const side = Math.max(0, 1 - ((x - 0.8) / 0.63) ** 2), k = Math.min(1, Math.max(0, (z - 0.02) / 0.32));
  return 0.22 * side ** 0.75 * (1 - k * k * (3 - 2 * k) * 0.96);
}
export function hill(u, L) {
  const g = new THREE.Group(); g.name = 'hill';
  const col = new THREE.Color(), dark = new THREE.Color(0x2c6a28), light = new THREE.Color(0x78bc3c);
  const make = (name, nx, nz, x0, x1, z0, z1, fy, shade) => {
    const geo = new THREE.PlaneGeometry(1, 1, nx, nz), p = geo.attributes.position, uv = geo.attributes.uv, colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = x0 + uv.getX(i) * (x1 - x0), z = z1 - uv.getY(i) * (z1 - z0), y = fy(x, z);
      const at = L(x, y, z); p.setXYZ(i, at.x, at.y, at.z); shade(col, x, y, z); colors.push(col.r, col.g, col.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x1c4410, side: THREE.DoubleSide })); m.name = name; g.add(m); return m;
  };
  const patch = (x, z) => 0.5 + 0.3 * Math.sin(x * 23 + z * 31) * Math.sin(x * 11 - z * 17) + 0.2 * Math.sin(x * 57 + z * 49);
  make('near-hill', 70, 24, 0.18, 1.43, -0.22, 0.34, (x, z) => z > 0.335 || z < -0.215 ? 0 : hillY(x, z), (c, x, y, z) => c.copy(dark).lerp(light, Math.min(1, Math.max(0, y * 3 + patch(x, z) * 0.45 - 0.05))));
  // two ridges far behind
  [[-0.34, 0x3f8a68, 0.26, 7.1], [-0.42, 0x5a96b0, 0.38, 4.3]].forEach(([z, c, h, s], i) => {
    const top = (x) => (h + 0.05 * Math.sin(x * s * 1.7 + i) + 0.025 * Math.sin(x * s * 4.1)) * Math.min(1, (x - 0.36) * 4 + 0.15) * Math.min(1, (1.46 - x) * 4 + 0.2);
    const geo = new THREE.PlaneGeometry(1, 1, 60, 1), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let k = 0; k < p.count; k++) { const x = 0.38 + uv.getX(k) * 1.06, at = L(x, uv.getY(k) > 0.5 ? top(x) : 0.04, z); p.setXYZ(k, at.x, at.y, at.z); }
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.name = 'far-ridge'; g.add(m);
  });
  // grass tufts and small white and yellow flowers
  const blade = (dx, h, lean) => [sheet(4, 1, (s, t) => [dx + lean * s * s + (t - 0.5) * 0.008 * (1 - s), h * s, 0]), 0x6cb436];
  const tufts = many([blade(-0.008, 0.038, -0.018), blade(0, 0.052, 0.004), blade(0.008, 0.034, 0.018)].map(([geo, c]) => [geo.scale(u, u, u), c]), 130, 0.55);
  tufts.material.side = THREE.DoubleSide; tufts.name = 'grass';
  const flowers = many([[ball(0.009 * u, 0, 0.022 * u, 0, 1, 0.7, 1, 8), 0xffffff], [ball(0.0045 * u, 0, 0.026 * u, 0.006 * u, 1, 1, 1, 6), 0xffd020]], 36, 0.7); flowers.name = 'flowers';
  const spot = (i, k) => { const x = 0.24 + rand(i, k) * 1.12, z = -0.2 + rand(i, k + 1) * 0.52; return [x, hillY(x, z), z]; };
  for (let i = 0; i < 36; i++) { const [x, y, z] = spot(i, 7), at = L(x, y, z); flowers.set(i, at.x, at.y, at.z, 0.7 + rand(i, 9) * 0.6, 0); }
  flowers.commit(); g.add(tufts, flowers);
  const at = [...Array(130)].map((_, i) => { const [x, y, z] = spot(i, 1); return [L(x, y - 0.004, z), 0.7 + rand(i, 3) * 0.6]; });
  return { group: g, step(f) { at.forEach(([p, s], i) => tufts.set(i, p.x, p.y, p.z, s, 0.16 * Math.sin(f * Math.PI * 4 + p.x * 9 / u))); tufts.commit(); } };
}
export const cloud = (u) => still(u, [[ball(0.055, 0, 0.01, 0), 0xffffff], [ball(0.04, -0.06, -0.008, 0.005), 0xf0f6ff], [ball(0.043, 0.058, -0.006, 0.004), 0xf4f8ff], [ball(0.028, 0.105, -0.018, 0), 0xe4eeff], [ball(0.026, -0.105, -0.02, 0), 0xe4eeff], [ball(0.045, 0, -0.022, 0.012, 2, 0.55, 1), 0xe8f0ff]], 'cloud', { glow: 0.65, roughness: 1 });
// a straw hat; its origin is where it sits on the head
export const hat = (u) => still(u, [[lathe([[0.001, 0.078], [0.06, 0.074], [0.092, 0.05], [0.102, 0.008], [0.17, 0.0], [0.178, 0.008], [0.168, 0.012], [0.106, 0.018], [0.001, 0.02]]), 0xe0b860],
  [ring(0.101, 0.011, 0, 0.022, 0), 0x6a2a20]], 'straw-hat', { glow: 0.28 });
// two white butterflies: wing(i, side) flaps as the loop runs
export function butterflies(u, L) {
  const m = many([[ball(0.016 * u, 0.015 * u, 0, 0, 1, 0.12, 0.8, 8), 0xfff4a0]], 4, 0.8); m.name = 'butterflies'; m.userData.flies = true;
  return { mesh: m, step(f) {
    for (let i = 0; i < 2; i++) {
      const a = f * Math.PI * 2 + i * 2.6, at = L((i ? 1.3 : 0.3) + 0.05 * Math.sin(a), 0.3 + 0.04 * Math.sin(a * 3 + i), 0.12), flap = 0.9 * Math.abs(Math.sin(f * Math.PI * 24 + i));
      m.set(i * 2, at.x, at.y, at.z, 1, flap); m.set(i * 2 + 1, at.x, at.y, at.z, 1, Math.PI - flap);
    }
    m.commit();
  } };
}
// sunlight opening into a fan: fan 0..1 opens it, only 0..1 takes every colour but blue away, spread 0..1 fills the sky with blue
export function fan(u, { w = 1.3, h = 1.1 } = {}) {
  const U = { open: { value: 0 }, only: { value: 0 }, spread: { value: 0 }, fade: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float open, only, spread, fade; varying vec2 q;
      vec3 band(float k){ return k < .2 ? vec3(.95,.12,.08) : k < .4 ? vec3(1.,.55,.03) : k < .6 ? vec3(.95,.85,.05) : k < .8 ? vec3(.12,.75,.2) : vec3(.04,.2,1.); }
      void main(){ vec2 d = (q - vec2(.96, .97)) * vec2(1.2, 1.); float r = length(d), a = atan(-d.y, -d.x);
        float k = (a - .08) / 1.35, i = floor(k * 5.), f = fract(k * 5.), blue = step(4., i);
        vec3 c = mix(band(k), band(k + .2), smoothstep(.75, 1., f));
        float inFan = smoothstep(0., .05, k) * smoothstep(1.06, .96, k) * (1. - smoothstep(open * 1.25 - .15, open * 1.25, r)) * smoothstep(.04, .2, r);
        float bands = inFan * mix(1., blue, only) * .62 * (1. - smoothstep(.85, 1.25, r)) * (1. - spread * .8);
        vec2 e = (q - .5) * 2.; float wash = spread * .75 * (1. - smoothstep(.35, 1., length(e))) ;
        float A = clamp(bands + wash, 0., .8); vec3 C = (c * bands + vec3(.02,.3,1.) * wash) / max(bands + wash, .001);
        gl_FragColor = vec4(C, A * fade);
        #include <colorspace_fragment>
      }` }));
  m.name = 'light-fan'; m.userData.flies = true; m.renderOrder = -1;
  m.set = (open, only, spread, fade) => { U.open.value = open; U.only.value = only; U.spread.value = spread; U.fade.value = fade; m.visible = fade > 0.005; };
  return m;
}
export const sunDot = (u) => still(u, [[G.sphere(0.04), 0xfff0b0]], 'sun', { glow: 1 });
