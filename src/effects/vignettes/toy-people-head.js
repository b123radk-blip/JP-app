// The toy characters' heads: skull with rosy cheeks, ears and nose, hair styles, school cap, veil, glasses, mustache.
// Built in unit space around the head's middle (R = head radius); returns [[geometry, colour], ...] for one static mesh.
import * as THREE from 'three';
import { ball, ring, tube, sheet, clamp, lerp, smooth, V3 } from './toy-people-kit.js';

export const SHAPE = [1.04, 1, 0.98];
export const HAIR_COLORS = { black: 0x2a2024, brown: 0x6a3a20, chestnut: 0x8c4a26, honey: 0xc98a3c, auburn: 0x9a3a22, grey: 0xa8a6ae, white: 0xeeebe6 };
export const SKINS = { light: 0xf9d2b0, warm: 0xf2bd92, tan: 0xd99a6c, brown: 0xa86c46, deep: 0x7a4a32 };

// the skull: one smooth ball whose colour melts into pink on the cheeks
function skull(R, skin) {
  const g = new THREE.SphereGeometry(R, 52, 38).scale(...SHAPE), p = g.attributes.position, n = p.count;
  const base = new THREE.Color(skin), rose = base.clone().lerp(new THREE.Color(0xf4606c), 0.62), c = new THREE.Color();
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R;
    const d = z > 0 ? Math.hypot((Math.abs(x) - 0.57) / 0.22, (y + 0.27) / 0.15) : 9;
    c.copy(base).lerp(rose, 1 - smooth((d - 0.35) / 0.8)); c.toArray(colors, i * 3);
  }
  return { geometry: g, colors };
}

// The hair shell. For an azimuth (0 = front, +-PI = back) `bottom` gives the lower edge and `top` the upper one as angles
// down from the crown (PI/2 = the head's middle height); past the middle the hair hangs straight down. The edges tuck in
// to the skin so no gap shows.
function shell(R, { bottom, top = () => 0, thick = () => 0.085, flare = () => 0 }) {
  const N = 84, M = 20;
  return sheet(N, M, (s, t) => {
    const az = (s - 0.5) * Math.PI * 2, a = top(az), b = Math.max(a, bottom(az)), th = lerp(a, b, t);
    const edge = Math.min(1, (1 - t) / 0.14, a > 0.01 ? t / 0.14 : 1), has = clamp((b - a) / 0.25);
    const k = 0.985 + (thick(az, th) * Math.sqrt(1 - (1 - edge) ** 2)) * has + 0.012 * has;
    const low = Math.max(0, th - Math.PI / 2), r = th < Math.PI / 2 ? Math.sin(th) : 1 + flare(az, low), y = th < Math.PI / 2 ? Math.cos(th) : -low;
    return [R * SHAPE[0] * k * r * Math.sin(az), R * k * y, R * SHAPE[2] * k * r * Math.cos(az)];
  });
}
const angle = (y) => (y >= 0 ? Math.acos(clamp(y, -1, 1)) : Math.PI / 2 - y);   // height (in R) -> the angle above
// a hairline given by heights: front(x = sin az) across the face, sides, back
const hairline = (front, side, back, from = 0.85, to = 1.2) => (az) => {
  const a = Math.abs(az);
  if (a < from) return angle(front(Math.sin(az)));
  const y = a < 1.6 ? lerp(front(Math.sign(az) * Math.sin(from)), side, smooth((a - from) / (to - from))) : lerp(side, back, smooth((a - 1.6) / 1.1));
  return angle(y);
};

