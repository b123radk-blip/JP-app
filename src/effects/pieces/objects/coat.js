// coat: a coat hanging from a hook by its collar, front to the learner (+z), hem resting on y = 0.
// Three draw calls: body (red torso + sleeves), darks (maroon lapel chevron, seams, cuffs, pockets, dark hanging loop),
// golds (4 buttons down the front opening).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function coat(u, opts = {}) {
  const L = (x) => x * u;
  // torso: wide hem, sides narrowing to the armpits, shoulders sloping up to a small collar V
  const torso = new THREE.Shape();
  torso.moveTo(L(-0.15), L(0.012)); torso.quadraticCurveTo(L(-0.148), 0, L(-0.13), 0);
  torso.lineTo(L(0.13), 0); torso.quadraticCurveTo(L(0.148), 0, L(0.15), L(0.012));
  torso.quadraticCurveTo(L(0.144), L(0.13), L(0.105), L(0.28));                    // side in to the armpit
  torso.quadraticCurveTo(L(0.10), L(0.35), L(0.128), L(0.382));                      // shoulder tip
  torso.quadraticCurveTo(L(0.10), L(0.412), L(0.055), L(0.415));                     // up to the collar edge
  torso.lineTo(L(0), L(0.398)); torso.lineTo(L(-0.055), L(0.415));                   // small V at the collar
  torso.quadraticCurveTo(L(-0.10), L(0.412), L(-0.128), L(0.382));
  torso.quadraticCurveTo(L(-0.10), L(0.35), L(-0.105), L(0.28));
  torso.quadraticCurveTo(L(-0.144), L(0.13), L(-0.15), L(0.012));
  // one sleeve: rounded shoulder head, outer edge bulging down, slanted cuff, inner edge overlapping the torso
  const sleeve = (s) => {
    const sl = new THREE.Shape();
    sl.moveTo(L(s * 0.085), L(0.36));
    sl.quadraticCurveTo(L(s * 0.09), L(0.395), L(s * 0.135), L(0.372));             // rounded head over the shoulder
    sl.quadraticCurveTo(L(s * 0.178), L(0.335), L(s * 0.184), L(0.2));
    sl.quadraticCurveTo(L(s * 0.187), L(0.155), L(s * 0.176), L(0.14));
    sl.lineTo(L(s * 0.108), L(0.148));                                                // slanted cuff bottom
    sl.quadraticCurveTo(L(s * 0.096), L(0.25), L(s * 0.088), L(0.35));
    sl.quadraticCurveTo(L(s * 0.086), L(0.358), L(s * 0.085), L(0.36));
    return sl;
  };
  // lapel chevron: a dark band from the collar edges down to a point on the chest
  const lapel = new THREE.Shape();
  lapel.moveTo(L(-0.075), L(0.4)); lapel.lineTo(0, L(0.255)); lapel.lineTo(L(0.075), L(0.4));
  lapel.lineTo(L(0.048), L(0.404)); lapel.lineTo(0, L(0.31)); lapel.lineTo(L(-0.048), L(0.404));
  lapel.closePath();
  const body = 0xb03a2e, dark = 0x5a1c12, strap = 0x2b2b2b, gold = 0xf2c14e;
  const cuff = (s) => G.slab(roundRect(s * 0.142, 0.163, 0.072, 0.05, 0.018), L(0.078), 0.3);
  function roundRect(cx, cy, w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(L(cx - w / 2 + r), L(cy - h / 2));
    s.lineTo(L(cx + w / 2 - r), L(cy - h / 2)); s.quadraticCurveTo(L(cx + w / 2), L(cy - h / 2), L(cx + w / 2), L(cy - h / 2 + r));
    s.lineTo(L(cx + w / 2), L(cy + h / 2 - r)); s.quadraticCurveTo(L(cx + w / 2), L(cy + h / 2), L(cx + w / 2 - r), L(cy + h / 2));
    s.lineTo(L(cx - w / 2 + r), L(cy + h / 2)); s.quadraticCurveTo(L(cx - w / 2), L(cy + h / 2), L(cx - w / 2), L(cy + h / 2 - r));
    s.lineTo(L(cx - w / 2), L(cy - h / 2 + r)); s.quadraticCurveTo(L(cx - w / 2), L(cy - h / 2), L(cx - w / 2 + r), L(cy - h / 2));
    return s;
  }
  return new THREE.Group().add(
    solidProp([[G.slab(torso, L(0.075), 0.22), body], [G.slab(sleeve(1), L(0.068), 0.25), body], [G.slab(sleeve(-1), L(0.068), 0.25), body]]),
    solidProp([[G.slab(lapel, L(0.014), 0.2).translate(0, 0, L(0.041)), dark],
      [G.tube([[L(0.088), L(0.355)], [L(0.096), L(0.25)], [L(0.104), L(0.15)]], L(0.007)).translate(0, 0, L(0.038)), dark],
      [G.tube([[L(-0.088), L(0.355)], [L(-0.096), L(0.25)], [L(-0.104), L(0.15)]], L(0.007)).translate(0, 0, L(0.038)), dark],
      [G.box(L(0.009), L(0.25), L(0.008), 0, L(0.13), L(0.039)), dark],
      [cuff(1), dark], [cuff(-1), dark],
      [G.box(L(0.058), L(0.04), L(0.012), L(0.072), L(0.09), L(0.04)), dark],
      [G.box(L(0.058), L(0.04), L(0.012), L(-0.072), L(0.09), L(0.04)), dark],
      [G.box(L(0.012), L(0.3), L(0.01), 0, L(0.17), L(-0.039)), dark],
      [G.box(L(0.016), L(0.035), L(0.012), 0, L(0.415), 0), strap],
      [G.torus(L(0.016), L(0.005), Math.PI * 2, 0, L(0.437), 0), strap]]),
    solidProp([0.225, 0.17, 0.115, 0.06].map((y) => [G.sphere(L(0.013), 0, L(y), L(0.042), 1, 1, 0.55), gold]))
  );
}