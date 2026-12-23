// Props of the hotel lift: green marble wall with brass inlays, brass frame and art-deco doors with glass slits, the
// half-round floor dial, the call button, the lit cabin with its luggage cart. Built in unit space (u = 1).
import * as THREE from 'three';
import { glow, mat, rbox, solid } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { still } from './toy-people-kit.js';

export const MID = 0.8, HALF = 0.22, DOOR = 0.64, TOP = 1.19, SLIT = [0.11, 0.51], DIAL = 0.79;
const at = (g, x, y, z = 0) => g.translate(x, y, z);
const box = (x0, x1, y0, y1, z0, z1, r = 0.004) => at(rbox(x1 - x0, y1 - y0, z1 - z0, r), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const cyl = (rt, rb, h, x, y, z, seg = 24) => at(new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z);
const bar = (x0, y0, x1, y1, z, w = 0.006) => at(rbox(Math.hypot(x1 - x0, y1 - y0), w, 0.005, 0.002).rotateZ(Math.atan2(y1 - y0, x1 - x0)), (x0 + x1) / 2, (y0 + y1) / 2, z);
const ball = (r, x, y, z) => at(new THREE.SphereGeometry(r, 16, 10), x, y, z);

function veined(u, color, vein, body, key, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.22, roughness: 0.28, metalness: 0.05, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u }; s.uniforms.uV = { value: new THREE.Color(vein) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; uniform vec3 uV; float tint = 1.;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ ${body} }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= tint;');
  };
  m.customProgramCacheKey = () => `lift-${key}`; return m;
}
const MARBLE = `vec2 p = vAt.xy; float n = n2(p * 7.) + .5 * n2(p * 17.) + .25 * n2(p * 41.);
  float a = pow(1. - abs(sin(p.x * 7. + p.y * 4.5 + n * 4.2)), 14.), b = pow(1. - abs(sin(p.x * -5. + p.y * 11. + n * 6.)), 22.);
  tint = .72 + .4 * n2(p * 4. + 3.) + .2 * n2(p * 23.); diffuseColor.rgb = mix(diffuseColor.rgb * tint, uV, clamp(a * .7 + b * .45, 0., 1.));`;
const BRUSHED = `tint = .82 + .2 * n2(vec2(vAt.x * 420., vAt.y * 5.)) + .16 * n2(vec2(vAt.x * 9. + vAt.y * 5., 1.)); diffuseColor.rgb *= tint;`;
export const brass = () => mat.metal(0xd2a94e);
const brushed = (u) => veined(u, 0xa8843c, 0, BRUSHED, 'brushed', { metalness: 0.5, roughness: 0.34, emissiveIntensity: 0.2 });

