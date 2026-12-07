// car-lo: low-detail small family car, side view, front at +x, resting on y = 0 (same brief as car.js, task 122).
// Three draw calls: body (red rounded side-profile slab: low long lower body, cabin set back on top, grey bumper
// strips at each end), glass & lights (two pale-blue side windows on both sides with body-coloured pillars, windscreen
// on its slope, pale rear glass, yellow headlight at the nose, red tail lenses on a dark rear panel), running gear
// (four big black tyres with grey hubs, over half hidden by the body, resting the car on y = 0).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function carLo(u, opts = {}) {
  const L = (x) => x * u;
  const RED = 0xd0362c, GLASS = 0xcfeaf7, GREY = 0x9aa0a8, DARK = 0x3a3a40, HEAD = 0xffd95c, TAIL = 0xff2a1a;
  // body: side profile, front at +x. Lower body from y 0.15, bonnet at 0.46, windscreen up to the roof at 0.79
  // set back between x 0.12 and -0.55, rear screen down to the boot at -0.88. 8 points, corners rounded by 0.05.
  const body = G.slab(S.poly([
    [L(1.02), L(0.15)], [L(1.113), L(0.40)], [L(0.48), L(0.46)], [L(0.12), L(0.79)],
    [L(-0.55), L(0.79)], [L(-0.88), L(0.47)], [L(-1.113), L(0.44)], [L(-1.02), L(0.15)],
  ], L(0.05)), L(0.84), 0.2);
  // bumpers: grey strips standing a little proud of the nose and the rear at bumper height
  const bumper = (x) => G.box(L(0.05), L(0.08), L(0.88), L(x), L(0.19), 0);
  // windows: a pale-blue slab on each side of the cabin; the pillars between and around are the body showing through
  const win = (pts) => [G.slab(S.poly(pts.map(([x, y]) => [L(x), L(y)]), L(0.015)), L(0.02), 0.3).translate(0, 0, L(0.428)), GLASS];
  const sideWins = P.mirror([
    win([[0.0, 0.50], [0.32, 0.50], [0.08, 0.735], [0.0, 0.735]]),      // front door window, sloped front edge
    win([[-0.52, 0.50], [-0.12, 0.50], [-0.12, 0.735], [-0.34, 0.735]]), // rear window, sloped rear edge
  ], 'z');
  const windscreen = G.box(L(0.44), L(0.03), L(0.66), L(0.308), L(0.634), 0, 2.40); // on the bonnet-to-roof slope
  const rearGlass = G.box(L(0.34), L(0.03), L(0.42), L(-0.725), L(0.625), 0, 0.77); // on the boot-to-roof slope
  // lamps: yellow headlight spheres at the nose; at the back a dark light panel standing proud of the rear with two
  // big red lenses on it, so a red light reads at the back end against the red body
  const grille = G.box(L(0.06), L(0.07), L(0.44), L(1.075), L(0.30), 0);   // a dark strip between the headlights
  const tailPanel = G.box(L(0.09), L(0.14), L(0.80), L(-1.075), L(0.33), 0);
  const tailLens = (z) => G.box(L(0.04), L(0.10), L(0.20), L(-1.135), L(0.33), L(z));
  const headlights = [G.sphere(L(0.055), L(1.09), L(0.33), L(0.30)), G.sphere(L(0.055), L(1.09), L(0.33), L(-0.30))];
  // wheels: tyres r 0.167 (0.42 of the height across), centres at y 0.167 so the body hides over half of each
  const wheels = [];
  for (const x of [0.70, -0.70]) for (const z of [0.44, -0.44]) wheels.push(...P.wheel(L(0.167), L(0.07), L(x), L(0.167), L(z)));
  return new THREE.Group().add(
    solidProp([[body, RED], [bumper(1.075), GREY], [bumper(-1.08), GREY]]),
    solidProp([...sideWins, [windscreen, GLASS], [rearGlass, GLASS], [grille, DARK], [tailPanel, DARK],
      [tailLens(0.26), TAIL], [tailLens(-0.26), TAIL], [headlights[0], HEAD], [headlights[1], HEAD]]),
    solidProp(wheels)
  );
}