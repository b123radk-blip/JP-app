// Shared by the どんな / こんな / 皆さん family: small helpers, and the five very different dogs of どんな.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube } from './toy-people-kit.js';
import { rand } from './timeline.js';

const INK = 0x1d1210, PINK = 0xe8707e, WHITE = 0xffffff;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// a walk from a to b over [at, at + dur] seconds: { x, k (leg swing 0..1), phase, dir }
export function stroll(v, at, dur, a, b, per = 0.36) {
  const f = Math.min(1, Math.max(0, (v - at) / dur)), e = f * f * (3 - 2 * f);
  return { x: a + (b - a) * e, k: Math.min(1, Math.sin(Math.PI * f) * 1.3), turn: Math.sin(Math.PI * f), phase: (e * Math.abs(b - a)) / per, dir: Math.sign(b - a) };
}

const part = (u, name, list, at, parent) => {
  const g = new THREE.Group(); g.name = name; if (at) g.position.set(at[0] * u, at[1] * u, at[2] * u);
  if (list.length) g.add(still(u, list, name, { glow: 0.22 }));
  parent?.add(g); return g;
};
const eye = (x, y, z, r = 0.012) => [[ball(r, x, y, z, 1, 1.1, 0.7, 14), INK], [ball(r * 0.34, x + r * 0.3, y + r * 0.4, z + r * 0.62, 1, 1, 0.6, 8), WHITE]];
const cap = (a, b, r, c) => {                                    // a rounded rod from a to b
  const d = V(...b).sub(V(...a)), g = new THREE.CapsuleGeometry(r, d.length(), 3, 8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return [g, c];
};
const paw = (x, z, c, r = 0.017) => [ball(r, x, r * 0.7, z, 1, 0.72, 1.3, 12), c];

// tiny, with huge ears
export function tinyDog(u) {
  const tan = 0xd99a55, cream = 0xf7e2c0, g = part(u, 'tiny-dog', []);
  const body = part(u, 'tiny-body', [[ball(0.05, 0, 0.08, -0.012, 0.95, 1.05, 1.15), tan], [ball(0.036, 0, 0.078, 0.028), cream],
    cap([-0.025, 0.07, 0.03], [-0.028, 0.016, 0.042], 0.012, tan), cap([0.025, 0.07, 0.03], [0.028, 0.016, 0.042], 0.012, tan),
    paw(-0.028, 0.048, cream, 0.015), paw(0.028, 0.048, cream, 0.015), paw(-0.043, -0.01, cream), paw(0.043, -0.01, cream),
    [tube([[0.02, 0.07, -0.06], [0.07, 0.1, -0.07], [0.08, 0.15, -0.05]], 0.009), tan], [G.torus(0.033, 0.007, Math.PI * 2, 0, 0.11, 0.02).rotateX(0.0), 0x2f7fd0].map((x, i) => (i ? x : x.translate(0, -0.11, -0.02).rotateX(Math.PI / 2).translate(0, 0.115, 0.012)))], null, g);
  const head = part(u, 'tiny-head', [[ball(0.056, 0, 0.04, 0.008, 1.05, 0.95, 0.95), tan], [ball(0.028, 0, 0.022, 0.055, 1.1, 0.8, 1), cream], [ball(0.009, 0, 0.033, 0.083, 1.2, 0.9, 1, 10), INK],
    [ball(0.008, 0, 0.006, 0.075, 1.1, 1.3, 0.5, 10), PINK], ...eye(-0.025, 0.052, 0.054, 0.0135), ...eye(0.025, 0.052, 0.054, 0.0135)], [0, 0.11, 0.022], g);
  const ears = [-1, 1].map((s) => part(u, 'tiny-ear', [[ball(1, 0, 0.068, 0, 0.042, 0.082, 0.013), tan], [ball(1, 0, 0.064, 0.008, 0.027, 0.06, 0.009), 0xf2a59c]], [s * 0.035, 0.066, 0], head));
  return { g, head, body, ears };
}

// long as a sausage, very short legs, side on with the head turned to us
export function longDog(u) {
  const c = 0x8c4a26, tan = 0xd69a5c, dark = 0x5c2c16, g = part(u, 'long-dog', []);
  const body = part(u, 'long-body', [[G.capsule(0.056, 0.22, 0.015, 0, 0, Math.PI / 2), c], [ball(0.06, -0.085, 0.004, 0, 1, 1.08, 1), c], [ball(0.045, -0.105, -0.008, 0.022), tan],
    ...[[-0.092, 0.03], [-0.092, -0.03], [0.11, 0.03], [0.11, -0.03]].flatMap(([x, z]) => [cap([x, -0.02, z], [x, -0.078, z + 0.006], 0.018, c), [ball(0.021, x - 0.006, -0.089, z + 0.016, 1.1, 0.7, 1.35, 12), tan]]),
    [tube([[0.165, 0.01, 0], [0.22, 0.045, 0], [0.235, 0.105, 0]], 0.012), c], [G.torus(0.05, 0.009, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).rotateZ(-0.5).translate(-0.108, 0.035, 0), 0xd8343a]], [0, 0.102, 0], g);
  const head = part(u, 'long-head', [[ball(0.058, 0, 0.03, 0.005, 1, 0.98, 1), c], [cap([0, 0.012, 0.03], [0, -0.002, 0.098], 0.029, tan)[0], tan], [ball(0.016, 0, 0.012, 0.128, 1.2, 0.9, 1, 12), INK],
    [ball(0.012, 0, -0.033, 0.095, 1.1, 1.4, 0.45, 10), PINK], ...eye(-0.025, 0.048, 0.053), ...eye(0.025, 0.048, 0.053)], [-0.13, 0.17, 0.03], g);
  const ears = [-1, 1].map((s) => part(u, 'long-ear', [[ball(1, s * 0.012, -0.045, 0, 0.026, 0.062, 0.017), dark]], [s * 0.048, 0.055, -0.004], head));
  return { g, head, body, ears };
}

// big and shaggy: no eyes to be seen
export function shaggyDog(u) {
  const tones = [0xc9b496, 0xa68d70, 0xddceb2, 0x8f7760], g = part(u, 'shaggy-dog', []);
  const lock = (cx, cy, cz, rx, ry, rz, i, len, lift = 1.02) => {
    const y = 1 - 2 * ((i * 0.618034) % 1), a = i * 2.39996, s = Math.sqrt(1 - y * y);
    const p = [cx + Math.cos(a) * s * rx * lift, cy + y * ry * lift, cz + Math.sin(a) * s * rz * lift];
    return [p, [p[0] * 1.06, p[1] - len * (0.7 + 0.6 * rand(i, 3)), p[2] + (p[2] - cz) * 0.12]];
  };
  const fur = [[ball(0.107, 0, 0.135, -0.02, 1.05, 1.05, 1), tones[1]]];
  for (let i = 0; i < 150; i++) { const [a, b] = lock(0, 0.14, -0.02, 0.115, 0.12, 0.11, i + 0.5, 0.06, 1.11); b[1] = Math.max(0.014, b[1]); if (!(a[2] > 0.05 && a[1] > 0.19)) fur.push(cap(a, b, 0.013, tones[i % 4])); }
  const body = part(u, 'shaggy-body', [...fur, paw(-0.055, 0.105, tones[2], 0.03), paw(0.055, 0.105, tones[2], 0.03)], null, g);
  const top = [[ball(0.078, 0, 0.03, 0, 1.08, 1, 1), tones[0]], [ball(0.042, 0, -0.008, 0.066, 1.25, 0.85, 1), tones[2]], [ball(0.022, 0, 0.012, 0.11, 1.35, 1, 1, 14), INK], [ball(0.016, 0, -0.052, 0.085, 1.1, 1.7, 0.5, 12), PINK]];
  for (let i = 0; i < 13; i++) { const x = (i / 12 - 0.5) * 0.13, z = 0.082 - x * x * 5; top.push([tube([[x * 0.45, 0.108 - x * x * 3, 0.01], [x * 0.85, 0.085, z - 0.006], [x, 0.024 + 0.012 * rand(i, 5), z + 0.012]], 0.0105), tones[(i % 3 === 1) ? 0 : 2]]); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) top.push(cap([s * (0.06 + 0.012 * rand(i, 1)), 0.075 - i * 0.004, -0.04 + i * 0.01], [s * (0.088 + 0.015 * rand(i, 2)), -0.025 - 0.02 * rand(i, 4), -0.03 + i * 0.01], 0.014, tones[i % 2 ? 1 : 3]));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) top.push(cap([s * (0.012 + i * 0.008), -0.002, 0.098 - i * 0.008], [s * (0.035 + i * 0.016), -0.05 - i * 0.006, 0.09 - i * 0.012], 0.0105, tones[2]));
  const head = part(u, 'shaggy-head', top, [0, 0.215, 0.065], g);
  return { g, head, body };
}

