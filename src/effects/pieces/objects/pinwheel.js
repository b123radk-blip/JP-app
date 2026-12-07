// pinwheel: a garden pinwheel on a long stick, front view (+z): the wooden stick runs straight up from the
// origin; at its top a group named 'blades' (turn it about z to spin the head) holds a red round hub, four flat
// trapezoid slabs 90 degrees apart (up/down red #d03040, left/right yellow #f0c040) reaching 0.15 from the hub's
// middle, and a thin white ring 0.012 wide round the hub's edge on its +z face. A short spindle runs through the
// hub along z (as on a real pinwheel) to give the head its 0.1u depth. 2 draw calls, 0.30 x 0.81 x 0.1 u.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

const STICK = 0xc89a60, RED = 0xd03040, YELL = 0xf0c040, WHITE = 0xf4f0e8, PIN = 0xe8e0d0;

export default function build(u, opts = {}) {
  const g = new THREE.Group();
  const stick = solidProp([[G.cyl(0.02 * u, 0.02 * u, 0.66 * u, 0, 0.33 * u, 0), STICK]], undefined, { roughness: 0.85 });
  stick.name = 'stick';
  g.add(stick);
  const blades = new THREE.Group();
  blades.name = 'blades';
  blades.position.set(0, 0.66 * u, 0);
  // one trapezoid blade: inner end 0.04 wide at r 0.03 (inside the hub's rim), outer edge cut straight across
  // 0.09 wide at r 0.15, 0.02 thick lying in the x-y plane facing +z
  const shape = S.poly([[-0.02 * u, 0.03 * u], [0.02 * u, 0.03 * u], [0.045 * u, 0.15 * u], [-0.045 * u, 0.15 * u]], 0);
  const blade = () => G.slab(shape, 0.02 * u, 0);
  const head = [
    [G.cyl(0.045 * u, 0.045 * u, 0.03 * u).rotateX(Math.PI / 2), RED],
    [blade().rotateZ(0), RED], [blade().rotateZ(Math.PI), RED],
    [blade().rotateZ(Math.PI / 2), YELL], [blade().rotateZ(-Math.PI / 2), YELL],
    [G.torus(0.039 * u, 0.006 * u, Math.PI * 2, 0, 0, 0.015 * u), WHITE],
    [G.cyl(0.011 * u, 0.011 * u, 0.1 * u).rotateX(Math.PI / 2), PIN],
  ];
  const mesh = solidProp(head, undefined, { roughness: 0.35 });
  blades.add(mesh);
  g.add(blades);
  return g;
}