// Props of 聞こえる (q-through-the-wall): the cut house, armchair, newspaper, glass, violin, stand, cat and the sound arcs.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe, V3 } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const box = (w, h, d, x, y, z, r = 0.006, seg = 1) => rbox(w, h, d, r, seg).translate(x, y, z);

export function house(u) {
  const g = new THREE.Group(); g.name = 'house';
  // back walls: teal (his side), mustard in shadow (next door)
  g.add(solid(u, mat.plaster(u, 0x1d5c64), 'wall-teal', box(0.8, 0.98, 0.03, 0.535, 0.49, -0.3)));
  g.add(solid(u, mat.plaster(u, 0x93691c), 'wall-mustard', box(0.43, 0.98, 0.03, 1.255, 0.49, -0.3)));
  const floor = solid(u, mat.wood(u, 0x6e4426), 'floor', box(1.36, 0.035, 0.5, 0, -0.018, -0.05));
  floor.position.x = 0.8 * u; floor.rotation.x = 0.14; g.add(floor);
  const bricks = [], mortar = [box(0.104, 0.98, 0.47, 0.985, 0.49, -0.05)];
  const reds = [0xa9452f, 0x983a28, 0xb35237, 0xa03f2c];
  for (let r = 0; r < 18; r++) {
    const y = 0.027 + r * 0.0545, zs = r % 2 ? [-0.29, -0.2, -0.07, 0.06, 0.19] : [-0.29, -0.14, -0.005, 0.125, 0.19];
    for (let i = 0; i < zs.length - 1; i++) bricks.push([box(0.116, 0.046, zs[i + 1] - zs[i] - 0.01, 0.985, y, (zs[i] + zs[i + 1]) / 2), reds[(r * 3 + i) % 4]]);
  }
  g.add(still(u, [...mortar.map((m) => [m, 0xa8896c]), ...bricks], 'brick-wall', { glow: 0.22 }));
  const timber = 0x3d2617, tiles = [];
  const frame = [box(0.034, 1, 0.5, 0.13, 0.48, -0.05), box(0.034, 1, 0.5, 1.47, 0.48, -0.05), box(1.37, 0.045, 0.5, 0.8, 1.0, -0.05), box(1.37, 0.03, 0.02, 0.8, -0.048, 0.2)];
  g.add(still(u, frame.map((f) => [f, timber]), 'timber', { glow: 0.2 }));
  const slope = Math.atan2(0.14, 0.72);
  for (const s of [1, -1]) for (let i = 0; i < 17; i++) {
    const k = i / 16, x = 0.8 - s * (0.72 - k * 0.72), y = 1.035 + 0.14 * k;
    tiles.push([box(0.058, 0.02, 0.5, 0, 0, -0.05, 0.008, 1).rotateZ(s * (slope + 0.09)).translate(x, y, 0), i % 2 ? 0x2c3440 : 0x353e4c]);
  }
  const gable = new THREE.Shape([[-0.7, 0], [0.7, 0], [0, 0.135]].map(([x, y]) => new THREE.Vector2(x, y)));
  tiles.push([new THREE.ExtrudeGeometry(gable, { depth: 0.02, bevelEnabled: false }).translate(0.8, 1.02, -0.29).toNonIndexed(), 0xcdb99a]);
  tiles.push([box(0.07, 0.11, 0.08, 0.42, 1.12, -0.1), 0x983a28], [box(0.09, 0.025, 0.1, 0.42, 1.175, -0.1), 0x2c3440]);
  g.add(still(u, tiles, 'roof', { glow: 0.25 }));
  // small things on the walls
  g.add(still(u, [
    [box(0.17, 0.14, 0.02, 0.31, 0.78, -0.275), 0xc9a35a], [box(0.135, 0.105, 0.012, 0.31, 0.78, -0.263), 0xe9dcc0],
    [ball(0.028, 0.335, 0.795, -0.258, 1, 1, 0.15), 0xc8573a], [ball(0.075, 0.3, 0.735, -0.258, 1, 0.45, 0.1), 0x3f7a62],
    [box(0.006, 0.19, 0.006, 1.34, 0.885, -0.2), 0x2a1b10], [lathe([[0.012, 0.05], [0.035, 0.03], [0.06, -0.01], [0.064, -0.02]]).translate(1.34, 0.77, -0.2), 0x7a3522],
    [ball(0.02, 1.34, 0.755, -0.2), 0xffd98a],
    [ring(0.2, 0.008, 0, 0, 0, 0.6).translate(0.45, 0.004, 0), 0xc8873a], [box(0.38, 0.006, 0.2, 0.45, 0.001, 0), 0x8c3b2c],
  ], 'decor', { glow: 0.3 }));
  return g;
}

