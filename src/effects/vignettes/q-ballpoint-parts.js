// Props of q-ballpoint: a big clear-blue ball-point pen (ball, refill, spring, button, clip) and a writing slope.
import * as THREE from 'three';
import { still, lathe } from './toy-people-kit.js';
import { mat, rbox } from './scene-kit.js';

export const INK = 0x1c36c4;
const std = (color, roughness, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const mesh = (name, geo, m) => { const o = new THREE.Mesh(geo, m); o.name = name; return o; };
const lat = (pts, seg = 40) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg);
const cyl = (r, y0, y1, seg = 24, open = false) => new THREE.CylinderGeometry(r, r, y1 - y0, seg, 1, open).translate(0, (y0 + y1) / 2, 0);

// The pen stands on its ball at the origin, axis +y; every length x u (the inner group is scaled).
export function ballpoint(u) {
  const root = new THREE.Group(), pen = new THREE.Group(); pen.name = 'pen'; pen.scale.set(1.35 * u, u, 1.35 * u); root.name = 'penroot'; root.add(pen);
  const chrome = std(0xd6dde6, 0.2, 0.55, { emissive: 0x2a2e36 }), steel = std(0xeef2f8, 0.12, 0.5, { emissive: 0x3a404c });
  const ink = std(INK, 0.25, 0.1, { emissive: 0x0a1650 });
  // refill: everything that moves with the button
  const refill = new THREE.Group(); refill.name = 'refill'; pen.add(refill);
  const ball = new THREE.Group(); ball.name = 'ball'; ball.position.y = 0.017; refill.add(ball);
  ball.add(mesh('bead', new THREE.SphereGeometry(0.018, 32, 24), steel));
  const smear = mesh('smear', new THREE.SphereGeometry(0.0173, 24, 12, 0, 1.5, 0.9, 1.2), ink); ball.add(smear);
  refill.add(mesh('tipcone', lat([[0.0105, 0.024], [0.013, 0.032], [0.0125, 0.045], [0.018, 0.085], [0.017, 0.09]]), chrome));
  refill.add(mesh('inktube', cyl(0.019, 0.085, 0.665, 24, true), std(0xdfeaff, 0.15, 0, { transparent: true, opacity: 0.35, depthWrite: false })));
  const column = mesh('ink', new THREE.CylinderGeometry(0.0155, 0.0155, 1, 20).translate(0, 0.5, 0), ink); column.position.y = 0.09; refill.add(column);
  refill.add(mesh('collar', lat([[0.015, 0.268], [0.033, 0.27], [0.033, 0.286], [0.015, 0.288]]), chrome));
  // spring: a steel helix from the nose (0.172) up to the collar
  const pts = [], turns = 7, len = 0.19;
  for (let i = 0; i <= turns * 20; i++) { const k = i / (turns * 20), a = k * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 0.031, k * len, Math.sin(a) * 0.031)); }
  const spring = mesh('spring', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 20, 0.0048, 8), steel); spring.position.y = 0.172; pen.add(spring);
  // nose cone, grip rings, top collar, clip
  pen.add(mesh('nose', lat([[0.019, 0.07], [0.022, 0.071], [0.03, 0.095], [0.046, 0.16], [0.05, 0.172], [0.05, 0.19], [0.047, 0.196]]), chrome));
  pen.add(still(1, [
    [lathe([[0.047, 0.42], [0.052, 0.424], [0.052, 0.452], [0.047, 0.456]]), 0xd6dde6],
    [lathe([[0.047, 0.72], [0.052, 0.724], [0.052, 0.77], [0.04, 0.785], [0.027, 0.788], [0, 0.788]]), 0xd6dde6],
  ], 'rings', { glow: 0.25 }));
  const clip = new THREE.Group(); clip.name = 'clip'; pen.add(clip);
  clip.add(mesh('cliparm', rbox(0.022, 0.25, 0.012, 0.005).translate(0, 0.625, 0.068), chrome));
  clip.add(mesh('clipfoot', rbox(0.026, 0.03, 0.034, 0.008).translate(0, 0.745, 0.058), chrome));
  clip.add(mesh('clipknob', new THREE.SphereGeometry(0.015, 20, 14).translate(0, 0.505, 0.066), chrome));
  const button = mesh('button', lat([[0, 0.76], [0.027, 0.762], [0.027, 0.862], [0.022, 0.874], [0, 0.877]]), chrome); pen.add(button);
  // clear blue barrel over it all, with two standing highlights
  const barrel = new THREE.MeshPhysicalMaterial({ color: 0x3f86f0, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.36, depthWrite: false, emissive: 0x0c3280 });
  const shell = mesh('barrel', lat([[0.046, 0.19], [0.048, 0.21], [0.049, 0.45], [0.048, 0.71], [0.046, 0.725]]), barrel); shell.renderOrder = 3; pen.add(shell);
  const shine = new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.55, depthWrite: false });
  const lines = [[-0.55, 0.006], [0.75, 0.0025]].map(([a, w]) => mesh('shine', rbox(w, 0.48, 0.002, 0.001).translate(0, 0.46, 0.0495).rotateY(a), shine));
  for (const l of lines) { l.renderOrder = 4; root.add(l); l.scale.set(1.35 * u, u, 1.35 * u); }
  return {
    root, spin: pen, lines,
    // out 0..1: tip out; press 0..1: button pushed; level: top of the ink; roll: the ball's turn
    set(out, press, level, roll) {
      const o = 0.078 * (1 - out); refill.position.y = o;
      column.scale.y = level - 0.09;
      spring.scale.y = (0.27 + o - 0.172) / len;
      button.position.y = -0.045 * press - 0.022 * Math.min(1, Math.max(0, out));
      ball.rotation.set(roll, 0, roll * 0.6);
    },
  };
}

