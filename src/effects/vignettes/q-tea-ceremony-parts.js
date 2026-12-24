// Props of the tea room: paper round window with bamboo shadow, wall, tatami, camellia, iron kettle, tea bowl, whisk, and the kneeling legs.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, ring } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const sm = (vs, fs, uniforms, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, ...o });
const VERT = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

export function paperWindow(u, r) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(r * u, 72), sm(VERT, `uniform float ph; varying vec2 q;
    float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * h); }
    float leaf(vec2 p, vec2 c, float a, float l){ vec2 d = p - c; float s = sin(a), k = cos(a); d = vec2(k * d.x + s * d.y, -s * d.x + k * d.y); d.x -= l; float x = d.x / l; return 1. - smoothstep(-.008, .014, abs(d.y) - .2 * l * max(0., 1. - x * x)); }
    void main(){ vec2 p = q; float T = 6.2831853 * ph, sh = 0.;
      for (int i = 0; i < 3; i++) { float f = float(i); float bx = .14 + f * .1 + (f == 2. ? .5 : 0.);
        float sw = (.012 + .006 * f) * sin(T + f * 2.) * p.y * p.y * 2.;
        vec2 w = vec2(p.x - sw, p.y);
        sh = max(sh, (1. - smoothstep(.008, .022, seg(w, vec2(bx, -.1), vec2(bx + .1, 1.1)))) * (.8 - .3 * step(.03, abs(fract(w.y * 4.3 + f * .3) - .5) * -1. + .5) * 0.));
        for (int j = 0; j < 4; j++) { float g = float(j); vec2 c = vec2(bx + .03 + g * .018, .36 + g * .17 + f * .05);
          float a = -.5 - .5 * sin(g * 2.7 + f) + .07 * sin(T * 2. + g + f); if (mod(g + f, 2.) > .5) a = 3.14 - a * .4 + .9;
          sh = max(sh, leaf(w, c, a, .14)); sh = max(sh, leaf(w, c, a - .6, .11)); } }
      vec3 paper = mix(vec3(.62, .46, .26), vec3(1., .87, .62), smoothstep(.75, .05, length(p - vec2(.55, .58))));
      paper *= .97 + .03 * sin(p.x * 300.) * sin(p.y * 170.);
      paper = mix(paper, vec3(.28, .2, .12), sh * .9);
      gl_FragColor = vec4(paper, 1.);
      #include <colorspace_fragment>
    }`, U));
  const g = new THREE.Group(); g.name = 'window'; g.add(m);
  const wood = mat.wood(u, 0x3b2416, { along: 'x' });
  g.add(solid(u, wood, 'window-frame', new THREE.TorusGeometry(r, 0.016, 10, 80), rbox(0.007, r * 2, 0.007, 0.002).translate(-r * 0.34, 0, 0.004),
    rbox(0.007, r * 1.88, 0.007, 0.002).translate(r * 0.34, 0, 0.004), rbox(r * 1.9, 0.007, 0.007, 0.002).translate(0, -r * 0.34, 0.006)));
  return { group: g, set(ph) { U.ph.value = ph; } };
}

// plaster wall in brown shadow, its edges melting into the dark
export function wall(u, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), sm(VERT, `varying vec2 q;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ float g = n(q * 14.) * .5 + n(q * 60.) * .3 + n(q * 160.) * .2;
      vec3 c = mix(vec3(.075, .048, .032), vec3(.24, .155, .095), smoothstep(.75, .0, length((q - vec2(.45, .55)) * vec2(1.3, 1.))));
      c *= .84 + .32 * g;
      float a = smoothstep(0., .1, q.x) * smoothstep(1., .92, q.x) * smoothstep(1., .72, q.y);
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }`, {}, { transparent: true }));
  m.name = 'wall'; m.renderOrder = -1; return m;
}

