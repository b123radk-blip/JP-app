// Props of q-tv-sofa: a dark living room lit only by the television. Every surface of the room uses one "screen-lit"
// material (colour and strength of the light come from the picture on the screen), so the room changes with the programme.
import * as THREE from 'three';
import { solid, rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';
import { pillow, ball, tube, lathe } from './toy-people-kit.js';

const VS = 'varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
export function lights() { return { tint: { value: new THREE.Vector3(0.35, 0.6, 0.95) }, tv: { value: new THREE.Vector3() }, uu: { value: 1 } }; }
export function lit(U, color, { amb = 0.3, gain = 1.9, rim = 0.5 } = {}) {
  const c = new THREE.Color().setHex(color, THREE.LinearSRGBColorSpace);
  return new THREE.ShaderMaterial({ uniforms: { ...U, base: { value: c }, amb: { value: amb }, gain: { value: gain }, rim: { value: rim } }, vertexShader: VS,
    fragmentShader: `uniform vec3 base, tint, tv; uniform float uu, amb, gain, rim; varying vec3 vW, vN;
    void main(){ vec3 n = normalize(vN), L = tv - vW, V = normalize(cameraPosition - vW); float d = length(L) / uu; L = normalize(L);
      float dif = max(0., dot(n, L) * .8 + .2), fall = 1. / (1. + d * d * 1.5), e = pow(1. - abs(dot(n, V)), 2.5) * smoothstep(-.2, .7, n.y + .25);
      vec3 col = base * (amb * vec3(.55, .6, .85) + tint * dif * fall * gain) + tint * e * rim * (.4 + fall);
      gl_FragColor = vec4(col, 1.); }` });
}

// the television's pictures: sea with a boat, a racing car, a hot-air balloon; a soft wipe between them
const LOOP = 9;
export const WIPES = [2.3, 4.7, 8.55], WIPE = 0.45;
export function screen(u, w, h) {
  const U = { v: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float v; varying vec2 q; const float A = ${(w / h).toFixed(3)};
    float fill(float d){ return 1. - smoothstep(-.004, .004, d); }
    float box(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
    float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
    void put(inout vec3 c, vec3 k, float d){ c = mix(c, k, fill(d)); }
    float wave(float x, float y, float f, float s, float a, float t){ return y + a * sin(x * f + t * s) + a * .4 * sin(x * f * 2.3 - t * s * 1.4 + y * 9.); }
    vec3 sea(vec2 p, float t){
      vec3 c = mix(vec3(.80,.90,.98), vec3(.30,.58,.92), smoothstep(.55, 1., p.y));
      put(c, vec3(1.,.95,.72), length(p - vec2(1.38,.80)) - .075);
      float bx = .46 + .15 * t;
      for (int i = 0; i < 4; i++) { float k = float(i), y0 = .53 - k * .13, f = 15. - k * 2.6, s = 1.6 + k * .35, am = .012 + k * .008;
        if (i == 2) { float by = wave(bx, y0, f, s, am, t); vec2 b = p - vec2(bx, by + .045); float r = .07 * sin(t * 2.1); b = mat2(cos(r), sin(r), -sin(r), cos(r)) * b;
          put(c, vec3(.35,.2,.14), seg(b, vec2(.005,.02), vec2(.005,.34)) - .008);
          put(c, vec3(.99,.98,.94), max(max(-(b.x - .025), b.y - .33 + (b.x - .025) * 1.55), .05 - b.y));
          put(c, vec3(.93,.36,.22), max(max(b.x + .012, b.y - .25 - (b.x + .012) * 1.45), .065 - b.y));
          put(c, vec3(.55,.13,.12), max(max(b.y - .032, -b.y - .055), abs(b.x) - .16 - b.y * 1.2)); }
        float e = wave(p.x, y0, f, s, am, t);
        vec3 wc = mix(vec3(.22,.55,.78), vec3(.02,.20,.45), k / 3.);
        put(c, wc + (.1 * smoothstep(e - .06, e, p.y)), p.y - e);
        c = mix(c, vec3(.82,.93,.97), fill(abs(p.y - e) - .006) * .75); }
      return c; }
    vec3 race(vec2 p, float t){
      vec3 c = mix(vec3(.93,.93,.90), vec3(.45,.68,.93), smoothstep(.6, 1., p.y));
      float x = p.x + t * .08; put(c, vec3(.40,.58,.38), p.y - (.68 + .06 * sin(x * 4.) + .03 * sin(x * 9.)));
      put(c, vec3(.34,.62,.24), p.y - .58);
      put(c, vec3(.27,.27,.30), max(p.y - .48, .09 - p.y));
      float sx = p.x + t * .38;
      for (int i = 0; i < 2; i++) { float y = i == 0 ? .515 : .06, hh = i == 0 ? .034 : .042;
        put(c, fract(sx / .28) < .5 ? vec3(.90,.13,.10) : vec3(.97,.96,.93), abs(p.y - y) - hh); }
      put(c, vec3(.85,.85,.82), max(abs(p.y - .15) - .008, (fract((p.x + t * .55) / .45) - .5) * .45));
      vec2 b = p - vec2(1.02 + .07 * sin(t * 1.3), .27 + .004 * sin(t * 11.));
      put(c, vec3(.13,.13,.15), box(b - vec2(0.,-.085), vec2(.43,.025), .02));
      vec3 body = vec3(.10,.36,.95);
      put(c, body, box(b - vec2(.02,0.), vec2(.34,.065), .05));
      put(c, body, max(length((b - vec2(.33,-.045)) * vec2(.55,1.)) - .09, -b.y - .065));
      put(c, body, max(length((b - vec2(-.08,.05)) * vec2(.8,1.)) - .12, -b.y));
      put(c, vec3(.75,.9,1.), max(length((b - vec2(-.04,.07)) * vec2(.8,1.)) - .066, .06 - b.y));
      put(c, vec3(.98,.98,.96), box(b - vec2(.04,.012), vec2(.33,.016), .014));
      put(c, body * .6, box(b - vec2(-.36,.08), vec2(.018,.07), .008));
      put(c, body, box(b - vec2(-.37,.155), vec2(.085,.024), .016));
      for (int i = 0; i < 2; i++) { vec2 r = b - vec2(i == 0 ? -.24 : .27, -.07); float l = length(r), a = atan(r.y, r.x) + t * 6.;
        put(c, vec3(.05,.05,.06), l - .112); put(c, vec3(.82,.84,.88), l - .058);
        put(c, vec3(.3,.31,.35), max(l - .047, .24 - abs(sin(a * 2.5)))); put(c, vec3(.9,.9,.92), l - .016); }
      for (int i = 0; i < 3; i++) { float k = float(i), y = .02 - k * .04, x0 = -.46 - .05 * sin(t * 5. + k * 2.);
        c = mix(c, vec3(1.), fill(seg(b, vec2(x0 - .2 + k * .03, y), vec2(x0, y)) - .005) * .6); }
      return c; }
    vec3 air(vec2 p, float t){
      vec3 c = mix(vec3(.99,.90,.72), vec3(.38,.64,.94), smoothstep(.38, .95, p.y));
      for (int i = 0; i < 3; i++) { float k = float(i); vec2 o = p - vec2(.2 + k * .66 - .025 * t, .74 + .12 * sin(k * 2.4));
        float d = min(length(o * vec2(1.,1.8)) - .08, min(length((o - vec2(.09,-.01)) * vec2(1.,1.8)) - .06, length((o + vec2(.09,.012)) * vec2(1.,1.8)) - .055));
        c = mix(c, vec3(1.), fill(d) * .8); }
      put(c, vec3(.52,.60,.34), p.y - (.40 + .035 * sin(p.x * 3.4 + 1.)));
      float gy = .36 + .015 * sin(p.x * 5.); float z = 1. / max(.04, gy - p.y + .06), gx = (p.x - .86) * z;
      float band = floor(z * .55), col = floor(gx * .16 + band * .37);
      vec3 f = mod(band + col, 3.) < .5 ? vec3(.98,.80,.18) : (mod(band + col, 3.) < 1.5 ? vec3(.91,.68,.14) : vec3(.99,.88,.36));
      f *= .94 + .06 * sin(gx * 9.) * smoothstep(.0, .2, gy - p.y);
      put(c, f, p.y - gy);
      for (int i = 0; i < 7; i++) { float k = float(i); put(c, vec3(.22,.38,.16), length((p - vec2(.12 + k * .26 + .06 * sin(k * 5.), .355 - .03 * sin(k * 3.))) * vec2(1.,1.2)) - .022 - .008 * sin(k * 7.)); }
      vec2 s = p - vec2(.36 - .01 * t, .56 + .012 * t);
      put(c, vec3(.55,.30,.55), length(s * vec2(1.15,1.)) - .055); put(c, vec3(.4,.25,.15), box(s - vec2(0.,-.085), vec2(.014,.011), .003));
      vec2 b = p - vec2(.90 + .03 * t, .60 + .022 * t);
      float ny = clamp(-b.y / .24, 0., 1.), rad = b.y > 0. ? sqrt(max(0., .0484 - b.y * b.y)) : mix(.22, .05, ny * ny * .5 + ny * .5);
      float d = max(abs(b.x) - rad, max(-b.y - .235, b.y - .22));
      float a = asin(clamp(b.x / max(rad, .001), -1., 1.)) / 1.5708;
      vec3 gore = mod(floor(a * 3.5 + 3.5), 2.) < .5 ? vec3(.90,.18,.14) : vec3(.99,.95,.86);
      put(c, gore * (1. - .28 * a * a - .15 * smoothstep(.0, .3, b.x)), d);
      put(c, vec3(.2,.32,.7), max(d, abs(b.y + .02) - .028));
      put(c, vec3(.3,.2,.15), min(seg(b, vec2(-.045,-.233), vec2(-.035,-.31)), seg(b, vec2(.045,-.233), vec2(.035,-.31))) - .004);
      put(c, vec3(.55,.32,.14), box(b - vec2(0.,-.33), vec2(.048,.032), .01));
      return c; }
    vec3 show(int i, vec2 p){ if (i == 0) return sea(p, mod(v + ${(LOOP - WIPES[2]).toFixed(2)}, ${LOOP.toFixed(1)})); if (i == 1) return race(p, v - ${WIPES[0].toFixed(2)}); return air(p, v - ${WIPES[1].toFixed(2)}); }
    void main(){ vec2 p = vec2(q.x * A, q.y); vec3 c;
      int cur = 0, nxt = 0; float k = -1.;
      if (v >= ${WIPES[0]} && v < ${WIPES[1]}) cur = 1; else if (v >= ${WIPES[1]} && v < ${WIPES[2]}) cur = 2;
      ${WIPES.map((s, i) => `if (v >= ${s.toFixed(2)} && v < ${(s + WIPE).toFixed(2)}) { cur = ${i}; nxt = ${(i + 1) % 3}; k = smoothstep(0., 1., (v - ${s.toFixed(2)}) / ${WIPE}); }`).join('\n      ')}
      c = show(cur, p);
      if (k >= 0.) c = mix(c, show(nxt, p), smoothstep(-.12, .12, k * 1.24 - .12 - q.x));
      c *= 1. - .12 * pow(length(q - .5) * 1.4, 4.);
      gl_FragColor = vec4(c, 1.); }` }));
  m.name = 'screen'; m.userData.set = (v) => { U.v.value = v; };
  return m;
}

// the wall behind: fades out at its edges, holds the light of the screen
export function wall(u, U) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5 * u, 1.3 * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 tint; varying vec2 q; void main(){ vec2 p = (q - .5) * vec2(1.5, 1.3); float g = exp(-dot(p * vec2(1.4, 2.1), p * vec2(1.4, 2.1)) * 2.2);
      vec3 c = vec3(.045,.045,.085) + tint * g * .7; float e = smoothstep(0., .22, q.x) * smoothstep(1., .8, q.x) * smoothstep(0., .12, q.y) * smoothstep(1., .7, q.y);
      gl_FragColor = vec4(c, e * .96); }` }));
  m.name = 'wall'; m.renderOrder = -1; return m;
}

