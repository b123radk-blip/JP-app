// Props of 海: the block of sea (moving surface with a rounded cut edge), the curling breaker, the sailing boat, the dolphin.
import * as THREE from 'three';
import { kitMaterial } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { still, ball, pillow, tube } from './toy-people-kit.js';

const TAU = Math.PI * 2, clamp = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const C = (h) => new THREE.Color(h);
const DEEP = C(0x06389a), MID = C(0x0a62cc), LIGHT = C(0x1fa6dc), FOAM = C(0xf6fdff), AQUA = C(0x55e8d4), SIDE = C(0x03246e);
export const SEA = { x0: 0.24, x1: 1.36, z0: -0.44, z1: 0.34, R: 0.17 };

// the water's height (u) at a plan point, v seconds into the loop: every wave turns a whole number of times a loop
const WAVES = [[2.0, 22, 3, 0, 0.058], [-6, 17, 4, 2.1, 0.026], [13, 9, 6, 4.0, 0.008]];     // kx, kz, turns, phase, height
export function swell(x, z, v, loop) {
  let h = 0.29 - 0.42 * (z + 0.05), crest = 0;
  for (let i = 0; i < WAVES.length; i++) {
    const [kx, kz, n, p, a] = WAVES[i], s = 0.5 + 0.5 * Math.sin(kx * x + kz * z - TAU * n * v / loop + p + 0.6 * Math.sin(5 * x + i));
    h += a * (2 * Math.pow(s, 1.7) - 0.8);
    if (i === 0) crest = s;
  }
  return { h, crest };
}

// a grid whose points, and colours, are rewritten each frame
function moving(u, nu, nv, name, flip = false) {
  const n = (nu + 1) * (nv + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    if (flip) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, kitMaterial(0.28, { roughness: 0.85 })); mesh.name = name; mesh.frustumCulled = false;
  return {
    mesh,
    set(i, j, x, y, z, c) { const o = 3 * (i * (nv + 1) + j); pos[o] = x * u; pos[o + 1] = y * u; pos[o + 2] = z * u; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; },
    done() { geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere(); },
  };
}

