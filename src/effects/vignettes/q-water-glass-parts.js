// Props for コップ (w1050390): the tumbler, the water, the stream, the jug, the table's light and the window wall.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const H = 0.7, RT = 0.215, RB = 0.19, BASE = 0.085;      // tumbler: height, top / foot radius, thick bottom
export const radiusAt = y => RB + (RT - RB) * y / H;
const VERT = `varying vec3 vN, vV, vP; void main(){ vP = position; vN = normalize(normalMatrix*normal);
  vec4 m = modelViewMatrix*vec4(position,1.0); vV = -m.xyz; gl_Position = projectionMatrix*m; }`;
const shader = (frag, uniforms = {}, vert = VERT, extra = {}) => new THREE.ShaderMaterial({ vertexShader: vert,
  fragmentShader: frag, uniforms: { uK: { value: 1 }, uPh: { value: 0 }, ...uniforms }, transparent: true, depthWrite: false, ...extra });
const mesh = (geo, material, name, order) => { const m = new THREE.Mesh(geo, material); m.name = name; m.renderOrder = order; m.frustumCulled = false; return m; };

const GLASS = `varying vec3 vN, vV, vP; uniform float uK;
void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float a = atan(vP.x, vP.z);
  float s = smoothstep(0.11,0.0,abs(a+0.78)) + 0.6*smoothstep(0.05,0.0,abs(a+0.55)) + 0.7*smoothstep(0.08,0.0,abs(a-1.0));
  vec3 c = mix(vec3(0.80,0.90,0.96), vec3(0.16,0.31,0.45), smoothstep(0.25,0.8,f));
  c = mix(c, vec3(1.0), min(s,1.0));
  gl_FragColor = vec4(c, (0.07 + pow(f,2.0)*0.85 + s*0.6)*uK); }`;
export const glassMat = () => shader(GLASS, {}, VERT, { side: THREE.DoubleSide });

export function tumbler(u) {
  const g = new THREE.Group(); g.name = 'tumbler';
  const wall = new THREE.LatheGeometry([[RB - 0.012, 0.004], [RB, 0.02], [RT, H]].map(p => new THREE.Vector2(p[0] * u, p[1] * u)), 56);
  g.add(mesh(wall, glassMat(), 'glass-wall', 8));
  const foot = new THREE.MeshStandardMaterial({ color: 0x8fb9cf, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false });
  const f = solid(u, foot, 'glass-foot', G.lathe([[0.001, 0.004], [RB - 0.02, 0.004], [RB - 0.004, 0.02], [RB - 0.008, BASE - 0.012], [RB - 0.02, BASE], [0.001, BASE - 0.012]], 0, 0, 0)); f.renderOrder = 2; g.add(f);
  const edge = new THREE.MeshStandardMaterial({ color: 0xeaf7ff, roughness: 0.1, metalness: 0.2, emissive: 0x335566, transparent: true, opacity: 0.92 });
  const rim = solid(u, edge, 'glass-rim', new THREE.TorusGeometry(RT - 0.004, 0.009, 10, 64).rotateX(Math.PI / 2).translate(0, H, 0),
    new THREE.TorusGeometry(BASE * 0 + RB - 0.012, 0.006, 8, 56).rotateX(Math.PI / 2).translate(0, BASE, 0)); rim.renderOrder = 9; g.add(rim);
  return g;
}

// water in the glass: a body from the thick bottom to the level, and a rippling top
const BODY = `varying vec3 vN, vV, vP; uniform float uPh, uL;
void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float a = atan(vP.x, vP.z);
  float y = vP.y; float band = sin(a*5.0 + sin(y*19.0 + uPh*2.0)*1.3)*0.5+0.5;
  vec3 c = mix(vec3(0.55,0.80,0.93), vec3(0.14,0.43,0.66), smoothstep(0.15,0.9,f));
  c += vec3(0.20,0.22,0.20)*pow(band,5.0)*(1.0-f) + vec3(0.30)*smoothstep(0.12,0.0,abs(a-0.45))*(1.0-f);
  gl_FragColor = vec4(c, 0.40 + 0.34*f + 0.12*pow(band,5.0)); }`;
