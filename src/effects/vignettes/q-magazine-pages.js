// 雑誌 magazine (w1299400): a marble cafe table in leaf light, a glossy magazine open, a cup at the edge. A right hand
// takes the lower corner and turns three thin pages (2.0, 3.5, 4.9 s), each bending with a sliding shine; then it folds
// the magazine shut (6.4 s), the turquoise cover shows, and it opens it again (8.3 s) on the first spread: mountain
// lake and red car, held with the hand resting at the edge from 9.3 s round to 2.0 s. Loop 10 s.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { solid, rbox, glow } from './scene-kit.js';
import { still } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { W, H, pictures, paper, marble, sheet, bend, flat, leafPoint, cup } from './q-magazine-pages-parts.js';

const LOOP = 10;
const TURNS = [2.0, 3.45, 4.9], CLOSE = 6.45, OPEN = 8.25, DUR = 1.15;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const desk = new THREE.Group(); desk.position.copy(L(0.755, 0.52, -0.04)); desk.rotation.x = -0.3; group.add(desk);
  const sun = { value: 0 }, pic = pictures();
  const top = solid(u, marble(sun), 'marble', rbox(1.24, 0.96, 0.05, 0.022)); top.position.z = -0.045 * u; desk.add(top);
  top.material.uniforms.uHalf.value.set(0.62 * u, 0.48 * u);
  const mag = new THREE.Group(); mag.position.set(-0.045 * u, -0.015 * u, 0); mag.scale.setScalar(1.1); desk.add(mag);
  // soft shadows, then the thin stacks of pages under each half
  const shade = (w, h, x) => { const s = glow(u, { color: 0x1a140c, w, h, power: 1.2 }); s.material.blending = THREE.NormalBlending; s.position.set(x * u, -0.015 * u, -0.017 * u); mag.add(s); return s; };
  const shadeL = shade(W * 1.45, H * 1.35, -W / 2), shadeR = shade(W * 1.45, H * 1.35, W / 2);
  const stack = (side) => { const s = still(u, [0, 1, 2].map((i) => [rbox(W - 0.004, H - 0.004, 0.004, 0.0015).translate(side * (W / 2 + 0.002 * i), -0.0035 * i, -0.001 - i * 0.0055), i === 1 ? 0xcfcac0 : 0xeeeae2]), `stack${side}`, { glow: 0.12 }); mag.add(s); return s; };
  stack(-1); const stackR = stack(1);
  const page = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; mag.add(m); return m; };
  const left = page(flat(u, -1), paper(sun, pic.L[0]), 'page-left'), right = page(flat(u, 1), paper(sun, pic.R[0]), 'page-right');
  const geo = sheet(u);
  const front = page(geo, paper(sun, pic.R[0]), 'leaf'), back = page(geo, paper(sun, pic.L[1], THREE.BackSide, true), 'leaf-back');
  for (const m of [left, front, right]) m.material.uniforms.uDim.value = 0.22;
  back.material.uniforms.uDim.value = 0.22;
  const staples = solid(u, new THREE.MeshStandardMaterial({ color: 0x7d858d, metalness: 0.55, roughness: 0.25 }), 'staples',
    ...[-0.17, 0.17].map((y) => G.capsule(0.005, 0.06, 0, y, 0.009, 0)));
  mag.add(staples);
  const mug = cup(u); mug.position.set(0.54 * u, 0.39 * u, -0.018 * u); mug.rotation.set(Math.PI / 2, -0.5, 0); mug.scale.setScalar(1.08); desk.add(mug);

  const h = realHand(u, { side: 'R', size: 0.31, skin: 'light', sleeve: 0x2f4a6b, cuff: 0xf2f2ee, arm: 0.55 }); group.add(h.group);
  desk.updateMatrix(); mag.updateMatrix();
  const toGroup = desk.matrix.clone().multiply(mag.matrix);
  const spot = (p) => new THREE.Vector3(p[0] * u, p[1] * u, p[2] * u).applyMatrix4(toGroup);
  const dir = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(desk.quaternion).normalize();
  const rest = [W + 0.035, -H / 2 + 0.035, 0.022];
  const corner = (p, curl) => leafPoint(p, W * 0.975, 0.07, curl);
  // the hand: to the corner at a, with it from p0 to p1, then home
  const carry = (v, a, dur, p0, p1, curl, out) => {
    const reach = EASE.smooth(between(v, a - 0.38, a)); if (reach <= 0) return;
    const let_ = between(v, a, a + dur), p = EASE.smooth(let_), pa = p0 < p1 ? Math.min(p, p1) : Math.max(1 - p, p1);
    const c = corner(pa, curl), gone = p0 < p1 ? p - p1 : (1 - p1) - (1 - p);
    const tRel = p0 < p1 ? p1 : 1 - p1;
    let back_ = 0; if (p >= tRel) { let s = 0; while (s < 1 && EASE.smooth(s) < tRel) s += 0.02; back_ = EASE.smooth(between(v, a + s * dur, a + s * dur + 0.55)); }
    const k = reach * (1 - back_);
    for (let i = 0; i < 3; i++) out[i] = lerp(out[i], c[i], k);
    out[2] += 0.07 * Math.sin(Math.PI * reach) * (1 - back_) + 0.09 * Math.sin(Math.PI * back_);
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    sun.value = v / LOOP;
    const k = TURNS.findIndex((a) => v >= a && v < a + DUR);
    const done = TURNS.filter((a) => v >= a + DUR).length;
    const shut = EASE.smooth(between(v, CLOSE, CLOSE + DUR)) - EASE.smooth(between(v, OPEN, OPEN + DUR));
    const closing = v >= CLOSE && v < OPEN + DUR, fresh = v >= (CLOSE + DUR + OPEN) / 2;   // swapped while shut
    let L0 = pic.L[done % 4], R0 = pic.R[done % 4], p = 0, curl = 1, leaf = false;
    if (fresh) { L0 = pic.L[0]; R0 = pic.R[0]; }
    if (k >= 0) { leaf = true; p = EASE.smooth(between(v, TURNS[k], TURNS[k] + DUR)); L0 = pic.L[k]; R0 = pic.R[k + 1];
      front.material.uniforms.map.value = pic.R[k]; back.material.uniforms.map.value = pic.L[k + 1]; }
    if (closing) { leaf = true; p = shut; curl = 0.45; front.material.uniforms.map.value = fresh ? pic.R[0] : pic.R[3]; back.material.uniforms.map.value = pic.cover; }
    left.material.uniforms.map.value = L0; right.material.uniforms.map.value = R0;
    front.visible = back.visible = leaf;
    right.visible = !closing; stackR.visible = !closing || p < 0.04; shadeR.visible = !closing || p < 0.5;
    back.material.uniforms.uDim.value = closing ? 0.12 : 0.22;
    if (leaf) bend(u, geo, p, curl);
    const slide = leaf ? p * 1.6 - 0.2 : -1;
    front.material.uniforms.uShine.value = leaf ? 1.3 - slide : -1; back.material.uniforms.uShine.value = slide;
    const sweep = -0.4 + 2.2 * between(v, 0.3, 1.7);
    left.material.uniforms.uShine.value = -1; right.material.uniforms.uShine.value = leaf ? -1 : sweep;
    // the hand
    const at = [rest[0], rest[1] + 0.004 * Math.sin((v / LOOP) * Math.PI * 4), rest[2]];
    for (const a of TURNS) carry(v, a, DUR, 0, 0.5, 1, at);
    carry(v, CLOSE, DUR, 0, 0.68, 0.45, at);
    carry(v, OPEN, DUR, 1, 0.22, 0.45, at);
    h.pose(h.pinch(0.012 * u));
    h.place({ at: spot(at), by: 'pinch', fingers: dir(-0.72, 0.66, -0.2), palm: dir(-0.25, -0.1, -0.95), elbow: spot([at[0] * 0.72 + 0.43, at[1] * 0.4 - 0.45, 0.2]) });
  } };
}
export const SCENES = { 'q-magazine-pages': make };
