// The props of q-pen-ink: a fountain pen and its cap, a cream sheet on a dark desk, and the wet ink line.
import * as THREE from 'three';
import { rand, lerp } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lathe = (pts, u, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * u, y * u)), seg);
const add = (g, geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; g.add(m); return m; };
const materials = () => ({
  lacquer: new THREE.MeshPhysicalMaterial({ color: 0x14308c, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x08174a, emissiveIntensity: 0.55 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xf0bd48, roughness: 0.26, metalness: 0.55, emissive: 0x5a3c08, emissiveIntensity: 0.6 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0b0d18, roughness: 0.3, metalness: 0.2 }),
});

// a pen along +y: the nib's tip at 0, its top face toward +z, `long` u in all
export function fountainPen(u, long = 0.42) {
  const g = new THREE.Group(), M = materials(), R = 0.0145; g.name = 'pen';
  // the nib: a pointed gold leaf with shoulders, arched across
  const s = new THREE.Shape(), P = [[0, 0], [0.0035, 0.01], [0.0085, 0.028], [0.0125, 0.044], [0.0112, 0.054], [0.009, 0.07]];
  s.moveTo(0, 0); for (const [x, y] of P.slice(1)) s.lineTo(x * u, y * u); for (const [x, y] of P.slice(1).reverse()) s.lineTo(-x * u, y * u); s.closePath();
  const nib = new THREE.ExtrudeGeometry(s, { depth: 0.0022 * u, bevelEnabled: true, bevelSize: 0.0006 * u, bevelThickness: 0.0008 * u, bevelSegments: 2, curveSegments: 8 });
  const arch = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / u; p.setZ(i, p.getZ(i) + (0.004 - x * x * 34) * u * Math.min(1, p.getY(i) / (0.03 * u))); } geo.computeVertexNormals(); return geo; };
  add(g, arch(nib), M.gold, 'nib');
  const slit = new THREE.PlaneGeometry(0.0016 * u, 0.034 * u, 1, 10).translate(0, 0.022 * u, 0.0033 * u); add(g, arch(slit), M.black, 'slit');
  add(g, new THREE.CircleGeometry(0.0028 * u, 20).translate(0, 0.041 * u, 0.0076 * u), M.black, 'breather');
  add(g, lathe([[0.001, 0.012], [0.0055, 0.035], [0.0085, 0.066], [0, 0.07]], u, 24).translate(0, 0, -0.001 * u), M.black, 'feed');
  add(g, lathe([[0, 0.062], [0.0108, 0.063], [0.0104, 0.082], [0.0112, 0.104], [0.012, 0.112]], u), M.black, 'section');
  add(g, lathe([[0.0118, 0.11], [R, 0.112], [R + 0.0006, 0.118], [R, 0.124], [0.012, 0.126]], u), M.gold, 'ring');
  add(g, lathe([[0.012, 0.124], [R, 0.127], [R + 0.0012, 0.2], [R + 0.0004, long * 0.75], [R * 0.86, long - 0.03]], u), M.lacquer, 'barrel');
  add(g, lathe([[R * 0.87, long - 0.034], [R * 0.9, long - 0.03], [R * 0.86, long - 0.024], [R * 0.8, long - 0.022]], u), M.gold, 'endring');
  add(g, lathe([[R * 0.82, long - 0.025], [R * 0.72, long - 0.008], [R * 0.45, long - 0.001], [0, long]], u), M.lacquer, 'end');
  return g;
}

// the cap, lying along +x with its clip up (+z)
export function penCap(u) {
  const g = new THREE.Group(), M = materials(), R = 0.0185, inner = new THREE.Group(); g.name = 'cap'; inner.rotation.z = -Math.PI / 2; g.add(inner);
  add(inner, lathe([[0.012, -0.085], [R, -0.083], [R, 0.055], [R * 0.85, 0.076], [R * 0.45, 0.085], [0, 0.086]], u), M.lacquer, 'cap-body');
  add(inner, lathe([[R, -0.072], [R + 0.0016, -0.069], [R + 0.0016, -0.055], [R, -0.052]], u), M.gold, 'cap-band');
  add(inner, lathe([[R, 0.052], [R + 0.001, 0.055], [R, 0.059]], u), M.gold, 'cap-ring');
  const clip = new THREE.CatmullRomCurve3([V(0, 0.058, R), V(0, 0.054, R + 0.008), V(0, 0.01, R + 0.006), V(0, -0.038, R + 0.004)].map((p) => p.multiplyScalar(u)));
  add(inner, new THREE.TubeGeometry(clip, 30, 0.0033 * u, 10), M.gold, 'clip');
  add(inner, new THREE.SphereGeometry(0.0052 * u, 16, 12).translate(0, -0.04 * u, (R + 0.004) * u), M.gold, 'clip-ball');
  return g;
}

function paperTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 512, 260); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(0.55, '#f3e4c2'); gr.addColorStop(1, '#cdb998');
  x.fillStyle = gr; x.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 4200; i++) { x.strokeStyle = rand(i, 1) > 0.5 ? 'rgba(130,100,60,0.09)' : 'rgba(255,255,245,0.22)'; const px = rand(i, 2) * 512, py = rand(i, 3) * 320, a = rand(i, 4) * 6.3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 4, py + Math.sin(a) * 4); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const rounded = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };

