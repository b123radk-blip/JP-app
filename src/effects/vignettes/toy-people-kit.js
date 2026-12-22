// Geometry helpers of the toy characters (toy-people.js): static coloured parts, and one "live" mesh whose slots are rewritten
// each frame (soft tube limbs, hands, shoes, skirts, faces) so a whole set of moving parts is one draw call.
// Everything is computed in unit space (u = 1); positions are multiplied by u as they are written.
import * as THREE from 'three';
import { kitMaterial, mergeColored } from '../pieces/kit-rig.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };

// smooth primitives (more segments than the emblem kit: these fill the screen)
export const ball = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = r > 0.05 ? 24 : r > 0.02 ? 16 : 10) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);
export const ring = (R, r, x = 0, y = 0, z = 0, sz = 1) => new THREE.TorusGeometry(R, r, 8, 40).rotateX(Math.PI / 2).scale(1, 1, sz).translate(x, y, z);
export const lathe = (pts, sz = 1, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg).scale(1, 1, sz);
export const tube = (pts, r, seg = 32, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), closed), seg, r, 8, closed);
// a rounded box (superellipsoid): e near 0 = boxy, 1 = an ellipsoid
export function pillow(w, h, d, e = 0.35) {
  const g = new THREE.SphereGeometry(1, 32, 22), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}
// a surface from fn(s, t) -> [x, y, z], s and t in 0..1 (patches lying on a head or a body, hair shells)
export function sheet(nu, nv, fn) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// [[geometry, colour], ...] -> one static mesh, scaled by u
export function still(u, list, name, { glow = 0.3, roughness = 0.75 } = {}) {
  const geo = mergeColored(list).scale(u, u, u), m = new THREE.Mesh(geo, kitMaterial(glow, { roughness }));
  geo.computeBoundingBox(); geo.computeBoundingSphere(); m.name = name;
  return m;
}

// The live mesh: reserve slots first (piece / grid), then build(), then write the slots when what they show has changed.
// The write runs at most once a frame, makes no garbage, and is skipped while key() says nothing has moved.
export function live(u, name, { glow = 0.3, roughness = 0.75 } = {}) {
  const colors = [], index = [];
  let n = 0, pos, nor, geo, mesh, write = null, key = null, last = null, dirty = false;
  const flush = () => {
    if (!dirty || !write) return;
    dirty = false;
    if (key) { const now = key(); if (last && now.every((x, i) => x === last[i])) return; last = now; }
    write();
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    geo.boundingBox = null;                                      // measured only when somebody asks (the checking tools)
  };
  const c = new THREE.Color();
  const reserve = (count, color) => { const off = n; n += count; c.set(color); for (let i = 0; i < count; i++) colors.push(c.r, c.g, c.b); return off; };
  const set = (o, x, y, z, a, b, d) => { pos[o] = x * u; pos[o + 1] = y * u; pos[o + 2] = z * u; nor[o] = a; nor[o + 1] = b; nor[o + 2] = d; };
  return {
    // a rigid part from a template geometry: put(matrix) places it (the matrix only turns, moves or mirrors)
    piece(geometry, color) {
      const p = geometry.attributes.position.array.slice(), q = geometry.attributes.normal.array.slice(), count = p.length / 3;
      const off = reserve(count, color);
      index.push(...Array.from(geometry.index.array, (k) => k + off));
      geometry.dispose();
      return { put(m) {
        const e = m.elements;
        for (let i = 0; i < count; i++) {
          const x = p[3 * i], y = p[3 * i + 1], z = p[3 * i + 2], a = q[3 * i], b = q[3 * i + 1], d = q[3 * i + 2];
          set(3 * (off + i), e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14],
            e[0] * a + e[4] * b + e[8] * d, e[1] * a + e[5] * b + e[9] * d, e[2] * a + e[6] * b + e[10] * d);
        }
      } };
    },
    // a (nu x nv) grid: fill(fn) with fn(i, j) -> [x, y, z, nx, ny, nz], or at(i, j, x, y, z, nx, ny, nz) point by point
    grid(nu, nv, color) {
      const off = reserve((nu + 1) * (nv + 1), color);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = off + i * (nv + 1) + j, b = a + nv + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
      const at = (i, j, x, y, z, a, b, d) => set(3 * (off + i * (nv + 1) + j), x, y, z, a, b, d);
      return { nu, nv, at, fill(fn) { for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const r = fn(i, j); at(i, j, r[0], r[1], r[2], r[3], r[4], r[5]); } } };
    },
    build() {
      geo = new THREE.BufferGeometry(); pos = new Float32Array(n * 3); nor = new Float32Array(n * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3)); geo.setIndex(index);
      geo.boundingSphere = new THREE.Sphere(V3(0, 0.45 * u, 0), 0.7 * u);                                  // roomy and fixed: never culled
      const m = new THREE.Mesh(geo, kitMaterial(glow, { roughness })); m.frustumCulled = false; m.name = name;
      const base = m.updateMatrixWorld;
      m.updateMatrixWorld = function (force) { flush(); base.call(this, force); };
      mesh = m;
      return m;
    },
    // fn writes every slot; keyFn (optional) lists the numbers it reads. touch() says some may have changed
    writer(fn, keyFn = null) { write = fn; key = keyFn; dirty = true; flush(); },
    touch() { dirty = true; },
    flush,
    get mesh() { return mesh; },
  };
}

