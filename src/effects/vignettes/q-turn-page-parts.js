// Props for ページ "page": the great book (leather cover, gilded page blocks, shader leaves), the lectern, three paper pop-ups.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const PW = 0.5, PD = 0.66, TH = 0.055;   // page width, page depth, page-block thickness (u)
// the rest curve of a page: steep out of the gutter, then lying flat, drooping a little at the edge
const th0 = (s) => 0.62 * Math.max(0, 1 - s / 0.3) ** 2 - 0.08 * Math.max(0, (s - 0.45) / 0.55);
const profile = (s) => { let x = 0, y = 0; const n = 24; for (let i = 0; i < n; i++) { const a = th0((i + 0.5) / n * s); x += Math.cos(a) * s / n; y += Math.sin(a) * s / n; } return [x * PW, TH + y * PW]; };

// one leaf: angle a (0 lies right .. PI lies left), bend (the free edge lags), corner (the front corner lifts first), through (light)
export function leaf(u) {
  const U = { a: { value: 0 }, bend: { value: 0 }, corner: { value: 0 }, through: { value: 0 }, lift: { value: 0.0025 }, U: { value: u } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 40, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true,
    vertexShader: `uniform float a, bend, corner, lift, U; varying vec2 q; varying vec3 n; varying float th;
      float T0(float s){ float g = max(0., 1. - s / .3); return .62 * g * g - .08 * max(0., (s - .45) / .55); }
      float TT(float s, float d){ float k = a / 3.14159265; float t = mix(T0(s), 3.14159265 - T0(s), k) - bend * s * s * 1.4 + corner * s * s * s * (1. - d) * (1. - d); return clamp(t, -.09, 3.23); }
      void main(){ q = uv; float s = uv.x, d = uv.y; vec2 p = vec2(0.);
        for (int i = 0; i < 16; i++) { float t = TT((float(i) + .5) / 16. * s, d); p += vec2(cos(t), sin(t)) * s / 16.; }
        th = TT(s, d); n = normalize(normalMatrix * vec3(-sin(th), cos(th), 0.));
        vec3 P = vec3(p.x * ${PW.toFixed(3)}, ${TH.toFixed(3)} + p.y * ${PW.toFixed(3)} + lift, (.5 - d) * ${PD.toFixed(3)}) * U;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.); }`,
    fragmentShader: `uniform float through; varying vec2 q; varying vec3 n; varying float th;
      float h(float x){ return fract(sin(x * 91.7) * 4375.5); }
      void main(){ vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.); float l = .5 + .5 * max(0., dot(N, normalize(vec3(-.35, .65, .65))));
        vec3 c = vec3(.91, .81, .60) * (.3 + .72 * l);
        float s = q.x, d = q.y;
        c *= .62 + .38 * smoothstep(0., .16, s);                       // the gutter is in shadow
        float row = floor(d * 17.), f = fract(d * 17.), end = .86 - .35 * step(.72, h(row));
        float ink = smoothstep(.34, .42, f) * smoothstep(.62, .54, f) * step(.13, s) * step(s, end) * step(.08, d) * step(d, .9);
        c = mix(c, c * vec3(.62, .6, .6), ink * .75);
        float frame = max(step(abs(s - .085), .004), step(abs(s - .925), .004)) * step(.05, d) * step(d, .94);
        c = mix(c, vec3(.62, .42, .14), frame * .7);
        float e = max(step(.978, s), max(step(d, .012), step(.988, d))); c = mix(c, vec3(.85, .62, .22), e);
        float glow = through * (1. - .55 * length(vec2(s - .6, d - .5) * 1.5));
        c = mix(c, mix(vec3(1., .66, .27), vec3(1., .9, .62), 1. - smoothstep(0., .7, length(q - vec2(.55, .5)))) * (1. - .3 * ink), clamp(glow, 0., 1.) * .88);
        gl_FragColor = vec4(c, 1. - through * .16);
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.name = 'leaf'; m.renderOrder = 3; m.userData.flies = true;
  return { mesh: m, set(a, bend = 0, corner = 0, through = 0) { U.a.value = a; U.bend.value = bend; U.corner.value = corner; U.through.value = through; }, lift(v) { U.lift.value = v; } };
}

export function book(u) {
  const g = new THREE.Group(); g.name = 'book';
  const gold = mat.metal(0xf0a238), hide = mat.lacquer(0x5a1c16);
  for (const side of [1, -1]) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let i = 0; i <= 20; i++) { const [x, y] = profile(i / 20); sh.lineTo(side * x, y); }
    sh.lineTo(side * profile(1)[0], 0); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: PD - 0.006, bevelEnabled: false }).translate(0, 0, -PD / 2 + 0.003);
    g.add(solid(u, gold, `block${side}`, geo));
  }
  const fine = [], x1 = profile(1)[0];
  for (const y of [0.016, 0.03, 0.043]) fine.push([rbox(x1 * 2 - 0.02, 0.0025, 0.002, 0.001).translate(0, y, PD / 2 - 0.001), 0x8a6424]);
  g.add(still(u, fine, 'leaves-edge'));
  g.add(solid(u, hide, 'cover', rbox(x1 * 2 + 0.06, 0.026, PD + 0.05, 0.012).translate(0, -0.012, 0), G.cyl(0.024, 0.024, PD + 0.05, 0, -0.012, 0, Math.PI / 2, 0, 0, 20)));
  const trim = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) trim.push(rbox(0.07, 0.032, 0.07, 0.01).translate(sx * (x1 + 0.005), -0.011, sz * (PD / 2 + 0.002)));
  g.add(solid(u, gold, 'corners', ...trim));
  const rib = new THREE.CatmullRomCurve3([[0.004, TH + 0.008, PD / 2 - 0.05], [0.012, TH + 0.012, PD / 2 + 0.01], [0.02, 0.0, PD / 2 + 0.045], [0.04, -0.1, PD / 2 + 0.06]].map((p) => new THREE.Vector3(...p)));
  g.add(still(u, [[new THREE.TubeGeometry(rib, 24, 0.008, 8).scale(1.6, 1, 0.6).translate(-0.006, 0, PD * 0.19), 0x9c1f22]], 'ribbon'));
  return g;
}

export function lectern(u, top) {   // board in the book's frame; the post stands separately
  const board = new THREE.Group(); board.name = 'board';
  const wood = mat.wood(u, 0x4a2816, { gloss: 0.45, light: 0.1 }), x1 = profile(1)[0];
  board.add(solid(u, wood, 'slope', rbox(x1 * 2 + 0.14, 0.04, PD + 0.12, 0.014).translate(0, -0.046, 0), rbox(x1 * 2 + 0.14, 0.05, 0.035, 0.012).translate(0, -0.02, PD / 2 + 0.045)));
  const h = top;
  const post = new THREE.Group(); post.name = 'post';
  post.add(solid(u, wood, 'stem', lathe([[0.001, 0], [0.17, 0], [0.17, 0.02], [0.09, 0.04], [0.05, 0.07], [0.035, h * 0.45], [0.055, h * 0.55], [0.032, h * 0.65], [0.04, h - 0.04], [0.085, h], [0.001, h]].map((p) => [p[0], p[1]]))));
  return { board, post };
}

// ---- paper pop-ups: flat cut layers, each hinged at its foot ----
const cut = (pts, depth = 0.006) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? (p.length > 2 ? s.quadraticCurveTo(p[2], p[3], p[0], p[1]) : s.lineTo(p[0], p[1])) : s.moveTo(p[0], p[1]))); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }); };
const rect = (x, y, w, h) => cut([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]]);
const disc = (x, y, r, z = 0) => new THREE.CircleGeometry(r, 28).translate(x, y, z);
const at = (g, z) => g.translate(0, 0, z);
function popup(u, layers) {
  const g = new THREE.Group();
  g.hinges = layers.map((parts, i) => { const h = new THREE.Group(); h.name = `layer${i}`; h.add(still(u, parts, `cut${i}`, { glow: 0.28 })); h.position.z = i * 0.022 * u - 0.03 * u; g.add(h); return h; });
  return g;
}
const house = (x, y, w, h, wall, roof, z = 0) => [[at(rect(x, y, w, h), z), wall], [at(cut([[x - w * 0.68, y + h], [x + w * 0.68, y + h], [x, y + h + w * 0.62]]), z + 0.004), roof], [at(rect(x - w * 0.17, y + h * 0.25, w * 0.2, h * 0.38), z + 0.006), 0x4a3a50], [at(rect(x + w * 0.22, y + h * 0.4, w * 0.18, h * 0.28), z + 0.006), 0xf2b640]];
const fir = (x, y, s, c, z = 0) => [[at(cut([[x - 0.012 * s, y], [x + 0.012 * s, y], [x + 0.012 * s, y + 0.06 * s], [x + 0.085 * s, y + 0.06 * s], [x + 0.035 * s, y + 0.13 * s], [x + 0.068 * s, y + 0.13 * s], [x + 0.024 * s, y + 0.2 * s], [x + 0.048 * s, y + 0.2 * s], [x, y + 0.3 * s], [x - 0.048 * s, y + 0.2 * s], [x - 0.024 * s, y + 0.2 * s], [x - 0.068 * s, y + 0.13 * s], [x - 0.035 * s, y + 0.13 * s], [x - 0.085 * s, y + 0.06 * s], [x - 0.012 * s, y + 0.06 * s]]), z), c]];
const deer = (x, y, s, dir, z) => {
  const P = (px, py) => [x + px * s * dir, y + py * s], out = [];
  const body = [P(-0.075, 0.1), P(-0.085, 0.15), P(-0.03, 0.155), P(0.035, 0.15), P(0.062, 0.215), P(0.072, 0.235), P(0.12, 0.215), P(0.115, 0.198), P(0.088, 0.2), P(0.078, 0.13), P(0.06, 0.092), P(-0.05, 0.085)];
  out.push([at(cut(body), z), 0xc47c38]);
  for (const [lx, sp] of [[-0.065, -0.012], [-0.035, 0.008], [0.035, -0.008], [0.062, 0.014]]) out.push([at(cut([P(lx - 0.01, 0.11), P(lx + 0.011, 0.11), P(lx + sp + 0.006, 0), P(lx + sp - 0.004, 0)]), z - 0.001), 0xa0622c]);
  for (const pts of [[[0.072, 0.232], [0.05, 0.29], [0.02, 0.315]], [[0.052, 0.286], [0.065, 0.33]], [[0.08, 0.233], [0.095, 0.285], [0.125, 0.31]], [[0.092, 0.278], [0.082, 0.32]]]) out.push([G.tube(pts.map((p) => [...P(...p), z + 0.004]), 0.005 * s), 0xe8cf9c]);
  out.push([at(cut([P(-0.085, 0.15), P(-0.105, 0.168), P(-0.09, 0.13)]), z + 0.004), 0xf4ead4]);
  return out;
};
export function mountains(u) {
  const back = [[cut([[-0.46, 0], [-0.3, 0.27], [-0.22, 0.2], [-0.03, 0.55], [0.15, 0.24], [0.24, 0.37], [0.46, 0]]), 0x6d86b4], [at(cut([[-0.108, 0.406], [-0.03, 0.55], [0.051, 0.415], [0.015, 0.44], [-0.02, 0.4], [-0.055, 0.44]]), 0.008), 0xfdf8ec], [disc(0.3, 0.46, 0.055, 0.001), 0xf6c04a]];
  const hills = [[cut([[-0.48, 0], [-0.48, 0.09], [-0.2, 0.17, -0.36, 0.2], [0.05, 0.1, -0.06, 0.09], [0.3, 0.17, 0.18, 0.2], [0.48, 0.07, 0.42, 0.14], [0.48, 0]]), 0x6f9a4a]];
  const town = [...house(-0.3, 0.06, 0.085, 0.08, 0xf6ecd4, 0xc0432f), ...house(-0.19, 0.04, 0.07, 0.065, 0xeadcc0, 0x8a3a58), ...house(0.2, 0.06, 0.09, 0.085, 0xf6ecd4, 0xc0432f), ...house(0.31, 0.04, 0.065, 0.06, 0xeadcc0, 0xd8782c), ...house(0.06, 0.04, 0.055, 0.17, 0xf6ecd4, 0x3f4f7a),
    [disc(0.06, 0.18, 0.016, 0.012), 0x4a3a50], ...fir(-0.4, 0.04, 0.6, 0x3f6a3c, 0.008), ...fir(0.4, 0.03, 0.55, 0x3f6a3c, 0.008), ...fir(-0.09, 0.03, 0.45, 0x4f7c3e, 0.008)];
  return popup(u, [back, hills, town]);
}
const wave = (y, x0, x1, n, a) => { const pts = [[x0, 0], [x0, y]], w = (x1 - x0) / n; for (let i = 0; i < n; i++) pts.push([x0 + (i + 1) * w, y, x0 + (i + 0.35) * w, y + a]); pts.push([x1, 0]); return cut(pts); };
export function ship(u) {
  const rear = [[wave(0.13, -0.47, 0.47, 6, 0.07), 0x2f5f94], [disc(0.34, 0.45, 0.06), 0xf6c04a]];
  const boat = [[cut([[-0.25, 0.21], [-0.16, 0.19], [0.15, 0.19], [0.27, 0.24], [0.19, 0.085, 0.24, 0.1], [-0.17, 0.085], [-0.25, 0.21, -0.23, 0.12]]), 0x7a3f22], [at(rect(0, 0.165, 0.44, 0.012), 0.008), 0xe8b84a]];
  for (const [x, h] of [[-0.11, 0.49], [0.055, 0.6], [0.18, 0.42]]) boat.push([at(rect(x, 0.19, 0.01, h - 0.19), 0.002), 0x5a3018]);
  const sail = (x, y, w, h) => [at(cut([[x - w / 2, y + h], [x + w / 2, y + h], [x + w * 0.42, y, x + w * 0.72, y + h * 0.5], [x - w * 0.58, y, x - w * 0.05, y + h * 0.2], [x - w / 2, y + h, x - w * 0.28, y + h * 0.5]]), 0.01), 0xfbf3df];
  boat.push(sail(-0.11, 0.23, 0.13, 0.11), sail(-0.11, 0.355, 0.1, 0.09), sail(0.055, 0.23, 0.15, 0.14), sail(0.055, 0.385, 0.125, 0.11), sail(0.055, 0.51, 0.085, 0.065), sail(0.18, 0.25, 0.1, 0.1),
    [at(cut([[0.06, 0.6], [0.15, 0.578], [0.06, 0.555]]), 0.012), 0xc0432f], [G.tube([[0.25, 0.235, 0.004], [0.37, 0.3, 0.004]], 0.005), 0x5a3018], [at(cut([[0.21, 0.36], [0.35, 0.29], [0.23, 0.26]]), 0.002), 0xe9ddc2]);
  const mid = [[wave(0.1, -0.48, 0.48, 7, 0.065), 0x4484b8]];
  const front = [[wave(0.052, -0.49, 0.49, 9, 0.052), 0x78b4d4]];
  return popup(u, [rear, boat, mid, front]);
}
export function forest(u) {
  const far = [-0.4, -0.29, -0.17, -0.05, 0.08, 0.2, 0.32, 0.42].flatMap((x, i) => fir(x, 0.02, 1.3 + 0.55 * ((i * 5) % 3) / 2, 0x2c5240));
  const near = [...fir(-0.37, 0.02, 1.45, 0x4f8a48), ...fir(-0.24, 0.02, 0.85, 0x6ea24e, 0.008), ...fir(0.38, 0.02, 1.25, 0x4f8a48), ...fir(0.27, 0.02, 0.7, 0x6ea24e, 0.008)];
  const herd = [...deer(-0.09, 0.04, 1.2, 1, 0), ...deer(0.13, 0.035, 0.95, -1, 0.012)];
  const ground = [[cut([[-0.48, 0], [-0.48, 0.05], [0, 0.055, -0.24, 0.09], [0.48, 0.045, 0.24, 0.085], [0.48, 0]]), 0x8fae52]];
  return popup(u, [far, near, herd, ground]);
}
