// Props of 教会: the hill and its winding path, stone wall and camellias, the sea, the small white wooden church with its
// tower, bell and coloured windows, doves and rain clouds. All lengths x u. `paint` collects every lit material, so the
// scene can dim them under cloud and at dusk.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { ball, tube, lathe } from './toy-people-kit.js';
import { solid, rbox, mat } from './scene-kit.js';
import { rand, lerp } from './timeline.js';

export function palette() {
  const lit = [];
  const paint = (color, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, emissive: color, emissiveIntensity: 0.16, ...extra });
    lit.push({ m, base: new THREE.Color(color) }); return m;
  };
  return { lit, paint };
}

// the hill: height at (x, z)
export const PEAK = { x: 0.82, z: -0.06, h: 0.2 };
export function ground(x, z) {
  const d = Math.hypot((x - PEAK.x) / 0.58, (z - PEAK.z) / 0.42), k = Math.min(1, Math.max(0, (d - 0.38) / 0.66));
  return Math.max(0.004, PEAK.h * (1 - k * k * (3 - 2 * k)) + 0.006 * Math.sin(x * 23) * Math.sin(z * 19) * k);
}
const PATH = [[0.3, 0.33], [0.48, 0.3], [0.72, 0.27], [0.74, 0.22], [0.58, 0.18], [0.56, 0.13], [0.66, 0.1], [0.73, 0.08]];
const curve = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => new THREE.Vector3(x, 0, z)));

