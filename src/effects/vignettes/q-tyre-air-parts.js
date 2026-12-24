// Props of q-tyre-air: the bicycle wheel (tyre with a flat and a full shape), fork, pump, clear hose, brick yard, pot and pinwheel.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, lathe, ball } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const WX = 0.56, FLAT = 0.34, FULL = 0.415, VA = -0.8;          // wheel middle: x, height flat / full; the valve's angle
export const gy = (z) => -0.17 * z;                                     // the yard leans toward the viewer
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- the tyre: a torus computed twice, round and flat (the flat one lies on the ground, spread and folded) ----
export function tyre(u) {
  const NA = 160, NB = 28, idx = [], col = [];
  const build = (full) => {
    const p = [];
    for (let i = 0; i <= NA; i++) {
      const a = i / NA * Math.PI * 2, d = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2)), w = Math.exp(-((d / 0.5) ** 2));
      for (let j = 0; j <= NB; j++) {
        const b = j / NB * Math.PI * 2, out = Math.cos(b), side = Math.sin(b);
        let R = full ? 0.36 + 0.055 * out : 0.335 + 0.023 * out, z = (full ? 0.056 : 0.043) * side;
        if (!full) { R += 0.007 * w * Math.sin(a * 34) * Math.abs(side) + 0.003 * Math.sin(a * 11); z *= 1 + 0.9 * w + 0.45 * w * Math.sin(a * 30 + side * 2); }
        let x = R * Math.cos(a), y = R * Math.sin(a);
        const floor = -(full ? FULL : FLAT) + 0.003; if (y < floor) y = floor + (y - floor) * 0.04;
        p.push(x * u, y * u, z * u);
      }
    }
    return p;
  };
  const black = new THREE.Color(0x17171a), tan = new THREE.Color(0xa8743f), c = new THREE.Color();
  for (let i = 0; i <= NA; i++) for (let j = 0; j <= NB; j++) {
    const b = j / NB * Math.PI * 2, out = Math.cos(b);
    c.copy(out > -0.62 && out < -0.05 ? tan : black);
    if (out > 0.55 && (i + (j % 2)) % 3 === 0) c.multiplyScalar(2.2);    // tread blocks
    col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const q = i * (NB + 1) + j, r = q + NB + 1; idx.push(q, r, q + 1, r, r + 1, q + 1); }
  const make = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const g = make(build(true)), flat = make(build(false));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.morphAttributes.position = [flat.attributes.position]; g.morphAttributes.normal = [flat.attributes.normal];
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, emissive: 0x0c0a0a }));
  m.name = 'tyre'; return m;
}

// rim, hub, spokes (bright metal, one mesh) and the valve
export function wheel(u) {
  const g = new THREE.Group(); g.name = 'wheel';
  const geos = [G.torus(0.31, 0.014, Math.PI * 2, 0, 0, 0), G.torus(0.292, 0.007, Math.PI * 2, 0, 0, 0.014), G.torus(0.292, 0.007, Math.PI * 2, 0, 0, -0.014),
    G.cyl(0.022, 0.022, 0.12, 0, 0, 0, Math.PI / 2, 0, 0, 20), G.cyl(0.047, 0.047, 0.009, 0, 0, 0.04, Math.PI / 2, 0, 0, 28), G.cyl(0.047, 0.047, 0.009, 0, 0, -0.04, Math.PI / 2, 0, 0, 28),
    G.cyl(0.011, 0.011, 0.17, 0, 0, 0, Math.PI / 2, 0, 0, 10), ball(0.016, 0, 0, 0.087)];
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2, b = a + (i % 4 < 2 ? 0.75 : -0.75), z = i % 2 ? 0.04 : -0.04;
    const p = V(0.042 * Math.cos(b), 0.042 * Math.sin(b), z), q = V(0.3 * Math.cos(a), 0.3 * Math.sin(a), z * 0.1), d = q.clone().sub(p), len = d.length();
    const s = new THREE.CylinderGeometry(0.0027, 0.0027, len, 6, 1, true);
    s.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
    geos.push(s);
  }
  const m = solid(u, mat.metal(0xc9d2da), 'rim-spokes', ...geos); m.material.emissiveIntensity = 0.3; g.add(m);
  const c = Math.cos(VA), s = Math.sin(VA), at = (r) => [r * c * u, r * s * u, 0];
  const stem = solid(u, mat.metal(0xb08d3c), 'valve', G.cyl(0.008, 0.008, 0.06, 0.27 * c, 0.27 * s, 0, 0, 0, VA - Math.PI / 2, 10), G.cyl(0.015, 0.015, 0.012, 0.29 * c, 0.29 * s, 0, 0, 0, VA - Math.PI / 2, 12));
  g.add(stem); g.userData.valve = at(0.235); return g;
}

