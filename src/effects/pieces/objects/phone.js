// phone: a smartphone standing up, screen toward +z, resting on y = 0. Real 0.07 x 0.15 x 0.01 m = 0.037 x 0.08 x 0.005 u.
// A thin dark slab with a light metal edge and rounded corners; the front is one painted screen decal (a dark screen
// with a faint diagonal shine and a punch-hole camera when off; a bright screen, a name card, a big GREEN call button
// and two round buttons when opts.on turns it on). The back carries a camera bump with two lenses. 2 draw calls.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, k = Math.min(1, Math.max(0, opts.on ?? 0)), lit = k >= 0.5;
  const W = 0.037, H = 0.08, D = 0.004, SW = 0.0322, SH = 0.0706, cy = H / 2;
  // body: the dark slab with rounded corners, a side button on each edge, and the camera bump on the back
  const body = [
    [G.slab(S.roundRect(L(W), L(H), L(0.006), 0, L(cy)), L(D - 0.0006), 0.3), 0xb9c2cc],   // the light metal edge, showing as a border
    [G.slab(S.roundRect(L(W - 0.0016), L(H - 0.0016), L(0.0052), 0, L(cy)), L(D), 0.3), 0x1b1f26],
    [G.box(L(0.0012), L(0.009), L(0.0022), L(W / 2 + 0.0002), L(0.055), 0), 0x9aa4b0],
    [G.box(L(0.0012), L(0.014), L(0.0022), L(-W / 2 - 0.0002), L(0.055), 0), 0x9aa4b0],
    [G.slab(S.roundRect(L(0.0125), L(0.0125), L(0.0035), L(-0.0118), L(0.0655)), L(0.0014), 0.25).translate(0, 0, L(-D / 2 - 0.0004)), 0x555e6a],
  ];
  for (const [lx, ly, r, c] of [[-0.0115, 0.0695, 0.0032, 0x0c0f14], [-0.0168, 0.0695, 0.0016, 0xf2e3a8]]) {
    body.push([G.cyl(L(r), L(r), L(0.0006), L(lx), L(ly), L(-D / 2 - 0.0013), Math.PI / 2, 0, 0, 16), 0x7d8794]);
    body.push([G.cyl(L(r * 0.72), L(r * 0.72), L(0.0006), L(lx), L(ly), L(-D / 2 - 0.0016), Math.PI / 2, 0, 0, 14), c]);
  }
  // the screen face: dark and glossy with a diagonal shine when off, a bright call screen when on
  const art = (ctx, w, h) => {
    const U = (x) => x * (w / SW);                              // u -> pixels on this canvas
    const rr = (x, y, ww, hh, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + ww, y, x + ww, y + hh, r); ctx.arcTo(x, y + hh, x, y + hh, r);
      ctx.arcTo(x, y, x + ww, y, r); ctx.arcTo(x + ww, y, x + ww, y, r); ctx.closePath(); ctx.fill();
    };
    if (lit) {                                                  // bright screen: pale blue wash
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#eaf6ff'); g.addColorStop(1, '#bcd9f0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2b3542';                                // the status bar: three small marks up top
      rr(w * 0.08, h * 0.018, w * 0.13, h * 0.012, U(0.0006));
      rr(w * 0.62, h * 0.018, w * 0.10, h * 0.012, U(0.0006));
      rr(w * 0.76, h * 0.018, w * 0.16, h * 0.012, U(0.0006));
      ctx.fillStyle = '#2f3b49';                                // who is calling: two bars
      rr(w * 0.14, h * 0.20, w * 0.72, h * 0.020, U(0.0012));
      ctx.fillStyle = '#7b8794';
      rr(w * 0.26, h * 0.238, w * 0.48, h * 0.013, U(0.0008));
      ctx.fillStyle = '#22c552';                                // the big green call button
      ctx.beginPath(); ctx.arc(w / 2, h * 0.44, U(0.0098), 0, Math.PI * 2); ctx.fill();
      ctx.save();                                               // a white handset in it
      ctx.translate(w / 2, h * 0.44); ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#ffffff';
      rr(-U(0.0026), -U(0.0018), U(0.0052), U(0.0036), U(0.0017));
      ctx.beginPath(); ctx.arc(-U(0.0028), -U(0.0022), U(0.0026), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(U(0.0028), U(0.0022), U(0.0026), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#e5484d';                                // the red decline button beside it
      ctx.beginPath(); ctx.arc(w * 0.22, h * 0.62, U(0.0058), 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(w * 0.22, h * 0.62); ctx.rotate(-Math.PI / 4); ctx.fillStyle = '#ffffff';
      rr(-U(0.0014), -U(0.0010), U(0.0028), U(0.0020), U(0.0010));
      ctx.beginPath(); ctx.arc(-U(0.0015), -U(0.0013), U(0.0015), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(U(0.0015), U(0.0013), U(0.0015), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#6f7c8a';                                // a home bar at the bottom
      rr(w * 0.3, h * 0.955, w * 0.4, h * 0.01, U(0.0006));
    } else {                                                    // off: a dark glossy screen with two faint shines
      ctx.fillStyle = '#121a24'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#c9d6e4';                        // glass shine: two light strips
      ctx.beginPath(); ctx.moveTo(w * -0.2, h * 0.42); ctx.lineTo(w * 0.46, h * 0.11);
      ctx.lineTo(w * 0.86, h * 0.11); ctx.lineTo(w * 0.2, h * 0.42); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.3;
      ctx.beginPath(); ctx.moveTo(w * -0.1, h * 0.62); ctx.lineTo(w * 0.3, h * 0.44);
      ctx.lineTo(w * 0.46, h * 0.44); ctx.lineTo(w * 0.06, h * 0.62); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#11151b';                                  // the punch-hole camera at the top
    ctx.beginPath(); ctx.arc(w / 2, h * 0.048, U(0.0022), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a6672'; ctx.lineWidth = U(0.0006);
    ctx.beginPath(); ctx.arc(w / 2, h * 0.048, U(0.0026), 0, Math.PI * 2); ctx.stroke();
  };
  const scr = decal(L(SW), L(SH), art, { px: 160, glow: lit ? 0.85 : 0.12 });
  scr.position.set(0, L(cy), L(D / 2 + 0.0004));
  return new THREE.Group().add(solidProp(body), scr);
}