export function armchair(u) {
  const c = 0xb9772c, d = 0x93591d, list = [
    [pillow(0.34, 0.09, 0.22, 0.3).translate(0, 0.165, -0.01), c], [box(0.34, 0.09, 0.22, 0, 0.085, -0.02, 0.02), d],
    [pillow(0.33, 0.4, 0.09, 0.38).rotateX(-0.08).translate(0, 0.37, -0.125), c],
    ...[-1, 1].flatMap((s) => [[pillow(0.085, 0.24, 0.23, 0.3).translate(s * 0.18, 0.17, -0.02), d], [pillow(0.105, 0.06, 0.24, 0.5).translate(s * 0.182, 0.29, -0.015), c],
      [G.cyl(0.014, 0.009, 0.045, s * 0.17, 0.022, 0.06), 0x3d2617], [G.cyl(0.014, 0.009, 0.045, s * 0.17, 0.022, -0.1), 0x3d2617]]),
  ];
  return still(u, list, 'armchair', { glow: 0.22 });
}

export function sideTable(u) {
  return still(u, [[lathe([[0.001, 0.4], [0.075, 0.4], [0.082, 0.39], [0.075, 0.38], [0.001, 0.38]]), 0x8a5630],
    [lathe([[0.018, 0.38], [0.012, 0.3], [0.02, 0.2], [0.011, 0.1], [0.022, 0.04], [0.065, 0.012], [0.07, 0]]), 0x6b4022]], 'side-table');
}

// a drinking glass, its middle at the origin, mouth up
export function glassTumbler(u) {
  const g = new THREE.Group(); g.name = 'glass';
  g.add(solid(u, mat.glass(0xcdeeff, 0.55), 'glass-wall', lathe([[0.03, -0.043], [0.034, -0.02], [0.041, 0.045]])));
  g.add(still(u, [[ring(0.041, 0.006, 0, 0.045), 0xf4fdff], [ring(0.031, 0.0055, 0, -0.043), 0xe8f8ff], [G.cyl(0.029, 0.029, 0.007, 0, -0.04, 0, 0, 0, 0, 28), 0xbfe2ee], [box(0.007, 0.07, 0.003, -0.02, 0, 0.033, 0.001).rotateZ(-0.09), 0xffffff], [box(0.004, 0.05, 0.003, 0.022, 0.004, 0.033, 0.001).rotateZ(0.09), 0xffffff]], 'glass-rims', { glow: 0.8 }));
  return g;
}

// an open newspaper facing +z, its middle at the origin
export function newspaper(u) {
  const list = [];
  for (const s of [-1, 1]) {
    const page = [[box(0.125, 0.19, 0.007, 0, 0, 0, 0.003), 0xeee8d8], [box(0.1, 0.016, 0.003, 0, 0.07, 0.004, 0.001), 0x45423e], [box(0.046, 0.05, 0.003, -s * 0.026, 0.022, 0.004, 0.001), 0x8d877c]];
    for (let i = 0; i < 9; i++) page.push([box(0.044, 0.0045, 0.002, s * 0.027, 0.047 - i * 0.015, 0.004, 0.001), 0x9a958a]);
    for (let i = 0; i < 4; i++) page.push([box(0.044, 0.0045, 0.002, -s * 0.026, -0.028 - i * 0.015, 0.004, 0.001), 0x9a958a]);
    for (const [geo, c] of page) list.push([geo.rotateY(-s * 0.2).translate(s * 0.061, 0, 0.012), c]);
  }
  return still(u, list, 'newspaper', { glow: 0.28 });
}

