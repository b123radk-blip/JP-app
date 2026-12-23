// Props of the 廊下 scene: a forced-perspective hotel hallway. Everything is drawn in hall coordinates (X -0.5 left wall .. 0.5 right,
// Y 0 floor .. 1 ceiling, D depth 0 at the front .. FAR) and warped toward a vanishing point; one shader lights it by the six lamps.
import * as THREE from 'three';
import { rbox } from './scene-kit.js';

export const FAR = 4, D0 = 1, CX = 0.82, VX = 1.0, VY = 0.53, FLOOR = 0.045, W = 1.04, H = 1.05, Z0 = 0.1, DEEP = 1.5;
export const LAMPS = [3.45, 2.75, 2.1, 1.5, 0.95, 0.45];            // far to near: the order they come on
export const persp = (D) => 1 / (1 + D / D0);
const SFAR = persp(FAR);
// hall point -> plan point [x, y, z]
export function warp(X, Y, D) { const s = persp(D); return [VX + (CX - VX + X * W) * s, VY + (FLOOR + Y * H - VY) * s, Z0 - (1 - s) / (1 - SFAR) * DEEP]; }

// like shape-kit's merge, but keeps the colour and material id of every vertex
function merge(geos) {
  const out = new THREE.BufferGeometry(), idx = []; let base = 0;
  for (const g of geos) { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); for (const i of g.index.array) idx.push(i + base); base += g.attributes.position.count; }
  for (const n of ['position', 'normal', 'col', 'id']) {
    const size = geos[0].attributes[n].itemSize, a = new Float32Array(base * size); let o = 0;
    for (const g of geos) { a.set(g.attributes[n].array, o); o += g.attributes[n].array.length; }
    out.setAttribute(n, new THREE.BufferAttribute(a, size));
  }
  out.setIndex(idx); return out;
}
export function uniforms() { return { on: { value: [0, 0, 0, 0, 0, 0] }, open: { value: new THREE.Vector2() } }; }
export function hallMaterial(U) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, off: { value: new THREE.Vector3() }, local: { value: 0 } },
    vertexShader: `attribute vec3 hp, col; attribute float id; uniform vec3 off; uniform float local; varying vec3 vP, vN, vC; varying float vId;
      void main(){ vC = col; vId = id; vN = normal;
        if (local > .5) { float s = 1. / (1. + off.z / ${D0.toFixed(2)}); vP = vec3((off.x + hp.x) * s, (off.y + hp.y) * s, s); }
        else { float s = 1. / (1. + hp.z / ${D0.toFixed(2)}); vP = vec3(hp.x * s, hp.y * s, s); }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float on[6]; uniform vec2 open; varying vec3 vP, vN, vC; varying float vId;
      float band(float x, float a, float b){ float w = fwidth(x) + 1e-4; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      void main(){
        float X = vP.x / vP.z, Y = vP.y / vP.z, D = ${D0.toFixed(2)} * (1. / vP.z - 1.); int id = int(vId + .5); vec3 c = vC, glowC = vec3(0.);
        if (id == 1) {                                             // the floor: dark boards and a patterned red runner
          float u = X * 11.; c *= .85 + .3 * hash(vec2(floor(u), 1.)); c *= 1. - .5 * band(fract(u), 0., .06);
          float ax = abs(X);
          if (ax < .27) { c = vec3(.2, .018, .022);
            vec2 q = vec2(X / .19, fract(D / .34) * 2. - 1.); float dm = abs(q.x) + abs(q.y);
            c = mix(c, vec3(.42, .17, .06), band(dm, .62, .8)); c = mix(c, vec3(.03, .02, .06), band(dm, .36, .52)); c = mix(c, vec3(.45, .26, .1), 1. - smoothstep(.14, .2, dm));
            c = mix(c, vec3(.04, .015, .03), band(ax, .19, .27)); c = mix(c, vec3(.5, .3, .1), band(ax, .205, .22) + band(ax, .245, .258));
          }
        }
        if (id == 2) { float a = D * 9., b = Y * 9.; c *= 1. - .16 * band(fract(a), .0, .28);             // wallpaper
          vec2 q = vec2(fract(a + .36) - .5, fract(b * .7 + .5 * mod(floor(a + .36), 2.)) - .5); c = mix(c, c * 1.55, 1. - smoothstep(.09, .15, abs(q.x) * 1.4 + abs(q.y))); }
        if (id == 3) c *= .9 + .1 * sin(D * 3. + X * 70. + sin(D * 9. + X * 23.) * 1.5);             // wood grain
        vec3 n = normalize(vN), pos = vec3(X, Y, D), light = vec3(.022, .028, .055);
        light += vec3(.08, .16, .44) * exp(-(${FAR.toFixed(1)} - D) * 1.25) * 1.5;                      // night from the window
        for (int i = 0; i < 6; i++) {
          float Ld = ${LAMPS[0].toFixed(2)}; ${LAMPS.map((d, i) => i ? `if (i == ${i}) Ld = ${d.toFixed(2)};` : '').join(' ')}
          vec3 to = vec3(0., .9, Ld) - pos; vec3 m = to * vec3(1., 1., 1.55); float r2 = dot(m, m);
          float lam = .35 + .65 * max(0., dot(n, normalize(to)));
          float pool = exp(-((X * X) * 7. + (D - Ld) * (D - Ld) * 22.)) * step(Y, .05) * .75;
          float up = exp(-((D - Ld) * (D - Ld) * 14. + X * X * 5.)) * smoothstep(.93, 1., Y) * .8;
          light += on[i] * vec3(1., .72, .42) * (lam * .62 / (1. + 3.2 * r2) + pool + up);
        }
        if (id == 4) { light = vec3(1.); float t = clamp(Y, 0., 1.); c = mix(vec3(.2, .34, .62), vec3(.025, .06, .2), t);   // the night outside
          c += vec3(.8, .85, 1.) * (1. - smoothstep(.02, .03, length(vec2(X - .09, Y - .66)))); c += vec3(.5, .6, .9) * step(.985, hash(floor(vec2(X, Y) * 55.))) * step(.45, Y);
          c = mix(c, vec3(.008, .012, .035), step(Y, .36 + .05 * step(.5, hash(vec2(floor(X * 17.), 3.))))); }
        if (id >= 10) { float k = on[id - 10]; light = vec3(1.); c = mix(vec3(.06, .065, .1), vec3(1., .86, .6), k); }
        if (id == 6) { float o = X < 0. ? open.x : open.y; light += vec3(1., .6, .28) * o * (.55 - .4 * Y); }
        if (id == 5) { vec3 l = light; light = l * (1. + 1.6 * pow(max(0., n.y * .5 + .5), 3.)); }
        gl_FragColor = vec4(c * light + glowC, 1.);
        #include <colorspace_fragment>
      }` });
}