export function lobby(u) {
  const g = new THREE.Group(); g.name = 'lobby';
  const L = MID - HALF, R = MID + HALF;
  g.add(solid(u, veined(u, 0x1d4a3a, 0x9fc4ae, MARBLE, 'marble'), 'marble', box(0.17, L, 0, TOP, -0.03, 0, 0.003), box(R, 1.43, 0, TOP, -0.03, 0, 0.003), box(L, R, DOOR, TOP, -0.03, 0, 0.002)));
  const inlay = [];
  for (const x of [0.215, 0.245, 1.355, 1.385]) inlay.push(box(x - 0.004, x + 0.004, 0.09, TOP - 0.05, 0, 0.005, 0.002));
  inlay.push(box(0.17, 1.43, TOP - 0.035, TOP, -0.005, 0.02), box(0.17, 1.43, TOP - 0.062, TOP - 0.05, 0, 0.008), box(0.17, L - 0.05, 0.07, 0.085, 0, 0.008), box(R + 0.05, 1.43, 0.07, 0.085, 0, 0.008));
  // the deep frame, stepped
  for (const [o, w, z] of [[0, 0.022, 0.035], [0.022, 0.012, 0.022], [0.042, 0.007, 0.012]]) inlay.push(box(L - o - w, L - o, 0.01, DOOR + o + w, -0.03, z, 0.003), box(R + o, R + o + w, 0.01, DOOR + o + w, -0.03, z, 0.003), box(L - o, R + o, DOOR + o, DOOR + o + w, -0.03, z, 0.003));
  inlay.push(box(L, R, 0.004, 0.022, -0.08, 0.03));
  // the polished floor, a little raked so that it shows
  const floor = solid(u, veined(u, 0x2a2422, 0xb9a58a, MARBLE.replace('vAt.xy', 'vec2(vAt.x, vAt.z * 3.)'), 'floor'), 'floor', box(0.17, 1.43, -0.012, 0.004, 0.0, 0.17));
  floor.rotation.x = 0.1; g.add(floor);
  // two fan lamps
  const shells = [], holders = [];
  for (const x of [0.37, 1.23]) {
    shells.push(at(new THREE.SphereGeometry(0.052, 24, 10, 0, Math.PI, 0, Math.PI / 2).rotateX(Math.PI).scale(1, 1.3, 0.55).rotateY(-Math.PI / 2 + Math.PI / 2), x, 0.66, 0.004));
    holders.push(box(x - 0.056, x + 0.056, 0.656, 0.67, 0, 0.034), ball(0.012, x, 0.585, 0.016));
  }
  for (const x of [0.37, 1.23]) { const gl = glow(u, { w: 0.26, h: 0.34, color: 0xffb860 }); gl.position.set(x * u, 0.73 * u, 0.012 * u); gl.set(0.5); g.add(gl); }
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffc070, emissiveIntensity: 0.85, side: THREE.DoubleSide }), 'shell', ...shells), solid(u, brass(), 'inlay', ...inlay, ...holders));
  return g;
}

// one door, s = -1 left, +1 right; its meeting edge at x = 0, it covers x 0..s*HALF
export function door(u, s) {
  const g = new THREE.Group(); g.name = s < 0 ? 'door-left' : 'door-right';
  const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], B = (a, b, y0, y1, z0 = -0.006, z1 = 0.006) => box(...X(a, b), y0, y1, z0, z1, 0.0025);
  const a = 0.02, b = 0.1;                                             // the slit, from the meeting edge
  g.add(solid(u, brushed(u), 'leaf', B(0.0015, HALF + 0.022, 0.008, SLIT[0]), B(0.0015, HALF + 0.022, SLIT[1], DOOR + 0.022), B(0.0015, a, SLIT[0], SLIT[1]), B(b, HALF + 0.022, SLIT[0], SLIT[1])));
  const deco = [], z = 0.008;
  for (const x of [a - 0.008, b + 0.008]) deco.push(bar(s * x, SLIT[0] - 0.008, s * x, SLIT[1] + 0.008, z, 0.007));
  for (const y of [SLIT[0] - 0.008, SLIT[1] + 0.008]) deco.push(bar(s * (a - 0.011), y, s * (b + 0.011), y, z, 0.007));
  for (const x of [0.134, 0.158, 0.182]) deco.push(bar(s * x, 0.035, s * x, SLIT[1] - (x - 0.134) * 1.4, z), ball(0.0065, s * x, SLIT[1] - (x - 0.134) * 1.4, z));
  const fy = SLIT[1] + 0.022;                                            // a sunburst over the slits, one half on each door
  for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 2; deco.push(bar(s * (0.008 + 0.028 * Math.sin(t)), fy + 0.028 * Math.cos(t), s * (0.008 + 0.1 * Math.sin(t)), fy + 0.1 * Math.cos(t), z, 0.005)); }
  for (const r of [0.028, 0.108]) deco.push(at(new THREE.TorusGeometry(r, 0.0035, 6, 24, Math.PI / 2).rotateY(s < 0 ? Math.PI : 0), s * 0.008, fy, z - 0.001));
  for (const y of [0.04, 0.064]) deco.push(bar(s * 0.008, y + 0.03, s * 0.055, y, z), bar(s * 0.055, y, s * 0.102, y + 0.03, z));
  g.add(solid(u, mat.metal(0xf2d080), 'deco', ...deco));
  return g;
}

