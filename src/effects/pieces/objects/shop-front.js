// shop-front: a small shop front seen from the front (+z), resting on y = 0, centred on x.
// Real 5 x 3.5 x 1.2 m = 2.65u x 1.855u x ~0.64u. Two draw calls: one solidProp (pale-grey wall, dark sign board with
// bright blocks, slanted red/white striped awning, dark window frame and glass door with a gold knob) and one painted
// window decal (pale blue glass, two shelves, coloured goods, a shine stripe).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const WALL = 0xd9d7cf, RED = 0xc8362e, WHITE = 0xf6f2ea, DARK = 0x44362c, GLASS = 0xb8e2f4;
  const NAVY = 0x22304a, GOLD = 0xe8b23a, TEAL = 0x3aa6a0;
  const W = 2.65, H = 1.855, front = L(-0.038);   // wall slab: 0.28 deep, z -0.318 .. -0.038

  // wall (rounded outline, pale grey) + sign board (dark slab, four bright blocks, white strip under it)
  const wall = [[G.slab(S.roundRect(L(W), L(H), L(0.04), 0, L(H / 2)), L(0.28), 0.1).translate(0, 0, L(-0.178)), WALL]];
  const sign = [
    [G.box(L(2.2), L(0.34), L(0.07), 0, L(1.62), front + L(0.035)), NAVY],
    ...P.row(4, [L(-0.75), L(1.62), front + L(0.085)], [L(0.75), L(1.62), front + L(0.085)], (x, y, z, i) =>
      [G.box(L(0.24), L(0.2), L(0.03), x, y, z), [GOLD, WHITE, TEAL, RED][i]]),
    [G.box(L(2.0), L(0.05), L(0.03), 0, L(1.43), front + L(0.02)), WHITE],
  ];

  // awning: seven slanted stripe slabs, top at the wall (y 1.40, z -0.04) sloping down to the front (y 1.18, z 0.32)
  const tilt = 0.55;
  const awning = P.row(7, [L(-1.05), 0, 0], [L(1.05), 0, 0], (x, _y, _z, i) =>
    [G.box(L(0.35), L(0.035), L(0.43)).rotateX(tilt).translate(x, L(1.29), L(0.141)), i % 2 ? WHITE : RED]);

  // window (left): dark frame, sill; the glass itself is a painted decal in front
  const winC = [-0.62, 0.69];
  const frame = [
    [G.box(L(1.06), L(0.88), L(0.05), L(winC[0]), L(winC[1]), front + L(0.02)), DARK],
    [G.box(L(1.14), L(0.05), L(0.09), L(winC[0]), L(0.24), front + L(0.03)), DARK],
  ];

  // door (right): dark frame, pale-blue glass panel, dark lower panel, gold knob
  const door = [
    [G.box(L(0.7), L(1.1), L(0.05), L(0.63), L(0.55), front + L(0.02)), DARK],
    [G.box(L(0.48), L(0.62), L(0.06), L(0.63), L(0.72), front + L(0.03)), GLASS],
    [G.box(L(0.48), L(0.26), L(0.06), L(0.63), L(0.22), front + L(0.03)), 0x6b4a34],
    [G.sphere(L(0.035), L(0.46), L(0.62), front + L(0.07)), GOLD],
  ];

  // window glass decal: pale blue, two shelves with coloured goods, a shine stripe
  const glass = decal(L(0.92), L(0.74), (ctx, Wd, Hd) => {
    const g = ctx.createLinearGradient(0, 0, Wd, Hd);
    g.addColorStop(0, '#c6e9f7'); g.addColorStop(1, '#7fc0de');
    ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Hd);
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(0, Hd * 0.45, Wd, Hd * 0.045); ctx.fillRect(0, Hd * 0.84, Wd, Hd * 0.045);
    const rows = [0.45, 0.84], cols = ['#e05038', '#f0b428', '#3aa6a0', '#e87a2a', '#c8508a'];
    rows.forEach((ry, r) => {
      for (let i = 0; i < 5; i++) {
        const gh = (0.16 + ((i * 7 + r * 3) % 5) * 0.02) * Hd, gw = Wd * (0.11 + (i % 2) * 0.04);
        ctx.fillStyle = cols[(i + r * 2) % cols.length];
        ctx.fillRect(Wd * (0.03 + i * 0.19), Hd * ry - gh, gw, gh);
      }
    });
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(Wd * 0.08, 0); ctx.lineTo(Wd * 0.26, 0); ctx.lineTo(0, Hd * 0.5); ctx.lineTo(0, Hd * 0.2); ctx.fill();
  }, { px: 96, glow: 0.35 });
  glass.position.set(L(winC[0]), L(winC[1]), front + L(0.052));

  return new THREE.Group().add(solidProp([...wall, ...sign, ...awning, ...frame, ...door]), glass);
}