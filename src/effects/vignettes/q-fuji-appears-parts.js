// Props for 見える: the view outside (one painted pane with fog), the inn's window, tatami, tea bowl and cat.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const FRAG = `
varying vec2 vUv; uniform float uT, uLevel, uVeil, uNew, uTip, uGold;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return 0.55*noise(p)+0.3*noise(p*2.1+7.0)+0.15*noise(p*4.3+3.0); }
const float H = 0.265;
float aa;
float under(float y, float edge){ return 1.0 - smoothstep(edge - aa, edge + aa, y); }
float firs(vec2 q){ float m = 0.0;
  for(int r=0;r<2;r++){ float w = r==0 ? 0.034 : 0.047; float x = q.x + float(r)*0.017; float c = floor(x/w);
    for(int j=-1;j<=1;j++){ float id = c + float(j); float cx = (id+0.3+0.4*hash(vec2(id,float(r))))*w;
      float hh = (0.022+0.036*hash(vec2(id,3.0+float(r))))*(0.55+0.75*smoothstep(0.08,0.42,abs(q.x)));
      float t = (q.y-H)/hh; if(t<0.0||t>1.0) continue;
      float half_ = 0.017*(1.0-t)*(0.7+0.5*fract(-t*4.0));
      m = max(m, 1.0 - smoothstep(half_-aa, half_+aa, abs(x-cx))); } }
  return max(m, under(q.y, H+0.007)*step(H-0.001,q.y)); }
