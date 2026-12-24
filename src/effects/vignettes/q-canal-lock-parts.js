// Props of q-canal-lock: brick walls that show where the water has been, gates, narrow boat, lawn, lock house. u = 1 inside.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, tube, ball, ring } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const at = (g, x, y, z, rz = 0, rx = 0, ry = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const box = (w, h, d, x, y, z, r = 0.008) => at(rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 2), x, y, z);
export const FULL = 0.69, LOW = 0.27;

// a brick wall: below the old full mark and above the water it is wet (dark, shining), green low down
export function brickWall(u, x0, x1, y0, y1, z, U) {
  const m = new THREE.ShaderMaterial({ uniforms: { uL: U.uL, uT: U.uT, ph: U.ph, iu: { value: 1 / u } },
    vertexShader: 'varying vec3 p; uniform float iu; uniform float uL; void main(){ p = position; p = position * iu; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; uniform float uL, uT, ph; uniform vec3 org;
      float h(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
      float ns(vec2 v){ vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float Y = p.y, row = floor(Y / .04), X = p.x / .095 + .5 * mod(row, 2.), col = floor(X);
        vec2 f = vec2(fract(X), fract(Y / .04));
        float mortar = 1. - smoothstep(.0, .05, min(f.x, 1. - f.x)) * smoothstep(0., .13, min(f.y, 1. - f.y));
        vec3 c = mix(vec3(.66, .30, .19), vec3(.50, .20, .14), h(vec2(col, row)));
        c *= .9 + .2 * ns(p.xy * 90.);
        c = mix(c, vec3(.74, .67, .56), mortar);
        float low = 1. - smoothstep(.22, .50, Y + .09 * (ns(p.xy * 22.) - .5));
        c = mix(c, vec3(.17, .30, .09) * (.7 + .6 * ns(p.xy * 60.)), low * .82);
        float wet = step(Y, uT);
        float drip = ns(vec2(p.x * 70., Y * 7. + ph * 6.));
        c = mix(c, c * vec3(.27, .31, .36), wet);
        float shine = wet * step(uL, Y) * (smoothstep(.72, .95, drip) * .22 + .02 * ns(p.xy * 40.) + .16 * (1. - smoothstep(0., .035, Y - uL)));
        c += shine * vec3(.55, .75, .95);
        float lime = (1. - smoothstep(.004, .008, abs(Y - uT + .002))) * step(uL, uT - .02);
        c = mix(c, vec3(.93, .93, .82), lime * .8);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const g = new THREE.BoxGeometry((x1 - x0) * u, (y1 - y0) * u, 0.04 * u).translate((x0 + x1) / 2 * u, (y0 + y1) / 2 * u, (z - 0.02) * u);
  const mesh = new THREE.Mesh(g, m); mesh.name = 'brick-wall'; return mesh;
}

// water seen from the side: a see-through body with a bright line and moving light at its top
export function water(u, x0, x1, floor, U, name = 'water') {
  const uni = { ph: U.ph, hh: { value: 0.4 }, churn: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni,
    vertexShader: 'varying vec3 p; varying vec3 n; void main(){ p = position; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; varying vec3 n; uniform float ph, hh, churn; void main(){
        float T = 6.2831853, x = p.x * 40. ;
        float d = (1. - p.y) * hh;
        float wave = .004 * sin(x * 1.3 + ph * T * 6.) + .003 * sin(x * 2.9 - ph * T * 9.);
        float line = 1. - smoothstep(.006, .012, d + wave);
        vec3 c = mix(vec3(.16, .58, .66), vec3(.03, .20, .30), clamp(d / .45, 0., 1.));
        float ray = smoothstep(.55, 1., sin(x * .8 + 2. * sin(ph * T * 2. + p.y * 3.)) ) * (1. - smoothstep(0., .18, d));
        c += ray * .14 + churn * smoothstep(.85, 1., sin(x * 3. + p.y * 30. - ph * T * 30.) * sin(p.y * 47. + ph * T * 20.)) * .18;
        c = mix(c, vec3(.88, .98, 1.), line);
        float a = mix(.46, .72, clamp(d / .45, 0., 1.)); a = mix(a, 1., line);
        if (n.y > .5) { c = vec3(.45, .76, .82); a = .6; }
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });
  const g = new THREE.BoxGeometry((x1 - x0) * u, 1, 0.3 * u).translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(g, m); mesh.name = name; mesh.renderOrder = 2;
  mesh.position.set((x0 + x1) / 2 * u, floor * u, -0.07 * u);
  mesh.userData.flies = true;
  mesh.userData.level = (y) => { mesh.scale.y = Math.max(0.005, y - floor) * u; uni.hh.value = y - floor; };
  mesh.userData.churn = (k) => { uni.churn.value = k; };
  return mesh;
}

// the fixed masonry: floor slab, copings, the sill of the upper canal, lawn and fence
export function masonry(u) {
  const S = 0x8d877c, C = 0xc9c1b0, G1 = 0x5e9a34, G2 = 0x78b442, W = 0xf4f1e8, list = [];
  list.push([box(1.29, 0.075, 0.56, 0.765, 0.037, -0.15), S]);
  for (let i = 0; i < 12; i++) list.push([box(0.098, 0.05, 0.02, 0.175 + i * 0.108, 0.036, 0.128, 0.008), i % 2 ? 0x9d968a : 0x807a70]);
  list.push([box(0.25, 0.38, 0.34, 1.285, 0.265, -0.09, 0.012), 0x8a5a44]);        // sill under the upper canal
  for (let i = 0; i < 6; i++) list.push([box(0.115 + 0.01 * (i % 2), 0.055, 0.02, 1.225 + (i % 2) * 0.115, 0.11 + Math.floor(i / 2) * 0.12, 0.082, 0.008), 0x9a6650]);
  for (let i = 0; i < 9; i++) list.push([box(0.108, 0.038, 0.085, 0.415 + i * 0.112, 0.744, -0.255), C]);   // coping
  for (let i = 0; i < 2; i++) list.push([box(0.112, 0.032, 0.085, 0.18 + i * 0.116, 0.395, -0.255), C]);     // low bank coping
  list.push([box(0.99, 0.11, 0.2, 0.905, 0.752, -0.385, 0.03), G1], [box(0.27, 0.07, 0.2, 0.255, 0.372, -0.385, 0.02), G1]);
  for (let i = 0; i < 46; i++) {
    const x = 0.43 + (i * 0.6180339 % 1) * 0.94, z = -0.3 - (i * 0.317 % 1) * 0.16;
    list.push([at(new THREE.CapsuleGeometry(0.005, 0.02 + (i % 3) * 0.007, 3, 6), x, 0.81, z, (i % 5 - 2) * 0.14), G2]);
  }
  for (const [x, r] of [[0.83, 0.05], [0.89, 0.035], [1.2, 0.045], [1.28, 0.062], [1.35, 0.038], [0.4, 0.04]]) list.push([ball(r, x, 0.808 + r * 0.6, -0.4, 1, 0.85, 1), 0x46822c]);
  for (let i = 0; i < 8; i++) list.push([box(0.014, 0.1, 0.014, 0.42 + i * 0.138, 0.81, -0.258, 0.005), W], [ball(0.011, 0.42 + i * 0.138, 0.865, -0.258), W]);
  list.push([box(0.98, 0.012, 0.012, 0.905, 0.848, -0.258, 0.005), W], [box(0.98, 0.01, 0.01, 0.905, 0.805, -0.258, 0.004), W]);
  for (let i = 0; i < 7; i++) list.push([tube([[0.15 + i * 0.012, 0.4, -0.3], [0.15 + i * 0.013 + (i % 2) * 0.012, 0.47 + (i % 3) * 0.025, -0.3]], 0.0045), G2]);
  return still(u, list, 'masonry', { glow: 0.28 });
}

export function lockHouse(u) {
  const W = 0xf6efe2, R = 0xb44a34, D = 0x24506a, F = 0x3f7a2c, P = 0xe2303a, list = [];
  list.push([box(0.27, 0.17, 0.1, 0, 0.085, 0, 0.012), W]);
  for (const s of [-1, 1]) list.push([at(rbox(0.175, 0.026, 0.13, 0.01, 2), s * 0.07, 0.208, 0, -s * 0.52), R]);
  const gable = new THREE.Shape(); gable.moveTo(-0.135, 0); gable.lineTo(0.135, 0); gable.lineTo(0, 0.075); gable.closePath();
  list.push([new THREE.ExtrudeGeometry(gable, { depth: 0.09, bevelEnabled: false }).translate(0, 0.165, -0.045), W]);
  list.push([box(0.035, 0.09, 0.02, 0.07, 0.24, -0.02), 0x9a4634]);
  list.push([box(0.05, 0.1, 0.014, 0, 0.05, 0.052), D], [ball(0.006, 0.014, 0.05, 0.062), 0xe8c060]);
  for (const x of [-0.08, 0.08]) {
    list.push([box(0.062, 0.062, 0.012, x, 0.105, 0.052), 0xffffff], [box(0.048, 0.048, 0.012, x, 0.105, 0.055), 0x6d9ab8], [box(0.004, 0.048, 0.008, x, 0.105, 0.062, 0.001), 0xffffff]);
    list.push([box(0.072, 0.018, 0.026, x, 0.066, 0.062), 0x7a4a2c]);
    for (let i = 0; i < 5; i++) list.push([ball(0.012, x - 0.028 + i * 0.014, 0.079, 0.068), F], [ball(0.0095, x - 0.028 + i * 0.014, 0.09 + (i % 2) * 0.008, 0.072), P]);
  }
  return still(u, list, 'lock-house', { glow: 0.3 });
}

// one mitre gate seen along the canal: black timbers, white top, iron straps and the long balance beam. Origin at the hinge.
export function gate(u, side) {
  const K = 0x2a2624, W = 0xf1ede2, I = 0x56504c, list = [];
  for (let i = 0; i < 4; i++) list.push([box(0.052, 0.69, 0.082, 0, 0.42, 0.042 + i * 0.084, 0.01), i % 2 ? 0x342e2a : K]);
  list.push([box(0.068, 0.055, 0.35, 0, 0.785, 0.17, 0.012), W]);
  for (const y of [0.16, 0.45, 0.7]) list.push([box(0.064, 0.022, 0.34, 0, y, 0.168, 0.006), I]);
  for (const y of [0.16, 0.45, 0.7]) for (const z of [0.05, 0.17, 0.29]) list.push([ball(0.008, side * -0.034, y, z), 0x8a827a]);
  list.push([box(0.064, 0.63, 0.03, 0, 0.39, 0.345, 0.008), K], [box(0.07, 0.11, 0.034, 0, 0.755, 0.346, 0.01), W]);
  for (const y of [0.16, 0.43, 0.62]) { list.push([box(0.07, 0.024, 0.02, 0, y, 0.357, 0.005), I]); for (const x of [-0.019, 0.019]) list.push([ball(0.0065, x, y, 0.368), 0xa79e94]); }
  // balance beam on the bank
  const dx = side * 0.6, dz = -0.8, a = Math.atan2(dx, dz);
  list.push([at(rbox(0.05, 0.05, 0.2, 0.012, 2), dx * 0.1, 0.832, dz * 0.1, 0, 0, a), K], [at(rbox(0.056, 0.056, 0.09, 0.014, 2), dx * 0.23, 0.832, dz * 0.23, 0, 0, a), W]);
  return still(u, list, 'gate', { glow: 0.26 });
}

export function windlass(u) {
  const I = 0x2e2e34, list = [[box(0.022, 0.13, 0.018, 0, -0.005, 0, 0.004), 0x8c8c94], [ring(0.026, 0.007, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.068, 0), 0xd8343a], [ball(0.01, 0, 0.068, 0), I]];
  for (let i = 0; i < 4; i++) list.push([box(0.012, 0.009, 0.02, 0.014, -0.05 + i * 0.024, 0, 0.002), I], [box(0.052, 0.006, 0.006, 0, 0.068, 0, 0.002).rotateZ(0), 0xd8343a]);
  return still(u, list, 'paddle-rack', { glow: 0.3 });
}

// the narrow boat: origin at its water line, length along x
export function boat(u) {
  const HG = 0x1e5a38, HD = 0x143a28, R = 0xc0392b, C = 0xf1e6c8, K = 0x222222, list = [];
  const hull = new THREE.Shape();
  hull.moveTo(-0.24, -0.075); hull.lineTo(0.2, -0.075); hull.quadraticCurveTo(0.29, -0.03, 0.305, 0.072); hull.quadraticCurveTo(0.15, 0.042, 0, 0.042);
  hull.lineTo(-0.255, 0.05); hull.quadraticCurveTo(-0.3, -0.01, -0.24, -0.075);
  list.push([new THREE.ExtrudeGeometry(hull, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -0.055), HG]);
  list.push([tube([[-0.27, 0.042, 0.075], [-0.05, 0.034, 0.077], [0.15, 0.036, 0.077], [0.29, 0.066, 0.06]], 0.008), C]);
  list.push([tube([[-0.265, -0.004, 0.076], [0.02, -0.006, 0.079], [0.262, -0.004, 0.074]], 0.0075), R]);
  list.push([box(0.38, 0.095, 0.11, -0.015, 0.09, 0, 0.016), HD]);
  for (const x of [-0.15, -0.06, 0.03, 0.12]) list.push([ring(0.024, 0.006, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0.09, 0.06), 0xe8c060], [at(new THREE.CircleGeometry(0.022, 24), x, 0.09, 0.0575), 0xbfe2ee]);
  list.push([box(0.42, 0.032, 0.14, -0.015, 0.148, 0, 0.015), R], [box(0.40, 0.006, 0.142, -0.015, 0.136, 0, 0.002), C]);
  for (const [x, col] of [[-0.17, 0xe2303a], [-0.09, 0xffc234], [-0.015, 0xf06aa0]]) {
    list.push([at(new THREE.CylinderGeometry(0.027, 0.019, 0.038, 20), x, 0.183, 0.02), 0xb8643c], [ring(0.027, 0.006, x, 0.201, 0.02), 0xc8744a]);
    for (let i = 0; i < 6; i++) list.push([ball(0.015, x + Math.cos(i * 1.05) * 0.018, 0.212, 0.02 + Math.sin(i * 1.05) * 0.015), 0x3f7a2c], [ball(0.011, x + Math.cos(i * 1.05 + 0.5) * 0.02, 0.228 + (i % 2) * 0.008, 0.02 + Math.sin(i * 1.05 + 0.5) * 0.018), col]);
  }
  list.push([at(new THREE.CylinderGeometry(0.014, 0.016, 0.075, 16), -0.215, 0.19, -0.03), K], [ring(0.015, 0.004, -0.215, 0.215, -0.03), 0xe8c060]);
  list.push([tube([[-0.27, 0.06, 0], [-0.3, 0.13, 0], [-0.235, 0.14, 0]], 0.007), C]);
  list.push([ring(0.024, 0.008, 0, 0, 0).rotateX(Math.PI / 2).translate(0.215, 0.02, 0.08), 0x2c2c2c]);
  return still(u, list, 'narrow-boat', { glow: 0.3 });
}
