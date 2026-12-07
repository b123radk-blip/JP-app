// camera-lo: a compact camera at its real size (0.13 x 0.09 x 0.08 m = 0.069 x 0.048 x 0.042 u), seen from the
// front (+z), lens facing the viewer. A black rounded body (wider than tall, 0.040 u of the 0.048 height) resting on
// y = 0, centred on x and z; the big round lens (0.55 of the body height across, r 0.011 u) is a short thick grey
// cylinder sticking out of the front middle, its dark blue glass centre with a white glint; a silver band runs across
// the upper front (0.0096 u tall near the top), the viewfinder bump sits on top at the left and a red shutter button
// on top at the right. 2 draw calls.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = 0.069, bh = 0.040, bd = 0.030, f = bd / 2;                    // body 0.040 tall, front face at z = f
  const lr = 0.55 * bh / 2, ly = bh / 2;                                                    // lens: 0.55 of the height across, mid-front
  const body = [
    [G.slab(S.roundRect(L(W), L(bh), L(0.006), 0, L(bh / 2)), L(bd), 0.25), 0x17181c],      // the black rounded body
    [G.slab(S.roundRect(L(W - 0.004), L(0.0096), L(0.003), 0, L(bh - 0.008)), L(0.004), 0.2).translate(0, 0, L(f - 0.001)), 0xb9c2cc], // silver band across the upper front
    [G.box(L(0.016), L(0.007), L(0.014), L(-W / 2 + 0.012), L(bh + 0.0035), 0), 0x23252b],  // viewfinder bump, top left
    [G.cyl(L(0.0038), L(0.0038), L(0.005), L(W / 2 - 0.012), L(bh + 0.0015), 0, 0, 0, 0, 14), 0xd0342c], // red shutter button, top right
    [G.cyl(L(lr), L(lr * 1.06), L(0.013), 0, L(ly), L(f + 0.0055), Math.PI / 2, 0, 0, 26), 0x8f959e],    // grey lens barrel out of the front middle
  ];
  const glass = solidProp([
    [G.cyl(L(lr * 0.72), L(lr * 0.72), L(0.003), 0, L(ly), L(f + 0.011), Math.PI / 2, 0, 0, 22), 0x1b3a6b], // dark blue glass centre
    [G.sphere(L(0.0024), L(-lr * 0.35), L(ly + lr * 0.35), L(f + 0.0125), 1, 1, 0.4), 0xffffff],           // white glint
  ], 0.35, { roughness: 0.2 });
  glass.name = 'lens-glass';
  return new THREE.Group().add(solidProp(body), glass);
}