// the bicycle's fork, head tube and handlebar; its origin is the wheel's middle
export function fork(u) {
  const g = new THREE.Group(); g.name = 'fork';
  const green = mat.lacquer(0x1f5a4c), blades = [];
  for (const z of [0.082, -0.082]) blades.push(tube([[0.012, -0.012, z], [-0.01, 0.12, z], [-0.04, 0.3, z * 0.95], [-0.055, 0.45, z * 0.55]], 0.017, 24));
  blades.push(rbox(0.07, 0.045, 0.14, 0.02).translate(-0.056, 0.462, 0), G.cyl(0.028, 0.028, 0.13, -0.065, 0.545, 0, 0, 0, 0.12, 20),
    tube([[-0.07, 0.55, -0.01], [-0.02, 0.52, -0.14], [0.03, 0.47, -0.34]], 0.022, 16));
  g.add(solid(u, green, 'frame', ...blades));
  g.add(solid(u, mat.metal(0xc4ccd4), 'bar', G.cyl(0.013, 0.013, 0.06, -0.07, 0.625, 0, 0, 0, 0.12, 12), tube([[-0.07, 0.65, -0.12], [-0.06, 0.652, 0], [-0.05, 0.655, 0.09], [0.01, 0.655, 0.14]], 0.012, 24), ball(0.026, -0.03, 0.675, 0.07, 1, 0.7, 1)));
  g.add(solid(u, mat.wood(u, 0x6a3418), 'grip', tube([[-0.042, 0.655, 0.105], [0.0, 0.655, 0.138], [0.07, 0.65, 0.15]], 0.022, 16), ball(0.024, 0.07, 0.65, 0.15)));
  return g;
}

// the upright pump: everything that stands still; the handle and rod move
export const PX = 1.18;
export function pump(u) {
  const g = new THREE.Group(); g.name = 'pump';
  g.add(solid(u, mat.lacquer(0x23332f), 'pump-barrel', G.cyl(0.042, 0.042, 0.4, 0, 0.23, 0, 0, 0, 0, 32), G.cyl(0.052, 0.058, 0.05, 0, 0.045, 0, 0, 0, 0, 32)));
  g.add(solid(u, mat.metal(0x8d949c), 'pump-metal', G.cyl(0.05, 0.05, 0.035, 0, 0.44, 0, 0, 0, 0, 32), G.cyl(0.046, 0.046, 0.018, 0, 0.09, 0, 0, 0, 0, 32),
    rbox(0.26, 0.022, 0.08, 0.01).translate(0, 0.012, 0.02), rbox(0.09, 0.012, 0.11, 0.005).translate(-0.085, 0.026, 0.025), rbox(0.09, 0.012, 0.11, 0.005).translate(0.085, 0.026, 0.025),
    G.torus(0.044, 0.009, Math.PI * 2, 0, 0.13, 0.062), G.cyl(0.016, 0.016, 0.06, -0.055, 0.052, 0.02, 0, 0, Math.PI / 2, 12)));
  g.add(still(u, [[G.cyl(0.04, 0.04, 0.02, 0, 0.13, 0.055, Math.PI / 2, 0, 0, 32), 0xf4efe0], ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -2.2 + i * 0.73; return [G.sphere(0.0036, Math.sin(a) * 0.029, 0.13 + Math.cos(a) * 0.029, 0.066), 0x333333]; })], 'gauge'));
  const needle = still(u, [[rbox(0.005, 0.034, 0.003, 0.001).translate(0, 0.013, 0), 0xc8241c], [G.sphere(0.006, 0, 0, 0), 0x22201e]], 'needle');
  needle.position.set(0, 0.13 * u, 0.069 * u); g.add(needle);
  const handle = new THREE.Group(); handle.name = 'handle';
  handle.add(solid(u, mat.wood(u, 0xc08a4a), 'handle-wood', G.capsule(0.023, 0.3, 0, 0, 0, Math.PI / 2)));
  handle.add(solid(u, mat.metal(0xd2d8de), 'rod', G.cyl(0.011, 0.011, 0.3, 0, -0.16, 0, 0, 0, 0, 14), G.cyl(0.028, 0.028, 0.035, 0, -0.012, 0, 0, 0, 0, 20)));
  g.add(handle);
  return { group: g, handle, needle };
}

// the clear hose: two shapes (the valve rises with the wheel), a red stripe along it and red couplings
export function hose(u) {
  const curve = (hc) => { const vx = WX + 0.235 * Math.cos(VA), vy = hc + 0.235 * Math.sin(VA);
    return new THREE.CatmullRomCurve3([V(PX - 0.085, 0.052, 0.02), V(1.01, 0.04, 0.12), V(0.9, 0.035, 0.2), V(0.79, 0.06, 0.17), V(vx + 0.005, vy - 0.035, 0.11), V(vx, vy, 0.035)]); };
  const lo = curve(FLAT), hi = curve(FULL), g = new THREE.Group(); g.name = 'hose';
  const morph = (r, dz) => { const mk = (c) => new THREE.TubeGeometry(c, 70, r, 12).translate(0, 0, dz).scale(u, u, u); const a = mk(hi), b = mk(lo); a.morphAttributes.position = [b.attributes.position]; a.morphAttributes.normal = [b.attributes.normal]; return a; };
  const clear = new THREE.Mesh(morph(0.042, 0), mat.glass(0xe8f4fa, 0.36)); clear.name = 'hose-clear'; clear.renderOrder = 2;
  const stripe = new THREE.Mesh(morph(0.007, 0.04), new THREE.MeshStandardMaterial({ color: 0xc4261e, roughness: 0.35, emissive: 0x501008 })); stripe.name = 'hose-stripe';
  const red = () => solid(u, mat.lacquer(0xc4261e), 'coupling', G.cyl(0.047, 0.047, 0.04, 0, 0, 0, 0, 0, 0, 20), G.torus(0.046, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2));
  const a = red(), b = red(); a.position.set((PX - 0.09) * u, 0.052 * u, 0.02 * u); a.rotation.z = Math.PI / 2; b.rotation.x = -1.0;
  g.add(clear, stripe, a, b);
  return { group: g, clear, stripe, end: b, curves: [lo, hi] };
}

