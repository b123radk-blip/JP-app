// A realistic adult hand with a sleeve (3 draw calls). Name it in the scene's catalog line: VM(dc, desc, ['hand']).
//   const h = realHand(u, { side: 'R', size: 0.42, skin: 'light', sleeve: 0x3d5a80, arm: 0.5 }); group.add(h.group);
//     size: wrist to fingertip in u; skin light warm tan brown deep or a colour; sleeve a colour; arm: sleeve length in u;
//     cuff: a colour for a shirt cuff
//   every frame: h.pose('rest'), or h.pose(a, b, k) from one to another. Poses: relaxed open flat rest fist point thumb,
//     h.pinch(gap) thumb and index pads `gap` apart, h.grip(r) round a bar of radius r (both in the group's units: x u)
//   then h.place({ at, by, fingers, palm, elbow }) (all in the group's frame, Vector3 or [x, y, z]):
//     at       where the hand's point `by` goes: 'palm' 'pinch' (between the pads) 'index' (its pad) 'grip' (the bar's
//              middle) 'wrist'
//     fingers  the way the fingers point;  palm: the way the palm faces (on a table: [0, -1, 0])
//     elbow    where the sleeve leads to (default: straight back). A wrist never bends further than a real one: past that
//              the hand stays on its thing and the sleeve swings (real-hand-limits.js; scene-check says when)
//   chopsticks: h.pose(h.sticks(gap)), tips `gap` apart (0 to 0.2 x size x u), then h.placeSticks({ at, along, up, elbow }):
//     at the middle between the tips, along the way the sticks point, up the way the upper one opens; h.stick(0 | 1) ->
//     { from, to }: the thick end and the tip of the lower / upper stick now (1.3 hands long, about 0.013 hands thick)
//   writing: h.pose(h.pen()), then h.placePen({ at, fingers, up, elbow }): at the nib's point on the paper, up away from the
//     paper, fingers the way the hand points along it; h.penLine() -> { from, to } the pen's end and nib (0.8 hands long,
//     0.024 hands thick, radius). Lift the pen: move `at` along up. Works for a brush, a pencil, a scalpel or a needle too
//   h.point(name) -> where such a point is now, to put the held thing there. h.along() -> the bar's direction in a grip.
import * as THREE from 'three';
import { modelScene } from '../models.js';
import { skeleton, HAND_POSES, mixPose } from './real-hand-pose.js';
import { STICKS, stickPose, stickLine, PEN, penLine } from './real-hand-sticks.js';
import { limitPose, limitWrist } from './real-hand-limits.js';

const SKIN = { light: 0xe8b796, warm: 0xd99c74, tan: 0xc08457, brown: 0x8d5a3b, deep: 0x5d3a28 };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), vec = (a) => (Array.isArray(a) ? V(...a) : a);
let shared = null;                                              // per side: geometry and bones' rest places, built once

function parts(side) {
  const scene = modelScene('hand'); if (!scene) return null;
  shared ??= {}; if (shared[side]) return shared[side];
  let src = null; scene.traverse((o) => { if (o.isMesh) src = o; });
  const g = src.geometry.clone(), joints = src.userData.joints, s = side === 'L' ? -1 : 1;
  g.setAttribute('skinIndex', g.getAttribute('_bone')); g.setAttribute('skinWeight', g.getAttribute('_weight')); g.deleteAttribute('_bone'); g.deleteAttribute('_weight');
  if (s < 0) { for (const n of ['position', 'normal']) { const a = g.getAttribute(n); for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); } const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
  g.computeBoundingSphere(); g.computeBoundingBox();
  return (shared[side] = { g, s, joints });
}

