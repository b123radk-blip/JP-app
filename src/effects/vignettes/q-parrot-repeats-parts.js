// Props of 発音 (q-parrot-repeats): the study, the teacher's chair, the parrot on its perch, the mirror and the sound ribbons.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r, 1).translate(x, y, z);

export function study(u) {
  const g = new THREE.Group(); g.name = 'study';
  g.add(solid(u, mat.plaster(u, 0x2c5049), 'wall', box(1.3, 1.02, 0.03, 0.8, 0.51, -0.34)));
  const floor = solid(u, mat.wood(u, 0x6b4126), 'floor', box(1.3, 0.035, 0.52, 0, -0.018, -0.07));
  floor.position.x = 0.8 * u; floor.rotation.x = 0.14; g.add(floor);
  const wood = 0x8a5530, l = [[box(1.3, 0.14, 0.02, 0.8, 0.07, -0.315), 0x5a3a26], [box(1.3, 0.018, 0.035, 0.8, 0.145, -0.31), 0x7a5034]];
  // the desk, a shelf of books, a picture
  l.push([box(0.46, 0.03, 0.22, 0.76, 0.3, -0.17, 0.008), wood], [box(0.42, 0.06, 0.18, 0.76, 0.255, -0.18), 0x754626], [ball(0.008, 0.76, 0.255, -0.085), 0xd9b35a]);
  for (const x of [0.56, 0.96]) for (const z of [-0.09, -0.25]) l.push([G.cyl(0.016, 0.01, 0.29, x, 0.145, z, 0, 0, 0, 12), 0x6b4022]);
  l.push([box(0.42, 0.022, 0.1, 0.48, 0.89, -0.28), wood], [box(0.02, 0.05, 0.06, 0.31, 0.855, -0.29), 0x5a3a26], [box(0.02, 0.05, 0.06, 0.65, 0.855, -0.29), 0x5a3a26]);
  let x = 0.29;
  [0x8c2f36, 0xc9a35a, 0x2f5c7a, 0xe6dcc2, 0x6a4a7a, 0x3f6b46, 0xa9572c, 0x2f5c7a, 0x8c2f36].forEach((c, i) => { const w = 0.022 + 0.008 * (i % 3), h = 0.09 + 0.014 * ((i * 7) % 4); l.push([box(w, h, 0.07, x + w / 2, 0.9 + h / 2, -0.28, 0.003), c], [box(w * 1.02, 0.008, 0.071, x + w / 2, 0.9 + h * 0.75, -0.28, 0.001), 0xe8cf8a]); x += w + 0.003; });
  l.push([box(0.22, 0.17, 0.02, 1.27, 0.91, -0.315), 0xc9a35a], [box(0.185, 0.135, 0.012, 1.27, 0.91, -0.303), 0xdfe8e4], [ball(0.05, 1.25, 0.875, -0.297, 1.5, 0.6, 0.08), 0x6c9a6a], [ball(0.02, 1.31, 0.94, -0.297, 1, 1, 0.1), 0xe8a24a]);
  l.push([box(0.62, 0.006, 0.26, 0.55, 0.002, 0.0), 0x7a2f33], [box(0.54, 0.007, 0.2, 0.55, 0.003, 0.0), 0xa8603a]);
  // lamp on the desk
  l.push([lathe([[0.001, 0.02], [0.038, 0.015], [0.04, 0]]).translate(0.6, 0.315, -0.2), 0xb8923e], [tube([[0.6, 0.33, -0.2], [0.59, 0.4, -0.2], [0.62, 0.45, -0.19]], 0.006, 12), 0xb8923e],
    [lathe([[0.022, 0.04], [0.035, 0.028], [0.055, -0.012], [0.058, -0.018]]).rotateZ(0.35).translate(0.635, 0.44, -0.185), 0x3f7a5a], [ball(0.018, 0.643, 0.423, -0.183), 0xffdf9a]);
  g.add(still(u, l, 'furniture', { glow: 0.24 }));
  const p = [];
  for (const [px, pz, s, n, y0] of [[0.2, -0.22, 1.25, 17, 0], [1.37, -0.18, 1.1, 15, 0], [0.9, -0.22, 0.55, 9, 0.315]]) {
    p.push([lathe([[0.001, 0], [0.04, 0.002], [0.056, 0.09], [0.062, 0.095], [0.062, 0.11], [0.05, 0.11]]).scale(s, s, s).translate(px, y0, pz), 0xb8603a]);
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = (0.03 + 0.06 * ((i * 0.618) % 1)) * s, h = (0.16 + 0.2 * ((i * 0.37) % 1)) * s, ex = px + Math.cos(a) * r * 1.2, ey = y0 + h + 0.03 * s, ez = pz + Math.sin(a) * r * 0.6;
      p.push([tube([[px, y0 + 0.1 * s, pz], [(px + ex) / 2, (y0 + 0.1 * s + ey) / 2 + 0.04 * s, (pz + ez) / 2], [ex, ey, ez]], 0.0035 * s, 8), 0x3f6b32], [ball(0.036 * s, 0, 0, 0, 0.55, 1, 0.16, 10).rotateZ(-Math.cos(a) * 0.9).translate(ex, ey, ez), i % 3 ? 0x5c9a44 : 0x7ab552]); }
  }
  g.add(still(u, p, 'plants', { glow: 0.24 }));
  return g;
}