const TOPV = `uniform float uPh, uAmp; varying vec3 vN, vV, vP; void main(){ vec3 p = position; float r = length(p.xz);
  float k = 1.0 - smoothstep(0.7, 1.0, r/uAmp*0.0 + r*0.0);
  p.y += uAmp*(sin(r*120.0 - uPh*9.0)*0.6 + sin(p.x*55.0 + uPh*6.0)*0.4)*k; vP = p; vN = normal;
  vec4 m = modelViewMatrix*vec4(p,1.0); vV = -m.xyz; gl_Position = projectionMatrix*m; }`;
const TOP = `varying vec3 vP; uniform float uPh, uR, uAmp;
void main(){ float r = length(vP.xz)/uR; float w = sin(length(vP.xz)*120.0/uR*0.22 - uPh*9.0);
  vec3 c = mix(vec3(0.66,0.88,0.97), vec3(0.93,0.99,1.0), smoothstep(0.75,1.0,r));
  c += vec3(0.25)*max(w,0.0)*min(uAmp*60.0/uR,1.0);
  gl_FragColor = vec4(c, 0.55 + 0.4*smoothstep(0.82,1.0,r)); }`;
export function water(u) {
  const g = new THREE.Group(); g.name = 'water';
  const body = mesh(new THREE.CylinderGeometry(1, 1, 1, 56, 24, true).translate(0, 0.5, 0), shader(BODY, { uL: { value: 0 } }), 'water-body', 3);
  const disc = new THREE.RingGeometry(0.001, 1, 56, 10).rotateX(-Math.PI / 2);
  const top = mesh(disc, shader(TOP, { uAmp: { value: 0 }, uR: { value: 1 } }, TOPV, { side: THREE.DoubleSide }), 'water-top', 6);
  g.add(body, top);
  g.set = (level, amp, ph) => {
    g.visible = level > 0.004; const y = BASE + level, r = radiusAt(y) - 0.012;
    // the wall widens with the level: rebuild the taper with the scale of the top
    body.position.y = BASE * u; body.scale.set(r * u, Math.max(level, 0.001) * u, r * u);
    top.position.y = y * u; top.scale.set(r * u, u, r * u);
    body.material.uniforms.uPh.value = ph; top.material.uniforms.uPh.value = ph; top.material.uniforms.uAmp.value = amp;
  };
  return g;
}

// the pouring stream: a tube bent in the shader from the lip to the water
const SV = `uniform vec3 uA, uB; uniform float uPh, uU, uHead, uTail; varying vec3 vN, vV, vP; varying float vS;
void main(){ float s = position.y; vS = s; vec3 c = vec3(mix(uA.x, uB.x, 1.0-(1.0-s)*(1.0-s)), mix(uA.y, uB.y, s*(0.25+0.75*s)), mix(uA.z,uB.z,s));
  float r = uU*(0.044 - 0.018*s)*(1.0 + 0.22*sin(s*34.0 - uPh*14.0) + 0.1*sin(s*61.0 - uPh*23.0));
  float tw = s*7.0 - uPh*8.0; mat2 R = mat2(cos(tw), -sin(tw), sin(tw), cos(tw));
  vec2 q = R*position.xz; q.x *= 1.35; q.y *= 0.75; q = transpose(R)*q*0.35 + q*0.65;
  vec3 p = c + vec3(q.x*r, 0.0, q.y*r); p.x += uU*0.006*sin(s*18.0 - uPh*11.0)*s; vP = position;
  vN = normalize(normalMatrix*vec3(position.x,0.0,position.z)); vec4 m = modelViewMatrix*vec4(p,1.0); vV = -m.xyz; gl_Position = projectionMatrix*m; }`;