export function dial(u) {
  const g = new THREE.Group(); g.name = 'dial';
  const half = (r, z, d) => at(new THREE.CylinderGeometry(r, r, d, 48, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), 0, 0, z);
  g.add(solid(u, brass(), 'case', half(0.165, 0.008, 0.016), at(new THREE.TorusGeometry(0.163, 0.01, 10, 48, Math.PI), 0, 0, 0.022), box(-0.185, 0.185, -0.024, 0, 0, 0.034), at(new THREE.TorusGeometry(0.095, 0.004, 8, 40, Math.PI), 0, 0, 0.022), ball(0.017, 0, 0, 0.034)));
  g.add(solid(u, mat.china(0xf2e6c8), 'face', half(0.15, 0.014, 0.008)));
  const ticks = [];
  for (let i = 0; i < 17; i++) { const t = Math.PI * (0.06 + 0.88 * i / 16); ticks.push(bar(0.103 * Math.cos(t), 0.103 * Math.sin(t), 0.118 * Math.cos(t), 0.118 * Math.sin(t), 0.021, 0.004)); }
  for (let i = 0; i < 5; i++) { const t = Math.PI * (0.9 - 0.2 * i); ticks.push(ball(0.0135, 0.134 * Math.cos(t), 0.134 * Math.sin(t), 0.022)); }
  g.add(solid(u, mat.lacquer(0x3a2414), 'ticks', ...ticks));
  const lit = many([[new THREE.SphereGeometry(0.016 * u, 16, 10), 0xffc040]], 5, 1); g.add(lit);
  const needle = new THREE.Group(); needle.name = 'needle';
  const shape = new THREE.Shape([[-0.022, -0.009], [0.112, -0.0015], [0.125, 0], [0.112, 0.0015], [-0.022, 0.009]].map((p) => new THREE.Vector2(...p)));
  needle.add(solid(u, mat.lacquer(0x8a1c14), 'hand', new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }).translate(0, 0, 0.038)));
  g.add(needle);
  g.position.set(MID * u, DIAL * u, 0);
  return { group: g, needle, lit };
}

export function button(u) {
  const g = new THREE.Group(); g.name = 'button';
  g.add(solid(u, brass(), 'plate', box(-0.034, 0.034, -0.065, 0.065, 0, 0.012, 0.005), at(new THREE.TorusGeometry(0.023, 0.006, 10, 32), 0, 0, 0.017)));
  const m = new THREE.MeshStandardMaterial({ color: 0xe8ddc4, emissive: 0xff9a20, emissiveIntensity: 0, roughness: 0.3 });
  const cap = solid(u, m, 'cap', at(new THREE.SphereGeometry(0.019, 24, 14).scale(1, 1, 0.6), 0, 0, 0.015)); g.add(cap);
  const halo = glow(u, { w: 0.17, color: 0xffa030 }); halo.position.z = 0.032 * u; g.add(halo);
  g.position.set(1.17 * u, 0.33 * u, 0);
  return { group: g, cap, m, halo };
}

