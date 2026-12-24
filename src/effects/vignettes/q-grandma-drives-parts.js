// Props for 運転: the coast road seen through the windscreen (one painted pane), the old car's bonnet, dashboard,
// wheel, gear lever and mirror, the knitted dog, the tractor, and grandmother's gloves, lace and pearls. Plan units.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const HY = 0.835, HC = 0.33, VX = 0.74, ROAD = 0.6;
const FRAG = `
varying vec2 p; uniform float uDist, uCurve, uLane, uPh;
float hash(float n){ return fract(sin(n*91.17)*43758.5453); }
float noise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.0-2.0*f); float n=i.x+i.y*57.0;
  return mix(mix(hash(n),hash(n+1.0),f.x), mix(hash(n+57.0),hash(n+58.0),f.x), f.y); }
float cover(float d){ float a = fwidth(d); return 1.0 - smoothstep(-a, a, d); }
float middle(float d){ return 0.27 - uLane + uCurve*0.46*(d-1.0)*(d-1.0)/d; }
void main(){
  float hy = ${HY}, hc = ${HC}, vx = ${VX}, W = ${ROAD};
  float aa = fwidth(p.y);
  vec3 col = mix(vec3(0.86,0.93,0.96), vec3(0.36,0.62,0.88), smoothstep(hy, hy+0.28, p.y));
  float cl = smoothstep(0.55,0.85, noise(vec2(p.x*5.0 + uCurve*0.5, p.y*22.0)));
  col = mix(col, vec3(1.0,0.98,0.94), cl*smoothstep(hy+0.05,hy+0.12,p.y)*0.8);
  // far headlands, swinging with the road
  float hx = p.x - uCurve*0.09;
  float hill = hy + max(0.0, 0.12*smoothstep(0.95,0.2,hx)*(0.6+0.7*noise(vec2(hx*8.0,3.0)))) + 0.035*smoothstep(1.2,1.4,hx)*noise(vec2(hx*14.0,9.0));
  col = mix(col, vec3(0.36,0.52,0.55), cover(p.y-hill));
  if(p.y < hy){
    float d = hc/max(hy-p.y, 0.004); float X = (p.x-vx)*d; float c = middle(d); float wd = d + uDist;
    float rel = X - c; float soft = fwidth(rel);
    // land on the left, sea on the right
    vec3 grass = mix(vec3(0.33,0.47,0.2), vec3(0.52,0.58,0.27), noise(vec2(X*5.0, wd*3.0)));
    vec3 sea = mix(vec3(0.05,0.32,0.52), vec3(0.14,0.52,0.66), noise(vec2(p.x*24.0 + sin(uPh)*1.5, p.y*150.0)));
    sea += vec3(0.5)*smoothstep(0.76,0.9, noise(vec2(p.x*60.0 + cos(uPh*2.0)*2.0, p.y*240.0)));
    vec3 g = rel < 0.0 ? grass : sea;
    float shore = rel - W - 0.14;
    if(rel > 0.0){ g = mix(vec3(0.74,0.66,0.5), sea, smoothstep(-soft,soft, shore - 0.06*noise(vec2(wd*4.0,1.0))));
      g = mix(g, vec3(0.93,0.96,0.97), exp(-pow((shore-0.11-0.04*sin(uPh*3.0+wd*3.0))/0.04,2.0))*0.7); }
    vec3 tar = vec3(0.24,0.25,0.28) + (noise(vec2(X*30.0, wd*14.0))-0.5)*0.05*smoothstep(5.0,1.0,d);
    g = mix(g, tar, cover(abs(rel)-W));
    float dash = smoothstep(0.62,0.58, fract(wd)); dash = mix(dash, 0.6, smoothstep(3.5,7.0,d));
    g = mix(g, vec3(0.97,0.96,0.9), cover(abs(rel)-0.028)*dash);
    g = mix(g, vec3(0.85,0.85,0.8), cover(abs(abs(rel)-W+0.06)-0.016));
    g = mix(g, vec3(0.8,0.89,0.94), smoothstep(5.0,40.0,d)*0.8);
    col = g;
  }
  // rocks, pines and white posts coming toward us, far ones first
  for(int i=0;i<16;i++){ float fi = float(i);
    float d = 16.6 - fract((fi + uDist)/16.0)*16.0;
    float n = mod(floor((fi + uDist)/16.0)*0.0 + fi, 16.0);
    float near = smoothstep(16.6, 11.0, d);
    float haze = smoothstep(3.0, 16.0, d)*0.65;
    vec3 sky = vec3(0.8,0.89,0.94);
    float base = hy - hc/d;
    // post on the sea side
    vec2 q = vec2((p.x - vx)*d - middle(d) - W - 0.07, (p.y - base)*d);
    float post = max(abs(q.x)-0.016, abs(q.y-0.06)-0.06);
    col = mix(col, mix(q.y>0.085 ? vec3(0.8,0.18,0.12) : vec3(0.96), sky, haze), cover(post)*near);
    // rock bank
    q = vec2((p.x - vx)*d - middle(d) + W + 0.2 + 0.12*hash(n), (p.y - base)*d);
    float r = length(q*vec2(0.75,1.25)) - 0.13 - 0.08*hash(n+3.0) - 0.04*noise(q*14.0+n);
    vec3 rock = mix(vec3(0.34,0.31,0.3), vec3(0.62,0.57,0.5), smoothstep(-0.05,0.16,q.y - q.x*0.4 + 0.06*noise(q*22.0)));
    col = mix(col, mix(rock, sky, haze), cover(r)*near*step(-0.01,q.y));
    if(mod(n,2.0) < 0.5){
      q.x += 0.3 + 0.2*hash(n+7.0);
      float lean = q.y*q.y*0.18*(hash(n+1.0)+0.4);
      float trunk = max(abs(q.x - lean)-0.035*(1.2-q.y*0.6), abs(q.y-0.36)-0.36);
      col = mix(col, mix(vec3(0.28,0.17,0.12), sky, haze), cover(trunk)*near);
      for(int k=0;k<3;k++){ float fk = float(k);
        vec2 e = q - vec2(q.y*0.0 + 0.08 + 0.14*(mod(fk,2.0)-0.5) + fk*0.02, 0.5 + fk*0.17);
        float crown = length(e/vec2(0.3-0.06*fk, 0.1)) - 1.0 - 0.45*(noise(q*19.0+fk)-0.5);
        vec3 leaf = mix(vec3(0.07,0.2,0.15), vec3(0.2,0.42,0.24), smoothstep(-0.06,0.09, e.y + 0.05*noise(q*30.0)));
        col = mix(col, mix(leaf, sky, haze), cover(crown*0.1)*near);
      }
    }
  }
  float a = smoothstep(0.13, 0.22, p.x)*(1.0 - smoothstep(1.4, 1.49, p.x))*(1.0 - smoothstep(1.03, 1.13, p.y));
  gl_FragColor = vec4(col, a);
}`;
export function road() {
  const g = new THREE.PlaneGeometry(1.36, 0.86).translate(0.81, 0.73, 0);
  const material = new THREE.ShaderMaterial({ transparent: true, extensions: { derivatives: true }, fragmentShader: FRAG,
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    uniforms: { uDist: { value: 0 }, uCurve: { value: 0 }, uLane: { value: 0 }, uPh: { value: 0 } } });
  const m = new THREE.Mesh(g, material); m.name = 'road';
  return m;
}

