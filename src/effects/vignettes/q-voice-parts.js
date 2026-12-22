// Props of q-voice: a big toy child's head in profile (facing +x), cut open from the throat to
// the mouth, with a jaw that opens, two voice bands and a speech ribbon.
// All coordinates are plan units (u = 1) and scaled by u here.
import * as THREE from 'three';
import { still, ball, tube, lathe, pillow } from './toy-people-kit.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const SLIT = 0.535, HINGE = [0.62, 0.62];
// the profile, from the bottom of the neck at the front, up over the face and the big round skull, down the back
const OUTLINE = [[0.69, 0.15], [0.68, 0.27], [0.695, 0.35], [0.735, 0.378], [0.80, 0.377], [0.87, 0.392], [0.915, 0.43], [0.92, 0.47], [0.91, 0.49],
  [0.925, 0.512], [0.915, 0.531], [0.85, 0.5345], [0.85, 0.5365], [0.922, 0.541], [0.932, 0.56], [0.922, 0.58], [0.93, 0.603], [0.966, 0.617],
  [0.98, 0.64], [0.964, 0.664], [0.932, 0.683], [0.922, 0.72], [0.93, 0.77], [0.955, 0.83], [0.97, 0.91], [0.945, 0.99], [0.87, 1.05], [0.73, 1.09],
  [0.54, 1.095], [0.37, 1.05], [0.26, 0.96], [0.205, 0.83], [0.215, 0.70], [0.28, 0.57], [0.38, 0.475], [0.43, 0.39], [0.43, 0.30], [0.40, 0.15]];
// the opening: throat, then up and forward to the corner of the mouth
const WINDOW = [[0.50, 0.29], [0.515, 0.232], [0.58, 0.215], [0.645, 0.232], [0.665, 0.30], [0.667, 0.39], [0.695, 0.455], [0.755, 0.49],
  [0.81, 0.508], [0.825, 0.538], [0.81, 0.568], [0.74, 0.585], [0.64, 0.57], [0.555, 0.51], [0.51, 0.42]];
// how far a point follows the jaw
const weight = (x, y) => (y < SLIT + 0.0004 ? sm(0.815, 0.905, x) * sm(0.34, 0.43, y) : 0);
export function jawPoint(x, y, a, out) {
  const w = weight(x, y) * a, c = Math.cos(w), s = Math.sin(w), dx = x - HINGE[0], dy = y - HINGE[1];
  out[0] = HINGE[0] + c * dx + s * dy; out[1] = HINGE[1] - s * dx + c * dy; return out;
}
const soft = (color, glow = 0.3) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.7 });
const closed = (pts, z = 0) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, z)), true, 'centripetal');
const path2 = (pts, n) => closed(pts).getPoints(n).map((p) => new THREE.Vector2(p.x, p.y));
const shapeOf = (pts, n = 240) => new THREE.Shape(path2(pts, n));
const slab = (shape, depth, bevel) => new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel * 0.2, bevelOffset: -bevel * 0.2, bevelSegments: 8, curveSegments: 1 }).translate(0, 0, -depth / 2);

// a geometry whose points follow the jaw: returns set(angle)
function jawed(geo, u) {
  const p = geo.attributes.position, base = p.array.slice(), o = [0, 0];
  return (a) => {
    for (let i = 0; i < p.count; i++) { jawPoint(base[3 * i], base[3 * i + 1], a, o); p.setXYZ(i, o[0] * u, o[1] * u, base[3 * i + 2] * u); }
    p.needsUpdate = true;
  };
}

