// kettle: a stovetop kettle at its real size (about 0.11 x 0.115 x 0.085 u), seen from the side, spout toward +x:
// a squat round enamel-red body on a dark foot, a silver tapered spout rising out of the front shoulder, a dark
// arched handle over the top and a silver lid with a gold knob. opts.steam: 1 adds white wisps rising from the
// spout tip (its own draw call, transparent). Three draw calls at most.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, y]) => [L(r), L(y)]);
  const red = 0xd23b2e, dark = 0x2b2b33, silver = 0xbfc6cf, cream = 0xf2e8d5, gold = 0xe0a63c, steamC = 0xffffff;
  const cx = -0.006;   // the body's centre, a little behind so the spout reaches the +x end
  // 1. the kettle itself, one mesh: the squat round body (belly r 0.0425, shoulders in to r 0.022), the dark foot
  //    ring, the silver spout (a tapered cylinder leaning ~35 deg out of the front, with a cream lip at the tip),
  //    and the dark arched handle over the top with its ends sunk into the shoulders
  const body = G.lathe(prof([[0, 0.006], [0.028, 0.006], [0.038, 0.012], [0.0425, 0.030], [0.0425, 0.038],
    [0.037, 0.054], [0.028, 0.068], [0.022, 0.073]]), L(cx), 0, 0, 0, 0, 0, 28);
  const spoutA = -0.39;   // the spout's tilt from vertical, toward +x; base sunk in the front, tip high and fine
  const spout = G.cyl(L(0.0135), L(0.0056), L(0.094), L(0.0415), L(0.058), 0, 0, 0, spoutA, 16);
  const flare = G.cyl(L(0.0060), L(0.0092), L(0.0085), L(0.0600), L(0.1040), 0, 0, 0, spoutA, 14);
  const handle = G.tube([[0.016, 0.048], [0.017, 0.084], [-0.014, 0.110], [-0.045, 0.084], [-0.046, 0.048]].map(([x, y]) => [L(x), L(y)]), L(0.0058), false, 24);
  const shell = solidProp([[body, red], [G.cyl(L(0.030), L(0.033), L(0.009), L(cx), L(0.0045), 0, 0, 0, 0, 24), dark],
    [spout, silver], [flare, cream], [handle, dark]], 0.34, { roughness: 0.24 });
  shell.name = 'kettle';
  // 2. the lid: a silver disc and dome with a gold knob, sitting on the shoulders under the handle's arch
  const lid = solidProp([[G.cyl(L(0.0255), L(0.0255), L(0.005), L(cx), L(0.0735), 0, 0, 0, 0, 22), silver],
    [G.dome(L(0.024), L(0.013), L(cx), L(0.0755), 0), silver],
    [G.cyl(L(0.0042), L(0.0042), L(0.009), L(cx), L(0.090), 0, 0, 0, 0, 10), gold],
    [G.sphere(L(0.0062), L(cx), L(0.0955), 0), gold]], 0.45, { roughness: 0.18 });
  const group = new THREE.Group().add(shell, lid);
  // 3. steam (opts.steam): two wisps rising from the spout tip and thinning away
  if (opts.steam === 1) {
    // puffs: a bold column of soft spheres rising out of the spout tip, wobbling a little and shrinking away;
    // big enough (about a third of the kettle's width per puff) that the steam state shows from the seat
    const puffs = [];
    for (let i = 0; i < 8; i++) {
      const k = i / 7;
      puffs.push([G.sphere(L(0.0135 - 0.0075 * k), L(0.0595 + 0.007 * Math.sin(i * 1.7) * k), L(0.108 + 0.031 * k), L(0.0025 * Math.cos(i * 1.9))), steamC]);
    }
    group.add(solidProp(puffs, 0.8, { roughness: 0.9, transparent: true, opacity: 0.85, depthWrite: false }));
  }
  return group;
}