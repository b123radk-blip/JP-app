// Props of q-ouch-toe: the moonlit corner (wall, window, floor, beam), the wooden bed, the man's own limbs with bare feet, the glow.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, live, limb, reach, frame, ball, pillow, lathe, V3 } from './toy-people-kit.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';

// moonlight: a cool side light painted into a material (no scene light, so the word keeps its own look)
export function moonlit(mesh, k = 1, glow = 0.13) {
  const m = mesh.material, before = m.onBeforeCompile;
  if (m.userData.glow) m.userData.glow.value = glow;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 moonDir = normalize((viewMatrix * vec4(-0.85, 0.45, 0.25, 0.0)).xyz);
      float moonLit = smoothstep(0.05, 0.9, dot(normal, moonDir));
      totalEmissiveRadiance += (diffuseColor.rgb * 0.75 + 0.05) * vec3(0.55, 0.7, 1.0) * moonLit * ${k.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => `moonlit-${k}-${m.vertexColors}`;
  return mesh;
}
const solid = (u, list, name, k = 0.8, glow = 0.13) => moonlit(still(u, list, name, { glow }), k, glow);

function softPlane(u, w, h, name, frag, additive = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float k; varying vec2 v; void main() { ${frag} }`,
  }));
  m.name = name; return m;
}

export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const wall = softPlane(u, 1.46, 1.3, 'wall', 'vec2 p = (v - 0.5) * 2.0; float a = (1.0 - smoothstep(0.55, 1.0, abs(p.x))) * (1.0 - smoothstep(0.5, 1.0, p.y)); gl_FragColor = vec4(mix(vec3(0.085, 0.095, 0.17), vec3(0.14, 0.17, 0.28), 1.0 - v.x), a * 0.92);');
  wall.position.set(0.85 * u, 0.6 * u, -0.42 * u); wall.renderOrder = -2; g.add(wall);
  // window: night panes with the moon, wooden frame, cross bars, sill, two curtains
  const panes = softPlane(u, 0.3, 0.42, 'panes', 'vec3 c = mix(vec3(0.22, 0.36, 0.62), vec3(0.07, 0.12, 0.29), v.y); float d = length((v - vec2(0.3, 0.73)) * vec2(0.3, 0.42)); c += vec3(0.2, 0.25, 0.33) * (1.0 - smoothstep(0.04, 0.13, d)); c = mix(c, vec3(0.86, 0.9, 0.94), 1.0 - smoothstep(0.042, 0.046, d)); gl_FragColor = vec4(c, 1.0);');
  panes.position.set(0.38 * u, 0.74 * u, -0.37 * u); g.add(panes);
  const wood = 0x39302f, bar = (w, h, x, y) => [pillow(w, h, 0.035, 0.2).translate(x, y, -0.355), wood];
  const list = [bar(0.34, 0.03, 0.38, 0.955), bar(0.03, 0.45, 0.225, 0.74), bar(0.03, 0.45, 0.535, 0.74), bar(0.014, 0.43, 0.38, 0.74), bar(0.31, 0.014, 0.38, 0.72),
    [pillow(0.38, 0.035, 0.085, 0.25).translate(0.38, 0.52, -0.34), wood], [G.cyl(0.008, 0.008, 0.46, 0.38, 1.005, -0.33, 0, 0, Math.PI / 2, 10), 0x6a5a48]];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) list.push([G.capsule(0.019 - i * 0.001, 0.47, 0.38 + s * (0.175 + i * 0.022), 0.755, -0.325 + (i % 2) * 0.014, s * (0.03 - i * 0.012)), i === 1 ? 0x2c3a5e : 0x34456c]);
  g.add(solid(u, list, 'window', 0.45));
  // floor boards with a rounded front, and the moonlight lying across them
  const boards = [];
  for (let i = 0; i < 6; i++) boards.push([pillow(1.34, 0.03, 0.108, 0.12).translate(0.83, -0.017, -0.33 + i * 0.112), [0x2f2730, 0x352b33, 0x2b2430][i % 3]]);
  g.add(solid(u, boards, 'floor', 0.2, 0.1));
  const beam = softPlane(u, 0.62, 0.5, 'moonbeam', 'float a = (1.0 - smoothstep(0.22, 0.5, abs(v.x - 0.5))) * smoothstep(0.0, 0.35, v.y) * (1.0 - smoothstep(0.8, 1.0, v.y)); gl_FragColor = vec4(vec3(0.25, 0.36, 0.62) * a * 0.5, 1.0);', true);
  beam.rotation.x = -Math.PI / 2; beam.position.set(0.5 * u, 0.002 * u, 0); g.add(beam);
  return g;
}

export function bed(u) {
  const oak = 0x8c5a36, dark = 0x6d4228, list = [];
  const post = (x, z, h) => { list.push([pillow(0.09, h, 0.09, 0.16).translate(x, h / 2, z), oak], [pillow(0.104, 0.024, 0.104, 0.3).translate(x, h + 0.006, z), dark], [ball(0.028, x, h + 0.034, z), oak]); };
  post(0.765, 0.082, 0.255); post(0.765, -0.29, 0.255); post(1.43, 0.06, 0.5); post(1.43, -0.29, 0.5);
  list.push([pillow(0.66, 0.065, 0.036, 0.15).translate(1.095, 0.135, 0.072), dark], [pillow(0.036, 0.065, 0.33, 0.15).translate(0.765, 0.135, -0.115), dark],
    [pillow(0.66, 0.065, 0.036, 0.15).translate(1.095, 0.135, -0.29), dark], [pillow(0.05, 0.26, 0.32, 0.2).translate(1.435, 0.33, -0.115), dark],
    [pillow(0.65, 0.062, 0.375, 0.22).translate(1.095, 0.171, -0.11), 0xc9ccd8],                               // mattress
    [pillow(0.45, 0.028, 0.39, 0.3).translate(0.995, 0.199, -0.11), 0x8a4a44],                                  // blanket
    [pillow(0.45, 0.085, 0.022, 0.3).translate(0.995, 0.165, 0.083), 0x8a4a44],
    [pillow(0.045, 0.034, 0.392, 0.5).translate(1.21, 0.202, -0.11), 0xd9d6d2],                                  // its turned-down edge
    [pillow(0.17, 0.07, 0.27, 0.55).translate(1.31, 0.228, -0.13), 0xe4e6ee]);
  const m = solid(u, list, 'bed', 0.8); m.geometry.translate(0.025 * u, 0, 0); return m;
}

// a bare right or left foot, toes toward +z, the ankle at the origin; `s` +1 left, -1 right (little toe on the outer side)
export const TOE = [-0.04, -0.018, 0.098];                       // the little toe of the right foot, in the foot's own frame
function foot(u, s, skin) {
  const list = [[pillow(0.092, 0.05, 0.13, 0.75).translate(0, -0.011, 0.022), skin], [ball(0.033, 0, -0.008, -0.022, 1.05, 0.9, 1, 24), skin],
    [ball(0.028, 0, 0.004, 0.002, 1, 1, 1.2, 20), skin]];
  [[-0.028, 0.0205, 0.092], [-0.006, 0.0135, 0.096], [0.011, 0.0125, 0.092], [0.0265, 0.0115, 0.087], [0.041, 0.0118, 0.079]]
    .forEach(([x, r, z]) => list.push([ball(r, -s * x, -0.033 + r, z, 1, 0.92, 1.3, 18), skin]));
  return solid(u, list, s > 0 ? 'foot-left' : 'foot-right', 0.6, 0.2);
}

export function man(u) {
  const skin = 0xe8b48c, pj = 0x5577b4;
  const t = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', mustache: true, skin: 'warm', outfit: 'tee', top: pj, bottom: pj, trim: 0x93a9da });
  t.group.remove(t.group.getObjectByName('toy-limbs'));
  const faceMesh = t.group.getObjectByName('toy-face').geometry;  // the last patch is the sweat drop: not wanted (it reads as a tear)
  faceMesh.setDrawRange(0, faceMesh.index.count - 14 * 4 * 6);
  const A = AGES.adult, mesh = live(u, 'man-limbs', { glow: 0.14 });
  const parts = [1, -1].map((s) => ({ s,
    arm: limb(mesh, [{ from: 0, to: 1, color: pj, r0: A.armR * 1.06, r1: A.armR * 0.86 }]),
    palm: mesh.piece(ball(A.hand, 0, A.hand * 0.8, 0, 0.74, 1.08, 1.02, 18), skin),
    thumb: mesh.piece(new THREE.CapsuleGeometry(A.hand * 0.38, A.hand * 0.7, 4, 10).rotateX(0.62).translate(0, A.hand * 0.74, A.hand * 0.94), skin),
    leg: limb(mesh, [{ from: 0, to: 1, color: pj, r0: A.legR * 1.04, r1: A.legR * 0.74 }]),
    foot: foot(u, s, skin) }));
  t.group.add(mesh.build(), parts[0].foot, parts[1].foot);
  let pose = null;
  const m = new THREE.Matrix4(), palmLen = A.hand * 0.8, torsoQ = new THREE.Quaternion(), e = new THREE.Euler();
  mesh.writer(() => {
    if (!pose) return;
    torsoQ.setFromEuler(e.set(pose.fwd, 0, -pose.side));
    const hips = V3(0, pose.hipY, 0);
    for (const q of parts) {
      const { s } = q, L = s > 0 ? 'L' : 'R';
      const S = V3(s * A.sh * 1.03, A.neck - A.hip - 0.047 + pose.shrug, 0).applyQuaternion(torsoQ).add(hips);
      const want = V3(...pose[`hand${L}`]);
      const { mid, end } = reach(S, want, A.arm[0], A.arm[1] + palmLen, V3(s * 0.9, -0.4, -0.5));
      const dir = V3().subVectors(end, mid).normalize(), wrist = V3().copy(end).addScaledVector(dir, -palmLen);
      q.arm.put(S, mid, wrist);
      frame(wrist, dir, V3(-s * 0.25, 0.9, 1), m); q.palm.put(m); q.thumb.put(m);
      const H = V3(s * A.hx, pose.hipY, 0), leg = reach(H, V3(...pose[`foot${L}`]), A.leg[0], A.leg[1], V3(...pose[`knee${L}`]));
      q.leg.put(H, leg.mid, leg.end);
      frame(leg.end, V3(...pose[`up${L}`]), V3(...pose[`toe${L}`]), m);
      m.decompose(q.foot.position, q.foot.quaternion, q.foot.scale); q.foot.position.multiplyScalar(u);
    }
  });
  const meshes = []; t.group.traverse((o) => { if (o.isMesh) meshes.push(o); });
  return { t, parts,
    set(p) {
      pose = p; mesh.touch(); mesh.flush();
      const torso = t.group.getObjectByName('torso');
      torso.position.y = p.hipY * u; torso.rotation.set(p.fwd, 0, -p.side);
      t.head.position.y = (A.neck - A.hip - p.shrug * 0.5) * u;
    },
    fade(a) { for (const o of meshes) { o.material.transparent = a < 0.999; o.material.opacity = a; o.visible = a > 0.01; } },
  };
}

// the pain: a soft deep-red halo that lies over the toe (and the hands round it)
export function ache(u) {
  const m = softPlane(u, 1, 1, 'ache', 'float d = length(v - 0.5) * 2.0; float a = exp(-d * d * 4.5) - exp(-4.5); float core = exp(-d * d * 22.0); gl_FragColor = vec4(mix(vec3(0.72, 0.0, 0.015), vec3(1.0, 0.1, 0.06), core), clamp((a * 1.05 + core * 0.35) * k, 0.0, 0.93));');
  m.material.depthTest = false; m.renderOrder = 6; return m;
}
