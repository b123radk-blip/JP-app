// wall-clock: a round wall clock, face toward +z, resting on y = 0, about 0.159 x 0.159 x 0.027 u. A thick red rim gives
// it depth; the face art is painted on a round decal on both sides: white face, 12 bold black ticks (12/3/6/9 big), and
// two black cartoon HANDS (a palm, four fanned fingers, a thumb) pointing out of the red centre cap. opts.h (0-12) and
// opts.m (0-60) turn the hands; plain state is 10 past 10, the classic clock picture. The back shows the same face (it
// reads from every side) with a winding key below the centre. 3 draw calls: the rim + key, and the two face decals.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, R = 0.0795, cy = R, FR = 0.0645;               // rim radius, centre height, face radius
  const h = ((opts.h ?? 10) % 12) + (opts.m ?? 10) / 60, mA = (opts.m ?? 10) * 6;
  // body: the red rim (a thick short cylinder, axis along z) and the winding key on the back
  const body = [
    [G.cyl(L(R), L(R), L(0.021), 0, L(cy), 0, Math.PI / 2, 0, 0, 40), 0xd9342b],
    [G.cyl(L(0.0035), L(0.0035), L(0.006), 0, L(cy - 0.012), L(-0.0125), 0, 0, 0, 10), 0x3a3a40],
    [G.torus(L(0.0075), L(0.0022), Math.PI * 2, 0, L(cy - 0.026), L(-0.0155), 0), 0x3a3a40],
  ];
  // the face art: white face, 12 ticks, two hands out of the cap, the cap last over the wrists
  const art = (ctx, W) => {
    const k = W / (2 * FR), cx = W / 2, U = (x) => x * k;
    ctx.fillStyle = '#f7f4ec'; ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = '#1c1c22';
    for (let i = 0; i < 12; i++) {                                        // the ticks: 12/3/6/9 long and thick
      const big = i % 3 === 0, a = (i * Math.PI) / 6;
      ctx.save(); ctx.translate(cx + Math.sin(a) * U(0.0555), cx - Math.cos(a) * U(0.0555)); ctx.rotate(a);
      ctx.fillRect(-U(big ? 0.0042 : 0.003), -U(big ? 0.0085 : 0.0055), U(big ? 0.0084 : 0.006), U(big ? 0.017 : 0.011));
      ctx.restore();
    }
    const rr = (x, y, w, hh, r) => {                                      // a rounded-rect path (the palm)
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r);
      ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
    };
    const hand = (A, s) => {                                              // one pointing hand out of the middle:
      ctx.save(); ctx.translate(cx, cx); ctx.rotate(A);                   // a palm, four fanned fingers, a thumb
      ctx.fillStyle = ctx.strokeStyle = '#1c1c22'; ctx.lineCap = 'round';
      rr(-U(0.0105 * s), -U(0.030 * s), U(0.021 * s), U(0.021 * s), U(0.008 * s));
      const fing = [[-0.16, -0.0084, 0.0042, 0.048], [-0.055, -0.0028, 0.0046, 0.054], [0.055, 0.0028, 0.0046, 0.051], [0.16, 0.0084, 0.0040, 0.045]];
      for (const [fan, x, w, tip] of fing) {
        ctx.save(); ctx.rotate(fan * s); ctx.lineWidth = U(w * s);
        ctx.beginPath(); ctx.moveTo(U(x * s), -U(0.026 * s)); ctx.lineTo(U(x * s), -U(tip * s)); ctx.stroke(); ctx.restore();
      }
      ctx.lineWidth = U(0.0052 * s);                                      // the thumb, angled out below the fingers
      ctx.beginPath(); ctx.moveTo(U(0.007 * s), -U(0.016 * s)); ctx.lineTo(U(0.0185 * s), -U(0.028 * s)); ctx.stroke();
      ctx.restore();
    };
    hand((h * Math.PI) / 6, 0.8);                                         // the hour hand: shorter, and the minute
    hand((mA * Math.PI) / 180, 1);                                        // hand longer; both out of the red cap
    ctx.fillStyle = '#d9342b'; ctx.beginPath(); ctx.arc(cx, cx, U(0.0095), 0, Math.PI * 2); ctx.fill();
  };
  // the art on both faces (a round decal, just proud of the rim), so it reads as a clock from every side
  const faceDecal = (z) => {
    const d = decal(L(2 * FR), L(2 * FR), art, { px: 256 });
    d.geometry = new THREE.CircleGeometry(L(FR), 48);
    d.position.set(0, L(cy), z); if (z < 0) d.rotation.y = Math.PI;
    return d;
  };
  const g = new THREE.Group();
  g.add(solidProp(body, 0.18), faceDecal(L(0.011)), faceDecal(L(-0.011)));
  return g;
}