// 曲がる "to bend; to curve" (plan 165, card w1239730): a tall green reed stands beside the word; a gust blows past,
// the reed bows far over into a deep C-curve and holds it, two leaves shake loose, then it whips back upright,
// unbroken. Loop 6.5 s. Beat by beat (v = seconds into the loop):
//   0     - 0.9  straight, breathing: the idle sway k = 0.008 sin 2.1v (0 at both ends of the branch, so the bow
//                starts from where the breath leaves it)
//   0.9   - 1.85 the gust: three pale streaks sweep left to right past the reed at heights 0.30, 0.52 and 0.74, in
//                front of it (z 0.16 - 0.20) so they pass before it and never through it
//   1.5   - 2.6  the bow (ease out): the stalk bends into its curve, its tip travelling out to (0.75, 0.56, 0.33)
//   2.6   - 3.45 the payoff: the deepest curve holds (a tremble of 0.012), and at 2.70 and 2.82 two leaves shake
//                loose from the tip and flutter right and down, shrinking to nothing by 3.65
//   3.45  - 4.2  the whip back (ease back): it overshoots to a bend of -0.10 near 3.9 and is straight again at 4.2
//                (the plan's beats say 3.3; at 3.3 a third of the travel is over before the goal's window at 3.4
//                opens, which then measures 0.24u of the 0.39u — see the report)
//   4.2   - 5.4  the leftover sway damps from 0.012 to 0
//   5.4   - 6.5  quiet rest, straight: every number is back at its t = 0 value, so the loop closes on itself
// Everything the reed does is the one number k (bend): 0 straight, 1 the deepest curve (80 degrees of turn). The
// stalk is one tapered cylinder whose vertices are carried along an arc every frame — one draw call, and no gap
// opens where the arc bends (nine rigid segments would have to overlap to hide theirs).
import * as THREE from 'three';
import { acts, timeline, lerp, tremble, inOut } from './timeline.js';
import { between } from './helpers.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';

const UP = new THREE.Vector3(0, 1, 0);
const LU = 0.80, TH = 1.4;                        // the stalk's length (u) and the deepest curve's turn (rad = 80 degrees)
const LEAF_AT = [0.45, 0.58, 0.70, 0.82, 0.92];   // the five leaves' places along the stalk, a share of its length