// straw mats with cloth borders, top at y = 0
export function tatami(u) {
  const g = new THREE.Group(); g.name = 'tatami';
  g.add(solid(u, mat.cloth(u, 0x8a7440), 'straw', rbox(1.26, 0.03, 0.62, 0.006).translate(0, -0.015, 0)));
  const b = [];
  for (const x of [-0.625, -0.21, 0.21, 0.625]) b.push(rbox(0.022, 0.006, 0.62, 0.002).translate(x, 0.001, 0));
  g.add(solid(u, mat.cloth(u, 0x1d2620), 'mat-borders', ...b));
  const lines = [];
  for (let i = 0; i < 24; i++) lines.push(rbox(1.24, 0.001, 0.003, 0.0004).translate(0, 0.0004, -0.3 + i * 0.0258));
  g.add(solid(u, mat.cloth(u, 0x6e5b30), 'weave', ...lines));
  return g;
}

export function camellia(u) {
  const g = new THREE.Group(); g.name = 'camellia';
  g.add(solid(u, mat.wood(u, 0x2c1a10, { along: 'y' }), 'post', rbox(0.04, 1.1, 0.03, 0.008).translate(0.075, -0.2, -0.03)));
  g.add(still(u, [[G.lathe([[0, -0.1], [0.026, -0.098], [0.034, -0.06], [0.028, 0], [0.034, 0.028], [0.026, 0.03]]), 0x7d8a4c],
    [G.torus(0.033, 0.004, Math.PI * 2, 0, -0.04, 0).rotateX(0), 0x4a3a20]], 'vase'));
  const petals = [];
  for (let ringN = 0; ringN < 2; ringN++) for (let i = 0; i < 6 - ringN; i++) {
    const a = (i / (6 - ringN)) * Math.PI * 2 + ringN * 0.5, rr = 0.038 - ringN * 0.016;
    petals.push([ball(0.033 - ringN * 0.006, 0, 0, 0, 1, 0.9, 0.28).rotateY(-Math.cos(a) * 0.45).rotateX(Math.sin(a) * 0.45).translate(Math.cos(a) * rr, 0.09 + Math.sin(a) * rr, 0.02 + ringN * 0.014), 0xf4efe4]);
  }
  petals.push([ball(0.016, 0, 0.09, 0.048, 1, 1, 0.8), 0xe8b62c]);
  for (const [x, y, a, s] of [[-0.055, 0.055, 2.5, 1], [0.052, 0.04, 0.5, 0.85]]) petals.push([ball(0.05 * s, 0, 0, 0, 1, 0.46, 0.14).rotateZ(a).translate(x, y, 0), 0x2c5a30]);
  petals.push([tube([[0, 0, 0], [-0.008, 0.05, 0.005], [0, 0.09, 0.01]], 0.006), 0x3c5128]);
  g.add(still(u, petals, 'flower', { glow: 0.45 }));
  return g;
}

export function kettle(u) {
  const g = new THREE.Group(); g.name = 'kettle';
  const iron = new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 0.55, metalness: 0.45, emissive: 0x0d0907 });
  g.add(solid(u, iron, 'iron-kettle',
    G.lathe([[0, 0.035], [0.07, 0.038], [0.1, 0.07], [0.108, 0.1], [0.09, 0.14], [0.055, 0.158], [0.052, 0.168], [0.046, 0.17], [0, 0.176]]),
    new THREE.SphereGeometry(0.016, 16, 12).translate(0, 0.186, 0), new THREE.TorusGeometry(0.105, 0.007, 8, 48).rotateX(Math.PI / 2).translate(0, 0.098, 0),
    new THREE.CylinderGeometry(0.012, 0.022, 0.07, 14).rotateZ(-0.9).translate(0.115, 0.125, 0),
    new THREE.TorusGeometry(0.075, 0.007, 8, 32, Math.PI).translate(0, 0.14, 0)));
  g.add(solid(u, mat.wood(u, 0x3a2012, { along: 'x' }), 'brazier', new THREE.CylinderGeometry(0.095, 0.085, 0.04, 40).translate(0, 0.02, 0)));
  return g;
}

