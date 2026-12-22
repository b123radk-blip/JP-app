// The toy characters' clothes: ages' measurements, outfit colours, and the still torso (with collars, buttons, tie, bag).
// Unit space; torso parts are built around the hips (y = 0 at the hip joints).
import * as THREE from 'three';
import { ball, ring, lathe, tube, sheet, pillow, lerp } from './toy-people-kit.js';

// R head radius, neck / hip heights, hc head middle above the neck, torso radii, arm and leg bones, radii, walk stride
export const AGES = {
  child: { R: 0.135, hc: 0.128, neck: 0.35, hip: 0.17, rh: 0.086, waist: 0.079, chest: 0.082, sh: 0.069, arm: [0.076, 0.066], armR: 0.031, hand: 0.031, hx: 0.044, leg: [0.07, 0.07], legR: 0.039, stride: 0.045, skirt: 0.085, hem: 0.128, seat: 0.11 },
  adult: { R: 0.128, hc: 0.138, neck: 0.575, hip: 0.32, rh: 0.092, waist: 0.079, chest: 0.099, sh: 0.089, arm: [0.12, 0.108], armR: 0.036, hand: 0.034, hx: 0.049, leg: [0.147, 0.147], legR: 0.045, stride: 0.085, skirt: 0.155, hem: 0.16, seat: 0.2 },
  elder: { R: 0.126, hc: 0.126, neck: 0.515, hip: 0.27, rh: 0.099, waist: 0.096, chest: 0.101, sh: 0.085, arm: [0.104, 0.095], armR: 0.036, hand: 0.033, hx: 0.05, leg: [0.122, 0.122], legR: 0.045, stride: 0.055, skirt: 0.12, hem: 0.15, seat: 0.17 },
};
export const DEPTH = 0.84;                                       // the torso is this much flatter front to back
// sleeve: share of the arm covered; legs: 'long' | 'short' | 'bare' (under a skirt)
export const OUTFITS = {
  tee: { top: 0x2f9be0, bottom: 0x33477e, shoes: 0xd8434a, sleeve: 0.42, legs: 'long' },
  sweater: { top: 0xe8663c, bottom: 0x4a5a70, shoes: 0x7a4a30, sleeve: 1, legs: 'long' },
  pyjamas: { top: 0x9fd4f2, bottom: 0x9fd4f2, shoes: 0xffd25a, sleeve: 1, legs: 'long' },
  dress: { top: 0xf06a86, bottom: 0xf06a86, shoes: 0x9a2a3c, sleeve: 0.34, legs: 'bare' },
  suit: { top: 0x3a4664, bottom: 0x333e5a, shoes: 0x2a2024, sleeve: 1, legs: 'long', tie: 0xd8343a },
  weddingSuit: { top: 0x2b2b36, bottom: 0x2b2b36, shoes: 0x1a1a20, sleeve: 1, legs: 'long', tie: 0x1a1a20 },
  weddingDress: { top: 0xfff8f0, bottom: 0xfff8f0, shoes: 0xf4e4d8, sleeve: 0.26, legs: 'bare' },
  uniform: { top: 0x26345e, bottom: 0x26345e, shoes: 0x4a2e22, sleeve: 1, legs: 'long', cap: 0xf6c62c },
};

export function profile(A) {
  const h = A.hip, L = A.neck - h;
  return [[0, -0.052], [A.rh * 0.68, -0.047], [A.rh * 0.96, -0.02], [A.rh, 0.022], [A.waist, L * 0.38], [A.chest, L * 0.66], [A.sh, L - 0.042],
    [A.sh * 0.82, L - 0.018], [0.05, L + 0.002], [0, L + 0.008]];
}
export function radiusAt(P, y) {
  for (let i = 1; i < P.length; i++) if (y <= P[i][1]) return lerp(P[i - 1][0], P[i][0], (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1));
  return 0;
}