// the writing slope: origin at the paper's lower middle, +x right, -z up the paper, +y out of it
export function slope(u, a) {
  const g = new THREE.Group(); g.name = 'slope';
  const top = new THREE.Group(); top.rotation.x = a; g.add(top);
  const leather = mesh('pad', rbox(1.12 * u, 0.04 * u, 0.62 * u, 0.012 * u).translate(0, -0.024 * u, -0.28 * u), std(0x3a1f18, 0.6));
  const paper = mesh('paper', rbox(1.0 * u, 0.008 * u, 0.53 * u, 0.003 * u).translate(0, -0.004 * u, -0.28 * u), std(0xf2ead8, 0.85, 0, { emissive: 0x2c281e }));
  const lip = mesh('lip', rbox(1.12 * u, 0.03 * u, 0.026 * u, 0.01 * u).translate(0, -0.002 * u, 0.025 * u), mat.wood(u, 0x7a4524, { along: 'x' }));
  top.add(leather, paper, lip);
  const tri = new THREE.Shape(); tri.moveTo(-0.03, -0.01); tri.lineTo(0.6 * Math.cos(a), -0.01); tri.lineTo(0.6 * Math.cos(a), 0.6 * Math.sin(a) - 0.05); tri.lineTo(-0.03, -0.01);
  const side = new THREE.ExtrudeGeometry(tri, { depth: 0.04, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }).rotateY(Math.PI / 2).scale(u, u, u);
  const wood = mat.wood(u, 0x6a3a1e, { along: 'z' });
  for (const x of [-0.55, 0.5]) { const w = mesh('wedge', side, wood); w.position.set(x * u, -0.03 * u, 0); g.add(w); }
  return { group: g, top };
}

// the blue line: a ribbon along the signature, drawn in by draw range. pts in (s, r) on the paper
export function inkLine(u, pts) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([s, r]) => new THREE.Vector3(s, 0, -r)), false, 'centripetal');
  const N = 600, P = curve.getSpacedPoints(N), ribbon = (w, lift, off) => {
    const pos = [], nor = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = curve.getTangentAt(i / N), sx = t.z, sz = -t.x;
      for (const e of [-1, 1]) { pos.push((P[i].x + sx * (e * w + off)) * u, lift * u, (P[i].z + sz * (e * w + off)) * u); nor.push(0, 1, 0); }
      if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    return geo;
  };
  const group = new THREE.Group(); group.name = 'line';
  const blue = new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.18, clearcoat: 1, emissive: 0x0b1a6a, transparent: true, side: THREE.DoubleSide });
  const gloss = new THREE.MeshBasicMaterial({ color: 0x8fb0ff, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const a = mesh('ink', ribbon(0.0092, 0.0025, 0), blue), b = mesh('gloss', ribbon(0.0017, 0.004, 0.003), gloss);
  const dot = mesh('dot', new THREE.CircleGeometry(0.0095 * u, 20).rotateX(-Math.PI / 2).translate(P[0].x * u, 0.0027 * u, P[0].z * u), blue);
  group.add(a, b, dot);
  return {
    group, at: (k) => curve.getPointAt(Math.min(1, Math.max(0, k))),
    set(k, fade) {
      const n = Math.round(k * N) * 6; a.geometry.setDrawRange(0, n); b.geometry.setDrawRange(0, n);
      group.visible = k > 0 && fade > 0.01; blue.opacity = fade; gloss.opacity = 0.75 * fade;
    },
  };
}