// skin: creases at the joints, lines in the palm, a fine grain, glossier nails, light that glows through a little
function skinMaterial(color, side, glow) {
  const m = new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: 0.62, metalness: 0 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uSide = { value: side }; s.uniforms.uGlow = { value: glow };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uv; attribute vec2 uv1; varying vec3 vRest; varying vec2 vCrease; varying vec2 vNailE; uniform float uSide;'.replace('attribute vec2 uv; attribute vec2 uv1; ', '#ifndef USE_UV1\nattribute vec2 uv1;\n#endif\n'))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = vec3(position.x * uSide, position.yz); vCrease = uv; vNailE = uv1;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest; varying vec2 vCrease; varying vec2 vNailE; uniform float uGlow; float hLine = 0.;
      #define vNail step(.5, vNailE.x)
      float ln(float d, float w){ return exp(-d * d / (w * w)); }
      float h2(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h2(i),h2(i+vec3(1,0,0)),f.x),mix(h2(i+vec3(0,1,0)),h2(i+vec3(1,1,0)),f.x),f.y),mix(mix(h2(i+vec3(0,0,1)),h2(i+vec3(1,0,1)),f.x),mix(h2(i+vec3(0,1,1)),h2(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float lines(){ float s = vCrease.x, b = vCrease.y, front = smoothstep(.1, .5, -b), back = smoothstep(.25, .7, b);
        float l = front * (ln(s, .0055) + .3 * ln(s - .013, .004)) + back * (.5 * ln(s, .005) + .4 * ln(s - .013, .0045) + .18 * ln(s - .025, .005));
        vec2 p = vRest.xy; float palm = smoothstep(.02, .06, vRest.z) * step(p.y, .52);
        l += palm * (.9 * ln(length(p - vec2(.2, .19)) - .165, .006) * smoothstep(.15, .1, p.x) * smoothstep(.03, .1, p.y)
          + .8 * ln(length(p - vec2(-.05, .73)) - .31, .006) * smoothstep(.09, .03, p.x) + .7 * ln(length(p - vec2(-.13, -.22)) - .575, .006) * smoothstep(-.2, -.1, p.x) * smoothstep(.15, .1, p.x));
        return l * (1. - vNail); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nhLine = lines(); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .58, .54), clamp(hLine, 0., 1.) * .62); diffuseColor.rgb *= 1. + (n3(vRest * 26.) - .5) * .07 * (1. - vNail); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.62, .42, .4), vec3(1.), smoothstep(0., .45, vNailE.y)), vNail);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .24, vNail);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float hgt = -hLine * .0035 + (1. - vNail) * .0007 * n3(vRest * 150.); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); float k = length(dFdx(vRest)) / max(1e-6, length(sx));
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2) / max(k, 1e-4)); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat edge = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 2.5); totalEmissiveRadiance += diffuseColor.rgb * uGlow + diffuseColor.rgb * vec3(.9, .22, .12) * edge * .11 * (1. - vNail);');
  };
  m.customProgramCacheKey = () => 'real-hand'; m.defines = { ...(m.defines ?? {}), USE_UV: '' };
  m.userData.keepGlow = true; return m;
}

