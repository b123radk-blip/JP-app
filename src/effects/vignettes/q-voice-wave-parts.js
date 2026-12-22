// Props of 声 "voice": the side silhouette of an adult head with a rim of light and a jaw that opens, the speech waveform,
// and a soft backlight. All lengths are in u; every mesh is rewritten from its arguments (no state).
import * as THREE from 'three';

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const flat = (extra = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, ...extra });
function meshOf(name, verts, order, extra) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(verts * 4), 4).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.Mesh(g, flat(extra)); m.name = name; m.renderOrder = order; m.frustumCulled = false;
  return m;
}
const done = (g) => { g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); };

// the profile, facing +x: [x, y, how much it follows the jaw]
const PROFILE = [
  [0.205, 0.03], [0.257, 0.11], [0.282, 0.22], [0.283, 0.32], [0.265, 0.40], [0.232, 0.49], [0.203, 0.60], [0.205, 0.72], [0.245, 0.83],
  [0.322, 0.907], [0.430, 0.942], [0.538, 0.924], [0.615, 0.866], [0.652, 0.790], [0.664, 0.715], [0.668, 0.674], [0.655, 0.649],
  [0.645, 0.630], [0.660, 0.604], [0.698, 0.560], [0.734, 0.519], [0.736, 0.501], [0.717, 0.489], [0.680, 0.486], [0.664, 0.478],
  [0.667, 0.465], [0.683, 0.451], [0.678, 0.441], [0.662, 0.4355], [0.638, 0.4325],
  [0.660, 0.4295, 1], [0.676, 0.419, 1], [0.670, 0.405, 1], [0.648, 0.392, 1], [0.652, 0.375, 1], [0.664, 0.353, 1], [0.652, 0.327, 1], [0.615, 0.312, 1],
  [0.540, 0.318, 0.65], [0.482, 0.303, 0.15], [0.482, 0.245], [0.490, 0.170], [0.515, 0.110], [0.570, 0.070], [0.645, 0.030], [0.43, 0.022],
];
const HINGE = [0.40, 0.55], MOUTH = 29, SUB = 6;

export function silhouette(u) {
  const n = PROFILE.length * SUB, group = new THREE.Group(); group.name = 'head';
  const fill = meshOf('head-fill', n, 2), rim = meshOf('head-rim', n * 3, 3), halo = meshOf('head-halo', n * 2, 1, { blending: THREE.AdditiveBlending });
  fill.geometry.setIndex(new Array(n * 3).fill(0));
  // (the soft inner rows are drawn first, so a fold in them never covers the bright edge)
  const strip = (mesh, rows) => { const idx = []; for (let r = rows - 2; r >= 0; r--) for (let i = 0; i < n; i++) { const a = i * rows + r, b = ((i + 1) % n) * rows + r; idx.push(a, b, a + 1, b, b + 1, a + 1); } mesh.geometry.setIndex(idx); };
  strip(rim, 3); strip(halo, 2);
  group.add(halo, fill, rim);
  const base = new THREE.Color(0x060914), light = new THREE.Color(0xffc56e), c = new THREE.Color();
  const put = (mesh, i, x, y, col, a) => { mesh.geometry.attributes.position.setXYZ(i, x * u, y * u, 0); mesh.geometry.attributes.color.setXYZW(i, col.r, col.g, col.b, a); };
  return {
    group,
    set(open) {                                                    // open 0..1: the jaw swings about the ear
      const ang = -0.21 * open;
      const curve = new THREE.CatmullRomCurve3(PROFILE.map(([px, y, w = 0], k) => {
        const x = k === MOUTH ? px + (1 - open) * 0.018 : px, a = ang * w, dx = x - HINGE[0], dy = y - HINGE[1];
        return new THREE.Vector3(HINGE[0] + dx * Math.cos(a) - dy * Math.sin(a), HINGE[1] + dx * Math.sin(a) + dy * Math.cos(a), 0);
      }), true, 'centripetal');
      const pts = []; for (let i = 0; i < n; i++) { const p = curve.getPoint(i / n); pts.push(new THREE.Vector2(p.x, p.y)); }
      const tris = THREE.ShapeUtils.triangulateShape(pts.slice(), []), index = fill.geometry.index;
      for (let i = 0; i < index.count; i++) index.array[i] = tris[(i / 3) | 0]?.[i % 3] ?? 0;
      index.needsUpdate = true;
      const flip = THREE.ShapeUtils.isClockWise(pts) ? -1 : 1, at = (i) => pts[(i + n) % n];
      // how tightly the outline bends (+ round a bulge, - round a hollow): offsets stay inside that radius, so none fold over
      const bend = pts.map((p, i) => {
        const a = at(i - 2), b = at(i + 2), cross = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
        return flip * 2 * cross / (p.distanceTo(a) * p.distanceTo(b) * a.distanceTo(b) || 1);
      });
      const deep = [], room = (i, sign) => { let k = 0; for (let j = -5; j <= 5; j++) k = Math.max(k, sign * bend[(i + j + n) % n]); return 0.8 / (k || 1e-3); };
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        let nx = 0, ny = 0;
        for (let j = 1; j <= 3; j++) { const a = at(i - j), b = at(i + j); nx += flip * (b.y - a.y); ny += flip * (a.x - b.x); }   // outward
        const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const foot = smooth(0.035, 0.24, p.y), front = smooth(-0.5, 0.9, nx * 0.9 + ny * 0.35);
        const nearLips = 1 - smooth(0.03, 0.09, Math.hypot(p.x - 0.67, p.y - 0.44));
        const wide = 0.0045 + 0.0055 * front, inner = Math.max(wide, Math.min(wide + 0.036 * (1 - 0.85 * nearLips), room(i, 1)));
        put(fill, i, p.x, p.y, base, foot);
        c.copy(base).lerp(light, 0.38 + 0.62 * front);
        put(rim, i * 3, p.x + nx * 0.002, p.y + ny * 0.002, c, foot);
        put(rim, i * 3 + 1, p.x - nx * wide, p.y - ny * wide, c, foot);
        deep[i] = [p.x - nx * inner, p.y - ny * inner, foot * 0.3];
        const out = Math.min(0.036 * (1 - nearLips), room(i, -1));
        put(halo, i * 2, p.x, p.y, light, foot * 0.24 * (0.25 + front) * (1 - nearLips));
        put(halo, i * 2 + 1, p.x + nx * out, p.y + ny * out, light, 0);
      }
      for (let i = 0; i < n; i++) {                                // the soft edge's inner line, smoothed so it has no kinks
        let x = 0, y = 0;
        for (let j = -7; j <= 7; j++) { const q = deep[(i + j + n) % n]; x += q[0] / 15; y += q[1] / 15; }
        put(rim, i * 3 + 2, x, y, base, deep[i][2]);
      }
      done(fill.geometry); done(rim.geometry); done(halo.geometry);
    },
    mouth: [PROFILE[MOUTH][0], PROFILE[MOUTH][1]],
  };
}

