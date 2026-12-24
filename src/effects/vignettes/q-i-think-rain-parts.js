// Props for 思う (q-i-think-rain): promenade, sea, bench, sun, clouds, the thought picture, umbrella, ice cream.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { glow, rbox, solid, mat } from './scene-kit.js';

const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r).translate(x, y, z);
const rod = (a, b, r, seg = 10) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), len = D.length();
  const g = new THREE.CylinderGeometry(r, r, len, seg).translate(0, len / 2, 0);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())).translate(...a);
};

// the sea behind the promenade: moving lines of light (ph 0..1 over the loop)
export function sea(u, w, h) {
  const uniforms = { ph: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){
      float T = 6.2831853, y = q.y;
      vec3 c = mix(vec3(.10,.55,.66), vec3(.04,.26,.50), smoothstep(.1,1.,y));
      float band = sin(y * y * 150. + sin(q.x * 19. + ph * T) * 1.6 - ph * T * 2.);
      c += vec3(.30,.40,.42) * smoothstep(.82, 1., band) * (.55 + .45 * sin(q.x * 57. + y * 31. + ph * T * 3.));
      c = mix(c, vec3(.72,.88,.95), smoothstep(.955, 1., y));
      gl_FragColor = vec4(c, smoothstep(0., .07, q.x) * smoothstep(1., .93, q.x)); }` });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u).translate(0, h * u / 2, 0), m); s.name = 'sea';
  s.userData.set = (p) => { uniforms.ph.value = p; };
  return s;
}

export function promenade(u) {
  const g = new THREE.Group(); g.name = 'promenade';
  g.add(solid(u, mat.stone(u, 0xd9c29a), 'paving', box(1.22, 0.04, 0.6, 0, -0.02, -0.15)));
  const lines = []; for (let i = 0; i < 7; i++) lines.push([box(0.006, 0.004, 0.57, -0.54 + i * 0.18, 0.001, -0.15, 0.001), 0xa8906c]);
  lines.push([box(1.2, 0.004, 0.006, 0, 0.001, -0.1, 0.001), 0xa8906c]);
  g.add(still(u, lines, 'joints'));
  return g;
}
export function railing(u, w) {
  const list = [[rod([-w / 2, 0.2, 0], [w / 2, 0.2, 0], 0.012), 0xf4f1ea], [rod([-w / 2, 0.1, 0], [w / 2, 0.1, 0], 0.007), 0xf4f1ea]];
  for (let i = 0; i <= 6; i++) { const x = -w / 2 + (i / 6) * w; list.push([rod([x, 0, 0], [x, 0.205, 0], 0.01), 0xf4f1ea], [ball(0.018, x, 0.212, 0), 0xf4f1ea]); }
  return still(u, list, 'railing');
}
// a slatted bench, seat top at y = h, w wide
export function bench(u, w, h) {
  const g = new THREE.Group(); g.name = 'bench';
  const wood = [], iron = [];
  for (const z of [-0.085, -0.02, 0.045]) wood.push(box(w, 0.018, 0.055, 0, h - 0.009, z));
  for (const y of [h + 0.085, h + 0.165]) wood.push(box(w, 0.055, 0.016, 0, y, -0.135 - (y - h) * 0.12));
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.03);
    iron.push(rod([x, 0, 0.05], [x, h - 0.02, 0.05], 0.013), rod([x, 0, -0.11], [x, h - 0.02, -0.11], 0.013), rod([x, h - 0.025, -0.11], [x, h + 0.2, -0.165], 0.012),
      rod([x, h - 0.025, -0.11], [x, h - 0.025, 0.06], 0.012));
  }
  g.add(solid(u, mat.wood(u, 0x9a5c2c), 'slats', ...wood), solid(u, mat.lacquer(0x1f4a44), 'bench-iron', ...iron));
  return g;
}
export function sun(u) {
  const g = new THREE.Group(); g.name = 'sun';
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.075 * u, 40), new THREE.MeshBasicMaterial({ color: 0xffe36a })); disc.name = 'sun-disc';
  const halo = glow(u, { color: 0xffd860, w: 0.44 }); halo.set(0.7, 0); g.add(halo, disc);
  return g;
}
// a puffy cloud, about 0.3 wide; its material is its own so it can darken
export function cloud(u, name) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.45 });
  const P = [[0, 0, 0, 0.085], [-0.09, -0.015, 0, 0.062], [0.095, -0.012, 0, 0.066], [-0.04, 0.045, -0.01, 0.062], [0.05, 0.038, 0.01, 0.058], [-0.145, -0.035, 0, 0.038], [0.15, -0.035, 0, 0.04], [0.01, -0.03, 0.03, 0.065]];
  const c = solid(u, m, name, ...P.map(([x, y, z, r]) => new THREE.SphereGeometry(r, 22, 16).scale(1, 0.85, 0.7).translate(x, y, z)));
  c.userData.tint = (col, lit) => { m.color.copy(col); m.emissive.copy(col); m.emissiveIntensity = lit; };
  return c;
}

// the thought: a soft white cloud (0.48 x 0.33) with a rainy picture of the same bench inside
export function thought(u) {
  const g = new THREE.Group(); g.name = 'thought';
  const white = new THREE.MeshBasicMaterial({ color: 0xfdfbf6 });
  const puffs = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; puffs.push(new THREE.SphereGeometry(0.052 + 0.012 * (i % 2), 20, 14).scale(1, 1, 0.3).translate(0.19 * Math.cos(a), 0.12 * Math.sin(a), -0.02)); }
  puffs.push(new THREE.SphereGeometry(1, 36, 24).scale(0.21, 0.14, 0.02).translate(0, 0, -0.02));
  g.add(solid(u, white, 'thought-cloud', ...puffs));
  // the picture: a grey wet oval
  const geo = new THREE.CircleGeometry(1, 56).scale(0.196 * u, 0.128 * u, 1), p = geo.attributes.position, col = [], top = new THREE.Color(0x44546c), low = new THREE.Color(0x8194aa), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.copy(low).lerp(top, (p.getY(i) / (0.128 * u) + 1) / 2); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const sky = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); sky.name = 'thought-sky'; sky.position.z = 0.004 * u; g.add(sky);
  const small = [[box(0.29, 0.022, 0.012, 0, -0.092, 0.014, 0.004), 0x56677c]];
  const W = 0x8a4c22, I = 0x17302e;
  small.push([box(0.2, 0.02, 0.012, 0, -0.045, 0.02, 0.003), W], [box(0.2, 0.018, 0.012, 0, -0.012, 0.016, 0.003), W], [box(0.2, 0.018, 0.012, 0, 0.012, 0.016, 0.003), W]);
  for (const x of [-0.088, 0.088]) small.push([box(0.012, 0.075, 0.012, x, -0.05, 0.018, 0.003), I], [box(0.01, 0.05, 0.01, x, 0.0, 0.012, 0.002), I]);
  for (const [x, y, r] of [[-0.075, 0.072, 0.032], [-0.03, 0.085, 0.042], [0.025, 0.082, 0.038], [0.07, 0.07, 0.03]]) small.push([ball(r, x, y, 0.02, 1, 0.8, 0.3), 0x2c3648]);
  g.add(still(u, small, 'thought-picture', { glow: 0.35 }));
  const drops = many([[G.capsule(0.0028 * u, 0.024 * u, 0, 0, 0), 0xe4f2ff]], 26, 1); drops.name = 'thought-rain'; drops.position.z = 0.032 * u; g.add(drops);
  g.userData.rain = (ph) => {
    for (let i = 0; i < 26; i++) {
      const f = (ph * 14 + i * 0.5698) % 1, x = -0.15 + ((i * 0.7549) % 1) * 0.31, y = 0.065 - f * 0.15;
      const edge = 1 - (x / 0.19) ** 2 - (y / 0.12) ** 2;
      drops.set(i, (x - f * 0.02) * u, y * u, 0, edge > 0.08 ? 1 : 0, -0.14);
    }
    drops.commit();
  };
  return g;
}
export function puff(u, r, name) {
  return solid(u, new THREE.MeshBasicMaterial({ color: 0xfdfbf6 }), name, new THREE.SphereGeometry(r, 20, 14).scale(1, 0.82, 0.4));
}

// umbrella: origin at the grip, shaft along +y to the tip at len; set(open) opens the canopy
export function umbrella(u, len = 0.44, R = 0.26) {
  const g = new THREE.Group(); g.name = 'umbrella';
  g.add(still(u, [[rod([0, -0.02, 0], [0, len + 0.03, 0], 0.008), 0x3a2c2c], [tube([[0, -0.02, 0], [0, -0.055, 0], [-0.015, -0.07, 0], [-0.033, -0.055, 0]], 0.011), 0x6a3c22], [ball(0.012, 0, len + 0.035, 0), 0x6a3c22]], 'umbrella-shaft'));
  const red = new THREE.MeshStandardMaterial({ color: 0xc62f36, emissive: 0xc62f36, emissiveIntensity: 0.22, roughness: 0.5, side: THREE.DoubleSide });
  const H = 0.11, dome = new THREE.SphereGeometry(1, 64, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = dome.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), scallop = Math.abs(Math.sin(a * 4));
    p.setXYZ(i, x * R * (1 - 0.05 * scallop * r), y * H + 0.035 * scallop * r ** 6 - 0.02 * r ** 8, z * R * (1 - 0.05 * scallop * r));
  }
  dome.computeVertexNormals(); dome.translate(0, -H, 0);
  const canopy = solid(u, red, 'umbrella-canopy', dome); canopy.position.y = len * u;
  const ribs = []; for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2; ribs.push([tube([0, 0.35, 0.65, 0.88, 1].map((r) => [Math.cos(a) * R * r, Math.sqrt(Math.max(0, 1 - r * r)) * H - H + (r === 1 ? -0.018 : 0.003), Math.sin(a) * R * r]), 0.0042, 20), 0x8c1c24]);
  }
  canopy.add(still(u, ribs, 'umbrella-ribs'));
  g.add(canopy);
  g.userData.set = (k) => {                       // 0 furled .. 1 open
    const e = k * k * (3 - 2 * k);
    canopy.scale.set(0.13 + 0.87 * e, 1 + 1.5 * (1 - e), 0.13 + 0.87 * e);
    canopy.position.y = (len + 0.01 * (1 - e)) * u;
  };
  return g;
}
// ice cream cone, origin where the hand holds it
export function iceCream(u) {
  return still(u, [[lathe([[0, -0.045], [0.02, -0.005], [0.031, 0.035], [0.033, 0.042], [0, 0.042]]), 0xd99a4e], [ball(0.037, 0, 0.058, 0), 0xf59ab0],
    [ball(0.03, 0.004, 0.102, 0), 0xfff0c8], [ball(0.008, 0.008, 0.132, 0.008), 0xc8283a]], 'ice-cream');
}
// rubber boots for somebody sitting: from just under the knee to the foot
export function boots(u, hx, z, footY) {
  const list = [];
  for (const s of [-1, 1]) {
    const x = s * hx;
    list.push([rod([x, footY - 0.005, z], [x, footY + 0.11, z + 0.006], 0.042, 20), 0x2f7d5a], [G.torus(0.042, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(x, footY + 0.11, z + 0.006), 0x1d5a40],
      [ball(0.048, x, footY - 0.008, z + 0.028, 1, 0.72, 1.5), 0x2f7d5a], [pillow(0.098, 0.016, 0.15, 0.4).translate(x, footY - 0.037, z + 0.028), 0x1d3a2c]);
  }
  return still(u, list, 'boots');
}
export function lenses(u, R, hc) {
  const list = [];
  for (const x of [-1, 1]) list.push([new THREE.SphereGeometry(R * 0.23, 24, 14).scale(1, 0.85, 0.18).rotateY(x * 0.3).translate(x * 0.37 * R, hc - 0.02 * R, 1.01 * R), 0x14141c]);
  return still(u, list, 'sunglass-lenses', { glow: 0.05, roughness: 0.15 });
}