const lacquer = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.12 });
const chrome = () => new THREE.MeshStandardMaterial({ color: 0xc6ccd4, roughness: 0.24, metalness: 0.55, emissive: 0x30343a });

export function car() {
  const g = new THREE.Group(); g.name = 'car';
  // bonnet: a crowned skin from the scuttle forward, rising a little so its top shows
  const N = 40, M = 12, pos = [], idx = [];
  for (let j = 0; j <= M; j++) { const k = j / M, z = -0.01 - 0.17 * k, half = 0.6 - 0.34 * k;
    for (let i = 0; i <= N; i++) { const s = i / N * 2 - 1;
      pos.push(VX + s * half, 0.47 + 0.085 * Math.sin(k * Math.PI / 2) - 0.085 * s * s * s * s - 0.02 * s * s + 0.022 * Math.exp(-((Math.abs(s) - 0.72) ** 2) / 0.012), z); } }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const skin = new THREE.BufferGeometry(); skin.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); skin.setIndex(idx); skin.computeVertexNormals();
  g.add(solid(1, lacquer(0xb3141c), 'bonnet', skin));
  // chrome: centre strip, mascot, windscreen frame, mirror, gear lever, dial rings
  const bright = [tube([[VX, 0.475, -0.005], [VX, 0.525, -0.07], [VX, 0.556, -0.175]], 0.006),
    new THREE.SphereGeometry(0.012, 16, 12).translate(VX, 0.568, -0.172),
    tube([[0.2, 0.4, 0.0], [0.215, 0.7, -0.03], [0.24, 0.93, -0.05], [0.3, 0.985, -0.05], [0.8, 1.0, -0.05], [1.34, 0.985, -0.05], [1.4, 0.93, -0.05], [1.425, 0.7, -0.03], [1.44, 0.4, 0]], 0.013),
    tube([[1.1, 0.995, -0.045], [1.1, 0.94, -0.02]], 0.007), new THREE.TorusGeometry(0.052, 0.009, 10, 36).scale(1.7, 1, 1).translate(1.1, 0.915, -0.015),
    tube([[0.345, 0.0, 0.25], [0.34, 0.1, 0.27], [0.335, 0.19, 0.29]], 0.012)];
  const dials = [[0.375, 0.335, 0.062], [1.11, 0.335, 0.078], [1.29, 0.32, 0.055]];
  for (const [x, y, r] of dials) bright.push(new THREE.TorusGeometry(r, 0.008, 10, 40).translate(x, y, 0.045));
  g.add(solid(1, chrome(), 'chrome', ...bright));
  g.add(solid(1, new THREE.MeshStandardMaterial({ color: 0x86aec6, roughness: 0.15, metalness: 0.3, emissive: 0x2a4a60 }), 'glass', new THREE.CircleGeometry(0.052, 32).scale(1.7, 1, 1).translate(1.1, 0.915, -0.013)));
  const face = [];
  for (const [x, y, r] of dials) { face.push([new THREE.CircleGeometry(r, 36).translate(x, y, 0.043), 0xf0e6cc]);
    for (let i = 0; i <= 8; i++) { const a = 3.93 - i / 8 * 4.71; face.push([rbox(0.004, r * 0.2, 0.002, 0.001).translate(0, r * 0.74, 0).rotateZ(a - Math.PI / 2).translate(x, y, 0.045), i > 6 ? 0xb3141c : 0x2a241e]); } }
  g.add(still(1, face, 'faces', { glow: 0.25 }));
  g.add(solid(1, mat.wood(1, 0x6a3a1e, { along: 'x' }), 'dash', rbox(1.34, 0.3, 0.06, 0.02).translate(0.8, 0.27, 0)));
  g.add(solid(1, new THREE.MeshStandardMaterial({ color: 0x2a1c1a, roughness: 0.55 }), 'pad', new THREE.CapsuleGeometry(0.03, 1.28, 8, 24).rotateZ(Math.PI / 2).translate(0.8, 0.425, 0.012), rbox(1.34, 0.06, 0.07, 0.015).translate(0.8, 0.1, 0)));
  const needles = dials.map(([x, y, r]) => { const n = still(1, [[rbox(0.008, r * 0.82, 0.004, 0.002).translate(0, r * 0.3, 0), 0xc4161c], [G.sphere(0.011, 0, 0, 0), 0x2a241e]], 'needle'); n.position.set(x, y, 0.052); g.add(n); return n; });
  // pink knitted cover on the gear knob
  const knit = [new THREE.SphereGeometry(0.042, 28, 20).scale(1, 1.05, 1)];
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; knit.push(new THREE.TorusGeometry(0.042 * Math.cos(a), 0.0045, 6, 32).rotateX(Math.PI / 2).translate(0, 0.044 * Math.sin(a), 0)); }
  knit.push(new THREE.SphereGeometry(0.014, 12, 10).translate(0, 0.052, 0));
  const knob = solid(1, new THREE.MeshStandardMaterial({ color: 0xf08bac, roughness: 0.95, emissive: 0x4a1828 }), 'knob', ...knit);
  knob.position.set(0.335, 0.215, 0.29); g.add(knob);
  return { group: g, needles, knob };
}

