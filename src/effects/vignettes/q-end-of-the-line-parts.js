// Props of 終わり: the shore (sand, grass, gravel bed), the sea, the two rails on their sleepers, the buffer stop, the little
// train, grass and poppies, the gull and the driver's folding chair and flask.
import * as THREE from 'three';
import { still, ball, lathe, tube, sheet, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';

export const ground = (x, z) => 0.035 + (0.36 - z) * 0.42 + 0.07 * Math.exp(-((x - 0.36) ** 2 / 0.012 + (z + 0.2) ** 2 / 0.012));
export const TRACK = { a: [1.72, 0.07], b: [0.6, 0.235] };          // [x, z]: where the rails come from, where they end

export function shore(u) {
  const geo = sheet(60, 36, (s, t) => { const x = 0.13 + 1.55 * s, z = -0.36 + 0.73 * t; return [x * u, ground(x, z) * u, z * u]; });
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uU: { value: 1 / u }, uA: { value: new THREE.Vector2(...TRACK.a) }, uB: { value: new THREE.Vector2(...TRACK.b) } },
    vertexShader: 'uniform float uU; varying vec3 p; void main(){ p = position * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec2 uA, uB; varying vec3 p;
    float h2(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      float x = p.x, z = p.z, grain = h2(floor(p.xz * 190.));
      vec3 sand = vec3(.93, .72, .44) + .07 * sin(x * 31. + sin(z * 24.) * 2.) + .08 * (grain - .5);
      vec3 turf = vec3(.46, .47, .17) + .06 * sin(x * 17. + z * 29.) + .1 * (grain - .5);
      vec3 c = mix(sand, turf, smoothstep(.5, .78, x + .08 * sin(z * 19.)));
      vec2 ab = uB - uA, ap = p.xz - uA; float k = clamp(dot(ap, ab) / dot(ab, ab), 0., 1.), d = length(ap - ab * k);
      c = mix(c, vec3(.45, .36, .29) + .3 * (h2(floor(p.xz * 110.)) - .5), 1. - smoothstep(.09, .13, d));
      float a = smoothstep(.13, .3, x + .03 * sin(z * 21.)) * smoothstep(1.68, 1.55, x) * smoothstep(.37, .29, z + .01 * sin(x * 19.));
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` }));
  m.name = 'shore'; m.renderOrder = -1; return m;
}

export function sea(u) {
  const Y0 = 0.22, Y1 = 0.56, geo = sheet(2, 2, (s, t) => [(0.28 + 1.45 * s) * u, (Y0 + (Y1 - Y0) * t) * u, -0.42 * u]);
  const U = { uU: { value: 1 / u }, uT: { value: 0 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'uniform float uU; varying vec3 p; void main(){ p = position * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec3 p;
    void main(){
      float x = p.x, k = clamp((.56 - p.y) / .3, 0., 1.);
      vec3 c = mix(vec3(.36, .42, .62), vec3(.07, .27, .42), smoothstep(0., .5, k));
      c = mix(c, vec3(.13, .47, .55), smoothstep(.55, 1., k));
      float row = k * k * 26. + k * 9.;
      float w = sin(row * 3.1416 + sin(x * 23. + uT) * 1.2 + sin(x * 9. - uT) * 1.6);
      c += .09 * smoothstep(.55, 1., w) - .04 * smoothstep(.5, 1., -w);
      float glit = exp(-pow((x - .55) / (.05 + .12 * k), 2.)) * smoothstep(.1, .9, sin(row * 6.28 + sin(x * 90. + uT * 2.) * 2.));
      c = mix(c, vec3(1., .78, .42), glit * .85);
      float foam = smoothstep(.014, 0., abs(p.y - (.325 + .016 * sin(uT) + .007 * sin(x * 28. + uT))));
      foam += .6 * smoothstep(.01, 0., abs(p.y - (.375 + .012 * sin(uT + 2.) + .006 * sin(x * 37. - uT))));
      c = mix(c, vec3(1., .94, .86), foam * .85);
      float a = smoothstep(.56, .553, p.y) * smoothstep(.3, .46, x) * smoothstep(1.72, 1.55, x);
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` }));
  m.name = 'sea'; m.renderOrder = -2; return { mesh: m, U };
}

