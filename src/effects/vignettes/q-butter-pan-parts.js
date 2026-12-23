// Props for バター: a gas cooker top, a cast-iron pan, flames, a board, the butter block in its foil, the slab and the pool.
import * as THREE from 'three';
import { pillow, still, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox, solid, mat } from './scene-kit.js';
import { rand } from './timeline.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const wet = (o) => new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.08, ...o });
const mesh = (geo, m, name, u = 1) => { const o = new THREE.Mesh(geo, m); o.name = name; o.scale.setScalar(u); return o; };

export function cooker(u) {
  const g = new THREE.Group(); g.name = 'cooker';
  const enamel = std({ color: 0x2b2e34, roughness: 0.28, metalness: 0.5 });
  g.add(solid(u, enamel, 'top', rbox(0.82, 0.07, 0.8, 0.025).translate(-0.12, -0.075, 0)));
  g.add(solid(u, std({ color: 0x8d9198, roughness: 0.35, metalness: 0.55 }), 'front', rbox(0.82, 0.1, 0.05, 0.015).translate(-0.12, -0.13, 0.385),
    G.torus(0.165, 0.009, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.12, -0.035, 0)));
  const knobs = [-0.4, -0.27, 0.03, 0.16].flatMap((x) => [
    G.cyl(0.033, 0.037, 0.04, x, -0.128, 0.425, Math.PI / 2, 0, 0, 28), rbox(0.012, 0.055, 0.012, 0.004).translate(x, -0.128, 0.448)]);
  g.add(solid(u, std({ color: 0x141416, roughness: 0.4, metalness: 0.2 }), 'knobs', ...knobs));
  g.add(solid(u, mat.stone(u, 0x23252b), 'counter', rbox(1.16, 0.06, 0.86, 0.018).translate(0.02, -0.19, 0.02)));
  // the grate: a ring and four fingers that carry the pan
  const iron = std({ color: 0x17171a, roughness: 0.6, metalness: 0.3 });
  const arms = [0, 1, 2, 3].flatMap((i) => {
    const a = Math.PI / 4 + i * Math.PI / 2;
    return [rbox(0.19, 0.022, 0.028, 0.008).translate(0.3, 0.045, 0).rotateY(a).translate(-0.12, 0, 0),
      rbox(0.028, 0.085, 0.028, 0.008).translate(0.39, 0.0, 0).rotateY(a).translate(-0.12, 0, 0)];
  });
  g.add(solid(u, iron, 'grate', ...arms, G.cyl(0.12, 0.14, 0.035, -0.12, -0.028, 0, 0, 0, 0, 40)));
  return g;
}

/** The ring of small blue flames: an instanced teardrop, flickered by step(). */
export function flames(u, n = 34) {
  const pts = [[0, 0], [0.012, 0.008], [0.015, 0.022], [0.009, 0.045], [0.003, 0.064], [0, 0.072]].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 10);
  const col = [], c = new THREE.Color(), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { c.set(0x2247ff).lerp(new THREE.Color(0x8fe6ff), Math.max(0, 1 - p.getY(i) / 0.035)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending }), n);
  m.name = 'flames'; m.frustumCulled = false;
  const o = new THREE.Object3D();
  m.userData.set = (v, loop) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, f = 1 + 0.16 * Math.sin(v / loop * Math.PI * 2 * (17 + (i % 5) * 3) + rand(i, 1) * 6);
      o.position.set((-0.12 + Math.cos(a) * 0.245) * u, -0.022 * u, Math.sin(a) * 0.245 * u);
      o.rotation.set(Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75); o.scale.set(u * 1.1, u * f * 1.45, u * 1.1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

export function pan(u) {
  const g = new THREE.Group(); g.name = 'pan';
  const pts = [[0, 0], [0.285, 0], [0.315, 0.012], [0.362, 0.078], [0.368, 0.09], [0.357, 0.097], [0.343, 0.087], [0.3, 0.028], [0.275, 0.017], [0, 0.015]].map(([r, y]) => new THREE.Vector2(r, y));
  const iron = std({ color: 0x25252a, roughness: 0.38, metalness: 0.55, emissive: 0x08080a });
  g.add(mesh(new THREE.LatheGeometry(pts, 72), iron, 'bowl', u));
  g.add(mesh(G.torus(0.357, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.093, 0), std({ color: 0x6a6c74, roughness: 0.3, metalness: 0.55 }), 'rim', u));
  const h = new THREE.Group(); h.name = 'handle'; h.rotation.y = -Math.PI * 0.82 + Math.PI; // back and to the left
  h.rotation.y = Math.PI * 0.72;
  h.add(solid(u, iron, 'grip', rbox(0.27, 0.035, 0.075, 0.016).translate(0.49, 0.092, 0), rbox(0.08, 0.035, 0.11, 0.014).translate(0.375, 0.078, 0),
    G.torus(0.032, 0.014, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0.645, 0.092, 0)));
  g.add(h);
  return g;
}

export function board(u) {
  return solid(u, mat.wood(u, 0x9a6736, { along: 'z' }), 'board', rbox(0.37, 0.15, 0.7, 0.024).translate(0.45, -0.085, 0.03));
}

export const butterMat = () => wet({ color: 0xffe47a, roughness: 0.32, clearcoat: 0.6, emissive: 0x70560c });

/** A superellipsoid that can be re-shaped every frame: e small = a cut slab with sharp bevels, e near 1 = a soft lump. */
export function slab(u, m) {
  const geo = new THREE.SphereGeometry(1, 48, 32), mm = mesh(geo, m, 'slab', u);
  const base = geo.attributes.position.array.slice(), p = geo.attributes.position, nr = geo.attributes.normal;
  const dirs = [];
  for (let i = 0; i < p.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
    dirs.push([Math.asin(Math.max(-1, Math.min(1, y))), Math.atan2(z, x)]);
  }
  const s = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  let last = '';
  mm.userData.shape = (w, h, d, e1, e2, droop = 0) => {
    const key = [w, h, d, e1, e2, droop].map((v) => v.toFixed(4)).join();
    if (key === last) return; last = key;
    for (let i = 0; i < p.count; i++) {
      const [v, a] = dirs[i], cv = Math.cos(v), sv = Math.sin(v), ca = Math.cos(a), sa = Math.sin(a);
      const wav = 1 + droop * (0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5)), foot = 1 + droop * 0.35 * Math.max(0, -sv) ** 0.5;
      p.setXYZ(i, w / 2 * s(cv, e1) * s(ca, e2) * wav * foot, h / 2 * s(sv, e1), d / 2 * s(cv, e1) * s(sa, e2) * wav * foot);
      const nx = s(cv, 2 - e1) * s(ca, 2 - e2) / w, ny = s(sv, 2 - e1) / h, nz = s(cv, 2 - e1) * s(sa, 2 - e2) / d, l = Math.hypot(nx, ny, nz) || 1;
      nr.setXYZ(i, nx / l, ny / l, nz / l);
    }
    p.needsUpdate = nr.needsUpdate = true; geo.computeBoundingSphere();
  };
  return mm;
}

