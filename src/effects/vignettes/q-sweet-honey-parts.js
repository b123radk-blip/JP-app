// Props of 甘い (q-sweet-honey): table, plates, pancakes, butter, strawberries, honey (shader + soft tubes), dipper, bees.
// Everything is in units of u (the scene's set group is scaled by u).
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { rand } from './timeline.js';
export const PR = 0.215, PH = 0.082, PLATE_Y = 0.016, TOP = PLATE_Y + 3 * PH;   // pancake radius, height; top of the stack
const V = (x, y, z) => new THREE.Vector3(x, y, z), col = (h) => new THREE.Color(h);
const mix = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
const noise = (x, z) => Math.sin(x * 61 + z * 23) * Math.sin(z * 53 - x * 31) * 0.6 + Math.sin(x * 137 + z * 91) * Math.sin(z * 149 - x * 67) * 0.4;

function painted(geo, fn, mat, name) {                        // vertex colours from fn(x, y, z)
  const p = geo.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) fn(p.getX(i), p.getY(i), p.getZ(i), i).toArray(c, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Mesh(geo, mat); m.name = name; return m;
}

export function table() {
  const geo = new THREE.BoxGeometry(1.3, 0.07, 0.66, 66, 2, 44), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {                          // rounded edges
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 0.018;
    const cx = Math.max(-0.65 + r, Math.min(0.65 - r, x)), cy = Math.max(-0.035 + r, Math.min(0.035 - r, y)), cz = Math.max(-0.33 + r, Math.min(0.33 - r, z));
    const d = V(x - cx, y - cy, z - cz); if (d.lengthSq() > 0) d.setLength(r);
    p.setXYZ(i, cx + d.x, cy + d.y - 0.035, cz + d.z);
  }
  geo.computeVertexNormals();
  const a = col(0x6e4021), b = col(0x9a6236);
  return painted(geo, (x, y, z) => {
    const plank = Math.floor((z + 0.33) / 0.165), seam = Math.abs(((z + 0.33) / 0.165) % 1 - 0.5) > 0.47;
    const grain = 0.5 + 0.5 * Math.sin(z * 190 + 3 * Math.sin(x * 7 + plank * 2) + plank * 5);
    return mix(a, b, grain * 0.7 + rand(plank, 1) * 0.3).multiplyScalar(seam ? 0.55 : 1);
  }, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }), 'table');
}

export function plate() {
  const g = lathe([[0, 0.012], [0.2, 0.012], [0.235, 0.016], [0.285, 0.033], [0.299, 0.036], [0.301, 0.031], [0.292, 0.026], [0.23, 0.004], [0.19, 0], [0, 0]].reverse(), 1, 64);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xf1ede6, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15, emissive: 0x2a2622 }));
  m.name = 'plate'; return m;
}

const wob = (a, i) => 1 + 0.018 * Math.sin(3 * a + i * 2) + 0.012 * Math.sin(5 * a + i * 4);
// the side of a stack at height y (above the plate's table), used by the drips
export const sideR = (y, a) => { const f = (y - PLATE_Y) / PH, i = Math.max(0, Math.min(2, Math.floor(f))), k = Math.max(0, Math.min(1, f - i)); return PR * wob(a, i) - 0.012 * Math.pow(Math.abs(2 * k - 1), 3); };

export function stack() {
  const group = new THREE.Group(); group.name = 'stack';
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, emissive: 0x241204 });
  const cream = col(0xf6cf78), gold = col(0xd28a30), brown = col(0x99521a);
  for (let i = 0; i < 3; i++) {
    const prof = [[0, 0], [PR * 0.5, 0], [PR - 0.04, 0.001], [PR - 0.016, 0.006], [PR - 0.004, 0.019], [PR, 0.036], [PR - 0.004, 0.053], [PR - 0.015, 0.064], [PR - 0.035, 0.07], [PR - 0.06, 0.0715], [PR * 0.5, 0.072], [PR * 0.25, 0.073], [0, 0.073]];
    const g = lathe(prof.map(([r, y]) => [r, y * PH / 0.072]), 1, 72), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), a = Math.atan2(z, x), w = wob(a, i); p.setXYZ(k, x * w, p.getY(k), z * w); }
    g.computeVertexNormals();
    const m = painted(g, (x, y, z) => {
      const r = Math.hypot(x, z) / PR, n = noise(x + i * 0.3, z);
      if (y > PH * 0.88 || y < PH * 0.08) return r > 0.82 ? mix(cream, gold, (0.93 - r) * 7 + n * 0.3) : mix(gold, brown, 0.45 + n * 0.75 - r * 0.25);
      const edge = Math.abs(y / PH - 0.5) / 0.45;
      return mix(cream, gold, edge * edge * 0.9 + n * 0.18);
    }, mat, 'pancake');
    m.position.set(0, PLATE_Y + i * PH, 0); m.rotation.y = Math.PI; group.add(m);
  }
  return group;
}