// violin, neck along +x, its belly facing +z, chin end at the origin
export function violin(u) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.bezierCurveTo(0, 0.045, 0.02, 0.056, 0.05, 0.054); s.bezierCurveTo(0.072, 0.052, 0.07, 0.03, 0.09, 0.028);
  s.bezierCurveTo(0.11, 0.028, 0.108, 0.044, 0.128, 0.043); s.bezierCurveTo(0.162, 0.042, 0.172, 0.022, 0.172, 0);
  s.bezierCurveTo(0.172, -0.022, 0.162, -0.042, 0.128, -0.043); s.bezierCurveTo(0.108, -0.044, 0.11, -0.028, 0.09, -0.028); s.bezierCurveTo(0.07, -0.03, 0.072, -0.052, 0.05, -0.054); s.bezierCurveTo(0.02, -0.056, 0, -0.045, 0, 0);
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -0.011);
  return still(u, [[body, 0xa4521f], [box(0.15, 0.017, 0.012, 0.185, 0, 0.02, 0.004), 0x1d1410], [box(0.05, 0.02, 0.012, 0.028, 0, 0.02, 0.004), 0x1d1410],
    [box(0.006, 0.036, 0.016, 0.085, 0, 0.022, 0.002), 0xe8d3a8], [G.torus(0.014, 0.008, 6.28, 0.268, 0.004, 0.014), 0x8a421a],
    ...[[0.247, 1], [0.247, -1]].map(([x, k]) => [ball(0.007, x, k * 0.018, 0.014, 0.8, 1.4, 0.8), 0x1d1410]),
    ...[-0.008, 0.008].map((y) => [box(0.04, 0.0036, 0.002, 0.103, y * 3.4, 0.017, 0.001), 0x2a160c]),
    ...[-0.006, -0.002, 0.002, 0.006].map((y) => [box(0.22, 0.0012, 0.0012, 0.145, y, 0.03, 0.0004), 0xf2eee2])], 'violin', { glow: 0.3 });
}
// the bow along +y from the hand at the origin
export function bow(u) {
  return still(u, [[G.cyl(0.004, 0.004, 0.3, 0, 0.14, 0.012, 0, 0, 0, 10), 0x5a2c14], [G.cyl(0.0022, 0.0022, 0.28, 0, 0.14, -0.002, 0, 0, 0, 8), 0xf6f1e2], [box(0.012, 0.03, 0.022, 0, 0.012, 0.005, 0.003), 0x1d1410]], 'bow');
}
export function musicStand(u) {
  const dark = 0x241a14, list = [[G.cyl(0.006, 0.006, 0.27, 0, 0.165, 0), dark], [box(0.13, 0.1, 0.008, 0, 0.34, 0), dark], [box(0.112, 0.085, 0.004, 0, 0.343, 0.007, 0.002), 0xe6dcc2], [box(0.14, 0.012, 0.025, 0, 0.29, 0.008), dark]];
  for (let i = 0; i < 4; i++) list.push([box(0.09, 0.003, 0.002, 0, 0.372 - i * 0.019, 0.01, 0.001), 0x6a6052]);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; list.push([tube([[0, 0.05, 0], [0.035 * Math.cos(a), 0.022, 0.035 * Math.sin(a)], [0.065 * Math.cos(a), 0.005, 0.065 * Math.sin(a)]], 0.005, 8), dark]); }
  return still(u, list, 'music-stand');
}