/** The golden pool: a disc with a rounded lip and a lobed edge; set(cx, cz, R, lean). */
export function pool(u) {
  const A = 72, rings = [0, 0.35, 0.65, 0.84, 0.93, 0.98, 1], hs = [1, 1, 1, 1.12, 0.92, 0.5, 0];
  const pos = new Float32Array(rings.length * (A + 1) * 3), idx = [];
  for (let r = 0; r < rings.length - 1; r++) for (let a = 0; a < A; a++) {
    const i = r * (A + 1) + a, j = i + A + 1; idx.push(i, i + 1, j, j, i + 1, j + 1);
  }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tone = [0xffcf2e, 0xffc41c, 0xf2ae0a, 0xffc928, 0xffe57a, 0xfff0a8, 0xe8a30c].map((c) => new THREE.Color(c)), cols = [];
  for (let r = 0; r < rings.length; r++) for (let a = 0; a <= A; a++) cols.push(tone[r].r, tone[r].g, tone[r].b);
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = mesh(geo, wet({ color: 0xffffff, vertexColors: true, roughness: 0.08, emissive: 0x925e00, transparent: true, opacity: 0.93 }), 'pool', u);
  m.frustumCulled = false;
  const edge = (a, t) => 1 + 0.07 * Math.sin(a * 3 + 0.7 + t) + 0.045 * Math.sin(a * 5 - t * 2) + 0.025 * Math.sin(a * 9 + 2);
  m.userData.edge = edge;
  m.userData.set = (cx, cz, R, lean, t) => {
    m.visible = R > 0.012;
    for (let r = 0; r < rings.length; r++) for (let a = 0; a <= A; a++) {
      const an = a / A * Math.PI * 2, rr = R * rings[r] * edge(an, t) * (1 + Math.abs(lean) * 0.12 * Math.max(0, Math.cos(an) * Math.sign(lean))), i = (r * (A + 1) + a) * 3;
      pos[i] = cx + Math.cos(an) * rr; pos[i + 2] = cz + Math.sin(an) * rr;
      pos[i + 1] = 0.0165 + hs[r] * 0.011 * Math.min(1, R / 0.1) + r * 0.00005;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}

/** The block on the board: butter with a cut end, the foil still round its far half and folded back. */
export function block(u) {
  const g = new THREE.Group(); g.name = 'block';
  g.add(solid(u, butterMat(), 'butter', rbox(0.3, 0.135, 0.17, 0.016)));
  const foil = std({ color: 0xffffff, roughness: 0.22, metalness: 0.55, emissive: 0x666a74, side: THREE.DoubleSide, flatShading: true });
  const sheet = (w, h, seed, curl = 0) => {
    const q = new THREE.PlaneGeometry(w, h, 6, 5), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, (rand(i, seed) - 0.5) * 0.008 + curl * Math.max(0, -p.getX(i) / w * 2) ** 2);
    q.computeVertexNormals(); return q;
  };
  g.add(solid(u, foil, 'foil',
    sheet(0.17, 0.18, 1).rotateX(-Math.PI / 2).translate(0.07, 0.074, 0),
    sheet(0.17, 0.145, 2).translate(0.07, 0, 0.092), sheet(0.17, 0.145, 3).translate(0.07, 0, -0.092),
    sheet(0.184, 0.146, 4).rotateY(Math.PI / 2).translate(0.156, 0, 0),
    sheet(0.2, 0.15, 5, 0.06).rotateX(-Math.PI / 2 + 0.08).translate(-0.07, -0.062, 0.165),   // wrapping folded open, front
    sheet(0.2, 0.13, 6, 0.07).rotateX(-Math.PI / 2 - 0.12).translate(-0.06, -0.06, -0.15),
    sheet(0.08, 0.18, 7, 0.05).rotateX(-Math.PI / 2).rotateZ(-0.7).translate(-0.05, 0.085, 0)));   // the peeled top
  return g;
}