function bend(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 6.5;
  // the arc: the base on the ground 0.36 u right of the word, the direction it bows (right and toward the learner),
  // and the horizontal axis up x DIR about which every part of the stalk turns (by k TH s / L at arc length s)
  const B0 = new THREE.Vector3(B.maxX + 0.36 * u, floor, 0.06 * u);
  const DIR = new THREE.Vector3(0.82, 0, 0.57).normalize();
  const AX = new THREE.Vector3().crossVectors(UP, DIR).normalize(), ALPHA = Math.atan2(DIR.z, DIR.x), Lw = LU * u;
  const P = new THREE.Vector3(), O = [0, 0, 0];
  // the arc's point at s (world units along the stalk) for a whole-stalk turn of th (it returns the angle turned
  // there); th = 0 is the straight stalk. R sin phi is the height gained, R (1 - cos phi) the reach along DIR, so the
  // stalk keeps its length whatever k is
  const at = (s, th, out) => {
    const phi = th * s / Lw, flat = Math.abs(th) < 1e-6;
    const h = flat ? s : (Lw / th) * Math.sin(phi), r = flat ? 0 : (Lw / th) * (1 - Math.cos(phi));
    out.set(B0.x + DIR.x * r, B0.y + h, B0.z + DIR.z * r);
    return phi;
  };
  // (x, y, z) turned by phi about the bend's axis (Rodrigues; the axis is horizontal, so its y is 0)
  const turn = (x, y, z, phi, out) => {
    const c = Math.cos(phi), s = Math.sin(phi), d = AX.x * x + AX.z * z, w = 1 - c;
    out[0] = x * c - AX.z * y * s + AX.x * d * w;
    out[1] = y * c + (AX.z * x - AX.x * z) * s;
    out[2] = z * c + AX.x * y * s + AX.z * d * w;
    return out;
  };
  // the stalk: one tapered cylinder (0.11 u thick at the base, 0.07 at the top), nine rings along it to bend with
  const geo = new THREE.CylinderGeometry(0.035 * u, 0.055 * u, LU * u, 10, 9);
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const straight = Float32Array.from(pos.array), straightN = Float32Array.from(nor.array);
  const stalk = mesh(geo, solid(0x6aa832));
  stalk.name = 'reed'; stalk.frustumCulled = false; group.add(stalk);
  // its tip: a separate mesh (two leaf bars) at the stalk's end, so the goals can measure where the tip is
  const bar = (len, thick, ang, side) => G.box(len * u, thick * u, 0.02 * u,
    side * len * u * 0.5 * Math.cos(ang), len * u * 0.5 * Math.sin(ang), 0, side * ang);
  const tip = mesh(merge([bar(0.24, 0.06, 1.0, 1), bar(0.20, 0.05, 0.8, -1)]), solid(0x86c34a));
  tip.name = 'reedTip'; tip.userData.flies = true; tip.frustumCulled = false; group.add(tip);
  // the five leaves lower down: one pool, alternating sides (the side is the instance's turn, not a second geometry)
  const blades = many([[G.box(0.18 * u, 0.045 * u, 0.018 * u, 0.09 * u, 0, 0), 0x86c34a]], 5);
  blades.name = 'reedLeaves'; group.add(blades);
  // the gust and the two loose leaves
  const gust = many([[G.box(0.30 * u, 0.012 * u, 0.012 * u, 0, 0, 0), 0xe8f4ff]], 3);
  gust.name = 'gust'; gust.userData.flies = true; group.add(gust);
  const leaves = many([[G.box(0.14 * u, 0.04 * u, 0.012 * u, 0, 0, 0), 0x9ccf55]], 2);
  leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);
  // where the tip is in the deepest curve: where the two leaves leave from (a fixed point, so they do not follow the
  // stalk back up when it whips upright while they are still falling)
  const DEEP = new THREE.Vector3(); at(Lw, TH, DEEP);

  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;      // straight while the strokes draw
      const T = timeline(v, { bow: [1.5, 1.1, 'out'], whip: [3.45, 0.75, 'back'] });
      const k = v < 1.5 ? 0.008 * Math.sin(v * 2.1)
        : v < 2.6 ? lerp(0, 1, T.bow)
        : v < 3.45 ? 1 + 0.012 * tremble(v, 3)
        : v < 4.2 ? lerp(1, 0, T.whip)
        : 0.012 * (1 - between(v, 4.2, 5.4)) * Math.sin(v * 6);
      const th = k * TH;
      // the stalk: every vertex carried to the arc's point under it, its cross-section and its normal turned with it
      const pa = pos.array, na = nor.array;
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3, phi = at(straight[j + 1] + Lw / 2, th, P);
        turn(straight[j], 0, straight[j + 2], phi, O);
        pa[j] = P.x + O[0]; pa[j + 1] = P.y + O[1]; pa[j + 2] = P.z + O[2];
        turn(straightN[j], straightN[j + 1], straightN[j + 2], phi, O);
        na[j] = O[0]; na[j + 1] = O[1]; na[j + 2] = O[2];
      }
      pos.needsUpdate = nor.needsUpdate = true;
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      // the tip: at the arc's end, turned to the arc's direction there
      const phiT = at(Lw, th, P);
      tip.position.copy(P); tip.rotation.set(0, -ALPHA, -phiT);
      // the five leaves: on the arc, alternating sides, each turned to its own place on it
      for (let i = 0; i < 5; i++) {
        const phi = at(LEAF_AT[i] * Lw, th, P);
        blades.set(i, P.x, P.y, P.z, 1, Math.PI / 2 - phi - (i % 2 ? -0.7 : 0.7), -ALPHA);
      }
      blades.commit();
      // the gust: three streaks left to right at three heights, in front of the reed, gone whenever there is no wind
      const g = inOut(v, 0.9, 0.8, 1.7, 0.15);           // 0, up, 0 again between 0.9 and 1.85 (the plan's numbers)
      for (let i = 0; i < 3; i++) gust.set(i, B.maxX + lerp(0.02, 1.05, between(v, 0.9 + 0.12 * i, 1.6 + 0.12 * i)) * u,
        floor + [0.30, 0.52, 0.74][i] * u, (0.16 + 0.02 * i) * u, g);
      gust.commit();
      // the loose leaves: from the tip's place in the deepest curve, right and down, tumbling as they shrink away
      for (let i = 0; i < 2; i++) {
        const q = between(v, 2.7 + 0.12 * i, 3.5 + 0.15 * i);
        leaves.set(i, DEEP.x + (0.18 + 0.08 * i) * u * q, DEEP.y - 0.43 * u * q * q + 0.06 * u * Math.sin(Math.PI * q),
          DEEP.z + 0.11 * u * q, q <= 0 || q >= 1 ? 0 : Math.min(1, 4 * q) * Math.min(1, 2.2 * (1 - q)),
          (i ? -1 : 1) * (0.4 + 2 * q));
      }
      leaves.commit();
    },
  };
}

export const SCENES = { 'q-bend': bend };