// count rounded bars in one mesh: set(i, x, y, half height, radius, colour, alpha), then commit()
export function bars(u, name, count, order, extra = {}) {
  const tpl = new THREE.CapsuleGeometry(1, 0.002, 5, 14), p = tpl.attributes.position, nv = p.count, ix = tpl.index.array;
  const m = meshOf(name, nv * count, order, { side: THREE.FrontSide, ...extra });
  m.geometry.setIndex(Array.from({ length: count }, (_, k) => Array.from(ix, (i) => i + k * nv)).flat());
  const pos = m.geometry.attributes.position, col = m.geometry.attributes.color;
  return {
    mesh: m,
    set(k, x, y, h, r, c, a) {
      for (let i = 0; i < nv; i++) {
        const py = p.getY(i), s = py > 0 ? 1 : -1, j = k * nv + i;
        pos.setXYZ(j, (x + p.getX(i) * r) * u, (y + (py - s * 0.001) * r + s * h) * u, p.getZ(i) * r * u);
        col.setXYZW(j, c.r, c.g, c.b, a);
      }
    },
    commit() { done(m.geometry); },
  };
}

// a soft round light: bright in the middle, gone at the edge
export function backlight(u, x, y, rx, ry, color, alpha) {
  const seg = 48, rings = 8, m = meshOf('backlight', (seg + 1) * (rings + 1), 0, { blending: THREE.AdditiveBlending });
  const c = new THREE.Color(color), idx = [];
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= seg; s++) {
    const i = r * (seg + 1) + s, f = r / rings, a = (s / seg) * Math.PI * 2;
    m.geometry.attributes.position.setXYZ(i, (x + Math.cos(a) * rx * f) * u, (y + Math.sin(a) * ry * f) * u, -0.08 * u);
    m.geometry.attributes.color.setXYZW(i, c.r, c.g, c.b, alpha * (1 - smooth(0, 1, f)));
    if (r < rings && s < seg) idx.push(i, i + seg + 1, i + 1, i + 1, i + seg + 1, i + seg + 2);
  }
  m.geometry.setIndex(idx); done(m.geometry);
  return m;
}

// the flat quiet line: a thin strip from x0 to x1 that fades away at its far end
export function quiet(u, x0, x1, y, half, color, alpha) {
  const m = meshOf('quiet-line', 42, 3), c = new THREE.Color(color), idx = [];
  for (let i = 0; i <= 20; i++) for (let j = 0; j < 2; j++) {
    const f = i / 20;
    m.geometry.attributes.position.setXYZ(i * 2 + j, (x0 + (x1 - x0) * f) * u, (y + (j ? half : -half)) * u, 0);
    m.geometry.attributes.color.setXYZW(i * 2 + j, c.r, c.g, c.b, alpha * (1 - smooth(0.55, 1, f)));
    if (i < 20 && !j) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  m.geometry.setIndex(idx); done(m.geometry);
  return m;
}
