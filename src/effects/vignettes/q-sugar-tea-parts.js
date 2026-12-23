// Props of q-sugar-tea: sugar cubes of packed crystals, the glass cup with its tea, saucer, porcelain bowl, silver spoon, table.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const CUBE = 0.128;
const idx = (g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]));

// one cube in unit space: a worn, slightly lumpy box with small crystals sitting on its faces and edges
export function cubeGeo(s = CUBE, seed = 1, grains = 170) {
  const box = rbox(s, s, s, s * 0.11, 5), p = box.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 310 + seed + y * 170) * Math.sin(y * 290 + z * 230 + seed * 2) * Math.sin(z * 330 + x * 190);
    const edge = [x, y, z].map((v) => Math.abs(v) > s * 0.36).filter(Boolean).length;
    const k = 1 + n * (edge > 1 ? 0.085 : 0.03);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  box.computeVertexNormals();
  const list = [idx(box)];
  for (let i = 0; i < grains; i++) {
    const f = i % 6, a = f >> 1, sg = f & 1 ? 1 : -1, c = [0, 0, 0], onEdge = rand(i, seed) > 0.6;
    c[a] = sg * s * (onEdge ? 0.455 : 0.485);
    c[(a + 1) % 3] = (rand(i, seed + 1) - 0.5) * s * 0.88;
    c[(a + 2) % 3] = onEdge ? (rand(i, seed + 2) > 0.5 ? 1 : -1) * s * 0.44 : (rand(i, seed + 3) - 0.5) * s * 0.88;
    const d = s * (0.045 + 0.05 * rand(i, seed + 4));
    list.push(idx(new THREE.BoxGeometry(d, d, d).rotateX(rand(i, seed + 5) * 3).rotateY(rand(i, seed + 6) * 3).translate(...c)));
  }
  return merge(list);
}