export function head(u) {
  const group = new THREE.Group(); group.name = 'head';
  const cutShape = shapeOf(OUTLINE); cutShape.holes.push(new THREE.Path(path2(WINDOW, 100)));
  const skinGeo = slab(cutShape, 0.09, 0.075), skin = new THREE.Mesh(skinGeo, soft(0xf6bd96, 0.32));
  skin.name = 'skin'; group.add(skin);
  const a = jawed(skinGeo, u);
  // what shows through the opening, and the rounded edge round it
  const back = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(WINDOW, 100)).translate(0, 0, 0.02).scale(u, u, u), soft(0x6a2846, 0.45));
  back.name = 'throat-inside'; group.add(back);
  group.add(still(u, [[new THREE.TubeGeometry(closed(WINDOW, 0.119), 160, 0.012, 10, true), 0xffe3cf]], 'window-edge', { glow: 0.3 }));
  // the dark inside of the open mouth: a soft wedge from the corner to the lips
  const gape = new THREE.BufferGeometry(), gp = new Float32Array(6 * 3), o = [0, 0];
  gape.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gape.setIndex([0, 2, 1, 1, 2, 3, 3, 2, 4, 4, 2, 5]);
  const inside = new THREE.Mesh(gape, new THREE.MeshBasicMaterial({ color: 0x6e1830, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false }));
  inside.name = 'mouth-inside'; inside.renderOrder = 3; inside.frustumCulled = false; group.add(inside);
  const open = (angle) => {
    [[0.852, SLIT + 0.001, 0], [0.89, 0.541, 0], [0.89, 0.530, 1], [0.918, 0.541, 0], [0.91, 0.529, 1], [0.924, 0.536, 0.5]].forEach(([x, y, low], i) => {
      jawPoint(x, y, angle * (low === 0.5 ? 0.5 : 1), o); if (!low) { o[0] = x; o[1] = y; }
      gp.set([o[0] * u, o[1] * u, 0.114 * u], i * 3);
    });
    gape.attributes.position.needsUpdate = true;
  };
  skin.frustumCulled = false;

  const hairShape = shapeOf([[0.955, 0.93], [0.955, 1.01], [0.88, 1.085], [0.73, 1.13], [0.53, 1.138], [0.36, 1.095], [0.23, 0.99], [0.17, 0.84], [0.175, 0.69],
    [0.245, 0.575], [0.35, 0.55], [0.40, 0.61], [0.41, 0.71], [0.47, 0.775], [0.54, 0.81], [0.62, 0.89], [0.75, 0.93], [0.86, 0.915]]);
  group.add(still(u, [[slab(hairShape, 0.16, 0.08), 0x7a4224],
    [tube([[0.86, 1.04, 0.16], [0.69, 1.07, 0.165], [0.48, 1.02, 0.165], [0.33, 0.90, 0.165], [0.29, 0.74, 0.16]], 0.013), 0x9a5a32],
    [tube([[0.81, 0.985, 0.16], [0.66, 0.995, 0.165], [0.52, 0.93, 0.165], [0.43, 0.82, 0.165], [0.39, 0.70, 0.16]], 0.011), 0x9a5a32]], 'hair', { glow: 0.25 }));
  // the face, like the toy people's: a big dark eye with glints, a small brow, a rosy cheek, a smile, an ear
  const Z = 0.122;
  group.add(still(u, [
    [tube([[0.81, 0.828, Z], [0.855, 0.846, Z], [0.895, 0.832, Z]], 0.01), 0x5a2e1c],
    [ball(0.04, 0.785, 0.648, Z - 0.012, 1.35, 0.85, 0.4), 0xf58a8a],
    [new THREE.TorusGeometry(0.046, 0.017, 12, 32, Math.PI * 1.6).rotateZ(0.9).scale(0.82, 1.08, 1).translate(0.49, 0.695, Z), 0xee9f80],
    [ball(0.015, 0.493, 0.685, Z), 0xee9f80],
    [tube([[0.853, 0.536, Z], [0.84, 0.54, Z], [0.828, 0.553, Z - 0.002]], 0.0055), 0x8a3a3a]], 'face', { glow: 0.3 }));
  const eye = new THREE.Group(); eye.name = 'eye'; eye.position.set(0.853 * u, 0.748 * u, Z * u);
  eye.add(still(u, [[ball(0.043, 0, 0, 0, 0.8, 1.12, 0.45), 0x2a1712], [ball(0.013, 0.01, 0.018, 0.018, 1, 1, 0.6), 0xffffff],
    [ball(0.007, -0.01, -0.02, 0.02, 1, 1, 0.6), 0xffffff]], 'eyeball', { glow: 0.3 }));
  group.add(eye);
  const up = still(u, [[tube([[0.866, 0.542, Z], [0.895, 0.549, Z + 0.006], [0.921, 0.547, Z - 0.004]], 0.0095), 0xe57b84],
    [ball(0.0095, 0.866, 0.542, Z), 0xe57b84], [ball(0.0095, 0.921, 0.547, Z - 0.004), 0xe57b84]], 'upper-lip');
  const low = new THREE.Group(); low.name = 'jaw'; low.position.set(HINGE[0] * u, HINGE[1] * u, 0);
  const lowLip = still(u, [[tube([[0.866, 0.528, Z], [0.89, 0.518, Z + 0.006], [0.914, 0.521, Z - 0.004]], 0.011), 0xe57b84],
    [ball(0.011, 0.866, 0.528, Z), 0xe57b84], [ball(0.011, 0.914, 0.521, Z - 0.004), 0xe57b84]], 'lower-lip');
  lowLip.position.set(-HINGE[0] * u, -HINGE[1] * u, 0); low.add(lowLip); group.add(up, low);
  return { group, step(angle, blink) { a(angle); open(angle); low.rotation.z = -angle; eye.scale.y = 1 - 0.85 * blink; } };
}

