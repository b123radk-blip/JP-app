// Props of q-flower-notebook: the pages (canvas textures; the drawing is revealed by a shader), the book, desk things.
// Page coordinates: s from the spine to the right, b up the page, h off the paper (all in u).
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const W = 0.46, H = 0.54, BLUE = '#3f6fd6';
export const rise = (s) => 0.024 * (1 - Math.exp(-s / 0.035)) - 0.012 * (s / W) ** 2;      // the paper's curve from the spine

// the drawing: polylines in page points with their time windows (seconds)
const curve = (pts, n = 60, closed = false) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, 'centripetal').getPoints(n).map((p) => [p.x, p.y]);
export const HEAD = [0.19, 0.085];
const petal = (i) => {
  const a = Math.PI / 2 - i * Math.PI * 0.4, at = (r, d) => [HEAD[0] + r * Math.cos(a + d), HEAD[1] + r * Math.sin(a + d)];
  return curve([at(0.026, -0.45), at(0.075, -0.5), at(0.11, -0.2), at(0.103, 0), at(0.11, 0.2), at(0.075, 0.5), at(0.026, 0.45)], 40);
};
const centre = Array.from({ length: 30 }, (_, i) => [HEAD[0] + 0.027 * Math.cos(i / 29 * 7), HEAD[1] + 0.027 * Math.sin(i / 29 * 7)]);
export const STROKES = [
  [0.45, 1.15, curve([[0.215, -0.22], [0.2, -0.13], [0.182, -0.06], [0.19, 0.055]])],
  [1.3, 1.75, curve([[0.198, -0.14], [0.15, -0.14], [0.085, -0.09], [0.14, -0.082], [0.198, -0.14]])],
  [1.85, 2.3, curve([[0.19, -0.095], [0.235, -0.05], [0.305, -0.04], [0.27, -0.09], [0.19, -0.095]])],
  ...[0, 1, 2, 3, 4].map((i) => [2.45 + i * 0.42, 2.45 + i * 0.42 + 0.37, petal(i)]),
  [4.6, 5.0, centre],
];
export const DRAWN = 5.0;