// matt white crystal surface with a slow sparkle. soak: how high (in cube sizes) the tea has climbed; round: corners going
export function sugarMat(u) {
  const U = { uU: { value: 1 / u }, ph: { value: 0 }, soak: { value: 0 }, round: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xfffdf6, roughness: 0.92, emissive: 0xfff6ea, emissiveIntensity: 0.34 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vN; uniform float uU, round;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position * uU; vN = normalize(mat3(modelMatrix) * objectNormal);
        if (round > 0.) { float l = length(transformed); transformed = mix(transformed, transformed / max(l, 1e-6) * ${(CUBE * 0.56).toFixed(4)} / uU, round); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt, vN; uniform float ph, soak;
        float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat hA = h3(floor(vAt * 118.)), hB = h3(floor(vAt * 61. + 7.));
        float side = .66 + .42 * max(0., dot(normalize(vN), normalize(vec3(-.75, .55, .4)))) + .1 * vN.y;
        float tint = side * (.84 + .2 * hA + .1 * hB);
        float wet = soak <= 0. ? 0. : 1. - smoothstep(soak - .12, soak + .06, vAt.y / ${CUBE.toFixed(4)} + .5 + (hB - .5) * .14);
        diffuseColor.rgb *= tint * mix(vec3(1.), vec3(.86, .46, .2), wet);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance *= tint * mix(vec3(1.), vec3(.8, .4, .16), wet);
        float tw = pow(max(0., sin(6.2831853 * (ph * 3. + hA * 17.))), 10.);
        totalEmissiveRadiance += step(.9, h3(floor(vAt * 118.) + 3.)) * tw * .9 * (1. - wet);`);
  };
  m.customProgramCacheKey = () => 'sugar';
  m.userData.U = U; return m;
}

// ---- the glass cup: thin wall, thick foot, a bright rim, two window reflections, a handle on the left ----
export const CUP = { x: 0.58, y: 0.135, h: 0.33, r: 0.185, foot: 0.115, tea: 0.272 };
const wallR = (y) => CUP.foot + (CUP.r - CUP.foot) * Math.sin(Math.min(1, y / CUP.h) * Math.PI / 2) ** 0.8;
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
export function cup(u) {
  const g = new THREE.Group(); g.name = 'cup';
  const wall = lathe(Array.from({ length: 14 }, (_, i) => [wallR(CUP.h * i / 13), CUP.h * i / 13]));
  const glass = mat.glass(0xdcecf2, 0.12); glass.side = THREE.FrontSide;
  const w = solid(u, glass, 'glass', wall); w.renderOrder = 6; g.add(w);
  const edge = new THREE.MeshStandardMaterial({ color: 0xeaf6fa, emissive: 0xbfd8e0, emissiveIntensity: 0.55, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false });
  const ring = (R, y, r = 0.006) => new THREE.TorusGeometry(R, r, 8, 56).rotateX(Math.PI / 2).translate(0, y, 0);
  const handle = new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(-wallR(0.25) + 0.004, 0.25, 0), new THREE.Vector3(-0.31, 0.29, 0), new THREE.Vector3(-0.29, 0.09, 0), new THREE.Vector3(-wallR(0.08) + 0.004, 0.085, 0)), 40, 0.015, 12);
  const e = solid(u, edge, 'glass-edges', ring(CUP.r, CUP.h, 0.007), ring(CUP.foot, 0.006, 0.008), ring(CUP.foot * 0.96, 0.02, 0.004), handle); e.renderOrder = 7; g.add(e);
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending });
  const streak = (a, width) => lathe(Array.from({ length: 10 }, (_, i) => [wallR(0.03 + i * 0.028) + 0.002, 0.03 + i * 0.028]), 4).scale(1, 1, 1);
  const stripe = (from, len) => new THREE.LatheGeometry(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(wallR(0.035 + i * 0.027) + 0.002, 0.035 + i * 0.027)), 4, from, len);
  const st = solid(u, shine, 'glass-shine', stripe(-0.95, 0.13), stripe(-0.72, 0.035), stripe(0.95, 0.06)); st.renderOrder = 8; g.add(st);
  return g;
}
// the tea: the front of the liquid (seen through), and its surface with one ring running over it
export function tea(u) {
  const g = new THREE.Group(); g.name = 'tea';
  const body = lathe([[0.001, 0.016], ...Array.from({ length: 12 }, (_, i) => { const y = 0.018 + (CUP.tea - 0.018) * i / 11; return [wallR(y) - 0.008, y]; })]);
  const BV = 'varying float vY; varying vec3 vNv, vV; uniform float uU; void main(){ vY = position.y * uU; vNv = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }';
  const liquid = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uU: { value: 1 / u } }, vertexShader: BV,
    fragmentShader: `varying float vY; varying vec3 vNv, vV; void main(){ float rim = 1. - abs(dot(normalize(vNv), normalize(vV))); float y = vY / ${CUP.tea.toFixed(3)};
      vec3 c = mix(vec3(.52,.07,.015), vec3(.85,.23,.035), y); c = mix(c, vec3(.30,.04,.01), rim * rim); c += vec3(.35,.17,.03) * pow(max(0., 1. - abs(normalize(vNv).x + .55) * 2.2), 2.);
      gl_FragColor = vec4(c, .40 + .42 * rim * rim);\n#include <colorspace_fragment>\n}` });
  const b = solid(u, liquid, 'tea-body', body); b.renderOrder = 3; g.add(b);
  const U = { ring: { value: 0 }, k: { value: 0 } };
  const top = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ring, k; varying vec2 q; void main(){ float r = length(q); vec3 c = mix(vec3(.55,.13,.02), vec3(.86,.36,.08), smoothstep(.6, 1., r));
      c += vec3(.30,.18,.10) * smoothstep(.35, 0., length(q - vec2(-.45, .25)));
      float w = exp(-pow((r - ring) / .045, 2.)) + .6 * exp(-pow((r - ring * .6) / .04, 2.)); c += vec3(.95,.62,.32) * w * k;
      c += vec3(.5,.28,.12) * smoothstep(.92, 1., r); gl_FragColor = vec4(c, .48 + .45 * w * k + .3 * smoothstep(.9, 1., r));\n#include <colorspace_fragment>\n}` });
  const s = solid(u, top, 'tea-top', new THREE.CircleGeometry(wallR(CUP.tea) - 0.008, 48).rotateX(-Math.PI / 2).translate(0, CUP.tea, 0)); s.renderOrder = 4; g.add(s);
  g.U = U; return g;
}
// heavy syrup: ribbons of light and dark that rise and curl through the tea
export function syrup(u) {
  const U = { k: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, ph; varying vec2 q; const float T = 6.2831853; void main(){ float a = 0., y = q.y;
      for (int i = 0; i < 4; i++) { float s = float(i) * 1.9; float x = .5 + (float(i) - 1.5) * .11 * (.5 + y) + .12 * y * sin(y * 9. - ph * T * 4. + s) + .025 * sin(y * 15. - ph * T * 6. + s * 2.);
        float d = (q.x - x) / (.03 + .06 * y); a += 1.2 * exp(-d * d) * (.55 + .45 * sin(y * 17. - ph * T * 7. + s * 3.)); }
      a *= smoothstep(.02, .2, y) * smoothstep(1., .6, y);
      gl_FragColor = vec4(1., .66, .26, clamp(a * k * .42, 0., .4));\n#include <colorspace_fragment>\n}` });
  const a = new THREE.PlaneGeometry(0.25, CUP.tea - 0.04).translate(0, (CUP.tea - 0.04) / 2 + 0.035, 0);
  const x = new THREE.Group(); x.name = 'syrup';
  for (const [turn, z] of [[0, 0.01], [1.1, 0.02]]) { const one = solid(u, m, 'syrup-ribbons', a); one.rotation.y = turn; one.position.z = z * u; one.renderOrder = 5; one.userData.flies = true; x.add(one); }
  x.U = U; return x;
}

const white = (c) => { const m = mat.china(c); m.emissiveIntensity = 0.34; return m; };
export function saucer(u) {
  const g = solid(u, white(0xf2ece0), 'saucer', lathe([[0.001, 0.012], [0.13, 0.012], [0.15, 0.018], [0.235, 0.036], [0.262, 0.046], [0.266, 0.04], [0.235, 0.026], [0.15, 0.004], [0.13, 0], [0.001, 0]], 56));
  return g;
}
export const BOWL = { x: 1.2, r: 0.19, h: 0.125 };
export function bowl(u) {
  const g = new THREE.Group(); g.name = 'bowl';
  const R = BOWL.r, H = BOWL.h;
  g.add(solid(u, white(0xe4eaee), 'porcelain', lathe([[0.001, 0.02], [R * 0.6, 0.026], [R * 0.86, 0.055], [R - 0.012, H], [R - 0.004, H + 0.008], [R + 0.006, H], [R * 0.92, 0.05], [R * 0.68, 0.016], [R * 0.52, 0.012], [R * 0.52, 0], [R * 0.44, 0], [0.001, 0.005]], 56)));
  g.add(solid(u, mat.china(0x2c4a78), 'bowl-line', new THREE.TorusGeometry(R * 0.985, 0.004, 6, 64).rotateX(Math.PI / 2).translate(0, H - 0.016, 0), new THREE.TorusGeometry(R * 0.95, 0.0025, 6, 64).rotateX(Math.PI / 2).translate(0, H - 0.033, 0)));
  return g;
}
// the heap in the bowl and the two cubes beside it: one mesh. [x, y, z, ry, rx, rz] in unit space, from the table top
export function heap(u, material) {
  const s = CUBE, B = BOWL.x, at = [
    [B - 0.095, 0.1, 0.05, 0.3, 0.05, 0.02], [B + 0.035, 0.105, 0.075, -0.5, -0.04, 0.08], [B + 0.11, 0.11, -0.04, 0.7, 0.1, -0.1], [B - 0.02, 0.1, -0.08, 0.1, 0, 0],
    [B - 0.075, 0.205, -0.02, -0.3, 0.12, 0.1], [B + 0.07, 0.215, 0.01, 0.45, -0.1, -0.18], [B - 0.02, 0.2, 0.065, 0.85, -0.06, 0.1], [B + 0.0, 0.32, -0.005, 0.5, 0.14, -0.1],
    [0.9, s / 2, 0.21, 0.55, 0, 0], [0.775, s / 2, 0.29, -0.3, 0, 0],
  ];
  return solid(u, material, 'sugar-cubes', ...at.map(([x, y, z, ry, rx, rz], i) => cubeGeo(s, 3 + i, 130).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z)));
}
// a silver teaspoon; its origin is where the cube rests in the bowl, the handle runs along +x
export function spoon(u) {
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xe4e8ee, emissive: 0x8a929e, emissiveIntensity: 0.6, metalness: 0.55, roughness: 0.24, clearcoat: 1, side: THREE.DoubleSide });
  const bowlG = new THREE.SphereGeometry(0.085, 32, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38).scale(1.15, 0.75, 0.85).translate(0, 0.0, 0);
  bowlG.computeBoundingBox(); bowlG.translate(0, -bowlG.boundingBox.min.y - 0.022, 0);
  const rim = bowlG.boundingBox; void rim;
  const lip = new THREE.TorusGeometry(0.0792, 0.0055, 8, 48).rotateX(Math.PI / 2).scale(1.0, 1, 0.74).translate(0, 0.0095, 0);
  const neck = new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(0.076, 0.008, 0), new THREE.Vector3(0.15, 0, 0), new THREE.Vector3(0.24, 0.085, 0), new THREE.Vector3(0.44, 0.097, 0)), 40, 0.0125, 12);
  const tail = new THREE.SphereGeometry(1, 24, 12).scale(0.09, 0.014, 0.036).rotateZ(0.14).translate(0.45, 0.099, 0);
  return solid(u, silver, 'spoon', bowlG, lip, neck, tail);
}
export function board(u) {
  const g = new THREE.Group(); g.name = 'table';
  g.add(solid(u, mat.wood(u, 0x6a3a1e, { gloss: 0.5, light: 0.16 }), 'table-top', rbox(1.29, 0.05, 0.66, 0.016).translate(0.8, -0.025, 0)));
  g.add(solid(u, mat.wood(u, 0x432412, { gloss: 0.4, light: 0.14 }), 'table-base', rbox(1.17, 0.03, 0.04, 0.008).translate(0.8, -0.062, 0.25), ...[0.25, 1.35].map((x) => rbox(0.07, 0.06, 0.5, 0.012).translate(x, -0.078, 0))));
  return g;
}