vec3 land(vec2 q){
  float y = q.y - H;
  vec3 sky = mix(vec3(0.99,0.76,0.66), vec3(0.36,0.47,0.74), smoothstep(0.0,0.5,y));
  sky = mix(sky, mix(vec3(1.0,0.86,0.62), vec3(0.34,0.56,0.86), smoothstep(0.0,0.45,y)), uGold);
  float cl = smoothstep(0.62,0.8,fbm(vec2(q.x*3.0, q.y*22.0)))*smoothstep(0.05,0.2,y)*(1.0-smoothstep(0.3,0.45,y));
  vec3 col = mix(sky, vec3(1.0,0.83,0.78), cl*0.6);
  float dx = q.x; float d = max(abs(dx)-0.055, 0.0)/0.45;
  float top = 0.455 * pow(max(1.0-d,0.0), 1.75) + 0.004*noise(vec2(dx*70.0,1.0));
  if(abs(dx)<0.07) top -= 0.008*abs(sin(dx*95.0))*(1.0-smoothstep(0.045,0.07,abs(dx)));
  float inM = under(y, top);
  float ang = atan(dx, 0.56 - y);
  float ridge = noise(vec2(ang*26.0, y*5.0));
  float shade = smoothstep(-0.03,0.05, dx + (noise(vec2(y*22.0,4.0))-0.5)*0.07 - (0.45-y)*0.12);
  vec3 flank = mix(vec3(0.27,0.40,0.66), vec3(0.14,0.22,0.45), shade);
  flank *= 0.9 + 0.22*ridge;
  flank = mix(flank, mix(vec3(0.62,0.55,0.68), vec3(0.45,0.56,0.72), uGold), (1.0-smoothstep(0.0,0.17,y))*0.55);
  float line = 0.325 - 0.11*pow(noise(vec2(ang*15.0+2.0,0.5)),2.2) - 0.05*pow(noise(vec2(ang*37.0,3.0)),3.0) - 0.025*noise(vec2(dx*60.0,y*40.0));
  float snow = smoothstep(line-aa*1.5, line+aa*1.5, y);
  vec3 lit = mix(vec3(1.0,0.73,0.75), vec3(1.0,0.83,0.40), uGold);
  vec3 dim = mix(vec3(0.66,0.56,0.80), vec3(0.72,0.66,0.86), uGold);
  vec3 sn = mix(lit, dim, shade*0.85) * (0.93 + 0.12*ridge);
  sn = mix(sn, vec3(1.0,0.96,0.86), (1.0-shade)*smoothstep(0.36,0.46,y)*0.45);
  col = mix(col, mix(flank, sn, snow), inM);
  col = mix(col, vec3(0.055,0.12,0.15), firs(q));
  return col;
}
void main(){
  vec2 p = vec2((vUv.x-0.5)*1.24, vUv.y*0.92-0.03);
  aa = fwidth(p.y)*0.8;
  float ph = uT*0.6283185;
  vec3 col;
  if(p.y >= H) col = land(p);
  else {
    float dep = H - p.y;
    float rip = sin(p.y*300.0/(1.0+dep*3.0) + ph*4.0 + noise(vec2(p.x*14.0,p.y*40.0))*4.0);
    vec2 q = vec2(p.x + rip*0.008*dep*(1.0+dep*4.0), H + dep*1.04);
    col = land(q)*vec3(0.72,0.79,0.90) + vec3(0.0,0.012,0.03);
    float st = smoothstep(0.72,0.92, noise(vec2(p.x*7.0 + sin(ph)*0.35, p.y*130.0)));
    col = mix(col, vec3(0.93,0.86,0.86), st*0.3);
  }
  // reeds at the near shore
  float reed = 0.0, head = 0.0;
  for(int i=0;i<22;i++){ float fi = float(i);
    float cx = i<12 ? -0.45 + 0.24*hash(vec2(fi,1.0)) : 0.17 + 0.17*hash(vec2(fi,1.0));
    float len = 0.11 + 0.14*hash(vec2(fi,2.0));
    float t = p.y/len; if(t<0.0||t>1.0) continue;
    float x = cx + (hash(vec2(fi,4.0))-0.5)*0.07*t*t + sin(ph*2.0+fi)*0.012*t*t;
    float w = 0.0052*(1.0-t*t)+0.0008;
    reed = max(reed, 1.0 - smoothstep(w-aa, w+aa, abs(p.x-x)));
    if(mod(fi,4.0)<0.5){ vec2 e = vec2((p.x-x)/0.0085, (p.y-len*0.92)/0.024); head = max(head, 1.0-smoothstep(0.85,1.1,length(e))); }
  }
  col = mix(col, vec3(0.10,0.16,0.10), reed);
  col = mix(col, vec3(0.24,0.13,0.08), head);
  // a low breath of mist on the far shore, always
  float band = exp(-pow((p.y-H-0.004)/0.014,2.0))*smoothstep(0.35,0.75,fbm(vec2(p.x*4.0+sin(ph)*0.5,p.y*20.0)));
  col = mix(col, vec3(0.92,0.90,0.93), band*0.55);
  // the fog
  vec2 drift = vec2(sin(ph), cos(ph))*0.35;
  float n = fbm(vec2(p.x*4.0, p.y*11.0) + drift) - 0.5;
  float n2 = fbm(vec2(p.x*2.2, p.y*7.0) - drift*1.3 + 5.0) - 0.5;
  float above = smoothstep(uLevel-0.05, uLevel+0.05, p.y + n*0.09);
  float side = smoothstep(uVeil-0.09, uVeil+0.09, p.x + n*0.22 + (p.y-0.4)*0.25);
  vec2 e = vec2(p.x/0.23, (p.y-H-0.40)/0.115);
  float hole = uTip * (1.0 - smoothstep(0.5, 1.3, length(e) + n*1.8 + n2*0.8));
  float F = above*side*(1.0-hole);
  float F2 = smoothstep(uNew-0.13, uNew+0.13, p.x + n2*0.24);
  float a = max(F, F2);
  vec3 fog = vec3(0.855,0.865,0.89) + n*0.10 + n2*0.07;
  fog = mix(fog, vec3(0.93,0.88,0.87), smoothstep(0.2,0.8,p.y)*0.5);
  col = mix(col, fog, a);
  gl_FragColor = vec4(col, 1.0);
}`;

export function view(u) {
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, extensions: { derivatives: true },
    uniforms: { uT: { value: 0 }, uLevel: { value: -0.2 }, uVeil: { value: -1 }, uNew: { value: 1 }, uTip: { value: 0 }, uGold: { value: 0 } } });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.24 * u, 0.92 * u), material); mesh.name = 'view';
  return mesh;
}

const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r).translate(x, y, z);

// the window wall: all in plan units about the point (0.82, 0, 0)
export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const dark = mat.wood(u, 0x4a2c1a, { along: 'y' }), rail = mat.wood(u, 0x583520, { along: 'x' });
  g.add(solid(u, dark, 'posts', box(0.11, 1.17, 0.07, -0.62, 0.585, 0.02), box(0.11, 1.17, 0.07, 0.62, 0.585, 0.02),
    box(0.07, 0.19, 0.02, -0.35, 0.14, 0.012), box(0.07, 0.19, 0.02, 0.35, 0.14, 0.012)));
  g.add(solid(u, rail, 'beams', box(1.36, 0.09, 0.085, 0, 1.11, 0.025), box(1.14, 0.028, 0.05, 0, 1.053, 0.012),
    box(1.14, 0.025, 0.055, 0, 0.078, 0.03)));
  g.add(solid(u, mat.wood(u, 0x2f1c12, { along: 'x' }), 'panel', box(1.16, 0.2, 0.02, 0, 0.14, -0.004)));
  const sill = solid(u, mat.wood(u, 0x7a4c2a, { along: 'x' }), 'sill', box(1.32, 0.038, 0.17, 0, 0, 0, 0.01));
  sill.position.set(0, 0.228 * u, 0.07 * u); sill.rotation.x = 0.16; g.add(sill);
  // the shoji screens, slid back to the sides
  const paper = [], lattice = [];
  for (const s of [-1, 1]) {
    paper.push(box(0.075, 0.79, 0.008, s * 0.528, 0.655, 0.004, 0.002));
    for (let i = 0; i < 7; i++) lattice.push(box(0.08, 0.008, 0.008, s * 0.528, 0.29 + i * 0.122, 0.012, 0.002));
    for (const dx of [-0.038, 0, 0.038]) lattice.push(box(dx ? 0.012 : 0.006, 0.8, 0.01, s * 0.528 + dx, 0.655, 0.012, 0.002));
  }
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xb9a78a, roughness: 0.9, emissive: 0x2a2218 }), 'paper', ...paper));
  g.add(solid(u, dark, 'lattice', ...lattice));
  // tatami, leaning a little toward the viewer
  const floor = new THREE.Group(); floor.name = 'floor'; floor.position.set(0, 0.033 * u, 0.215 * u); floor.rotation.x = 0.17; g.add(floor);
  floor.add(solid(u, mat.cloth(u, 0x8f8a52), 'mats', box(1.34, 0.02, 0.37, 0, -0.01, 0, 0.005)));
  const edge = [];
  for (const x of [-0.66, -0.17, 0.33, 0.66]) edge.push(box(0.022, 0.006, 0.37, x, 0.002, 0, 0.002));
  floor.add(solid(u, mat.cloth(u, 0x1d2230), 'borders', ...edge));
  return g;
}

export function bowl(u) {
  const g = new THREE.Group(); g.name = 'bowl';
  const prof = [[0.001, 0.006], [0.028, 0.006], [0.028, 0], [0.036, 0], [0.038, 0.01], [0.054, 0.022], [0.062, 0.045], [0.062, 0.072],
    [0.058, 0.075], [0.054, 0.07], [0.052, 0.045], [0.04, 0.024], [0.001, 0.018]].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(solid(u, new THREE.MeshPhysicalMaterial({ color: 0x8a3b2a, roughness: 0.35, clearcoat: 0.7 }), 'clay', new THREE.LatheGeometry(prof, 40)));
  g.add(still(u, [[G.cyl(0.053, 0.053, 0.004, 0, 0.06, 0), 0x86a13a], [G.torus(0.06, 0.0035, Math.PI * 2, 0, 0.073, 0).rotateX(0), 0xd9c9a8]].slice(0, 1), 'tea'));
  return g;
}

const FUR = 0x8b9099, DARK = 0x555a66, PALE = 0xd8d8da, PINK = 0xd98f93;
const ell = (r, x, y, z, sx, sy, sz) => new THREE.SphereGeometry(r, 24, 18).scale(sx, sy, sz).translate(x, y, z);
export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat';
  const body = [[ell(0.064, 0, 0.056, 0, 1.4, 0.9, 1), FUR], [ell(0.062, 0.045, 0.058, -0.004, 1.05, 1, 1.02), FUR],
    [ell(0.047, -0.055, 0.047, 0.008, 1, 1, 1), FUR], [ell(0.018, -0.1, 0.015, 0.045, 1.7, 0.85, 1), PALE], [ell(0.018, -0.07, 0.015, 0.062, 1.7, 0.85, 1), PALE],
    [tube([[0.1, 0.045, -0.01], [0.115, 0.02, 0.04], [0.065, 0.017, 0.07], [0.0, 0.016, 0.078], [-0.04, 0.016, 0.078]], 0.017), DARK],
    [ell(0.017, -0.04, 0.016, 0.078, 1, 1, 1), DARK]];
  for (const [x, r] of [[0.005, 0.0585], [0.04, 0.064], [0.076, 0.053]]) body.push([G.torus(r, 0.0055, 2.2, 0, 0, 0, 2.67 - Math.PI / 2 + 0.47).rotateY(Math.PI / 2).translate(x, 0.056, 0), DARK]);
  g.add(still(u, body, 'body'));
  const head = new THREE.Group(); head.name = 'head'; g.add(head);
  const h = [[ell(0.046, 0, 0, 0, 1.12, 0.94, 1), FUR], [ell(0.03, 0, -0.035, -0.014, 1, 1.2, 1), FUR],
    [ell(0.017, -0.012, -0.014, 0.037, 1.1, 0.85, 0.85), PALE], [ell(0.017, 0.012, -0.014, 0.037, 1.1, 0.85, 0.85), PALE], [ell(0.0055, 0, -0.004, 0.052, 1.2, 0.8, 0.8), PINK]];
  for (const s of [-1, 1]) {
    h.push([G.cyl(0.003, 0.022, 0.042, 0, 0, 0).scale(1, 1, 0.6).rotateZ(-s * 0.42).translate(s * 0.033, 0.047, -0.002), FUR]);
    h.push([G.cyl(0.001, 0.012, 0.028, 0, 0, 0).scale(1, 1, 0.5).rotateZ(-s * 0.42).translate(s * 0.032, 0.045, 0.01), PINK]);
    for (const dy of [-0.01, -0.02]) h.push([tube([[s * 0.022, -0.014, 0.046], [s * 0.066, dy, 0.035]], 0.0011), PALE]);
  }
  h.push([ell(0.012, 0, 0.033, 0.03, 0.5, 1, 0.7), DARK]);
  head.add(still(u, h, 'skull'));
  const shut = [], open = [];
  for (const s of [-1, 1]) {
    shut.push([tube([[s * 0.009, 0.008, 0.045], [s * 0.019, 0.002, 0.047], [s * 0.031, 0.008, 0.039]], 0.0024), 0x1c1d22]);
    open.push([ell(0.0105, s * 0.019, 0.007, 0.0385, 1, 1, 0.7), 0xd8d050], [ell(0.0045, s * 0.019, 0.007, 0.0462, 0.7, 1.7, 0.6), 0x15161a]);
  }
  const eyesShut = still(u, shut, 'shut'), eyesOpen = still(u, open, 'open', { glow: 0.3 }); head.add(eyesShut, eyesOpen);
  return { group: g, head, eyesShut, eyesOpen };
}