// styles -> [[geometry, colour]]; capped = a cap hides the top
export function hairParts(R, style, color, { capped = false, tie = 0xff5f7e } = {}) {
  const out = [], add = (g) => out.push([g, color]);
  const P = (x, y, z) => [x * R, y * R, z * R];
  const lock = (pts, r) => { const g = tube(pts.map((p) => P(...p)), r * R, 24); add(g); add(ball(r * R, ...P(...pts[0]))); add(ball(r * R, ...P(...pts.at(-1)))); };
  if (style === 'short') {
    add(shell(R, { bottom: hairline((x) => 0.6 - 0.1 * Math.abs(Math.sin(x * 6 + 0.6)) - 0.05 * x, 0.1, -0.56), thick: (az, th) => 0.085 + 0.03 * Math.max(0, Math.cos(th)) }));
    if (!capped) { lock([[-0.02, 1.03, 0.12], [0.08, 1.15, 0.2], [0.24, 1.15, 0.24]], 0.085); }
  } else if (style === 'sidepart') {
    add(shell(R, { bottom: hairline((x) => (x < -0.38 ? 0.62 - (-0.38 - x) * 0.5 : 0.74 - (x + 0.38) * 0.22), 0.05, -0.58),
      thick: (az, th) => 0.085 + 0.075 * Math.max(0, Math.cos(th)) * (0.6 + 0.4 * Math.sin(az)) - 0.06 * Math.exp(-(((az + 0.62) / 0.1) ** 2)) * clamp(1.4 - th) }));
  } else if (style === 'bob' || style === 'long') {
    const low = style === 'long' ? -1.3 : -0.68;
    const edge = hairline((x) => 0.47 + 0.05 * x * x - 0.025 * Math.abs(Math.sin(x * 9)), low, low - 0.12, 0.72, style === 'long' ? 1.75 : 1.3);
    add(shell(R, { bottom: (az) => edge(az) - (style === 'long' ? 0.13 * (1 - Math.abs(Math.sin(az * 7))) * smooth((Math.abs(az) - 1.4) / 0.5) : 0),
      thick: () => 0.11, flare: (az, d) => (style === 'long' ? -0.1 * d : 0.2 * d * d) - (d > -low - 0.14 ? (d + low + 0.14) * 0.9 : 0) }));
  } else if (style === 'ponytail') {
    add(shell(R, { bottom: hairline((x) => 0.6 - 0.12 * Math.max(0, -x) - 0.04 * Math.abs(Math.sin(x * 7)), 0.1, -0.5) }));
    const path = [P(0.55, 0.62, -0.66), P(1.12, 0.7, -0.62), P(1.38, 0.2, -0.45), P(1.3, -0.35, -0.3), P(1.38, -0.68, -0.18)];
    const curve = new THREE.CatmullRomCurve3(path.map((p) => V3(...p)));
    for (let i = 0; i <= 20; i++) { const k = i / 20, q = curve.getPoint(k); add(ball(R * (0.13 + 0.19 * Math.sin(Math.PI * Math.min(0.92, k * 0.85 + 0.08))) * (1 - 0.5 * k * k), q.x, q.y, q.z, 1, 1, 1, 16)); }
    out.push([ball(R * 0.19, ...P(0.73, 0.69, -0.67)), tie]);
  } else if (style === 'bun') {
    add(shell(R, { bottom: hairline((x) => 0.66 - 0.2 * x * x + 0.04 * Math.exp(-(x * x) * 40), -0.05, -0.5) }));
    if (!capped) { add(ball(R * 0.4, ...P(0, 1.18, -0.3), 1.1, 0.88, 1)); out.push([ring(R * 0.27, R * 0.055).rotateX(-0.25).translate(...P(0, 0.99, -0.25)), tie]); }
  } else if (style === 'curly') {
    const line = hairline((x) => 0.6 - 0.06 * x * x, -0.05, -0.45);
    add(shell(R, { bottom: line }));
    for (let i = 0; i < 150; i++) {                                // curls spread evenly over the scalp
      const y = 1 - (i + 0.5) / 150 * 1.6, az = ((i * 2.39996) % (Math.PI * 2)) - Math.PI, th = angle(y);
      if (th > line(az) - 0.1 || (capped && y > 0.3)) continue;
      const k = 1.06, r = y > 0 ? Math.sqrt(1 - y * y) : 1;
      add(ball(R * (0.17 + 0.03 * ((i * 7) % 3) / 2), R * SHAPE[0] * k * r * Math.sin(az), R * k * y, R * SHAPE[2] * k * r * Math.cos(az), 1, 1, 1, 11));
    }
  } else if (style === 'bald-with-sides') {
    const side = (az) => smooth((Math.abs(az) - 0.95) / 0.35), back = (az) => smooth((Math.abs(az) - 1.6) / 1.1), lo = (az) => -0.14 - 0.48 * back(az), hi = (az) => 0.3 - 0.2 * back(az);
    add(shell(R, { top: (az) => lerp(1.5, angle(hi(az)), side(az)), bottom: (az) => lerp(1.5, angle(lo(az)), side(az)), thick: () => 0.07 }));
    for (let i = 0; i < 120; i++) {                                // soft tufts so the hair left is not a flat band
      const k = (i % 60) / 59, az = (i < 60 ? 1 : -1) * lerp(1.3, 3.14, k), y = lerp(lo(az) + 0.08, hi(az) - 0.08, (i * 0.618) % 1), r = Math.sqrt(1 - y * y) * 1.04;
      add(ball(R * (0.12 + 0.02 * (i % 3)), R * SHAPE[0] * r * Math.sin(az), R * y, R * SHAPE[2] * r * Math.cos(az), 1, 1, 1, 8));
    }
  }
  return out;
}

