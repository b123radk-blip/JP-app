// Props of q-tape-roll: a packing table, an open cardboard box with four hinged flaps and wrapped cups, a big roll of
// glossy brown packing tape, and the tape laid from it. Lengths: built in unit space, scaled by u.
import * as THREE from 'three';
import { still, pillow, lathe, ball } from './toy-people-kit.js';
import { mat, rbox, glow, joined } from './scene-kit.js';

export const R = 0.19, BOX = { xl: -0.27, xr: 0.23, h: 0.22, d: 0.36 };
const std = (color, roughness, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const gloss = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x2a1402, ...extra });
const mesh = (name, geo, m) => { const o = new THREE.Mesh(geo, m); o.name = name; return o; };

export function table(u) {
  const g = new THREE.Group(); g.name = 'table';
  g.add(mesh('top', rbox(1.3 * u, 0.05 * u, 0.56 * u, 0.012 * u).translate(0, -0.025 * u, 0), mat.wood(u, 0x8a5c34, { along: 'x' })));
  g.add(mesh('apron', rbox(1.2 * u, 0.07 * u, 0.48 * u, 0.008 * u).translate(0, -0.08 * u, 0), mat.wood(u, 0x57371f, { along: 'x' })));
  return g;
}

// the box; flaps[0..3] = left, right, back, front; set(i, a): a = 0 shut, bigger = swung open
// plain legs under the tilted top, upright on the ground
export function legs(u, L) {
  const g = new THREE.Group(); g.name = 'legs';
  const wood = mat.wood(u, 0x4a2f1a, { along: 'y' });
  for (const [x, z, h] of [[0.22, -0.2, 0.25], [1.42, -0.2, 0.25], [0.2, 0.12, 0.07], [1.44, 0.12, 0.07]]) {
    const l = mesh('leg', rbox(0.055 * u, h * u, 0.055 * u, 0.01 * u), wood); l.position.copy(L(x, h / 2, z)); g.add(l);
  }
  return joined(g);
}

export function box(u) {
  const g = new THREE.Group(); g.name = 'box'; g.scale.setScalar(u);
  const { xl, xr, h, d } = BOX, w = xr - xl, cx = (xl + xr) / 2, T = 0.012;
  const card = std(0xcf9e66, 0.9, { emissive: 0x2c1c0c }), inner = std(0x9a6e42, 0.95), edge = std(0xa87c4c, 0.9);
  const walls = new THREE.Group();
  const wall = (name, W, H, D, x, y, z, m = card) => walls.add(mesh(name, rbox(W, H, D, 0.005).translate(x, y, z), m));
  wall('front', w, h, T, cx, h / 2, d / 2 - T / 2); wall('back', w, h, T, cx, h / 2, -d / 2 + T / 2);
  wall('sideL', T, h, d - T, xl + T / 2, h / 2, 0); wall('sideR', T, h, d - T, xr - T / 2, h / 2, 0);
  wall('floor', w - T, T, d - T, cx, T, 0, inner);
  g.add(joined(walls));
  const flaps = [];
  const flap = (name, hx, hy, hz, geo, axis, sign) => {
    const p = new THREE.Group(); p.position.set(hx, hy, hz); p.name = name + 'hinge'; g.add(p);
    p.add(mesh(name, geo, card), mesh(name + 'crease', axis === 'x' ? rbox(w - 0.01, 0.01, 0.01, 0.004) : rbox(0.01, 0.01, d - 0.01, 0.004), edge));
    flaps.push({ set: (a) => { p.rotation[axis] = sign * a; } });
  };
  flap('flapL', xl, h - 0.004, 0, rbox(0.19, 0.008, d - 0.012, 0.003).translate(0.095, 0, 0), 'z', 1);
  flap('flapR', xr, h - 0.004, 0, rbox(0.19, 0.008, d - 0.012, 0.003).translate(-0.095, 0, 0), 'z', -1);
  flap('flapB', cx, h + 0.006, -d / 2, rbox(w, 0.009, d / 2 - 0.002, 0.003).translate(0, 0, d / 4), 'x', -1);
  flap('flapF', cx, h + 0.006, d / 2, rbox(w, 0.009, d / 2 - 0.002, 0.003).translate(0, 0, -d / 4), 'x', 1);
  // wrapped cups: paper bundles with a twisted top and a blue rim of china showing on two
  const parts = [];
  [[-0.155, -0.075], [0, -0.08], [0.145, -0.072], [-0.15, 0.078], [0.005, 0.075], [0.15, 0.08]].forEach(([x, z], i) => {
    const X = cx + x * 0.98, tone = i % 2 ? 0xf1ead9 : 0xe4dac4;
    parts.push([lathe([[0, 0.02], [0.05, 0.025], [0.066, 0.07], [0.063, 0.13], [0.047, 0.165], [0.018, 0.18], [0, 0.182]]).translate(X, 0, z), tone]);
    parts.push([lathe([[0, 0.17], [0.014, 0.178], [0.012, 0.19], [0.03, 0.212], [0.008, 0.207], [0, 0.205]]).translate(X, 0, z), 0xfaf6ea]);
    if (i % 3 === 1) parts.push([ball(0.02, X, 0.145, z + 0.047, 1.4, 0.8, 0.4), 0x3a63a8]);
  });
  g.add(still(1, parts, 'cups', { glow: 0.12 }));
  return { group: g, flaps };
}