// tall, thin, grey and elegant: sitting upright, one front paw free to cross over the other
export function tallDog(u) {
  const c = 0x7f8794, light = 0xc9cdd4, g = part(u, 'tall-dog', []);
  const body = part(u, 'tall-body', [[ball(0.055, 0, 0.075, -0.06, 0.9, 1.05, 1.15), c], cap([0, 0.095, -0.035], [0, 0.235, 0.012], 0.043, c), [ball(0.04, 0, 0.2, 0.03, 0.9, 1.4, 0.8), light],
    cap([0, 0.25, 0.01], [0, 0.37, 0.028], 0.022, c), cap([-0.045, 0.07, -0.04], [-0.062, 0.02, 0.035], 0.019, c), cap([0.045, 0.07, -0.04], [0.062, 0.02, 0.035], 0.019, c), paw(-0.064, 0.055, light), paw(0.064, 0.055, light),
    cap([-0.028, 0.21, 0.03], [-0.03, 0.02, 0.07], 0.0135, c), paw(-0.03, 0.084, light),
    [G.torus(0.027, 0.011, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2 - 0.12).translate(0, 0.325, 0.022), 0x9a1f3c], [ball(0.012, 0, 0.308, 0.052, 1, 1, 0.6, 10), 0xe8b840]], null, g);
  const front = part(u, 'tall-paw', [cap([0, 0, 0], [0, -0.19, 0.04], 0.015, 0x99a1ae), [ball(0.019, 0, -0.195, 0.055, 1, 0.75, 1.4, 12), light]], [0.03, 0.21, 0.035], g);
  const head = part(u, 'tall-head', [[ball(0.04, 0, 0.018, 0, 0.92, 1, 1.05), c], cap([0, 0.012, 0.022], [0, -0.008, 0.11], 0.018, c), [ball(0.012, 0, -0.008, 0.133, 1.1, 0.9, 1, 10), INK],
    ...eye(-0.022, 0.03, 0.032, 0.0085), ...eye(0.022, 0.03, 0.032, 0.0085), ...[-1, 1].map((s) => cap([s * 0.022, 0.048, -0.01], [s * 0.066, 0.078, -0.048], 0.011, 0x656c78))], [0, 0.39, 0.035], g);
  return { g, head, body, front };
}