export function wheel() {
  const tilt = new THREE.Group(); tilt.name = 'wheel'; const spin = new THREE.Group(); spin.name = 'spin'; tilt.add(spin);
  spin.add(solid(1, mat.wood(1, 0xa4672f, { along: 'x' }), 'rim', new THREE.TorusGeometry(0.25, 0.019, 16, 96)));
  const metal = [new THREE.CylinderGeometry(0.047, 0.055, 0.03, 36).rotateX(Math.PI / 2)];
  for (const a of [0, Math.PI, -Math.PI / 2]) for (const s of [-1, 1]) metal.push(tube([[Math.cos(a) * 0.04 - Math.sin(a) * s * 0.022, Math.sin(a) * 0.04 + Math.cos(a) * s * 0.022, 0.004], [Math.cos(a) * 0.236 - Math.sin(a) * s * 0.006, Math.sin(a) * 0.236 + Math.cos(a) * s * 0.006, 0]], 0.0065));
  spin.add(solid(1, chrome(), 'spokes', ...metal));
  spin.add(solid(1, lacquer(0x1c1618), 'horn', new THREE.SphereGeometry(0.034, 24, 16).scale(1, 1, 0.45).translate(0, 0, 0.018)));
  return { group: tilt, spin };
}

export function dog() {
  const g = new THREE.Group(); g.name = 'dog';
  const tan = 0xc98a4a, cream = 0xf0e2c4, dark = 0x2a1c18;
  g.add(still(1, [[G.sphere(0.036, 0, 0.034, 0, 1.15, 0.95, 1), tan], [G.sphere(0.018, -0.025, 0.012, 0.028), cream], [G.sphere(0.018, 0.025, 0.012, 0.028), cream],
    [G.torus(0.027, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.063, 0.004), 0x2f8a6a]], 'dog-body'));
  const head = still(1, [[G.sphere(0.036, 0, 0.03, 0), tan], [G.sphere(0.019, 0, 0.018, 0.028, 1.15, 0.85, 1), cream], [G.sphere(0.008, 0, 0.026, 0.047), dark],
    [G.sphere(0.0062, -0.015, 0.04, 0.032), dark], [G.sphere(0.0062, 0.015, 0.04, 0.032), dark], [G.sphere(0.018, -0.037, 0.032, 0, 0.65, 1.5, 0.8), 0x7a4a2a], [G.sphere(0.018, 0.037, 0.032, 0, 0.65, 1.5, 0.8), 0x7a4a2a]], 'dog-head');
  head.position.set(0, 0.062, 0.006); g.add(head);
  return { group: g, head };
}

