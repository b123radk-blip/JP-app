// Props of q-film-roll: the dark table, the yellow-and-black film canister, the long film strip with its sprocket holes and
// five pictures (bent in the vertex shader), and the old camera with a hinged door.
import * as THREE from 'three';
import { mat, rbox, solid } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const LEN = 1.16, WIDE = 0.212;
const PX = 1760, W = Math.round(LEN * PX), H = Math.round(WIDE * PX);
export const FRAMES = [0, 1, 2, 3, 4].map((i) => 0.075 + i * 0.214);        // left edges along the strip, u
const FW = 0.196;
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// each picture drawn in a 100 x 66 box
function pictures(g) {
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const O = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
  const S = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  return [
    () => { R('#7ec4f0', 0, 0, 100, 66); R('#1c6ea8', 0, 46, 100, 20); P('#5a4a3c', 20, 66, 38, 49, 68, 50, 86, 66); P('#fbf7ee', 41, 52, 45, 15, 57, 15, 61, 52); P('#d8343a', 43, 36, 44, 27, 58.3, 27, 59.5, 36); R('#27303c', 43, 9, 16, 7); R('#ffe36a', 46, 10, 10, 5); P('#d8343a', 42, 9, 51, 2, 60, 9); O('#fff', 80, 16, 6); O('#fff', 87, 17, 5); S('#fff', 1.5, 8, 56, 26, 56); },
    () => { const gr = g.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, '#f06a3c'); gr.addColorStop(1, '#ffd36a'); R(gr, 0, 0, 100, 66); O('#fff1b0', 74, 34, 10); R('#2f7c9c', 0, 40, 100, 10); R('#e8b56a', 0, 49, 100, 17);
      const k = '#1c1210'; g.fillStyle = k; g.beginPath(); g.ellipse(40, 40, 15, 9, -0.25, 0, 7); g.fill(); O(k, 54, 25, 8); P(k, 57, 22, 70, 26, 68, 31, 57, 31); P(k, 50, 20, 49, 8, 57, 18); P(k, 46, 34, 52, 27, 60, 31, 54, 42); S(k, 5, 49, 42, 52, 57, 57, 57); S(k, 7, 32, 44, 28, 57, 38, 57); S(k, 4, 27, 38, 15, 27, 16, 20); },
    () => { R('#8fd0f5', 0, 0, 100, 66); O('#fff6c0', 84, 13, 7); P('#5a6f9a', 0, 56, 38, 10, 76, 56); P('#fff', 26, 24.5, 38, 10, 50, 24.5, 44, 22, 39, 28, 33, 21); P('#41597f', 46, 56, 76, 26, 100, 52, 100, 56); P('#3f8a4a', 0, 50, 30, 44, 60, 55, 100, 46, 100, 66, 0, 66); for (const x of [8, 17, 80, 90]) P('#22532f', x - 5, 58, x, 40, x + 5, 58); },
    () => { R('#bfe6c2', 0, 0, 100, 66); O('#4f9a54', 12, 16, 16); O('#66b05e', 90, 12, 18); R('#7a5a3a', 10, 24, 4, 30); R('#cfb489', 0, 52, 100, 14);
      for (const [x, c] of [[25, '#d8343a'], [72, '#1f5fc0']]) { for (const d of [-13, 13]) { g.strokeStyle = '#20242a'; g.lineWidth = 3; g.beginPath(); g.arc(x + d, 47, 10, 0, 7); g.stroke(); } S(c, 3, x - 13, 47, x - 4, 33, x + 9, 33, x + 13, 47); S(c, 3, x - 4, 33, x + 1, 47, x - 13, 47); S(c, 3, x + 1, 47, x + 9, 33, x + 7, 26, x + 13, 25); S('#20242a', 3, x - 8, 30, x - 1, 30); } },
    () => { R('#14183c', 0, 0, 100, 66); for (let i = 0; i < 18; i++) O('#cfd6ff', (i * 37) % 100, (i * 13) % 30, 0.7); g.strokeStyle = '#e8e4ff'; g.lineWidth = 1.6; g.beginPath(); g.arc(38, 30, 24, 0, 7); g.stroke();
      const cols = ['#ff5a5a', '#ffd24a', '#59e08a', '#5ac8ff', '#ff8ad0']; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; S('#9a96c8', 1, 38, 30, 38 + 24 * Math.cos(a), 30 + 24 * Math.sin(a)); O(cols[i % 5], 38 + 24 * Math.cos(a), 30 + 24 * Math.sin(a), 3.6); } S('#e8e4ff', 2.5, 26, 62, 38, 30, 50, 62);
      P('#d8343a', 62, 46, 80, 30, 98, 46); R('#ffcf6a', 66, 46, 28, 16); P('#fff', 74, 46, 80, 30, 86, 46); R('#8a3040', 76, 50, 8, 12); R('#2a2038', 0, 62, 100, 4); for (let i = 0; i < 12; i++) O(cols[i % 5], 6 + i * 8, 4 + 3 * Math.sin(i * 1.6) + 2, 1.6); },
  ];
}
function filmTexture() {
  return canvas(W, H, (g) => {
    g.fillStyle = '#6b3d1c'; g.fillRect(0, 0, W, H);
    const top = Math.round(H * 0.175), h = H - 2 * top, pics = pictures(g);
    FRAMES.forEach((x, i) => { g.save(); g.beginPath(); g.rect(x * PX, top, FW * PX, h); g.clip(); g.translate(x * PX, top); g.scale(FW * PX / 100, h / 66); pics[i](); g.restore(); });
    g.globalCompositeOperation = 'destination-out';
    const step = 0.0357 * PX, hw = 0.019 * PX, hh = 0.021 * PX;
    for (let x = step * 0.4; x < W; x += step) for (const y of [H * 0.028, H * 0.972 - hh]) { g.beginPath(); g.roundRect(x, y, hw, hh, 5); g.fill(); }
  });
}
// the strip leaves the slot (origin of its group) and runs along +x; uniforms: E = how much is out, wob, ph, lit[5], spot
export function strip(u) {
  const U = { map: { value: filmTexture() }, E: { value: LEN }, wob: { value: 0 }, ph: { value: 0 }, lit: { value: [0, 0, 0, 0, 0] }, spot: { value: -1 }, warm: { value: 1 } };
  const geo = new THREE.PlaneGeometry(1, 1, 240, 2);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: `uniform float E, wob, ph; varying vec2 q; varying float shade;
      vec3 way(float d){ float a = smoothstep(0., .52, d), b = smoothstep(.55, 1.2, d);
        return vec3(d * .82, .29 * a - .06 * b + .032 * sin(d * 9.) * a + wob * .06 * sin(d * 11. - ph) * a, .085 * sin(d * 7.2) * a + wob * .08 * sin(d * 9. - ph * 1.3) * a); }
      void main(){ float d = (position.x + .5) * E; vec3 p = way(d), t = normalize(way(d + .01) - way(d - .01)); vec3 up = normalize(vec3(-t.y, t.x, 0.));
        p += up * position.y * ${WIDE.toFixed(3)}; q = vec2((d + ${LEN.toFixed(3)} - E) / ${LEN.toFixed(3)}, position.y + .5); shade = .82 + .3 * abs(cos(d * 7.2 - .5));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p * ${u.toFixed(5)}, 1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float lit[5]; uniform float spot, warm; varying vec2 q; varying float shade;
      void main(){ vec4 c = texture2D(map, q); if (c.a < .5) discard; float x = q.x * ${LEN.toFixed(3)}; vec3 col = c.rgb; float alpha = .8;
        ${FRAMES.map((x, i) => `if (x > ${x.toFixed(4)} && x < ${(x + FW).toFixed(4)} && q.y > .178 && q.y < .822) { float l = lit[${i}]; float g = dot(c.rgb, vec3(.3, .55, .15)); col = mix(vec3(.2, .09, .03) + vec3(.34, .17, .06) * g, c.rgb * 1.08 + .02, l); alpha = .86 + .14 * l; }`).join('\n        ')}
        col *= mix(shade, 1., .45); float s = exp(-pow((x - spot) / .06, 2.)); col += vec3(.4, .3, .16) * s; col += vec3(.1, .05, .01) * warm * (1. - abs(q.y - .5));
        if (q.y < .012 || q.y > .988) col = vec3(.75, .48, .24);
        gl_FragColor = vec4(col, alpha);\n#include <colorspace_fragment>\n}` }));
  m.name = 'film-strip'; m.frustumCulled = false; m.renderOrder = 4; m.userData.flies = true; m.U = U;
  return m;
}
// stands on y = 0, the lip with the film points to +x. Height 0.35
export function canister(u) {
  const g = new THREE.Group(); g.name = 'canister';
  const label = canvas(512, 256, (c) => {
    c.fillStyle = '#f2b516'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#17130f'; c.fillRect(0, 160, 512, 96); c.fillStyle = '#d5361f'; c.fillRect(0, 142, 512, 14);
    c.fillStyle = '#17130f'; for (const x of [96, 224, 352, 480]) { c.beginPath(); c.moveTo(x - 30, 40); c.lineTo(x + 18, 40); c.lineTo(x - 6, 112); c.lineTo(x - 54, 112); c.fill(); }
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '60,30,0'},.12)`; c.fillRect((i * 197) % 512, (i * 89) % 256, 3, 2); }
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.097 * u, 0.097 * u, 0.27 * u, 48, 1, true), new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.32, clearcoat: 0.7, emissive: 0xffffff, emissiveMap: label, emissiveIntensity: 0.16 }));
  body.position.y = 0.165 * u; body.name = 'label'; g.add(body);
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48);
  g.add(solid(u, mat.metal(0xb9bcc2), 'rims', lathe([[0.001, 0.008], [0.07, 0.008], [0.085, 0], [0.102, 0.004], [0.104, 0.028], [0.097, 0.034]]), lathe([[0.097, 0.296], [0.104, 0.302], [0.102, 0.326], [0.088, 0.33], [0.08, 0.316], [0.001, 0.316]]),
    lathe([[0.001, 0.316], [0.036, 0.316], [0.034, 0.346], [0.026, 0.352], [0.016, 0.35], [0.014, 0.33], [0.001, 0.33]])));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x3b312a, emissive: 0x3b312a, emissiveIntensity: 0.5, roughness: 0.9 }), 'lip', rbox(0.075, 0.268, 0.028, 0.008).translate(0.103, 0.165, 0.052)));
  const tongue = new THREE.Shape(); tongue.moveTo(0, -0.09); tongue.lineTo(0.085, -0.09); tongue.quadraticCurveTo(0.125, -0.085, 0.12, -0.04); tongue.quadraticCurveTo(0.115, 0, 0.07, 0.005); tongue.quadraticCurveTo(0.05, 0.01, 0.05, 0.09); tongue.lineTo(0, 0.09);
  for (let i = 0; i < 3; i++) for (const y of [-0.078, 0.063]) { const h = new THREE.Path(), x = 0.008 + i * 0.027; h.moveTo(x, y); h.lineTo(x, y + 0.014); h.lineTo(x + 0.013, y + 0.014); h.lineTo(x + 0.013, y); tongue.holes.push(h); }
  const t = solid(u, new THREE.MeshStandardMaterial({ color: 0x7a4820, emissive: 0x7a4820, emissiveIntensity: 0.3, roughness: 0.25, side: THREE.DoubleSide }), 'tongue', new THREE.ShapeGeometry(tongue, 12));
  t.position.set(0.14 * u, 0.165 * u, 0.055 * u); g.add(t); g.userData.tongue = t;
  return g;
}
// an old 35 mm camera, lens toward +z, standing on y = 0; its top loading door (userData.door) is hinged at the back
export function camera(u) {
  const g = new THREE.Group(); g.name = 'camera';
  const leather = new THREE.MeshStandardMaterial({ color: 0x1c1a19, roughness: 0.55, emissive: 0x2a2320, emissiveIntensity: 0.55 }), chrome = mat.metal(0xa9a59a), black = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: 0.35, clearcoat: 0.8 });
  g.add(solid(u, leather, 'body', rbox(0.56, 0.22, 0.17, 0.035).translate(0, 0.13, 0)));
  g.add(solid(u, chrome, 'chrome', rbox(0.57, 0.03, 0.18, 0.012).translate(0, 0.014, 0), rbox(0.57, 0.055, 0.18, 0.015).translate(0, 0.263, 0),
    rbox(0.15, 0.055, 0.12, 0.014).translate(0.02, 0.315, 0.01), G.cyl(0.042, 0.042, 0.035, 0.21, 0.31, 0, 0, 0, 0, 32), G.cyl(0.03, 0.03, 0.012, 0.21, 0.333, 0, 0, 0, 0, 32), G.cyl(0.026, 0.028, 0.02, 0.12, 0.3, 0.02, 0, 0, 0, 24),
    G.torus(0.094, 0.011, Math.PI * 2, 0.02, 0.14, 0.175, 0), G.cyl(0.108, 0.112, 0.03, 0.02, 0.14, 0.095, Math.PI / 2, 0, 0, 48)));
  g.add(solid(u, black, 'barrel', G.cyl(0.09, 0.096, 0.09, 0.02, 0.14, 0.13, Math.PI / 2, 0, 0, 48), rbox(0.05, 0.03, 0.01, 0.004).translate(-0.015, 0.315, 0.072), rbox(0.03, 0.022, 0.01, 0.004).translate(0.06, 0.315, 0.072), G.cyl(0.07, 0.07, 0.006, -0.17, 0.292, 0, 0, 0, 0, 32)));
  const lens = solid(u, new THREE.MeshPhysicalMaterial({ color: 0x24405c, emissive: 0x16283c, roughness: 0.04, clearcoat: 1 }), 'lens', new THREE.SphereGeometry(0.085, 40, 20, 0, Math.PI * 2, 0, 0.9).rotateX(Math.PI / 2).scale(1, 1, 0.55).translate(0.02, 0.14, 0.138));
  g.add(lens);
  const button = solid(u, chrome, 'shutter', G.cyl(0.017, 0.017, 0.03, 0, 0, 0, 0, 0, 0, 24)); button.position.set(0.12 * u, 0.322 * u, 0.02 * u); g.add(button);
  const door = new THREE.Group(); door.name = 'door'; door.position.set(-0.17 * u, 0.294 * u, -0.085 * u);
  door.add(solid(u, chrome, 'door-plate', rbox(0.18, 0.016, 0.16, 0.007).translate(0, 0.008, 0.08), G.cyl(0.008, 0.008, 0.19, 0, 0.008, 0, 0, 0, Math.PI / 2)),
    solid(u, leather, 'door-lining', rbox(0.156, 0.008, 0.134, 0.004).translate(0, -0.001, 0.08)), solid(u, chrome, 'door-spring', rbox(0.11, 0.006, 0.075, 0.003).translate(0, -0.006, 0.08)));
  g.add(door);
  g.userData = { door, button };
  return g;
}
export function desk(u) {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(u, mat.wood(u, 0x70421f, { light: 0.22 }), 'desk-top', rbox(1.25, 0.05, 0.56, 0.012).translate(0, -0.025, 0)));
  return g;
}
