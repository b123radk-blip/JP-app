// The night park for 集まる: its own lamp-light shader, the ground, wall, bench, lamp post, bush and houses.
// Everything is built in ground space (ground = y 0, middle of the cats' circle = x 0, z 0), in u.
import * as THREE from 'three';

const VERT = `attribute vec3 aCol; uniform float uU; varying vec3 vP, vN, vC, vE, vEn; varying float vF;
#ifdef INST
attribute float aFade;
#endif
void main(){ vec4 p = vec4(position, 1.); vec3 n = normal; vF = 1.;
#ifdef INST
 p = instanceMatrix * p; n = mat3(instanceMatrix) * (n / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz))); vF = aFade;
#endif
 vP = p.xyz / uU; vN = normalize(n); vC = aCol; vec4 mv = modelViewMatrix * p; vE = mv.xyz; vEn = normalize(normalMatrix * n); gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform float uRim, uSand; varying vec3 vP, vN, vC, vE, vEn; varying float vF;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5453); }
void main(){
 vec3 n = normalize(vN), toL = normalize(vec3(.06, 1.0, .1) - vP);
 float rad = length((vP.xz - vec2(0., .0)) / vec2(1.12, 1.)), lim = .58 - clamp(vP.y, 0., .8) * .42;
 float spot = 1. - smoothstep(lim - .08, lim + .07, rad);
 spot *= smoothstep(-.47, -.3, vP.z) * .5 + .5;
 float ndl = clamp(dot(n, toL) * .6 + .4, 0., 1.);
 vec3 amb = vec3(.16, .21, .42) * (.75 + .25 * n.y) + vec3(.05, .07, .13) * max(n.z, 0.);
 vec3 col = vC;
 if (uSand > 0.) col *= .9 + .2 * h(floor(vP.xz * 140.)) + .06 * sin(vP.x * 31. + sin(vP.z * 23.) * 2.);
 vec3 c = col * (amb + vec3(1.35, 1.02, .62) * spot * ndl);
 float rim = pow(1. - abs(dot(normalize(vEn), normalize(-vE))), 2.5);
 c += uRim * rim * (vec3(.10, .15, .32) + vec3(.55, .38, .18) * spot);
 gl_FragColor = vec4(c, vF);
 #include <colorspace_fragment>
}`;
export function night(u, { inst = false, rim = 0.6, sand = 0 } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: inst ? { INST: 1 } : {}, transparent: inst, uniforms: { uU: { value: u }, uRim: { value: rim }, uSand: { value: sand } } });
}
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function paint(g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('aCol', new THREE.BufferAttribute(a, 3)); return g;
}
export function merge(list) {
  const geo = new THREE.BufferGeometry(), idx = []; let base = 0;
  for (const g of list) { const n = g.attributes.position.count; const ix = g.index ? g.index.array : [...Array(n).keys()]; for (const i of ix) idx.push(i + base); base += n; }
  for (const name of ['position', 'normal', 'aCol']) { const out = new Float32Array(base * 3); let o = 0; for (const g of list) { out.set(g.attributes[name].array, o); o += g.attributes[name].array.length; } geo.setAttribute(name, new THREE.BufferAttribute(out, 3)); }
  geo.setIndex(idx); return geo;
}
export function box(w, h, d, r, x, y, z, hex) {
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r, bevelSegments: 2, curveSegments: 3 });
  return paint(g.translate(x, y, z - d / 2 + r), hex);
}
const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1, seg = 12) => paint(new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z), hex);
const cyl = (r0, r1, h, x, y, z, hex, seg = 14) => paint(new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z), hex);
const tube = (pts, r, hex) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 8), hex);

