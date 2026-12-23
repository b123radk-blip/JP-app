// もう already: the props. Two turned hourglasses (walnut ends, brass rings, three turned posts, clear glass, rust-red
// sand whose two bodies are true volumes), a walnut desk top and a warm pool of light. All in unit space (u = 1).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, lathe, ring } from './toy-people-kit.js';
import { many } from '../pieces/kit-things.js';

export const H = 0.23, HALF = 0.28;                   // bulb height from the neck to its end; half the whole glass
export const AXIS = new THREE.Vector3(1, 0, 0.6).normalize();   // the forearm: the glass rolls about it
const PROFILE = [[0, 0.011], [0.018, 0.015], [0.045, 0.042], [0.085, 0.074], [0.135, 0.092], [0.18, 0.089], [0.21, 0.082], [0.23, 0.064]];
export function radius(h) {
  let i = 1; while (i < PROFILE.length - 1 && PROFILE[i][0] < h) i++;
  const [a, ra] = PROFILE[i - 1], [b, rb] = PROFILE[i];
  return ra + (rb - ra) * Math.min(1, Math.max(0, (h - a) / (b - a)));
}
// volume tables: from the neck upward (upper sand) and from the end inward (lower sand)
const STEPS = 92, table = (r) => { const t = [0]; for (let i = 0; i < STEPS; i++) { const q = r((i + 0.5) / STEPS * H) * 0.93; t.push(t[i] + q * q * H / STEPS); } return t; };
const UP = table(radius), DOWN = table((e) => radius(H - e));
const SAND = DOWN[STEPS] * 0.56;                       // all the sand there is
function level(t, vol) { let i = 0; while (i < STEPS && t[i + 1] < vol) i++; return i >= STEPS ? H : (i + Math.min(1, (vol - t[i]) / (t[i + 1] - t[i] || 1))) * H / STEPS; }

const WALL = 16, TOP = 9, SEG = 36, N = WALL + TOP + 1;
function sandGeometry() {
  const g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * (SEG + 1) * 3), 3));
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(idx); return g;
}
// the profile [r, y] (base middle -> wall -> surface middle) of the lower heap holding `f` of the sand
export function heap(f) {
  const lv = level(DOWN, SAND * f), rim = radius(H - lv) * 0.93, cone = Math.min(0.06 * Math.min(1, f * 5), lv * 1.2);
  const y0 = -H, edge = -H + Math.max(0.001, lv - cone * 0.5), out = [[0, y0]];
  for (let i = 0; i < WALL; i++) { const y = y0 + (edge - y0) * i / (WALL - 1); out.push([radius(-y) * 0.93, y]); }
  const r = radius(-edge) * 0.93;
  for (let i = 1; i <= TOP; i++) { const k = i / TOP; out.push([r * (1 - k), edge + cone * 1.5 * k * (rim > 0 ? 1 : 0) * (1 - 0.12 * k)]); }
  return { pts: out, apex: edge + cone * 1.32 };
}
// the upper sand: rests on the neck, its top sinking into a small funnel
export function upper(f, funnel = 1) {
  const lv = level(UP, SAND * f), dip = Math.min(0.035, lv * 0.45) * funnel, out = [[0, 0.004]];
  const edge = Math.max(0.005, lv + dip * 0.5);
  for (let i = 0; i < WALL; i++) { const y = 0.004 + (edge - 0.004) * i / (WALL - 1); out.push([radius(y) * 0.93, y]); }
  const r = radius(edge) * 0.93;
  for (let i = 1; i <= TOP; i++) { const k = i / TOP; out.push([r * (1 - k), edge - dip * 1.5 * k]); }
  return out;
}
function writeSand(mesh, a, b = null, k = 0) {
  const p = mesh.geometry.attributes.position;
  for (let j = 0; j < N; j++) {
    const r = b ? a[j][0] + (b[j][0] - a[j][0]) * k : a[j][0], y = b ? a[j][1] + (b[j][1] - a[j][1]) * k : a[j][1];
    for (let i = 0; i <= SEG; i++) { const t = i / SEG * Math.PI * 2; p.setXYZ(j * (SEG + 1) + i, r * Math.cos(t), y, r * Math.sin(t)); }
  }
  p.needsUpdate = true; mesh.geometry.computeVertexNormals();
}

function glassMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 n, e; void main(){ vec4 m = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix*normal); e = -m.xyz; gl_Position = projectionMatrix*m; }',
    fragmentShader: `varying vec3 n, e; void main(){ vec3 N = normalize(n), V = normalize(e); if (!gl_FrontFacing) N = -N;
      float f = pow(1. - abs(dot(N, V)), 2.2); float s = pow(max(0., dot(N, normalize(vec3(-.55,.35,.75)))), 30.);
      float s2 = pow(max(0., dot(N, normalize(vec3(.8,.1,.55)))), 18.);
      vec3 c = mix(vec3(.62,.78,.86), vec3(1.), f) + vec3(1., .75, .45) * s2;
      gl_FragColor = vec4(c, clamp(.05 + .55*f + .75*s + .35*s2, 0., .9)); }` });
}