export function yard(u) {
  const g = new THREE.Group(); g.name = 'yard';
  const bricks = [[rbox(1.14, 0.96, 0.02, 0.004).translate(0.93, 0.47, -0.45), 0xb9a993]], tones = [0xa8553c, 0x96482f, 0xb8664a, 0x8a3f30, 0xad5f41];
  for (let r = 0; r < 15; r++) for (let i = 0; i < 9; i++) {
    const x0 = 0.36 + i * 0.146 - (r % 2) * 0.073, a = Math.max(0.36, x0), b = Math.min(1.5, x0 + 0.136);
    if (b - a < 0.02) continue;
    bricks.push([rbox(b - a, 0.053, 0.035, 0.008, 1).translate((a + b) / 2, 0.02 + r * 0.063, -0.435), tones[Math.floor(rand(r * 11 + i, 1) * 5)]]);
  }
  bricks.push([rbox(1.17, 0.045, 0.09, 0.012).translate(0.93, 0.97, -0.43), 0x9a8d7c]);
  g.add(still(u, bricks, 'wall', { glow: 0.22, roughness: 0.95 }));
  const pave = [[rbox(1.37, 0.04, 0.73, 0.008).translate(0.815, -0.028, -0.09), 0x55483e]];
  for (let r = 0; r < 8; r++) for (let i = 0; i < 9; i++) {
    const x0 = 0.13 + i * 0.172 - (r % 2) * 0.086, a = Math.max(0.13, x0), b = Math.min(1.5, x0 + 0.162);
    if (b - a < 0.02) continue;
    pave.push([rbox(b - a, 0.024, 0.082, 0.007, 1).translate((a + b) / 2, -0.012, -0.41 + r * 0.09), [0x8f7f6e, 0x9c8b78, 0x7f7062, 0x968270][Math.floor(rand(r * 13 + i, 2) * 4)]]);
  }
  const floor = still(u, pave, 'paving', { glow: 0.2, roughness: 0.95 }); floor.rotation.x = 0.17; g.add(floor);
  return g;
}

export function potMill(u) {
  const g = new THREE.Group(); g.name = 'pot-mill';
  g.add(still(u, [[lathe([[0, 0], [0.043, 0], [0.058, 0.09], [0.067, 0.092], [0.067, 0.115], [0.055, 0.115], [0.052, 0.1], [0, 0.1]]), 0xb5623a], [G.cyl(0.052, 0.052, 0.01, 0, 0.1, 0, 0, 0, 0, 24), 0x3a271c], [G.cyl(0.006, 0.006, 0.2, 0, 0.19, 0, 0, 0, 0, 10), 0x9a7446]], 'pot'));
  const vanes = [[G.sphere(0.012, 0, 0, 0.02), 0xf0c048]];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.03, 0.075, 0.09, 0.075); s.quadraticCurveTo(0.075, 0.015, 0, 0);
    vanes.push([new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 14 }).rotateZ(i * Math.PI / 2).translate(0, 0, 0.008), i % 2 ? 0xf2e8d2 : 0xc8372a]);
  }
  const mill = still(u, vanes, 'pinwheel', { glow: 0.3 }); mill.position.set(0, 0.29 * u, 0.008 * u); g.add(mill);
  return { group: g, mill };
}

// a curl of air (a flat spiral) and a fallen leaf
export function curl(u, r = 0.027) {
  const p = []; for (let i = 0; i <= 26; i++) { const k = i / 26, a = k * Math.PI * 2.7, d = r * (0.18 + 0.82 * k); p.push(V(Math.cos(a) * d, Math.sin(a) * d, 0)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 30, r * 0.16, 6).scale(u, u, u);
}
export function leaf(u) {
  const s = new THREE.Shape(); s.moveTo(-0.036, 0); s.quadraticCurveTo(-0.012, 0.028, 0.012, 0.018); s.quadraticCurveTo(0.028, 0.014, 0.04, 0); s.quadraticCurveTo(0.022, -0.015, 0.008, -0.018); s.quadraticCurveTo(-0.018, -0.026, -0.036, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 8 }).scale(u, u, u);
}
