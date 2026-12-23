// Props of q-none-hook: plaster wall, door frame, oak key board, brass hooks, four keys, the pale patch, and the window light.
// Everything is in plan units (u = 1) inside a group whose origin is the word's right edge on the ground.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { mergeColored } from '../pieces/kit-rig.js';

export const HX = [0.3, 0.5, 0.7, 0.9, 1.1], HY = 0.86;          // the hooks' seats: where a key's ring rests

// the window light: a slanted beam, `half` wide each side of `cx`; outside it everything falls to `dim`
export function windowLight() {
  const U = { uInv: { value: new THREE.Matrix4() }, uCx: { value: 0.6 }, uHalf: { value: 0.75 }, uDim: { value: 0.6 }, uInvU: { value: 1 } };
  const lit = (mesh, edge = false) => {
    const m = mesh.material, before = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
    m.onBeforeCompile = (s, r) => {
      before?.call(m, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv; uniform float uInvU; varying vec3 vPlan;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvPlan = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz * uInvU;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCx, uHalf, uDim; varying vec3 vPlan;')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          { float dx = abs(vPlan.x - uCx + (vPlan.y - 0.74) * 0.22);
            float beam = 1.0 - smoothstep(uHalf - 0.035, uHalf + 0.035 + max(0.0, uHalf - 0.2) * 0.5, dx);
            float fall = 1.0 - 0.14 * clamp((vPlan.x - 0.3) / 1.0, 0.0, 1.0);
            float low = mix(1.0, smoothstep(0.2, 0.62, vPlan.y), clamp((0.6 - uHalf) * 2.0, 0.0, 1.0)); beam *= low;
            gl_FragColor.rgb *= mix(vec3(uDim * 0.85, uDim * 0.9, uDim * 1.05), vec3(1.08, 1.0, 0.88) * fall, beam); }
          ${edge ? `{ vec2 q = (vPlan.xy - vec2(0.8, 0.68)) / vec2(0.68, 0.55); gl_FragColor.a *= 1.0 - smoothstep(0.72, 1.0, pow(pow(abs(q.x), 4.0) + pow(abs(q.y), 4.0), 0.25)); }` : ''}`);
    };
    m.customProgramCacheKey = () => `${key?.() ?? ''}-nonelit${edge ? '-e' : ''}`;
    m.needsUpdate = true; return mesh;
  };
  return { U, lit };
}

const mat = (color, roughness = 0.7, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive: color, emissiveIntensity: 0.18, ...more });
const mesh = (geo, m, name) => { const o = new THREE.Mesh(geo, m); o.name = name; return o; };

// every plain mesh of a thing -> one mesh per finish (colours go into the vertices): few draw calls
export function weld(obj, name) {
  obj.updateMatrixWorld(true);
  const inv = obj.matrixWorld.clone().invert(), sets = new Map(), out = new THREE.Group(); out.name = name;
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, k = `${m.roughness},${m.metalness}`, g = o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld));
    if (!sets.has(k)) sets.set(k, { m, list: [] });
    sets.get(k).list.push([g, m.color]);
  });
  for (const { m, list } of sets.values()) {
    const w = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m.roughness, metalness: m.metalness });
    w.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.18;'); };
    w.customProgramCacheKey = () => 'none-weld';
    out.add(mesh(mergeColored(list), w, `${name}-${out.children.length}`));
  }
  return out;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const planUV = (geo, x0, y0, w, h) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h); return geo; };

export function wall() {
  const tex = canvasTex(512, 448, (g, w, h) => {
    g.fillStyle = '#948b7b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const r = 1 + 9 * rand(i, 1) ** 3; g.fillStyle = rand(i, 2) < 0.5 ? 'rgba(70,58,45,0.07)' : 'rgba(245,238,220,0.08)'; g.beginPath(); g.ellipse(rand(i, 3) * w, rand(i, 4) * h, r, r * 0.7, rand(i, 5) * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(60,48,38,0.35)'; g.lineWidth = 1;
    for (const [x, y, n] of [[60, 40, 14], [380, 340, 18], [300, 20, 7]]) { g.beginPath(); g.moveTo(x, y); let px = x, py = y; for (let k = 0; k < n; k++) { px += (rand(x, k) - 0.3) * 14; py += rand(y, k) * 11; g.lineTo(px, py); } g.stroke(); }
  });
  const geo = planUV(new THREE.PlaneGeometry(1.34, 1.14).translate(0.79, 0.65, -0.06), 0.12, 0.08, 1.34, 1.14);
  return mesh(geo, mat(0xffffff, 0.95, 0, { map: tex, emissiveMap: tex, transparent: true }), 'wall');
}

export function doorFrame() {
  const g = new THREE.Group(); g.name = 'door-frame';
  const paint = mat(0xa9a190, 0.55, 0, { transparent: true }), bar = (w, x, z, d, name) => { const s = new THREE.Shape(), h = 1.06, r = 0.012; s.moveTo(-w / 2 + r, 0); s.lineTo(w / 2 - r, 0); s.quadraticCurveTo(w / 2, 0, w / 2, r); s.lineTo(w / 2, h - r); s.quadraticCurveTo(w / 2, h, w / 2 - r, h); s.lineTo(-w / 2 + r, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h - r); s.lineTo(-w / 2, r); s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }).translate(x, 0.08, z), paint, name)); };
  bar(0.12, 1.34, -0.06, 0.03, 'casing'); bar(0.022, 1.29, -0.035, 0.022, 'bead'); bar(0.03, 1.385, -0.035, 0.015, 'bead2');
  return g;
}

export function board() {
  const tex = canvasTex(1024, 448, (g, w, h) => {
    g.fillStyle = '#6e4a2a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { const y = rand(i, 7) * h, a = 4 + 8 * rand(i, 8); g.strokeStyle = rand(i, 9) < 0.65 ? `rgba(46,26,12,${0.15 + 0.3 * rand(i, 10)})` : 'rgba(176,130,80,0.22)'; g.lineWidth = 0.6 + 2.6 * rand(i, 11) ** 2; g.beginPath();
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + a * Math.sin(x * 0.006 + i * 1.7) + 2 * Math.sin(x * 0.04 + i)); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(35,20,8,0.35)'; g.fillRect(rand(i, 12) * w, rand(i, 13) * h, 2 + 7 * rand(i, 14), 1.2); }
    for (let i = 0; i < 16; i++) { g.strokeStyle = 'rgba(205,170,125,0.35)'; g.lineWidth = 1; const x = rand(i, 15) * w, y = rand(i, 16) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 * (rand(i, 17) - 0.3), y + 24 * (rand(i, 18) - 0.5)); g.stroke(); }
    const e = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.58); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(20,8,0,0.45)'); g.fillStyle = e; g.fillRect(0, 0, w, h);
  });
  const x0 = 0.17, x1 = 1.23, y0 = 0.53, y1 = 0.99, r = 0.03, s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const geo = planUV(new THREE.ExtrudeGeometry(s, { depth: 0.032, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 8 }).translate(0, 0, -0.044), x0, y0, x1 - x0, y1 - y0);
  const g = new THREE.Group(); g.name = 'board';
  g.add(mesh(geo, mat(0xffffff, 0.6, 0, { map: tex, emissiveMap: tex }), 'oak'));
  const screw = mat(0x6b5a3a, 0.4, 0.5);
  for (const x of [x0 + 0.04, x1 - 0.04]) for (const y of [y0 + 0.045, y1 - 0.045]) { g.add(mesh(new THREE.SphereGeometry(0.014, 16, 10).scale(1, 1, 0.45).translate(x, y, 0), screw, 'screw')); g.add(mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004).rotateZ(rand(x, y) * 3).translate(x, y, 0.006), mat(0x2a2014, 0.8), 'slot')); }
  return g;
}

export function hook(x, brass = mat(0xb08a3e, 0.3, 0.55)) {
  const g = new THREE.Group(); g.name = 'hook';
  const y = HY + 0.052;
  g.add(mesh(new THREE.SphereGeometry(0.028, 24, 14).scale(1, 1.25, 0.28).translate(x, y, 0.001), brass, 'rose'));
  for (const d of [0.022, -0.022]) g.add(mesh(new THREE.SphereGeometry(0.0055, 10, 8).translate(x, y + d, 0.008), mat(0x5b4724, 0.4, 0.5), 'pin'));
  const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0, -0.025, 0.025], [0, -0.052, 0.038], [0, -0.052, 0.055], [0, -0.035, 0.068], [0, -0.014, 0.07]].map(([a, b, d]) => new THREE.Vector3(x + a, y + b, d)));
  g.add(mesh(new THREE.TubeGeometry(c, 32, 0.0095, 10), brass, 'arm'));
  g.add(mesh(new THREE.SphereGeometry(0.0135, 16, 12).translate(x, y - 0.012, 0.07), brass, 'knob'));
  return g;
}

// flat shapes, hanging down from (0, 0)
const disc = (x, y, r, hole = 0) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2, false); if (hole) { const h = new THREE.Path(); h.absarc(x, y, hole, 0, Math.PI * 2, true); s.holes.push(h); } return s; };
const poly = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
const round = (x, y, w, h, r) => { const s = new THREE.Shape(), a = x - w / 2, b = x + w / 2, c = y - h / 2, d = y + h / 2; s.moveTo(a + r, c); s.lineTo(b - r, c); s.quadraticCurveTo(b, c, b, c + r); s.lineTo(b, d - r); s.quadraticCurveTo(b, d, b - r, d); s.lineTo(a + r, d); s.quadraticCurveTo(a, d, a, d - r); s.lineTo(a, c + r); s.quadraticCurveTo(a, c, a + r, c); return s; };
const slab = (s, depth, m, name, z = 0, bevel = 0.004) => mesh(new THREE.ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, z - depth / 2), m, name);
const ring = (R, r, x, y, z, m, name = 'ring') => mesh(new THREE.TorusGeometry(R, r, 10, 40).translate(x, y, z), m, name);
const rod = (a, b, r, m, name) => mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 2, r, 10), m, name);
// a cut key from y = top down: shoulder, blade with teeth
const blade = (x, top, len, w) => poly([[x - w, top], [x + w, top], [x + w, top - len * 0.2], [x + w * 2.1, top - len * 0.33], [x + w, top - len * 0.43], [x + w * 2.3, top - len * 0.58], [x + w, top - len * 0.66], [x + w * 1.8, top - len * 0.8], [x + w * 0.6, top - len], [x - w, top - len * 0.9]]);

export function ironKey() {
  const g = new THREE.Group(), m = mat(0x4a4f56, 0.45, 0.55), rust = mat(0x6e4330, 0.8, 0.2); g.name = 'iron-key';
  g.add(ring(0.042, 0.012, 0, -0.036, 0, m, 'bow'), ring(0.02, 0.006, 0, -0.036, 0, m, 'inner'));
  g.add(rod([0, -0.078, 0], [0, -0.27, 0], 0.013, m, 'shaft'));
  for (const [y, r] of [[-0.084, 0.022], [-0.105, 0.018]]) g.add(mesh(new THREE.SphereGeometry(r, 20, 12).scale(1, 0.45, 1).translate(0, y, 0), y < -0.09 ? rust : m, 'collar'));
  g.add(mesh(new THREE.SphereGeometry(0.015, 16, 10).translate(0, -0.272, 0), m, 'tip'));
  g.add(slab(poly([[0.008, -0.2], [0.064, -0.2], [0.064, -0.224], [0.04, -0.224], [0.04, -0.238], [0.064, -0.238], [0.064, -0.262], [0.008, -0.262]]), 0.012, m, 'bit'));
  return g;
}
export function brassKey() {
  const g = new THREE.Group(), brass = mat(0xc29a45, 0.3, 0.55), steel = mat(0x9aa0a6, 0.3, 0.5), leather = mat(0x8e3b25, 0.6), thread = mat(0xe3c9a0, 0.7); g.name = 'brass-key';
  g.add(ring(0.026, 0.0055, 0, -0.022, 0, steel));
  g.add(slab(disc(0, -0.08, 0.042, 0.013), 0.012, brass, 'bow', 0.008), slab(blade(0, -0.116, 0.145, 0.012), 0.009, brass, 'blade', 0.008));
  g.add(rod([0, -0.125, 0.019], [0, -0.23, 0.019], 0.0025, mat(0x7a5c22, 0.5, 0.4), 'groove'));
  const tag = new THREE.Group(); tag.name = 'tag'; tag.position.set(-0.012, -0.04, 0.012); tag.rotation.z = -0.42;
  tag.add(rod([0, 0, 0], [0, -0.06, 0], 0.005, leather, 'strap'), slab(round(0, -0.135, 0.068, 0.15, 0.03), 0.014, leather, 'leather'), ring(0.011, 0.004, 0, -0.084, 0.012, brass, 'eyelet'));
  for (let i = 0; i < 8; i++) for (const x of [-0.023, 0.023]) tag.add(rod([x, -0.095 - i * 0.012, 0.012], [x, -0.102 - i * 0.012, 0.012], 0.0018, thread, 'stitch'));
  g.add(tag); return g;
}
export function smallKeys() {
  const g = new THREE.Group(), steel = mat(0xc3c8cc, 0.3, 0.5), copper = mat(0xb56a42, 0.35, 0.5); g.name = 'small-keys';
  g.add(ring(0.04, 0.0055, 0, -0.036, 0, steel), ring(0.038, 0.004, 0.004, -0.038, 0.004, steel));
  for (const [a, m, z, len] of [[-0.3, steel, 0.01, 0.11], [0.27, copper, -0.002, 0.095]]) {
    const k = new THREE.Group(); k.name = 'small-key'; k.position.set(Math.sin(a) * 0.04, -0.036 - Math.cos(a) * 0.04, z); k.rotation.z = a;
    k.add(slab(round(0, -0.042, 0.062, 0.066, 0.028), 0.01, m, 'head'), ring(0.01, 0.0035, 0, -0.022, 0.006, mat(0x4a4c50, 0.5, 0.4), 'eye'), slab(blade(0, -0.072, len, 0.0095), 0.008, m, 'blade'), rod([0, -0.08, 0.009], [0, -0.06 - len, 0.009], 0.0022, mat(0x55504a, 0.5, 0.4), 'groove'));
    g.add(k);
  }
  return g;
}
export function carKey() {
  const g = new THREE.Group(), black = mat(0x1d1f24, 0.35, 0.1), steel = mat(0xc3c8cc, 0.3, 0.5), grey = mat(0x74787f, 0.5, 0.2); g.name = 'car-key';
  g.add(ring(0.028, 0.0055, 0, -0.024, 0, steel));
  g.add(slab(round(0, -0.104, 0.092, 0.11, 0.035), 0.024, black, 'fob', 0, 0.01));
  g.add(ring(0.009, 0.0035, 0, -0.064, 0.024, steel, 'hole'));
  for (const [y, w] of [[-0.093, 0.052], [-0.13, 0.052]]) g.add(slab(round(0, y, w, 0.027, 0.012), 0.005, grey, 'button', 0.023, 0.002));
  g.add(slab(round(0, -0.165, 0.05, 0.016, 0.004), 0.016, steel, 'collar'), slab(poly([[-0.014, -0.17], [0.014, -0.17], [0.014, -0.258], [0, -0.275], [-0.014, -0.258]]), 0.009, steel, 'blade'));
  g.add(rod([0.003, -0.18, 0.009], [0.003, -0.25, 0.009], 0.0028, grey, 'groove'));
  return g;
}

// the paler wood where a key and its tag have hung for years: a flat stain with the grain showing through, a faint rim of
// old dust round it. No depth, no shine, no shadow: nothing is there
export function patch() {
  const x = HX[2], W = 256, H = 384, x0 = x - 0.16, y0 = HY - 0.3, w = 0.24, h = 0.36;
  const tex = canvasTex(W, H, (g) => {
    const shape = document.createElement('canvas'); shape.width = W; shape.height = H; const c = shape.getContext('2d'), k = W / w;
    c.translate(-x0 * k, H + y0 * k); c.scale(k, -k); c.fillStyle = c.strokeStyle = '#fff';
    const fill = (s) => { c.beginPath(); for (const pts of [s.getPoints(24), ...s.holes.map((o) => o.getPoints(24))]) pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.fill('evenodd'); };
    const at = (px, py, rz, shapes) => { c.save(); c.translate(px, py); c.rotate(rz); shapes.forEach(fill); c.restore(); };
    at(x, HY, 0, [disc(0, -0.022, 0.031, 0.018), disc(0, -0.082, 0.044, 0.014), blade(0, -0.118, 0.148, 0.014)]);
    const tint = (color) => { const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d'); q.drawImage(shape, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, W, H); return t; };
    // very soft and thin, so that nobody takes it for a wooden key hanging there
    g.filter = 'blur(9px)'; g.globalAlpha = 0.22; g.drawImage(tint('#d2a673'), 0, 0);
    g.filter = 'blur(4px)'; g.globalAlpha = 0.26; g.drawImage(tint('#d2a673'), 0, 0); g.filter = 'none';
  });
  const o = mesh(new THREE.PlaneGeometry(w, h).translate(x0 + w / 2, y0 + h / 2, 0.0015), mat(0xffffff, 0.9, 0, { map: tex, emissiveMap: tex, transparent: true, depthWrite: false }), 'patch');
  return o;
}

// a soft shadow of a thing on the board: its own shapes pressed flat, thrown down and to the right
export function shadowOf(obj) {
  const m = new THREE.MeshBasicMaterial({ color: 0x120802, transparent: true, opacity: 0.2, depthWrite: false });
  const c = obj.clone(true); c.traverse((o) => { if (o.isMesh) o.material = m; });
  const g = new THREE.Group(); g.name = 'shadow'; g.add(c); g.scale.z = 0.02; g.position.z = 0.004; return { g, c, m };
}
