// tv: a flat television seen from the front (+z), resting on y = 0. Two draw calls: the body (dark frame with a rounded
// 16:9 face, two feet and short necks under the ends), the screen (dark grey with a faint diagonal shine when off, a
// bright sky, sun and green hills when opts.on turns it on, power light red -> green). Sizes about 0.42 x 0.30 x 0.10 u.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function tv(u, opts = {}) {
  const L = (x) => x * u, k = Math.min(1, Math.max(0, opts.on ?? 0)), lit = k >= 0.5;
  const mix = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
  // rounded rectangle outline (x, y from the bottom left, w, h, corner radius)
  const rr = (x, y, w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(L(x + r), L(y));
    s.lineTo(L(x + w - r), L(y)); s.quadraticCurveTo(L(x + w), L(y), L(x + w), L(y + r));
    s.lineTo(L(x + w), L(y + h - r)); s.quadraticCurveTo(L(x + w), L(y + h), L(x + w - r), L(y + h));
    s.lineTo(L(x + r), L(y + h)); s.quadraticCurveTo(L(x), L(y + h), L(x), L(y + h - r));
    s.lineTo(L(x), L(y + r)); s.quadraticCurveTo(L(x), L(y), L(x + r), L(y));
    return s;
  };
  // body: the frame (wide, thin, rounded corners) standing on two feet with short necks
  const frame = G.slab(rr(-0.21, 0.045, 0.42, 0.255, 0.014), L(0.035), 0.18);
  const feet = [
    G.box(L(0.075), L(0.016), L(0.10), L(-0.135), L(0.008), 0), G.box(L(0.075), L(0.016), L(0.10), L(0.135), L(0.008), 0),
    G.box(L(0.026), L(0.045), L(0.024), L(-0.135), L(0.03), 0), G.box(L(0.026), L(0.045), L(0.024), L(0.135), L(0.03), 0),
  ];
  // the screen, sitting slightly proud of the frame's front face
  const scr = G.slab(rr(-0.18, 0.0725, 0.36, 0.20, 0.007), L(0.008), 0.2).translate(0, 0, L(0.020));
  // off: two faint diagonal shine strips across the dark screen
  const shine = lit ? [] : [
    G.box(L(0.19), L(0.016), L(0.004), L(-0.055), L(0.1725), L(0.0255), 1.13),
    G.box(L(0.12), L(0.010), L(0.004), L(-0.085), L(0.186), L(0.0255), 1.13),
  ];
  // on: a bright sun top left, two green hills along the bottom
  const sun = lit ? G.cyl(L(0.030), L(0.030), L(0.005), L(-0.10), L(0.235), L(0.026), Math.PI / 2, 0, 0, 24) : null;
  // flat-bottomed domes, kept inside the screen's outline
  const hill = (cx, rx, ry) => {
    const s = new THREE.Shape();
    s.moveTo(L(cx - rx), L(0.0725));
    s.absellipse(L(cx), L(0.0725), L(rx), L(ry), 0, Math.PI);
    s.lineTo(L(cx - rx), L(0.0725));
    return G.slab(s, L(0.006), 0.1).translate(0, 0, L(0.0255));
  };
  const hills = lit ? [hill(-0.065, 0.105, 0.08), hill(0.095, 0.08, 0.055)] : [];
  const light = G.box(L(0.013), L(0.007), L(0.005), L(0.194), L(0.0585), L(0.020), 0);
  return new THREE.Group().add(
    solidProp([[frame, 0x101216], [feet[0], 0x33373e], [feet[1], 0x33373e], [feet[2], 0x33373e], [feet[3], 0x33373e]]),
    solidProp([[scr, mix(0x3a4149, 0x8fd0f6)], ...shine.map((g) => [g, 0x565e68]),
      ...(sun ? [[sun, 0xffd94a]] : []), ...hills.map((g) => [g, mix(0x58b862, 0x4fc26a)]),
      [light, mix(0xe04535, 0x4ad06a)]], 0.32 + 0.5 * k)
  );
}