// the cabin (x about MID, floor at y 0.016), from z -0.07 back to -0.31
export function cabin(u) {
  const g = new THREE.Group(); g.name = 'cabin';
  const x0 = MID - 0.25, x1 = MID + 0.25, H = DOOR + 0.005;
  g.add(solid(u, mat.wood(u, 0xa8602c, { along: 'y', light: 0.45, gloss: 0.6 }), 'panels', box(x0, x1, 0, H, -0.325, -0.31), box(x0, x0 + 0.015, 0, H, -0.31, -0.07), box(x1 - 0.015, x1, 0, H, -0.31, -0.07)));
  const mould = [];
  for (const x of [x0 + 0.02, MID - 0.13, MID + 0.13, x1 - 0.02]) mould.push(box(x - 0.006, x + 0.006, 0.02, H - 0.02, -0.312, -0.302));
  mould.push(box(x0, x1, 0.255, 0.27, -0.29, -0.275, 0.007), box(x0 + 0.02, x0 + 0.03, 0.256, 0.269, -0.29, -0.1, 0.005), box(x1 - 0.03, x1 - 0.02, 0.256, 0.269, -0.29, -0.1, 0.005),
    box(MID - 0.108, MID + 0.108, 0.3, 0.312, -0.312, -0.3), box(MID - 0.108, MID + 0.108, 0.56, 0.572, -0.312, -0.3), box(MID - 0.108, MID - 0.096, 0.3, 0.57, -0.312, -0.3), box(MID + 0.096, MID + 0.108, 0.3, 0.57, -0.312, -0.3),
    box(x0, x1, -0.012, 0.012, -0.31, -0.07));
  g.add(solid(u, brass(), 'mould', ...mould));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xaac4cc, emissive: 0x7c9aa4, emissiveIntensity: 0.6, roughness: 0.1 }), 'mirror', at(new THREE.PlaneGeometry(0.2, 0.25), MID, 0.436, -0.307)),
    still(u, [[at(rbox(0.016, 0.2, 0.001, 0.0004).rotateZ(-0.6), MID - 0.025, 0.44, -0.306), 0xdff0f2], [at(rbox(0.007, 0.16, 0.001, 0.0003).rotateZ(-0.6), MID + 0.015, 0.425, -0.306), 0xdff0f2],
      [box(x0 + 0.02, x1 - 0.02, H - 0.035, H - 0.008, -0.3, -0.09, 0.012), 0xfff0c8], [box(x0, x1, 0.001, 0.02, -0.075, -0.064), 0xffe9a8]], 'lights', { glow: 0.85 }));
  const carpet = solid(u, mat.cloth(u, 0xb01f24, { light: 0.42 }), 'carpet', at(new THREE.PlaneGeometry(0.47, 0.25, 2, 2).rotateX(-Math.PI / 2 + 0.22), MID, 0.04, -0.19));
  const lit = glow(u, { w: 0.46, h: 0.3, color: 0xffd890 }); lit.position.set(MID * u, 0.6 * u, -0.29 * u); lit.set(0.55);
  g.add(carpet, lit);
  return g;
}

// a brass hotel cart with two leather suitcases; standing on y = 0, centred on x = 0
export function cart(u) {
  const g = new THREE.Group(); g.name = 'cart';
  const frame = [box(-0.13, 0.13, 0.045, 0.062, -0.06, 0.06, 0.007)];
  for (const s of [-1, 1]) frame.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.12, 0.06], [s * 0.12, 0.3], [s * 0.095, 0.38], [s * 0.045, 0.415], [0, 0.42]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 24, 0.007, 8), ball(0.011, s * 0.12, 0.062, 0));
  frame.push(ball(0.015, 0, 0.424, 0));
  const cases = [[box(-0.1, 0.095, 0.064, 0.19, -0.045, 0.045, 0.016), 0x9a4a1c], [box(-0.07, 0.075, 0.19, 0.275, -0.038, 0.038, 0.014), 0xe0aa60]];
  const dark = [...[-1, 1].flatMap((s) => [-0.04, 0.04].map((z) => at(new THREE.TorusGeometry(0.014, 0.01, 8, 20).rotateY(Math.PI / 2), s * 0.1, 0.022, z)))];
  for (const x of [-0.055, 0.05]) { dark.push(box(x - 0.008, x + 0.008, 0.063, 0.192, -0.047, 0.048, 0.002)); frame.push(box(x - 0.01, x + 0.01, 0.142, 0.158, 0.045, 0.052, 0.002)); }
  for (const x of [-0.04, 0.045]) dark.push(box(x - 0.006, x + 0.006, 0.189, 0.277, -0.04, 0.041, 0.002));
  dark.push(new THREE.TorusGeometry(0.022, 0.0055, 8, 20, Math.PI).translate(0.003, 0.276, 0));
  g.add(solid(u, mat.metal(0xf0cc70), 'frame', ...frame), solid(u, mat.lacquer(0x2a170c), 'straps', ...dark), still(u, cases, 'cases', { glow: 0.3, roughness: 0.4 }));
  return g;
}
