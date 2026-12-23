// Props of ベッド: the wooden bed, its mattress, pillows and dynamic quilt, the window with its moon, the lamp table, slippers.
// Bed space: x across the bed (+ = near side), y up from the floor, z along it (-0.5 head, +0.5 foot). Unit sizes x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const TOP = 0.235, W = 0.29;                              // top of the mattress, half width of the bed

export function frame(u) {
  const g = new THREE.Group(); g.name = 'bed-frame';
  const wood = mat.wood(u, 0x7b4a2b, { along: 'x', light: 0.2, gloss: 0.5 }), dark = mat.wood(u, 0x5a321d, { along: 'x', light: 0.18, gloss: 0.5 }), post = mat.wood(u, 0x6c3f24, { along: 'y', light: 0.2, gloss: 0.5 });
  const boards = [], panels = [], posts = [];
  for (const [z, h] of [[-0.52, 0.54], [0.52, 0.345]]) {
    boards.push(rbox(0.6, h - 0.1, 0.035, 0.012).translate(0, 0.08 + (h - 0.1) / 2, z), rbox(0.66, 0.045, 0.062, 0.02).translate(0, h, z));
    const ph = h - 0.2, out = z > 0 ? 0.02 : 0.02;
    for (const x of [-0.14, 0.14]) {
      panels.push(rbox(0.22, ph, 0.012, 0.006).translate(x, 0.13 + ph / 2, z + out));
      for (const [a, b, w, hh] of [[0, ph / 2, 0.24, 0.018], [0, -ph / 2, 0.24, 0.018], [-0.11, 0, 0.018, ph], [0.11, 0, 0.018, ph]]) boards.push(rbox(w, hh, 0.022, 0.007).translate(x + a, 0.13 + ph / 2 + b, z + out + 0.004));
    }
    for (const x of [-0.315, 0.315]) { posts.push(rbox(0.055, h + 0.01, 0.06, 0.014).translate(x, (h + 0.01) / 2, z)); posts.push(G.sphere(0.034, x, h + 0.042, z, 1, 0.9, 1)); }
  }
  for (const x of [-0.295, 0.295]) boards.push(rbox(0.035, 0.085, 1.03, 0.01).translate(x, 0.105, 0));
  g.add(solid(u, wood, 'boards', ...boards), solid(u, dark, 'panels', ...panels), solid(u, post, 'posts', ...posts));
  return g;
}

export const mattress = (u) => { const m = solid(u, mat.cloth(u, 0xd4dbea, { light: 0.16 }), 'mattress', rbox(0.565, 0.11, 1.0, 0.045).translate(0, TOP - 0.055, 0)); return m; };
export const pillows = (u) => [-0.14, 0.14].map((x, i) => {
  const m = solid(u, mat.cloth(u, 0xe9edf8, { light: 0.2 }), `pillow-${i}`, pillow(0.25, 0.095, 0.2, 0.6));
  m.position.set(x * u, (TOP + 0.04) * u, -0.37 * u); m.rotation.set(0.14, x * 0.4, 0); return m;
});

// the quilt: a sheet over the mattress that drapes down the sides, rises over whoever lies under it, and slides up
const NU = 40, NV = 44;
export function quilt(u) {
  const geo = new THREE.PlaneGeometry(1, 1, NU, NV), n = geo.attributes.position.count, col = new Float32Array(n * 3);
  const blue = new THREE.Color(0x26408c), deep = new THREE.Color(0x1a2c66), white = new THREE.Color(0xdfe5f4), c = new THREE.Color();
  for (let i = 0; i <= NV; i++) for (let j = 0; j <= NU; j++) {
    const s = j / NU, t = i / NV, q = Math.abs(Math.sin(s * Math.PI * 7)) * Math.abs(Math.sin(t * Math.PI * 7));
    c.copy(deep).lerp(blue, Math.min(1, q * 2.2)); if (t < 0.13) c.copy(white);
    col.set([c.r, c.g, c.b], (i * (NU + 1) + j) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, emissive: 0x0e1a44, emissiveIntensity: 0.45, side: THREE.DoubleSide }));
  m.name = 'quilt'; m.frustumCulled = false;
  const P = geo.attributes.position, half = W + 0.135;
  // cover 0 = folded down to the foot .. 1 = up to the chin; lie 0..1 = her shape under it; br = breathing -1..1
  m.shape = (cover, lie, br, body) => {
    const z0 = 0.17 - 0.37 * cover, z1 = 0.565;
    for (let i = 0; i <= NV; i++) for (let j = 0; j <= NU; j++) {
      const t = i / NV, s = (j / NU * 2 - 1) * half, a = Math.abs(s);
      let z = z0 + (z1 - z0) * t, x = s, y = TOP + 0.028, drop = 0;
      if (a > W) { const d = a - W; x = Math.sign(s) * (W + 0.03 * Math.sin(Math.min(1, d / 0.05) * Math.PI / 2) + 0.012 * Math.sin(z * 34) * d / 0.135); drop = d; }
      if (z > 0.5) { const d = z - 0.5; z = 0.5 - 0.0 + Math.min(d, 0.012); drop = Math.max(drop, d * 2.2); }
      y -= drop;
      y += 0.011 * Math.pow(Math.abs(Math.sin(j / NU * Math.PI * 7) * Math.sin(t * Math.PI * 7)), 0.4) * (drop ? 0.3 : 1);
      y += (0.045 * (1 - cover) + 0.012) * Math.exp(-(((t - 0.07) / 0.07) ** 2)) * (a < W ? 1 : 0.2);      // the turned-down fold
      if (lie > 0 && !drop) {
        const dx = (x - body) / 0.2, across = Math.sqrt(Math.max(0, 1 - dx * dx));
        const h = z < -0.21 || z > 0.47 ? 0 : 0.152 + 0.035 * Math.exp(-(((z + 0.06) / 0.1) ** 2)) + 0.02 * Math.exp(-(((z - 0.38) / 0.07) ** 2));
        y += lie * h * across * (1 + 0.17 * br * Math.exp(-(((z + 0.05) / 0.14) ** 2)));
      }
      P.setXYZ(i * (NU + 1) + j, x * u, y * u, z * u);
    }
    P.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}