export function furniture(u, U) {
  const g = new THREE.Group(); g.name = 'furniture';
  const add = (name, m, ...geos) => { const o = solid(u, m, name, ...geos); g.add(o); return o; };
  const at = (geo, x, y, z) => geo.translate(x, y, z);
  // the sofa, seen from behind
  add('sofa', lit(U, 0x3f7078, { amb: 0.55, gain: 2.4, rim: 0.85 }),
    at(rbox(0.72, 0.21, 0.11, 0.05, 6), 0.56, 0.125, 0.25), at(pillow(0.38, 0.09, 0.13, 0.45), 0.39, 0.215, 0.245), at(pillow(0.38, 0.09, 0.13, 0.45), 0.74, 0.215, 0.245),
    at(rbox(0.1, 0.25, 0.17, 0.048, 6), 0.195, 0.147, 0.24), at(rbox(0.11, 0.25, 0.17, 0.052, 6), 0.935, 0.147, 0.24));
  add('seams', lit(U, 0x1d363e, { amb: 0.5, rim: 0 }), tube([[0.56, 0.04, 0.307], [0.562, 0.14, 0.308], [0.563, 0.215, 0.305]], 0.003), tube([[0.25, 0.212, 0.305], [0.56, 0.214, 0.31], [0.88, 0.212, 0.305]], 0.003));
  add('piping', lit(U, 0x5d98a0, { amb: 0.4, gain: 2, rim: 0.3 }), tube([[0.25, 0.232, 0.3], [0.4, 0.236, 0.311], [0.56, 0.23, 0.312], [0.72, 0.236, 0.311], [0.88, 0.232, 0.3]], 0.004),
    tube([[0.25, 0.045, 0.306], [0.88, 0.045, 0.306]], 0.004));
  add('feet', lit(U, 0x2a1a10), ...[0.2, 0.9].map((x) => G.cyl(0.016, 0.011, 0.035, x, 0.012, 0.27)));
  // the low stand, the television's body, two speakers and a plant
  add('stand', lit(U, 0x8a5830, { amb: 0.5, gain: 2.4, rim: 0.25 }),
    at(rbox(1.14, 0.035, 0.22, 0.01), 0.86, 0.282, -0.19), at(rbox(1.08, 0.17, 0.19, 0.012), 0.86, 0.175, -0.2),
    ...[0.36, 1.36].map((x) => G.cyl(0.017, 0.01, 0.1, x, 0.045, -0.14)));
  add('doors', lit(U, 0x4a2c18, { amb: 0.45, gain: 2.2 }), ...[0.51, 0.86, 1.21].map((x) => at(rbox(0.32, 0.125, 0.012, 0.006), x, 0.175, -0.104)));
  add('tv', lit(U, 0x14151a, { rim: 0.35 }),
    at(rbox(0.9, 0.54, 0.035, 0.012), 0.87, 0.665, -0.222), at(rbox(0.07, 0.11, 0.02, 0.008), 0.87, 0.355, -0.235), at(rbox(0.28, 0.018, 0.11, 0.008), 0.87, 0.308, -0.21));
  add('speakers', lit(U, 0x5a4032, { amb: 0.45, gain: 2.4 }), ...[0.375, 1.375].map((x) => at(rbox(0.085, 0.21, 0.085, 0.014), x, 0.405, -0.19)));
  add('cones', lit(U, 0x121216, { rim: 0.3 }), ...[0.375, 1.375].flatMap((x) => [G.torus(0.027, 0.006, Math.PI * 2, x, 0.375, -0.146), G.sphere(0.017, x, 0.375, -0.152, 1, 1, 0.5), G.torus(0.013, 0.005, Math.PI * 2, x, 0.467, -0.146)]));
  add('pot', lit(U, 0xb4603a, { gain: 2.4 }), lathe([[0, 0], [0.027, 0], [0.038, 0.055], [0.042, 0.058], [0.038, 0.064], [0, 0.062]]).translate(1.235, 0.299, -0.11));
  add('plant', lit(U, 0x3f8a3a, { amb: 0.3, gain: 2.4 }), ...Array.from({ length: 13 }, (_, i) => {
    const a = i * 2.4, s = 0.6 + (i % 4) * 0.14, leaf = ball(0.033, 0, 0.033, 0, 0.42, 1.25, 0.16);
    return leaf.scale(s, s, s).rotateZ(Math.cos(a) * 0.85).rotateX(Math.sin(a) * 0.5).translate(1.235 + Math.cos(a) * 0.008, 0.352 + (i % 3) * 0.008, -0.11);
  }));
  // snacks beside him, on the arm of the sofa
  add('bowl', lit(U, 0xb23a34, { amb: 0.4, gain: 2.2, rim: 0.6 }), lathe([[0, 0], [0.032, 0], [0.058, 0.02], [0.07, 0.052], [0.064, 0.054], [0.052, 0.028], [0, 0.016]]).translate(0.93, 0.268, 0.25));
  add('popcorn', lit(U, 0xf2dc9a, { amb: 0.75, gain: 1.6 }), ...Array.from({ length: 34 }, (_, i) => {
    const a = i * 2.39996, r = 0.056 * Math.sqrt((i + 0.5) / 34);
    return ball(0.013 + (i % 3) * 0.002, 0.93 + Math.cos(a) * r, 0.318 + (1 - (r / 0.056) ** 2) * 0.026 + (i % 2) * 0.005, 0.25 + Math.sin(a) * r * 0.8);
  }));
  return g;
}