const SX = 1100, cw = Math.round(W * SX), ch = Math.round(H * SX);
const px = ([s, b]) => [s * SX, (H / 2 - b) * SX];
function canvas(draw) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
const path = (x, pts) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...px(p))); };
const paper = (x) => {
  x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, cw, ch);
  x.strokeStyle = '#8b93a6'; x.lineWidth = 3.4;
  for (let y = 70; y < ch - 30; y += 40) { x.beginPath(); x.moveTo(14, y); x.lineTo(cw - 14, y); x.stroke(); }
};
function sketches(x) {                                               // the older page: a cup, a leaf, a bird, grey lines
  paper(x); x.strokeStyle = '#4a4a52'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round';
  const line = (pts, n = 40) => { path(x, curve(pts, n)); x.stroke(); };
  line([[0.07, 0.19], [0.082, 0.11], [0.11, 0.09], [0.145, 0.09], [0.168, 0.11], [0.18, 0.19]]);
  line([[0.07, 0.19], [0.125, 0.175], [0.18, 0.19], [0.125, 0.205], [0.07, 0.19]]); line([[0.175, 0.17], [0.215, 0.165], [0.205, 0.125], [0.166, 0.12]]);
  line([[0.27, 0.11], [0.3, 0.19], [0.39, 0.21], [0.37, 0.13], [0.27, 0.11]]); line([[0.25, 0.095], [0.3, 0.135], [0.37, 0.195]]);
  line([[0.12, -0.02], [0.17, 0.035], [0.22, 0.015], [0.245, 0.04], [0.3, 0.035], [0.265, 0.0], [0.33, -0.045], [0.235, -0.05], [0.16, -0.06], [0.12, -0.02]], 70);
  line([[0.17, -0.005], [0.22, -0.03], [0.26, -0.035]]); line([[0.19, -0.057], [0.185, -0.09]]); line([[0.23, -0.053], [0.232, -0.088]]);
  x.fillStyle = '#3a3a42'; x.beginPath(); x.arc(...px([0.175, 0.008]), 5, 0, 7); x.fill();
  x.strokeStyle = '#8d8e96'; x.lineWidth = 4.5;
  [[-0.13, 0.33], [-0.17, 0.37], [-0.21, 0.24]].forEach(([b, len]) => { path(x, Array.from({ length: 70 }, (_, i) => [0.06 + len * i / 69, b + 0.006 * Math.sin(i * 0.8)])); x.stroke(); });
}
export function textures() {
  const blank = canvas(paper), old = canvas((x) => sketches(x));
  const lines = canvas((x) => {                                            // red = when each bit is drawn, alpha = the graphite
    x.fillStyle = '#ff0000'; x.fillRect(0, 0, cw, ch); x.lineWidth = 7.5; x.lineCap = 'round';
    for (const [a, b, pts] of STROKES) for (let i = 1; i < pts.length; i++) {
      x.strokeStyle = `rgb(${Math.ceil(255 * (a + (b - a) * i / (pts.length - 1)) / (DRAWN + 0.1))},255,0)`;
      x.beginPath(); x.moveTo(...px(pts[i - 1])); x.lineTo(...px(pts[i])); x.stroke();
    }
  });
  const fill = canvas((x) => {
    x.fillStyle = BLUE; for (let i = 0; i < 5; i++) { path(x, petal(i)); x.fill(); }
    x.fillStyle = '#eab52e'; x.beginPath(); x.arc(...px(HEAD), 0.028 * SX, 0, 7); x.fill();
    x.fillStyle = '#6f9c55'; for (const k of [1, 2]) { path(x, STROKES[k][2]); x.fill(); }
  });
  for (const t of [blank, old, fill]) t.colorSpace = THREE.SRGBColorSpace;
  lines.generateMipmaps = false; lines.minFilter = THREE.LinearFilter;
  return { blank, old, lines, fill };
}
export function paperMat(T, U) {                                           // front: ruled paper and drawing; back: the old sketches
  const m = new THREE.MeshStandardMaterial({ map: T.blank, side: THREE.DoubleSide, roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uOld: { value: T.old }, uLines: { value: T.lines }, uFill: { value: T.fill } });
    s.fragmentShader = 'uniform sampler2D uOld,uLines,uFill; uniform float uDraw,uColour,uFade,uBack;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `
        vec3 c=texture2D(map,vMapUv).rgb;
        if(gl_FrontFacing){
          float d=distance(vec2(vMapUv.x*${W},(vMapUv.y-0.5)*${H}),vec2(${HEAD[0]},${HEAD[1]}));
          vec4 f=texture2D(uFill,vMapUv);
          float k=1.0-smoothstep(uColour*0.42-0.03,uColour*0.42,d + 0.008*sin(vMapUv.x*90.0)*sin(vMapUv.y*70.0));
          c=mix(c,c*f.rgb*1.12,f.a*k*0.92);
          vec4 l=texture2D(uLines,vMapUv);
          c=mix(c,vec3(0.055,0.055,0.07),smoothstep(0.15,0.7,l.g)*step(l.r,uDraw)*step(0.001,uDraw)*0.93);
        } else c=texture2D(uOld,vec2(1.0-vMapUv.x,vMapUv.y)).rgb;
        diffuseColor.rgb*=c;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*0.2;');
  };
  return m;
}
// a sheet lying along s = 0..W; bend(p) turns it over the spine (p 0 right .. 1 left)
export function sheet(u, mat, lift = 0) {
  const g = new THREE.PlaneGeometry(1, H, 36, 2), pos = g.attributes.position, ss = Array.from({ length: pos.count }, (_, i) => (pos.getX(i) + 0.5) * W);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  let last = null;
  const bend = (p) => {
    if (p === last) return; last = p;
    const th = Math.PI * p, c = Math.min(th, Math.PI - th, 1.1) * 0.85 + 1e-5, k = -c / W;
    for (let i = 0; i < pos.count; i++) {
      const s = ss[i], t = th + 0.3 * Math.sin(th) * (pos.getY(i) < 0 ? 1 : -0.3) * s / W;
      const x = (Math.sin(t + k * s) - Math.sin(t)) / k, z = (Math.cos(t) - Math.cos(t + k * s)) / k;
      pos.setX(i, x * u); pos.setZ(i, (z + rise(Math.abs(x)) + lift) * u);
    }
    pos.needsUpdate = true; g.computeVertexNormals();
  };
  g.scale(1, u, 1); bend(0);
  return { mesh: m, bend };
}
export function book(u) {                                                  // cover, the two stacks of pages, spiral
  const g = new THREE.Group(); g.name = 'book';
  const l = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(s * 0.008, -0.026);
    for (let i = 0; i <= 20; i++) { const x = 0.008 + (W - 0.008) * i / 20; sh.lineTo(s * x, rise(x) - 0.0035); }
    sh.lineTo(s * W, -0.026); sh.closePath();
    const block = new THREE.ExtrudeGeometry(sh, { depth: H - 0.006, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, H / 2 - 0.003, 0);
    l.push([block, 0xd9cfb4]);
    for (let i = 1; i < 4; i++) l.push([tube([[s * 0.02, -H / 2 + 0.002, -0.026 + i * 0.0065], [s * (W - 0.002), -H / 2 + 0.002, -0.026 + i * 0.0065]], 0.0009, 4), 0x9d9480]);
    l.push([G.slab(round(W + 0.022, H + 0.036, 0.022), 0.012, 0.004).translate(s * (W + 0.022) / 2, 0, -0.033), 0x1f3160]);
  }
  g.add(still(u, l, 'cover', { glow: 0.14 }));
  const coil = [];
  for (let i = 0; i < 17; i++) coil.push([new THREE.TorusGeometry(0.021, 0.0042, 8, 24).rotateX(Math.PI / 2).rotateZ(0.12).translate(0, -H / 2 + 0.025 + i * (H - 0.05) / 16, 0.008), 0xc9ced6]);
  g.add(still(u, coil, 'spiral', { glow: 0.2, roughness: 0.3 }));
  return g;
}
function round(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}
export function pencil(u, len) {                                           // nib at the origin, length along +y
  const hex = (r0, r1, h, y) => G.cyl(r0, r1, h, 0, y, 0, 0, 0, 0, 6).toNonIndexed();
  const flat = (g) => { g.computeVertexNormals(); return g; };
  return still(u, [[G.cyl(0.003, 0.0004, 0.01, 0, 0.005, 0), 0x2b2b30], [flat(hex(0.0092, 0.003, 0.028, 0.024)), 0xd9ab77],
    [flat(hex(0.0092, 0.0092, len - 0.078, 0.038 + (len - 0.078) / 2)), 0xd8462f], [G.cyl(0.0098, 0.0098, 0.022, 0, len - 0.029, 0), 0xc4c8ce],
    [G.capsule(0.0088, 0.012, 0, len - 0.01, 0), 0xe88f9a]], 'pencil', { glow: 0.2, roughness: 0.4 });
}
export function vase(u) {                                                  // one blue flower, the one being drawn
  const g = new THREE.Group(); g.name = 'vase';
  const glass = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.052, 0.004], [0.066, 0.05], [0.05, 0.11], [0.026, 0.15], [0.033, 0.175]].map(([r, y]) => new THREE.Vector2(r * u, y * u)), 36),
    new THREE.MeshStandardMaterial({ color: 0xbfe0e4, emissive: 0x2a4a50, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
  const l = [[tube([[0, 0.01, 0], [0.008, 0.13, 0], [-0.004, 0.23, 0.004], [0.004, 0.3, 0.015]], 0.0055), 0x4f7d34],
    [ball(1, 0.038, 0.205, 0.004, 0.042, 0.015, 0.007, 20).translate(-0.038, -0.205, 0).rotateZ(0.6).translate(0.038, 0.205, 0), 0x5f9440],
    [ball(1, -0.038, 0.235, 0.004, 0.042, 0.015, 0.007, 20).translate(0.038, -0.235, 0).rotateZ(-0.6).translate(-0.038, 0.235, 0), 0x5f9440],
  ];
  for (let i = 0; i < 5; i++) { const a = Math.PI / 2 - i * Math.PI * 0.4;
    l.push([ball(1, 0.047, 0, 0, 0.046, 0.033, 0.01, 24).rotateZ(a).translate(0.004, 0.31, 0.022), 0x3f6fd6]); }
  l.push([ball(0.022, 0.004, 0.31, 0.033, 1, 1, 0.7), 0xeab52e]);
  g.add(still(u, l, 'bloom', { glow: 0.25 }), glass);
  return g;
}
export function cup(u) {
  const l = [[lathe([[0, 0], [0.062, 0.002], [0.07, 0.02], [0.072, 0.15], [0.068, 0.158], [0.063, 0.148], [0.06, 0.02], [0, 0.015]]), 0xb8583a], [lathe([[0.0725, 0.11], [0.0735, 0.125], [0.0725, 0.13]]), 0xeadfc8]];
  [[-0.03, 0.3, 0.2, 0xe2b12c], [0.022, 0.34, -0.14, 0x3c7a4e], [0.0, 0.31, 0.02, 0x2f5fb8], [0.035, 0.28, -0.3, 0xc0392b], [-0.015, 0.29, 0.1, 0x6a4a8c]].forEach(([x, h, tilt, c], i) => {
    const z = (i % 3 - 1) * 0.022, put = (g) => g.rotateZ(tilt).translate(x, 0.02, z);
    l.push([put(G.cyl(0.011, 0.011, h - 0.05, 0, (h - 0.05) / 2, 0)), c], [put(G.cyl(0.002, 0.011, 0.035, 0, h - 0.0325, 0)), 0xd9ab77], [put(G.cyl(0.0001, 0.0032, 0.012, 0, h - 0.011, 0)), c]);
  });
  return still(u, l, 'pencilcup', { glow: 0.18, roughness: 0.45 });
}
export function windowFrame(u) {
  const g = new THREE.Group(); g.name = 'window';
  const w = 0.66, h = 0.66, wood = 0xe9e0cc, l = [];
  for (const x of [-w / 2, 0, w / 2]) l.push([G.slab(round(x ? 0.045 : 0.022, h + 0.045, 0.008), 0.03, 0.005).translate(x, 0, 0), wood]);
  for (const y of [-h / 2, 0.04, h / 2]) l.push([G.slab(round(w, y === 0.04 ? 0.022 : 0.045, 0.008), 0.03, 0.005).translate(0, y, 0), wood]);
  l.push([G.slab(round(w + 0.09, 0.035, 0.012), 0.08, 0.006).translate(0, -h / 2 - 0.035, 0.02), wood]);
  g.add(still(u, l, 'frame', { glow: 0.12 }));
  const pane = new THREE.PlaneGeometry(w * u, h * u, 1, 12), p = pane.attributes.position, c = [], low = new THREE.Color(0xffd9a0), high = new THREE.Color(0x8fc0e8), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { col.copy(low).lerp(high, p.getY(i) / (h * u) + 0.5); c.push(col.r, col.g, col.b); }
  pane.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const glass = new THREE.Mesh(pane, new THREE.MeshBasicMaterial({ vertexColors: true })); glass.name = 'sky'; glass.position.z = -0.02 * u; g.add(glass);
  return g;
}
