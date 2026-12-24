// 写す to copy (w1588320): a tall window in afternoon sun; on the glass hangs an ink drawing of a goldfinch on a thistle.
// 0-1.2 two hands lay a thin blank sheet over it and the bird shines through, pale; 1.3-5.7 the right hand follows the
// lines with a pencil (beak, eye, back, feathers, thistle, prickles), the left holds the paper; 5.8-6.8 the sheet is lifted
// off and set beside; 6.8-9.0 HELD: original and copy side by side, line for line; 9.0-9.9 the copy drops away. Loop 10 s.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, mat, rbox } from './scene-kit.js';
import { SW, SH, tip, ink, washes, paper, window_, garden, pencil } from './q-trace-at-window-parts.js';
const LOOP = 10, OX = 0.52, OY = 0.64, CX = 1.05;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const out = garden(u); out.mesh.position.copy(L(0.815, 0.59, -0.3)); group.add(out.mesh);
  const win = window_(u); win.position.copy(L(0, 0, -0.25)); group.add(win);
  const sun = glow(u, { color: 0xffc870, w: 0.8, h: 0.8 }); sun.position.copy(L(1.2, 1.0, -0.22)); group.add(sun);

  const orig = paper(u, 0xfbf0d8, 'original'); orig.group.position.copy(L(OX, OY, -0.21)); group.add(orig.group);
  const colours = washes(u, 'colours'); colours.position.z = 0.004 * u; orig.group.add(colours);
  const black = ink(u, 0.0095, 0x14100e, 'ink-lines'); black.mesh.position.z = 0.0055 * u; orig.group.add(black.mesh); black.set(2);
  const copy = paper(u, 0xfffaf0, 'copy'); group.add(copy.group);
  const shine = washes(u, 'shining-through'); shine.position.z = 0.004 * u; copy.group.add(shine);
  const ghost = ink(u, 0.009, 0xa29e96, 'ghost-lines'); ghost.mesh.position.z = 0.005 * u; copy.group.add(ghost.mesh);
  const lead = ink(u, 0.0092, 0x3c3c48, 'pencil-lines'); lead.mesh.position.z = 0.0065 * u; copy.group.add(lead.mesh);
  // two bits of tape hold the original on the glass
  const tape = new THREE.Mesh(tapes(u), mat.china(0xc8a868)); tape.name = 'tape'; tape.position.copy(L(OX, OY, -0.203)); group.add(tape);

  const look = { size: 0.27, skin: 'light', sleeve: 0x8a3f34, cuff: 0xf6f4ee, arm: 0.55 };
  const hr = realHand(u, { side: 'R', ...look }), hl = realHand(u, { side: 'L', ...look }); group.add(hr.group, hl.group);
  const pen = pencil(u); group.add(pen);
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = (a, b, e = EASE.smooth) => e(between(v, a, b));
    out.set(v / LOOP); sun.set(0.3, v / LOOP);

    // the thin sheet: up from below onto the drawing, later off to the side, then down and away
    const lay = k(0.15, 1.1), off = k(5.9, 6.8), drop = k(9.0, 9.75, EASE.in), there = k(0.0, 0.35) * (1 - k(9.35, 9.75));
    const cx = lerp(lerp(OX + 0.14, OX, lay), CX, off) + 0.04 * drop;
    const cy = lerp(lerp(0.36, OY, lay), OY, off) - 0.28 * drop;
    const cz = lerp(lerp(0.02, -0.19, lay), -0.19, off) + 0.14 * Math.sin(Math.PI * off);
    copy.group.position.copy(L(cx, cy, cz)); copy.group.rotation.z = -0.09 * (1 - lay) - 0.03 * Math.sin(Math.PI * off);
    copy.sheet.material.opacity = there * (1 - 0.2 * lay * (1 - off));
    copy.group.visible = there > 0.01;
    const through = k(0.8, 1.3) * (1 - k(5.9, 6.35));
    shine.material.opacity = 0.17 * through; shine.visible = through > 0.01;
    ghost.set(2, 0.6 * through);
    const drawn = between(v, 1.35, 5.6);
    lead.set(v < 1.35 ? 0 : drawn >= 1 ? 2 : drawn, there);

    // left hand: fingers on the paper's lower left corner, all the way
    const home = between(v, 9.75, 10), lx = cx - SW / 2 + 0.012, ly = cy - SH / 2 + 0.004 - 0.035 * off;
    const rest = L(OX + 0.14 - SW / 2 + 0.012, 0.36 - SH / 2 + 0.004, 0.05);
    hl.pose('flat', 'relaxed', 0.35);
    P.copy(L(lx, ly, cz + 0.018)).lerp(rest, k(9.35, 9.9));
    hl.place({ at: P, by: 'index', fingers: [0.55, 0.82, -0.08], palm: [0.05, 0, -1], elbow: P.clone().add(Q.set(-0.3 * u, -0.42 * u, 0.2 * u)) });

    // right hand with the pencil: to the first line, follows them all, then waits beside the two birds
    tip(drawn, P); const lifted = P.z;
    const on = L(OX + P.x, OY + P.y, -0.182 + lifted);
    const carry = L(cx + 0.14, cy - 0.27, cz + 0.05), beside = L(0.85, 0.24, -0.08);
    const at = carry.clone().lerp(on, k(1.05, 1.35)).lerp(beside, k(5.65, 6.4)).lerp(L(OX + 0.28, 0.08, 0.05), k(9.1, 9.75)).lerp(L(OX + 0.28, 0.08, 0.05), home);
    hr.pose(hr.pen());
    hr.placePen({ at, fingers: [-0.62, 0.78, 0], up: [0.12, -0.1, 1], elbow: at.clone().add(Q.set(0.5 * u, -0.38 * u, 0.22 * u)) });
    const line = hr.penLine();
    pen.position.copy(line.to); Q.subVectors(line.from, line.to); pen.scale.set(1, Q.length() * 1.3, 1); pen.quaternion.setFromUnitVectors(UP, Q.normalize());
  } };
}
// two strips of paper tape across the upper corners (positions from the drawing's middle)
function tapes(u) {
  const a = rbox(0.075, 0.028, 0.002, 0.0008).rotateZ(0.75).translate(-SW / 2 + 0.01, SH / 2 - 0.01, 0), b = rbox(0.075, 0.028, 0.002, 0.0008).rotateZ(-0.75).translate(SW / 2 - 0.01, SH / 2 - 0.01, 0);
  const g = new THREE.BufferGeometry(), A = a.toNonIndexed(), B = b.toNonIndexed();
  for (const n of ['position', 'normal', 'uv']) g.setAttribute(n, new THREE.Float32BufferAttribute([...A.attributes[n].array, ...B.attributes[n].array], A.attributes[n].itemSize));
  return g.scale(u, u, u);
}
export const SCENES = { 'q-trace-at-window': make };
