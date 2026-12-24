// Props for 正しい: the workbench, the grey box with its lid and brass works, the three wires, the cutters, six lamps,
// the hanging work lamp, the sweat drop and the little ballerina stage. Unit space (u = 1) inside.
import * as THREE from 'three';
import { still, ball, ring, tube, lathe } from './toy-people-kit.js';
import { rbox, solid, mat, glow } from './scene-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bx = (w, h, d, x, y, z, r = 0.01) => rbox(w, h, d, r, 2).translate(x, y, z);
const cyl = (r1, r2, h, x, y, z, seg = 24) => new THREE.CylinderGeometry(r1, r2, h, seg).translate(x, y, z);
const gear = (r, x, y, z) => {
  const s = new THREE.Shape(), n = 14;
  for (let i = 0; i <= n * 4; i++) { const a = (i / (n * 4)) * Math.PI * 2, q = (i % 4) < 2 ? r : r * 0.83; s[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); }
  s.holes.push(new THREE.Path().absarc(0, 0, r * 0.28, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1, curveSegments: 12 }).translate(x, y, z);
};

export function bench(u) {
  const g = new THREE.Group(); g.name = 'bench';
  g.add(solid(u, mat.wood(u, 0x6a4a30), 'bench-top', bx(1.12, 0.05, 0.46, 0, -0.025, 0, 0.012)));
  g.add(solid(u, mat.wood(u, 0x422c1c, { along: 'y' }), 'bench-legs', bx(0.06, 0.15, 0.06, -0.49, -0.12, 0.16), bx(0.06, 0.15, 0.06, 0.49, -0.12, 0.16), bx(0.94, 0.04, 0.03, 0, -0.085, 0.17)));
  return g;
}
// the box: origin on the bench at its middle; 0.72 wide, 0.2 high, 0.24 deep
export function casing(u) {
  const steel = 0x8f969e, dk = 0x50565e, inside = 0x2a2e34, list = [
    [bx(0.72, 0.19, 0.025, 0, 0.1, 0.11), steel], [bx(0.72, 0.19, 0.025, 0, 0.1, -0.11), dk], [bx(0.025, 0.19, 0.22, -0.348, 0.1, 0), steel], [bx(0.025, 0.19, 0.22, 0.348, 0.1, 0), steel],
    [bx(0.7, 0.03, 0.22, 0, 0.02, 0), inside], [bx(0.73, 0.018, 0.03, 0, 0.197, 0.11, 0.006), 0xb8bfc7], [bx(0.68, 0.012, 0.19, 0, 0.14, 0, 0.004), inside]];
  for (const x of [-0.325, -0.11, 0.11, 0.325]) for (const y of [0.04, 0.155]) list.push([ball(0.01, x, y, 0.124, 1, 1, 0.5), 0xd6dbe0]);
  const brass = 0xd8a640, pale = 0xf0cc74;
  for (const [r, x, z] of [[0.048, -0.27, 0.0], [0.03, -0.205, 0.035], [0.042, 0.245, -0.01], [0.028, 0.305, 0.035]]) list.push([gear(r, x, 0.17, z - 0.006), brass], [cyl(0.007, 0.007, 0.04, x, 0.165, z), pale]);
  for (const x of [-0.11, 0.13]) list.push([cyl(0.028, 0.028, 0.07, 0, 0, 0).rotateZ(Math.PI / 2).translate(x, 0.172, -0.04), 0xb86a34], [cyl(0.031, 0.031, 0.012, 0, 0, 0).rotateZ(Math.PI / 2).translate(x - 0.036, 0.172, -0.04), pale], [cyl(0.031, 0.031, 0.012, 0, 0, 0).rotateZ(Math.PI / 2).translate(x + 0.036, 0.172, -0.04), pale]);
  for (let i = 0; i < 9; i++) list.push([cyl(0.01, 0.01, 0.022, -0.16 + i * 0.04, 0.158, 0.075, 16), pale]);
  list.push([tube([[-0.3, 0.155, -0.06], [-0.1, 0.17, 0.02], [0.05, 0.16, -0.06], [0.3, 0.165, -0.05]], 0.005), brass]);
  return still(u, list, 'casing', { glow: 0.28, roughness: 0.4 });
}
// the lid, hinged on its lower edge (origin), standing up
export function lid(u) {
  const list = [[bx(0.72, 0.26, 0.018, 0, 0.132, 0), 0x6c737c], [bx(0.66, 0.2, 0.008, 0, 0.135, 0.01, 0.004), 0x848c96], [cyl(0.011, 0.011, 0.66, 0, 0, 0).rotateZ(Math.PI / 2), 0xc4cad0]];
  for (const x of [-0.3, 0.3]) for (const y of [0.055, 0.215]) list.push([ball(0.01, x, y, 0.015, 1, 1, 0.5), 0xd6dbe0]);
  return still(u, list, 'lid', { glow: 0.16, roughness: 0.45 });
}
const curve = (a, c, b) => {
  const over = (p, k, lift) => V(p.x + (c.x - p.x) * k, p.y + (c.y - p.y) * lift, p.z + (c.z - p.z) * k);
  return (p) => [p, over(p, -0.03, 0.45), over(p, 0.22, 0.82), over(p, 0.58, 0.985), c];
};
// wires that are never cut: all one mesh
export function wholeWires(u, wires) {
  const list = [];
  for (const { a, c, b, color } of wires) {
    const pts = curve(a, c, b);
    list.push([tube([...pts(a), ...pts(b).reverse().slice(1)].map((p) => p.toArray()), 0.024, 72), color], [ball(0.031, ...a.toArray()), 0x33373d], [ball(0.031, ...b.toArray()), 0x33373d]);
  }
  return still(u, list, 'wires', { glow: 0.5, roughness: 0.35 });
}
// a thick wire from a to b over the top point c (all Vector3 in unit space), as two halves that can part at the top
export function wire(u, a, c, b, color, name) {
  const points = curve(a, c, b);
  const half = (p, tag) => {
    const g = new THREE.Group(); g.name = `${name}-${tag}`; g.position.copy(p).multiplyScalar(u);
    const pts = points(p).map((q) => q.clone().sub(p).toArray());
    g.add(still(u, [[tube(pts, 0.024, 36), color], [ball(0.031, ...pts[0]), 0x33373d]], `${name}-${tag}-skin`, { glow: 0.5, roughness: 0.35 }));
    const end = V(...pts[4]), dir = end.clone().sub(V(...pts[3])).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
    const core = still(u, [[cyl(0.012, 0.012, 0.03, 0, 0, 0, 12), 0xf0a050], [ball(0.0245, 0, -0.014, 0, 1, 0.25, 1), color]], `${name}-core`, { glow: 0.55 });
    core.position.copy(end).addScaledVector(dir, 0.012).multiplyScalar(u); core.quaternion.copy(q); core.visible = false; g.add(core);
    return { g, core };
  };
  const one = half(a, 'back'), two = half(b, 'front'), g = new THREE.Group(); g.name = name; g.add(one.g, two.g);
  return { group: g, back: one, front: two };
}
// side cutters: pivot at the origin, jaws up (the cut at y 0.055), red-gripped handles down
export function cutters(u) {
  const g = new THREE.Group(); g.name = 'cutters';
  const half = (s) => {
    const jaw = new THREE.Shape(); jaw.moveTo(0, -0.02); jaw.lineTo(s * 0.028, -0.01); jaw.quadraticCurveTo(s * 0.046, 0.05, s * 0.012, 0.11); jaw.quadraticCurveTo(s * 0.004, 0.108, s * 0.004, 0.09); jaw.lineTo(s * 0.001, 0.02); jaw.lineTo(0, -0.02);
    const h = new THREE.Group(); h.name = s > 0 ? 'blade-r' : 'blade-l';
    h.add(still(u, [[new THREE.ExtrudeGeometry(jaw, { depth: 0.016, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }).translate(0, 0, s > 0 ? -0.001 : -0.015), 0xc9d0d8],
      [tube([[0, 0, 0], [-s * 0.02, -0.04, 0], [-s * 0.033, -0.09, 0]], 0.011), 0x8c949e],
      [tube([[-s * 0.026, -0.065, 0], [-s * 0.038, -0.11, 0], [-s * 0.036, -0.165, 0], [-s * 0.028, -0.19, 0]], 0.0165), 0xe8b020], [ball(0.0165, -s * 0.028, -0.19, 0), 0xe8b020], ...(s < 0 ? [[cyl(0.014, 0.014, 0.044, 0, 0, 0).rotateX(Math.PI / 2), 0xe8ecf0]] : [])], 'cutter-half', { glow: 0.35, roughness: 0.35 }));
    g.add(h); return h;
  };
  const l = half(-1), r = half(1);
  return { group: g, open(k) { l.rotation.z = k; r.rotation.z = -k; } };
}
// six round lamps in a row: the bar, the glass domes (instanced, coloured each frame) and a halo for each
export function lamps(u, xs, y, z, foot) {
  const g = new THREE.Group(); g.name = 'lamps';
  const list = [[bx(xs[5] - xs[0] + 0.14, 0.06, 0.04, (xs[0] + xs[5]) / 2, y, z - 0.028, 0.015), 0x3a3f46]];
  for (const x of xs) list.push([ring(0.042, 0.008, 0, 0, 0).rotateX(Math.PI / 2).translate(x, y, z), 0xb9c0c8]);
  for (const x of [xs[0] - 0.07, xs[5] + 0.07]) list.push([cyl(0.011, 0.011, y - foot, x, (y + foot) / 2, z - 0.028, 10), 0x3a3f46]);
  g.add(still(u, list, 'lamp-bar', { glow: 0.2, roughness: 0.4 }));
  const domes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.038 * u, 24, 16).scale(1, 1, 0.7), new THREE.MeshBasicMaterial({ color: 0xffffff }), 6);
  domes.name = 'domes'; const m = new THREE.Matrix4(); xs.forEach((x, i) => { domes.setMatrixAt(i, m.makeTranslation(x * u, y * u, z * u)); domes.setColorAt(i, new THREE.Color(0x222222)); }); g.add(domes);
  const halo = glow(u, { color: 0x50ff80, w: xs[5] - xs[0] + 0.24, h: 0.19, power: 1.4 }); halo.position.set((xs[0] + xs[5]) / 2 * u, y * u, (z + 0.035) * u); g.add(halo);
  return { group: g, set(i, color) { domes.setColorAt(i, color); domes.instanceColor.needsUpdate = true; }, halo(k) { halo.set(k); } };
}
export function workLamp(u) {
  const g = still(u, [[lathe([[0.02, 0.09], [0.05, 0.08], [0.13, 0], [0.138, -0.008], [0.12, -0.004]]), 0x2f4a42], [cyl(0.006, 0.006, 0.09, 0, 0.13, 0, 10), 0x222428], [ball(0.035, 0, 0.012, 0), 0xfff2c8]], 'work-lamp', { glow: 0.45, roughness: 0.4 });
  g.material.side = THREE.DoubleSide; return g;
}
export function drop(u) {
  return still(u, [[lathe([[0.001, -0.02], [0.012, -0.015], [0.016, -0.002], [0.01, 0.012], [0.001, 0.032]], 1, 20), 0xbfe4ff], [ball(0.004, -0.006, -0.004, 0.014), 0xffffff]], 'sweat', { glow: 0.7, roughness: 0.15 });
}
// a round stage with golden bells and a dancer; returns { group, turn(a), bells }
export function ballerina(u) {
  const g = new THREE.Group(); g.name = 'music-box';
  const gold = 0xf2bc40, skin = 0xf6cdb0, pink = 0xf58fb4;
  g.add(still(u, [[cyl(0.008, 0.01, 0.3, 0, -0.17, 0), 0x8a6a28], [lathe([[0.001, -0.03], [0.095, -0.03], [0.105, -0.015], [0.095, 0], [0.001, 0]]), gold], [ring(0.1, 0.006, 0, -0.015, 0), 0xfff0b0], [lathe([[0.001, 0], [0.07, 0], [0.066, 0.008], [0.001, 0.008]]), 0x9a2f50]], 'stage', { glow: 0.45, roughness: 0.35 }));
  const top = new THREE.Group(); top.name = 'turntable'; g.add(top);
  const list = [[tube([[0, 0.008, 0], [0.002, 0.05, 0.002], [0, 0.095, 0]], 0.009), skin], [tube([[0.008, 0.095, 0], [0.045, 0.085, 0.01], [0.075, 0.06, 0.015]], 0.008), skin], [ball(0.012, 0, 0.012, 0.004, 0.8, 1.2, 0.9), pink],
    [lathe([[0.001, 0.095], [0.062, 0.088], [0.066, 0.094], [0.02, 0.112], [0.001, 0.112]]), 0xffc2d8], [lathe([[0.018, 0.1], [0.015, 0.125], [0.024, 0.15], [0.012, 0.167], [0.001, 0.168]]), pink],
    [ball(0.027, 0, 0.196, 0), skin], [ball(0.029, 0, 0.205, -0.006, 1, 0.9, 1), 0x5a3018], [ball(0.014, 0, 0.234, -0.012), 0x5a3018]];
  for (const s of [-1, 1]) list.push([tube([[s * 0.018, 0.155, 0], [s * 0.052, 0.19, 0.004], [s * 0.038, 0.245, 0.006], [s * 0.012, 0.262, 0.006]], 0.006), skin], [ball(0.0032, s * 0.009, 0.196, 0.026), 0x2a1810]);
  top.add(still(u, list, 'dancer', { glow: 0.45 }));
  const bells = [-1, 1].map((s) => { const b = new THREE.Group(); b.name = `bell-${s}`; b.position.set(s * 0.14 * u, 0.09 * u, 0);
    b.add(still(u, [[lathe([[0.042, -0.06], [0.034, -0.052], [0.026, -0.02], [0.015, -0.005], [0.001, 0]], 1, 28), gold], [ball(0.012, 0, -0.06, 0), 0xfff0b0], [ring(0.009, 0.004, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.008, 0), gold], [tube([[0, 0.014, 0], [-s * 0.03, 0.045, 0], [-s * 0.065, -0.02, 0], [-s * 0.055, -0.09, 0]], 0.005), gold]], 'bell', { glow: 0.45, roughness: 0.3 })); g.add(b); return b; });
  return { group: g, top, bells };
}