export function chair(u) {
  const w = 0x6b4022, l = [[box(0.2, 0.03, 0.19, 0, 0.14, -0.01, 0.01), w], [pillow(0.19, 0.035, 0.18, 0.35).translate(0, 0.16, -0.005), 0xc9a35a]];
  for (const x of [-0.085, 0.085]) l.push([G.cyl(0.012, 0.009, 0.14, x, 0.07, 0.07, 0, 0, 0, 12), w], [G.cyl(0.013, 0.01, 0.46, x, 0.23, -0.09, 0, 0, 0, 12), w], [ball(0.017, x, 0.465, -0.09), w]);
  l.push([box(0.17, 0.05, 0.016, 0, 0.42, -0.092), w], [box(0.17, 0.03, 0.014, 0, 0.31, -0.092), w]);
  return still(u, l, 'chair');
}

export function perch(u) {
  const w = 0x8a5a34, br = 0xc29a48;
  return still(u, [[lathe([[0.001, 0.03], [0.05, 0.028], [0.1, 0.012], [0.105, 0], [0.001, 0]]), w], [G.cyl(0.016, 0.02, 0.36, 0, 0.19, 0), w],
    [G.cyl(0.017, 0.017, 0.24, 0, 0.365, 0, 0, 0, Math.PI / 2, 20), 0xa87446], [ball(0.022, -0.125, 0.365, 0), br], [ball(0.022, 0.125, 0.365, 0), br], [ring(0.022, 0.007, 0, 0.36), br]], 'perch');
}

