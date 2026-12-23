// Props for ポスト: the old round Japanese pillar postbox, the letter and the wet street corner. All lengths x u.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { still } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { glow, shadow, rbox } from './scene-kit.js';

export const R = 0.162, SLOT_Y = 0.6, TOP = 0.93;           // body radius, slot height and cap top above the foot
export const floorY = (z) => 0.066 - z * 0.19;              // the pavement leans toward the viewer

const lathe = (u, pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * u, y * u)), 56), mat);
// a curved slab hugging the round body: radii r0..r1, half angle a, from y up h (front = +z)
function arc(u, r0, r1, a, y, h, mat, off = 0, bevel = 0.004) {
  const s = new THREE.Shape(), m = -Math.PI / 2 + off;
  s.absarc(0, 0, r1 * u, m - a, m + a, false); s.absarc(0, 0, r0 * u, m + a, m - a, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: (h - 2 * bevel) * u, bevelSize: bevel * u, bevelThickness: bevel * u, bevelSegments: 3, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); g.translate(0, (y + bevel) * u, 0);
  return new THREE.Mesh(g, mat);
}

export function postbox(u) {
  const box = new THREE.Group(); box.name = 'postbox';
  const red = new THREE.MeshPhysicalMaterial({ color: 0xc8101a, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0x3a0004 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const dark = new THREE.MeshBasicMaterial({ color: 0x050203 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a262, roughness: 0.3, metalness: 0.55 });
  const add = (m, name) => { m.name = name; box.add(m); return m; };
  add(lathe(u, [[0, 0], [0.2, 0], [0.212, 0.012], [0.212, 0.04], [0.2, 0.052], [0.185, 0.056], [0.182, 0.09], [0.17, 0.102], [0, 0.102]], black), 'foot');
  add(lathe(u, [[0.168, 0.1], [0.178, 0.112], [0.178, 0.135], [R, 0.15], [R, 0.69], [0.174, 0.7], [0.174, 0.716], [0.158, 0.728], [0.158, 0.748], [0.2, 0.756], [0.212, 0.77], [0.212, 0.792], [0.2, 0.806], [0.188, 0.81], [0.182, 0.832], [0.162, 0.862], [0.128, 0.888], [0.086, 0.904], [0.038, 0.912], [0.034, 0.92], [0.026, 0.932], [0.012, 0.938], [0, 0.939]], red), 'body');
  add(arc(u, R - 0.006, R + 0.016, 0.7, SLOT_Y - 0.058, 0.116, red), 'slot-frame');
  add(arc(u, R, R + 0.0235, 0.57, SLOT_Y - 0.029, 0.058, dark, 0, 0.001), 'slot');
  add(arc(u, R - 0.006, R + 0.062, 0.68, SLOT_Y + 0.052, 0.024, red, 0, 0.007), 'hood');
  add(arc(u, R - 0.006, R + 0.007, 0.56, 0.172, 0.27, dark, 0, 0.001), 'door-gap');
  add(arc(u, R - 0.006, R + 0.012, 0.52, 0.182, 0.25, red), 'door');
  const extras = [0.215, 0.38].map((y) => [G.capsule(0.009, 0.026, -Math.sin(0.55) * (R + 0.01), y, Math.cos(0.55) * (R + 0.01)), 0xa80c16]);
  const kx = Math.sin(0.27) * (R + 0.013), kz = Math.cos(0.27) * (R + 0.013);
  const key = add(new THREE.Group(), 'keyhole'); key.position.set(kx * u, 0.31 * u, kz * u); key.rotation.y = 0.27;
  key.add(new THREE.Mesh(G.cyl(0.022 * u, 0.022 * u, 0.008 * u, 0, 0, 0, Math.PI / 2, 0, 0, 24), brass));
  const hole = still(u, [[G.sphere(0.0065, 0, 0.004, 0.0055, 1, 1, 0.3), 0x0a0605], [G.capsule(0.0035, 0.011, 0, -0.005, 0.0055), 0x0a0605]], 'hole'); key.add(hole);
  // worn paint: rusty chips with a pale edge
  [[-0.85, 0.2, 0.9], [0.95, 0.47, 0.6], [0.62, 0.69, 0.55]].forEach(([a, y, s], i) => {
    for (let k = 0; k < 6; k++) extras.push([G.sphere(0.011 * s * (0.5 + rand(i, k)), (rand(i, k + 9) - 0.5) * 0.018 * s, y + (rand(i, k + 17) - 0.5) * 0.04 * s, R - 0.0004, 1, 0.8, 0.12).rotateY(a), k < 4 ? 0x5c2318 : 0x9a5a48]);
  });
  add(still(u, extras, 'worn'), 'worn-and-hinges');
  // raindrops: beads that sit, a few that run down
  const water = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.5, emissive: 0x555a66 });
  const N = 46, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0062 * u, 10, 8), water, N); drops.name = 'drops'; box.add(drops);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const run = (t, LOOP) => {
    for (let i = 0; i < N; i++) {
      const runs = i < 9, a = (rand(i, 1) - 0.5) * 2.7;
      let y = 0.16 + rand(i, 2) * 0.55, s = 0.45 + rand(i, 3) * 0.7, tall = 1.15;
      if (runs) { const f = (t / LOOP * (1 + (i % 2)) + rand(i, 4)) % 1; y = 0.69 - 0.52 * f * f; s = 0.95 * Math.min(1, f * 8, (1 - f) * 8); tall = 1.3 + 1.6 * f; }
      if (Math.abs(y - SLOT_Y) < 0.08 && Math.abs(a) < 0.7) s = 0;
      const r = (Math.abs(a) < 0.52 && y > 0.18 && y < 0.43 ? R + 0.012 : R) + 0.001;
      p.set(Math.sin(a) * r * u, y * u, Math.cos(a) * r * u); q.setFromAxisAngle(sc.set(0, 1, 0), a); sc.set(s, s * tall, s * 0.6);
      drops.setMatrixAt(i, M.compose(p, q, sc));
    }
    drops.instanceMatrix.needsUpdate = true;
  };
  return { group: box, run, water };
}