export function headParts(R, o) {
  const skin = o.skin, out = [], P = (x, y, z) => [x * R, y * R, z * R];
  const shade = new THREE.Color(skin).lerp(new THREE.Color(0xe0605a), 0.28).getHex();
  const s = skull(R, skin);
  const covered = o.hair === 'bob' || o.hair === 'long';
  if (!covered) for (const x of [-1, 1]) out.push([ball(R * 0.19, ...P(x * 1.02, -0.1, -0.05), 0.65, 1.1, 0.7), skin], [ball(R * 0.1, ...P(x * 1.11, -0.11, 0.02), 0.45, 1.15, 0.7), shade]);
  out.push([ball(R * 0.085, ...P(0, -0.19, 0.965), 1.15, 0.9, 0.9), shade]);
  out.push(...hairParts(R, o.hair, o.hairColor, { capped: o.cap, tie: o.tie }));
  if (o.cap) {
    const dome = new THREE.SphereGeometry(R, 48, 16, 0, Math.PI * 2, 0, 1.17).scale(SHAPE[0] * 1.17, 1.19, SHAPE[2] * 1.17).rotateX(-0.12).translate(...P(0, 0.02, -0.01));
    out.push([dome, o.capColor]);
    out.push([ring(R * 1.13, R * 0.055, 0, 0, 0, 0.95).rotateX(-0.12).translate(...P(0, 0.49, -0.07)), o.capColor]);
    out.push([ball(R * 0.74, 0, 0, 0, 1, 0.085, 0.66, 30).rotateX(0.04).translate(...P(0, 0.56, 0.94)), o.capColor]);
    out.push([ball(R * 0.11, ...P(0, 1.2, -0.17), 1, 0.7, 1), o.capColor]);
  }
  if (o.glasses) {
    const c = o.glassesColor;
    for (const x of [-1, 1]) {
      out.push([new THREE.TorusGeometry(R * 0.23, R * 0.028, 7, 30).rotateY(x * 0.3).translate(...P(x * 0.355, -0.02, 1.03)), c]);
      out.push([tube([P(x * 0.57, 0.01, 0.97), P(x * 0.88, 0.04, 0.68), P(x * 1.09, 0.03, 0.05), P(x * 1.08, -0.1, -0.12)], R * 0.026), c]);
    }
    out.push([tube([P(-0.135, 0.03, 1.07), P(0, 0.075, 1.1), P(0.135, 0.03, 1.07)], R * 0.024, 12), c]);
  }
  if (o.mustache) {
    for (const x of [-1, 1]) for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      out.push([ball(R * (0.075 - 0.045 * k), ...P(x * (0.035 + 0.27 * k), -0.265 - 0.06 * Math.sin(k * 2.4) + 0.02 * k, 0.975 - 0.11 * k * k), 1, 0.85, 0.7, 14), o.mustacheColor]);
    }
  }
  return { list: out, skull: s };
}

// a bride's veil: a soft sheet from the crown down the back, plus a ring of little flowers (opaque, goes with the head)
export function veil(R) {
  const flowers = [];
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.24, x = Math.sin(a) * 0.9, y = Math.cos(a) * 0.86 + 0.14, z = 0.62 - 0.05 * Math.abs(i);
    flowers.push([ball(R * 0.1, x * R, y * R, z * R, 1, 1, 0.8, 14), i % 2 ? 0xffc2d4 : 0xfff6e8], [ball(R * 0.038, x * R, y * R, (z + 0.085) * R, 1, 1, 1, 10), 0xffd25a]);
  }
  const g = sheet(60, 14, (s, t) => {
    const az = Math.PI + (s - 0.5) * 3.5, fold = 1 + 0.06 * Math.sin(s * 40) * t;
    const top = 0.35, th = lerp(top, Math.PI / 2, clamp(t * 2.2)), drop = Math.max(0, t - 1 / 2.2) * 1.83 * 1.55;
    const r = (Math.sin(th) * 1.17 + 0.3 * drop) * fold;
    return [R * r * Math.sin(az), R * (Math.cos(th) * 1.15 - drop), R * (r * Math.cos(az) - 0.02)];
  });
  return { flowers, sheet: g };
}