// the desk and the sheet in the plane's own frame: x right, y up the sheet, z off it; the sheet's face at z = 0
export function deskAndSheet(u, w, h) {
  const g = new THREE.Group(); g.name = 'desk';
  const slab = (ww, hh, r, depth, bevel) => new THREE.ExtrudeGeometry(rounded(ww * u, hh * u, r * u), { depth: depth * u, bevelEnabled: true, bevelSize: bevel * u, bevelThickness: bevel * u, bevelSegments: 3, curveSegments: 8 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x3a1f14, roughness: 0.42, metalness: 0.05, emissive: 0x160a05 });
  add(g, slab(w + 0.14, h + 0.12, 0.03, 0.035, 0.012).translate(0, 0, -0.064 * u), wood, 'board');
  add(g, slab(w, h, 0.008, 0.006, 0.002).translate(0, 0, -0.014 * u), new THREE.MeshStandardMaterial({ color: 0xd9c7a0, roughness: 0.9 }), 'sheet-edge');
  const face = add(g, new THREE.PlaneGeometry((w - 0.008) * u, (h - 0.008) * u), new THREE.MeshStandardMaterial({ map: paperTexture(), roughness: 0.92, emissive: 0x2a2418 }), 'sheet'); face.position.z = -0.0055 * u;
  return g;
}

// the pen's way over the sheet (u, from the sheet's middle): a dot's place, four loops, then a swing back under them
const A0 = -0.36, B0 = 0.01, STEP = 0.125;
function wayPoints() {
  const pts = [];
  for (let i = 0; i <= 320; i++) { const t = i / 320 * Math.PI * 8; pts.push([A0 + STEP * t / (2 * Math.PI) + 0.042 * Math.sin(t) + 0.035 * (1 - Math.cos(t)) / 2, B0 + 0.17 * (1 - Math.cos(t)) / 2]); }
  const e = A0 + STEP * 4;
  const swing = new THREE.CatmullRomCurve3([[e, B0], [e + 0.07, B0 + 0.005], [e + 0.11, B0 - 0.04], [e + 0.04, B0 - 0.085], [e - 0.17, B0 - 0.085], [A0 + 0.02, B0 - 0.055], [A0 - 0.02, B0 - 0.1], [A0 + 0.16, B0 - 0.13], [e - 0.05, B0 - 0.115], [e + 0.13, B0 - 0.085]].map(([x, y]) => V(x, y, 0)), false, 'centripetal');
  for (const p of swing.getPoints(280).slice(1)) pts.push([p.x, p.y]);
  return pts;
}
// s 0..1 = share of the line's length
export function inkLine(u) {
  const pts = wayPoints(), len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len.at(-1), pos = [], sAt = [], across = [], idx = [];
  const at = (s) => { const d = Math.min(1, Math.max(0, s)) * total; let lo = 0, hi = len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] > d) hi = m; else lo = m; } const k = (d - len[lo]) / (len[hi] - len[lo] || 1); return [lerp(pts[lo][0], pts[hi][0], k), lerp(pts[lo][1], pts[hi][1], k)]; };
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i - 2)], b = pts[Math.min(N - 1, i + 2)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, s = len[i] / total;
    // thick going down, thin going up, pointed at both ends
    const down = Math.max(0, -ty / l * 0.92 - tx / l * 0.15), wide = (0.0042 + 0.0105 * down ** 1.3) * Math.min(1, 0.35 + s * 40, 0.15 + (1 - s) * 14);
    for (const k of [-1, 1]) { pos.push((pts[i][0] - ty / l * wide * k) * u, (pts[i][1] + tx / l * wide * k) * u, 0); sAt.push(s); across.push(k); }
    if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q, q - 1, q + 1); }
  }
  // the dot where the nib first sets down
  const c = pos.length / 3; pos.push(pts[0][0] * u, pts[0][1] * u, 0); sAt.push(0); across.push(0);
  for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI * 2; pos.push((pts[0][0] + 0.0095 * Math.cos(t)) * u, (pts[0][1] + 0.0095 * Math.sin(t)) * u, 0); sAt.push(0); across.push(Math.sin(t)); if (i) idx.push(c, c + i, c + i + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aS', new THREE.Float32BufferAttribute(sAt, 1)); geo.setAttribute('aC', new THREE.Float32BufferAttribute(across, 1)); geo.setIndex(idx);
  const uniforms = { uDrawn: { value: -1 }, uWet: { value: 0 }, uAlpha: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'attribute float aS; attribute float aC; varying float vS; varying float vC; void main(){ vS = aS; vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uDrawn, uWet, uAlpha; varying float vS; varying float vC;
      void main(){ if (vS > uDrawn) discard;
        float wet = uWet * (1. - smoothstep(.02, .42, uDrawn - vS));
        vec3 col = mix(vec3(.045, .085, .34), vec3(.03, .17, .8), wet);
        col += wet * vec3(.45, .65, 1.) * exp(-pow((vC + .3) * 3.2, 2.)) * (.55 + .25 * sin(vS * 190.));
        gl_FragColor = vec4(col, uAlpha);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'ink'; mesh.position.z = -0.0035 * u; mesh.renderOrder = 2; mesh.frustumCulled = false;
  return { mesh, uniforms, at };
}
