// Building blocks for the object library (src/effects/pieces/objects/, skill make-an-object): outlines for G.slab (S),
// compound parts that spread straight into solidProp([...]) (P), and a flat painted face (decal). Sizes in the caller's
// units (pass L(x) = x * u). Each P.* returns [[geometry, colour], ...].
//   import { S, P, decal } from '../object-parts.js';
//   solidProp([[G.slab(S.roundRect(L(0.7), L(0.3), L(0.04), 0, L(0.17)), L(0.24), 0.15), RED],
//     ...P.mirror(P.row(4, [L(-0.25), L(0.2), L(0.122)], [L(0.15), L(0.2), L(0.122)], (x, y, z) => [G.slab(S.roundRect(L(0.09), L(0.08), L(0.01), x, y), L(0.01), 0.2).translate(0, 0, z), PALE]))])
import * as THREE from 'three';
import { G } from './shape-kit.js';

// 1. Outlines (THREE.Shape in the x-y plane) for G.slab(shape, depth, bevel)
export const S = {
  // a rounded rectangle centred on (cx, cy): panels, windows, screens, doors
  roundRect(w, h, r = Math.min(w, h) * 0.15, cx = 0, cy = 0) {
    const s = new THREE.Shape(), k = Math.min(r, w / 2, h / 2), x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    s.moveTo(x0 + k, y0);
    s.lineTo(x1 - k, y0); s.quadraticCurveTo(x1, y0, x1, y0 + k);
    s.lineTo(x1, y1 - k); s.quadraticCurveTo(x1, y1, x1 - k, y1);
    s.lineTo(x0 + k, y1); s.quadraticCurveTo(x0, y1, x0, y1 - k);
    s.lineTo(x0, y0 + k); s.quadraticCurveTo(x0, y0, x0 + k, y0);
    return s;
  },
  // a closed outline through [[x, y], ...] with every corner rounded by r (0: sharp): write 6-10 points of the side
  // profile (a shoe, a coat, a kettle) instead of working out curve control points
  poly(pts, r = 0) {
    const s = new THREE.Shape(), n = pts.length;
    if (!r || n < 3) { s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const d1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) || 1e-9, d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1e-9, k = Math.min(r, d1 * 0.45, d2 * 0.45);
      const ax = p1[0] + (p0[0] - p1[0]) * (k / d1), ay = p1[1] + (p0[1] - p1[1]) * (k / d1);
      const bx = p1[0] + (p2[0] - p1[0]) * (k / d2), by = p1[1] + (p2[1] - p1[1]) * (k / d2);
      if (i === 0) s.moveTo(ax, ay); else s.lineTo(ax, ay);
      s.quadraticCurveTo(p1[0], p1[1], bx, by);
    }
    s.closePath();
    return s;
  },
  // a half-round dome on a flat base at y0, w wide and h tall: a toe cap, an arched window, a doorway, a hill
  arch(w, h, cx = 0, y0 = 0) {
    const s = new THREE.Shape();
    s.moveTo(cx + w / 2, y0); s.absellipse(cx, y0, w / 2, h, 0, Math.PI, false, 0); s.closePath();
    return s;
  },
};

// 2. Compound parts
export const P = {
  // n parts evenly along a line from a to b: fn(x, y, z, i) returns [geometry, colour] or a list of them (windows,
  // buttons, eyelets, fence posts)
  row(n, [x0, y0, z0], [x1, y1, z1], fn) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1), res = fn(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, i);
      if (Array.isArray(res[0])) out.push(...res); else out.push(res);
    }
    return out;
  },
  // the parts plus their mirror image across z = 0 ('z': the far side gets the same windows) or x = 0 ('x': the left
  // half of a symmetric thing makes the right half)
  mirror(parts, axis = 'z') {
    const m = new THREE.Matrix4().makeScale(axis === 'x' ? -1 : 1, 1, axis === 'z' ? -1 : 1);
    return [...parts, ...parts.map(([g, c]) => {
      const g2 = g.clone().applyMatrix4(m);   // normals are mirrored with it; flip the faces' winding back outward
      if (!g2.index) g2.setIndex([...Array(g2.attributes.position.count).keys()]);
      const idx = g2.index; for (let i = 0; i < idx.count; i += 3) { const b = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, b); }
      return [g2, c];
    })];
  },
  // a tyre with a hubcap on its outer face, axle along z (pass z > 0 for the near side, z < 0 for the far side)
  wheel(r, width, x, y, z, { tyre = 0x1e1e22, hub = 0xa9aeb6 } = {}) {
    const dir = z >= 0 ? 1 : -1;
    return [[G.cyl(r, r, width, x, y, z, Math.PI / 2, 0, 0, 18), tyre], [G.cyl(r * 0.56, r * 0.56, width * 0.4, x, y, z + dir * width * 0.35, Math.PI / 2, 0, 0, 12), hub]];
  },
  // criss-cross laces over [[x, y], ...] points along the instep, hw half the shoe's width there, r the lace radius
  // (at least 0.007u to show from the seat), with an eyelet at each end of each point
  laces(pts, hw, r, { color = 0xfaf6ee, eyelet = 0x2a2a2e } = {}) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      for (const s of [1, -1]) out.push([G.cyl(r * 1.3, r * 1.3, r, x, y - r * 0.3, s * hw, Math.PI / 2, 0, 0, 8), eyelet]);
      if (i < pts.length - 1) {
        const [x2, y2] = pts[i + 1];
        out.push([G.poly([[x, y, -hw], [x2, y2, hw]], r), color], [G.poly([[x, y, hw], [x2, y2, -hw]], r), color]);
      }
    }
    return out;
  },
};

// 3. A flat painted face, w by h, facing +z (a TV picture, a clock face, a sign, a book cover): draw(ctx, W, H) paints it
// with the 2D canvas API. One extra draw call, 2 triangles; glow keeps it readable on dark skies. Put it just in front
// of the surface it sits on (0.002u), never inside it.
export function decal(w, h, draw, { px = 128, glow = 0.45 } = {}) {
  const c = document.createElement('canvas');
  c.width = px; c.height = Math.max(16, Math.round(px * (h / w)));
  draw(c.getContext('2d'), c.width, c.height);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: glow, roughness: 0.35, metalness: 0.05 }));
  m.frustumCulled = false;
  return m;
}