// ---- on the track: x along it toward the buffer, y up from the sleepers' bed; len long, its end at x = len ----
export function rails(u, len) {
  const list = [];
  for (let x = len - 0.04, i = 0; x > 0; x -= 0.088, i++) list.push([rbox(0.042, 0.024, 0.27, 0.007).translate(x, 0.008, 0), [0x503422, 0x42291a, 0x5c3e28][i % 3]]);
  for (const w of [-0.07, 0.07]) list.push([rbox(len, 0.028, 0.014, 0.003).translate(len / 2, 0.033, w), 0x8a361a], [rbox(len, 0.012, 0.024, 0.004).translate(len / 2, 0.05, w), 0xe8d2bc]);
  return still(u, list, 'rails', { glow: 0.3 });
}

export function buffer(u) {
  const g = new THREE.Group(); g.name = 'buffer-stop';
  const wood = [], RED = 0xc4321f, WHITE = 0xf1e6d2, W = 0x6e482c;
  for (const w of [-0.085, 0.085]) {
    wood.push([rbox(0.045, 0.17, 0.042, 0.008).translate(0, 0.085, w), W]);
    wood.push([rbox(0.17, 0.03, 0.03, 0.007).rotateZ(0.78).translate(0.065, 0.07, w), 0x5a3a24]);
    wood.push([rbox(0.05, 0.022, 0.05, 0.006).translate(0.12, 0.012, w), 0x4c3020]);
  }
  wood.push([rbox(0.062, 0.085, 0.27, 0.01).translate(0, 0.158, 0), RED]);
  for (let i = 0; i < 7; i++) wood.push([rbox(0.072, 0.052, 0.0405, 0.006).translate(0, 0.228, -0.121 + i * 0.0403), i % 2 ? RED : WHITE]);
  for (const w of [-0.085, 0.085]) for (const y of [0.135, 0.182]) wood.push([ball(0.007, 0.033, y, w), 0x2c2826]);
  g.add(still(u, wood, 'buffer-wood', { glow: 0.32 }));
  const heads = new THREE.Group(); heads.name = 'buffer-plates'; g.add(heads);
  const iron = [];
  for (const w of [-0.075, 0.075]) iron.push([G.cyl(0.016, 0.02, 0.05, -0.052, 0.155, w, 0, 0, Math.PI / 2, 20), 0x3a3634], [G.cyl(0.046, 0.046, 0.018, -0.084, 0.155, w, 0, 0, Math.PI / 2, 32), 0x4a4644],
    [G.torus(0.041, 0.007, Math.PI * 2, 0, 0, 0, 0).rotateY(Math.PI / 2).translate(-0.093, 0.155, w), 0x8d857c], [ball(0.012, -0.093, 0.155, w, 0.5, 1, 1), 0x2c2826]);
  heads.add(still(u, iron, 'buffer-iron', { glow: 0.28, roughness: 0.45 }));
  return { group: g, heads };
}

