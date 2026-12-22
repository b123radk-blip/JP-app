// Pieces of the mini golf scene (q-difficult.js): a tiny easy lane, a big absurd course (loop, windmill, steep hill with a
// little hole on top), the balls and the putter. Sizes in u; x from the word's right edge, y from the ground.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, lathe, pillow, tube } from './toy-people-kit.js';

export const R = 0.043;                                          // ball radius
export const DECK = 0.085;                                       // the lanes' playing height
export const Z = 0.13;                                           // the line the balls roll on
export const LOOP_X = 0.74, LOOP_R = 0.17, MILL_X = 0.97, HUB_Y = DECK + 0.38, BLADE = 0.31;
export const CUP = { easy: 0.235, hard: 1.31 };
export const TOP_Y = 0.8;                                       // the hill's top

// side profiles: the surface the ball rolls on, left to right, each with a cup cut into it
const EASY = [[0.11, DECK], [0.15, DECK], [0.155, DECK - 0.072], [0.275, DECK - 0.072], [0.28, DECK], [0.43, DECK]];
export const HILL = [[1.03, DECK], [1.08, 0.115], [1.12, 0.22], [1.16, 0.44], [1.19, 0.64], [1.22, 0.76], [1.255, TOP_Y]];
const HARD = [[0.5, DECK], ...HILL, [1.26, TOP_Y], [1.263, TOP_Y - 0.07], [1.357, TOP_Y - 0.07], [1.36, TOP_Y],
  [1.385, TOP_Y - 0.005], [1.418, 0.66], [1.432, 0.4], [1.435, 0.05]];

const GRASS = 0x4fc25a, EARTH = 0x2f8f4e, WOOD = 0xf0c27a, WHITE = 0xfffaf0, RED = 0xe8433c, DARK = 0x10261c;

function land(profile, cupX, cupW, cupY) {
  const s = new THREE.Shape(), first = profile[0], last = profile[profile.length - 1];
  s.moveTo(first[0], 0.005);
  for (const [x, y] of profile) s.lineTo(x, y);
  s.lineTo(last[0], 0.005); s.closePath();
  return [
    [G.slab(s, 0.13, 0.12).translate(0, 0, Z - 0.015), EARTH],
    [tube(profile.map(([x, y]) => [x, y - 0.012, Z + 0.052]), 0.013, 160), GRASS],
    [G.capsule(0.017, last[0] - first[0] - 0.03, 0, 0, 0, Math.PI / 2).translate((first[0] + last[0]) / 2, 0.018, Z + 0.055), WOOD],
    [pillow(cupW, 0.06, 0.02, 0.25).translate(cupX, cupY - 0.028, Z - 0.05), DARK],
  ];
}

// a pin with a waving pennant standing behind a cup
const pin = (x, y, h, color) => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.06, -0.005, 0.12, -0.045); s.quadraticCurveTo(0.06, -0.06, 0, -0.085); s.closePath();
  return [
    [G.cyl(0.008, 0.008, h, x, y + h / 2 - 0.05, Z - 0.035), WHITE], [ball(0.015, x, y + h - 0.05, Z - 0.035), 0xffd23f],
    [G.slab(s, 0.012, 0.3).translate(x + 0.005, y + h - 0.065, Z - 0.035), color],
  ];
};

export function course(u) {
  const list = [...land(EASY, CUP.easy, 0.125, DECK), ...land(HARD, CUP.hard, 0.095, TOP_Y), ...pin(CUP.easy - 0.04, DECK, 0.23, RED), ...pin(CUP.hard + 0.02, TOP_Y, 0.25, RED)];
  // the loop the loop: a red ring with white studs, just behind the ball
  list.push([G.torus(LOOP_R, 0.021).translate(LOOP_X, DECK + LOOP_R - 0.012, Z - 0.035), RED]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    list.push([ball(0.009, LOOP_X + LOOP_R * Math.cos(a), DECK + LOOP_R - 0.012 + LOOP_R * Math.sin(a), Z - 0.012), WHITE]);
  }
  // the windmill's tower, behind the lane, with a round roof, a door and a window
  list.push(
    [lathe([[0, 0], [0.105, 0], [0.072, 0.43], [0, 0.43]]).translate(MILL_X, 0.02, Z - 0.17), WHITE],
    [lathe([[0, 0], [0.098, 0], [0.085, 0.035], [0.05, 0.085], [0, 0.13]]).translate(MILL_X, 0.445, Z - 0.17), RED],
    [pillow(0.06, 0.1, 0.02, 0.5).translate(MILL_X, DECK + 0.045, Z - 0.075), 0x8a5a34],
    [G.cyl(0.02, 0.02, 0.09, MILL_X, HUB_Y, Z - 0.05, Math.PI / 2), 0x8a5a34],
  );
  return still(u, list, 'course', { glow: 0.32 });
}

// four sails about the hub (turn the mesh about z)
export function sails(u) {
  const list = [[ball(0.03, 0, 0, 0.012), 0xffd23f]];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    list.push([pillow(0.072, BLADE - 0.06, 0.02, 0.3).translate(0, BLADE / 2 + 0.03, 0).rotateZ(a), 0xffc63a]);
    list.push([pillow(0.016, BLADE, 0.026, 0.6).translate(0, BLADE / 2, 0.002).rotateZ(a), 0x8a5a34]);
  }
  const m = still(u, list, 'sails', { glow: 0.3 });
  m.userData.flies = true;
  return m;
}

export function golfBall(u, color = 0xffffff) {
  const m = still(u, [[ball(R, 0, 0, 0, 1, 1, 1, 28), color]], 'golf-ball', { glow: 0.55, roughness: 0.35 });
  m.userData.flies = true;
  return m;
}

// one unit long hanging along -y from the grip (stretch it to the ball); the head is a separate mesh so it keeps its shape
export function putter(u) {
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009 * u, 0.009 * u, 1, 10).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: 0xd8dde6, emissive: 0xd8dde6, emissiveIntensity: 0.3, roughness: 0.3 }));
  shaft.name = 'putter'; shaft.frustumCulled = false;
  const head = still(u, [[pillow(0.04, 0.042, 0.08, 0.5), 0x8fa0b8]], 'putter-head', { glow: 0.3, roughness: 0.3 });
  return { shaft, head };
}
