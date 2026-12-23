// Props of q-magazine-pages: the painted pages (canvas, no letters), the glossy paper and marble shaders with leaf light,
// the bending leaf, staples and the coffee cup.
import * as THREE from 'three';
import { still, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const W = 0.46, H = 0.63, NX = 26, NY = 10;
const rnd = (i, k = 0) => { const s = Math.sin(i * 91.7 + k * 37.3) * 43758.5453; return s - Math.floor(s); };

// ---- pictures (384 x 512) ----
function paint(draw) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = '#fbf9f4'; g.fillRect(0, 0, 384, 512); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const fill = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const oval = (g, c, x, y, rx, ry = rx, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
const sky = (g, a, b, y0, y1) => { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(14, y0, 356, y1 - y0); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
function text(g, seed, accent) {   // a coloured rule and columns of thin grey lines
  g.fillStyle = accent; g.fillRect(24, 398, 70, 9);
  for (let c = 0; c < 2; c++) for (let i = 0; i < 6; i++) { g.fillStyle = '#b4b2ae'; g.fillRect(24 + c * 176, 420 + i * 13, i === 5 ? 90 : 138 + 18 * rnd(i + c * 7, seed), 3); }
}
const frame = (g, seed, accent, art) => { g.save(); g.beginPath(); g.rect(14, 14, 356, 366); g.clip(); art(g); g.restore(); text(g, seed, accent); };

const mountain = (g) => {
  sky(g, '#2f79c9', '#cfeaf7', 14, 250);
  oval(g, '#fff6d8', 305, 62, 24);
  fill(g, '#7f9cc0', [[14, 230], [90, 130], [140, 185], [230, 85], [370, 235], [370, 260], [14, 260]]);
  fill(g, '#ffffff', [[230, 85], [268, 126], [250, 122], [236, 142], [218, 122], [196, 126]]);
  fill(g, '#ffffff', [[90, 130], [116, 158], [98, 154], [84, 168], [72, 154]]);
  fill(g, '#2f5e46', [[14, 210], [60, 225], [110, 248], [14, 262]]); fill(g, '#2f5e46', [[370, 205], [300, 232], [250, 250], [370, 262]]);
  sky(g, '#4aa3c8', '#14507e', 252, 380);
  g.globalAlpha = 0.4; fill(g, '#dceefa', [[196, 252], [268, 252], [240, 330], [232, 300]]); g.globalAlpha = 1;
  for (let i = 0; i < 16; i++) line(g, 'rgba(255,255,255,0.45)', 2.5, [[30 + 300 * rnd(i, 2), 268 + i * 7], [70 + 300 * rnd(i, 2), 268 + i * 7]]);
  for (let i = 0; i < 9; i++) { const x = 18 + i * 14, y = 330 + 26 * rnd(i, 4); fill(g, '#143a2a', [[x, y - 62], [x + 15, y], [x - 15, y]]); }
  fill(g, '#143a2a', [[14, 350], [150, 366], [190, 380], [14, 380]]);
};
const car = (g) => {
  sky(g, '#ff9a4d', '#ffe3a8', 14, 190);
  oval(g, '#fff3c8', 90, 150, 36);
  sky(g, '#1f8fb0', '#0d5f86', 180, 300);
  for (let i = 0; i < 12; i++) line(g, 'rgba(255,240,200,0.6)', 3, [[55 + 60 * rnd(i, 1), 186 + i * 7], [105 + 60 * rnd(i, 1), 186 + i * 7]]);
  fill(g, '#6e4a3a', [[370, 70], [300, 120], [270, 190], [240, 225], [370, 250]]); fill(g, '#4f7a3a', [[370, 70], [300, 120], [282, 160], [370, 130]]);
  fill(g, '#565a62', [[14, 260], [370, 228], [370, 380], [14, 380]]);
  line(g, '#f4efe0', 6, [[14, 266], [370, 234]]); for (let i = 0; i < 5; i++) line(g, '#f6d34a', 7, [[24 + i * 80, 362 - i * 7], [66 + i * 80, 358 - i * 7]]);
  oval(g, 'rgba(0,0,0,0.35)', 196, 340, 168, 14);
  g.fillStyle = '#d8231c'; g.beginPath(); g.moveTo(36, 318); g.quadraticCurveTo(34, 272, 90, 266); g.quadraticCurveTo(130, 258, 150, 232); g.quadraticCurveTo(200, 208, 252, 234);
  g.quadraticCurveTo(280, 260, 320, 266); g.quadraticCurveTo(362, 276, 358, 312); g.lineTo(350, 326); g.lineTo(44, 328); g.closePath(); g.fill();
  fill(g, '#22303c', [[160, 259], [178, 232], [210, 228], [208, 259]]); fill(g, '#22303c', [[218, 259], [220, 229], [246, 237], [268, 261]]);
  line(g, '#ff8a70', 5, [[56, 286], [160, 274], [330, 280]]); oval(g, '#fff4b0', 48, 297, 12, 7); oval(g, '#8a0f0c', 350, 294, 7, 10);
  for (const x of [104, 292]) { oval(g, '#8a0f0c', x, 322, 44); oval(g, '#17181b', x, 326, 37); oval(g, '#d5d9de', x, 326, 21); for (let i = 0; i < 5; i++) line(g, '#6a7078', 4, [[x, 326], [x + 19 * Math.cos(i * 1.257), 326 + 19 * Math.sin(i * 1.257)]]); oval(g, '#eef0f2', x, 326, 6); }
};
const dessert = (g) => {
  sky(g, '#f6b8c4', '#f08aa0', 14, 380);
  oval(g, 'rgba(90,20,40,0.25)', 200, 268, 158, 92); oval(g, '#ffffff', 192, 254, 156, 94); oval(g, '#e9eef2', 192, 254, 118, 68);
  fill(g, '#f3cf82', [[100, 232], [250, 200], [252, 262], [102, 300]]); fill(g, '#fff4d8', [[100, 250], [251, 218], [251, 232], [100, 266]]);
  fill(g, '#d99a48', [[250, 200], [296, 236], [296, 290], [252, 262]]);
  fill(g, '#fffaf0', [[100, 232], [250, 200], [296, 236], [150, 272]]);
  for (const [x, y, r] of [[150, 228, 27], [204, 216, 30], [246, 236, 24]]) { oval(g, '#c4152c', x, y, r, r * 1.05); oval(g, '#ff6b72', x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.18); for (let i = 0; i < 7; i++) oval(g, '#ffd86a', x + (rnd(i, x) - 0.5) * r * 1.4, y + (rnd(i, y) - 0.4) * r, 1.8); }
  oval(g, '#3f9a3e', 178, 196, 22, 9, -0.5); oval(g, '#56b347', 224, 188, 20, 8, 0.4);
  for (let i = 0; i < 9; i++) oval(g, '#8a2150', 70 + i * 9 + 6 * rnd(i, 3), 290 + 14 * Math.sin(i * 0.7), 7);
  line(g, '#d8dde2', 11, [[300, 320], [352, 188]]); oval(g, '#eef1f4', 297, 328, 13, 22, 0.4);
};
const dress = (g) => {
  sky(g, '#243a6b', '#5a6fb0', 14, 380);
  oval(g, '#e9d9b8', 192, 170, 118); fill(g, '#1a2440', [[14, 340], [370, 340], [370, 380], [14, 380]]);
  g.fillStyle = '#ffcf1f'; g.beginPath(); g.moveTo(172, 150); g.lineTo(214, 150); g.quadraticCurveTo(206, 186, 210, 204); g.quadraticCurveTo(250, 270, 300, 344); g.quadraticCurveTo(200, 372, 92, 340); g.quadraticCurveTo(160, 280, 176, 204); g.quadraticCurveTo(180, 186, 172, 150); g.fill();
  for (const [a, b] of [[186, 140], [198, 220], [206, 290]]) line(g, '#e6a50c', 5, [[a, 214], [b, 346]]);
  oval(g, '#241820', 194, 94, 31, 33); oval(g, '#241820', 172, 76, 17); oval(g, '#7a5148', 196, 102, 20, 25);
  line(g, '#7a5148', 14, [[194, 120], [193, 150]]); line(g, '#7a5148', 12, [[176, 154], [140, 196], [164, 222]]); line(g, '#7a5148', 12, [[212, 154], [244, 204], [262, 242]]);
  line(g, '#7a5148', 10, [[190, 350], [186, 372]]);
};
const beach = (g) => {
  sky(g, '#53c3ee', '#e2f7fb', 14, 170); sky(g, '#1aa6b8', '#8fe0d0', 170, 290);
  fill(g, '#f4dca6', [[14, 268], [130, 292], [250, 270], [370, 300], [370, 380], [14, 380]]);
  line(g, '#ffffff', 7, [[14, 270], [130, 292], [250, 272], [370, 300]]);
  line(g, '#7a5432', 16, [[318, 340], [300, 230], [262, 130]]);
  for (const [x, y] of [[180, 140], [200, 80], [262, 58], [330, 76], [356, 138]]) { g.fillStyle = '#1f7a44'; g.beginPath(); g.moveTo(262, 130); g.quadraticCurveTo((262 + x) / 2, y - 40, x, y); g.quadraticCurveTo((262 + x) / 2, y, 262, 130); g.fill(); }
  fill(g, '#e8463c', [[60, 300], [112, 262], [164, 300]]); line(g, '#ffffff', 5, [[112, 262], [112, 340]]); fill(g, '#ffffff', [[94, 298], [112, 264], [130, 298]]);
};
const flower = (g) => {
  sky(g, '#2e5a38', '#12301f', 14, 380);
  for (let i = 0; i < 24; i++) oval(g, `rgba(${150 + 90 * rnd(i, 1)},${190},110,0.16)`, 30 + 330 * rnd(i, 2), 30 + 330 * rnd(i, 3), 10 + 22 * rnd(i, 4));
  for (const [n, r, c, o] of [[10, 112, '#e8447e', 0], [9, 84, '#f56a9c', 0.3], [7, 56, '#ffa0bd', 0.1]]) for (let i = 0; i < n; i++) { const a = i * 6.283 / n + o; oval(g, c, 192 + Math.cos(a) * r * 0.62, 196 + Math.sin(a) * r * 0.62, r * 0.58, r * 0.27, a); }
  oval(g, '#f7c21e', 192, 196, 30); for (let i = 0; i < 22; i++) oval(g, '#b5670c', 192 + 24 * Math.sqrt(rnd(i, 8)) * Math.cos(i * 2.4), 196 + 24 * Math.sqrt(rnd(i, 8)) * Math.sin(i * 2.4), 2.5);
};
const balloons = (g) => {
  sky(g, '#6fb6ec', '#ffd9b0', 14, 380);
  for (const [x, y, r, a, b] of [[130, 140, 76, '#e23b3b', '#ffd23f'], [280, 100, 46, '#2b9c8f', '#f4f1e8'], [292, 236, 30, '#7a4fb0', '#f59ac0']]) {
    g.save(); g.beginPath(); g.ellipse(x, y, r, r * 1.08, 0, 0, 7); g.clip(); g.fillStyle = a; g.fillRect(x - r, y - r * 1.1, 2 * r, 2.2 * r); oval(g, b, x, y, r * 0.55, r * 1.2); oval(g, a, x, y, r * 0.2, r * 1.2); g.restore();
    line(g, '#5a4030', 2, [[x - r * 0.5, y + r * 0.9], [x - r * 0.16, y + r * 1.45]]); line(g, '#5a4030', 2, [[x + r * 0.5, y + r * 0.9], [x + r * 0.16, y + r * 1.45]]);
    g.fillStyle = '#8a5a32'; g.fillRect(x - r * 0.18, y + r * 1.42, r * 0.36, r * 0.25); }
  fill(g, '#6b8f4e', [[14, 340], [110, 300], [220, 350], [300, 318], [370, 345], [370, 380], [14, 380]]);
};
const city = (g) => {
  sky(g, '#1b1e4a', '#c75b84', 14, 300); oval(g, '#fff1c9', 300, 70, 22);
  for (let i = 0; i < 11; i++) { const x = 14 + i * 33, h = 90 + 130 * rnd(i, 6); g.fillStyle = i % 2 ? '#151a33' : '#222847'; g.fillRect(x, 300 - h, 31, h);
    for (let j = 0; j < 20; j++) if (rnd(i * 31 + j, 9) > 0.5) { g.fillStyle = '#ffd77a'; g.fillRect(x + 5 + (j % 3) * 9, 308 - h + Math.floor(j / 3) * 16, 4, 7); } }
  sky(g, '#3a2a5c', '#0e1028', 300, 380); for (let i = 0; i < 26; i++) line(g, '#ffc86a', 3, [[30 + 320 * rnd(i, 1), 306 + 70 * rnd(i, 2)], [46 + 320 * rnd(i, 1), 306 + 70 * rnd(i, 2)]]);
};
function cover(g) {
  g.fillStyle = '#17b3b0'; g.fillRect(0, 0, 384, 512);
  g.fillStyle = '#f2563f'; g.fillRect(0, 26, 384, 74); g.fillStyle = '#fbf3e2'; g.fillRect(0, 108, 384, 9);
  oval(g, '#ffd23f', 208, 270, 128);
  g.fillStyle = '#142a3c'; g.beginPath(); g.moveTo(60, 512); g.quadraticCurveTo(84, 420, 168, 404); g.lineTo(172, 370); g.quadraticCurveTo(130, 350, 134, 300); g.lineTo(118, 290); g.lineTo(136, 260);
  g.quadraticCurveTo(130, 170, 212, 162); g.quadraticCurveTo(300, 166, 292, 262); g.quadraticCurveTo(292, 330, 330, 390); g.quadraticCurveTo(270, 400, 244, 372); g.lineTo(248, 406); g.quadraticCurveTo(330, 422, 350, 512); g.fill();
  oval(g, '#142a3c', 282, 196, 42); oval(g, '#ffd23f', 236, 314, 9);
  oval(g, '#fbf3e2', 56, 450, 30); oval(g, '#f2563f', 56, 450, 16);
}
export function pictures() {
  const L = [[mountain, '#2b74c8'], [dessert, '#d8456a'], [beach, '#1aa6b8'], [balloons, '#d8453a']];
  const R = [[car, '#d8231c'], [dress, '#e6a50c'], [flower, '#e8447e'], [city, '#7a4fb0']];
  return { L: L.map(([f, c], i) => paint((g) => frame(g, i, c, f))), R: R.map(([f, c], i) => paint((g) => frame(g, i + 4, c, f))), cover: paint(cover) };
}

// ---- light through leaves, on paper and marble ----
const SUN = `uniform float uPh; float dapple(vec2 p){ float a = uPh * 6.28318; vec2 q = p * 9.0 + 0.55 * vec2(sin(a), cos(a));
  float s = sin(q.x * 1.3 + sin(q.y * 1.1 + a)) * sin(q.y * 1.5 - sin(q.x * 0.8 - a)) + 0.5 * sin(q.x * 2.7 + q.y * 1.9 + sin(a + q.x)); return smoothstep(-0.55, 0.75, s); }`;
export function paper(sun, map, side = THREE.FrontSide, flip = false) {
  return new THREE.ShaderMaterial({ side, uniforms: { uPh: sun, map: { value: map }, uShine: { value: -1 }, uDim: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vAt, vN; void main(){ vUv = uv; vAt = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `${SUN} uniform sampler2D map; uniform float uShine, uDim; varying vec2 vUv; varying vec3 vAt, vN;
      void main(){ vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 c = texture2D(map, ${flip ? 'vec2(1.0 - vUv.x, vUv.y)' : 'vUv'}).rgb;
        float lit = 0.6 + 0.36 * max(0.0, dot(n, normalize(vec3(-0.35, 0.3, 0.9))));
        c *= lit * mix(vec3(0.8, 0.84, 0.95), vec3(1.14, 1.08, 0.95), dapple(vAt.xy));
        float d = (vUv.x + 0.25 * vUv.y - uShine) / 0.09; c += 0.24 * exp(-d * d);
        float spine = ${flip ? 'vUv.x - 1.0' : 'vUv.x'}; c *= 1.0 - uDim * exp(-abs(spine) * 18.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
}
export function marble(sun) {
  return new THREE.ShaderMaterial({ uniforms: { uPh: sun, uHalf: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec3 vAt, vN; void main(){ vAt = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `${SUN} uniform vec2 uHalf; varying vec3 vAt, vN;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = vAt.xy / uHalf.x; float w = n(p * 2.5) * 2.2 + n(p * 7.0) * 0.8;
        float v = pow(1.0 - abs(sin((p.x + p.y * 0.6) * 3.4 + w * 2.2)), 9.0), v2 = pow(1.0 - abs(sin((p.x * 0.5 - p.y) * 6.0 + w * 3.1)), 14.0);
        vec3 c = vec3(0.72, 0.69, 0.64) + 0.06 * (n(p * 18.0) - 0.5) - v * vec3(0.2, 0.2, 0.19) - v2 * 0.1;
        vec2 e = abs(vAt.xy) - uHalf; c *= 1.0 - 0.25 * smoothstep(-0.015, 0.0, max(e.x, e.y));
        c *= (0.72 + 0.3 * max(0.0, normalize(vN).z)) * mix(vec3(0.72, 0.77, 0.9), vec3(1.24, 1.15, 0.96), dapple(vAt.xy));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
}

// ---- pages. side +1: from the spine to the right, -1: to the left. A leaf is bent anew for its turn p (0 right .. 1 left) ----
const rise = (s) => 0.006 + 0.04 * Math.sin(Math.PI * Math.sqrt(s / W)) * (1 - s / W);
export function sheet(u) {
  const geo = new THREE.BufferGeometry(), idx = [], uv = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) uv.push(i / NX, j / NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  geo.setIndex(idx); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NX + 1) * (NY + 1) * 3), 3));
  return geo;
}
// the point of a leaf at distance s from the spine and height fy (0 bottom .. 1 top)
export function leafPoint(p, s, fy, curl = 1, out = [0, 0, 0]) {
  const th = Math.PI * p, n = 12; let x = 0, z = 0;
  for (let k = 0; k < n; k++) {
    const f = ((k + 0.5) / n) * (s / W);
    const phi = Math.max(0, Math.min(Math.PI, th + Math.sin(th) * curl * (0.55 - 1.35 * f + 0.5 * f * (0.5 - fy))));
    x += Math.cos(phi) * s / n; z += Math.sin(phi) * s / n;
  }
  out[0] = x; out[1] = (fy - 0.5) * H; out[2] = z + rise(s) + 0.003; return out;
}
export function bend(u, geo, p, curl = 1) {
  const a = geo.attributes.position, o = [0, 0, 0];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { leafPoint(p, (i / NX) * W, j / NY, curl, o); a.setXYZ(j * (NX + 1) + i, o[0] * u, o[1] * u, o[2] * u); }
  a.needsUpdate = true; geo.computeVertexNormals();
}
export function flat(u, side) {
  const g = sheet(u), a = g.attributes.position;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const s = (side > 0 ? i / NX : 1 - i / NX) * W; a.setXYZ(j * (NX + 1) + i, side * s * u, (j / NY - 0.5) * H * u, rise(s) * u); }
  g.computeVertexNormals(); return g;
}

export function cup(u) {
  const g = still(u, [
    [lathe([[0.001, 0], [0.06, 0.002], [0.098, 0.016], [0.092, 0.02], [0.06, 0.01], [0.001, 0.01]]), 0xf4f1ea],
    [lathe([[0.001, 0.012], [0.042, 0.012], [0.062, 0.04], [0.068, 0.092], [0.062, 0.094], [0.056, 0.045], [0.001, 0.035]]), 0xf7f4ee],
    [G.cyl(0.059, 0.059, 0.004, 0, 0.076, 0, 0, 0, 0, 40), 0x6b3d1f], [G.cyl(0.03, 0.03, 0.002, 0.006, 0.079, -0.004, 0, 0, 0, 32), 0xb98552],
    [tube([[0.06, 0.082, 0], [0.103, 0.072, 0], [0.098, 0.042, 0], [0.054, 0.032, 0]], 0.009), 0xf4f1ea],
    [G.torus(0.066, 0.0035, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.092, 0), 0xc9a052]], 'cup', { glow: 0.14 });
  return g;
}