const WOOD = 0x4a2a1c, BRASS = 0xc99a48, BRASS_D = 0x9a7030;
function frameParts() {
  const list = [];
  for (const s of [1, -1]) {
    const disc = lathe([[0, 0.232], [0.12, 0.232], [0.133, 0.238], [0.136, 0.248], [0.128, 0.254], [0.135, 0.262], [0.137, 0.272], [0.13, 0.279], [0.11, 0.281], [0, 0.281]], 1, 48);
    if (s < 0) disc.rotateX(Math.PI);
    list.push([disc, WOOD], [ring(0.133, 0.0055, 0, s * 0.255, 0), BRASS], [ring(0.05, 0.008, 0, s * 0.228, 0), BRASS_D], [ring(0.09, 0.004, 0, s * 0.282, 0), BRASS_D]);
  }
  const az = Math.atan2(AXIS.z, AXIS.x);
  for (let k = 0; k < 3; k++) {
    const t = az + k * Math.PI * 2 / 3, x = 0.113 * Math.cos(t), z = 0.113 * Math.sin(t);
    const post = [[0.011, -0.233], [0.013, -0.215], [0.007, -0.2], [0.012, -0.185], [0.0075, -0.16], [0.0095, -0.07], [0.0125, -0.025], [0.008, -0.01], [0.015, 0], [0.008, 0.01], [0.0125, 0.025], [0.0095, 0.07], [0.0075, 0.16], [0.012, 0.185], [0.007, 0.2], [0.013, 0.215], [0.011, 0.233]];
    list.push([lathe(post, 1, 14).translate(x, 0, z), BRASS]);
  }
  list.push([ring(0.015, 0.005, 0, 0.005, 0), BRASS], [ring(0.015, 0.005, 0, -0.005, 0), BRASS]);
  return list;
}

export function hourglass(name) {
  const group = new THREE.Group(); group.name = name;
  group.add(still(1, frameParts(), `${name}-frame`, { glow: 0.16, roughness: 0.38 }));
  const mat = new THREE.MeshStandardMaterial({ color: 0xc2452a, roughness: 0.95, emissive: 0x8a2614, emissiveIntensity: 0.35, side: THREE.DoubleSide, transparent: true });
  const mk = (n) => { const m = new THREE.Mesh(sandGeometry(), mat); m.name = `${name}-${n}`; m.frustumCulled = false; m.renderOrder = 1; group.add(m); return m; };
  const low = mk('low'), high = mk('high');
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, -0.5, 0), mat); stream.name = `${name}-stream`; stream.renderOrder = 1; group.add(stream);
  const grains = many([[new THREE.SphereGeometry(0.0065, 7, 5), 0xd45a36]], 26, 0.5); grains.name = `${name}-grains`; grains.userData.flies = true; group.add(grains);
  const pts = []; for (let i = 0; i <= 24; i++) { const h = H - i / 24 * H; pts.push([radius(h) + 0.0015, -h]); }
  for (let i = 1; i <= 24; i++) { const h = i / 24 * H; pts.push([radius(h) + 0.0015, h]); }
  const glass = new THREE.Mesh(lathe(pts, 1, 44), glassMaterial()); glass.name = `${name}-glass`; glass.renderOrder = 3; group.add(glass);
  return { group, mat, low, high, stream, grains, writeSand };
}

export function desk() {
  const g = new THREE.Group(); g.name = 'desk';
  const top = new THREE.Shape(), w = 1.3, d = 0.52, c = 0.025;
  top.moveTo(-w / 2 + c, -d / 2); top.lineTo(w / 2 - c, -d / 2); top.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + c); top.lineTo(w / 2, d / 2 - c); top.quadraticCurveTo(w / 2, d / 2, w / 2 - c, d / 2);
  top.lineTo(-w / 2 + c, d / 2); top.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - c); top.lineTo(-w / 2, -d / 2 + c); top.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + c, -d / 2);
  const slab = new THREE.ExtrudeGeometry(top, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 6 }).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0x7a4a2c, roughness: 0.55, emissive: 0x2a160c, emissiveIntensity: 0.5 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>', `#include <color_fragment>
      float q = vP.z * 95. + sin(vP.x * 7. + vP.z * 13.) * 2.2 + vP.y * 60.; diffuseColor.rgb *= .86 + .14 * sin(q) + .09 * sin(q * 2.7 + vP.x * 3.);`);
  };
  const m = new THREE.Mesh(slab, mat); m.name = 'desk-top'; m.position.set(0, -0.06, 0); g.add(m);   // its face is at y 0 of g
  return g;
}

export function glow(w, h, colour, name) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(colour) } },
    vertexShader: 'varying vec2 p; void main(){ p = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float k; uniform vec3 c; varying vec2 p; void main(){ float a = max(0., 1.-dot(p,p)); gl_FragColor = vec4(c, a*a*k); }' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.name = name; return m;
}
