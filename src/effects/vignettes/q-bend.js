// 曲がる (magaru): a reed stands straight (0-0.9), a gust sweeps past (0.9-1.75),
// the reed bows into a deep C-curve (1.5-2.6), holds it while two leaves shake loose (2.6-3.6),
// whips back upright with a slight overshoot (3.3-4.2), settles (4.2-5.4) and rests (5.4-6.5).
import * as THREE from 'three';
import { acts, timeline, lerp, tremble, inOut } from './timeline.js';
import { between } from './helpers.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';

function bendScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), loop = 6.5;
  const B0 = new THREE.Vector3(stage.box.maxX + 0.36 * u, stage.box.minY, 0.06 * u);
  const DIR = new THREE.Vector3(0.82, 0, 0.57).normalize();
  const L = 0.80 * u, TH = 1.4, N = 9;
  const RY = Math.atan2(-DIR.z, DIR.x);                       // Euler ry that lays the bow's plane right-and-toward-the-learner
  const arc = (s, k) => {                                      // point on the arc at arc-length s, and its tangent angle
    if (Math.abs(k) < 1e-4) return { p: new THREE.Vector3(B0.x, B0.y + s, B0.z), phi: 0 };
    const R = L / (TH * k), phi = k * TH * s / L;
    return { p: B0.clone().addScaledVector(new THREE.Vector3(0, 1, 0), R * Math.sin(phi)).addScaledVector(DIR, R * (1 - Math.cos(phi))), phi };
  };
  const stem = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([B0.clone(), new THREE.Vector3(B0.x, B0.y + L, B0.z)]), 4, 0.045 * u, 10), solid(0x6aa832));
  stem.name = 'reed'; group.add(stem);
  const leaves = many([[G.box(0.14 * u, 0.04 * u, 0.012 * u, 0, 0, 0), 0x86c34a]], 5);
  leaves.name = 'reedLeaves'; leaves.userData.flies = true; group.add(leaves);
  const tip = mesh(merge([G.box(0.24 * u, 0.06 * u, 0.02 * u, 0, 0, 0), G.box(0.20 * u, 0.06 * u, 0.02 * u, 0.10 * u, 0.06 * u, 0)]), solid(0x86c34a));
  tip.name = 'reedTip'; tip.userData.flies = true; group.add(tip);
  const gust = many([[G.box(0.30 * u, 0.012 * u, 0.012 * u, 0, 0, 0), 0xe8f4ff]], 3);
  gust.name = 'gust'; gust.userData.flies = true; group.add(gust);
  const loose = many([[G.box(0.14 * u, 0.04 * u, 0.012 * u, 0, 0, 0), 0x9ccf55]], 2);
  loose.name = 'leaves'; loose.userData.flies = true; group.add(loose);
  const BIN = new THREE.Vector3(DIR.z, 0, -DIR.x);             // across the bow's plane, for alternating leaf sides
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { bow: [1.5, 1.1, 'out'], whip: [3.45, 0.85, 'back'] });
    const k = v < 1.5 ? 0.008 * Math.sin(v * 2.1)
      : v < 2.6 ? lerp(0, 1, T.bow)
      : v < 3.3 ? 1 + 0.012 * tremble(v, 3.0)
      : v < 4.3 ? lerp(1, 0, T.whip)
      : 0.012 * (1 - between(v, 4.3, 5.4)) * Math.sin(v * 6);
    { const pts = []; for (let i = 0; i <= 16; i++) pts.push(arc(i / 16 * L, k).p); const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.045 * u, 10); stem.geometry.dispose(); stem.geometry = geo; }
    const fracs = [0.45, 0.58, 0.70, 0.82, 0.92];
    for (let i = 0; i < 5; i++) { const { p, phi } = arc(fracs[i] * L, k); const side = i % 2 ? 1 : -1;
      leaves.set(i, p.x + BIN.x * 0.04 * u * side, p.y, p.z + BIN.z * 0.04 * u * side, 1, -phi, RY); }
    leaves.commit();
    const end = arc(L, k);
    tip.position.copy(end.p); tip.rotation.set(0, RY, -end.phi);
    const g = inOut(v, 0.9, 0.8, 1.7, 0.15);
    for (let i = 0; i < 3; i++) gust.set(i, stage.box.maxX + lerp(0.02, 1.05, between(v, 0.9 + 0.12 * i, 1.6 + 0.12 * i)) * u,
      [0.30, 0.52, 0.74][i] * u, (0.16 + 0.02 * i) * u, g);
    gust.commit();
    for (let i = 0; i < 2; i++) { const q = between(v, 2.7 + 0.12 * i, 3.5 + 0.15 * i);
      loose.set(i, end.p.x + (0.18 + 0.08 * i) * u * q, end.p.y - 0.43 * u * q * q + 0.06 * u * Math.sin(Math.PI * q),
        end.p.z + 0.11 * u * q, q <= 0 || q >= 1 ? 0 : 1 - 0.6 * q); }
    loose.commit();
  } };
}
export const SCENES = { 'q-bend': bendScene };
