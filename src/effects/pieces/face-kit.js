// A big friendly face built from shapes (q-face): an egg-shaped head with ears and short hair, and features that lie ON its
// surface. Everything is in units of u around the head's middle: x right, y up, z toward the viewer.
import * as THREE from 'three';
import { kitMaterial, solidProp } from './kit-rig.js';
import { G } from './shape-kit.js';

export const HEAD = { a: 0.46, b: 0.5, c: 0.4 };
const SKIN = 0xffcfa4, EAR_IN = 0xf09a7c, HAIR = 0x7a4426;
const taper = (y) => 1 - 0.13 * (y < 0 ? (y / HEAD.b) ** 2 : 0);      // the chin is a little narrower than the brow

// the head's surface under (x, y)
export function surfaceZ(x, y) {
  const nx = x / (HEAD.a * taper(y)), ny = y / HEAD.b;
  return HEAD.c * Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny));
}

export function headShell(u) {
  const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) * HEAD.b;
    p.setXYZ(i, p.getX(i) * HEAD.a * taper(y) * u, y * u, p.getZ(i) * HEAD.c * u);
  }
  g.computeVertexNormals();
  const ears = [-1, 1].flatMap((s) => [
    [G.sphere(0.11 * u, s * 0.455 * u, -0.04 * u, -0.01 * u, 0.75, 1.1, 0.5), SKIN],
    [G.sphere(0.058 * u, s * 0.475 * u, -0.045 * u, 0.038 * u, 0.7, 1.1, 0.4), EAR_IN],
  ]);
  return solidProp([[g, SKIN], ...ears], 0.43, { roughness: 0.75 });
}

// short hair: a shell just outside the head, down to a hairline that is high and wavy in front and low at the back
export function hair(u) {
  const N = 72, M = 14, k = 1.045, pos = [], idx = [], edge = [];
  const line = (az) => {                                               // the hairline's height (az 0 = front)
    const front = Math.cos(az), f = Math.max(0, front), side = 1 - Math.abs(front);
    const fringe = 0.3 - 0.045 * Math.abs(Math.sin(az * 4.5 + 0.7)) - 0.05 * Math.sin(az) * f;
    return front >= 0 ? fringe * f ** 0.5 + 0.09 * (1 - f ** 0.5) : 0.09 * side - 0.16 * (1 - side);
  };
  for (let i = 0; i <= N; i++) {
    const az = (i / N) * Math.PI * 2 - Math.PI, low = Math.acos(THREE.MathUtils.clamp(line(az) / HEAD.b, -1, 1));
    for (let j = 0; j <= M; j++) {
      const th = (j / M) * low, y = HEAD.b * Math.cos(th), r = Math.sin(th);
      const puff = k + 0.03 * Math.sin(th) * (0.5 + 0.5 * Math.cos(az));
      const v = [HEAD.a * taper(y) * r * Math.sin(az) * puff * u, y * k * u + 0.004 * u, HEAD.c * r * Math.cos(az) * puff * u];
      pos.push(...v);
      if (j === M) edge.push(v.map((n) => n / u));
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = i * (M + 1) + j, b = a + M + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const rim = G.tube(edge.slice(0, -1).map((v) => v.map((n) => n * u)), 0.016 * u, true, 140);
  // a curl on top
  const curl = G.tube([[-0.02, 0.5, 0], [0, 0.59, 0.01], [0.07, 0.63, 0.02], [0.13, 0.6, 0.02], [0.12, 0.555, 0.02]].map((v) => v.map((n) => n * u)), 0.032 * u, false, 32);
  const tip = G.sphere(0.032 * u, 0.12 * u, 0.555 * u, 0.02 * u);
  return solidProp([[g, HAIR], [rim, HAIR], [curl, HAIR], [tip, HAIR]], 0.3, { roughness: 0.6 });
}

// A patch of the head's surface between two curves: x from x0 to x1, the curves top(s) and bot(s) give y for s in -1..1.
// set() rewrites it, so a mouth or a brow can change shape smoothly. lift: how far above the skin.
export function band(u, color, { glow = 0.3, lift = 0.012, n = 28, m = 6 } = {}) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * (m + 1) * 3), nor = new Float32Array(pos.length), idx = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = i * (m + 1) + j, b = a + m + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, kitMaterial(glow, { color, vertexColors: false, roughness: 0.6 }));
  mesh.frustumCulled = false;
  mesh.set = (x0, x1, top, bot) => {
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * 2 - 1, x = x0 + (x1 - x0) * (i / n), hi = top(s), lo = bot(s);
      for (let j = 0; j <= m; j++) {
        const y = lo + (hi - lo) * (j / m), z = surfaceZ(x, y), o = 3 * (i * (m + 1) + j);
        const nx = x / HEAD.a ** 2, ny = y / HEAD.b ** 2, nz = z / HEAD.c ** 2, len = Math.hypot(nx, ny, nz);
        pos.set([x * u, y * u, (z + lift) * u], o); nor.set([nx / len, ny / len, nz / len], o);
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
  };
  return mesh;
}

// one open eye: the white and, separately, the dark middle with its two glints (it moves to look around)
export function eye(u) {
  const group = new THREE.Group();
  const white = solidProp([
    [G.sphere(0.112 * u, 0, 0, -0.004 * u, 0.98, 1.16, 0.3), 0x5a3020],
    [G.sphere(0.1 * u, 0, 0, 0.012 * u, 0.98, 1.17, 0.34), 0xffffff],
  ], 0.45, { roughness: 0.35 });
  const pupil = solidProp([
    [G.sphere(0.064 * u, 0, 0, 0, 1, 1.15, 0.34), 0x2a1410],
    [G.sphere(0.022 * u, 0.02 * u, 0.028 * u, 0.022 * u, 1, 1, 0.5), 0xffffff],
    [G.sphere(0.01 * u, -0.022 * u, -0.028 * u, 0.022 * u, 1, 1, 0.5), 0xffffff],
  ], 0.45, { roughness: 0.2 });
  pupil.position.z = 0.046 * u;
  group.add(white, pupil);
  return { group, pupil };
}

export function nose(u) {
  return solidProp([
    [G.sphere(0.062 * u, 0, 0, 0, 1, 0.9, 0.9), 0xf5a981],
    [G.sphere(0.016 * u, -0.018 * u, 0.02 * u, 0.05 * u, 1, 0.8, 0.4), 0xffe0c8],
  ], 0.34, { roughness: 0.5 });
}

// a soft pink cheek: a round wash that fades out at its edge
export function cheek(u, x, y) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  grad.addColorStop(0, 'rgba(255,90,110,1)'); grad.addColorStop(0.55, 'rgba(255,100,115,0.75)'); grad.addColorStop(1, 'rgba(255,110,120,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(0.19, 0.13, 8, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const px = x + p.getX(i), py = y + p.getY(i);
    p.setXYZ(i, px * u, py * u, (surfaceZ(px, py) + 0.008) * u);
  }
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.frustumCulled = false;
  return m;
}

// a four-pointed glint
export function glint(u) {
  const s = new THREE.Shape(), R = 0.075 * u, r = 0.014 * u;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, d = i % 2 ? r : R;
    if (i) s.lineTo(Math.sin(a) * d, Math.cos(a) * d); else s.moveTo(0, d);
  }
  return solidProp([[new THREE.ShapeGeometry(s), 0xfff2a8]], 1.0);
}