// the little railcar: middle at x = 0, its front (with the lamp) at +x, wheels standing on y = 0.044
export function train(u) {
  const g = new THREE.Group(); g.name = 'train';
  const CREAM = 0xf6e3b4, ORANGE = 0xe0661d, GLASS = 0x2c4a66, DARK = 0x2b2624;
  const L = 0.48, list = [
    [rbox(L, 0.095, 0.19, 0.03).translate(0, 0.14, 0), ORANGE], [rbox(L - 0.006, 0.15, 0.182, 0.035).translate(0, 0.25, 0), CREAM],
    [rbox(L + 0.01, 0.018, 0.194, 0.008).translate(0, 0.188, 0), 0xfff4d8], [rbox(L + 0.012, 0.022, 0.19, 0.01).translate(0, 0.318, 0), ORANGE],
    [pillow(L, 0.075, 0.18, 0.45).translate(0, 0.33, 0), 0x8d7f74], [rbox(0.09, 0.022, 0.08, 0.008).translate(-0.06, 0.374, 0), 0x6f645c],
    [rbox(L - 0.06, 0.035, 0.13, 0.01).translate(0, 0.085, 0), DARK],
  ];
  for (const x of [-0.17, -0.09, 0.09, 0.17]) for (const w of [-0.075, 0.075]) list.push([G.cyl(0.036, 0.036, 0.022, x, 0.08, w, Math.PI / 2, 0, 0, 24), DARK], [ball(0.012, x, 0.08, w * 1.17, 1, 1, 0.5), 0x9a8f84]);
  for (const w of [-0.093, 0.093]) {
    for (const x of [-0.17, -0.085, 0, 0.085]) list.push([rbox(0.07, 0.074, 0.006, 0.016).translate(x, 0.26, w), 0x9a5a2c], [rbox(0.056, 0.06, 0.008, 0.012).translate(x, 0.26, w), GLASS]);
    list.push([rbox(0.066, 0.205, 0.006, 0.012).translate(0.175, 0.2, w), ORANGE], [rbox(0.046, 0.068, 0.009, 0.012).translate(0.175, 0.26, w), GLASS], [ball(0.007, 0.152, 0.19, w * 1.05), 0xd8c690]);
  }
  for (const w of [-0.045, 0.045]) list.push([rbox(0.008, 0.074, 0.074, 0.016).translate(L / 2 - 0.002, 0.265, w), 0x9a5a2c], [rbox(0.01, 0.06, 0.06, 0.012).translate(L / 2 - 0.002, 0.265, w), GLASS]);
  list.push([G.cyl(0.031, 0.031, 0.018, L / 2 + 0.004, 0.17, 0, 0, 0, Math.PI / 2, 28), 0x6a5a48]);
  for (const w of [-0.066, 0.066]) list.push([G.cyl(0.018, 0.018, 0.014, L / 2 + 0.008, 0.11, w, 0, 0, Math.PI / 2, 16), DARK]);
  g.add(still(u, list, 'train-body', { glow: 0.34, roughness: 0.55 }));
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.023 * u, 28).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  lamp.name = 'headlamp'; lamp.position.set((L / 2 + 0.0145) * u, 0.17 * u, 0); g.add(lamp);
  return { group: g, lamp, front: L / 2 };
}

// grass tufts and poppies, clear of the rails
export function plants(u) {
  const blade = tube([[0, 0, 0], [0.004, 0.045, 0], [0.018, 0.08, 0]], 0.0038, 8), N = 300;
  const grass = many([[blade.scale(u, u, u), 0x8f9030]], N, 0.45), spots = [];
  const poppy = many([[ball(0.018, 0, 0, 0, 1, 0.6, 1).scale(u, u, u), 0xe2301c], [ball(0.0065, 0, 0.011, 0.004).scale(u, u, u), 0x241008], [G.cyl(0.0025, 0.0025, 0.07, 0, -0.036, 0).scale(u, u, u), 0x5d6a24]], 30, 0.45);
  const off = (x, z) => { const [ax, az] = TRACK.a, [bx, bz] = TRACK.b; return z - (az + (bz - az) * (x - ax) / (bx - ax)); };
  for (let i = 0; spots.length < N / 5 && i < 800; i++) {
    const x = 0.66 + ((i * 0.7549) % 1) * 0.94, z = -0.34 + ((i * 0.5698) % 1) * 0.68, d = off(x, z);
    if (d < -0.16 || d > 0.17) spots.push([x, z, d > 0 ? 0.32 : 1]);
  }
  for (let i = 0, k = 0; k < 30 && i < 600; i++) {
    const x = 0.68 + rand(i, 1) * 0.86, z = -0.32 + rand(i, 2) * 0.66, d = off(x, z);
    if (d < -0.17 || (d > 0.17 && x > 1.0)) { poppy.set(k++, x * u, (ground(x, z) + (d > 0 ? 0.035 : 0.065) + rand(i, 3) * 0.02) * u, z * u, 0.8 + rand(i, 4) * 0.45, 0, 0, 0.45); }
  }
  poppy.commit();
  const sway = (ph) => {
    spots.forEach(([x, z, s], n) => { for (let j = 0; j < 5; j++) grass.set(n * 5 + j, (x + (rand(n, j) - 0.5) * 0.03) * u, (ground(x, z) - 0.004) * u, (z + (rand(n, j + 7) - 0.5) * 0.03) * u, s * (0.7 + rand(n, j + 3) * 0.6), (rand(n, j + 5) - 0.5) * 0.6 + Math.sin(ph + x * 8 + j) * 0.09, j * 1.26); });
    grass.commit();
  };
  return { grass, poppy, sway };
}

