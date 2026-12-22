// The toy characters' faces: eyes, glints, brows, mouth, teeth, tongue and a sweat drop as patches lying on the head's
// ellipsoid, all one live mesh (1 draw call). Every expression is a set of numbers, so face(name, k) blends smoothly.
import { live, clamp, lerp, V3 } from './toy-people-kit.js';

// Numbers per expression. eyes: open 1 (round) .. 0 (a closed line); arc: the closed line's bend (+1 = ^ happy, -1 = asleep);
// lid: how far the top lid comes down; size. brows: by (lift), bt (inner end up + / down -). mouth: w half width, up (corner
// curve, + smile), o open amount, round (O shape), dx (to one side), slant, wavy, teeth, sweat
const BASE = { open: 1, arc: 0, lid: 0, size: 1, gx: 0, gy: 0, by: 0, bt: 0, brow: 1, w: 0.14, up: 0.25, o: 0, round: 0, dx: 0, my: 0, slant: 0, wavy: 0, teeth: 0, sweat: 0 };
export const FACES = {
  neutral: {},
  smile: { w: 0.2, up: 0.85, by: 0.02 },
  happy: { open: 0, arc: 1, w: 0.25, up: 0.5, o: 1, by: 0.06 },
  surprised: { size: 1.25, w: 0.125, o: 1.25, round: 1, up: 0, by: 0.14, my: -0.05 },
  sad: { lid: 0.34, bt: 0.15, by: -0.01, w: 0.16, up: -1.1, my: -0.02, gy: -0.5 },
  worried: { size: 1.05, bt: 0.14, by: 0.04, w: 0.17, up: -0.25, wavy: 1, o: 0.12, sweat: 1 },
  thinking: { gx: 1, gy: 1, w: 0.12, up: -0.15, dx: 0.22, my: 0.01, slant: 0.7, by: 0.01, bt: -0.03, brow: 1.019 },
  'angry-effort': { open: 0.5, lid: 0.3, bt: -0.15, by: -0.05, w: 0.26, up: -0.3, o: 0.95, teeth: 1, sweat: 0.9, my: -0.02 },
  sleepy: { lid: 0.62, by: -0.03, bt: 0.04, w: 0.075, o: 0.5, round: 1, up: 0, gy: -0.2 },
  asleep: { open: 0, arc: -0.8, by: -0.01, w: 0.06, o: 0.42, round: 1, up: 0, my: -0.01 },
};
const INK = 0x2a1712, MOUTH = 0x8a2430, TONGUE = 0xf2707a, WHITE = 0xffffff, DROP = 0x8fd4ff;