// a soft shirt sleeve from the wrist back, with a rounded hem, long folds, and a far end that fades out
function sleeveGeometry(len, r0, r1) {
  const N = 40, M = 26, pos = [], alpha = [], idx = [], prof = [[-0.02, -0.012], [0.004, -0.006], [0.01, 0.004], [0.0, 0.012]];
  const ring = (y, r, a, fold) => { for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, q = r * (1 + fold * (0.5 * Math.sin(3 * t + 9 * y) + 0.35 * Math.sin(5 * t - 14 * y + 1) + 0.3 * Math.sin(2 * t + 23 * y))); pos.push(q * Math.cos(t), y, q * 0.86 * Math.sin(t)); alpha.push(a); } };
  for (const [dy, dr] of prof) ring(-0.075 - dy, r0 + dr, 1, 0);
  for (let j = 1; j <= M; j++) { const k = j / M; ring(-0.085 - (len - 0.085) * k, r0 + 0.012 + (r1 - r0) * Math.pow(k, 0.8), 1 - Math.max(0, (k - 0.72) / 0.28) ** 1.3, 0.035 * Math.min(1, 5 * k)); }
  const rows = prof.length + M; for (let j = 0; j < rows - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const cut = prof.length + Math.floor(0.72 * M) - 1, first = pos.length / 3, at = pos.slice(cut * (N + 1) * 3, (cut + 1) * (N + 1) * 3), y = at[1];     // filled there: never a hollow tube from behind
  for (const [k, dy] of [[1, 0], [0.75, 0.03], [0.4, 0.045], [0, 0.05]]) for (let i = 0; i <= N; i++) { pos.push(at[3 * i] * k, y - dy, at[3 * i + 2] * k); alpha.push(1); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const p = first + j * (N + 1) + i, q = p + N + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('color', new THREE.Float32BufferAttribute(alpha.flatMap((a) => [1, 1, 1, a]), 4)); return g;
}

export function realHand(u, { side = 'R', size = 0.42, skin = 'light', sleeve = 0x3d5a80, cuff = null, arm = 0.5, glow = 0.12 } = {}) {
  const group = new THREE.Group(), p = parts(side), K = size * u, s = side === 'L' ? -1 : 1; group.name = `hand-${side}`;
  const nothing = { group, pose() { return this; }, place() { return this; }, point: () => V(), pinch: () => HAND_POSES.relaxed, grip: () => HAND_POSES.relaxed, along: () => V(1, 0, 0) };
  if (!p) return nothing;                                        // not loaded: the catalog line lacks ['hand']
  const inner = new THREE.Group(); inner.scale.setScalar(K); group.add(inner);
  const bones = p.joints.map(([n]) => { const b = new THREE.Bone(); b.name = `${side}-${n}`; b.matrixAutoUpdate = false; inner.add(b); return b; });
  const sk = skeleton(Object.fromEntries(p.joints)), rest = p.joints.map(([, q]) => new THREE.Matrix4().makeTranslation(s * q[0], q[1], q[2]));
  const mesh = new THREE.SkinnedMesh(p.g, skinMaterial(SKIN[skin] ?? skin, s, glow)); mesh.name = `skin-${side}`; mesh.frustumCulled = false; inner.add(mesh);
  mesh.bind(new THREE.Skeleton(bones, rest.map((m) => m.clone().invert())), new THREE.Matrix4()); mesh.bindMode = 'attached';
  const fore = new THREE.Group(); inner.add(fore); const len = arm / size, cloth = (color, g) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.85, vertexColors: true, transparent: true, side: THREE.DoubleSide, emissive: color, emissiveIntensity: glow })); m.name = `sleeve-${side}`; fore.add(m); return m; };
  if (sleeve != null) cloth(sleeve, sleeveGeometry(len, 0.185, 0.27).translate(0, cuff != null ? -0.05 : 0, 0));
  if (cuff != null) cloth(cuff, sleeveGeometry(0.28, 0.17, 0.175));
  const now = [], tmp = new THREE.Matrix4(), flip = new THREE.Matrix4().makeScale(s, 1, 1), B = new THREE.Matrix4(), q = new THREE.Quaternion(), named = (a) => (typeof a === 'string' ? sk.named(a) : a);
  let bar = 0.1, gap = 0;
  function pose(a, b = a, k = 0) {
    mixPose(named(a), named(b), Math.min(1, Math.max(0, k)), now); limitPose(now); const M = sk.set(now);
    p.joints.forEach(([n], i) => { tmp.copy(M[n]); if (s < 0) tmp.premultiply(flip).multiply(flip); bones[i].matrix.multiplyMatrices(tmp, rest[i]); bones[i].matrixWorldNeedsUpdate = true; });
    return api;
  }
  // a named point in the hand's own frame (before the group's turn), in group units
  const local = (n, out = V()) => {
    if (n === 'pinch') { sk.at('thumb', out); out.add(sk.at('index')).multiplyScalar(0.5); } else if (n === 'grip') sk.gripAt(bar, out); else if (n === 'palm') out.set(0, 0.32, 0.075); else if (n === 'wrist') out.set(0, 0, 0); else sk.at(n, out);
    out.x *= s; return out.multiplyScalar(K);
  };
  const api = {
    group, mesh, K, pose,
    pinch: (gap = 0) => sk.pinch(gap / K), grip: (r = 0.1 * K) => { bar = r / K; return sk.grip(bar); },
    sticks: (g = 0) => { gap = g / K; return stickPose(gap); },
    stick(i) { const l = stickLine(i, gap, V(), V()); for (const p of [l.from, l.to]) { p.x *= s; p.multiplyScalar(K).applyQuaternion(group.quaternion).add(group.position); } return l; },
    placeSticks({ at = [0, 0, 0], along = [-1, 0, 0], up = [0, 1, 0], elbow = null }) {
      const frame = (d, w) => { const x = d.clone().normalize(), y = w.clone().addScaledVector(x, -w.dot(x)).normalize(); return new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y)); };
      const l = stickLine(0, 0, V(), V()), d = l.to.clone().sub(l.from), w = V(...STICKS.up); d.x *= s; w.x *= s;
      const turn = frame(vec(along), vec(up)).multiply(frame(d, w).transpose()), Y = V(0, 1, 0).transformDirection(turn), Z = V(0, 0, 1).transformDirection(turn);
      api.place({ by: 'wrist', fingers: Y, palm: Z }); const a = api.stick(0).to.add(api.stick(1).to).multiplyScalar(0.5);
      return api.place({ by: 'wrist', at: vec(at).clone().sub(a), fingers: Y, palm: Z, elbow });
    },
    pen: () => PEN.pose,
    penLine() { const l = penLine(V(), V()); for (const p of [l.from, l.to]) { p.x *= s; p.multiplyScalar(K).applyQuaternion(group.quaternion).add(group.position); } return l; },
    placePen({ at = [0, 0, 0], fingers = [-0.6, 0, -0.8], up = [0, 1, 0], elbow = null }) {
      const n = V(...PEN.up), y = V(0, 1, 0), N = vec(up).clone().normalize(), F = vec(fingers).clone(); n.x *= s; y.addScaledVector(n, -y.dot(n)).normalize(); F.addScaledVector(N, -F.dot(N)).normalize();
      const turn = new THREE.Matrix4().makeBasis(y, n, V().crossVectors(y, n)).transpose().premultiply(new THREE.Matrix4().makeBasis(F, N, V().crossVectors(F, N)));
      const Y = V(0, 1, 0).transformDirection(turn), Z = V(0, 0, 1).transformDirection(turn); api.place({ by: 'wrist', fingers: Y, palm: Z });
      return api.place({ by: 'wrist', at: vec(at).clone().sub(api.penLine().to), fingers: Y, palm: Z, elbow });
    },
    place({ at = [0, 0, 0], by = 'palm', fingers = [0, 1, 0], palm = [0, 0, 1], elbow = null }) {
      const y = vec(fingers).clone().normalize(), z = vec(palm).clone(); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V().crossVectors(y, z);
      group.quaternion.setFromRotationMatrix(B.makeBasis(x, y, z)); group.position.copy(vec(at)).sub(local(by).applyQuaternion(group.quaternion));
      if (elbow) { const d = vec(elbow).clone().sub(group.position).normalize().applyQuaternion(q.copy(group.quaternion).invert()); mesh.userData.wrist = limitWrist(d, s); fore.quaternion.setFromUnitVectors(V(0, -1, 0), d); } else { fore.quaternion.identity(); mesh.userData.wrist = null; }
      return api;
    },
    point: (n) => local(n).applyQuaternion(group.quaternion).add(group.position),
    along: () => V(s, 0, 0).applyQuaternion(group.quaternion),
  };
  return pose('relaxed');
}
