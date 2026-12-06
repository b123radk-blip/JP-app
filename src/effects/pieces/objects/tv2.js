// tv2: a flat television seen from the front (front toward +z), on a stand, task 089. Two draw calls: the dark body
// (one mesh: bezel slab 0.42 wide, a tapered neck, a wide base plate 0.12 deep, and the power light in the bottom-right
// corner - red off, green on) and one decal for the screen face (dark grey with a faint diagonal shine when off; a
// bright sky, sun and hill when opts.on). Screen is about 16:9 inside the bezel; the whole object is about 0.42 x 0.32.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const on = opts.on > 0.5 ? 1 : 0;
  const BEZEL = 0x2b2e36, FACE = 0x14161c, STAND = 0x8d929c, LIGHT = on ? 0x35d06a : 0xe23b30;
  // 1. body: bezel, a dark screen surround face standing out of it, neck, light-grey base plate, power light, one mesh
  const bezel = G.slab(S.roundRect(L(0.42), L(0.27), L(0.012), 0, L(0.185)), L(0.03), 0.2, { curveSegments: 4 });
  const face = G.slab(S.roundRect(L(0.404), L(0.256), L(0.008), 0, L(0.188)), L(0.008), 0.1, { curveSegments: 4 }).translate(0, 0, L(0.014));
  const neck = G.slab(S.poly([[-0.045, 0], [0.045, 0], [0.028, 0.032], [-0.028, 0.032]].map(([x, y]) => [L(x), L(y)]), L(0.006), 0.15), L(0.05), 0.15).translate(0, L(0.02), 0);
  const base = G.box(L(0.2), L(0.02), L(0.12), 0, L(0.01), 0);
  const light = G.sphere(L(0.007), L(0.19), L(0.062), L(0.014), 1, 1, 0.5);
  const body = solidProp([[bezel, BEZEL], [face, FACE], [neck, STAND], [base, STAND], [light, LIGHT]], 0.4, { roughness: 0.3 });
  // 2. the screen face: a decal just in front of the bezel's front (z 0.015)
  const scr = decal(L(0.388), L(0.218), (ctx, W, H) => {
    if (on) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5ab4f2'); g.addColorStop(1, '#cfeeff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.26, H * 0.16, 0, 7); ctx.fill();
      ctx.fillStyle = '#4faf52'; ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(W * 0.3, H * 0.55, W * 0.62, H); ctx.fill();
      ctx.fillStyle = '#3c9440'; ctx.beginPath(); ctx.moveTo(W * 0.45, H); ctx.quadraticCurveTo(W * 0.78, H * 0.62, W, H * 0.9); ctx.lineTo(W, H); ctx.fill();
    } else {
      ctx.fillStyle = '#43474f'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.moveTo(W * 0.1, 0); ctx.lineTo(W * 0.32, 0); ctx.lineTo(W * 0.02, H); ctx.lineTo(-W * 0.2, H); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.42, 0); ctx.lineTo(W * 0.5, 0); ctx.lineTo(W * 0.2, H); ctx.lineTo(W * 0.12, H); ctx.fill();
    }
  }, { px: 128, glow: on ? 0.95 : 0.3 });
  scr.position.set(0, L(0.183), L(0.021));
  const g = new THREE.Group(); g.add(body, scr);
  return g;
}