// facing +z, its feet at the origin
export function parrot(u) {
  const bird = new THREE.Group(); bird.name = 'parrot';
  const red = 0xd9222c, blue = 0x1d55c4, yellow = 0xffc51c, horn = 0xf2e6cc, dark = 0x2a2428;
  const body = new THREE.Group(); body.name = 'parrot-body'; body.position.y = 0.015 * u; bird.add(body);
  const b = [[lathe([[0.001, 0.235], [0.05, 0.225], [0.072, 0.19], [0.086, 0.12], [0.07, 0.055], [0.035, 0.015], [0.001, 0]], 1.02).rotateX(0.14).translate(0, -0.004, -0.014), red]];
  for (const [x, len, c, a] of [[0, 0.3, red, 0], [-0.022, 0.23, blue, -0.1], [0.022, 0.23, blue, 0.1], [0, 0.2, yellow, 0]]) b.push([ball(0.022, 0, -len / 2, 0, 1, len / 0.044, 0.32).rotateZ(a).rotateX(0.42).translate(x, 0.05, c === yellow ? -0.05 : -0.068), c]);
  body.add(still(u, b, 'parrot-trunk', { glow: 0.3 }));
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'parrot-wing'; w.position.set(s * 0.077 * u, 0.175 * u, -0.01 * u); body.add(w);
    const list = [[ball(0.05, s * 0.004, -0.028, -0.002, 0.42, 1, 0.95), red], [ball(0.047, s * 0.012, -0.062, -0.016, 0.34, 0.8, 0.9), yellow]];
    for (let i = 0; i < 4; i++) list.push([ball(0.02, 0, -0.06, 0, 0.3, 3 - i * 0.25, 0.8).rotateX(0.42 + i * 0.09).translate(s * (0.012 - i * 0.002), -0.07, -0.012 - i * 0.012), i % 2 ? 0x17449e : blue]);
    w.add(still(u, list, 'parrot-pinion', { glow: 0.3 })); return w;
  });
  bird.add(still(u, [-1, 1].flatMap((s) => [-0.012, 0.012].map((dx) => [tube([[s * 0.033, 0.04, 0.0], [s * 0.033 + dx, 0.016, 0.022], [s * 0.033 + dx, -0.01, 0.024]], 0.008, 10), 0x6a6468])), 'parrot-feet'));
  const head = new THREE.Group(); head.name = 'parrot-head'; head.position.set(0, 0.225 * u, 0.005 * u); body.add(head);
  const h = [[ball(0.074, 0, 0.042, 0, 0.98, 1, 1, 40), red]];
  for (const s of [-1, 1]) {
    h.push([ball(0.038, s * 0.05, 0.048, 0.032, 0.6, 1, 1, 28), 0xfdf8ee], [ball(0.015, s * 0.07, 0.062, 0.042, 0.55, 1, 1), 0x0c0a10], [ball(0.0042, s * 0.079, 0.068, 0.047), 0xffffff], [G.torus(0.017, 0.0025, 6.28, 0, 0, 0).rotateY(Math.PI / 2 + s * 0.15).translate(s * 0.072, 0.062, 0.042), 0xf0c860]);
    for (let i = 0; i < 3; i++) h.push([tube([[s * 0.069, 0.03 - i * 0.012, 0.02], [s * 0.066, 0.028 - i * 0.012, 0.052]], 0.0018, 6), red]);
  }
  // the hooked upper beak
  h.push([ball(0.034, 0, 0.042, 0.066, 0.82, 0.95, 0.95, 28), horn], [ball(0.027, 0, 0.036, 0.09, 0.72, 0.95, 0.95, 24), horn], [ball(0.018, 0, 0.02, 0.102, 0.66, 1.1, 0.85), 0x8a7a64], [ball(0.01, 0, 0.004, 0.101, 0.6, 1.3, 0.8), dark]);
  head.add(still(u, h, 'parrot-face', { glow: 0.3 }));
  const jaw = new THREE.Group(); jaw.name = 'parrot-jaw'; jaw.position.set(0, 0.014 * u, 0.045 * u); head.add(jaw);
  jaw.add(still(u, [[ball(0.026, 0, -0.008, 0.021, 0.75, 0.6, 1.15), dark]], 'parrot-beak-low'));
  const tongue = still(u, [[ball(0.013, 0, 0, 0.02, 0.85, 0.55, 1.8), 0xe8737a]], 'parrot-tongue'); tongue.position.set(0, -0.001 * u, 0.028 * u); jaw.add(tongue);
  return { group: bird, body, head, jaw, wings, tongue };
}

// a round standing mirror, its glass facing +z, its foot at the origin
export function mirror(u) {
  const br = 0xd2a948;
  return still(u, [[lathe([[0.001, 0.016], [0.028, 0.012], [0.045, 0]]), br], [G.cyl(0.006, 0.008, 0.05, 0, 0.035, 0), br], [G.torus(0.064, 0.009, 6.28, 0, 0.12, 0), br], [ball(0.012, 0, 0.196, 0), br],
    [G.cyl(0.063, 0.063, 0.008, 0, 0.12, -0.002, Math.PI / 2, 0, 0, 36), 0xbfdcec],
    // the parrot's own beak and eye, seen in the glass
    [ball(0.036, 0.008, 0.115, 0.002, 1, 1.05, 0.08), 0xd9404a], [ball(0.018, -0.02, 0.115, 0.005, 1, 0.9, 0.1), 0xf2e6cc], [ball(0.008, -0.022, 0.098, 0.006, 1.2, 0.8, 0.1), 0xe8737a], [ball(0.012, 0.012, 0.128, 0.005, 1, 1, 0.1), 0xfdf8ee], [ball(0.005, 0.012, 0.128, 0.007, 1, 1, 0.1), 0x0c0a10],
    [box(0.006, 0.05, 0.002, -0.034, 0.142, 0.006, 0.001).rotateZ(0), 0xffffff]], 'mirror', { glow: 0.35 });
}