// tall window on the wall: night sky with a moon, stars, and white-painted bars. Origin at the middle of its sill.
export function windowPane(u) {
  const g = new THREE.Group(); g.name = 'window';
  const W2 = 0.165, H = 0.55, arch = (r) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, H); s.absarc(0, H, r, 0, Math.PI, false); s.lineTo(-r, 0); return s; };
  const sky = new THREE.ShapeGeometry(arch(W2), 24).scale(u, u, u), p = sky.attributes.position, col = [], a = new THREE.Color(0x5679c4), b = new THREE.Color(0x152456), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.copy(a).lerp(b, Math.min(1, p.getY(i) / u / 0.62)); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const pane = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true })); pane.name = 'night'; g.add(pane);
  const moon = [[G.sphere(0.052, -0.055, 0.6, 0.004, 1, 1, 0.12), 0xfff3d2]];
  for (let i = 0; i < 12; i++) moon.push([G.sphere(0.004 + 0.002 * (i % 3), ((i * 0.618) % 1 - 0.5) * 0.28, 0.2 + ((i * 0.377) % 1) * 0.45, 0.003), 0xdfe9ff]);
  moon.push([G.sphere(0.2, 0.02, 0.0, 0.0, 1.0, 0.45, 0.02), 0x1b2a52]);
  const m = still(u, moon.slice(0, -1), 'moon', { glow: 1.1 }); g.add(m);
  const outer = arch(W2 + 0.028); outer.holes.push(arch(W2));
  const bars = [G.extrude(outer, 0.035).translate(0, 0, 0.012), rbox(0.014, H + W2, 0.016, 0.004).translate(0, (H + W2) / 2, 0.014)];
  for (const y of [0.2, 0.39, H]) bars.push(rbox(W2 * 2, 0.014, 0.016, 0.004).translate(0, y, 0.014));
  bars.push(rbox(W2 * 2 + 0.12, 0.035, 0.08, 0.012).translate(0, -0.015, 0.04));
  g.add(still(u, bars.map((x) => [x, 0x8c97b4]), 'window-frame', { glow: 0.2 }));
  return g;
}

export function lampTable(u) {
  const g = new THREE.Group(); g.name = 'night-table';
  const wood = mat.wood(u, 0x6c3f24, { light: 0.2 });
  g.add(solid(u, wood, 'table', rbox(0.2, 0.03, 0.17, 0.008).translate(0, 0.27, 0), rbox(0.17, 0.085, 0.145, 0.008).translate(0, 0.215, 0),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => rbox(0.022, 0.25, 0.022, 0.006).translate(a * 0.08, 0.125, b * 0.065))));
  g.add(still(u, [[G.sphere(0.011, 0, 0.215, 0.078), 0xd8b060], [lathe([[0, 0.285], [0.048, 0.287], [0.05, 0.3], [0.016, 0.315], [0.01, 0.39], [0, 0.39]]), 0xc59a58]], 'lamp-foot', { glow: 0.2 }));
  const shade = new THREE.Mesh(new THREE.LatheGeometry([[0.093, 0.365], [0.088, 0.385], [0.058, 0.475], [0.052, 0.485]].map(([r, y]) => new THREE.Vector2(r, y)), 36).scale(u, u, u),
    new THREE.MeshStandardMaterial({ color: 0xd9b98a, emissive: 0xffb45a, emissiveIntensity: 1, side: THREE.DoubleSide, roughness: 0.9 }));
  shade.name = 'shade'; g.add(shade); g.shade = shade.material;
  return g;
}

export function slipper(u, name) {
  return still(u, [[pillow(0.075, 0.022, 0.14, 0.6).translate(0, 0.012, 0), 0x6a4a78], [new THREE.SphereGeometry(0.043, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.92, 0.95, 1.15).translate(0, 0.016, 0.026), 0x9a74a8]], name, { glow: 0.2 });
}