export function butter() {
  const g = pillow(0.092, 0.042, 0.088, 0.22).translate(0, 0.019, 0);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xffe27a, roughness: 0.35, clearcoat: 0.5, emissive: 0x4a3400 }));
  m.name = 'butter'; return m;
}

export function strawberry() {
  const list = [], red = 0xc3151c;
  const prof = [[0, -0.062], [0.012, -0.06], [0.028, -0.045], [0.043, -0.016], [0.048, 0.012], [0.042, 0.032], [0.025, 0.042], [0, 0.038]];
  list.push([lathe(prof, 1, 28), red]);
  for (let i = 0; i < 34; i++) {
    const f = 0.1 + 0.8 * (i / 34), k = Math.floor(f * 5), t = f * 5 - k, r = prof[1 + k][0] * (1 - t) + prof[2 + k][0] * t, y = prof[1 + k][1] * (1 - t) + prof[2 + k][1] * t, a = i * 2.4;
    list.push([new THREE.SphereGeometry(0.0033, 6, 5).translate(Math.cos(a) * r, y, Math.sin(a) * r), 0xf0c45a]);
  }
  for (let i = 0; i < 6; i++) list.push([new THREE.SphereGeometry(1, 10, 6).scale(0.03, 0.004, 0.009).translate(0.027, 0.043, 0).rotateY(i * 1.047), 0x3f7a2a]);
  list.push([tube([[0, 0.04, 0], [0.004, 0.055, 0], [0.013, 0.066, 0]], 0.004, 8), 0x4f8a30]);
  return still(1, list, 'strawberry', { glow: 0.22, roughness: 0.4 });
}