const CAPS = [[0.62, 0.2, 2, 0.1, 0.13], [1.08, 0.24, 2, 0.6, 0.11], [0.45, -0.2, 1, 0.35, 0.12], [0.75, -0.33, 2, 0.8, 0.1], [0.4, 0.12, 1, 0.75, 0.08]];   // x, z, turns, phase, half width
export function sea(u, loop) {
  const NX = 120, NZ = 80, { x0, x1, z0, z1, R } = SEA, group = new THREE.Group(), c = new THREE.Color(); group.name = 'sea';
  const at = (i, j) => {                                              // plan point of grid point, corners rounded
    let x = x0 + (x1 - x0) * i / NX, z = z0 + (z1 - z0) * j / NZ;
    const qx = Math.min(x1 - R, Math.max(x0 + R, x)), qz = Math.min(z1 - R, Math.max(z0 + R, z)), dx = x - qx, dz = z - qz, l = Math.hypot(dx, dz);
    if (dx && dz) { const k = Math.max(Math.abs(dx), Math.abs(dz)) / l; x = qx + dx * k; z = qz + dz * k; }
    const ox = x - qx, oz = z - qz, ol = Math.hypot(ox, oz) || 1;
    return [x, z, ox / ol, oz / ol];
  };
  const rim = [];
  for (let i = 0; i < NX; i++) rim.push([i, NZ]);
  for (let j = NZ; j > 0; j--) rim.push([NX, j]);
  for (let i = NX; i > 0; i--) rim.push([i, 0]);
  for (let j = 0; j <= NZ; j++) rim.push([0, j]);
  const LIP = 0.04, DOWN = 14, top = moving(u, NX, NZ, 'sea-surface'), side = moving(u, rim.length - 1, DOWN, 'sea-edge');
  group.add(top.mesh, side.mesh);
  const water = (x, z, v) => {                                        // height there; the colour is left in c
    const { h, crest } = swell(x, z, v, loop);
    c.copy(DEEP).lerp(MID, sm(0.05, 0.6, crest)).lerp(LIGHT, sm(0.62, 0.95, crest));
    let white = 0;
    for (const [cx, cz, n, p, w] of CAPS) {                            // a few curved crests that swell, roll on and melt
      const f = (n * v / loop + p) % 1, dx = x - cx, dz = z - cz - 0.07 * (f - 0.5) + 4.5 * dx * dx;
      if (Math.abs(dx) < w * 1.6 && Math.abs(dz) < 0.11) white = Math.max(white, sm(0.3, 0.6, Math.exp(-((dx / w) ** 4) - (dz / 0.024) ** 2)) * sm(0, 0.6, Math.sin(Math.PI * f)));
    }
    const age = (v - 1.7) / 3.0;                                       // the froth after the crash
    if (age > 0 && age < 1) {
      const r = Math.hypot((x - 0.7) / (0.07 + 0.17 * sm(0, 0.5, age)), (z + 0.03) / (0.1 + 0.17 * sm(0, 0.5, age))) + 0.22 * Math.sin(31 * x + 9 * z) * Math.sin(27 * z - 8 * x);
      white = Math.max(white, (1 - sm(0.82, 0.98, r)) * (1 - 0.6 * sm(0.3, 0.7, Math.sin(47 * x) * Math.sin(53 * z) * sm(0.2, 0.6, age))) * sm(0, 0.06, age) * (1 - sm(0.5, 1, age)));
    }
    c.lerp(FOAM, white);
    return h;
  };
  return { group, water: (x, z, v, out) => { const h = water(x, z, v); out.copy(c); return h; }, step(v) {
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) { const [x, z] = at(i, j), h = water(x, z, v); top.set(i, j, x, h, z, c); }
    for (let p = 0; p < rim.length; p++) {
      const [x, z, ox, oz] = at(...rim[p]), h = water(x, z, v), surf = c.clone();
      for (let k = 0; k <= DOWN; k++) {
        let out, y;
        if (k <= 5) { const a = k / 5 * Math.PI / 2; out = LIP * Math.sin(a); y = h - LIP * (1 - Math.cos(a)); }
        else if (k <= 9) { out = LIP; y = (h - LIP) + (LIP - (h - LIP)) * (k - 5) / 4; }
        else { const a = (k - 9) / 5 * Math.PI / 2; out = LIP * Math.cos(a) - 0.02 * (1 - Math.cos(a)); y = LIP * (1 - Math.sin(a)); }
        const wavy = 0.62 + 0.04 * Math.sin((x + z) * 19 - TAU * 2 * v / loop);
        c.copy(SIDE).lerp(MID, sm(0.1, 1, y / Math.max(0.05, h))).lerp(LIGHT, 0.55 * sm(wavy - 0.04, wavy, y / h) * (1 - sm(wavy + 0.07, wavy + 0.11, y / h)));
        c.lerp(surf, 1 - sm(0, 4, k));
        side.set(p, k, x + ox * out, y, z + oz * out, c);
      }
    }
    top.done(); side.done();
  } };
}