const SF = `uniform float uPh, uHead, uTail; varying vec3 vN, vV, vP; varying float vS;
void main(){ if (vS > uHead || vS < uTail) discard; float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float g = pow(max(sin(atan(vP.x,vP.z)*2.0 + vS*26.0 - uPh*16.0),0.0),6.0);
  vec3 c = mix(vec3(0.62,0.86,0.97), vec3(0.12,0.42,0.68), smoothstep(0.3,0.9,f)) + g*0.45;
  gl_FragColor = vec4(c, 0.62 + 0.3*f); }`;
export function stream(u) {
  const m = mesh(new THREE.CylinderGeometry(1, 1, 1, 14, 48, true).translate(0, 0.5, 0),
    shader(SF, { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uU: { value: u }, uHead: { value: 0 }, uTail: { value: 0 } }, SV), 'stream', 5);
  return m;
}

// a clear jug; its origin is the lip, the body hangs to the right
export const HANDLE = [0.315, -0.16];
export function jug(u) {
  const g = new THREE.Group(); g.name = 'jug'; const cx = 0.14, cy = -0.34;
  const v = a => new THREE.Vector2(a[0] * u, a[1] * u);
  const body = new THREE.LatheGeometry([[0.001, 0], [0.11, 0.004], [0.128, 0.03], [0.136, 0.11], [0.12, 0.21], [0.104, 0.27], [0.112, 0.33], [0.124, 0.345]].map(v), 48);
  const bp = body.attributes.position;       // pull the lip out into a spout on the left
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), a = Math.atan2(z, -x);
    const k = Math.max(0, (y / u - 0.27) / 0.075) * Math.exp(-a * a * 7); bp.setXYZ(i, x - k * 0.035 * u, y + k * 0.004 * u, z); }
  body.computeVertexNormals(); body.translate(cx * u, cy * u, 0);
  const shell = mesh(body, glassMat(), 'jug-glass', 11); g.add(shell);
  const inner = mesh(new THREE.LatheGeometry([[0.001, 0.015], [0.105, 0.02], [0.126, 0.11], [0.11, 0.21], [0.094, 0.27], [0.11, 0.335]].map(v), 40).translate(cx * u, cy * u, 0),
    shader(`uniform float uA, uL, uK; varying vec3 vN, vV, vP; void main(){ float h = vP.x*sin(uA) + vP.y*cos(uA); if (h > uL) discard;
      float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); vec3 c = mix(vec3(0.55,0.80,0.94), vec3(0.14,0.42,0.66), f);
      c += vec3(0.35)*smoothstep(0.012,0.0,(uL-h)/${u.toFixed(5)}); gl_FragColor = vec4(c, (0.5+0.3*f)*uK); }`,
    { uA: { value: 0 }, uL: { value: 0 } }, VERT, { side: THREE.DoubleSide }), 'jug-water', 10); g.add(inner);
  const rimM = new THREE.MeshStandardMaterial({ color: 0xdff2fc, roughness: 0.1, metalness: 0.2, emissive: 0x2a4a5c, transparent: true, opacity: 0.9 });
  const hx = HANDLE[0];
  const curve = new THREE.CatmullRomCurve3([[0.245, -0.055, 0], [hx - 0.005, -0.06, 0], [hx, -0.16, 0], [hx - 0.01, -0.25, 0], [0.26, -0.27, 0]].map(p => new THREE.Vector3(...p)));
  const handle = solid(u, rimM, 'jug-handle', new THREE.TubeGeometry(curve, 32, 0.019, 12),
    new THREE.TorusGeometry(0.123, 0.006, 8, 48).rotateX(Math.PI / 2).translate(cx + 0.004, cy + 0.345, 0),
    new THREE.TorusGeometry(0.118, 0.008, 8, 48).rotateX(Math.PI / 2).translate(cx, cy + 0.012, 0));
  g.add(handle);
  g.set = (angle, level, k) => { inner.material.uniforms.uA.value = angle; inner.material.uniforms.uL.value = level * u; inner.material.uniforms.uK.value = k;
    shell.material.uniforms.uK.value = k; rimM.opacity = 0.9 * k; };
  return g;
}