// 0.3 tall at distance 1, standing on y = 0, seen from behind
export function tractor() {
  const list = [], tyre = 0x1c1c20, paint = 0x2f7fc4;
  for (const s of [-1, 1]) {
    list.push([new THREE.TorusGeometry(0.062, 0.032, 14, 32).rotateY(Math.PI / 2).scale(1.3, 1, 1).translate(s * 0.105, 0.094, 0), tyre],
      [G.cyl(0.045, 0.045, 0.04, s * 0.105, 0.094, 0, 0, 0, Math.PI / 2), 0xe8c24a], [rbox(0.075, 0.022, 0.13, 0.01).translate(s * 0.108, 0.2, 0), paint], [G.sphere(0.012, s * 0.108, 0.19, 0.07), 0xd8241c]);
  }
  list.push([rbox(0.13, 0.085, 0.1, 0.02).translate(0, 0.115, -0.01), paint], [G.cyl(0.007, 0.007, 0.1, 0.05, 0.22, -0.05), 0x50545c],
    [G.sphere(0.042, 0, 0.215, 0, 1.1, 1.3, 0.8), 0xc8553a], [G.sphere(0.028, 0, 0.29, 0), 0xe0a882], [G.cyl(0.055, 0.058, 0.008, 0, 0.308, 0), 0xe6cd86], [G.dome(0.03, 0.028, 0, 0.31, 0), 0xe6cd86]);
  return still(1, list, 'tractor', { glow: 0.2 });
}