// a box in hall coordinates: from [X0, Y0, D0] to [X1, Y1, D1]
export function box(x0, x1, y0, y1, d0, d1, color, id = 0, r = 0) {
  const g = r ? rbox(x1 - x0, y1 - y0, d1 - d0, r, 1) : new THREE.BoxGeometry(x1 - x0, y1 - y0, d1 - d0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (d0 + d1) / 2); return tag(g, color, id);
}
export function tag(g, color, id = 0) {
  const c = new THREE.Color(color), n = g.attributes.position.count;
  g.setAttribute('col', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  g.setAttribute('id', new THREE.Float32BufferAttribute(new Float32Array(n).fill(id), 1));
  g.deleteAttribute('uv'); if (!g.index) g.setIndex([...Array(n).keys()]); return g;
}
// merged geometries (hall coordinates) -> one mesh warped into the scene; place(points) re-warps after hp changed
export function hallMesh(u, L, material, name, geos) {
  const g = geos.length > 1 ? merge(geos) : geos[0];
  const hp = g.attributes.position.clone(); g.setAttribute('hp', hp);
  const m = new THREE.Mesh(g, material); m.name = name; m.frustumCulled = false;
  const o = L(0, 0, 0), p = g.attributes.position;
  m.place = () => { for (let i = 0; i < p.count; i++) { const [x, y, z] = warp(hp.getX(i), hp.getY(i), hp.getZ(i)); p.setXYZ(i, o.x + x * u, o.y + y * u, o.z + z * u); } p.needsUpdate = true; return m; };
  m.place(); g.computeBoundingBox(); g.computeBoundingSphere(); return m;
}

export const DW = 0.4, DH = 0.75;
export const DOORS = [0.3, 0.95, 1.6, 2.25, 2.9];                       // where each door begins (both sides)
export const USED = { left: 1.6, right: 0.95 };
// one door leaf lying in the wall plane X = side * 0.5
export function door(side, d) {
  const x = (a, b) => side < 0 ? [-0.5 + a, -0.5 + b] : [0.5 - b, 0.5 - a];
  const out = [box(...x(0.002, 0.016), 0, DH, d, d + DW, 0x4a2412, 3, 0.004)];
  for (const [y0, y1] of [[0.06, 0.29], [0.36, 0.69]]) for (const [a, b] of [[0.05, DW / 2 - 0.02], [DW / 2 + 0.02, DW - 0.05]])
    out.push(box(...x(0.016, 0.022), y0, y1, d + a, d + b, 0x6b3718, 3, 0.003), box(...x(0.022, 0.026), y0 + 0.025, y1 - 0.025, d + a + 0.022, d + b - 0.022, 0x532a14, 3, 0.002));
  const knob = new THREE.SphereGeometry(0.022, 10, 8).translate(side * (0.5 - 0.048), 0.33, d + 0.055); out.push(tag(knob, 0xd8a640, 5));
  out.push(box(...x(0.016, 0.028), 0.28, 0.38, d + 0.035, d + 0.075, 0xb8862c, 5, 0.003));
  return out;
}

export function hallGeometry() {
  const out = [], wall = 0xb58a52, wood = 0x5a2e16, rail = 0x7a4420, trim = 0x8a5428;
  out.push(box(-0.52, 0.52, -0.03, 0, 0, FAR, 0x4a2814, 1), box(-0.52, 0.52, 1, 1.03, 0, FAR, 0xc9b594, 0));
  for (const s of [-1, 1]) {
    const x = (a, b) => s < 0 ? [-0.5 + a, -0.5 + b] : [0.5 - b, 0.5 - a];
    out.push(box(...x(-0.02, 0), 0, 1, 0, FAR, wall, 2), box(...x(0, 0.02), 0.93, 0.95, 0, FAR, trim, 3), box(...x(0, 0.035), 0.965, 1, 0, FAR, 0xd8c6a2, 0));
    [0, ...DOORS.map((d) => d + DW + 0.05)].forEach((from, i) => {                    // wainscot, rail and skirting stop at the doors
      const to = i < DOORS.length ? DOORS[i] - 0.05 : FAR;
      out.push(box(...x(0, 0.008), 0, 0.3, from, to, wood, 3), box(...x(0, 0.022), 0.3, 0.325, from, to, rail, 3), box(...x(0, 0.018), 0, 0.04, from, to, rail, 3));
    });
    for (const d of DOORS) {
      const used = (s < 0 && d === USED.left) || (s > 0 && d === USED.right);
      out.push(box(...x(0, 0.03), 0, DH + 0.05, d - 0.05, d, trim, 3, 0.005), box(...x(0, 0.03), 0, DH + 0.05, d + DW, d + DW + 0.05, trim, 3, 0.005), box(...x(0, 0.036), DH, DH + 0.055, d - 0.065, d + DW + 0.065, trim, 3, 0.005));
      out.push(box(...x(0.008, 0.0095), 0, DH, d, d + DW, 0x1a0e0a, 6));
      if (!used) out.push(...door(s, d));
    }
  }
  for (let d = 0.55; d < FAR; d += 0.72) out.push(box(-0.5, 0.5, 0.982, 1, d + 0.2, d + 0.25, 0xb59a70, 0));      // ceiling beams
  // the end wall and its tall window
  const e = FAR - 0.02;
  out.push(box(-0.5, -0.23, 0, 1, e, FAR, wall, 2), box(0.23, 0.5, 0, 1, e, FAR, wall, 2), box(-0.23, 0.23, 0, 0.14, e, FAR, wood, 3), box(-0.23, 0.23, 0.9, 1, e, FAR, wall, 2));
  out.push(box(-0.23, 0.23, 0.14, 0.9, FAR - 0.01, FAR, 0x000000, 4));
  for (const X of [-0.235, -0.008, 0.205]) out.push(box(X, X + (X === -0.008 ? 0.016 : 0.03), 0.13, 0.91, e - 0.02, e, 0x3a2416, 3));
  for (const Y of [0.13, 0.4, 0.66, 0.885]) out.push(box(-0.235, 0.235, Y, Y + (Y > 0.2 && Y < 0.8 ? 0.014 : 0.03), e - 0.02, e, 0x3a2416, 3));
  // lamps: a brass collar and a round glass bowl under it
  LAMPS.forEach((d, i) => {
    out.push(tag(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24).translate(0, 0.985, d), 0xb8862c, 5));
    out.push(tag(new THREE.SphereGeometry(0.082, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.85, 1).translate(0, 0.972, d), 0xffffff, 10 + i));
  });
  return out;
}

