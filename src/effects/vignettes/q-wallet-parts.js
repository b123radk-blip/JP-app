// Props of 財布 wallet: a dark wooden tabletop, a brown leather bifold in two halves (grain, wear, instanced stitches), cards,
// banknotes (invented: an oval and fine lines, no figures) and coins. Flat things lie in x/y; +z is up off the table.
import * as THREE from 'three';
import { rand } from './timeline.js';

export const W = 0.44, H = 0.49, T = 0.034;                    // one half of the wallet, its thickness (u)
const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const mesh = (geo, mat, name, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); return m; };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const glowDot = (g, x, y, r, inner, outer = 'rgba(0,0,0,0)') => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
// leather: a fine pebbled grain, darker rubbed edges, one polished high spot
const leather = (base, spot, seed) => canvasTex(256, 280, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(40,14,4,0.22)' : 'rgba(255,205,150,0.11)'; g.beginPath(); g.ellipse(rand(i, seed) * w, rand(i, seed + 1) * h, 1 + 2.2 * rand(i, seed + 2), 1 + 1.4 * rand(i, seed + 3), rand(i, seed + 4) * 3, 0, 7); g.fill(); }
  glowDot(g, w * spot[0], h * spot[1], w * 0.5, 'rgba(255,196,130,0.34)');
  g.lineWidth = 16; g.strokeStyle = 'rgba(30,10,2,0.28)'; g.strokeRect(0, 0, w, h); g.lineWidth = 6; g.strokeRect(0, 0, w, h);
});