// a sound that can be seen: a flat ribbon from a mouth (S) into a stretch of x (A..B) at height Y, shaped there as
// kind 0 three even waves, 1 a crumpled zigzag, 2 three waves with the last one bent. Waves are measured from A, so two
// ribbons of kind 0 fit each other exactly.
export function ribbon(u, color, edge) {
  const U = { S: { value: new THREE.Vector2() }, A: { value: 0.52 }, B: { value: 0.86 }, Y: { value: 0.7 }, kind: { value: 0 }, grow: { value: 0 }, lead: { value: 1 }, dir: { value: 1 }, al: { value: 1 }, shine: { value: -1 }, W: { value: 0.03 },
    c: { value: new THREE.Color(color) }, e: { value: new THREE.Color(edge) }, uu: { value: u } };
  const geo = new THREE.PlaneGeometry(1, 1, 240, 1);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: `uniform vec2 S; uniform float A, B, Y, kind, lead, dir, W, uu, grow; varying vec3 q;
      float tri(float x){ return abs(fract(x) - .5) * 4. - 1.; }
      float wave(float w){ float env = smoothstep(0., .05, w) * smoothstep(1., .95, w);
        if (kind > .5 && kind < 1.5) return env * (tri(w * 4.3 + .2) * (.5 + .9 * fract(sin(floor(w * 8.6 + .4) * 7.3) * 43.7)) + .45 * tri(w * 11.7)) * .95;
        float y = sin(w * 18.84956);
        if (kind > 1.5 && w > .6667) { float z = (w - .6667) * 3.; y = mix(y, abs(fract(z * 1.5 + .25) - .5) * 1.1 - .2 - 2.2 * z * (1. - z), smoothstep(0., .08, z) * smoothstep(1., .92, z)); }
        return y; }
      vec2 line(float s){ // s 0..1: the first .2 is the way from the mouth
        float x0 = dir > 0. ? A : B, x1 = dir > 0. ? B : A;
        if (s < .2) { float k = s / .2; return vec2(mix(S.x, x0, k), mix(S.y, Y, k * k * (3. - 2. * k))); }
        float x = mix(x0, x1, (s - .2) / .8); return vec2(x, Y + .036 * wave((x - A) / (B - A))); }
      void main(){ float s = position.x + .5, from = .2 * (1. - lead), t = mix(from, 1., s);
        vec2 p = line(t), d = line(min(1., t + .004)) - line(max(0., t - .004)), n = normalize(vec2(-d.y, d.x) + vec2(0., 1e-6));
        float w = W * (.25 + .75 * smoothstep(from, from + .12, t)) * smoothstep(1., .965, t) * (.25 + .75 * smoothstep(0., .035, grow - s + step(.999, grow))) + .004;
        p += n * position.y * w;
        q = vec3(s, position.y * 2., p.x);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p * uu, 0., 1.); }`,
    fragmentShader: `uniform vec3 c, e; uniform float grow, al, shine, A, B; varying vec3 q;
      void main(){ if (q.x > grow) discard; float w = (q.z - A) / (B - A);
        vec3 col = c * (.92 + .16 * cos(w * 37.7)) + .22 * exp(-pow((q.y - .25) * 3.4, 2.));
        col = mix(col, e, smoothstep(.55, .82, abs(q.y)));
        col += .45 * exp(-pow((w - shine) * 9., 2.));
        gl_FragColor = vec4(col, al);
        #include <colorspace_fragment>
      }` }));
  m.name = 'ribbon'; m.frustumCulled = false; m.renderOrder = 4; m.userData.flies = true;
  return { mesh: m, U };
}