// round and white, a cloud on four dots
export function cloudDog(u) {
  const w = 0xfbf8f2, w2 = 0xeee8de, g = part(u, 'cloud-dog', []);
  const body = part(u, 'cloud-body', [], null, g), fluff = [[ball(0.108, 0, 0.135, 0, 1.05, 1, 0.95, 28), w]];
  for (let i = 0; i < 130; i++) {
    const y = 1 - (2 * (i + 0.5)) / 130, a = i * 2.39996, s = Math.sqrt(1 - y * y), x = Math.cos(a) * s, z = Math.sin(a) * s;
    if (z > 0.6 && Math.abs(x) < 0.62 && y > -0.5 && y < 0.55) continue;             // the face
    fluff.push([ball(0.029 + 0.008 * rand(i, 7), x * 0.115, 0.135 + y * 0.108, z * 0.105, 1, 1, 1, 9), i % 5 ? w : w2]);
  }
  for (const s of [-1, 1]) fluff.push([ball(0.032, s * 0.07, 0.245, 0.01, 0.9, 1.15, 0.8, 16), w], [ball(0.016, s * 0.069, 0.245, 0.036, 0.9, 1.2, 0.5, 10), 0xf0b0a8], paw(s * 0.05, 0.075, 0xd9cfc0, 0.026));
  body.add(still(u, [...fluff, ...eye(-0.038, 0.17, 0.104, 0.0145), ...eye(0.038, 0.17, 0.104, 0.0145), [ball(0.018, 0, 0.132, 0.12, 1.3, 0.95, 0.9, 14), INK], [ball(0.017, 0, 0.096, 0.108, 1.05, 1.35, 0.5, 12), PINK]], 'cloud-fluff', { glow: 0.32 }));
  return { g, body };
}