export function park(u) {
  const group = new THREE.Group(); group.name = 'park';
  const mesh = (name, list, m) => { const x = new THREE.Mesh(merge(list).scale(u, u, u), m); x.name = name; group.add(x); return x; };
  const solidM = night(u, { rim: 0.45 });
  // sand floor, a thick slab with a stone kerb in front
  mesh('ground', [box(1.24, 0.09, 0.9, 0.025, 0, -0.045, -0.02, 0xc2a878)], night(u, { rim: 0, sand: 1 }));
  const still = [];
  for (let i = 0; i < 9; i++) still.push(box(0.132, 0.05, 0.04, 0.012, -0.55 + i * 0.1376, -0.045, 0.442, 0x8b8b94));
  // brick wall with a capstone
  for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) {
    const w = 0.124, x = -0.6 + i * w + (r % 2) * w / 2;
    if (x < 0.6) still.push(box(w - 0.008, 0.047, 0.05, 0.008, x, 0.028 + r * 0.052, -0.445, [0x8a5548, 0x7c4c44, 0x935f4d][Math.floor(hash(r, i) * 3)]));
  }
  still.push(box(1.24, 0.035, 0.085, 0.012, 0, 0.283, -0.442, 0xa9a5a0));
  // bench (left, back): slats on two iron ends
  const bx = -0.43, bz = -0.24, wood = 0x9a6030, iron = 0x2c333c;
  for (let i = 0; i < 3; i++) still.push(box(0.34, 0.018, 0.036, 0.007, bx, 0.185, bz - 0.04 + i * 0.042, wood));
  for (let i = 0; i < 2; i++) still.push(box(0.34, 0.036, 0.016, 0.006, bx, 0.25 + i * 0.048, bz - 0.072 - i * 0.008, wood));
  for (const s of [-1, 1]) {
    const x = bx + s * 0.152;
    still.push(tube([[x, 0, bz + 0.07], [x, 0.09, bz + 0.045], [x, 0.172, bz + 0.052]], 0.009, iron), tube([[x, 0, bz - 0.09], [x, 0.1, bz - 0.055], [x, 0.18, bz - 0.062], [x, 0.31, bz - 0.095]], 0.009, iron), tube([[x, 0.172, bz + 0.06], [x, 0.172, bz - 0.06]], 0.008, iron));
  }
  // lamp post at the right, its arm reaching over the middle
  const px = 0.49, pz = -0.33, pc = 0x3d5250;
  still.push(cyl(0.028, 0.042, 0.05, px, 0.025, pz, pc), cyl(0.02, 0.025, 0.03, px, 0.065, pz, pc), cyl(0.012, 0.019, 0.9, px, 0.52, pz, pc), ball(0.02, px, 0.98, pz, pc),
    tube([[px, 0.95, pz], [px - 0.07, 1.04, pz + 0.05], [0.14, 1.05, -0.04], [0.06, 0.995, 0.02]], 0.01, pc),
    tube([[px, 0.86, pz], [px - 0.07, 0.93, pz + 0.05], [px - 0.12, 1.035, pz + 0.085]], 0.006, pc));
  still.push(paint(new THREE.LatheGeometry([[0.012, 0.07], [0.035, 0.062], [0.05, 0.035], [0.082, 0.006], [0.088, -0.004], [0.075, 0]].map((p) => new THREE.Vector2(...p)), 24).translate(0.06, 0.93, 0.02), pc));
  // bush at the right and a little one behind the bench
  for (const [cx, cz, s, n] of [[0.57, -0.19, 1, 70], [-0.58, -0.38, 0.8, 30]]) for (let i = 0; i < n; i++) {
    const a = hash(i, cx) * 6.28, q = Math.sqrt(hash(i, 2)), y = hash(i, 3);
    still.push(ball(0.028 * s, Math.min(0.6, cx + Math.cos(a) * q * 0.09 * s * (1 - y * 0.5)), 0.02 + y * 0.2 * s, cz + Math.sin(a) * q * 0.07 * s, [0x25503a, 0x1d4233, 0x30603f][i % 3], 1, 0.75, 1, 8));
  }
  for (let i = 0; i < 26; i++) still.push(ball(0.006 + hash(i, 5) * 0.006, -0.58 + hash(i, 6) * 1.16, 0.002, -0.35 + hash(i, 7) * 0.74, 0x8a8078, 1.3, 0.6, 1, 6));
  mesh('park-things', still, solidM);
  // houses beyond the wall, dark, with roofs and unlit windows
  const houses = [], lit = [];
  const roof = (w, x, y, z) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.02, 0); s.lineTo(w / 2 + 0.02, 0); s.lineTo(w * 0.18, w * 0.3); s.lineTo(-w * 0.18, w * 0.3); s.closePath(); return paint(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }).translate(x, y, z), 0x252a45); };
  for (const [x, w, hh] of [[-0.27, 0.3, 0.55], [0.14, 0.25, 0.44]]) {
    houses.push(box(w, hh, 0.04, 0.008, x, hh / 2, -0.54, 0x3a3f60), roof(w, x, hh, -0.555));
    for (const dx of [-0.065, 0.065]) houses.push(box(0.07, 0.085, 0.012, 0.004, x + dx, hh - 0.1, -0.512, 0x151a30));
  }
  mesh('houses', houses, night(u, { rim: 0.2 }));
  const winM = new THREE.MeshBasicMaterial({ color: 0xffc864, transparent: true });
  const win = new THREE.Group(); win.name = 'window';
  for (const [dx, dy] of [[-0.0175, 0], [0.0175, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.029 * u, 0.077 * u).translate(dx * u, dy, 0), winM); p.name = 'pane'; win.add(p); }
  win.position.set(-0.205 * u, 0.45 * u, -0.504 * u); group.add(win);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045 * u, 20, 14).scale(1, 0.75, 1), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }));
  bulb.name = 'bulb'; bulb.position.set(0.06 * u, 0.925 * u, 0.02 * u); group.add(bulb);
  return { group, window: (k) => { winM.opacity = k; win.visible = k > 0.01; } };
}