function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// a rounded plate from z = 0 to z = d with bevelled edges; its uv covers the face once
function plate(u, w, h, d, r, bevel = d * 0.35) {
  const g = new THREE.ExtrudeGeometry(roundRect(w - 2 * bevel, h - 2 * bevel, r), { depth: d - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, bevel);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g.scale(u, u, u);
}
// tiny rounded stitches along paths [[x0, y0, x1, y1], ...] at height z, one instanced mesh
function stitches(u, paths, z, mat, name) {
  const list = [];
  for (const [x0, y0, x1, y1] of paths) { const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / 0.024)); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; list.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0)]); } }
  const geo = new THREE.CapsuleGeometry(0.0032 * u, 0.011 * u, 2, 6).rotateZ(Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
  list.forEach(([x, y, a], i) => { o.position.set(x * u, y * u, z * u); o.rotation.z = a + 0.22; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.name = name; m.computeBoundingBox(); m.computeBoundingSphere(); return m;
}
const rim = (w, h, i = 0.02) => { const a = w / 2 - i, b = h / 2 - i; return [[-a, -b, a, -b], [a, -b, a, b], [a, b, -a, b], [-a, b, -a, -b]]; };

function card(u, colour, band, name) {
  const g = new THREE.Group(); g.name = name;
  g.add(mesh(plate(u, 0.27, 0.15, 0.006, 0.016), std(colour, 0.32, 0.25, { emissive: colour, emissiveIntensity: 0.18 }), name + '-body'));
  g.add(mesh(plate(u, 0.27, 0.012, 0.002, 0.004), std(band, 0.4, 0.3), name + '-band', 0, 0.052 * u, 0.0055 * u));
  g.add(mesh(plate(u, 0.042, 0.032, 0.003, 0.008), std(0xe0b85a, 0.3, 0.55, { emissive: 0x5a4310 }), name + '-chip', -0.085 * u, 0.02 * u, 0.0055 * u));
  return g;
}

export function wallet(u) {
  const lea = std(0xffffff, 0.48, 0.05, { map: leather('#9a5424', [0.62, 0.66], 1), emissive: 0x3a1806 });
  const inner = std(0xffffff, 0.6, 0, { map: leather('#ad6730', [0.4, 0.5], 7), emissive: 0x401d07 });
  const deep = std(0x5a2c12, 0.62), lip = std(0xffffff, 0.5, 0.04, { map: leather('#b87036', [0.5, 0.8], 13), emissive: 0x401d07 });
  const thread = std(0xf2d9a8, 0.55, 0, { emissive: 0x4a3a1c }), brass = std(0xd6a94f, 0.28, 0.55, { emissive: 0x4a3608 });
  // half: the outer hide (z 0..0.6 T) and the inner panel, lower at the top: the note compartment opens there
  const half = (name, z0, zOut) => {
    const g = new THREE.Group(); g.name = name;
    g.add(mesh(plate(u, W, H, T * 0.56, 0.035), lea, name + '-hide', 0, 0, z0 * u));
    g.add(mesh(plate(u, W - 0.012, H - 0.055, T * 0.42, 0.028), inner, name + '-panel', 0, -0.022 * u, (z0 + T * 0.58) * u));
    g.add(stitches(u, rim(W - 0.012, H - 0.055, 0.018), z0 + T + 0.001, thread, name + '-stitches').translateY(-0.022 * u));
    g.add(stitches(u, [[-W / 2 + 0.02, H / 2 - 0.014, W / 2 - 0.02, H / 2 - 0.014]], z0 + T * 0.56 + 0.001, thread, name + '-top-stitches'));
    if (zOut !== undefined) g.add(stitches(u, [...rim(W, H, 0.026), [-W / 2 + 0.06, -H / 2 + 0.03, -W / 2 + 0.06, H / 2 - 0.03]].map(([a, b, c, d]) => [a, b, c, d]), zOut, thread, name + '-outer-stitches'));
    return g;
  };
  const root = new THREE.Group(); root.name = 'wallet';

  // the coin side (fixed): a gusseted pocket with a lid and a snap
  const right = half('coin-half', 0); right.position.x = W / 2 * u; root.add(right);
  right.add(mesh(plate(u, 0.33, 0.2, 0.012, 0.045), deep, 'pocket-back', 0, -0.098 * u, T * u));
  right.add(mesh(plate(u, 0.33, 0.17, 0.022, 0.05, 0.009), lip, 'pocket-front', 0, -0.114 * u, (T + 0.008) * u));
  right.add(stitches(u, [[-0.145, -0.05, -0.145, -0.17], [-0.12, -0.182, 0.12, -0.182], [0.145, -0.17, 0.145, -0.05]], T + 0.031, thread, 'pocket-stitches'));
  right.add(mesh(new THREE.SphereGeometry(0.017 * u, 20, 12).scale(1, 1, 0.55), brass, 'snap-stud', 0, -0.075 * u, (T + 0.031) * u));
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.set(0, 0.012 * u, (T + 0.038) * u); right.add(lid);
  lid.add(mesh(plate(u, 0.31, 0.12, 0.012, 0.055), lip, 'lid-leather', 0, -0.058 * u, -0.004 * u));
  lid.add(stitches(u, [[-0.13, -0.015, -0.13, -0.075], [-0.1, -0.103, 0.1, -0.103], [0.13, -0.075, 0.13, -0.015]], 0.0095, thread, 'lid-stitches'));
  lid.add(mesh(new THREE.TorusGeometry(0.015 * u, 0.0055 * u, 8, 24), brass, 'snap-ring', 0, -0.078 * u, 0.01 * u));
  lid.add(mesh(new THREE.SphereGeometry(0.008 * u, 14, 10), brass, 'snap-dot', 0, -0.078 * u, 0.009 * u));
  // the edges of the notes above a closed wallet (the notes themselves take their place while it lies flat)
  const edges = new THREE.Group(); edges.name = 'note-edges'; right.add(edges);
  edges.add(mesh(plate(u, W - 0.08, 0.05, 0.004, 0.006), std(0x9fc093, 0.8, 0, { emissive: 0x2a3c24 }), 'note-edge', -0.012 * u, (H / 2 + 0.008) * u, T * 0.6 * u));
  edges.add(mesh(plate(u, W - 0.13, 0.05, 0.004, 0.006), std(0xc4b4d6, 0.8, 0, { emissive: 0x30283c }), 'note-edge2', 0.02 * u, (H / 2 - 0.004) * u, T * 0.75 * u));

  // the card side (folds): local z -T..0 lies open, inner face up
  const flap = new THREE.Group(); flap.name = 'flap'; flap.position.z = T * u; root.add(flap);
  const left = half('card-half', -T, -T - 0.0015); left.position.x = -W / 2 * u; flap.add(left);
  // the snap tab on the outside of the cover (under the table's surface while the wallet lies open)
  const tab = new THREE.Group(); tab.name = 'tab'; tab.position.set(0, 0, -T * u); tab.rotation.y = Math.PI; left.add(tab);
  tab.add(mesh(plate(u, 0.17, 0.105, 0.012, 0.045), lip, 'tab-leather', (W / 2 - 0.058) * u, -0.03 * u, 0));
  tab.add(stitches(u, [[W / 2 - 0.13, 0.008, W / 2 - 0.03, 0.008], [W / 2 - 0.13, -0.068, W / 2 - 0.03, -0.068]], 0.0135, thread, 'tab-stitches'));
  tab.add(mesh(new THREE.SphereGeometry(0.024 * u, 20, 12).scale(1, 1, 0.5), brass, 'tab-snap', (W / 2 - 0.055) * u, -0.03 * u, 0.012 * u));
  const cards = [[0x2b5f9e, 0xcfd8e4], [0xc4c9cf, 0x56606c], [0xb4473a, 0xf0d9a8], [0x2f7a5c, 0xd9e6d0]].map(([c, b], i) => {
    const y = 0.1 - i * 0.062, z = 0.001 + i * 0.008, k = card(u, c, b, `card${i}`);
    k.position.set(0, (y - 0.045) * u, z * u); left.add(k);
    const h = y - (-H / 2 + 0.035);
    left.add(mesh(plate(u, 0.34, h, 0.006, 0.012), lip, `slot${i}`, 0, (y - h / 2) * u, (z + 0.006) * u));
    left.add(stitches(u, [[-0.155, y - 0.011, 0.155, y - 0.011]], z + 0.0125, thread, `slot${i}-stitches`));
    return { group: k, y: k.position.y };
  });
  // the spine: a soft roll of leather that stands up as the wallet shuts
  const spine = mesh(new THREE.CapsuleGeometry(T * u, (H - 0.07) * u, 6, 20), lea, 'spine'); root.add(spine);
  return { root, flap, lid, cards, spine, edges };
}

// a banknote: paper with a border, fine wavy lines, rosettes and an oval
export function note(u, paper, ink, name) {
  const tex = canvasTex(512, 240, (g, w, h) => {
    g.fillStyle = paper; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 1.5; g.globalAlpha = 0.55;
    for (let j = 0; j < 16; j++) { g.beginPath(); for (let x = 20; x <= w - 20; x += 6) { const y = 28 + j * 12.4 + 5 * Math.sin(x / 23 + j); x === 20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1; g.lineWidth = 9; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52);
    g.fillStyle = paper; g.beginPath(); g.ellipse(w * 0.66, h / 2, 68, 84, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke();
    for (let k = 0; k < 12; k++) { g.lineWidth = 1.5; g.beginPath(); g.ellipse(w * 0.66, h / 2, 52, 18, k * Math.PI / 12, 0, 7); g.stroke(); }
    for (const x of [72, w - 66]) for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(x, 66, 30, 10, k * Math.PI / 9, 0, 7); g.stroke(); }
    g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(130, 66 + k * 17); g.lineTo(235 - k * 22, 66 + k * 17); g.stroke(); }
  });
  const geo = new THREE.PlaneGeometry(0.66 * u, 0.3 * u, 24, 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.004 * u * Math.sin(p.getX(i) / u * 9));
  geo.computeVertexNormals();
  return mesh(geo, std(0xffffff, 0.85, 0, { map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.16, side: THREE.DoubleSide }), name);
}

// a struck coin with a raised rim; hole > 0: a 5 yen style hole
export function coin(u, colour, r, hole, name) {
  const s = new THREE.Shape(); s.absarc(0, 0, r - 0.004, 0, Math.PI * 2);
  if (hole) { const h = new THREE.Path(); h.absarc(0, 0, hole + 0.003, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 3, curveSegments: 24 }).scale(u, u, u);
  const mat = std(colour, 0.26, 0.55, { emissive: colour, emissiveIntensity: 0.22 }), c = new THREE.Group(); c.name = name;
  c.add(mesh(g, mat, name + '-disc'));
  c.add(mesh(new THREE.TorusGeometry((r - 0.006) * u, 0.0038 * u, 8, 36), mat, name + '-rim', 0, 0, 0.009 * u));
  c.add(mesh(new THREE.TorusGeometry((hole ? hole + 0.006 : r * 0.45) * u, 0.0028 * u, 8, 28), mat, name + '-ring', 0, 0, 0.009 * u));
  c.add(mesh(new THREE.TorusGeometry((r - 0.006) * u, 0.0038 * u, 8, 36), mat, name + '-back-rim', 0, 0, -0.003 * u));
  c.add(mesh(new THREE.TorusGeometry((hole ? hole + 0.006 : r * 0.45) * u, 0.0028 * u, 8, 28), mat, name + '-back-ring', 0, 0, -0.003 * u));
  return c;
}

// the dark wooden top with its grain, a warm pool of lamplight on it, and a soft contact shadow
export function table(u) {
  const g = new THREE.Group(); g.name = 'table';
  const wood = canvasTex(512, 440, (c, w, h) => {
    c.fillStyle = '#3d2517'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rand(i, 1) * h, a = 2 + 7 * rand(i, 2); c.strokeStyle = i % 3 ? 'rgba(16,7,2,0.3)' : 'rgba(170,112,66,0.16)'; c.lineWidth = 0.6 + 2.6 * rand(i, 3); c.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y + a * Math.sin(x / (70 + 60 * rand(i, 4)) + rand(i, 5) * 6); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    c.fillStyle = 'rgba(10,4,1,0.6)'; for (const y of [0.34, 0.69]) c.fillRect(0, h * y, w, 3);
    glowDot(c, w * 0.46, h * 0.46, w * 0.55, 'rgba(255,190,110,0.34)');
    const v = c.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.66); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  });
  const top = mesh(plate(u, 1.36, 1.1, 0.07, 0.09, 0.022), std(0xffffff, 0.42, 0.1, { map: wood, emissive: 0xffffff, emissiveMap: wood, emissiveIntensity: 0.3 }), 'tabletop', 0, 0, -0.07 * u);
  const soft = canvasTex(128, 128, (c) => { c.filter = 'blur(10px)'; c.fillStyle = 'rgba(0,0,0,0.75)'; c.beginPath(); c.roundRect(20, 20, 88, 88, 14); c.fill(); });
  const shadow = mesh(new THREE.PlaneGeometry(u, u), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false }), 'shadow', 0, 0, 0.002 * u);
  g.add(top, shadow);
  return { group: g, shadow };
}