export function gull(u) {
  const g = new THREE.Group(); g.name = 'gull';
  const W = 0xfaf6ee, GREY = 0x8fa0b4;
  g.add(still(u, [[ball(0.036, 0, 0.052, 0, 1.45, 0.95, 0.95), W], [ball(0.024, 0.044, 0.094, 0), W], [tube([[0.02, 0.06, 0], [0.038, 0.082, 0]], 0.019, 6), W],
    [lathe([[0.008, 0], [0.005, 0.016], [0.001, 0.03]], 1, 12).rotateZ(-Math.PI / 2 - 0.12).translate(0.062, 0.092, 0), 0xf2a81c], [ball(0.0038, 0.056, 0.101, 0.018), 0x17120f], [ball(0.0038, 0.056, 0.101, -0.018), 0x17120f],
    [ball(0.022, -0.055, 0.052, 0, 1.5, 0.3, 0.9), 0x2f3138], [G.cyl(0.004, 0.004, 0.028, 0.008, 0.012, 0.012), 0xe8921c], [G.cyl(0.004, 0.004, 0.028, 0.008, 0.012, -0.012), 0xe8921c]], 'gull-body', { glow: 0.34 }));
  const wings = [1, -1].map((s) => { const w = new THREE.Group(); w.name = `gull-wing${s}`; w.position.set(0, 0.064 * u, s * 0.026 * u); w.add(still(u, [[ball(0.03, -0.01, 0, s * 0.032, 1.05, 0.16, 1.35), GREY], [ball(0.016, -0.02, 0, s * 0.072, 1, 0.18, 1.3), 0x2f3138]], 'gull-feathers', { glow: 0.3 })); g.add(w); return w; });
  return { group: g, wings };
}

// chair, flask and cup in the driver's own size (the scene scales them like him)
export function chair(u) {
  const list = [], W = 0x8a5a34;
  for (const x of [-0.11, 0.11]) list.push([rbox(0.022, 0.29, 0.022, 0.006).rotateX(0.55).translate(x, 0.12, 0), W], [rbox(0.022, 0.29, 0.022, 0.006).rotateX(-0.55).translate(x, 0.12, 0), W], [rbox(0.022, 0.25, 0.022, 0.006).rotateX(-0.12).translate(x, 0.35, -0.095), W]);
  list.push([rbox(0.24, 0.016, 0.18, 0.006).translate(0, 0.24, 0), 0x2f7d80], [rbox(0.235, 0.1, 0.014, 0.006).rotateX(-0.12).translate(0, 0.42, -0.105), 0x2f7d80]);
  return still(u, list, 'folding-chair', { glow: 0.3 });
}
export function flask(u) {
  return still(u, [[lathe([[0.001, 0], [0.042, 0.004], [0.045, 0.02], [0.045, 0.12], [0.032, 0.14], [0.02, 0.15], [0.02, 0.165], [0.001, 0.167]], 1, 32), 0x1f8a70], [G.torus(0.045, 0.006, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.1, 0), 0xd8d0c4]], 'flask', { glow: 0.32, roughness: 0.4 });
}
export function cup(u) {
  return still(u, [[lathe([[0.001, 0], [0.028, 0], [0.033, 0.055], [0.029, 0.055], [0.025, 0.008], [0.001, 0.008]], 1, 28), 0xf4efe4], [ball(0.028, 0, 0.042, 0, 1, 0.12, 1), 0x9a5a20]], 'cup', { glow: 0.34 });
}