export function iceCube(u) {
  const m = new THREE.MeshStandardMaterial({ color: 0xe6f6ff, roughness: 0.12, metalness: 0.1, emissive: 0x46687c, transparent: true, opacity: 0.72, depthWrite: false });
  const c = solid(u, m, 'ice', rbox(0.135, 0.13, 0.13, 0.028)); c.renderOrder = 4;
  const core = new THREE.Mesh(rbox(0.06, 0.055, 0.055, 0.018).scale(u, u, u), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }));
  core.name = 'ice-core'; core.renderOrder = 4; c.add(core); return c;
}

// the light the glass throws on the table: bright curved lines, dancing when the water moves
export function caustic(u, w, d) {
  const m = mesh(new THREE.PlaneGeometry(w * u, d * u).rotateX(-Math.PI / 2), shader(`uniform float uPh, uK, uW; varying vec2 v;
  void main(){ vec2 p = (v-0.5)*2.0; float r = length(p); float e = smoothstep(1.0,0.55,r);
    vec2 q = p*4.0; q += uW*0.55*vec2(sin(q.y*1.7+uPh*5.0), cos(q.x*1.9-uPh*4.0));
    float arc = smoothstep(0.16,0.0,abs(length(p-vec2(-0.55,0.0))-0.95));
    float net = pow(1.0-abs(sin(q.x+sin(q.y))*sin(q.y*1.3+sin(q.x*1.2))), 7.0);
    float a = e*(0.22 + arc*0.75 + net*(0.12+0.6*uW)) ;
    gl_FragColor = vec4(vec3(1.0,0.97,0.86), a*uK); }`, { uW: { value: 0 } },
  'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }', { blending: THREE.AdditiveBlending }), 'caustic', 1);
  return m;
}

// pale wall with a window, its own edges fading into the sky behind
export function windowWall(u) {
  const g = new THREE.Group(); g.name = 'wall';
  const wall = mesh(new THREE.PlaneGeometry(1.6 * u, 1.5 * u), shader(`varying vec2 v; void main(){
    vec2 q = (v - vec2(0.5,0.3))*vec2(2.1,1.5); float e = 1.0 - smoothstep(0.45,1.03, pow(pow(abs(q.x),3.0)+pow(abs(q.y),3.0)+0.0001,0.3333));
    e *= smoothstep(0.0,0.14,v.x);
    vec3 c = mix(vec3(0.62,0.69,0.76), vec3(0.83,0.86,0.87), smoothstep(0.1,0.9,v.y + (0.5-v.x)*0.4));
    float s = smoothstep(0.02,0.0,abs(fract((v.x*0.9+v.y*0.55)*2.6)-0.5)-0.22)*smoothstep(0.55,0.2,v.x);
    gl_FragColor = vec4(c + s*0.09, e); }`, {}, 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }'), 'plaster', -3);
  wall.position.set(-0.08 * u, 0.55 * u, 0); g.add(wall);
  const frame = solid(u, mat.lacquer(0xf4f5f2), 'window-frame',
    ...[-0.25, 0, 0.25].map(x => rbox(0.028, 0.66, 0.03, 0.008).translate(x, 0, 0)),
    ...[-0.32, 0.05, 0.32].map(y => rbox(0.53, 0.028, 0.03, 0.008).translate(0, y, 0)), rbox(0.6, 0.04, 0.08, 0.012).translate(0, -0.35, 0.02));
  const pane = mesh(new THREE.PlaneGeometry(0.5 * u, 0.64 * u), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec2 v; void main(){ vec3 c = mix(vec3(0.80,0.90,0.96), vec3(0.50,0.72,0.92), v.y);
      float leaf = smoothstep(0.02,-0.02, v.y - 0.22 - 0.07*sin(v.x*17.0) - 0.04*sin(v.x*41.0)); c = mix(c, vec3(0.52,0.68,0.62), leaf);
      gl_FragColor = vec4(c,1.0); }` }), 'window-sky', -2);
  pane.position.z = -0.012 * u; frame.position.z = 0.0; const win = new THREE.Group(); win.name = 'window'; win.add(pane, frame);
  win.position.set(0.2 * u, 0.66 * u, 0.02 * u); g.add(win);
  return g;
}
