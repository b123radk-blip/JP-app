// pinwheel: a garden pinwheel on a long stick, front view (+z). The wooden stick runs straight up from the origin;
// at its top a group named 'blades' (turn it about z to spin the head), pushed a little out in front of the stick so
// the head reads clear of the stick from every side, holds: a red round hub, four folded paper blades 90 degrees
// apart reaching 0.18 from the hub's middle (up/down red #e63a4a, left/right yellow #ffd040), each blade tilted
// about its own long axis the same way round so the head cups like a real folded pinwheel (this is what tells it
// apart from a windmill toy's flat sails), and a thick white ring round the hub's edge on its +z face. A pale
// spindle runs through the hub along z to give the head its depth. 2 draw calls, about 0.36 x 0.84 x 0.09 u.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const STICK = 0xc89a60, RED = 0xe63a4a, HUB = 0xc8202f, YELL = 0xffd040, WHITE = 0xf8f6f0, PIN = 0xe8e0d0;
const HEAD_Z = 0.026, TILT = 0.5;

// one folded paper blade: a leaning paddle in the x-y plane, narrow where it meets the hub and wide and swept at
// the tip (the tip leans one way, so the four blades make a swirl rather than a flat cross)
function blade(u) {
  const s = new THREE.Shape();
  s.moveTo(-0.019 * u, 0.04 * u);
  s.lineTo(0.021 * u, 0.04 * u);
  s.quadraticCurveTo(0.064 * u, 0.085 * u, 0.062 * u, 0.142 * u);
  s.quadraticCurveTo(0.06 * u, 0.176 * u, 0.022 * u, 0.174 * u);
  s.quadraticCurveTo(-0.03 * u, 0.172 * u, -0.048 * u, 0.126 * u);
  s.quadraticCurveTo(-0.056 * u, 0.078 * u, -0.019 * u, 0.04 * u);
  return G.slab(s, 0.026 * u, 0.12, { curveSegments: 10 });
}

export default function build(u, opts = {}) {
  const g = new THREE.Group();
  const stick = solidProp([[G.cyl(0.02 * u, 0.02 * u, 0.66 * u, 0, 0.33 * u, 0), STICK]], undefined, { roughness: 0.85 });
  stick.name = 'stick';
  g.add(stick);
  const blades = new THREE.Group();
  blades.name = 'blades';
  blades.position.set(0, 0.66 * u, HEAD_Z * u);
  // fold each blade about its own long axis first, then swing it round to its place, so all four fold the same way
  // round the hub: a cupped pinwheel head, not a flat windmill cross
  const part = (a, c) => [blade(u).rotateY(TILT).rotateZ(a), c];
  const head = [
    [G.cyl(0.05 * u, 0.05 * u, 0.036 * u).rotateX(Math.PI / 2), HUB],
    part(0, RED), part(Math.PI, RED), part(Math.PI / 2, YELL), part(-Math.PI / 2, YELL),
    [G.torus(0.044 * u, 0.011 * u, Math.PI * 2, 0, 0, 0.022 * u), WHITE],
    [G.cyl(0.012 * u, 0.012 * u, 0.09 * u).rotateX(Math.PI / 2), PIN],
  ];
  blades.add(solidProp(head, undefined, { roughness: 0.35 }));
  g.add(blades);
  return g;
}