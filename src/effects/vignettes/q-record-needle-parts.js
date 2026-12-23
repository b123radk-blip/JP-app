// Props of the listening corner: walnut turntable, the vinyl record, the S-shaped tonearm, sleeves and a small tube amp.
// Turntable local frame (lengths x u): origin at the middle of its front bottom edge, z runs back to -DEEP, y up.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox, glow } from './scene-kit.js';

export const DEEP = 0.84, DISC = 0.378, LABEL = 0.128, TOP = 0.137;   // disc radius, label radius, height of the disc's face
export const C = [-0.1, -0.42], P = [0.39, -0.66], ARM = 0.52, AXIS = 0.2; // disc middle, arm pivot, pivot to stylus, arm height
const cyl = (r0, r1, h, x, y, z, seg = 40) => G.cyl(r0, r1, h, x, y, z, 0, 0, 0, seg);

export function deck(u) {
  const g = new THREE.Group(); g.name = 'deck';
  const wood = mat.wood(u, 0x6b3a1f, { along: 'x', gloss: 0.3, light: 0.24 });
  g.add(solid(u, wood, 'plinth', rbox(1.06, 0.092, DEEP, 0.022).translate(0, 0.046, -DEEP / 2)));
  // platter, mat, spindle post of the arm, arm rest, knobs
  g.add(still(u, [
    [lathe([[0, 0.09], [0.388, 0.09], [0.397, 0.096], [0.397, 0.112], [0.39, 0.122], [0.375, 0.124], [0, 0.124]]).translate(C[0], 0, C[1]), 0x8d8f93],
    [G.torus(0.3975, 0.003, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(C[0], 0.104, C[1]), 0x45464a],
    [cyl(0.066, 0.072, 0.03, P[0], 0.105, P[1]), 0x2a2b2e], [cyl(0.044, 0.048, 0.055, P[0], 0.14, P[1]), 0xa9abae], [cyl(0.028, 0.028, 0.04, P[0], 0.18, P[1]), 0x76787c],
    [cyl(0.012, 0.016, 0.085, P[0], 0.13, P[1] + 0.34, 16), 0xa9abae], [G.torus(0.017, 0.006, Math.PI, P[0], 0.182, P[1] + 0.34, Math.PI), 0x1d1d20],
    [cyl(0.045, 0.048, 0.022, -0.45, 0.103, -0.07), 0xa9abae], [cyl(0.034, 0.036, 0.012, -0.45, 0.12, -0.07), 0x35363a],
    [G.sphere(0.008, -0.45, 0.127, -0.047), 0xffb060],
    [rbox(0.05, 0.014, 0.022, 0.006).translate(0.43, 0.099, -0.07), 0x9a9ca0], [rbox(0.05, 0.014, 0.022, 0.006).translate(0.36, 0.099, -0.07), 0x9a9ca0],
  ], 'deck-metal', { glow: 0.16, roughness: 0.38 }));
  // a sloped dark stand under it, so that it stands on something
  const side = new THREE.Shape(); const cs = Math.cos(TILT), sn = Math.sin(TILT);
  side.moveTo(0, 0); side.lineTo(DEEP * cs, DEEP * sn); side.lineTo(DEEP * cs, -0.135); side.lineTo(0, -0.135); side.closePath();
  const stand = new THREE.ExtrudeGeometry(side, { depth: 1.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -0.51).rotateY(Math.PI / 2);
  const s = solid(u, mat.wood(u, 0x32190e, { gloss: 0.08, light: 0.2 }), 'stand', stand); s.position.y = -0.008 * u;
  return { group: g, stand: s };
}
export const TILT = 0.66;

// the record: a still disc drawn by a shader (it is round, so only the label has to turn). Two fans of light stay put;
// ripples of warm light run along the grooves away from the needle's radius.
export function record(u) {
  const U = { needle: { value: new THREE.Vector2(0.3, 0.7) }, k: { value: 0 }, beat: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec2 needle; uniform float k, beat; varying vec2 q; uniform float R;
      float band(float r, float at, float w){ return 1. - smoothstep(w, w + fwidth(r) * 1.5, abs(r - at)); }
      void main(){ float r = length(q) / R, a = atan(q.y, q.x), lab = ${(LABEL / DISC).toFixed(3)};
        float fine = r * 330., gr = sin(fine) * (1. - smoothstep(.9, 2.4, fwidth(fine)));
        float mid = r * 128., gm = (sin(mid) * .6 + sin(mid * .37 + 2.) * .4) * (1. - smoothstep(.9, 2.4, fwidth(mid)));
        float play = smoothstep(lab + .1, lab + .12, r) * (1. - smoothstep(.945, .96, r));
        float gap = max(band(r, .575, .006), max(band(r, .72, .006), band(r, .86, .006)));
        float groove = play * (1. - gap);
        vec3 col = vec3(.04, .037, .04) + groove * (.022 * gm + .012 * gr) - gap * vec3(.026) + (1. - play) * vec3(.012);
        // the two standing fans of light
        float c = abs(cos(a + .72)), fan = pow(c, 22.) * 1.15 + pow(c, 6.) * .38;
        float rad = smoothstep(lab, lab + .25, r) * (1. - .25 * smoothstep(.8, 1., r));
        col += vec3(.95, .84, .72) * fan * rad * (groove * (.62 + .28 * gm + .14 * gr) + (1. - play) * .3 + gap * .1);
        // ripples from the needle, in the rhythm of slow music
        float rn = length(needle), an = atan(needle.y, needle.x), d = abs(r * R - rn);
        float da = atan(sin(a - an), cos(a - an));
        float w = d / .043 - beat, id = floor(w + .5), f = w - id;
        float line = exp(-f * f * 46.) * (mod(id, 2.) < .5 ? 1. : .6);
        float reach = exp(-d / .17) * (.28 + .72 * exp(-da * da * .55));
        col += vec3(1., .62, .24) * k * reach * line * 1.2 * play;
        col += vec3(1., .72, .38) * k * exp(-dot(q - needle, q - needle) / .0006) * .8;
        // the rounded lip and a thin shine on it
        col += vec3(.5, .42, .36) * band(r, .985, .005) * (.25 + fan);
        gl_FragColor = vec4(col, 1.); }` });
  U.R = { value: DISC };
  const face = new THREE.CircleGeometry(DISC, 128).rotateX(-Math.PI / 2);
  const g = new THREE.Group(); g.name = 'record';
  const top = new THREE.Mesh(face, m); top.name = 'record-face'; top.scale.setScalar(u); g.add(top);
  // the shader reads the unscaled geometry, so q is in u
  const edge = still(u, [[lathe([[DISC - 0.006, -0.0135], [DISC, -0.009], [DISC + 0.002, -0.004], [DISC, -0.001]]), 0x141316]], 'record-edge', { glow: 0.2, roughness: 0.3 });
  g.add(edge);
  return { group: g, U };
}

// the paper label that turns: orange, two pressed rings, one cream mark off centre, the spindle
export function label(u) {
  const flat = (r, y) => cyl(r, r, 0.002, 0, y, 0, 56);
  return still(u, [
    [flat(LABEL, 0.001), 0xd8601a],
    [G.torus(LABEL * 0.86, 0.0022, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.002, 0), 0x9a3d0c],
    [G.torus(LABEL * 0.34, 0.0022, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.002, 0), 0x9a3d0c],
    [cyl(0.021, 0.021, 0.002, 0, 0.0028, LABEL * 0.61, 24), 0xfff0d0],
    [cyl(0.009, 0.01, 0.024, 0, 0.014, 0, 20), 0xc9ccd0], [G.sphere(0.009, 0, 0.026, 0), 0xc9ccd0],
  ], 'label', { glow: 0.42, roughness: 0.7 });
}

// the tonearm in its own frame: pivot at the origin, stylus tip at (0, TOP - AXIS, ARM)
export function tonearm(u) {
  const drop = TOP - AXIS;
  return still(u, [
    [tube([[0, 0, -0.07], [0, 0, 0.09], [0.012, 0, 0.16], [0.038, 0, 0.23], [0.036, 0, 0.3], [0.012, 0, 0.38], [0, 0, 0.45], [0, 0, 0.475]], 0.0125), 0xd9dbdf],
    [G.cyl(0.042, 0.042, 0.07, 0, 0, -0.095, Math.PI / 2, 0, 0, 32), 0x9c9ea3], [G.cyl(0.044, 0.044, 0.008, 0, 0, -0.072, Math.PI / 2, 0, 0, 32), 0x333438],
    [G.sphere(0.033, 0, 0, 0), 0xb4b6ba],
    [G.cyl(0.018, 0.018, 0.028, 0, 0, 0.47, Math.PI / 2, 0, 0, 20), 0x8a8c90],
    [pillow(0.058, 0.02, 0.095, 0.35).translate(0, -0.004, 0.52), 0xe4e6ea],
    [pillow(0.042, 0.03, 0.055, 0.3).translate(0, -0.028, 0.522), 0xc8461a],
    [G.cyl(0.0045, 0.0008, -drop - 0.04, 0, (drop - 0.04) / 2, 0.52, 0, 0, 0, 10), 0xf4f4f4],
    [tube([[0.026, 0, 0.525], [0.05, 0.004, 0.53], [0.065, 0.016, 0.535]], 0.0045), 0xd9dbdf],
  ], 'tonearm', { glow: 0.24, roughness: 0.28 });
}

// thin sleeves standing close together, dim and soft behind the deck; one faces out, its record peeking from the top
export function sleeves(u) {
  const col = [0x5b3a34, 0x2f4a52, 0x8a7a5e, 0x403450, 0xa89a82, 0x6e3326, 0x2c3a2e, 0x7a5a50, 0x384466, 0x94703a, 0xb4aa98, 0x4a2a30];
  const list = []; let x = -0.19;
  for (let i = 0; x < 0.19; i++) {
    const w = 0.009 + 0.004 * ((i * 7) % 3), h = 0.63 + 0.004 * ((i * 5) % 3), lean = i % 13 === 12 ? 0.055 : 0.004 * ((i % 3) - 1);
    list.push([rbox(w, h, 0.03, 0.003).translate(0, h / 2, 0).rotateZ(lean).translate(x + w / 2, 0, 0), col[(i * 5) % col.length]]);
    x += w + 0.003 + (i % 13 === 11 ? 0.035 : 0);
  }
  // the cover facing out: a square with a plain round design
  const face = (geo) => geo.translate(0, 0.315, 0).rotateZ(0.035).translate(-0.36, 0, 0.012);
  list.push([face(rbox(0.32, 0.63, 0.014, 0.004)), 0x2f5a60],
    [face(G.cyl(0.095, 0.095, 0.004, 0, 0.15, 0.009, Math.PI / 2, 0, 0, 40)), 0xc08a48], [face(G.cyl(0.042, 0.042, 0.004, 0, 0.15, 0.012, Math.PI / 2, 0, 0, 32)), 0x7a2e20],
    [face(rbox(0.28, 0.006, 0.004, 0.002).translate(0, 0.273, 0.008)), 0xb4aa98]);
  return still(u, list, 'sleeves', { glow: 0.17, roughness: 0.95 });
}

// a small amplifier with two tubes on a short shelf; .set(k) breathes their glow
export function amp(u) {
  const g = new THREE.Group(); g.name = 'amp';
  g.add(solid(u, mat.wood(u, 0x4a2a18), 'shelf', rbox(0.37, 0.028, 0.14, 0.008).translate(0, -0.014, 0)));
  g.add(still(u, [
    [rbox(0.3, 0.105, 0.11, 0.018).translate(0, 0.055, 0), 0x6a6258],
    [rbox(0.11, 0.05, 0.008, 0.004).translate(-0.065, 0.058, 0.057), 0xd8a050], [rbox(0.003, 0.038, 0.004, 0.001).translate(-0.045, 0.056, 0.063), 0x5a1c10],
    [G.cyl(0.031, 0.033, 0.022, 0.055, 0.055, 0.062, Math.PI / 2, 0, 0, 32), 0xc2c4c8], [rbox(0.005, 0.024, 0.004, 0.0015).translate(0.055, 0.069, 0.075), 0x26262a],
    [G.cyl(0.012, 0.013, 0.016, 0.118, 0.036, 0.06, Math.PI / 2, 0, 0, 20), 0xc2c4c8], [G.sphere(0.006, 0.118, 0.078, 0.057), 0xff9a3a],
    ...[-0.065, 0.065].flatMap((x) => [[cyl(0.035, 0.037, 0.022, x, 0.117, 0, 24), 0x26262a], [rbox(0.022, 0.066, 0.01, 0.004).translate(x, 0.165, 0), 0x77706a]]),
  ], 'amp-body', { glow: 0.2, roughness: 0.4 }));
  const hot = still(u, [-0.065, 0.065].map((x) => [G.capsule(0.0075, 0.04, x, 0.163, 0.008, 0), 0xffa040]), 'filaments', { glow: 1 }); g.add(hot);
  const glass = solid(u, mat.glass(0xffd8b0, 0.2), 'tubes', ...[-0.065, 0.065].map((x) => new THREE.LatheGeometry([[0.029, 0], [0.031, 0.065], [0.027, 0.09], [0.012, 0.104], [0.001, 0.108]].map(([r, y]) => new THREE.Vector2(r, y)), 28).translate(x, 0.126, 0)));
  g.add(glass);
  const halos = [-0.065, 0.065].map((x) => { const h = glow(u, { color: 0xff8a2a, w: 0.17 }); h.position.set(x * u, 0.168 * u, 0.04 * u); g.add(h); return h; });
  return { group: g, set: (k) => halos.forEach((h) => h.set(k)) };
}

// the one warm lamp, off to the right: baked into the props' own materials, so it lights the corner and not the word
export function lamplit(root, k = 0.55) {
  const done = new Map();
  root.traverse((o) => {
    const from = o.material;
    if (!from?.isMeshStandardMaterial || from.transparent) return;
    if (!done.has(from)) {
      const m = from.clone(), before = from.onBeforeCompile, key = from.customProgramCacheKey();
      m.onBeforeCompile = (s, r) => {
        before.call(m, s, r);
        s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .5, .18) * ${k.toFixed(2)} * pow(max(0., dot(normal, normalize((viewMatrix * vec4(.85, .42, .32, 0.)).xyz)) * .75 + .25), 1.6);`);
      };
      m.customProgramCacheKey = () => `${key}-lamp${k}`;
      done.set(from, m);
    }
    o.material = done.get(from);
  });
}