// the breaker: one wall of water lofted along z. Cross-sections [x from XC, height above the sea], back foot -> crest ->
// lip -> concave face -> front foot. Morphing between these four is the whole life of the wave.
const FLAT = [[0.36, 0], [0.31, 0], [0.26, 0.004], [0.2, 0.008], [0.14, 0.012], [0.08, 0.012], [0.02, 0.012], [-0.03, 0.01], [-0.07, 0.008], [-0.11, 0.006], [-0.15, 0.004], [-0.18, 0.002], [-0.21, 0], [-0.24, 0], [-0.27, 0]];
const HUMP = [[0.36, 0], [0.29, 0.02], [0.22, 0.07], [0.15, 0.13], [0.08, 0.18], [0.01, 0.21], [-0.05, 0.21], [-0.09, 0.19], [-0.12, 0.165], [-0.14, 0.135], [-0.16, 0.1], [-0.18, 0.07], [-0.2, 0.04], [-0.23, 0.015], [-0.27, 0]];
const CURL = [[0.34, 0], [0.26, 0.06], [0.18, 0.2], [0.1, 0.36], [-0.01, 0.48], [-0.15, 0.51], [-0.28, 0.45], [-0.33, 0.3], [-0.27, 0.32], [-0.18, 0.39], [-0.08, 0.34], [-0.035, 0.21], [-0.08, 0.09], [-0.16, 0.025], [-0.27, 0]];
const FALL = [[0.36, 0], [0.27, 0.035], [0.18, 0.11], [0.09, 0.19], [-0.01, 0.245], [-0.13, 0.245], [-0.23, 0.17], [-0.29, 0.01], [-0.23, 0.08], [-0.17, 0.14], [-0.11, 0.135], [-0.08, 0.09], [-0.11, 0.04], [-0.18, 0.01], [-0.27, 0]];
export const WALL = { XC: 1.02, z0: -0.37, z1: 0.22, H: 0.58 };          // H: the wave's height; higher and people say "wave", not "sea"
export function breaker(u, water) {
  const NZ = 56, NP = 70, m = moving(u, NZ, NP, 'sea-breaker'), c = new THREE.Color(), base = new THREE.Color();
  const curve = new THREE.CatmullRomCurve3(CURL.map(() => new THREE.Vector3()), false, 'centripetal'), P = new THREE.Vector3();
  const { XC, z0, z1, H } = WALL, zc = (z0 + z1) / 2;
  // s -1..1 across the wall (back..front), k along the profile 0..14 -> plan x, height above the sea, z
  const at = (s, k) => {
    curve.getPoint(k / 14, P);
    const t = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 3)), 0.8), z = zc + s * (z1 - z0) / 2;
    // the near half draws back to the right, so the viewer looks into the hollow under the lip
    const open = 1 - 0.74 * sm(-0.3, 0.55, s), full = XC + 0.2 * Math.min(0, z - zc) + 0.012 * Math.sin(17 * z) + P.x * (0.75 + 0.25 * t);
    const x = SEA.x1 - (SEA.x1 - Math.min(SEA.x1, full)) * open;
    return [x, H * P.y * t * (1 - 0.36 * sm(-0.1, 1, s)) * (1 + 0.035 * Math.sin(23 * z)), z, t];
  };
  return { mesh: m.mesh, at,
    step(T, v, loop) {
      curve.points.forEach((p, i) => {
        let x = CURL[i][0], y = CURL[i][1];
        for (const [to, k] of [[FALL, T.fall], [FLAT, T.sink], [HUMP, T.swell], [CURL, T.curl]]) { x += (to[i][0] - x) * k; y += (to[i][1] - y) * k; }
        p.set(x, y, 0);
      });
      for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NP; j++) {
        const s = i / NZ * 2 - 1, k = j / NP * 14, [x, y, z] = at(s, k), full = y / H, h = water(x, z, v, base);
        const inner = sm(7.6, 9, k) * (1 - sm(12, 13.5, k)), rag = 0.45 * Math.sin(29 * z + 1) + 0.25 * Math.sin(67 * z);
        c.copy(MID).lerp(DEEP, 1 - sm(1.5, 5, k)).lerp(LIGHT, 0.35 * sm(3, 5, k));
        c.lerp(LIGHT, inner).lerp(AQUA, inner * sm(0.03, 0.22, full));
        c.lerp(FOAM, 0.55 * inner * sm(0.75, 0.98, Math.sin(48 * z + 3 * Math.sin(k))) * sm(0.14, 0.26, full));
        c.lerp(FOAM, sm(5.7 + rag, 6.3 + rag, k) * (1 - sm(7.6, 8.0, k)) * sm(0.14, 0.24, full));
        c.lerp(base, 1 - sm(0.005, 0.11, y));                           // the foot is the sea itself
        m.set(i, j, x, h + y - 0.008, z, c);
      }
      m.done();
    } };
}