// a flat grid laid onto the hill: fn(i, k) -> [x, z]
function drape(nu, nv, fn, lift = 0, colour = null) {
  const pos = [], idx = [], col = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const [x, z] = fn(i / nu, j / nv); pos.push(x, ground(x, z) + lift, z);
    if (colour) col.push(...colour(x, z).toArray());
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (colour) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
export { drape };

export function land(u, { paint }) {
  const g = new THREE.Group(); g.name = 'land';
  const grass = paint(0xffffff, { vertexColors: true, emissive: 0x16240a, emissiveIntensity: 1 }), a = new THREE.Color(0x5f9434), b = new THREE.Color(0x8db342), c = new THREE.Color();
  g.add(solid(u, grass, 'hill', drape(90, 48, (i, j) => [0.16 + i * 1.3, -0.3 + j * 0.66], 0, (x, z) => c.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(x * 31 + Math.sin(z * 17) * 3) * Math.sin(z * 27)))));
  g.add(solid(u, paint(0x5a4630), 'earth-edge', drape(60, 1, (i, j) => [0.16 + i * 1.3, 0.36 + j * 0.001], 0).translate(0, -0.012, 0.001)));
  const side = (i, j, w) => { const p = curve.getPoint(i), t = curve.getTangent(i), n = Math.hypot(t.x, t.z) || 1; return [p.x - t.z / n * (j - 0.5) * w, p.z + t.x / n * (j - 0.5) * w]; };
  g.add(solid(u, paint(0xd9c196), 'path', drape(90, 4, (i, j) => side(i, j, lerp(0.075, 0.05, i)), 0.005)));
  const stones = [];
  for (let i = 0; i < 46; i++) { const k = i / 47 + 0.01, [x, z] = side(k, 0, lerp(0.11, 0.08, k)); if (x > 0.2) stones.push(ball(0.014 + rand(i, 1) * 0.004, x, ground(x, z) + 0.01, z, 1.15, 0.75, 1, 9), ball(0.01, x + 0.008, ground(x, z) + 0.025, z, 1.2, 0.7, 1, 8)); }
  g.add(solid(u, paint(0xaaa49a), 'wall', ...stones));
  const leaves = [], reds = [];
  [[0.27, 0.22, 1.1], [0.42, 0.12, 0.9], [1.17, 0.19, 1.15], [1.33, 0.08, 0.95], [1.02, 0.28, 0.8]].forEach(([x, z, s], i) => {
    const y = ground(x, z);
    for (let j = 0; j < 9; j++) leaves.push(ball((0.024 + rand(i, j) * 0.012) * s, x + (rand(i, j + 1) - 0.5) * 0.09 * s, y + (0.018 + rand(i, j + 2) * 0.045) * s, z + (rand(i, j + 3) - 0.5) * 0.04, 1, 0.9, 1, 12));
    for (let j = 0; j < 6; j++) {
      const fx = x + (rand(i, j + 20) - 0.5) * 0.1 * s, fy = y + (0.02 + rand(i, j + 30) * 0.06) * s, fz = z + 0.038 * s;
      for (let p = 0; p < 5; p++) reds.push(ball(0.0075 * s, fx + Math.cos(p * 1.256) * 0.008 * s, fy + Math.sin(p * 1.256) * 0.008 * s, fz, 1, 1, 0.45, 8));
    }
  });
  g.add(solid(u, paint(0x2c5a30, { roughness: 0.45 }), 'camellia', ...leaves), solid(u, paint(0xd8243a), 'camellia-red', ...reds));
  const blades = [];
  for (let i = 0; i < 150; i++) { const x = 0.19 + rand(i, 5) * 1.22, z = -0.05 + rand(i, 6) * 0.39; for (let j = 0; j < 3; j++) blades.push(G.cyl(0.0003, 0.0028, 0.022 + rand(i, j) * 0.014, 0, 0.012, 0, 0, 0, (j - 1) * 0.5, 4).translate(x, ground(x, z), z)); }
  g.add(solid(u, paint(0x77a838), 'tufts', ...blades));
  const isle = (x, w, h) => [-0.45, 0.1, 0.6].map((d, i) => ball(1, 0, 0, 0, 1, 1, 1, 20).scale(w * [0.65, 0.8, 0.5][i], h * [0.6, 1, 0.45][i], 0.012).translate(x + d * w, 0.14, -0.505 + i * 0.002));
  g.add(solid(u, paint(0x2f5c52, { emissiveIntensity: 0.25 }), 'islands', ...isle(0.4, 0.09, 0.05), ...isle(1.31, 0.11, 0.07)));
  const sea = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { k: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float k; uniform vec3 tint; varying vec2 q;
      void main(){ float a = k * 6.28318, w = sin(q.x * 90.0 + q.y * 30.0 + a * 3.0) * sin(q.x * 37.0 - q.y * 60.0 - a * 2.0);
        vec3 c = mix(vec3(0.05,0.46,0.56), vec3(0.62,0.86,0.86), q.y);
        c += vec3(1.0,0.92,0.7) * smoothstep(0.6, 0.95, w) * 0.45;
        float soft = smoothstep(0.0, 0.14, q.x) * smoothstep(0.0, 0.14, 1.0 - q.x) * smoothstep(0.0, 0.03, 1.0 - q.y);
        gl_FragColor = vec4(c * tint, soft); }`,
  });
  g.add(solid(u, sea, 'sea', new THREE.PlaneGeometry(1.24, 0.22).rotateX(-Math.PI / 2 + 1.1).translate(0.89, 0.085, -0.4)));
  return g;
}

// an arched outline, its foot at y 0
const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.closePath(); return s; };
const flat = (shape) => new THREE.ShapeGeometry(shape, 20);
const GLASS = [0xd8313c, 0x2f62d8, 0xf0b02c];

export function church(u, { paint }) {
  const g = new THREE.Group(); g.name = 'church';
  const white = paint(0xf6f2e8, { emissiveIntensity: 0.22 }), trim = paint(0xd9d3c4), slate = paint(0x45648c, { roughness: 0.55, metalness: 0.15 }), wood = paint(0x7a4a2a);
  const glass = GLASS.map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  const walls = [], frames = [], roofs = [], panes = [[], [], []];
  // the nave: a gabled house, its length along z
  const house = new THREE.Shape(); house.moveTo(-0.125, 0); house.lineTo(0.125, 0); house.lineTo(0.125, 0.19); house.lineTo(0, 0.3); house.lineTo(-0.125, 0.19); house.closePath();
  walls.push(new THREE.ExtrudeGeometry(house, { depth: 0.34, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003 }).translate(0, 0, -0.2));
  for (const s of [-1, 1]) {
    roofs.push(rbox(0.19, 0.016, 0.39, 0.005).rotateZ(-s * 0.722).translate(s * 0.068, 0.25, -0.03));
    for (let i = 0; i < 4; i++) roofs.push(rbox(0.006, 0.005, 0.39, 0.002).translate(0, 0.01, 0).translate(-0.065 + i * 0.044, 0, 0).rotateZ(-s * 0.722).translate(s * 0.068, 0.25, -0.03));
    frames.push(rbox(0.012, 0.19, 0.012, 0.003).translate(s * 0.127, 0.095, 0.143), rbox(0.012, 0.19, 0.012, 0.003).translate(s * 0.127, 0.095, -0.2));
  }
  for (let y = 0.035; y < 0.18; y += 0.028) frames.push(rbox(0.004, 0.0025, 0.34, 0.001).translate(0.1285, y, -0.03));
  // three tall arched windows in the side
  [-0.135, -0.035, 0.065].forEach((z, i) => {
    const put = (geo, dx) => geo.rotateY(Math.PI / 2).translate(dx, 0.045, z);
    frames.push(put(G.slab(arch(0.064, 0.13), 0.006, 0.003), 0.131).translate(0, -0.006, 0), rbox(0.014, 0.008, 0.074, 0.002).translate(0.134, 0.035, z));
    for (let row = 0; row < 3; row++) {
      const pane = row < 2 ? (() => { const r = new THREE.Shape(); r.moveTo(-0.023, 0); r.lineTo(0.023, 0); r.lineTo(0.023, 0.034); r.lineTo(-0.023, 0.034); return flat(r); })() : flat(arch(0.046, 0.042));
      panes[(row + i) % 3].push(put(pane, 0.1385).translate(0, row * 0.0365, 0));
    }
    frames.push(rbox(0.004, 0.118, 0.004, 0.001).translate(0.14, 0.102, z));
  });
  // the tower over the door: shaft, open belfry, spire and cross
  walls.push(rbox(0.14, 0.4, 0.13, 0.004).translate(0, 0.2, 0.13));
  frames.push(rbox(0.162, 0.018, 0.152, 0.005).translate(0, 0.402, 0.13), rbox(0.162, 0.018, 0.152, 0.005).translate(0, 0.565, 0.13));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) walls.push(rbox(0.026, 0.15, 0.026, 0.005).translate(sx * 0.058, 0.485, 0.13 + sz * 0.053));
  for (const sz of [-1, 1]) walls.push(G.torus(0.045, 0.009, Math.PI, 0, 0.51, 0.13 + sz * 0.056));
  for (const sx of [-1, 1]) walls.push(G.torus(0.04, 0.009, Math.PI, 0, 0.51, 0, 0).rotateY(Math.PI / 2).translate(sx * 0.061, 0, 0.13));
  roofs.push(new THREE.CylinderGeometry(0.004, 0.103, 0.24, 8, 1).rotateY(Math.PI / 8).translate(0, 0.69, 0.13), new THREE.CylinderGeometry(0.103, 0.11, 0.016, 8).rotateY(Math.PI / 8).translate(0, 0.578, 0.13));
  g.add(solid(u, paint(0xe2b84a, { metalness: 0.5, roughness: 0.3, emissiveIntensity: 0.35 }), 'cross', rbox(0.014, 0.1, 0.014, 0.003).translate(0, 0.855, 0.13), rbox(0.062, 0.014, 0.014, 0.003).translate(0, 0.875, 0.13), ball(0.012, 0, 0.805, 0.13)));
  // rose window over the door
  const RZ = 0.197, RY = 0.245;
  for (let i = 0; i < 8; i++) {
    const w = new THREE.Shape(); w.moveTo(0, 0); w.lineTo(0.049 * Math.cos(i * Math.PI / 4), 0.049 * Math.sin(i * Math.PI / 4)); w.absarc(0, 0, 0.049, i * Math.PI / 4, (i + 1) * Math.PI / 4, false); w.closePath();
    panes[[0, 1, 2, 0, 1, 2, 1, 2][i]].push(flat(w).translate(0, RY, RZ + 0.006));
    if (i < 4) frames.push(rbox(0.096, 0.0028, 0.004, 0.001).rotateZ(i * Math.PI / 4).translate(0, RY, RZ + 0.009));
  }
  frames.push(G.torus(0.051, 0.0055, Math.PI * 2, 0, RY, RZ + 0.003), ball(0.008, 0, RY, RZ + 0.01), G.slab(arch(0.114, 0.165), 0.008, 0.003).translate(0, 0.012, 0.194));
  // steps
  g.add(solid(u, paint(0xc4bcae), 'steps', rbox(0.17, 0.02, 0.07, 0.004).translate(0, 0.008, 0.225), rbox(0.14, 0.02, 0.04, 0.004).translate(0, 0.026, 0.21)));
  g.add(solid(u, white, 'walls', ...walls), solid(u, trim, 'trim', ...frames), solid(u, slate, 'roofs', ...roofs));
  panes.forEach((p, i) => g.add(solid(u, glass[i], `glass-${i}`, ...p)));
  // the doorway: warm inside, two leaves that open outwards
  const inside = new THREE.MeshBasicMaterial({ color: 0x2a1c14 });
  g.add(solid(u, inside, 'inside', flat(arch(0.094, 0.15)).translate(0, 0.036, 0.1995)));
  const doors = [-1, 1].map((s) => {
    const hinge = new THREE.Group(); hinge.name = 'door'; hinge.position.set(s * 0.047 * u, 0.036 * u, 0.204 * u);
    const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.lineTo(-s * 0.047, 0); leaf.lineTo(-s * 0.047, 0.15); leaf.quadraticCurveTo(-s * 0.005, 0.142, 0, 0.103); leaf.closePath();
    hinge.add(solid(u, wood, 'door-leaf', G.slab(leaf, 0.006, 0.002)), solid(u, paint(0xd8b04a), 'door-knob', ball(0.0055, -s * 0.038, 0.07, 0.009)));
    g.add(hinge); return { hinge, s };
  });
  // the bell on its yoke
  const bell = new THREE.Group(); bell.name = 'bell'; bell.position.set(0, 0.545 * u, 0.13 * u); g.add(bell);
  bell.add(solid(u, paint(0xc08a34, { metalness: 0.5, roughness: 0.3, emissiveIntensity: 0.4 }), 'bell-bronze', lathe([[0.001, -0.015], [0.018, -0.02], [0.026, -0.04], [0.029, -0.068], [0.037, -0.088], [0.047, -0.1], [0.042, -0.104], [0.001, -0.092]]), ball(0.013, 0, -0.108, 0)));
  g.add(solid(u, wood, 'yoke', rbox(0.11, 0.016, 0.022, 0.004).translate(0, 0.548, 0.13)));
  return { group: g, doors, bell, glass, inside };
}

// the doves: one instanced mesh for all bodies and one for each wing
export function doves(u, m, n) {
  const f = (s) => { const w = new THREE.Shape(); w.moveTo(0.016, 0); w.quadraticCurveTo(0.012, 0.045, -0.022, 0.066); w.quadraticCurveTo(-0.02, 0.03, -0.02, 0); w.closePath(); return G.slab(w, 0.003, 0.001).rotateX(s * Math.PI / 2); };
  const body = merge([ball(0.022, 0, 0, 0, 1.5, 0.85, 0.9, 16), ball(0.012, 0.031, 0.012, 0, 1, 1, 1, 12), G.cyl(0.001, 0.005, 0.014, 0.046, 0.01, 0, 0, 0, -Math.PI / 2), ball(0.018, -0.036, 0.002, 0, 1.4, 0.2, 0.9, 10)]);
  return [body, f(-1), f(1)].map((geo, i) => {
    const mesh = new THREE.InstancedMesh(geo.scale(u, u, u), m, n); mesh.name = i ? 'dove-wing' : 'dove-body'; mesh.frustumCulled = false; mesh.userData.flies = true; return mesh;
  });
}

export function cloud(u, m, seed) {
  const puffs = [ball(0.075, 0, 0, 0, 1.3, 0.75, 0.6)];
  for (let i = 0; i < 7; i++) puffs.push(ball(0.035 + rand(seed, i) * 0.025, -0.13 + i * 0.043, (rand(seed, i + 9) - 0.35) * 0.05, rand(seed, i + 20) * 0.03, 1.1, 0.85, 0.7, 18));
  return solid(u, m, 'cloud', ...puffs);
}