// cream leather driving gloves with open knuckles, painted onto a real hand; lace and pearls round the wrist
export function glove(h, i) {
  const m = h.mesh?.material; if (!m) return;
  const skinCompile = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    skinCompile(s);
    s.fragmentShader = s.fragmentShader.replace('hLine = lines();', `vec3 r = vRest; float th = step(0.15, r.x)*step(0.09, r.z);
      float cut = th > 0.5 ? 0.43 : 0.625 - 1.1*r.x*r.x;
      float leather = step(r.y, cut)*step(0.03, r.y);
      float hole = 0.0;
      if(r.z < 0.05) hole = max(max(step(length(r.xy - vec2(0.115,0.5)), 0.04), step(length(r.xy - vec2(0.0,0.515)), 0.043)),
        max(step(length(r.xy - vec2(-0.108,0.475)), 0.04), step(length(r.xy - vec2(-0.208,0.418)), 0.035)));
      leather *= 1.0 - hole;
      hLine = lines()*(1.0 - leather);`).replace('#include <roughnessmap_fragment>', `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82,0.69,0.45)*(0.93 + 0.14*n3(r*90.0)), leather);
      float seam = max(ln(r.y - cut + 0.02, 0.006), ln(r.y - 0.06, 0.006));
      if(r.z < 0.02) seam = max(seam, max(ln(r.x - 0.055 - (r.y-0.3)*0.1, 0.005), ln(r.x + 0.055 + (r.y-0.3)*0.15, 0.005))*step(0.13, r.y)*step(r.y, 0.4));
      diffuseColor.rgb *= 1.0 - 0.4*seam*leather;
      #include <roughnessmap_fragment>`);
  };
  m.customProgramCacheKey = () => 'gloved-hand';
  const inner = h.group.children[0], fore = inner.children.find((c) => c.isGroup);
  const lace = [], pearls = [];
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; lace.push(new THREE.SphereGeometry(0.028, 8, 6).scale(1, 0.6, 1).translate(Math.cos(a) * 0.182, -0.118, Math.sin(a) * 0.157)); }
  for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; pearls.push(new THREE.SphereGeometry(0.028, 12, 9).translate(Math.cos(a) * 0.168, -0.052, Math.sin(a) * 0.142)); }
  fore.add(solid(1, new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.9, emissive: 0x3a3830 }), `lace-${i}`, ...lace));
  if (i === 1) fore.add(solid(1, new THREE.MeshPhysicalMaterial({ color: 0xf4ece4, roughness: 0.2, clearcoat: 1, emissive: 0x4a4448 }), 'pearls', ...pearls));
}
