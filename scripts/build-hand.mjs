// The realistic hand: assets/models/hands/source-right.glb (generic-hand of @webxr-input-profiles/assets 1.0.20, MIT) ->
// assets/models/hands/hand.glb, the right hand in our own frame: wrist at 0, fingers +y, palm +z, thumb +x, middle finger
// 1 long from the wrist. Welded, smoothed once (Loop subdivision), with nails laid on the fingertips, and per point:
//   COLOR_0       shade (warmer at knuckles, tips and the ball of the thumb; nails)
//   TEXCOORD_0    crease: distance along the finger to its nearest joint (in hand lengths), and back (+1) .. palm side (-1)
//   TEXCOORD_1    1 on a nail, and there 0 at its sides and root .. 1 inside
// The joints (rest places) are in the mesh's extras. Run after changing it: node scripts/build-hand.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const glb = readFileSync('assets/models/hands/source-right.glb'), jl = glb.readUInt32LE(12), J = JSON.parse(glb.subarray(20, 20 + jl)), bin = glb.subarray(28 + jl);
const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function read(i) { const a = J.accessors[i], v = J.bufferViews[a.bufferView], A = T[a.componentType], n = SIZE[a.type], out = [], step = (v.byteStride ?? n * A.BYTES_PER_ELEMENT); const o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  for (let k = 0; k < a.count; k++) { const s = bin.buffer.slice(bin.byteOffset + o + k * step, bin.byteOffset + o + k * step + n * A.BYTES_PER_ELEMENT); out.push(Array.from(new A(s))); } return out; }

const prim = J.meshes[0].primitives[0], skin = J.skins[0], names = skin.joints.map((i) => J.nodes[i].name);
const inv = read(skin.inverseBindMatrices).map((m) => new THREE.Matrix4().fromArray(m).invert());                  // joints in the mesh's bind space
const joint = Object.fromEntries(names.map((n, i) => [n, V().setFromMatrixPosition(inv[i])]));
let P = read(prim.attributes.POSITION).map((p) => V(...p)), F = [], W = read(prim.attributes.JOINTS_0).map((j, i) => { const w = {}; read.w ??= read(prim.attributes.WEIGHTS_0); j.forEach((b, k) => { const x = read.w[i][k]; if (x > 0) w[names[b]] = (w[names[b]] ?? 0) + x; }); return w; });
const idx = read(prim.indices).map((x) => x[0]); for (let i = 0; i < idx.length; i += 3) F.push(idx.slice(i, i + 3));

// our frame
const wrist = joint.wrist, y = joint['middle-finger-phalanx-proximal'].clone().sub(wrist).normalize();
const z = V().crossVectors(joint['index-finger-phalanx-proximal'].clone().sub(wrist), joint['pinky-finger-phalanx-proximal'].clone().sub(wrist)).normalize();
if (joint['thumb-tip'].clone().sub(wrist).dot(z) < 0) z.negate();
z.addScaledVector(y, -z.dot(y)).normalize(); const x = V().crossVectors(y, z), len = joint['middle-finger-tip'].distanceTo(wrist);
const M = new THREE.Matrix4().makeBasis(x, y, z).setPosition(wrist).invert().premultiply(new THREE.Matrix4().makeScale(1 / len, 1 / len, 1 / len));
P.forEach((p) => p.applyMatrix4(M)); for (const n of names) joint[n].applyMatrix4(M);

// weld (the source is split along texture seams)
{ const seen = new Map(), map = [], p2 = [], w2 = []; P.forEach((p, i) => { const k = [p.x, p.y, p.z].map((v) => Math.round(v * 2e4)).join(); if (!seen.has(k)) { seen.set(k, p2.length); p2.push(p); w2.push(W[i]); } map[i] = seen.get(k); });
  F = F.map((f) => f.map((i) => map[i])).filter(([a, b, c]) => a !== b && b !== c && a !== c); P = p2; W = w2; }

