// letters: a thick bundle of flat paper sheets resting on y = 0, its length along x (0.148u) and depth along z
// (0.101u), the stack 0.048u high: five cream slabs one on another with a thin grey line at each paper edge showing on
// the front and back faces, a red band 0.012u wide wrapping round the stack over its top face and down its front and
// back edges, and the top slab turned 8 degrees so its edge steps out past the slab under it. One draw call.
// Every number below is in u (the kanji's height); L() only turns one into world units.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const PAPER = 0xf3ead6, EDGE = 0x9c968a, RED = 0xd03040;

export default function build(u, opts = {}) {
  const L = (x) => x * u, SHEET = 0.148, DEEP = 0.101, T = 0.0076, GAP = 0.0025;   // five slabs of 0.0076 and four gaps
  const BAND = 0.012, BX = 0.0, OFF = 0.0025, H = 5 * (T + GAP);                   // the stack is H tall, band at x 0
  const parts = [], Y = 0;                                                       // the sheets rest on y = 0

  // 1. the four sheets underneath: a little smaller than the top one, so the top sheet's edge steps out over them;
  //    a thin grey line along the top of each, front and back, is the paper edge showing between the sheets
  for (let i = 0; i < 4; i++) {
    const y = L(Y + T / 2 + i * (T + GAP));
    parts.push([G.box(L(SHEET - 0.008), L(T), L(DEEP - 0.008), 0, y, 0), PAPER]);
    parts.push([G.box(L(SHEET - 0.008), L(0.0014), L(0.0012), 0, y + L(T / 2), L(DEEP / 2 - 0.004)), EDGE]);
    parts.push([G.box(L(SHEET - 0.008), L(0.0014), L(0.0012), 0, y + L(T / 2), -L(DEEP / 2 - 0.004)), EDGE]);
  }
  // 2. the top sheet, turned 8 degrees about the vertical axis against the one under it
  const yTop = L(Y + T / 2 + 4 * (T + GAP)), rot = 8 * Math.PI / 180;
  parts.push([G.box(L(SHEET), L(T), L(DEEP), 0, yTop, 0).rotateY(rot), PAPER]);
  parts.push([G.box(L(SHEET), L(0.0014), L(0.0012), 0, yTop + L(T / 2), L(DEEP / 2)).rotateY(rot), EDGE]);

  // 3. the red band tied round the bundle at x 0: a strip along the top face and the same strip down the front and back
  //    edges to the ground, each standing OFF out of the paper, so the band reads as a ribbon round the stack
  const yTopFace = L(Y + H), yMid = L((Y + H) / 2), zEdge = L(DEEP / 2 + OFF / 2);
  parts.push([G.box(L(BAND), L(OFF), L(DEEP), L(BX), yTopFace + L(OFF / 2), 0), RED]);
  parts.push([G.box(L(BAND), L(Y + H), L(OFF), L(BX), yMid, zEdge), RED]);
  parts.push([G.box(L(BAND), L(Y + H), L(OFF), L(BX), yMid, -zEdge), RED]);

  return solidProp(parts, 0.1, { roughness: 0.85 });
}