// two-bone reach: root -> target with segment lengths a, b; pole says which way the middle joint bends.
// Returns { mid, end } (end = the target, clamped to what the bones can reach)
export function reach(root, target, a, b, pole) {
  const d = V3().subVectors(target, root), len = d.length();
  const dist = clamp(len, Math.abs(a - b) + 0.004, (a + b) * 0.9995);
  if (len < 1e-6) d.set(0, -1, 0); else d.divideScalar(len);
  const x = (a * a - b * b + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, a * a - x * x));
  const p = V3().copy(pole).addScaledVector(d, -pole.dot(d));
  if (p.lengthSq() < 1e-6) p.set(0, 0, 1).addScaledVector(d, -d.z);
  p.normalize();
  return { mid: V3().copy(root).addScaledVector(d, x).addScaledVector(p, h), end: V3().copy(root).addScaledVector(d, dist) };
}

// A soft limb as tube slots: root -> mid -> end with a rounded bend. bands: [{ from, to, color, r0, r1 }] in 0..1 of its
// length (a sleeve, then skin). The two outer ends are rounded off; inner band ends are closed by a short lip.
export function limb(mesh, bands, { sides = 16, steps = 11 } = {}) {
  const slots = bands.map((bd) => ({ ...bd, g: mesh.grid(steps + 8, sides, bd.color) }));
  const cos = [], sin = [];
  for (let j = 0; j <= sides; j++) { const a = -(j / sides) * Math.PI * 2; cos.push(Math.cos(a)); sin.push(Math.sin(a)); }   // (winding faces out)
  const t = V3(), n = V3(), b = V3(), prev = V3(), p = V3(), p0 = V3(), p2 = V3(), side = V3();
  return { put(root, mid, end) {
    p0.lerpVectors(root, mid, 0.68); p2.lerpVectors(mid, end, 0.32);
    const L1 = root.distanceTo(mid), L2 = mid.distanceTo(end), total = L1 + L2, s0 = 0.68 * L1 / total, s1 = (L1 + 0.32 * L2) / total;
    const at = (s, out) => {
      if (s <= s0) return out.lerpVectors(root, p0, s / s0);
      if (s >= s1) return out.lerpVectors(p2, end, (s - s1) / (1 - s1));
      const k = (s - s0) / (s1 - s0), j = 1 - k;
      return out.set(0, 0, 0).addScaledVector(p0, j * j).addScaledVector(mid, 2 * j * k).addScaledVector(p2, k * k);
    };
    // one steady side vector for the whole limb, square to the plane the limb bends in
    side.subVectors(mid, root).cross(t.subVectors(end, mid));
    if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
    side.normalize();
    for (const bd of slots) {
      const N = bd.g.nu;
      for (let i = 0; i <= N; i++) {
        const k = clamp((i - 4) / (N - 8)), s = lerp(bd.from, bd.to, k);
        at(s, p); at(Math.min(1, s + 0.02), t); at(Math.max(0, s - 0.02), prev); t.sub(prev).normalize();
        let r = lerp(bd.r0, bd.r1, k), along = 0, tilt = 0;
        if (i < 4 || i > N - 4) {                       // the rounded end (a dome of 4 rings) or the lip of an inner end
          const head = i < 4, e = head ? (4 - i) / 4 : (i - (N - 4)) / 4, open = head ? bd.from > 0 : bd.to < 1;
          if (open) { along = 0; r *= 1 - 0.45 * e; tilt = e * 1.3; }
          else { const a = e * Math.PI / 2; along = r * Math.sin(a); r *= Math.cos(a); tilt = a; }
          if (head) { along = -along; tilt = -tilt; }
        }
        n.copy(side).addScaledVector(t, -side.dot(t)).normalize(); b.crossVectors(t, n);
        const x = p.x + t.x * along, y = p.y + t.y * along, z = p.z + t.z * along, ct = Math.cos(tilt), st = Math.sin(tilt);
        for (let j = 0; j <= sides; j++) {
          const qx = n.x * cos[j] + b.x * sin[j], qy = n.y * cos[j] + b.y * sin[j], qz = n.z * cos[j] + b.z * sin[j];
          bd.g.at(i, j, x + qx * r, y + qy * r, z + qz * r, qx * ct + t.x * st, qy * ct + t.y * st, qz * ct + t.z * st);
        }
      }
    }
  } };
}

// a frame for a rigid part: its +y along `up`, its +z as close to `front` as that allows, at `pos`
export function frame(pos, up, front, m = new THREE.Matrix4(), mirror = 1) {
  const y = V3().copy(up).normalize(), z = V3().copy(front).addScaledVector(y, -front.dot(y));
  if (z.lengthSq() < 1e-6) z.set(1, 0, 0).addScaledVector(y, -y.x);
  z.normalize(); const x = V3().crossVectors(y, z).multiplyScalar(mirror);
  return m.makeBasis(x, y, z).setPosition(pos);
}
