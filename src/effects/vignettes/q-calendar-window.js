// カレンダー calendar (w1039220): a big spiral-bound wall calendar beside a kitchen window. Winter (snow peaks; snow
// outside) 0..1.3, the page turns over the spiral; spring (cherry trees; blossom) 2.15..3.65; summer (beach; hot sun,
// green tree) 4.5..6.0; autumn (maple; leaves fly) 6.85..9.1, the longest; then the pages fall back together by 10.
// The red ring sits on a new day on every page.
import * as THREE from 'three';
import { acts, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { shadow } from './scene-kit.js';
import { page, view, printed, kitchen, binding } from './q-calendar-window-parts.js';

const LOOP = 10, CAL = { x: 0.53, top: 0.9, w: 0.6, h: 0.76 }, WIN = { x: 1.13, y: 0.6, w: 0.37, h: 0.54 };
const TURNS = [1.3, 3.65, 6.0], TURN = 0.85, FALL = 9.1;
const NX = 14, NY = 26;

function sheet(u, map) {
  const geo = new THREE.PlaneGeometry(CAL.w * u, CAL.h * u, NX, NY), group = new THREE.Group(); group.name = 'sheet';
  const front = new THREE.Mesh(geo, printed(map)), back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.95, side: THREE.BackSide, emissive: 0xc9c3b4, emissiveIntensity: 0.45 }));
  front.name = 'sheet-front'; back.name = 'sheet-back'; front.frustumCulled = back.frustumCulled = false; group.add(front, back);
  // p: 0 hanging in front .. 1 turned over behind. The bottom right corner leads and the paper rolls as it goes.
  const bend = (p, rank) => {
    const pos = geo.attributes.position, ds = (CAL.h * u) / NY;
    const base = Math.PI * 2 * EASE.smooth(between(p, 0.08, 1)), arch = Math.sin(Math.PI * Math.min(1, p * 1.05));
    for (let i = 0; i <= NX; i++) {
      const xn = i / NX; let y = 0, z = 0;
      for (let j = 0; j <= NY; j++) {
        const s = j / NY, th = base + arch * s * s * (0.5 + 1.9 * xn) * (1 - 0.55 * between(p, 0.4, 0.9));
        if (j) { y -= Math.cos(th) * ds; z += Math.sin(th) * ds; }
        const zz = z < 0 ? z * 0.04 : z, edge = (p > 0.5 ? -0.004 - rank * 0.001 : 0.001 + rank * 0.0035) * u;
        pos.setXYZ(j * (NX + 1) + i, (xn - 0.5) * CAL.w * u, y > 0 ? y * 0.34 : y, zz + edge);
      }
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  return { group, bend };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = kitchen(u, WIN); room.position.copy(L(0, 0, 0)); group.add(room);
  const bind = binding(u, CAL); bind.position.copy(L(0, 0, 0)); group.add(bind);
  const soft = shadow(u, { w: CAL.w * 1.12, d: CAL.h * 1.08 }); soft.rotation.x = Math.PI / 2; soft.position.copy(L(CAL.x + 0.035, CAL.top - CAL.h / 2 - 0.03, -0.097)); group.add(soft); soft.set(0.55, 0);
  const sheets = [0, 1, 2, 3].map((s) => { const q = sheet(u, page(s)); q.group.position.copy(L(CAL.x, CAL.top, 0)); group.add(q.group); return q; });

  const views = [0, 1, 2, 3].map((s) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w * u, WIN.h * u), new THREE.MeshBasicMaterial({ map: view(s), transparent: true, depthWrite: false }));
    m.name = `view${s}`; m.position.copy(L(WIN.x, WIN.y, -0.099 + s * 0.0008)); m.renderOrder = s + 1; group.add(m); return m;
  });
  const leafShape = new THREE.Shape(); [[0, 1], [0.25, 0.35], [0.9, 0.4], [0.45, -0.1], [0.6, -0.7], [0, -0.35], [-0.6, -0.7], [-0.45, -0.1], [-0.9, 0.4], [-0.25, 0.35]].forEach(([x, y], i) => (i ? leafShape.lineTo(x * 0.024 * u, y * 0.024 * u) : leafShape.moveTo(x * 0.024 * u, y * 0.024 * u)));
  const falls = [
    many([[G.sphere(0.0085 * u), 0xffffff]], 34, 0.9), many([[G.sphere(0.013 * u, 0, 0, 0, 1, 0.65, 0.2), 0xf77fae]], 22, 0.6),
    null, many([[new THREE.ShapeGeometry(leafShape), 0xd8321c]], 14, 0.7),
  ];
  falls.forEach((d, s) => { if (d) { d.name = `fall${s}`; d.renderOrder = 8; d.userData.flies = true; group.add(d); } });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    sheets.forEach((q, i) => {
      let p = 0;
      if (i < 3) p = between(v, TURNS[i], TURNS[i] + TURN) * (1 - EASE.smooth(between(v, FALL + (2 - i) * 0.08, FALL + (2 - i) * 0.08 + 0.7)));
      q.group.visible = p < 0.985; if (q.group.visible) q.bend(p, 3 - i);
    });
    // Season weights: the window changes as each page goes over, and runs back to winter as they fall.
    const k = TURNS.map((at) => EASE.smooth(between(v, at + 0.1, at + TURN))), home = EASE.smooth(between(v, FALL + 0.15, FALL + 0.85));
    const show = [1, k[0], k[1], k[2] * (1 - home)];
    show[1] *= 1 - home; show[2] *= 1 - home;
    views.forEach((m, s) => { m.material.opacity = show[s]; m.visible = show[s] > 0.01; });
    const weight = [(1 - k[0]) + home * k[0], k[0] * (1 - k[1]) * (1 - home), 0, k[2] * (1 - home)];
    falls.forEach((d, s) => {
      if (!d) return;
      for (let i = 0; i < d.count; i++) {
        const laps = s === 3 ? 3 + (i % 3) : 2 + (i % 3), f = (rand(i, s + 1) + (v / LOOP) * laps) % 1;
        const drift = s === 3 ? (rand(i, 20) + (v / LOOP) * (4 + (i % 2))) % 1 : rand(i, 20) + Math.sin(f * 6 + i) * 0.04 - (s === 1 ? f * 0.2 - 0.1 : 0);
        const x = Math.min(0.95, Math.max(0.05, drift)), y = s === 3 ? 0.9 - f * 0.8 + Math.sin(f * 14 + i) * 0.04 : 0.96 - f * 0.92;
        const edge = Math.min(1, f * 8, (1 - f) * 8, s === 3 ? Math.min(drift, 1 - drift) * 9 : 1);
        const p = L(WIN.x + (x - 0.5) * WIN.w, WIN.y + (y - 0.5) * WIN.h, -0.088);
        d.set(i, p.x, p.y, p.z, Math.max(0.001, weight[s] * edge), s ? f * 9 + i : 0);
      }
      d.commit(); d.visible = weight[s] > 0.02;
    });
  } };
}
export const SCENES = { 'q-calendar-window': make };
