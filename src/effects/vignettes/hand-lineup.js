// The realistic hands for review (pieces/real-hand.js). page 1: poses, palm and back; 2: holds (a coin, bars of three sizes,
// a rope of cloth); 3: resting on a table, pointing down, from the side; 4: chopsticks; 5: writing; 6: moves (hand-moves.js) and parts (scene-kit.js). `turn` turns them all (degrees).
import * as THREE from 'three';
import { realHand } from '../pieces/real-hand.js';
import { places } from './helpers.js';
import { kitLineup } from './kit-lineup.js';

function make(ctx, spec, stage) {
  if (spec.page === 6) return kitLineup(ctx, spec, stage);
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), page = spec.page ?? 1, turn = (spec.turn ?? 0) * Math.PI / 180;
  const put = (x, y, o, pose, by, fingers, palm, more = {}) => {
    const g = new THREE.Group(); g.position.copy(L(x, y, 0)); g.rotation.y = turn; group.add(g); const h = realHand(u, { size: 0.36, arm: 0.3, ...o }); g.add(h.group); h.pose(typeof pose === 'function' ? pose(h) : pose).place({ by, fingers, palm, ...more }); return { g, h };
  };
  const thing = (g, geo, color, at) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.2 })); m.position.copy(at); g.add(m); return m; };
  if (page === 1) ['relaxed', 'open', 'flat', 'rest', 'fist', 'point', 'thumb', 'relaxed'].forEach((p, i) => put(0.3 + (i % 4) * 0.42, i < 4 ? 0.85 : 0.25, { side: i === 7 ? 'L' : 'R', skin: ['light', 'warm', 'tan', 'brown', 'light', 'deep', 'warm', 'light'][i] }, p, 'palm', [0, 1, 0], [0, 0, i === 3 || i === 7 ? -1 : 1]));
  else if (page === 2) {
    for (const [i, gap] of [[0, 0.012], [1, 0.07]]) { const { g, h } = put(0.3 + i * 0.42, 0.85, {}, (k) => k.pinch(gap * u), 'pinch', [-0.8, -0.3, 0.2], [0, -0.5, 1]); const c = thing(g, new THREE.CylinderGeometry(0.05 * u, 0.05 * u, gap * u, 40), 0xd8a83a, h.point('pinch')); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), h.point('index').sub(h.point('thumb')).normalize()); }
    [0.012, 0.035, 0.07].forEach((r, i) => { const { g, h } = put(0.3 + i * 0.5, 0.25, { side: i === 1 ? 'L' : 'R' }, (k) => k.grip(r * u), 'grip', [0, 0, -1], [i === 1 ? 1 : -1, 0, 0]); const c = thing(g, new THREE.CapsuleGeometry(r * u, 0.4 * u, 8, 32), [0x2f6f55, 0x8a5a34, 0xb8c4cc][i], h.point('grip')); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), h.along()); });
    put(1.2, 0.85, { cuff: 0xf2f2ee }, (k) => k.grip(0.02 * u), 'grip', [0, 1, 0], [0, 0, 1]);
  } else if (page === 4) {                                        // chopsticks: closed, on a thing, wide open; the left hand
    [[0, 'R', 0.3, 0.8], [0.12, 'R', 0.95, 0.8], [0.2, 'R', 0.3, 0.2], [0.12, 'L', 1.2, 0.2]].forEach(([gap, side, x, y]) => {
      const g = new THREE.Group(), w = side === 'L' ? -1 : 1; g.position.copy(L(x, y, 0)); g.rotation.y = turn; group.add(g); const h = realHand(u, { side, size: 0.36, arm: 0.3 }); g.add(h.group);
      h.pose(h.sticks(gap * h.K)).placeSticks({ along: [-0.85 * w, -0.45, 0.25], up: [0, 1, 0.2], elbow: [0.8 * u * w, -0.1 * u, 0.1 * u] });
      for (const i of [0, 1]) { const { from, to } = h.stick(i), m = thing(g, new THREE.CylinderGeometry(0.0025 * u, 0.0055 * u, from.distanceTo(to), 20), 0x7a1f1a, from.clone().lerp(to, 0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); }
    });
  } else if (page === 5) {                                        // a pen in the writing grip, right and left
    thing(group, new THREE.BoxGeometry(1.5 * u, 0.02 * u, 0.7 * u), 0xf4efe2, L(0.75, 0.29, 0)).rotation.y = turn;
    for (const [side, x] of [['R', 0.35], ['L', 1.1]]) {
      const g = new THREE.Group(), w = side === 'L' ? -1 : 1; g.position.copy(L(x, 0.3, 0)); g.rotation.y = turn; group.add(g); const h = realHand(u, { side, size: 0.4, arm: 0.4 }); g.add(h.group);
      h.pose(h.pen()).placePen({ fingers: [-0.75 * w, 0, -0.65], elbow: [0.75 * u * w, 0.12 * u, 0.6 * u] });
      const { from, to } = h.penLine(), m = thing(g, new THREE.CylinderGeometry(0.0096 * u, 0.0096 * u, from.distanceTo(to) * 0.9, 24), 0x1f3a6a, from.clone().lerp(to, 0.45)), q = to.clone().sub(from).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q);
      thing(g, new THREE.CylinderGeometry(0.0015 * u, 0.0096 * u, from.distanceTo(to) * 0.1, 24), 0xd8b050, from.clone().lerp(to, 0.95)).quaternion.copy(m.quaternion);
    }
  } else {
    thing(group, new THREE.BoxGeometry(1.5 * u, 0.04 * u, 0.7 * u), 0x6b4428, L(0.75, 0.28, 0));
    put(0.3, 0.3, { side: 'L', cuff: 0xf2f2ee, sleeve: 0x88a8cc }, 'rest', 'palm', [0.2, 0, -1], [0, -1, 0], { at: [0, 0.028 * u, 0.1 * u] });
    put(0.8, 0.3, { cuff: 0xf2f2ee, sleeve: 0x88a8cc }, 'rest', 'palm', [-0.2, 0, -1], [0, -1, 0], { at: [0, 0.028 * u, 0.1 * u] });
    put(1.2, 0.32, {}, 'point', 'index', [-0.4, -0.7, -0.4], [-0.2, -0.5, 0.6], {});
  }
  return { group, step() {} };
}
export const SCENES = { 'hand-lineup': make };
