// Props of 返事: a calm sea, a round sand island with one palm, two bottles, two drawn sheets, a straw hat and beard, and a
// friendly whale. Unit space, the sea's surface at y = 0.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { mat, solid, joined } from './scene-kit.js';
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; g.add(...kids); return g; };

export function sea(u) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 96, 0, Math.PI * 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, uniforms: U,
    vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 p; const float T = 6.2831853;
      void main(){ float r = length(p); vec3 c = mix(vec3(.16, .80, .74), vec3(.02, .40, .60), smoothstep(.25, .95, r));
        vec2 q = p * vec2(.66, .46); float w = sin(q.x * 48. + sin(q.y * 31. + T * ph) * 1.6 + T * ph * 2.) * sin(q.y * 63. - T * ph * 2. + sin(q.x * 17.));
        c += smoothstep(.62, .95, w) * .22;
        float s = length(q / vec2(1., .66) - vec2(-.02, 0.)); c = mix(c, vec3(.9, 1., .97), smoothstep(.035, .0, abs(s - .285 - .008 * sin(T * ph * 3.))) * .8);
        gl_FragColor = vec4(c, 1. - smoothstep(.86, 1., r));
        #include <colorspace_fragment>
      }` }));
  m.name = 'sea'; m.scale.set(0.62 * u, 1, 0.45 * u); m.userData.flies = true;
  return { mesh: m, U };
}

export function island(u) {
  const g = group('island');
  g.add(solid(u, mat.stone(u, 0xecca86, { gloss: 0.05, light: 0.3 }), 'sand', lathe([[0.27, -0.01], [0.255, 0.012], [0.215, 0.034], [0.15, 0.048], [0.07, 0.055], [0, 0.056]], 0.68, 64)));
  const trunk = new THREE.CatmullRomCurve3([[-0.2, 0.03, -0.07], [-0.26, 0.2, -0.085], [-0.28, 0.4, -0.09], [-0.265, 0.6, -0.09]].map((p) => new THREE.Vector3(...p)));
  const bits = [];
  for (let i = 0; i < 16; i++) { const a = trunk.getPoint(i / 16), d = trunk.getTangent(i / 16), h = 0.038, r = 0.027 - i * 0.0007;
    const c = new THREE.CylinderGeometry(r, r * 0.82, h, 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)).translate(a.x, a.y + h * 0.4, a.z); bits.push([c, i % 2 ? 0x8a5c30 : 0x9c6c3a]); }
  const top = trunk.getPoint(1);
  [[0, -0.01, 0.028], [0.03, -0.022, 0.005], [-0.028, -0.025, 0.012]].forEach(([x, y, z]) => bits.push([ball(0.027, top.x + x, top.y + y, top.z + z), 0x6a4a22]));
  bits.push([ball(0.012, 0.19, 0.04, 0.09, 1.3, 0.6, 1), 0xf4a890], [ball(0.016, -0.13, 0.05, 0.1, 1.4, 0.7, 1), 0x9a9088]);
  g.add(still(u, bits, 'palm', { glow: 0.3 }));
  // fronds: a leaf of two sides, serrated and drooping
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f9a48, emissive: 0x1a5a28, emissiveIntensity: 0.35, roughness: 0.7, side: THREE.DoubleSide });
  const fronds = group('fronds');
  [[0.15, 0.55, 0.23], [1.15, 0.6, 0.24], [2.25, 0.4, 0.26], [3.1, 0.3, 0.27], [4.1, 0.45, 0.24], [5.2, 0.65, 0.21]].forEach(([yaw, up, len], i) => {
    const geo = new THREE.PlaneGeometry(len * u, 0.11 * u, 40, 4).translate(len / 2 * u, 0, 0).rotateX(-Math.PI / 2), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const s = p.getX(k) / (len * u), z = p.getZ(k), teeth = 0.72 + 0.28 * Math.abs(((s * 13) % 1) * 2 - 1); p.setZ(k, z * Math.sin(Math.PI * Math.min(0.97, s * 0.85 + 0.1)) * teeth);
      p.setY(k, (up * s - 0.85 * s * s) * len * u - Math.abs(z) * 0.45); }
    geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, leafMat); f.name = 'frond' + i; const j = group('j' + i, f); j.rotation.y = yaw; j.position.set(top.x * u, top.y * u, top.z * u); fronds.add(j);
  });
  const crown = joined(fronds); crown.name = 'fronds';
  crown.position.z = -0.035 * u; g.add(crown);
  return { group: g, fronds: crown };
}

export function bottle(u, color) {
  const body = new THREE.Mesh(lathe([[0, 0], [0.036, 0.004], [0.042, 0.02], [0.042, 0.11], [0.032, 0.135], [0.016, 0.155], [0.015, 0.195], [0.019, 0.2], [0.018, 0.208], [0.012, 0.208]], 1, 32).scale(u, u, u),
    new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.72, depthWrite: false }));
  body.name = 'glass'; body.renderOrder = 2;
  const paper = still(u, [[new THREE.CylinderGeometry(0.02, 0.02, 0.1, 16).translate(0, 0.063, 0), 0xfffaf0]], 'note', { glow: 0.5 });
  const cork = still(u, [[new THREE.CylinderGeometry(0.0155, 0.013, 0.032, 16), 0xb8854a]], 'cork'); cork.position.y = 0.215 * u;
  return { group: group('bottle', paper, body, cork), paper, cork };
}

// a white sheet, 0.23 x 0.18, its middle at the origin, with a drawing of thick black lines that can be drawn bit by bit
function sheetWith(u, name, lines) {
  const page = still(u, [[new THREE.BoxGeometry(0.232, 0.182, 0.004), 0xfffcf4]], 'page', { glow: 0.45 });
  const curl = still(u, [[new THREE.CylinderGeometry(0.009, 0.009, 0.182, 12).translate(-0.116, 0, 0.004), 0xf0e8d8], [new THREE.CylinderGeometry(0.009, 0.009, 0.182, 12).translate(0.116, 0, 0.004), 0xf0e8d8]], 'curls', { glow: 0.45 });
  const list = [];
  for (const pts of lines) { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0.006)), false, 'centripetal'); list.push([new THREE.TubeGeometry(c, Math.max(6, pts.length * 6), 0.0046, 6), 0x101014]); }
  const ink = still(u, list, 'ink', { glow: 0 });
  const total = ink.geometry.index ? ink.geometry.index.count : ink.geometry.attributes.position.count;
  return { group: group(name, page, curl, ink), draw: (k) => { ink.visible = k > 0.002; ink.geometry.setDrawRange(0, Math.floor(total * k / 3) * 3); } };
}
const oval = (x, y, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
// the castaway waving: hat, head, beard, body, legs, one arm down, one raised
export const manSheet = (u) => sheetWith(u, 'mansheet', [oval(-0.012, 0.034, 0.022, 0.022), [[-0.05, 0.055], [-0.012, 0.056], [0.028, 0.055]], oval(-0.012, 0.056, 0.022, 0.022, 0, Math.PI, 8),
  [[-0.03, 0.022], [-0.022, -0.004], [-0.012, 0.01], [-0.003, -0.006], [0.007, 0.022]], [[-0.012, 0.01], [-0.012, -0.038]], [[-0.04, -0.075], [-0.012, -0.038], [0.016, -0.075]],
  [[-0.012, 0.0], [-0.048, -0.028]], [[-0.012, 0.0], [0.035, 0.012], [0.052, 0.055]], oval(0.052, 0.05, 0.022, 0.022, -0.1, 1.2, 6), oval(0.052, 0.05, 0.035, 0.035, -0.1, 1.2, 6)]);
// a whale waving its fin, in the same hand
export const whaleSheet = (u) => sheetWith(u, 'whalesheet', [
  [[-0.072, -0.02], [-0.07, 0.022], [-0.035, 0.045], [0.01, 0.038], [0.042, 0.01], [0.062, 0.004], [0.08, 0.03], [0.098, 0.04], [0.082, 0.018], [0.096, 0.0], [0.078, 0.008], [0.062, -0.018], [0.03, -0.042], [-0.02, -0.052], [-0.058, -0.044], [-0.072, -0.02]],
  [[-0.07, -0.014], [-0.045, -0.026], [-0.018, -0.02]], oval(-0.043, 0.006, 0.005, 0.005), [[0.002, -0.014], [0.024, -0.002], [0.042, 0.03], [0.038, 0.055], [0.022, 0.046], [0.012, 0.012], [0.002, -0.014]],
  [[-0.035, 0.048], [-0.038, 0.07], [-0.058, 0.068]], [[-0.038, 0.07], [-0.018, 0.072]], oval(0.035, 0.048, 0.022, 0.022, 0, 1.2, 6), oval(0.035, 0.048, 0.035, 0.035, 0, 1.2, 6),
  [[-0.09, -0.07], [-0.06, -0.062], [-0.03, -0.072], [0, -0.062], [0.03, -0.072], [0.06, -0.062], [0.09, -0.07]]]);

export function straw(u) { // sized for a head of radius 1: scale it
  return still(u, [[lathe([[0, 0.05], [1.55, -0.04], [1.6, 0.02], [0.86, 0.14], [0.8, 0.55], [0.55, 0.72], [0, 0.76]], 1, 40), 0xe8c056], [new THREE.CylinderGeometry(0.83, 0.87, 0.16, 32, 1, true).translate(0, 0.22, 0), 0xa84a2a]], 'strawhat', { glow: 0.3 });
}
export function beard(u) { // head radius 1; its origin at the middle of the head
  const list = [];
  [[0, -0.92, 0.66, 0.44], [-0.33, -0.76, 0.66, 0.31], [0.33, -0.76, 0.66, 0.31], [-0.58, -0.52, 0.56, 0.23], [0.58, -0.52, 0.56, 0.23], [0, -1.28, 0.66, 0.33], [-0.2, -1.12, 0.68, 0.32], [0.2, -1.12, 0.68, 0.32], [0, -1.58, 0.62, 0.2]].forEach(([x, y, z, r]) => list.push([ball(r, x, y, z, 1, 1, 0.8), 0x9a6a3c]));
  return still(u, list, 'beard', { glow: 0.3 });
}

// a friendly whale facing +z: blue-grey, pale pleated throat, small bright eyes, a wide smile; its fin is a joint
const A = 0.235, B = 0.2, C = 0.15;
const front = (x, y, out = 0.004) => [x, y, C * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (y / B) ** 2)) + out];
export function whale(u) {
  const skin = 0x42709e, pale = 0xdce8ee;
  const body = new THREE.SphereGeometry(1, 56, 40).scale(A, B, C);
  const col = new THREE.Color(), P = body.attributes.position, colours = [];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), line = -0.022 - 0.9 * x * x; col.set(y < line && P.getZ(i) > -0.03 ? pale : skin); colours.push(col.r, col.g, col.b); }
  body.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const hide = new THREE.Mesh(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: 0x16304a, emissiveIntensity: 0.45 })); hide.scale.setScalar(u); hide.name = 'hide';
  const list = [];
  for (const s of [-1, 1]) list.push([ball(0.02, ...front(s * 0.12, 0.052, 0.0), 1, 1.1, 0.7), 0x101820], [ball(0.0065, ...front(s * 0.116, 0.059, 0.015)), 0xffffff], [tube([front(s * 0.09, 0.085), front(s * 0.125, 0.094), front(s * 0.158, 0.08)], 0.005, 16), 0x2c5078]);
  list.push([tube([-0.165, -0.11, -0.05, 0, 0.05, 0.11, 0.165].map((x) => front(x, -0.022 - 0.9 * x * x + (Math.abs(x) > 0.15 ? 0.012 : 0), 0.004)), 0.0065, 48), 0x14324e]);
  for (const k of [-3, -2, -1, 0, 1, 2, 3]) list.push([tube([0.3, 0.55, 0.8].map((s) => front(k * 0.042 * (1 - s * 0.25), -0.04 - s * 0.12, 0.0005)), 0.0028, 14), 0x9ab4c6]);
  list.push([ball(0.016, 0, B - 0.004, 0.02, 1.4, 0.4, 1), 0x14324e]);
  const face = still(u, list, 'face', { glow: 0.3, roughness: 0.35 });
  const flipper = (x) => still(u, [[ball(1, x * 0.11, 0, 0, 0.125, 0.052, 0.022), skin], [ball(1, x * 0.13, 0.006, 0.012, 0.085, 0.026, 0.014), 0x5a8ab8]], 'fin', { glow: 0.45, roughness: 0.4 });
  const fin = group('finjoint', flipper(1)); fin.position.set(0.19 * u, -0.01 * u, 0.05 * u);
  const other = flipper(-1); other.position.set(-0.19 * u, -0.07 * u, 0.04 * u); other.rotation.z = 0.5;
  const g = group('whale', hide, face, fin, other), cut = [];
  g.traverse((o) => { // nothing of it is drawn below the water: each mesh knows its own height over the sea
    if (!o.isMesh) return;
    const rel = { value: new THREE.Matrix4() }, mt = o.material.clone();
    mt.onBeforeCompile = (s) => { s.uniforms.uRel = rel; s.uniforms.uMin = { value: 0.001 * u };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uRel; varying float vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = (uRel * vec4(transformed, 1.)).y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMin; varying float vSea;').replace('#include <clipping_planes_fragment>', 'if (vSea < uMin) discard;\n#include <clipping_planes_fragment>'); };
    mt.customProgramCacheKey = () => 'whale-cut'; o.material = mt; cut.push([o, rel.value]);
  });
  const clip = (top) => { for (const [o, m4] of cut) { m4.identity(); for (let p = o; p && p !== top; p = p.parent) { p.updateMatrix(); m4.premultiply(p.matrix); } } };
  return { group: g, fin, clip };
}