function loop() {                                                                                 // one Loop subdivision, weights along
  const edge = new Map(), key = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`), nb = P.map(() => new Set()), rim = P.map(() => []);
  F.forEach((f) => f.forEach((a, k) => { const b = f[(k + 1) % 3], c = f[(k + 2) % 3], e = edge.get(key(a, b)) ?? { a, b, opp: [] }; e.opp.push(c); edge.set(key(a, b), e); nb[a].add(b); nb[b].add(a); }));
  for (const e of edge.values()) if (e.opp.length === 1) { rim[e.a].push(e.b); rim[e.b].push(e.a); }
  const mixW = (list) => { const w = {}; for (const [i, k] of list) for (const n in W[i]) w[n] = (w[n] ?? 0) + W[i][n] * k; return w; }, sum = (list) => list.reduce((s, [i, k]) => s.addScaledVector(P[i], k), V());
  const np = P.map((p, i) => { if (rim[i].length === 2) return sum([[i, 0.75], [rim[i][0], 0.125], [rim[i][1], 0.125]]); const n = nb[i].size, b = n === 3 ? 3 / 16 : 3 / (8 * n); return sum([[i, 1 - n * b], ...[...nb[i]].map((j) => [j, b])]); });
  const nw = W.slice(); for (const e of edge.values()) { e.i = np.length; const l = e.opp.length === 2 ? [[e.a, 3 / 8], [e.b, 3 / 8], [e.opp[0], 1 / 8], [e.opp[1], 1 / 8]] : [[e.a, 0.5], [e.b, 0.5]]; np.push(sum(l)); nw.push(mixW([[e.a, 0.5], [e.b, 0.5]])); }
  F = F.flatMap(([a, b, c]) => { const q = edge.get(key(a, b)).i, r = edge.get(key(b, c)).i, s = edge.get(key(c, a)).i; return [[a, q, s], [q, b, r], [s, r, c], [q, r, s]]; }); P = np; W = nw;
}
loop();
const normals = () => { const N = P.map(() => V()); for (const [a, b, c] of F) { const n = V().crossVectors(P[b].clone().sub(P[a]), P[c].clone().sub(P[a])); N[a].add(n); N[b].add(n); N[c].add(n); } return N.map((n) => n.normalize()); };
let N = normals(); if (N.reduce((s, n, i) => s + n.dot(P[i].clone().sub(V(0, 0.35, 0.0))), 0) < 0) { F = F.map(([a, b, c]) => [a, c, b]); N = normals(); }

// where each point sits along its finger
const FINGERS = { thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'] };
for (const f of ['index', 'middle', 'ring', 'pinky']) FINGERS[f] = ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map((s) => `${f}-finger-${s}`);
const out = { color: [], crease: [], nail: [] }, SHOW = [];
const palmOf = (f) => { const c = FINGERS[f].map((n) => joint[n]), d = c.at(-1).clone().sub(c.at(-2)).normalize(); return { c, d }; };
const thumbUp = (() => { const { c, d } = palmOf('thumb'), t = V().crossVectors(d, c[2].clone().sub(c[1]).normalize()); void t; const toIndex = joint['index-finger-phalanx-proximal'].clone().sub(c[2]); toIndex.addScaledVector(d, -toIndex.dot(d)); return toIndex.normalize().multiplyScalar(-1).lerp(V(0, 0, -1), 0.35).normalize(); })();
P.forEach((p, i) => {
  const best = Object.entries(W[i]).sort((a, b) => b[1] - a[1])[0][0], f = Object.keys(FINGERS).find((k) => best.startsWith(k)); let s = 9, back = -N[i].z, warm = 0;
  if (f) {
    const { c, d } = palmOf(f), first = f === 'thumb' ? 1 : 1; if (f === 'thumb') back = N[i].dot(thumbUp);
    for (let k = first; k < c.length - 1; k++) { const base = k === 1 && f !== 'thumb', dir = c[k + 1].clone().sub(c[k - 1]).normalize(), q = Math.abs(p.clone().sub(c[k]).dot(dir) - (base ? 0.075 : 0)); if (base && back > -0.1) continue; if (q < s) s = q; }   // the lowest crease lies where the finger leaves the palm
    const tip = c.at(-1); warm = Math.max(0.9 * smooth(1 - p.distanceTo(tip) / 0.085) , back > 0 ? 0.75 * Math.max(...c.slice(1, -1).map((j) => smooth(1 - p.distanceTo(j) / 0.07))) * back : 0); void d;
  }
  const heel = N[i].z > 0 ? 0.45 * Math.max(smooth(1 - p.distanceTo(V(0.16, 0.24, 0.1)) / 0.17), smooth(1 - p.distanceTo(V(-0.16, 0.2, 0.05)) / 0.15)) * N[i].z : 0;
  const palm = smooth(-back * 1.4) * 0.35; warm = clamp(Math.max(warm, heel) );
  out.color.push([1 + 0.05 * palm + 0.03 * warm, 1 - 0.17 * warm + 0.05 * palm, 1 - 0.15 * warm + 0.07 * palm]); out.crease.push([s, clamp(back, -1, 1)]); out.nail.push([0, 0]);
});

// nails: a grid dropped on the fingertip from the back, lifted a hair, its edges sunk into the skin
const ray = new THREE.Raycaster(), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.flatMap((p) => p.toArray())), 3)); geo.setIndex(F.flat());
const body = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
for (const f of Object.keys(FINGERS)) {
  const { c, d } = palmOf(f), tip = c.at(-1), dist = c.at(-2), up = f === 'thumb' ? thumbUp.clone() : V(0, 0, -1); up.addScaledVector(d, -up.dot(d)).normalize(); const side = V().crossVectors(d, up), big = f === 'thumb' ? 1.3 : f === 'pinky' ? 0.8 : 1;
  ray.set(tip.clone().addScaledVector(d, 0.2), d.clone().negate()); const end = ray.intersectObject(body)[0]?.point ?? tip, L = 0.062 * big, half = 0.031 * big, mid = end.clone().addScaledVector(d, -0.62 * L), n0 = P.length, NU = 10, NV = 10;
  void dist;
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    const a = i / NU, b = j / NV * 2 - 1, w = half * (1 - 0.2 * (1 - a) ** 2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (0.22 - a) / 0.22) ** 2 * 0.75)) * (a > 0.86 ? 1 - 0.55 * ((a - 0.86) / 0.14) ** 2 : 1);
    const q = mid.clone().addScaledVector(d, (a - 0.5) * L).addScaledVector(side, b * w); ray.set(q.clone().addScaledVector(up, 0.3), up.clone().negate());
    const hit = ray.intersectObject(body)[0], edge = Math.min(1, (1 - Math.abs(b)) / 0.18, a / 0.12), pt = hit ? hit.point.clone() : q.clone();
    if (a > 0.9) { const prev = P[P.length - (NV + 1)]; pt.copy(prev).addScaledVector(d, L / NU).addScaledVector(up, -0.0012 * big); } else pt.addScaledVector(up, 0.0075 * smooth(edge) * (1 - 0.35 * b * b) - 0.0014);
    P.push(pt); W.push({ [FINGERS[f].at(-2)]: 1 }); const moon = smooth((0.26 - a - 0.12 * b * b) / 0.06), free = smooth((a - 0.86) / 0.05);
    out.color.push([1.08 + 0.06 * moon + 0.08 * free, 0.93 + 0.16 * moon + 0.28 * free, 0.97 + 0.17 * moon + 0.3 * free]); out.crease.push([9, 1]); out.nail.push([1, Math.min(1, (1 - Math.abs(b)) / 0.4, a / 0.2)]);
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = n0 + i * (NV + 1) + j, b = a + NV + 1; F.push([a, a + 1, b], [b, a + 1, b + 1]); }
  const t = V().crossVectors(P[n0 + 1].clone().sub(P[n0]), P[n0 + NV + 1].clone().sub(P[n0])); if (t.dot(up) < 0) for (let k = F.length - 2 * NU * NV; k < F.length; k++) F[k] = [F[k][0], F[k][2], F[k][1]];
  SHOW.push(`${f} nail at ${mid.toArray().map((v) => v.toFixed(3))}`);
}
N = normals();

// write: one mesh, joints and weights (4 each), and the joints' rest places
const chunks = [], views = [], acc = []; let off = 0;
const put = (arr, type, comp, extra = {}) => { const b = Buffer.from(arr.buffer); views.push({ buffer: 0, byteOffset: off, byteLength: b.length }); chunks.push(b); off += b.length; const pad = (4 - off % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } acc.push({ bufferView: views.length - 1, componentType: comp, count: arr.length / SIZE[type], type, ...extra }); return acc.length - 1; };
const f32 = (rows, n) => put(new Float32Array(rows.flat()), n, 5126), order = names, top4 = W.map((w) => { const e = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((t, x) => t + x[1], 0); while (e.length < 4) e.push([order[0], 0]); return e.map(([n, k]) => [order.indexOf(n), k / s]); });
const pos = P.map((p) => p.toArray()), lo = [0, 1, 2].map((k) => Math.min(...pos.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...pos.map((p) => p[k])));
const attributes = { POSITION: put(new Float32Array(pos.flat()), 'VEC3', 5126, { min: lo, max: hi }), NORMAL: f32(N.map((n) => n.toArray()), 'VEC3'), COLOR_0: f32(out.color, 'VEC3'), TEXCOORD_0: f32(out.crease, 'VEC2'), TEXCOORD_1: f32(out.nail, 'VEC2'),
  _BONE: put(new Uint8Array(top4.flatMap((r) => r.map((x) => x[0]))), 'VEC4', 5121), _WEIGHT: f32(top4.map((r) => r.map((x) => x[1])), 'VEC4') };
const indices = put(new Uint16Array(F.flat()), 'SCALAR', 5123), json = { asset: { version: '2.0', generator: 'scripts/build-hand.mjs', copyright: 'WebXR Input Profiles generic-hand, MIT (c) 2019 Amazon' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'hand' }],
  meshes: [{ name: 'hand', primitives: [{ attributes, indices }], extras: { joints: order.map((n) => [n, joint[n].toArray().map((v) => +v.toFixed(5))]) } }], accessors: acc, bufferViews: views, buffers: [{ byteLength: off }] };
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const head = Buffer.alloc(20), bh = Buffer.alloc(8); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + off, 8); head.writeUInt32LE(js.length, 12); head.write('JSON', 16); bh.writeUInt32LE(off, 0); bh.write('BIN\0', 4);
writeFileSync('assets/models/hands/hand.glb', Buffer.concat([head, js, bh, ...chunks]));
console.log(`hand.glb: ${P.length} points, ${F.length} triangles, ${Math.round((28 + js.length + off) / 1024)} KB\n${SHOW.join('\n')}`); for (const n of order) console.log(n.padEnd(36), joint[n].toArray().map((v) => v.toFixed(3)).join(' '));
