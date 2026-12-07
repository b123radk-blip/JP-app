// photo1: a printed snapshot standing upright, front (+z) toward the learner, task 133b-toru-build-obj-photo1.
// Two draw calls: the white paper card (one slab, portrait 0.17 x 0.22 x 0.006, small rounded corners) and one decal
// on its front: the picture - a pale green ground inside an even white border (a tenth of the card's width, 0.017u,
// on all four sides) with a flat orange-brown shiba printed on it: round head, two triangular ears, oval body, a
// curled tail leaving the body's right side, two dark eye dots. Back and edges are plain paper.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const W = L(0.17), H = L(0.22), T = L(0.006), B = W / 10; // card, thickness, even border = 1/10 width
  // 1. the paper: one white slab, portrait, front toward +z, matte
  const paper = G.slab(S.roundRect(W, H, L(0.006), 0, H / 2), T, 0.2, { curveSegments: 4 });
  const body = solidProp([[paper, 0xf4f2ec]], 0.12, { roughness: 0.9 });
  // 2. the printed picture, a decal inside the border, just in front of the paper's front face
  const scr = decal(W - 2 * B, H - 2 * B, (ctx, Dw, Dh) => {
    ctx.fillStyle = '#cfe3b4'; ctx.fillRect(0, 0, Dw, Dh);            // pale green ground
    const OX = '#c07a2e', EYE = '#33241a';                            // shiba orange-brown, dark eyes
    const cx = Dw * 0.48, hy = Dh * 0.35, hr = Dh * 0.14, by = Dh * 0.66;
    ctx.fillStyle = OX;
    ctx.beginPath();                                                  // left ear: a triangle on top of the head
    ctx.moveTo(cx - hr * 0.9, hy - hr * 0.5); ctx.lineTo(cx - hr * 1.15, hy - hr * 1.3); ctx.lineTo(cx - hr * 0.05, hy - hr * 0.9); ctx.closePath(); ctx.fill();
    ctx.beginPath();                                                  // right ear
    ctx.moveTo(cx + hr * 0.9, hy - hr * 0.5); ctx.lineTo(cx + hr * 1.15, hy - hr * 1.3); ctx.lineTo(cx + hr * 0.05, hy - hr * 0.9); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, by, Dw * 0.22, Dh * 0.19, 0, 0, 7); ctx.fill(); // oval body under the head
    ctx.strokeStyle = OX; ctx.lineWidth = Dh * 0.045; ctx.lineCap = 'round';
    ctx.beginPath();                                                  // a thin tail curling off the body's right side
    ctx.moveTo(cx + Dw * 0.19, by + Dh * 0.03);
    ctx.quadraticCurveTo(cx + Dw * 0.35, by + Dh * 0.07, cx + Dw * 0.30, by - Dh * 0.09);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, hy, hr, 0, 7); ctx.fill();           // the round head
    ctx.fillStyle = EYE;
    ctx.beginPath(); ctx.arc(cx - hr * 0.55, hy - hr * 0.05, hr * 0.15, 0, 7); ctx.fill(); // two dark eye dots
    ctx.beginPath(); ctx.arc(cx + hr * 0.55, hy - hr * 0.05, hr * 0.15, 0, 7); ctx.fill();
  }, { px: 128, glow: 0.5 });
  scr.position.set(0, H / 2, T / 2 + L(0.001));
  const g = new THREE.Group(); g.add(body, scr);
  return g;
}