export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat';
  const w = 0xf1ece2, grey = 0x8d8a92, ink = 0x2a2026;
  g.add(still(u, [[lathe([[0.001, 0.16], [0.032, 0.15], [0.048, 0.11], [0.066, 0.055], [0.064, 0.015], [0.04, 0]], 0.9), w],
    [ball(0.03, -0.022, 0.016, 0.052, 1, 0.55, 1.2), w], [ball(0.03, 0.024, 0.016, 0.052, 1, 0.55, 1.2), w], [ball(0.036, -0.035, 0.09, -0.028, 1, 1.3, 0.8), grey],
    [tube([[0.02, 0.02, -0.055], [-0.07, 0.014, -0.03], [-0.085, 0.015, 0.035], [-0.03, 0.016, 0.075]], 0.016), grey]], 'cat-body'));
  const head = new THREE.Group(); head.name = 'cat-head'; head.position.set(0, 0.15 * u, 0.012 * u); g.add(head);
  const list = [[ball(0.064, 0, 0.042, 0, 1.08, 0.94, 0.95), w], [ball(0.02, -0.012, 0.022, 0.058, 1.1, 0.8, 0.7), 0xffffff], [ball(0.02, 0.012, 0.022, 0.058, 1.1, 0.8, 0.7), 0xffffff], [ball(0.007, 0, 0.033, 0.075), 0xe08a8a]];
  for (const s of [-1, 1]) {
    list.push([lathe([[0.027, 0], [0.018, 0.025], [0.006, 0.046], [0.001, 0.05]], 0.55).rotateZ(-s * 0.42).translate(s * 0.038, 0.082, 0), s < 0 ? grey : w]);
    list.push([lathe([[0.015, 0], [0.008, 0.022], [0.001, 0.034]], 0.4).rotateZ(-s * 0.42).translate(s * 0.039, 0.086, 0.012), 0xe7a2a0]);
    list.push([G.torus(0.012, 0.003, Math.PI, s * 0.027, 0.047, 0.061), ink]);
    for (const k of [-1, 1]) list.push([tube([[s * 0.025, 0.024, 0.065], [s * 0.065, 0.024 + k * 0.008, 0.055], [s * 0.098, 0.018 + k * 0.014, 0.035]], 0.0014, 8), 0xffffff]);
  }
  head.add(still(u, list, 'cat-face'));
  return { group: g, head };
}

// the sound: thin golden wave fronts from V, round in the violin's room, a narrowing fan through the wall to the ear E
export function soundArcs(u) {
  const U = { V: { value: new THREE.Vector2(1.29, 0.42) }, E: { value: new THREE.Vector2(0.55, 0.64) }, H: { value: new THREE.Vector2(1.22, 0.53) }, ph: { value: 0 }, k: { value: 1 } };
  const geo = new THREE.PlaneGeometry(1.32, 1.0).translate(0.8, 0.5, 0);
  const m = new THREE.Mesh(geo.clone().scale(u, u, u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, iu: { value: 1 / u } },
    vertexShader: 'uniform float iu; varying vec2 p; void main(){ p = position.xy * iu; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec2 V, E, H; uniform float ph, k; varying vec2 p;
      void main(){ vec2 q = p - V, e = E - V; float d = length(q), L = length(e); if (d < .075 || d > L + .004) discard;
        float ang = acos(clamp(dot(q, e) / (d * L), -1., 1.)), half_ = mix(3.2, .36, smoothstep(.09, .27, d));
        float thru = 1. - smoothstep(.93, 1.04, p.x), th = mix(.0105, .0092, thru);
        float s = (fract(d / .082 - ph * 15.) - .5) * .082, line = exp(-s * s / (th * th)), halo = exp(-s * s / (th * th * 6.));
        float a = (1. - smoothstep(half_ * .72, half_, ang)) * smoothstep(.075, .11, d);
        a *= smoothstep(.09, .15, length(p - H));
        vec3 gold = mix(vec3(1., .92, .55), vec3(1., .76, .12), thru);
        float al = a * max(line, halo * .28) * mix(.95, 1., thru) * k; if (p.x > .928 && p.x < 1.042) al *= .8;
        gl_FragColor = vec4(mix(gold, vec3(1., .97, .8), line * .35), al);
        #include <colorspace_fragment>
      }` }));
  m.name = 'sound-arcs'; m.renderOrder = 1; m.userData.flies = true; m.frustumCulled = false;
  return { mesh: m, U };
}
