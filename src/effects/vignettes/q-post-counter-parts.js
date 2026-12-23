// Props of q-post-counter: an old post office counter, dial scale, parcel, postage stamps, rubber stamp and pad, a wall of
// pigeonholes, a mail sack on its frame, a lamp. Lengths in units (x u).
import * as THREE from 'three';
import { mat, solid, rbox, shadow, glow, joined } from './scene-kit.js';
import { kitMaterial } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { still, tube, lathe, ball } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const LEAN = 0.2, Y = (z) => 0.27 - z * Math.sin(LEAN);          // the counter's top leans to the viewer
export const PW = 0.3, PH = 0.195, PD = 0.14;                           // the parcel

export function counter(u) {
  const g = new THREE.Group(); g.name = 'counter';
  const top = new THREE.Group(); top.name = 'top'; top.position.set(0, 0.27 * u, 0); top.rotation.x = LEAN; g.add(top);
  top.add(solid(u, mat.wood(u, 0x7a4320, { gloss: 0.65 }), 'slab', rbox(0.98, 0.035, 0.52, 0.01).translate(0.93, -0.0175, 0)),
    solid(u, mat.metal(0xc99a45), 'brass', rbox(0.99, 0.018, 0.018, 0.006).translate(0.93, -0.012, 0.262)));
  g.add(solid(u, mat.wood(u, 0x4a2712), 'front', rbox(0.93, 0.19, 0.04, 0.006).translate(0.93, 0.095, 0.19)),
    solid(u, mat.wood(u, 0x4a2712), 'panels', ...[0.63, 0.93, 1.23].map((x) => rbox(0.25, 0.12, 0.016, 0.007).translate(x, 0.092, 0.214)), rbox(0.95, 0.025, 0.05, 0.008).translate(0.93, 0.012, 0.2)));
  return g;
}

// the dial scale: enamel body, a round dial with marks and a needle, a steel plate on top (plate and needle move)
export function scale(u) {
  const g = new THREE.Group(); g.name = 'scale';
  const enamel = mat.lacquer(0x2f5a48), steel = mat.metal(0xb9c0c6), brass = mat.metal(0xc99a45);
  g.add(solid(u, enamel, 'body', rbox(0.2, 0.165, 0.13, 0.045).translate(0, 0.085, 0), rbox(0.24, 0.03, 0.15, 0.012).translate(0, 0.014, 0)),
    solid(u, brass, 'rim', G.torus(0.067, 0.008, Math.PI * 2, 0, 0.092, 0.068)),
    solid(u, mat.china(0xf6efdc), 'face', G.cyl(0.065, 0.065, 0.006, 0, 0.092, 0.064, Math.PI / 2, 0, 0, 40)),
    solid(u, mat.lacquer(0x181412), 'marks', ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 4.4, l = i % 3 ? 0.008 : 0.016;
      return new THREE.BoxGeometry(0.0035, l, 0.002).translate(0, 0.056 - l / 2, 0).rotateZ(-a).translate(0, 0.092, 0.0685); })));
  const needle = new THREE.Group(); needle.name = 'needle'; needle.position.set(0, 0.092 * u, 0.072 * u);
  needle.add(solid(u, mat.lacquer(0xc0261c), 'pointer', G.capsule(0.0036, 0.05, 0, 0.02, 0), ball(0.009, 0, 0, 0)));
  const plate = new THREE.Group(); plate.name = 'plate';
  plate.add(solid(u, steel, 'steel', rbox(0.29, 0.016, 0.19, 0.007).translate(0, 0.19, 0), G.cyl(0.024, 0.03, 0.03, 0, 0.17, 0)));
  g.add(needle, plate);
  return { group: g, needle, plate };
}

