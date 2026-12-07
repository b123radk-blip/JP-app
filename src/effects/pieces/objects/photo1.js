// photo1: a printed snapshot standing upright, front (+z) toward the learner, task 133b-toru-build-obj-photo1.
// Two draw calls: the white paper card (one slab, portrait 0.17 x 0.22 x 0.006, small rounded corners) and one decal
// on its front: the picture - a pale green ground inside an even white border (a tenth of the card's width, 0.017u,
// on all four sides) with a flat orange-brown shiba dog printed on it: round head with a snout and nose, two floppy
// ears drooping down the sides, four short legs, oval body, a thick curled tail leaving the body's right side,
// two dark eye dots. Back and edges are plain paper.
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
    const cx = Dw * 0.48, hy = Dh * 0.33, hr = Dh * 0.15, by = Dh * 0.65;
    ctx.fillStyle = OX;
    // four short legs at the bottom of the body (dog not cat)
    const legW = Dw * 0.045, legH = Dh * 0.1;
    ctx.fillRect(cx - Dw * 0.14, by + Dh * 0.17, legW, legH);
    ctx.fillRect(cx - Dw * 0.04, by + Dh * 0.17, legW, legH);
    ctx.fillRect(cx + Dw * 0.04, by + Dh * 0.17, legW, legH);
    ctx.fillRect(cx + Dw * 0.12, by + Dh * 0.17, legW, legH);
    // oval body: chunky dog torso
    ctx.beginPath(); ctx.ellipse(cx, by, Dw * 0.24, Dh * 0.2, 0, 0, 7); ctx.fill();
    // thick shiba curl tail: bold spiral curling up over the back
    ctx.strokeStyle = OX; ctx.lineWidth = Dh * 0.065; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Dw * 0.18, by - Dh * 0.02);
    ctx.quadraticCurveTo(cx + Dw * 0.38, by - Dh * 0.16, cx + Dw * 0.28, by - Dh * 0.22);
    ctx.stroke();
    // round head
    ctx.beginPath(); ctx.arc(cx, hy, hr, 0, 7); ctx.fill();
    // snout: a rounded bump extending down from the head center (clearly dog-like)
    ctx.beginPath(); ctx.ellipse(cx, hy + hr * 0.65, hr * 0.45, hr * 0.3, 0, 0, 7); ctx.fill();
    // floppy ears: drooping down along the sides of the head (the opposite of cat ears)
    ctx.beginPath();
    ctx.moveTo(cx - hr * 0.85, hy - hr * 0.15);
    ctx.quadraticCurveTo(cx - hr * 1.4, hy + hr * 0.3, cx - hr * 1.1, hy + hr * 0.8);
    ctx.quadraticCurveTo(cx - hr * 0.7, hy + hr * 0.5, cx - hr * 0.7, hy - hr * 0.15);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + hr * 0.85, hy - hr * 0.15);
    ctx.quadraticCurveTo(cx + hr * 1.4, hy + hr * 0.3, cx + hr * 1.1, hy + hr * 0.8);
    ctx.quadraticCurveTo(cx + hr * 0.7, hy + hr * 0.5, cx + hr * 0.7, hy - hr * 0.15);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = EYE;
    // two dark eye dots
    ctx.beginPath(); ctx.arc(cx - hr * 0.4, hy - hr * 0.15, hr * 0.13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + hr * 0.4, hy - hr * 0.15, hr * 0.13, 0, 7); ctx.fill();
    // tiny dark nose on the snout
    ctx.beginPath(); ctx.arc(cx, hy + hr * 0.55, hr * 0.09, 0, 7); ctx.fill();
  }, { px: 128, glow: 0.5 });
  scr.position.set(0, H / 2, T / 2 + L(0.001));
  const g = new THREE.Group(); g.add(body, scr);
  return g;
}