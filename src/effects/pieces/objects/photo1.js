// photo1: a printed snapshot standing upright, front (+z) toward the learner, task 133b-toru-build-obj-photo1.
// Two draw calls: the white paper card (one slab, portrait 0.17 x 0.22 x 0.006, small rounded corners) and one decal
// on its front: the picture - a pale green ground inside an even white border (a tenth of the card's width, 0.017u,
// on all four sides) with a flat orange-brown shiba dog printed on it, drawn big and picture-book bold so it shows
// at seat size: a round head with two tall triangular ears on top, an oval body under the head (one flat shape),
// a bold curled tail stroke leaving the body's right side, two big dark eye dots and a nose. Back and edges are
// plain paper.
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
  // 2. the printed picture, a decal inside the border, just in front of the paper's front face.
  // Picture-book bold: the dog fills most of the green, in a bright strong orange, so the tell shows at 54 px.
  const scr = decal(W - 2 * B, H - 2 * B, (ctx, Dw, Dh) => {
    ctx.fillStyle = '#cfe3b4'; ctx.fillRect(0, 0, Dw, Dh);            // pale green ground
    const OX = '#e2872c', EYE = '#2b1d12';                            // bright shiba orange, dark eyes
    const cx = Dw * 0.5, hy = Dh * 0.34, hr = Dh * 0.2, by = Dh * 0.72;
    const brx = Dw * 0.3, bry = Dh * 0.23;
    // bold curled tail stroke leaving the body's right side, curling up (drawn first, it sits behind)
    ctx.strokeStyle = OX; ctx.lineWidth = Dh * 0.075; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + brx * 0.9, by - bry * 0.1);
    ctx.quadraticCurveTo(cx + brx * 1.65, by - bry * 0.7, cx + brx * 1.2, by - bry * 1.6);
    ctx.stroke();
    ctx.fillStyle = OX;
    // oval body under the head
    ctx.beginPath(); ctx.ellipse(cx, by, brx, bry, 0, 0, 7); ctx.fill();
    // round head, a little wider than tall (a dog face, not a cat's)
    ctx.beginPath(); ctx.ellipse(cx, hy, hr * 1.12, hr * 0.95, 0, 0, 7); ctx.fill();
    // two triangular ears on top of the head: big, pricked up, leaning slightly outward (a shiba's)
    ctx.beginPath();
    ctx.moveTo(cx - hr * 1.0, hy - hr * 0.25);
    ctx.lineTo(cx - hr * 1.25, hy - hr * 1.25);
    ctx.lineTo(cx - hr * 0.15, hy - hr * 0.75);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + hr * 1.0, hy - hr * 0.25);
    ctx.lineTo(cx + hr * 1.25, hy - hr * 1.25);
    ctx.lineTo(cx + hr * 0.15, hy - hr * 0.75);
    ctx.closePath(); ctx.fill();
    // the shiba's cream muzzle-and-cheek patch over the lower face: the marking that says dog
    ctx.fillStyle = '#f5e7c9';
    ctx.beginPath(); ctx.ellipse(cx, hy + hr * 0.42, hr * 0.72, hr * 0.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = EYE;
    // two big dark eye dots
    ctx.beginPath(); ctx.arc(cx - hr * 0.48, hy - hr * 0.12, hr * 0.18, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + hr * 0.48, hy - hr * 0.12, hr * 0.18, 0, 7); ctx.fill();
    // a big dark nose on the muzzle patch and a short mouth line below it
    ctx.beginPath(); ctx.ellipse(cx, hy + hr * 0.3, hr * 0.22, hr * 0.16, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = EYE; ctx.lineWidth = hr * 0.1; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, hy + hr * 0.46); ctx.lineTo(cx, hy + hr * 0.62);
    ctx.stroke();
  }, { px: 128, glow: 0.5 });
  scr.position.set(0, H / 2, T / 2 + L(0.001));
  const g = new THREE.Group(); g.add(body, scr);
  return g;
}