// the rounded base: a smooth sweater on the shoulders, with a ribbed collar round the neck
export function shoulders(u) {
  const side = new THREE.SplineCurve([[0.001, 0], [0.32, 0], [0.385, 0.02], [0.39, 0.07], [0.35, 0.13], [0.27, 0.18], [0.17, 0.205], [0.10, 0.212], [0.001, 0.212]].map(([x, y]) => new THREE.Vector2(x, y)));
  const body = new THREE.LatheGeometry(side.getPoints(60), 96).scale(1, 1, 0.6).translate(0.55, 0, 0);
  return still(u, [[body, 0x2fb0a4],
    [new THREE.TorusGeometry(0.146, 0.03, 20, 80).rotateX(Math.PI / 2).scale(1, 1, 0.95).translate(0.548, 0.21, 0), 0x86ded2]], 'shoulders', { glow: 0.25 });
}

// the two voice bands in the throat, with the glow round them
export const BANDS = [0.581, 0.315];
export function bands(u) {
  const group = new THREE.Group(); group.name = 'bands';
  const one = (name, lip) => {                              // a coral band with a pale inner edge
    const geo = (w, h, d, hex) => [pillow(w, h, d, 0.8).scale(u, u, u), new THREE.MeshBasicMaterial({ color: hex, transparent: true, toneMapped: false })];
    const m = new THREE.Mesh(...geo(0.19, 0.038, 0.05, 0xff4a5e)); m.name = name; m.renderOrder = 6;
    const shine = new THREE.Mesh(...geo(0.14, 0.01, 0.02, 0xffc9c4)); shine.name = `${name}-shine`; shine.renderOrder = 7;
    shine.position.set(0, lip * 0.009 * u, 0.026 * u); m.add(shine); return m;
  };
  const top = one('band-top', -1), low = one('band-low', 1); group.add(top, low);
  const halo = Array.from({ length: 9 }, (_, i) => {          // stacked discs: a soft round glow
    const m = new THREE.Mesh(new THREE.CircleGeometry((0.045 + i * 0.01) * u, 48), new THREE.MeshBasicMaterial({ color: 0x4dffc4, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.name = `halo-${i}`; m.position.set(BANDS[0] * u, BANDS[1] * u, (0.128 + i * 0.0004) * u); m.renderOrder = 4; group.add(m); return m;
  });
  return { group, step(on, q) {                                     // on: 0..1 voicing, q: -1..1 the quiver
    const gap = 0.035 + on * 0.013 * q, z = 0.134 * u;
    top.position.set(BANDS[0] * u, (BANDS[1] + gap) * u, z); low.position.set(BANDS[0] * u, (BANDS[1] - gap) * u, z);
    top.rotation.z = on * 0.09 * q; low.rotation.z = -on * 0.09 * q;
    halo.forEach((m, i) => { m.material.opacity = on * 0.16; m.scale.setScalar(1 + 0.08 * on * q); });
  } };
}

// the voice: a broad wavy ribbon from the bands up the throat, through the lips and out into the air
export function ribbon(u) {
  const path = new THREE.CatmullRomCurve3([V(0.58, 0.385), V(0.578, 0.43), V(0.63, 0.505), V(0.73, 0.538), V(0.84, 0.536), V(0.94, 0.535), V(1.06, 0.548), V(1.21, 0.575), V(1.36, 0.60)], false, 'centripetal');
  const N = 150, len = path.getLength();
  let lips = 0; while (lips < 1 && path.getPointAt(lips).x < 0.95) lips += 0.005;
  const group = new THREE.Group(); group.name = 'voice';
  const strip = (name, rows, opacity, order) => {                  // rows: [offset across -1..1, colour]
    const R = rows.length, geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * R * 3), col = [], idx = [], c = new THREE.Color();
    for (let i = 0; i <= N; i++) for (const [, hex] of rows) { c.set(hex); col.push(c.r, c.g, c.b); }
    for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.name = name; m.renderOrder = order; m.frustumCulled = false; group.add(m);
    return { m, pos, geo, rows };
  };
  const glow = strip('voice-glow', [[-1.6, 0x5affc8], [0, 0x5affc8], [1.6, 0x5affc8]], 0.32, 4);
  const main = strip('voice-ribbon', [[-1, 0x12b890], [-0.72, 0x2fe0b0], [-0.15, 0x9affdc], [0.2, 0xf2fffa], [0.72, 0x2fe0b0], [1, 0x12b890]], 0.97, 5);
  const at = (s, v, out) => {
    const p = path.getPointAt(s), air = sm(lips - 0.02, lips + 0.2, s), amp = 0.07 * air + 0.012 * sm(0.03, 0.2, s) * (1 - air);
    out.set(p.x, p.y + amp * Math.sin((s * len / 0.29) * Math.PI * 2 - v * Math.PI * 2 * 1.5), 0); return out;
  };
  const p = V(0, 0), q = V(0, 0), r = V(0, 0);
  return { group, step(from, to, v) {                              // the part of the path (0..1) the voice fills now
    group.visible = to - from > 0.01;
    if (!group.visible) return;
    for (let i = 0; i <= N; i++) {
      const s = clamp(from + (to - from) * i / N);
      at(s, v, p); at(Math.min(1, s + 0.004), v, q); at(Math.max(0, s - 0.004), v, r);
      const tx = q.x - r.x, ty = q.y - r.y, l = Math.hypot(tx, ty) || 1;
      const half = 0.02 + 0.04 * sm(lips - 0.12, lips + 0.3, s);
      const cap = (d) => { const k = clamp(d * len / half); return Math.sqrt(k * (2 - k)); };      // both ends round
      const w = half * cap(to - s) * cap(s - from);
      const z = 0.129;
      for (const st of [glow, main]) st.rows.forEach(([o], j) => {
        const k = 3 * (i * st.rows.length + j);
        st.pos[k] = (p.x - ty / l * w * o) * u; st.pos[k + 1] = (p.y + tx / l * w * o) * u; st.pos[k + 2] = z * u;
      });
    }
    glow.geo.attributes.position.needsUpdate = main.geo.attributes.position.needsUpdate = true;
  } };
}