// tea bowl: dark, slightly uneven, bright green foam; origin at its foot
export function teaBowl(u) {
  const g = new THREE.Group(); g.name = 'tea-bowl';
  const geo = G.lathe([[0, 0.006], [0.028, 0.004], [0.03, 0], [0.038, 0.002], [0.04, 0.012], [0.058, 0.022], [0.066, 0.045], [0.068, 0.072], [0.064, 0.078], [0.059, 0.072], [0.056, 0.046], [0.03, 0.028], [0, 0.026]]);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = 1 + 0.03 * Math.sin(a * 3 + 1) + 0.018 * Math.sin(a * 5 + y * 60); p.setXYZ(i, p.getX(i) * k, y * (1 + 0.04 * Math.sin(a * 2)), p.getZ(i) * k); }
  geo.computeVertexNormals();
  const glaze = new THREE.MeshPhysicalMaterial({ color: 0x2b1b16, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.25, emissive: 0x120906 });
  g.add(solid(u, glaze, 'bowl', geo));
  // the finest side: a pale drip of glaze, turned to the guest
  g.add(still(u, [[ball(0.026, 0, 0.056, 0.061, 1, 0.55, 0.22), 0xb89a72], [ball(0.011, 0.012, 0.038, 0.062, 0.8, 1.3, 0.3), 0xa8875e], [ball(0.008, -0.016, 0.044, 0.062, 0.8, 1.2, 0.3), 0xa8875e]], 'drip'));
  const foam = [[G.lathe([[0, 0.07], [0.035, 0.069], [0.058, 0.065]]), 0x8fc43a]];
  for (let i = 0; i < 16; i++) { const a = i * 2.1, r = 0.045 * ((i * 0.7549) % 1); foam.push([ball(0.004 + 0.003 * ((i * 0.5698) % 1), r * Math.cos(a), 0.0695, r * Math.sin(a), 1, 0.5, 1), 0xc6e474]); }
  g.add(still(u, foam, 'foam', { glow: 0.65 }));
  return g;
}

// bamboo whisk, origin at its tips
export function whisk(u) {
  const g = new THREE.Group(); g.name = 'whisk';
  const list = [[G.cyl(0.016, 0.018, 0.06, 0, 0.085, 0, 0, 0, 0, 16), 0xd8b878], [ring(0.018, 0.004, 0, 0.058, 0), 0x2a1c14]];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    list.push([tube([[c * 0.015, 0.056, s * 0.015], [c * 0.031, 0.026, s * 0.031], [c * 0.022, 0, s * 0.022]], 0.0022), 0xe6cc90]); }
  g.add(still(u, list, 'whisk-bamboo', { glow: 0.45 }));
  return g;
}

export function sash(U, color, edge) {          // obi and crossed collar for the kimono, in the torso's frame (unit = the person's)
  return still(U, [[G.cyl(0.082, 0.084, 0.062, 0, 0.045, 0, 0, 0, 0, 32).scale(1, 1, 0.82), color], [ring(0.083, 0.005, 0, 0.047, 0).scale(1, 1, 0.82), edge],
    [tube([[-0.04, 0.185, 0.045], [-0.012, 0.13, 0.071], [0.035, 0.08, 0.07]], 0.009), edge], [tube([[0.04, 0.185, 0.045], [0.018, 0.14, 0.074], [0, 0.115, 0.074]], 0.009), edge]], 'obi');
}

// seiza: the toy's own legs are cut off below the floor; a folded lap and two soles take their place
export function kneel(t, U, drop, cloth, sock) {
  const limbs = t.group.getObjectByName('toy-limbs'), m = limbs.material.clone();
  m.onBeforeCompile = (s) => {
    s.uniforms.uCut = { value: drop + 0.012 * U };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY; uniform float uCut;').replace('void main() {', 'void main() { if (vY < uCut) discard;');
  };
  m.customProgramCacheKey = () => 'tea-kneel'; limbs.material = m;
  const lap = still(U, [[pillow(0.18, 0.085, 0.15, 0.8).translate(0, 0.045, -0.02), cloth],
    [G.capsule(0.046, 0.12, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.048, 0.046, 0.085), cloth], [G.capsule(0.046, 0.12, 0, 0, 0).rotateX(Math.PI / 2).translate(0.048, 0.046, 0.085), cloth],
    [ball(0.03, -0.035, 0.028, -0.11, 0.9, 0.75, 1.3), sock], [ball(0.03, 0.035, 0.028, -0.11, 0.9, 0.75, 1.3), sock]], 'lap');
  lap.position.y = drop; t.group.add(lap);
}