export function parcel(u) {
  const g = new THREE.Group(); g.name = 'parcel';
  g.add(solid(u, mat.plaster(u, 0xb98550, { light: 0.16 }), 'paper', rbox(PW, PH, PD, 0.012)));
  const x = -0.055, y = -0.03, hw = PW / 2 + 0.002, hh = PH / 2 + 0.002, hd = PD / 2 + 0.002, s = 0.0035;
  const strip = (a, b) => G.capsule(s, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  g.add(solid(u, mat.cloth(u, 0xe9dcc0), 'string', strip([x, -hh, hd], [x, hh, hd]), strip([x, hh, hd], [x, hh, -hd]), strip([-hw, y, hd], [hw, y, hd]), strip([hw, y, hd], [hw, y, -hd]), strip([-hw, y, hd], [-hw, y, -hd]),
    ball(0.008, x, y, hd + 0.002), tube([[x, y, hd + 0.003], [x - 0.028, y + 0.022, hd + 0.006], [x - 0.036, y + 0.002, hd + 0.005], [x, y, hd + 0.004]], 0.003), tube([[x, y, hd + 0.003], [x + 0.008, y - 0.028, hd + 0.006], [x + 0.03, y - 0.04, hd + 0.003]], 0.003)));
  return g;
}

// a postage stamp facing +z: perforated white edge, a tiny landscape
function postageList(sky, land, sun) {
  const w = 0.05, h = 0.062, teeth = [];
  for (let i = 0; i <= 5; i++) for (const k of [-1, 1]) teeth.push([G.cyl(0.0045, 0.0045, 0.002, -w / 2 + i * w / 5, k * h / 2, 0, Math.PI / 2), 0xfbf7ec]);
  for (let i = 1; i < 6; i++) for (const k of [-1, 1]) teeth.push([G.cyl(0.0045, 0.0045, 0.002, k * w / 2, -h / 2 + i * h / 6, 0, Math.PI / 2), 0xfbf7ec]);
  return [[new THREE.BoxGeometry(w, h, 0.0024), 0xfbf7ec], ...teeth, [new THREE.BoxGeometry(w - 0.01, h - 0.012, 0.001).translate(0, 0, 0.0018), sky],
    [ball(0.008, 0.007, 0.01, 0.002, 1, 1, 0.2), sun], [ball(0.016, -0.006, -0.018, 0.0018, 1.2, 0.8, 0.12), land], [ball(0.012, 0.01, -0.021, 0.0022, 1.1, 0.75, 0.12), land]];
}
export const postage = (u, sky, land, sun) => still(u, postageList(sky, land, sun), 'postage', { glow: 0.35 });
export function postmark(u) {
  const bits = [G.torus(0.036, 0.0036, Math.PI * 2), G.torus(0.023, 0.0024, Math.PI * 2), ball(0.006, 0, 0, 0, 1, 1, 0.3)];
  for (let i = 0; i < 3; i++) bits.push(tube(Array.from({ length: 7 }, (_, j) => [-0.093 + j * 0.01, (i - 1) * 0.014 + (j % 2 ? 0.004 : -0.004), 0]), 0.0024));
  const m = solid(u, new THREE.MeshBasicMaterial({ color: 0x14121c }), 'postmark', ...bits.map((b) => b.index ? b.toNonIndexed() : b)); return m;
}

// the rubber stamp: origin in the middle of its rubber face, handle along +y
export function rubber(u) {
  const g = new THREE.Group(); g.name = 'rubberStamp';
  g.add(solid(u, mat.lacquer(0x17141a), 'rubber', G.cyl(0.035, 0.035, 0.016, 0, 0.008, 0)),
    solid(u, mat.wood(u, 0x9a4f22, { gloss: 0.7, along: 'y' }), 'handle', G.cyl(0.026, 0.038, 0.022, 0, 0.026, 0), G.lathe([[0.0001, 0.035], [0.021, 0.038], [0.015, 0.055], [0.017, 0.085], [0.014, 0.1], [0.027, 0.115], [0.028, 0.128], [0.018, 0.14], [0.0001, 0.143]])));
  return g;
}
export function inkpad(u) {
  const g = new THREE.Group(); g.name = 'inkpad';
  g.add(solid(u, mat.metal(0x8f2a22), 'tin', rbox(0.11, 0.028, 0.09, 0.01).translate(0, 0.014, 0)), solid(u, mat.cloth(u, 0x1b1830), 'felt', rbox(0.092, 0.008, 0.074, 0.003).translate(0, 0.029, 0)));
  return g;
}
export function tray(u) {
  const g = new THREE.Group(); g.name = 'tray';
  g.add(solid(u, mat.wood(u, 0x7a4320, { gloss: 0.65 }), 'box', rbox(0.19, 0.014, 0.12, 0.005).translate(0, 0.004, 0), ...[-1, 1].map((k) => rbox(0.012, 0.026, 0.12, 0.004).translate(k * 0.095, 0.013, 0)), ...[-1, 1].map((k) => rbox(0.19, 0.026, 0.012, 0.004).translate(0, 0.013, k * 0.06))));
  g.add(still(u, [[0x6db6e8, 0x3f8a3a, 0xffd34a], [0xf0b25a, 0x9a3f6a, 0xfff0b0], [0xbfe0d0, 0x2c6a9a, 0xe8503a]].flatMap(([a, b, c], i) => postageList(a, b, c).map(([geo, col]) => [geo.rotateX(-Math.PI / 2).scale(0.9, 0.9, 0.9).translate((i - 1) * 0.057, 0.014, -0.012), col])), 'stamps', { glow: 0.3 }));
  return g;
}

// the wall of pigeonholes: stacks of envelopes lying flat, envelopes leaning with their faces out, rolled papers
export function pigeonholes(u) {
  const g = new THREE.Group(); g.name = 'pigeonholes';
  const x0 = 0.4, x1 = 1.42, y0 = 0.2, y1 = 0.98, cols = 4, rows = 4, cw = (x1 - x0) / cols, ch = (y1 - y0) / rows, d = 0.1;
  g.add(solid(u, mat.wood(u, 0x4a2712), 'back', rbox(x1 - x0, y1 - y0, 0.02, 0.004).translate((x0 + x1) / 2, (y0 + y1) / 2, -d / 2)));
  g.add(solid(u, mat.wood(u, 0x7a4320, { gloss: 0.65 }), 'shelves', ...Array.from({ length: rows + 1 }, (_, i) => rbox(x1 - x0 + 0.02, 0.022, d, 0.005).translate((x0 + x1) / 2, y0 + i * ch, 0)),
    ...Array.from({ length: cols + 1 }, (_, i) => rbox(0.022, y1 - y0, d, 0.005).translate(x0 + i * cw, (y0 + y1) / 2, 0)), rbox(x1 - x0 + 0.07, 0.04, d + 0.03, 0.012).translate((x0 + x1) / 2, y1 + 0.03, 0.004)));
  const piles = [[], [], []], colors = [0xcfc6ae, 0xa88458, 0x8d3a30];
  for (let c = 0; c < cols; c++) for (let r = 1; r < rows; r++) {
    const k = c * 7 + r, x = x0 + (c + 0.5) * cw, y = y0 + r * ch + 0.011, kind = (c + 2 * r) % 3;
    if (kind === 0) for (let i = 0; i < 5; i++) piles[i % 4 === 3 ? 2 : i % 2].push(rbox(cw * (0.55 + 0.12 * rand(k, i)), 0.014, 0.07, 0.003).rotateZ(0.05 * (rand(k, i + 5) - 0.5)).translate(x + (rand(k, i + 9) - 0.5) * 0.05, y + 0.009 + i * 0.018, 0.004));
    else if (kind === 1) for (let i = 0; i < 5; i++) { const px = x - 0.055 + (i % 3) * 0.05 + (i > 2 ? 0.025 : 0), py = y + 0.025 + (i > 2 ? 0.043 : 0);
      piles[i === 3 ? 1 : 0].push(G.cyl(0.024, 0.024, 0.07, px, py, 0.004, Math.PI / 2)); piles[1].push(G.torus(0.011, 0.0028, Math.PI * 2, px, py, 0.04)); }
    else { const w = cw * 0.68, h = ch * 0.56, lean = 0.07 * (rand(k, 2) - 0.5) * 3, put = (geo, i) => piles[i].push(geo.translate(0, h / 2, 0).rotateZ(lean).translate(x, y, 0.014));
      put(rbox(w, h, 0.01, 0.003), 0); put(G.capsule(0.0028, w * 0.56, -w * 0.235, h * 0.2, 0.007, 1.04), 1); put(G.capsule(0.0028, w * 0.56, w * 0.235, h * 0.2, 0.007, -1.04), 1); put(rbox(0.028, 0.032, 0.004, 0.001).translate(w * 0.33, -h * 0.22, 0.006), 2); }
  }
  piles.forEach((l, i) => g.add(solid(u, mat.plaster(u, colors[i], { light: 0.06 }), `letters${i}`, ...l.map((q) => q.index ? q.toNonIndexed() : q))));
  return g;
}

export function sack(u) {
  const g = new THREE.Group(); g.name = 'sack';
  const canvas = mat.cloth(u, 0xb9a67e); canvas.side = THREE.DoubleSide;
  const bag = lathe([[0.001, 0.008], [0.11, 0.012], [0.14, 0.05], [0.142, 0.12], [0.135, 0.19], [0.15, 0.235], [0.158, 0.245]]);
  const p = bag.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + (0.07 * Math.sin(a * 7) + 0.035 * Math.sin(a * 13 + 1)) * Math.sin(Math.min(1, p.getY(i) / 0.24) * Math.PI); p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f); }
  bag.computeVertexNormals();
  const collar = new THREE.TorusGeometry(0.157, 0.019, 10, 56).rotateX(Math.PI / 2), c = collar.attributes.position;
  for (let i = 0; i < c.count; i++) { const a = Math.atan2(c.getZ(i), c.getX(i)); c.setY(i, c.getY(i) + 0.007 * Math.sin(a * 8) + 0.004 * Math.sin(a * 17)); }
  collar.computeVertexNormals(); collar.translate(0, 0.238, 0);
  g.add(solid(u, mat.plaster(u, 0xe8e0c8), 'peek', rbox(0.11, 0.08, 0.008, 0.002).rotateZ(0.35).translate(-0.05, 0.25, -0.03), rbox(0.1, 0.07, 0.008, 0.002).rotateZ(-0.25).translate(0.06, 0.245, -0.05)));
  g.add(solid(u, canvas, 'canvas', bag, collar), solid(u, mat.metal(0x6b6f74), 'frame', G.torus(0.178, 0.008, Math.PI * 2).rotateX(Math.PI / 2).translate(0, 0.247, 0), ...[-1, 1].map((k) => G.capsule(0.008, 0.25, k * 0.178, 0.125, 0))),
    solid(u, mat.cloth(u, 0x8a2f28), 'band', new THREE.TorusGeometry(0.144, 0.009, 8, 40).rotateX(Math.PI / 2).translate(0, 0.11, 0)));
  return g;
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  const shade = mat.lacquer(0x2f5a48); shade.side = THREE.DoubleSide;
  g.add(solid(u, shade, 'shade', G.lathe([[0.11, 0], [0.085, 0.045], [0.03, 0.075], [0.012, 0.085]])), solid(u, mat.metal(0xc99a45), 'rod', G.cyl(0.006, 0.006, 0.2, 0, 0.18, 0)),
    solid(u, new THREE.MeshBasicMaterial({ color: 0xffe6b0 }), 'bulb', ball(0.028, 0, 0.012, 0)));
  const h = glow(u, { color: 0xffbc60, w: 0.55, h: 0.55 }); h.position.set(0, -0.02 * u, 0.02 * u); h.set(0.45); g.add(h);
  return g;
}
export function shade(u, w, d) { const s = shadow(u, { w, d }); s.material.uniforms.k.value = 0.9; return s; }