// ---- honey: thin parts light gold, deep parts dark amber, glossy highlights, a glow of its own (light through it) ----
export function honeyMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uFade: { value: 1 }, deep: { value: col(0x9a3600) }, gold: { value: col(0xf7a200) }, pale: { value: col(0xffe27a) } },
    vertexShader: `attribute float thin; varying float vThin; varying vec3 vN, vE;
      void main(){ vThin = thin; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vE = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uFade; uniform vec3 deep, gold, pale; varying float vThin; varying vec3 vN, vE;
      void main(){
        vec3 n = normalize(vN), e = normalize(vE); if (!gl_FrontFacing) n = -n;
        float ndv = clamp(dot(n, e), 0.0, 1.0), rim = pow(1.0 - ndv, 2.0);
        vec3 c = mix(deep, gold, clamp(vThin * 0.85 + rim * 0.5 + 0.18 * ndv * ndv, 0.0, 1.0));
        c = mix(c, pale, clamp(rim * vThin, 0.0, 0.8));
        float s1 = pow(max(dot(n, normalize(vec3(-0.45, 0.75, 0.6))), 0.0), 45.0);
        float s2 = pow(max(dot(n, normalize(vec3(0.7, 0.35, 0.55))), 0.0), 30.0);
        c += vec3(1.0, 0.93, 0.7) * (s1 * 1.1 + s2 * 0.35);
        gl_FragColor = vec4(c, uFade * clamp(0.93 - vThin * 0.1 + s1, 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
  });
}
function liveGeo(nu, nv, mat, name) {
  const count = (nu + 1) * (nv + 1), geo = new THREE.BufferGeometry(), idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const [n, s] of [['position', 3], ['normal', 3], ['thin', 1]]) geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(count * s), s).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false;
  return { mesh: m, geo, done() { for (const n of ['position', 'normal', 'thin']) geo.attributes[n].needsUpdate = true; geo.boundingBox = geo.boundingSphere = null; } };
}
// a soft tube along fn(s) -> [x, y, z, radius, thin]; its ends close (the radius goes to 0 there)
export function softTube(n, sides, mat, name) {
  const g = liveGeo(n, sides, mat, name), P = g.geo.attributes.position, N = g.geo.attributes.normal, T = g.geo.attributes.thin;
  const pts = Array.from({ length: n + 1 }, () => [0, 0, 0, 0, 0]), dir = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0);
  return { mesh: g.mesh, set(fn) {
    for (let i = 0; i <= n; i++) pts[i] = fn(i / n);
    a.set(0, 0, 1);
    for (let i = 0; i <= n; i++) {
      const p = pts[i], q = pts[Math.max(0, i - 1)], r = pts[Math.min(n, i + 1)];
      dir.set(r[0] - q[0], r[1] - q[1], r[2] - q[2]).normalize();
      a.addScaledVector(dir, -a.dot(dir)); if (a.lengthSq() < 1e-6) a.set(1, 0, 0).addScaledVector(dir, -dir.x); a.normalize();
      b.crossVectors(dir, a);
      for (let j = 0; j <= sides; j++) {
        const w = (j / sides) * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), k = i * (sides + 1) + j;
        const nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nz = a.z * c + b.z * s, R = i === 0 || i === n ? 0 : p[3];
        P.setXYZ(k, p[0] + nx * R, p[1] + ny * R, p[2] + nz * R); N.setXYZ(k, nx, ny, nz); T.setX(k, p[4]);
      }
    }
    g.done();
  } };
}
// a pool: fn(angle) -> its radius; a rounded skin of height h over (cx, y, cz)
export function pool(mat, name) {
  const na = 56, nr = 8, g = liveGeo(na, nr, mat, name), P = g.geo.attributes.position, N = g.geo.attributes.normal, T = g.geo.attributes.thin;
  return { mesh: g.mesh, set(cx, y, cz, h, fn) {
    for (let i = 0; i <= na; i++) {
      const a = -(i / na) * Math.PI * 2, R = Math.max(1e-4, fn(a));
      for (let j = 0; j <= nr; j++) {
        const q = j / nr, k = i * (nr + 1) + j, yy = y + h * Math.sqrt(Math.max(0, 1 - q ** 6)) + 0.0012 * Math.sin(a * 4 + q * 9) * (1 - q);
        P.setXYZ(k, cx + Math.cos(a) * R * q, yy, cz + Math.sin(a) * R * q);
        const slope = h / R * 3 * q ** 5 / Math.max(0.25, Math.sqrt(1 - q ** 6)) + 0.12 * Math.sin(a * 3 + q * 8);
        const n = V(Math.cos(a) * slope, 1, Math.sin(a) * slope).normalize(); N.setXYZ(k, n.x, n.y, n.z);
        T.setX(k, 0.18 + 0.75 * q ** 4 + 0.15 * Math.sin(a * 2 + q * 5));
      }
    }
    g.done();
  } };
}
const thinAttr = (geo, v) => { geo.setAttribute('thin', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(v), 1)); return geo; };
export function drop(mat, r) { const m = new THREE.Mesh(thinAttr(new THREE.SphereGeometry(r, 18, 14), 0.35), mat); m.name = 'drop'; return m; }

const smoothed = (pts, n = 28) => new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(n).map((q) => [q.x, q.y]);
// a wooden honey dipper: tip at the origin, handle along +y
export const BULB = [[0, 0], [0.028, 0.004], [0.047, 0.018], [0.036, 0.028], [0.056, 0.038], [0.04, 0.05], [0.058, 0.062], [0.041, 0.073], [0.056, 0.085], [0.038, 0.096], [0.047, 0.108], [0.026, 0.122], [0.017, 0.15]];
export function dipper(mat) {
  const g = new THREE.Group(); g.name = 'dipper';
  const wood = still(1, [[lathe([...smoothed(BULB, 60), [0.016, 0.3], [0.019, 0.46], [0.027, 0.482], [0.026, 0.5], [0.014, 0.512], [0, 0.514]], 1, 32), 0xc68a48]], 'wood', { glow: 0.18, roughness: 0.45 });
  const coat = new THREE.Mesh(thinAttr(lathe(smoothed([[0, -0.012], [0.028, -0.006], [0.05, 0.012], [0.062, 0.038], [0.063, 0.058], [0.055, 0.074], [0.042, 0.082], [0.025, 0.086], [0, 0.088]]), 1, 36), 0.45), mat);
  coat.name = 'coat'; g.add(wood, coat); g.userData.wood = wood; return g;
}

// a round furry bee, head toward +x, about 0.17 long; wings are separate groups
export function bee(i) {
  const g = new THREE.Group(); g.name = `bee${i}`;
  const black = 0x241a12, yellow = 0xf6b81c, list = [];
  const striped = (geo, fn) => { const p = geo.attributes.position, parts = geo.toNonIndexed(), q = parts.attributes.position; for (let f = 0; f < q.count; f += 3) { const x = (q.getX(f) + q.getX(f + 1) + q.getX(f + 2)) / 3; const one = new THREE.BufferGeometry(); const n = parts.attributes.normal; one.setAttribute('position', new THREE.BufferAttribute(q.array.slice(f * 3, f * 3 + 9), 3)); one.setAttribute('normal', new THREE.BufferAttribute(n.array.slice(f * 3, f * 3 + 9), 3)); one.setIndex([0, 1, 2]); list.push([one, fn(x)]); } return p; };
  striped(new THREE.SphereGeometry(1, 24, 36).rotateZ(Math.PI / 2).scale(0.058, 0.045, 0.045).translate(-0.045, -0.004, 0), (x) => (x > -0.021 || (x < -0.043 && x > -0.064) || x < -0.087 ? black : yellow));
  list.push([ball(0.038, 0.018, 0.006, 0), 0xd99a20], [ball(0.031, 0.063, 0.002, 0), black]);
  for (const s of [-1, 1]) {
    list.push([ball(0.012, 0.075, 0.008, 0.022 * s, 0.9, 1.25, 0.7), 0x0c0806], [ball(0.0028, 0.081, 0.017, 0.029 * s), 0xfff4dc]);
    list.push([tube([[0.076, 0.028, 0.012 * s], [0.095, 0.055, 0.02 * s], [0.115, 0.056, 0.028 * s]], 0.0028, 10), black], [ball(0.005, 0.115, 0.056, 0.028 * s), black]);
    for (const [x, dx] of [[0.04, 0.025], [0.012, 0], [-0.02, -0.028]]) list.push([tube([[x, -0.02, 0.022 * s], [x + dx * 0.5, -0.043, 0.042 * s], [x + dx, -0.064, 0.047 * s]], 0.0045, 8), black]);
  }
  for (let k = 0; k < 170; k++) {                               // fur
    const u = rand(k, 1) * 2 - 1, a = rand(k, 2) * 6.283, s = Math.sqrt(1 - u * u), d = V(u, s * Math.cos(a), s * Math.sin(a));
    const thorax = k < 100, c = thorax ? V(0.018, 0.006, 0) : V(-0.045, -0.004, 0), R = thorax ? V(0.037, 0.037, 0.037) : V(0.057, 0.044, 0.044);
    const p = d.clone().multiply(R).add(c), cone = new THREE.ConeGeometry(0.0034, 0.017, 3, 1, true);
    cone.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().add(V(-0.5, 0, 0)).normalize())).translate(p.x, p.y, p.z);
    list.push([cone, thorax ? 0xffcf55 : (p.x > -0.021 || (p.x < -0.043 && p.x > -0.064) || p.x < -0.087 ? 0x3a2a18 : 0xffc838)]);
  }
  list.push([tube([[0.08, -0.018, 0], [0.098, -0.036, 0], [0.104, -0.062, 0]], 0.0045, 8), 0x6a3a14]);
  g.add(still(1, list, 'beeBody', { glow: 0.3, roughness: 0.85 }));
  const wm = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0x6a7a90, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, roughness: 0.2 });
  g.userData.wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'wing'; w.position.set(0.012, 0.036, 0.012 * s);
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24).scale(0.033, 0.062, 1).rotateX(Math.PI / 2).translate(-0.022, 0, 0.058 * s), wm); m.name = 'wingSkin';
    w.add(m); g.add(w); w.userData.side = s; return w;
  });
  return g;
}

export function glow() {                                        // warm window light behind the table
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; void main(){ vec2 p = vUv * 2.0 - 1.0; float a = pow(max(0.0, 1.0 - length(p)), 1.6); gl_FragColor = vec4(1.0, 0.72, 0.32, a * 0.45); }' }));
  m.name = 'glow'; return m;
}
