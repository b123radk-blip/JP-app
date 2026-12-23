// Props of 暑い: the window and sill, the old steel desk fan, the glass with its ice, the half unwrapped chocolate bar.
// Everything is built in unit space (u = 1 is the kanji's height) and scaled once.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const SILL = 0.26, EDGE = 0.2;                                 // the sill's top and its front edge
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, ...o });
const painted = (u, list, name, o = {}) => { const m = still(u, list, name); m.material = std({ vertexColors: true, ...o }); return m; };
const box = (w, h, d, x, y, z, rz = 0, e = 0.2) => { const g = pillow(w, h, d, e); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const mesh = (u, geo, mat, name) => { const m = new THREE.Mesh(geo.scale(u, u, u), mat); m.name = name; return m; };
const glowMat = (frag, uniforms = {}, add = true) => new THREE.ShaderMaterial({ uniforms: { heat: { value: 0 }, phase: { value: 0 }, ...uniforms }, transparent: add, depthWrite: !add,
  blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float heat; uniform float phase; varying vec2 vUv; void main() { ${frag} }` });
const card = (u, w, h, mat, name) => mesh(u, new THREE.PlaneGeometry(w, h), mat, name);

// the summer sky in the window, the sun an overexposed disc high up, hazy roofs and trees shaking in the heat
export function sky(u) {
  return card(u, 1.24, 0.9, glowMat(`
    vec2 p = vec2(vUv.x * 1.24, vUv.y * 0.9);
    vec3 c = mix(vec3(0.93, 0.83, 0.62), vec3(0.30, 0.55, 0.82), smoothstep(0.1, 0.85, vUv.y));
    c = mix(c, vec3(1.0, 0.95, 0.80), heat * 0.45);
    float wob = sin(p.y * 90.0 - phase * 14.0) * 0.008 + sin(p.y * 47.0 + phase * 9.0) * 0.006;
    float x = p.x + wob;
    float trees = 0.17 + 0.045 * abs(sin(x * 13.0)) + 0.03 * abs(sin(x * 31.0 + 1.0));
    c = mix(c, mix(vec3(0.50, 0.56, 0.42), vec3(0.85, 0.80, 0.62), heat * 0.6), smoothstep(0.006, -0.006, p.y - trees));
    float d = distance(p, vec2(0.3, 0.67));
    c += vec3(1.0, 0.86, 0.45) * exp(-d * d / (0.018 + 0.03 * heat)) * (0.65 + 0.25 * heat);
    c = mix(c, vec3(1.0, 1.0, 0.95), smoothstep(0.095, 0.075, d));
    gl_FragColor = vec4(c, 1.0);`, {}, false), 'window-sky');
}
export function frame(u) {
  const c = 0xe9dcc0, d = 0xcbb894;
  return painted(u, [[box(0.06, 0.92, 0.08, 0.19, 0.72, 0), c], [box(0.06, 0.92, 0.08, 1.43, 0.72, 0), c],
    [box(1.3, 0.06, 0.09, 0.81, 1.17, 0.005), c], [box(1.24, 0.22, 0.06, 0.81, 0.06, 0.38, 0, 0.12), 0xf2e2bc], [box(1.22, 0.04, 0.062, 0.81, 0.13, 0.381), 0xc7a87c], [box(0.032, 0.9, 0.04, 0.83, 0.72, 0), c], [box(1.24, 0.026, 0.035, 0.81, 0.78, -0.005), d]], 'window-frame', { roughness: 0.6 });
}
export function sill(u) {
  const list = [[box(1.34, 0.07, 0.5, 0.81, SILL - 0.035, EDGE - 0.25, 0, 0.14), 0xd9b98a], [box(1.3, 0.035, 0.03, 0.81, SILL - 0.085, EDGE - 0.04), 0xb8976a]];
  for (let i = 0; i < 7; i++) list.push([box(0.05 + 0.11 * ((i * 7) % 3) / 2, 0.0024, 0.006, 0.3 + i * 0.17, SILL, EDGE - 0.05 - ((i * 5) % 4) * 0.07), 0xa88a60]);   // worn paint
  return painted(u, list, 'sill', { roughness: 0.7 });
}
// hard shadows lying on the sill, thrown toward the viewer and left by the high sun
export function shadows(u) {
  const oval = (x, z, rx, rz, turn) => new THREE.CircleGeometry(1, 40).scale(rx, rz, 1).rotateZ(turn).rotateX(-Math.PI / 2).translate(x, SILL + 0.002, z);
  const list = [oval(1.06, 0.03, 0.2, 0.09, 0.35), oval(0.67, 0.07, 0.15, 0.075, 0.5), oval(0.42, 0.02, 0.17, 0.12, 0.3), oval(0.93, 0.1, 0.11, 0.035, 0.6)];
  const m = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0x2a1404, transparent: true, opacity: 0.5, depthWrite: false });
  const g = still(u, list.map((o) => [o, 0x000000]), 'shadows'); g.material = mat; g.renderOrder = 1; m.add(g); m.name = 'shadow-group'; return m;
}
export const bloom = (u, w, h, name, rgb, fall = 'pow(max(0.0, 1.0 - d), 1.6)') => { const m = card(u, w, h, glowMat(`float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(${rgb} * heat * ${fall}, 1.0);`), name); m.renderOrder = 8; return m; };
export function shimmer(u) {
  const m = card(u, 1.2, 0.3, glowMat(`
    float x = vUv.x * 24.0 + sin(vUv.y * 11.0 - phase * 12.0) * 1.6 + sin(vUv.y * 23.0 - phase * 19.0 + vUv.x * 7.0);
    float a = pow(0.5 + 0.5 * sin(x), 6.0) * sin(3.14159 * vUv.y) * sin(3.14159 * vUv.x);
    gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * a * heat * 0.22, 1.0);`), 'heat-shimmer');
  m.renderOrder = 7; return m;
}

// the fan: heavy enamel base with its neck; `head` swings on top of it
export function fan(u) {
  const enamel = 0x3f7f78, dark = 0x2a5652, chrome = std({ color: 0xc4ccd2, roughness: 0.25, metalness: 0.55, emissive: 0x303438 });
  const base = painted(u, [[lathe([[0, 0], [0.155, 0], [0.16, 0.02], [0.145, 0.04], [0.09, 0.06], [0.05, 0.09], [0.034, 0.12], [0, 0.125]]), enamel],
    [tube([[0, 0.1, -0.02], [0, 0.22, -0.09], [0, 0.36, -0.1], [0, 0.45, -0.07]], 0.028), enamel],
    [ball(0.035, 0, 0.45, -0.07), dark], [box(0.03, 0.02, 0.03, -0.05, 0.05, 0.12), 0x2a2622], [box(0.03, 0.02, 0.03, 0.05, 0.05, 0.12), 0xd8cdb0]], 'fan-base', { roughness: 0.3, metalness: 0.35 });
  const head = new THREE.Group(); head.name = 'fan-head';
  head.add(painted(u, [[G.capsule(0.078, 0.07, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0, -0.085), enamel], [G.torus(0.08, 0.008, Math.PI * 2, 0, 0, -0.07), dark], [ball(0.022, 0, 0.08, -0.1), dark]], 'fan-motor', { roughness: 0.3, metalness: 0.35 }));
  const wires = [], R = 0.245, ring = (r, z, t) => wires.push([new THREE.TorusGeometry(r, t, 10, 64).translate(0, 0, z), 0xffffff]);
  ring(R, 0.05, 0.011); ring(R * 0.97, 0.02, 0.006); ring(R * 0.97, 0.085, 0.006); ring(R * 0.64, 0.108, 0.0042); ring(R * 0.64, -0.01, 0.0042); ring(0.065, 0.122, 0.005);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, p = (r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    wires.push([tube([p(0.06, 0.122), p(R * 0.64, 0.108), p(R * 0.92, 0.085), p(R, 0.05), p(R * 0.92, 0.015), p(R * 0.64, -0.01), p(0.07, -0.025)], 0.0032), 0xffffff]); }
  const guard = still(u, wires, 'fan-guard'); guard.material = chrome; head.add(guard);
  const blades = new THREE.Group(); blades.name = 'fan-blades'; blades.position.z = 0.05 * u; head.add(blades);
  const s = new THREE.Shape(); s.moveTo(-0.025, 0.03); s.bezierCurveTo(-0.11, 0.08, -0.13, 0.2, -0.03, 0.212); s.bezierCurveTo(0.08, 0.23, 0.14, 0.11, 0.03, 0.03); s.closePath();
  const list = []; for (let i = 0; i < 3; i++) list.push([new THREE.ShapeGeometry(s, 32).rotateY(0.3).rotateZ(i * Math.PI * 2 / 3), 0xffffff]);
  const bl = still(u, list, 'fan-blade'); bl.material = std({ color: 0x74c8e0, roughness: 0.15, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false, emissive: 0x12404c }); blades.add(bl);
  const blur = mesh(u, new THREE.RingGeometry(0.05, 0.215, 48), new THREE.MeshBasicMaterial({ color: 0xbfe8f0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), 'fan-blur'); blur.position.z = 0.045 * u; head.add(blur);
  const hub = painted(u, [[ball(0.052, 0, 0, 0.115, 1, 1, 0.55), 0xd9a441], [G.torus(0.052, 0.007, Math.PI * 2, 0, 0, 0.115), 0xb8862c], [ball(0.012, 0, 0, 0.146), 0xffe6a0]], 'fan-hub', { roughness: 0.22, metalness: 0.5, emissive: 0x241804 }); head.add(hub);
  return { base, head, blades, chrome };
}
// two ribbons tied to the guard, streaming out on the fan's wind
export function ribbons(u) {
  const list = [[[-0.14, 0.17, 0.095], 0xf0503c, 0], [[-0.21, 0.035, 0.085], 0x1858c8, 2.3]];
  const pos = [], col = [], tag = [], idx = [], c = new THREE.Color(), N = 30;
  list.forEach(([p, color, off], k) => { c.set(color); for (let i = 0; i <= N; i++) { const s = i / N; for (const side of [-1, 1]) { pos.push(p[0] * u, p[1] * u, p[2] * u); col.push(c.r, c.g, c.b); tag.push(s, side, off); }
    if (i < N) { const a = k * (N + 1) * 2 + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('tag', new THREE.Float32BufferAttribute(tag, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ uniforms: { phase: { value: 0 }, u: { value: u } }, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 tag; attribute vec3 color; uniform float phase; uniform float u; varying vec3 vC;
      void main() { float s = tag.x, w = s * 19.0 - phase + tag.z; vec3 p = position;
        p += u * vec3(-0.27 * s + 0.012 * s * cos(w * 0.7), 0.036 * s * sin(w) - 0.035 * s * s + tag.y * 0.019 * cos(s * 7.0 - phase * 0.5 + tag.z), 0.2 * s + tag.y * 0.01 * sin(w));
        vC = color * (0.8 + 0.25 * cos(w)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }' });
  const r = new THREE.Mesh(g, m); r.name = 'ribbons'; r.frustumCulled = false; return r;
}

export const GLASS = { x: 0.74, z: 0.0, r: 0.132, h: 0.43 };
export const radiusAt = (y) => 0.105 + (GLASS.r - 0.105) * (y / GLASS.h);
export function glass(u) {
  const g = new THREE.Group(); g.name = 'glass'; g.position.set(0, 0, 0);
  const see = (color, opacity, o = {}) => std({ color, roughness: 0.06, transparent: true, opacity, depthWrite: false, ...o });
  const wall = mesh(u, lathe([[0, 0.012], [0.098, 0.012], [0.105, 0.02], [GLASS.r, GLASS.h]]), see(0xd8f4ff, 0.16, { side: THREE.DoubleSide }), 'glass-wall'); wall.renderOrder = 5;
  const shine = painted(u, [[new THREE.TorusGeometry(GLASS.r, 0.006, 10, 64).rotateX(Math.PI / 2).translate(0, GLASS.h, 0), 0xffffff], [new THREE.TorusGeometry(0.104, 0.008, 8, 48).rotateX(Math.PI / 2).translate(0, 0.016, 0), 0xd0eaf4],
    [tube([[-0.084, 0.06, 0.07], [-0.096, 0.36, 0.079]], 0.006), 0xffffff], [tube([[0.098, 0.08, 0.052], [0.108, 0.33, 0.058]], 0.0032), 0xffffff]], 'glass-shine', { roughness: 0.1, emissive: 0x506070 });
  const water = mesh(u, lathe([[0, 0.02], [0.098, 0.02], [0.101, 0.03], [0.122, 0.28], [0, 0.28]]), see(0x2a9cc8, 0.46, { emissive: 0x0a3040 }), 'water'); water.renderOrder = 3;
  const top = mesh(u, new THREE.TorusGeometry(0.115, 0.0045, 8, 56).rotateX(Math.PI / 2), see(0xeaffff, 0.9, { emissive: 0x408090 }), 'water-line'); top.renderOrder = 4;
  g.add(wall, shine, water, top);
  return { group: g, water, top };
}
// one ice cube whose melted shape (a small flat round sliver) is a second geometry blended in
export function iceCube(u) {
  const S = 0.114, a = new THREE.BoxGeometry(S, S, S, 10, 10, 10), p = a.attributes.position, v = new THREE.Vector3(), melted = [], r = S * 0.17;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = v.clone().clampScalar(-S / 2 + r, S / 2 - r), d = v.clone().sub(c).normalize(); v.copy(c).addScaledVector(d, r); p.setXYZ(i, v.x, v.y, v.z);
    const n = v.clone().normalize().multiplyScalar(S * 0.34); melted.push(n.x * 1.1 * u, n.y * 0.42 * u, n.z * 0.8 * u); }
  const tint = [], mid = new THREE.Color(0xffffff), rim = new THREE.Color(0x3f8fb4), c2 = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const at = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => Math.min(1, Math.max(0, (Math.abs(x) - S * 0.26) / (S * 0.2)))).sort((x, y) => y - x); c2.copy(mid).lerp(rim, at[1]).toArray(tint, i * 3); }
  a.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  a.computeVertexNormals(); const b = a.clone(); b.setAttribute('position', new THREE.Float32BufferAttribute(melted.map((x) => x / u), 3)); b.computeVertexNormals();
  a.scale(u, u, u); a.morphAttributes.position = [new THREE.Float32BufferAttribute(melted, 3)]; a.morphAttributes.normal = [b.attributes.normal];
  const m = new THREE.Mesh(a, std({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.86, emissive: 0x406878 })); m.name = 'ice'; m.renderOrder = 2;
  return { mesh: m };
}
export const puddle = (u) => {                                        // dark wet wood, its wavy lip catching the light
  const g = new THREE.RingGeometry(0.001, 1, 72, 24), p = g.attributes.position, col = [], wet = new THREE.Color(0x4a2c0c), lip = new THREE.Color(0xfff0c8), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), k = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7); c.copy(wet).lerp(lip, Math.hypot(x, y) > 0.975 ? 1 : 0).toArray(col, i * 3); p.setXY(i, x * k, y * k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.rotateX(-Math.PI / 2);
  const m = mesh(u, g, std({ vertexColors: true, roughness: 0.05, transparent: true, opacity: 0.7, depthWrite: false, emissive: 0x180e04 }), 'wet-ring'); m.renderOrder = 2; return m;
};

// the chocolate bar: squares on top, its front end over the sill's edge. Three shapes: firm, sagging, slumped.
export const BAR = { x: 0.4, w: 0.36, h: 0.08, back: -0.2, len: 0.54 };
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function chocoPoint(x, y, z, m, out) {                                // x across, y 0..h up, z from the back end
  const { w, h, len, back } = BAR, cell = len / 4, r = 0.016;
  const cx = Math.min(w / 2 - r, Math.max(r - w / 2, x)), cy = Math.min(h - r, Math.max(r, y)), cz = Math.min(len - r, Math.max(r, z));
  const dx = x - cx, dy = y - cy, dz = z - cz, l = Math.hypot(dx, dy, dz) || 1; let px = cx + dx / l * r, py = cy + dy / l * r, pz = cz + dz / l * r;
  const gx = Math.min(Math.abs(x), w / 2 - Math.abs(x)), zc = z % cell, gz = Math.min(zc, cell - zc);
  if (y > h * 0.55) py -= 0.028 * (1 - smooth(Math.min(gx, gz) / 0.024)) * (1 - m * 0.66) * smooth((y - h * 0.55) / (h * 0.45));   // grooves
  const soft = m * smooth((pz - 0.1) / 0.16);
  px *= 1 + soft * (0.22 - 0.2 * (py / h)) + m * 0.04; py *= 1 - 0.38 * soft - 0.1 * m;
  const lip = EDGE - back - 0.005;                                    // where the sill ends, along the bar
  let s = pz - lip, Z = pz + back, Y = SILL + py;
  if (s > 0) {
    const lobe = 1 + m * (0.42 * Math.exp(-(((px - 0.045) / 0.035) ** 2)) + 0.2 * Math.exp(-(((px + 0.085) / 0.028) ** 2))) * smooth((s - 0.04) / 0.1);
    s *= lobe;
    const R = 0.035, max = 0.04 + m * 1.52, th = Math.min(s / R, max), rest = Math.max(0, s - R * max), q = R + py;
    Z = EDGE - 0.005 + q * Math.sin(th) + rest * Math.cos(th);
    Y = SILL - R + q * Math.cos(th) - rest * Math.sin(th);
  }
  return out.set(BAR.x + px, Y, Z);
}
export function chocolate(u) {
  const { w, h, len } = BAR, geo = new THREE.BoxGeometry(w, h, len, 36, 5, 90), p = geo.attributes.position, v = new THREE.Vector3();
  const shape = (m) => { const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) chocoPoint(p.getX(i), p.getY(i) + h / 2, p.getZ(i) + len / 2, m, v).multiplyScalar(u).toArray(a, i * 3);
    const g = geo.clone(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals(); return g; };
  const a = shape(0), b = shape(0.5), c = shape(1);
  a.morphAttributes.position = [b.attributes.position, c.attributes.position]; a.morphAttributes.normal = [b.attributes.normal, c.attributes.normal];
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x74381a, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.2, emissive: 0x1c0a02 });
  const bar = new THREE.Mesh(a, mat); bar.name = 'chocolate'; bar.frustumCulled = false;
  const tip = chocoPoint(0.045, 0.02, len, 1, new THREE.Vector3());
  const strand = mesh(u, lathe([[0, -1], [0.014, -1], [0.0095, -0.7], [0.012, -0.3], [0.022, 0], [0, 0]]), mat, 'drip-strand');
  const bead = mesh(u, lathe([[0, -0.041], [0.022, -0.033], [0.03, -0.014], [0.026, 0.006], [0.01, 0.036], [0, 0.056]]), mat, 'drip-bead');
  return { bar, mat, strand, bead, tip, path: (m) => chocoPoint(0.045, 0.02, len, m, new THREE.Vector3()) };
}
// the foil and paper still round the back half, the torn foil spread open on the sill
export function wrapper(u) {
  const { x, w, h, back } = BAR, crumple = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 190, b = p.getZ(i) * 230; p.setY(i, p.getY(i) + k * Math.sin(a + Math.sin(b)) * Math.cos(b * 0.7)); } g.computeVertexNormals(); return g; };
  const sheet = (sw, sd, px, py, pz, ry, rz) => crumple(new THREE.PlaneGeometry(sw, sd, 24, 24).rotateX(-Math.PI / 2), 0.004).rotateZ(rz).rotateY(ry).translate(px, py, pz);
  const ragged = (g, edge) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > edge) p.setZ(i, p.getZ(i) + 0.028 * Math.sin(p.getX(i) * 95) + 0.012 * Math.sin(p.getX(i) * 260)); g.computeVertexNormals(); return g; };
  const over = ragged(crumple(new THREE.PlaneGeometry(w + 0.022, 0.25, 40, 24).rotateX(-Math.PI / 2), 0.004), 0.12).translate(x, SILL + h + 0.007, back + 0.12);
  const side = (dx) => crumple(new THREE.BoxGeometry(0.006, h + 0.01, 0.23, 1, 2, 16), 0.003).translate(x + dx, SILL + h / 2 + 0.002, back + 0.115);
  const foil = painted(u, [[over, 0xffffff], [side(-w / 2 - 0.008), 0xffffff], [side(w / 2 + 0.008), 0xffffff],
    [sheet(0.1, 0.25, x - w / 2 - 0.05, SILL + 0.04, back + 0.2, -0.3, -0.65), 0xffffff], [sheet(0.1, 0.23, x + w / 2 + 0.052, SILL + 0.04, back + 0.19, 0.3, 0.65), 0xffffff]], 'foil', { color: 0xe4e9f0, roughness: 0.28, metalness: 0.55, side: THREE.DoubleSide, emissive: 0x3a3e46 });
  const paper = painted(u, [[box(w + 0.04, h + 0.03, 0.13, x, SILL + h / 2 + 0.01, back + 0.05), 0x1f4f9a], [box(w + 0.044, h + 0.032, 0.012, x, SILL + h / 2 + 0.01, back + 0.095), 0xe8c060], [box(w + 0.044, h + 0.032, 0.006, x, SILL + h / 2 + 0.01, back + 0.072), 0xe8c060]], 'paper-sleeve', { roughness: 0.55 });
  const g = new THREE.Group(); g.name = 'wrapper'; g.add(foil, paper); return g;
}