// the envelope: its leading edge at the origin, it runs back along +x, front (stamp) up
export function letter(u) {
  const g = new THREE.Group(); g.name = 'letter';
  const paper = new THREE.MeshStandardMaterial({ color: 0xf4e9cd, roughness: 0.75, emissive: 0x4a4232 });
  const m = new THREE.Mesh(rbox(0.19 * u,0.012 * u,0.13 * u,0.005 * u), paper); m.position.x = 0.095 * u; m.name = 'envelope'; g.add(m);
  g.add(still(u, [[rbox(0.038, 0.003, 0.046, 0.001).translate(0.042, 0.0066, -0.033), 0xfffaf0], [rbox(0.028, 0.003, 0.036, 0.001).translate(0.042, 0.0078, -0.033), 0xd2222c],
    [G.tube([[0.006, -0.0062, -0.06], [0.095, -0.0062, 0.008], [0.184, -0.0062, -0.06]], 0.0016), 0xb9a882]], 'stamp-and-flap', { glow: 0.25 }));
  return g;
}

export function street(u) {
  const g = new THREE.Group(); g.name = 'street';
  const tilt = Math.atan(0.19);
  const ground = new THREE.Group(); ground.position.y = floorY(0) * u; ground.rotation.x = tilt; g.add(ground);
  const wet = new THREE.MeshStandardMaterial({ color: 0x2b303c, roughness: 0.22, metalness: 0.45 });
  const base = new THREE.Mesh(rbox(1.24 * u,0.03 * u,0.74 * u,0.012 * u), wet); base.position.set(0.82 * u, -0.017 * u, -0.02 * u); base.name = 'pavement'; ground.add(base);
  const seams = []; for (let i = 0; i < 4; i++) seams.push([G.capsule(0.0022, 1.18, 0.82, -0.001, -0.28 + i * 0.19, Math.PI / 2), 0x14161d]);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) seams.push([G.tube([[0.3 + i * 0.3 + (j % 2) * 0.14, -0.001, -0.37 + j * 0.19], [0.3 + i * 0.3 + (j % 2) * 0.14, -0.001, -0.18 + j * 0.19]], 0.0022), 0x14161d]);
  ground.add(still(u, seams, 'seams'));
  const sheen = (color, x, z, w, h, k) => { const s = glow(u, { color, w, h }); s.position.set(x * u, 0.004 * u, z * u); s.rotation.x = -Math.PI / 2; s.set(k); ground.add(s); return s; };
  const reds = sheen(0xff2a22, 0.66, 0.2, 0.34, 0.5, 0.75); sheen(0xffb45a, 1.12, 0.1, 0.22, 0.7, 0.7);
  const sh = shadow(u, { w: 0.56, d: 0.3 }); sh.position.set(0.66 * u, 0.005 * u, 0); sh.set(0.8); ground.add(sh);
  // low stone wall
  const stones = [], tone = [0x6d6f74, 0x7d7b76, 0x5f636b, 0x86827a];
  for (let row = 0; row < 3; row++) for (let x = 0.36 - (row % 2) * 0.05, i = 0; x < 1.36; i++) {
    const w = 0.13 + rand(row, i) * 0.09, x0 = Math.max(0.36, x), x1 = Math.min(1.38, x + w);
    if (x1 - x0 > 0.03) stones.push([rbox(x1 - x0 - 0.008,0.1,0.1,0.028).translate((x0 + x1) / 2, 0.17 + row * 0.103, -0.35 + rand(i, row + 5) * 0.012), tone[Math.floor(rand(row + 2, i) * 4)]]);
    x += w;
  }
  for (let i = 0; i < 4; i++) stones.push([rbox(0.252,0.05,0.13,0.016).translate(0.487 + i * 0.255, 0.485, -0.35), 0x9a968c]);
  stones.push([rbox(1.02,0.34,0.06,0.01).translate(0.87, 0.28, -0.37), 0x34353a]);
  g.add(still(u, stones, 'wall'));
  // ivy spilling over it
  const leaf = new THREE.Shape(); leaf.moveTo(0, -0.026); leaf.bezierCurveTo(0.016, -0.014, 0.03, 0, 0.018, 0.012); leaf.quadraticCurveTo(0.01, 0.01, 0, 0.026); leaf.quadraticCurveTo(-0.01, 0.01, -0.018, 0.012); leaf.bezierCurveTo(-0.03, 0, -0.016, -0.014, 0, -0.026);
  const geo = new THREE.ShapeGeometry(leaf, 6); geo.scale(u, u, u);
  const ivy = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.4, side: THREE.DoubleSide, emissive: 0x08170a }), 230); ivy.name = 'ivy';
  const M = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const greens = [0x2f5d34, 0x3f7240, 0x24492b, 0x588548];
  for (let i = 0; i < 230; i++) {
    const clump = i % 5, cx = [0.42, 0.52, 0.9, 1.0, 1.27][clump], low = [0.2, 0.34, 0.4, 0.3, 0.17][clump], h = rand(i, 1) ** 1.6;
    const y = 0.52 - h * (0.52 - low), x = cx + (rand(i, 2) - 0.5) * 0.16 * (1 - h * 0.6);
    p.set(x * u, y * u, (-0.277 + rand(i, 3) * 0.025) * u); q.setFromEuler(e.set((rand(i, 4) - 0.6) * 0.8, (rand(i, 5) - 0.5) * 0.9, (rand(i, 6) - 0.5) * 1.8));
    s.setScalar(0.7 + rand(i, 7) * 0.7); ivy.setMatrixAt(i, M.compose(p, q, s)); ivy.setColorAt(i, c.setHex(greens[i % 4]));
  }
  g.add(ivy);
  // the lamp on its post
  const post = still(u, [[G.cyl(0.011, 0.016, 0.9, 1.29, 0.55, -0.25, 0, 0, 0, 16), 0x17181c], [G.cyl(0.028, 0.034, 0.05, 1.29, 0.14, -0.25, 0, 0, 0, 20), 0x17181c],
    [G.lathe([[0, 0.075], [0.02, 0.07], [0.075, 0.025], [0.078, 0.012], [0, 0.012]], 1.29, 1.07, -0.25), 0x17181c], [G.cyl(0.036, 0.026, 0.012, 1.29, 0.985, -0.25, 0, 0, 0, 20), 0x17181c]], 'lamp-post');
  g.add(post);
  const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.047 * u, 0.033 * u, 0.09 * u, 20), new THREE.MeshBasicMaterial({ color: 0xffd694 })); bulb.position.set(1.29 * u, 1.035 * u, -0.25 * u); bulb.name = 'lamp-glass'; g.add(bulb);
  const halo = glow(u, { color: 0xffbd6a, w: 0.55, h: 0.55 }); halo.position.set(1.29 * u, 1.035 * u, -0.18 * u); halo.set(0.7); g.add(halo);
  const splash = many([[G.sphere(0.008 * u), 0xe8f0ff]], 22, 0.8); splash.userData.flies = true; g.add(splash);
  return { group: g, halo, reds, splash };
}