// everything that never moves: one mesh per shared material, and one vertex-coloured mesh for the small matte things
export function settle(groups) {
  const out = new THREE.Group(), byKey = new Map(), matte = [], meshes = [];
  out.name = 'still-things';
  groups.forEach((g) => { g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && !o.material.isShaderMaterial) meshes.push(o); }); });
  for (const m of meshes) {
    const c = m.material.color;
    if (/^(letters|peek|face|marks|felt|tin|band|frame|bulb|stamps)/.test(m.name)) {
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld), own = geo.attributes.color;
      if (own) matte.push([geo, null]); else matte.push([geo, c.getHex()]);
      m.removeFromParent(); continue;
    }
    const key = `${c.getHex()}-${m.material.side}-${m.material.metalness}`;
    if (!byKey.has(key)) byKey.set(key, m.material);
    m.material = byKey.get(key); out.attach(m);
  }
  const plain = matte.filter(([, c]) => c != null), painted = matte.filter(([, c]) => c == null).map(([g]) => g);
  joined(out);
  out.add(still(1, plain, 'matte', { glow: 0.22 }), ...painted.map((g) => { const x = new THREE.Mesh(g, kitMaterial(0.3, { roughness: 0.75 })); x.name = 'stamps'; return x; }));
  return out;
}