const flat = (pts, depth, bevel) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) if (p.length === 4) s.quadraticCurveTo(...p); else s.lineTo(...p); return G.slab(s, depth, bevel); };

export function boat(u) {
  const hull = pillow(0.27, 0.13, 0.13, 0.75), p = hull.attributes.position;
  for (let i = 0; i < p.count; i++) {                                  // a flat deck, pointed raised ends
    const x = p.getX(i) / 0.135, y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, p.getX(i), (y > 0 ? y * 0.22 : y) + 0.035 * x * x * x * x, z * (1 - 0.6 * x * x * x * x));
  }
  hull.computeVertexNormals();
  return still(u, [
    [hull, 0xe8362c],
    [tube([[-0.135, 0.04, 0], [-0.07, 0.018, 0.064], [0, 0.015, 0.068], [0.07, 0.018, 0.064], [0.135, 0.04, 0]], 0.012), 0xfff4d8],
    [G.cyl(0.008, 0.009, 0.3, 0, 0.16, 0), 0x8a4a20],
    [flat([[0.012, 0.055], [0.135, 0.065], [0.1, 0.2, 0.012, 0.3]], 0.008, 0.006), 0xffffff],
    [flat([[-0.012, 0.065], [-0.115, 0.075], [-0.055, 0.15, -0.012, 0.255]], 0.008, 0.006), 0xffd23a],
    [flat([[0, 0.3], [0.07, 0.323], [0, 0.345]], 0.006, 0.004), 0xe8362c],
    [ball(0.012, 0, 0.31, 0), 0xffd23a],
  ], 'boat', { glow: 0.35 });
}

// a dolphin 0.4 long, nose toward +x, its middle at the origin
export function dolphin(u) {
  const prof = [[-0.19, 0.006], [-0.17, 0.014], [-0.13, 0.023], [-0.07, 0.043], [0.0, 0.058], [0.06, 0.056], [0.1, 0.046], [0.128, 0.033], [0.142, 0.019], [0.17, 0.015], [0.195, 0.012], [0.206, 0.002]];
  const body = new THREE.LatheGeometry(prof.map(([x, r]) => new THREE.Vector2(r, x)), 28).rotateZ(-Math.PI / 2);
  const back = C(0x6f8aa8), belly = C(0xf2f6fa);
  const bend = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) - 1.6 * x * x); } g.computeVertexNormals(); return g; };
  const under = body.clone().scale(1.001, 1.001, 1.001), q = under.attributes.position, keep = [], ix = under.index.array;
  for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every((k) => q.getY(ix[i + k]) < -0.012 && q.getX(ix[i + k]) > -0.11)) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  under.setIndex(keep); under.translate(0, -0.0015, 0);
  const fin = (pts) => flat(pts, 0.008, 0.006);
  const list = [
    [bend(body), back], [bend(under), belly],
    [bend(fin([[0.035, 0.045], [-0.01, 0.12, -0.062, 0.118], [-0.025, 0.085, -0.045, 0.045]])), back],
    [bend(fin([[-0.17, 0.008], [-0.21, 0.06, -0.255, 0.065], [-0.215, 0.012, -0.21, 0]]).translate(0, 0, 0)), back],
    [bend(fin([[-0.17, -0.008], [-0.21, -0.055, -0.25, -0.06], [-0.215, -0.012, -0.21, 0]])), back],
    [bend(fin([[0.05, -0.02], [0.02, -0.1, -0.035, -0.11], [0, -0.06, 0.0, -0.035]]).translate(0, 0, 0.05)), back],
    [bend(ball(0.01, 0.105, 0.012, 0.043)), 0x101820], [bend(ball(0.0035, 0.108, 0.016, 0.052)), 0xffffff],
    [bend(tube([[0.19, -0.004, 0.011], [0.15, -0.008, 0.02], [0.115, -0.012, 0.037]], 0.0028, 12)), 0x1c2a3a],
  ];
  return still(u, list.map(([g, col]) => [g, col.isColor ? col.getHex() : col]), 'dolphin', { glow: 0.35, roughness: 0.45 });
}