// the man from behind: a dark shape with a rim of light
export function man(u, U) {
  const g = new THREE.Group(); g.name = 'man';
  const skin = lit(U, 0x3a2a26, { amb: 0.35, gain: 0.5, rim: 1.2 }), hair = lit(U, 0x17110f, { amb: 0.3, gain: 0.5, rim: 1.1 }), shirt = lit(U, 0x252b3c, { amb: 0.45, gain: 0.8, rim: 1.3 });
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0.52 * u, 0.365 * u, 0.15 * u);
  head.add(solid(u, hair, 'hair', ball(0.072, 0, 0.082, 0.004, 1, 1.08, 0.98), ball(0.056, -0.008, 0.108, 0, 1.15, 0.85, 1)),
    solid(u, skin, 'neck', G.cyl(0.033, 0.038, 0.07, 0, 0.012, -0.004), ball(0.017, -0.072, 0.066, 0, 0.55, 1.15, 0.9), ball(0.017, 0.072, 0.066, 0, 0.55, 1.15, 0.9)));
  g.add(head);
  g.add(solid(u, shirt, 'body', pillow(0.25, 0.17, 0.12, 0.62).translate(0.52, 0.288, 0.15), ball(0.052, 0.418, 0.29, 0.16), ball(0.052, 0.622, 0.29, 0.16),
    // the arm along the backrest
    tube([[0.41, 0.3, 0.17], [0.355, 0.285, 0.22], [0.3, 0.276, 0.245]], 0.034), tube([[0.3, 0.276, 0.245], [0.25, 0.275, 0.26], [0.215, 0.285, 0.265]], 0.027),
    ball(0.034, 0.3, 0.276, 0.245),
    // the upper arm of the remote hand
    tube([[0.63, 0.3, 0.16], [0.675, 0.28, 0.2], [0.695, 0.268, 0.245]], 0.034), ball(0.033, 0.695, 0.268, 0.245)));
  g.add(solid(u, skin, 'restHand', ball(0.026, 0.19, 0.288, 0.268, 1.35, 0.72, 1), tube([[0.19, 0.29, 0.28], [0.165, 0.27, 0.3], [0.158, 0.25, 0.305]], 0.009)));
  const fore = new THREE.Group(); fore.name = 'forearm'; fore.scale.setScalar(1.12); fore.position.set(0.695 * u, 0.268 * u, 0.245 * u);
  fore.add(solid(u, shirt, 'sleeve', tube([[0, 0, 0], [0, 0.04, 0], [0, 0.08, 0]], 0.029), ball(0.029, 0, 0.08, 0)),
    solid(u, skin, 'palm', ball(0.026, 0, 0.112, 0, 0.95, 1.2, 0.8), ball(0.011, -0.022, 0.125, -0.004, 0.9, 1.5, 1)),
    solid(u, lit(U, 0x0e0e12, { rim: 1.1 }), 'remote', rbox(0.034, 0.096, 0.018, 0.008).translate(0.002, 0.152, -0.02)));
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.007 * u, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff5040 })); led.name = 'led'; led.position.set(0.002 * u, 0.203 * u, -0.02 * u); fore.add(led);
  g.add(fore);
  return { group: g, head, fore, led };
}