export function torsoParts(A, o) {
  const P = profile(A), L = A.neck - A.hip, out = [], { top, bottom, outfit, skin } = o, W = 0xffffff;
  const front = (phi, y, lift = 0.002) => { const r = radiusAt(P, y) + lift; return [r * Math.sin(phi), y, r * Math.cos(phi) * DEPTH]; };
  // a patch lying on the body: between two angles (functions of height 0..1) from y0 to y1
  const patch = (color, y0, y1, a, b, lift) => out.push([sheet(14, 10, (s, t) => front(lerp(a(t), b(t), s), lerp(y0, y1, t), lift)), color]);
  const button = (y, color, r = 0.0085, phi = 0) => out.push([ball(r, ...front(phi, y, 0.003), 1, 1, 0.7, 10), color]);
  const cut = 0.024, low = P.filter((p) => p[1] < cut), high = P.filter((p) => p[1] > cut), mid = [radiusAt(P, cut), cut];
  out.push([lathe([...low, mid], DEPTH), o.skirted ? top : bottom], [lathe([mid, ...high], DEPTH), top]);
  out.push([lathe([[0.036, L - 0.03], [0.036, L + 0.045], [0, L + 0.047]]), skin]);                     // the neck
  const collar = (color, r = 0.014, R = 0.047, y = L - 0.002) => out.push([ring(R, r, 0, y, 0, 0.92), color]);
  const lapels = (shirt, coat, y0) => {
    patch(shirt, y0, L - 0.006, (t) => -0.04 - 0.5 * t, (t) => 0.04 + 0.5 * t, 0.003);
    for (const s of [-1, 1]) out.push([tube([front(s * 0.04, y0, 0.006), front(s * 0.34, lerp(y0, L, 0.5), 0.008), front(s * 0.6, L - 0.012, 0.006)], 0.0085, 20), coat]);
    collar(shirt, 0.012, 0.043, L + 0.002);
  };
  if (outfit === 'tee') { collar(o.trim ?? W, 0.011); if (!o.skirted) out.push([ring(mid[0] - 0.0035, 0.0065, 0, cut, 0, DEPTH), 0x6a4a34]); }
  else if (outfit === 'sweater') {
    collar(o.trim ?? 0xfff1dc, 0.019, 0.047); out.push([ring(radiusAt(P, 0.02) - 0.004, 0.016, 0, 0.02, 0, DEPTH), top]);
    patch(o.trim ?? 0xfff1dc, L * 0.46, L * 0.6, () => -Math.PI, () => Math.PI, 0.0015);
  } else if (outfit === 'pyjamas') {
    collar(W, 0.014);
    for (let i = 0; i < 3; i++) button(L * (0.25 + i * 0.22), W);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) {
      const phi = ((i + (j % 2) * 0.5) / 9) * Math.PI * 2 + 0.2, y = L * (0.1 + j * 0.2);
      if (Math.abs(Math.atan2(Math.sin(phi), Math.cos(phi))) > 0.2) button(y, o.trim ?? 0xffe36a, 0.011, phi);
    }
  } else if (outfit === 'suit' || outfit === 'weddingSuit') {
    const y0 = L * (outfit === 'suit' ? 0.34 : 0.26), tie = o.tie;
    lapels(W, new THREE.Color(top).multiplyScalar(0.62).getHex(), y0);
    if (outfit === 'suit') {
      patch(tie, y0 + 0.012, L - 0.028, (t) => -0.06 - 0.09 * (1 - t), (t) => 0.06 + 0.09 * (1 - t), 0.006); button(L - 0.022, tie, 0.012);
    } else {
      for (const s of [-1, 1]) out.push([ball(0.017, s * 0.019, L - 0.022, front(0, L - 0.022, 0.008)[2], 1.15, 0.8, 0.5, 14), tie]);
      button(L - 0.022, tie, 0.009);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566, c = front(0.62, L * 0.66, 0.01); out.push([ball(0.0085, c[0] + 0.009 * Math.cos(a), c[1] + 0.009 * Math.sin(a), c[2], 1, 1, 0.7, 12), W]); }
      button(L * 0.66, 0xffc83c, 0.006, 0.62);
    }
    button(L * 0.2, 0xd8d8e0);
  } else if (outfit === 'uniform') {
    collar(top, 0.017, 0.045, L + 0.004); collar(W, 0.0045, 0.047, L + 0.022);
    for (let i = 0; i < 4; i++) button(L * (0.16 + i * 0.21), 0xffcb45, 0.011);
    out.push([tube([front(0, -0.0, 0.002), front(0, L * 0.5, 0.002), front(0, L - 0.01, 0.002)], 0.0025, 20), 0x141c36]);
  } else if (outfit === 'dress') {
    collar(W, 0.015); out.push([ring(radiusAt(P, 0.04) + 0.003, 0.012, 0, 0.042, 0, DEPTH), o.trim ?? W]);
  } else if (outfit === 'weddingDress') {
    patch(skin, L * 0.68, L - 0.004, (t) => -0.35 - 0.95 * t, (t) => 0.35 + 0.95 * t, 0.0025);
    collar(skin, 0.008, 0.043);
    out.push([ring(radiusAt(P, 0.04) + 0.003, 0.012, 0, 0.042, 0, DEPTH), o.trim ?? 0xf7c9d4]);
    for (let i = -2; i <= 2; i++) button(L * 0.68 - 0.012 * (1 - Math.abs(i) / 2), 0xffffff, 0.007, i * 0.2);
  }
  if (o.bag) {
    const c = o.bag === true ? 0xd8343a : o.bag, dark = new THREE.Color(c).multiplyScalar(0.72).getHex();
    const w = A.chest * 1.85, hgt = L * 0.82, z = -(A.chest * DEPTH + 0.033), y = L * 0.5;
    out.push([pillow(w, hgt, 0.085, 0.28).translate(0, y, z), c]);
    out.push([pillow(w * 1.04, hgt * 0.62, 0.035, 0.28).translate(0, y + hgt * 0.2, z - 0.038), dark]);
    out.push([ball(0.012, 0, y - hgt * 0.06, z - 0.058, 1, 1, 0.6, 14), 0xffcb45]);
    for (const s of [-1, 1]) out.push([tube([[s * A.chest * 0.6, y, z + 0.02], front(Math.PI - s * 2.4, L - 0.012, 0.014), [s * A.sh * 0.66, L + 0.004, 0],
      front(s * 0.66, L - 0.04, 0.008), front(s * 0.74, L * 0.45, 0.008), front(s * 1.25, L * 0.18, 0.006), [s * A.chest * 0.6, y - hgt * 0.4, z + 0.02]], 0.0105, 40), dark]);
  }
  return out;
}
