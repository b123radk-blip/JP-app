// umbrella: open upright, canopy up, resting on the J-hook handle; opts.closed 0..1 furls it shut around the shaft.
// Three draw calls: canopy (8 wedges, red / cream alternating), dark parts (shaft, tip, 8 ribs ending in rim points),
// gold accent (hooked handle + end ball, tip ball). Closed: the panels furl down around the shaft (a furl'd umbrella
// is genuinely narrow) and lean it 30 degrees, resting on the hook's end ball, so it still reads standing.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const c = Math.max(0, Math.min(1, opts.closed ?? 0));
  const lerp = (a, b) => a + (b - a) * c;
  // dome parameters: thetaMax sweeps the panel from the top to the rim, R its radius, H the sphere's y scale
  const thetaMax = lerp(1.35, 2.55), R = lerp(0.265, 0.09), H = lerp(0.22, 0.15);
  const rimY = lerp(0.278, 0.145), apexY = rimY + H * (1 - Math.cos(thetaMax)), yc = rimY - H * Math.cos(thetaMax);
  const dark = 0x2b2f36, gold = 0xe0a52c;
  // canopy: 8 wedges of a squashed sphere, alternating red and cream, seam at phi = i * pi/4
  const canopy = [];
  for (let i = 0; i < 8; i++) {
    const g = new THREE.SphereGeometry(1, 6, 6, (i * Math.PI) / 4, Math.PI / 4, 0, thetaMax).scale(L(R), L(H), L(R)).translate(0, L(yc), 0);
    canopy.push([g, i % 2 ? 0xf2ede1 : 0xd63a2f]);
  }
  // ribs: over the canopy surface, ending past the rim in a drooping point; direction at phi = (-cos, sin)
  const ribs = [];
  for (let i = 0; i < 8; i++) {
    const phi = (i * Math.PI) / 4, dx = -Math.cos(phi), dz = Math.sin(phi);
    const r2 = R * Math.sin(thetaMax), t1 = thetaMax * 0.55;
    const r1 = R * 1.03 * Math.sin(t1), y1 = yc + H * Math.cos(t1) + 0.004;
    ribs.push(G.poly([[0, L(apexY + 0.003), 0], [L(dx * r1), L(y1), L(dz * r1)], [L(dx * (r2 + 0.015)), L(rimY - 0.016), L(dz * (r2 + 0.015))]], L(0.0065)));
  }
  // shaft + tip
  const shaft = G.cyl(L(0.007), L(0.007), L(0.33), 0, L(0.275), 0);
  const tip = G.cone(L(0.009), L(0.04), 0, L(0.46), 0);
  // J-hook handle: down the shaft, curling up towards +x, a fat gold tube a child can see
  const hook = G.tube([[0, L(0.135), 0], [0, L(0.05), 0], [L(0.006), L(0.022), 0], [L(0.03), L(0.011), 0], [L(0.055), L(0.032), 0], [L(0.058), L(0.078), 0]], L(0.011), false, 24);
  const endBall = G.sphere(L(0.016), L(0.058), L(0.084), 0);
  const topBall = G.sphere(L(0.011), 0, L(0.472), 0);
  const group = new THREE.Group().add(
    solidProp(canopy),
    solidProp([[shaft, dark], [tip, dark], ...ribs.map((g) => [g, dark])]),
    solidProp([[hook, gold], [endBall, gold], [topBall, gold]])
  );
  // closed: the furl'd umbrella is genuinely narrow, so lean it 55 degrees across the view (resting on its hook)
  // and turn it a quarter turn, keeping it inside the object's size box in every state
  if (c > 0) {
    group.quaternion.setFromAxisAngle(new THREE.Vector3(-Math.SQRT1_2, 0, Math.SQRT1_2), 0.9599 * c);
    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    group.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  }
  // the lean lives inside: the object a scene gets has its own place and turn at zero, so setting them loses nothing
  return new THREE.Group().add(group);
}