// the roll: origin at its middle, axis z; spin turns, the tongue (free end) does not
export function roll(u) {
  const g = new THREE.Group(); g.name = 'roll'; g.scale.setScalar(u);
  const spin = new THREE.Group(); spin.name = 'spin'; g.add(spin);
  const lat = (pts) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 56).rotateX(Math.PI / 2);
  const tape = gloss(0xb06a20, { transparent: true }), core = std(0xc9a574, 0.85, { emissive: 0x2a1c0c, transparent: true }), line = gloss(0x6e3a0c, { transparent: true });
  spin.add(mesh('wound', lat([[0.095, -0.064], [R - 0.012, -0.064], [R, -0.054], [R, 0.054], [R - 0.012, 0.064], [0.095, 0.064]]), tape));
  spin.add(mesh('core', lat([[0.074, -0.07], [0.097, -0.07], [0.099, 0.07], [0.074, 0.07], [0.074, -0.07]]), core));
  const rings = [0.118, 0.145, 0.168].map((r) => new THREE.TorusGeometry(r, 0.0022, 6, 56).translate(0, 0, 0.064));
  const layers = new THREE.Group(); rings.forEach((r, i) => layers.add(mesh('layer' + i, r, line))); spin.add(joined(layers));
  spin.add(mesh('glint', new THREE.TorusGeometry(0.133, 0.006, 8, 24, 1.1).translate(0, 0, 0.064), gloss(0xe0a256, { transparent: true })));
  spin.add(mesh('seam', rbox(0.08, 0.006, 0.002, 0.001).translate(0.142, 0, 0.066), line));
  const tongue = new THREE.Group(); tongue.name = 'tongue'; tongue.position.set(-0.02, R - 0.004, 0); g.add(tongue);
  const curve = new THREE.CatmullRomCurve3([[0.04, 0, 0], [0, 0.004, 0], [-0.035, 0.03, 0], [-0.045, 0.07, 0], [-0.07, 0.1, 0]].map((p) => new THREE.Vector3(...p)));
  const P = curve.getSpacedPoints(30), pos = [], idx = [];
  P.forEach((p, i) => { pos.push(p.x, p.y, -0.052, p.x, p.y, 0.052); if (i < 30) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); t.setIndex(idx); t.computeVertexNormals();
  tongue.add(mesh('end', t, gloss(0xe89c3c, { side: THREE.DoubleSide, transparent: true, emissive: 0x5a3006 })));
  const mats = []; g.traverse((o) => { if (o.material) mats.push(o.material); });
  return { group: g, spin, tongue, fade: (k) => { g.visible = k > 0.01; for (const m of mats) m.opacity = k; } };
}

// the tape on the box: a ribbon over left face, top and right face, drawn in by length
export function strip(u) {
  const { xl, xr, h } = BOX, y = h + 0.019, e = 0.006;
  const path = [[xl - e, h - 0.085], [xl - e, h + 0.004], [xl - e * 0.6, y - 0.004], [xl + 0.012, y], [xr - 0.012, y], [xr + e * 0.6, y - 0.004], [xr + e, h + 0.004], [xr + e, h - 0.085]];
  const lens = [0]; for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = lens[lens.length - 1], N = 300;
  const at = (s) => { let i = 1; while (i < path.length - 1 && lens[i] < s) i++; const k = Math.min(1, Math.max(0, (s - lens[i - 1]) / (lens[i] - lens[i - 1])));
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k]; };
  const ribbon = (name, z0, z1, lift, m) => {
    const pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const [x, Y] = at((i / N) * total); pos.push(x * u, (Y + lift) * u, z0 * u, x * u, (Y + lift) * u, z1 * u); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return mesh(name, geo, m);
  };
  const g = new THREE.Group(); g.name = 'strip';
  const brown = gloss(0xd07a1c, { side: THREE.DoubleSide, transparent: true, emissive: 0x4a2404 });
  const sheen = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const a = ribbon('laid', -0.08, 0.08, 0, brown), b = ribbon('sheen', -0.046, -0.022, 0.0015, sheen);
  const lx = glow(u, { color: 0xfff0d0, w: 0.17, h: 0.15 }); lx.rotation.x = -Math.PI / 2;
  lx.name = 'sweep'; g.add(a, b, lx);
  // the free piece between the roll and where the tape is stuck down
  const free = mesh('free', new THREE.PlaneGeometry(1, 0.14).rotateX(-Math.PI / 2).translate(0.5, 0, 0), gloss(0xe09434, { side: THREE.DoubleSide, emissive: 0x5a3006 })); g.add(free);
  return {
    group: g, total, at,
    set(len, fade) {
      const n = Math.round(Math.min(1, Math.max(0, len / total)) * N) * 6; a.geometry.setDrawRange(0, n); b.geometry.setDrawRange(0, n);
      a.visible = b.visible = n > 0 && fade > 0.01; brown.opacity = fade; sheen.opacity = 0.55 * fade;
    },
    sweep(k, x) { lx.set(Math.min(1, k) * 0.8, 0); lx.position.set(x * u, (y + 0.008) * u, 0); },
    hideFree(k) { if (k) free.visible = false; },
    free(p, q) {          // p, q in unit space [x, y]
      free.visible = true;
      free.position.set(p[0] * u, p[1] * u, 0); free.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]);
      free.scale.set(Math.hypot(q[0] - p[0], q[1] - p[1]) * u, u, u);
    },
  };
}