// ---- Eight cats in a handful of instanced meshes. A cat faces +z; `sit` blends walking into sitting, tail round the paws. ----
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const mix = (a, b, k) => a + (b - a) * k;
function headGeo() {
  const w = 0xffffff, list = [paint(new THREE.SphereGeometry(0.056, 22, 16).scale(1.14, 0.94, 0.95), w)];
  for (const s of [-1, 1]) {
    const ear = new THREE.LatheGeometry([[0.027, 0], [0.021, 0.016], [0.01, 0.034], [0.002, 0.043]].map((p) => new THREE.Vector2(...p)), 12).scale(1, 1, 0.55).rotateZ(-s * 0.3).translate(s * 0.037, 0.035, 0);
    list.push(paint(ear, w), paint(new THREE.SphereGeometry(0.027, 10, 8).scale(1, 0.8, 0.8).translate(s * 0.032, -0.018, 0.016), w));
  }
  return merge(list);
}
const muzzleGeo = () => merge([-1, 1].map((s) => paint(new THREE.SphereGeometry(0.018, 12, 9).scale(1.1, 0.85, 0.8).translate(s * 0.014, -0.02, 0.047), 0xffffff)));

export function cats(u, list) {
  const group = new THREE.Group(); group.name = 'cats';
  const soft = night(u, { inst: true, rim: 0.95 }), N = list.length;
  const make = (name, geo, n, mat = soft) => {
    const g = geo.scale(u, u, u); if (!g.attributes.aCol) paint(g, 0xffffff);
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3));
    g.setAttribute('aFade', new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
    const m = new THREE.InstancedMesh(g, mat, n); m.name = name; m.frustumCulled = false; group.add(m); m.used = 0; return m;
  };
  const ballG = (seg) => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.72));
  const balls = make('cat-balls', ballG(18), N * 18), tail = make('cat-tails', ballG(10), N * 16), trunk = make('cat-trunks', new THREE.CylinderGeometry(0.86, 1, 1, 20, 1, true), N);
  const legs = make('cat-legs', new THREE.CylinderGeometry(1, 0.85, 1, 10, 1, true), N * 4), heads = make('cat-heads', headGeo(), N), muzzles = make('cat-muzzles', muzzleGeo(), N);
  const stripes = make('cat-stripes', new THREE.TorusGeometry(1, 0.085, 6, 28, Math.PI * 1.25).rotateZ(-Math.PI * 0.125), 24);
  const eyeM = new THREE.MeshBasicMaterial({ transparent: true });
  const raw = (name, geo, n) => { const m = new THREE.InstancedMesh(geo.scale(u, u, u), eyeM, n); m.name = name; m.frustumCulled = false; group.add(m); return m; };
  const eyes = raw('cat-eyes', new THREE.SphereGeometry(0.0135, 14, 10), N * 2), pupils = raw('cat-pupils', new THREE.SphereGeometry(0.0135, 8, 8).scale(0.3, 0.82, 0.4), N * 2);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), C = new THREE.Color(), base = new THREE.Matrix4(), head = new THREE.Matrix4(), tmp = new THREE.Matrix4();
  const put = (mesh, parent, p, q, sx, sy, sz, color, fade) => {
    const i = mesh.used++; M.compose(S.copy(p).multiplyScalar(u), q, V(sx, sy, sz)).premultiply(parent); mesh.setMatrixAt(i, M);
    C.set(color); mesh.geometry.attributes.aCol.setXYZ(i, C.r, C.g, C.b); mesh.geometry.attributes.aFade.setX(i, fade);
  };
  const flat = new THREE.Quaternion(), aim = (from, to) => Q.setFromUnitVectors(UP, to.clone().sub(from).normalize());
  const rod = (mesh, parent, a, b, rx, rz, color, fade) => put(mesh, parent, a.clone().add(b).multiplyScalar(0.5), aim(a, b), rx, a.distanceTo(b), rz, color, fade);
  const ball = (mesh, parent, p, r, color, fade, sx = 1, sy = 1, sz = 1) => put(mesh, parent, p, flat, r * sx, r * sy, r * sz, color, fade);
  return { group, set(state) {
    for (const m of [balls, tail, trunk, legs, heads, muzzles, stripes]) m.used = 0;
    state.forEach((c, i) => {
      const d = list[i], f = c.fat ?? d.fat ?? 1, k = c.sit, wk = c.walking, ph = c.phase * Math.PI * 2, fade = c.fade, s = d.s * 0.98;
      base.compose(V(c.x * u, c.y * u, c.z * u), Q.setFromAxisAngle(UP, c.heading), V(s, s, s).multiplyScalar(Math.max(0.0001, Math.min(1, fade * 2.5))));
      const bob = Math.abs(Math.sin(ph)) * 0.008 * wk, br = Math.sin(c.t * 1.9) * 0.0015;
      const hip = V(0, mix(0.108, 0.058, k) + bob, mix(-0.062, -0.05, k)), chest = V(0, mix(0.112, 0.138, k) + bob + br + c.air * 0.02, mix(0.05, 0.012, k));
      const rh = 0.058 * f, rc = 0.05 * Math.sqrt(f);
      ball(balls, base, hip, rh, d.coat, fade); ball(balls, base, chest, rc, d.coat, fade);
      rod(trunk, base, hip, chest, rh * 0.99, rh * 0.99, d.coat, fade);
      ball(balls, base, V(0, chest.y - 0.012, chest.z + 0.022), rc * 0.74, d.bib, fade, 0.9, 1.05, 0.8);
      for (const x of [-1, 1]) ball(balls, base, V(x * mix(0.034, 0.047 * f, k), mix(hip.y - 0.015, 0.045, k), mix(hip.z, -0.038, k)), 0.042 * Math.sqrt(f), d.coat, fade, 0.75, 1, 1.18);
      // legs and paws: front pair, hind pair
      
      for (const front of [1, 0]) for (const x of [-1, 1]) {
        const a = ph + (front ? 0 : Math.PI) + (x > 0 ? Math.PI : 0), swing = Math.sin(a) * 0.036 * wk, lift = Math.max(0, Math.cos(a)) * 0.026 * wk + c.air * 0.035;
        const top = front ? V(x * 0.027 * f, chest.y - 0.012, chest.z + 0.008) : V(x * 0.036 * f, hip.y - 0.01, hip.z);
        const foot = front ? V(x * 0.026, 0.014 + lift, mix(0.06, 0.052, k) + swing + c.air * 0.05) : V(x * mix(0.034, 0.05 * f, k), 0.014 + lift, mix(-0.07, 0.012, k) + swing - c.air * 0.05);
        rod(legs, base, top, foot, 0.019, 0.019, d.coat, fade);
        ball(balls, base, foot.clone().add(V(0, -0.002, 0.008)), 0.02, d.patch || d.stripes ? d.bib : (i % 3 === 1 ? d.bib : d.coat), fade, 1, 0.7, 1.3);
      }
      // tail: up and curved when walking, round the paws when sitting
      const side = d.seat > 90 && d.seat < 270 ? 1 : -1, r0 = V(0, hip.y, hip.z - rh * 0.7), sway = Math.sin(c.t * 2.1) * 0.014 * wk;
      const A = [r0, V(0, 0.13, -0.16), V(sway, 0.19, -0.15), V(sway * 2, 0.23, -0.11)];
      const B = [r0, V(side * 0.115 * f, 0.015, -0.14), V(side * 0.14 * f, 0.012, 0.055), V(-side * 0.01, 0.016, 0.085 + Math.sin(c.t * 1.3) * 0.004)];
      const P = A.map((a, j) => a.clone().lerp(B[j], k));
      for (let j = 0; j < 15; j++) {
        const q = j / 14, m = 1 - q, pt = P[0].clone().multiplyScalar(m * m * m).addScaledVector(P[1], 3 * m * m * q).addScaledVector(P[2], 3 * m * q * q).addScaledVector(P[3], q * q * q);
        ball(tail, base, pt, mix(0.022, 0.017, q) * (d.fat ? 1.25 : 1), d.stripes && j % 4 === 2 ? d.stripes : d.patch && j > 8 ? d.patch[1] : d.coat, fade);
      }
      // head
      const hp = V(0, mix(0.165, 0.213, k) + bob + br - c.nod * 0.032, mix(0.118, 0.046, k) + c.nod * 0.012);
      head.compose(hp.multiplyScalar(u), Q.setFromEuler(new THREE.Euler(c.nod * 0.65 - 0.04, c.yaw, 0, 'YXZ')), V(1, 1, 1).multiplyScalar(d.fat ? 1.1 : 1)).premultiply(base);
      put(heads, head, V(), flat, 1, 1, 1, d.coat, fade); put(muzzles, head, V(), flat, 1, 1, 1, d.bib, fade);
      ball(balls, head, V(0, -0.009, 0.062), 0.0065, 0xd8808a, fade, 1.2, 0.8, 1);
      if (d.patch) { ball(balls, head, V(0.028, 0.02, 0.025), 0.033, d.patch[0], fade, 1, 1, 0.9); ball(balls, head, V(-0.032, 0.024, 0.012), 0.03, d.patch[1], fade); ball(balls, base, V(-0.022, hip.y + 0.016, hip.z - 0.012), rh * 0.82, d.patch[0], fade); ball(balls, base, V(0.022, chest.y + 0.012, chest.z - 0.012), rc * 0.85, d.patch[1], fade); }
      if (d.stripes) {
        const axis = chest.clone().sub(hip).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis);
        for (let j = 0; j < 5; j++) { const h = j / 4.6, r = mix(rh, rc, h) * 1.015; put(stripes, base, hip.clone().lerp(chest, h - 0.05), q.clone(), r, r, r, d.stripes, fade); }
        for (const x of [-0.022, 0, 0.022]) ball(balls, head, V(x, 0.046, 0.026), 0.009, d.stripes, fade, 0.55, 0.8, 2.2);
      }
      [-1, 1].forEach((x, e) => {
        const open = (1 - 0.92 * c.blink) * (fade > 0.05 ? 1 : 0);
        M.compose(V(x * 0.025, 0.004, 0.05).multiplyScalar(u), flat, V(open ? 1 : 0, open, 0.6)).premultiply(head); eyes.setMatrixAt(i * 2 + e, M); eyes.setColorAt(i * 2 + e, C.set(d.seat === 270 ? 0xffe040 : [0xc8f060, 0xffd84a, 0x9fe8d0][i % 3]).multiplyScalar(fade));
        M.compose(V(x * 0.025, 0.004, 0.0585).multiplyScalar(u), flat, V(open ? 1 : 0, open, 1)).premultiply(head); pupils.setMatrixAt(i * 2 + e, M); pupils.setColorAt(i * 2 + e, C.set(0x0a0806));
      });
    });
    for (const m of [balls, tail, trunk, legs, heads, muzzles, stripes]) {
      m.count = m.used; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aCol.needsUpdate = true; m.geometry.attributes.aFade.needsUpdate = true;
    }
    for (const m of [eyes, pupils]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  } };
}