// the man in a long coat with hat and case, in hall units, facing +z (toward smaller D = toward the viewer is -D); legs are separate
export function man(mk) {
  const g = new THREE.Group(); g.name = 'man';
  const part = (name, geos) => { const geo = geos.length > 1 ? merge(geos) : geos[0]; geo.setAttribute('hp', geo.attributes.position.clone()); const m = new THREE.Mesh(geo, mk); m.name = name; m.frustumCulled = false; return m; };
  const coat = new THREE.LatheGeometry([[0, 0.15], [0.092, 0.15], [0.074, 0.3], [0.062, 0.39], [0.078, 0.49], [0.086, 0.54], [0.06, 0.575], [0.028, 0.592], [0, 0.595]].map(([r, y]) => new THREE.Vector2(r, y)), 20).scale(1, 1, 0.66);
  const arm = (s) => new THREE.CapsuleGeometry(0.024, 0.19, 4, 10).rotateZ(s * 0.13).translate(s * 0.095, 0.43, 0);
  g.add(part('man-body', [tag(coat, 0x26303f), tag(arm(-1), 0x26303f), tag(arm(1), 0x26303f),
    tag(new THREE.SphereGeometry(0.052, 18, 14).translate(0, 0.645, 0), 0xb98866), tag(new THREE.CylinderGeometry(0.078, 0.082, 0.012, 24).translate(0, 0.682, 0), 0x17120f),
    tag(new THREE.CylinderGeometry(0.044, 0.053, 0.055, 20).translate(0, 0.71, 0), 0x17120f), tag(new THREE.TorusGeometry(0.053, 0.008, 6, 20).rotateX(Math.PI / 2).translate(0, 0.69, 0), 0x6a2a20),
    tag(new THREE.SphereGeometry(0.022, 10, 8).translate(-0.108, 0.31, 0), 0xb98866), tag(new THREE.SphereGeometry(0.022, 10, 8).translate(0.108, 0.31, 0), 0xb98866)]));
  g.add(part('man-case', [tag(rbox(0.055, 0.12, 0.17, 0.018, 2).translate(0.125, 0.22, 0), 0x8a5222), tag(new THREE.TorusGeometry(0.028, 0.007, 6, 16, Math.PI).rotateY(Math.PI / 2).translate(0.122, 0.28, 0), 0x3a2010)]));
  const legs = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.036, 0.25, 0); p.add(part('man-leg', [tag(new THREE.CapsuleGeometry(0.027, 0.19, 4, 10).translate(0, -0.12, 0), 0x1a1c24), tag(rbox(0.055, 0.032, 0.095, 0.013, 2).translate(0, -0.234, 0.018), 0x0e0a08)])); g.add(p); return p; });
  return { group: g, legs };
}