// R head radius; shape [sx, sy, sz] of the head ellipsoid; browColor
export function makeFace(u, R, shape, browColor) {
  const [ax, ay, az] = shape.map((s) => s * R);
  const surf = (x, y, lift) => {                                   // x, y in head radii -> a point just above the skin
    const px = x * R, py = y * R, z = az * Math.sqrt(Math.max(0.03, 1 - (px / ax) ** 2 - (py / ay) ** 2));
    const nx = px / (ax * ax), ny = py / (ay * ay), nz = z / (az * az), l = Math.hypot(nx, ny, nz);
    return [px + (nx / l) * lift * R, py + (ny / l) * lift * R, z + (nz / l) * lift * R, nx / l, ny / l, nz / l];
  };
  const mesh = live(u, 'toy-face', { glow: 0.28, roughness: 0.6 });
  const patch = (color, nu = 22, nv = 4) => mesh.grid(nu, nv, color);
  // fill a patch: x from x0 to x1, y between bot(s) and top(s), s = -1..1
  const paint = (g, x0, x1, top, bot, lift) => g.fill((i, j) => {
    const s = (i / g.nu) * 2 - 1, hi = top(s), lo = bot(s);
    return surf(lerp(x0, x1, i / g.nu), lerp(lo, hi, j / g.nv), lift);
  });
  const disc = (g, cx, cy, rx, ry, lift) => paint(g, cx - rx, cx + rx, (s) => cy + ry * Math.sqrt(Math.max(0, 1 - s * s)), (s) => cy - ry * Math.sqrt(Math.max(0, 1 - s * s)), lift);
  const sides = [-1, 1].map((s) => ({ s, eye: patch(INK), g1: patch(WHITE, 12, 4), g2: patch(WHITE, 8, 3), brow: patch(browColor, 16, 3) }));
  const lips = patch(MOUTH, 28, 5), teeth = patch(WHITE, 24, 4), gap = patch(MOUTH, 20, 1), tongue = patch(TONGUE, 16, 3), drop = patch(DROP, 14, 4);
  const object = mesh.build();

  const state = { name: 'neutral', k: 1, blink: 0, gx: 0, gy: 0 };
  function update() {
    const f = { ...BASE }, to = FACES[state.name] ?? {}, k = clamp(state.k);
    for (const key of Object.keys(to)) f[key] = lerp(BASE[key], to[key], k);
    const gx = clamp(f.gx + state.gx, -1, 1), gy = clamp(f.gy + state.gy, -1, 1);
    const open = f.open * (1 - clamp(state.blink)), arc = f.arc * (1 - clamp(state.blink)) - 0.5 * clamp(state.blink);
    for (const e of sides) {
      const W = 0.13 * f.size, H = 0.17 * f.size, cx = e.s * 0.35 + gx * 0.075, cy = -0.02 + gy * 0.065;
      // the eye is a band between two curves: an oval when open, an arched line when shut
      const shut = 1 - open, w = lerp(W, 0.155, shut), bend = (s) => arc * 0.095 * (1 - s * s) - arc * 0.04;
      const oval = (s) => H * Math.sqrt(Math.max(0, 1 - s * s)), thick = (s) => 0.028 * Math.sqrt(Math.max(0, 1 - s ** 6));
      const top = (s) => cy + lerp(Math.min(oval(s), H * (1 - 1.5 * f.lid) + 0.02 * e.s * s), bend(s) + thick(s), shut);
      const bot = (s) => Math.min(top(s), cy + lerp(-oval(s), bend(s) - thick(s), shut));
      paint(e.eye, cx - w, cx + w, top, bot, 0.012);
      const seen = clamp((open - 0.45) / 0.4), low = 1 - 0.9 * f.lid;
      disc(e.g1, cx + 0.042 + 0.022 * gx, cy + 0.065 * f.size * low, 0.045 * seen, 0.05 * seen * low, 0.024);
      disc(e.g2, cx - 0.045, cy - 0.075 * f.size, 0.022 * seen, 0.022 * seen, 0.024);
      const by = 0.27 + f.by + (e.s > 0 ? (f.brow - 1) * 7 : 0);
      const bx = e.s * 0.36, line = (s) => by + 0.028 * (1 - s * s) - e.s * s * f.bt * 0.75, t = (s) => 0.022 * Math.sqrt(Math.max(0.05, 1 - s ** 4));
      paint(e.brow, bx - 0.115, bx + 0.115, (s) => line(s) + t(s), (s) => line(s) - t(s), 0.014);
    }
    // the mouth: a line that opens into a D (smiling) or an O
    const mx = f.dx, my = -0.37 + f.my, w = f.w, o = f.o;
    const mid = (s) => my + f.up * 0.075 * (s * s - 0.45) + f.slant * 0.09 * s + f.wavy * 0.022 * Math.sin(s * Math.PI * 2);
    const line = (s) => 0.022 * Math.sqrt(Math.max(0, 1 - s ** 8));
    const half = (s) => Math.sqrt(Math.max(0, 1 - s * s));
    const hi = (s) => mid(s) + line(s) + o * (f.round * 0.11 * half(s) + f.teeth * 0.05 * (1 - s ** 4) + (1 - f.round) * (1 - f.teeth) * 0.012 * (1 - s * s));
    const lo = (s) => mid(s) - line(s) - o * (f.round * 0.11 * half(s) + f.teeth * 0.09 * (1 - s ** 4) + (1 - f.round) * (1 - f.teeth) * 0.17 * (1 - s * s) ** 0.7);
    paint(lips, mx - w, mx + w, hi, lo, 0.012);
    const T = f.teeth, thi = (s) => (hi(s * 0.9) - 0.024), tlo = (s) => Math.min(thi(s), lo(s * 0.9) + 0.024);
    paint(teeth, mx - w * 0.9 * T, mx + w * 0.9 * T, thi, T > 0.02 ? tlo : thi, 0.018);
    const gmid = (s) => (thi(s) + tlo(s)) / 2;
    paint(gap, mx - w * 0.82 * T, mx + w * 0.82 * T, (s) => gmid(s) + 0.009 * T, (s) => gmid(s) - 0.009 * T, 0.022);
    const tg = clamp((o - 0.3) / 0.5) * (1 - T), ty = lo(0) + 0.025 * tg;
    paint(tongue, mx - w * 0.55 * tg, mx + w * 0.55 * tg, (s) => ty + (0.02 + 0.035 * (1 - f.round * 0.5)) * tg * half(s), (s) => ty - 0.012 * tg * half(s), 0.02);
    // a sweat drop beside the eye
    const d = f.sweat, dx = 0.68, dy = 0.2;
    paint(drop, dx - 0.07 * d, dx + 0.07 * d,
      (s) => dy + d * (s ** 2 < 1 ? 0.03 + 0.15 * (1 - Math.abs(s)) ** 1.4 : 0.03), (s) => dy - d * 0.07 * half(s) + 0.03 * d * (1 - half(s)), 0.04);
  }
  const r4 = (x) => Math.round(x * 1e4);                           // the face is only redrawn when it really changes
  mesh.writer(update, () => [r4(state.k) ? state.name : 'neutral', r4(state.k), r4(state.blink), r4(state.gx), r4(state.gy)]);
  return {
    object,
    face(name, k = 1) { state.name = name; state.k = k; mesh.touch(); },
    blink(k) { state.blink = k; mesh.touch(); },
    gaze(x, y) { state.gx = x; state.gy = y; mesh.touch(); },
    reset() { Object.assign(state, { name: 'neutral', k: 1, blink: 0, gx: 0, gy: 0 }); mesh.touch(); },
    flush: mesh.flush,
  };
}
