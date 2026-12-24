// Props for 出発: the old passenger ship, the stone quay, the evening water, paper ribbons and small figures.
// Everything here is in plan units (the scene scales the whole group by u).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, tube } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// a lofted hull: stern at -x, raked stem at +x, waterline at y = 0
function loft(yLo, yHi, fat = 1) {
  const N = 56, M = 9, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, x = -0.42 + 0.84 * s;
    const beam = 0.092 * fat * Math.pow(Math.sin(Math.PI / 2 * clamp((1 - s) / 0.34, 0, 1)), 0.8) * (0.45 + 0.55 * Math.pow(step(0, 0.14, s), 0.5)) + 0.0015;
    const sheer = 0.035 * Math.pow(Math.abs(s - 0.45) / 0.55, 2.2);
    for (let j = 0; j <= M * 2; j++) {
      const k = Math.abs(j - M) / M, y = yLo(sheer) + (yHi(sheer) - yLo(sheer)) * k;
      const side = j < M ? -1 : 1, round = step(-0.045, 0.06, y) * 0.28 + 0.72;
      const rake = step(0.6, 1, s) * (y - 0.12) * 0.42 + (1 - step(0, 0.25, s)) * (0.11 - y) * 0.3;
      pos.push(x + rake, y, side * beam * round * (k < 0.001 ? 0.3 : 1));
    }
  }
  const W = M * 2 + 1;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M * 2; j++) { const a = i * W + j, b = a + W; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const a = i * W, b = a + W, c = a + W - 1, d = b + W - 1; idx.push(a, c, b, b, c, d);   // deck
  }
  for (let j = 0; j < M; j++) { const a = j, b = W - 1 - j; idx.push(a, a + 1, b, a + 1, b - 1, b); }   // stern end
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const flat = g.toNonIndexed(); flat.computeVertexNormals(); g.computeVertexNormals(); return g;
}
const beamAt = (x) => { const s = (x + 0.42) / 0.84; return 0.092 * Math.pow(Math.sin(Math.PI / 2 * clamp((1 - s) / 0.34, 0, 1)), 0.8) * (0.45 + 0.55 * Math.pow(step(0, 0.14, s), 0.5)); };

export function ship() {
  const g = new THREE.Group(); g.name = 'ship';
  const paint = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide, ...extra });
  g.add(solid(1, paint(0x14161d), 'hull', loft(() => 0.016, (s) => 0.158 + s)));
  g.add(solid(1, paint(0x8e2a20), 'boot', loft(() => -0.03, () => 0.017, 1.004)));
  g.add(solid(1, paint(0xf1ece0, { emissive: 0x2a241a }), 'strake', loft((s) => 0.156 + s, (s) => 0.178 + s, 1.018)));
  const white = [], trim = [], glow = [], rail = [];
  const deck = (w, h, d, x, y) => { white.push(rbox(w, h, d, 0.016).translate(x, y + h / 2, 0)); trim.push(rbox(w + 0.026, 0.008, d + 0.016, 0.003).translate(x, y + h + 0.003, 0)); };
  deck(0.5, 0.072, 0.13, -0.06, 0.168);
  deck(0.34, 0.06, 0.104, -0.04, 0.245);
  deck(0.1, 0.048, 0.092, 0.08, 0.31);
  for (let i = 0; i < 13; i++) glow.push(new THREE.CircleGeometry(0.0115, 16).translate(-0.28 + i * 0.037, 0.205, 0.0662));
  for (let i = 0; i < 9; i++) glow.push(rbox(0.018, 0.022, 0.003, 0.006).translate(-0.18 + i * 0.035, 0.277, 0.0525));
  for (let i = 0; i < 4; i++) glow.push(rbox(0.017, 0.018, 0.003, 0.003).translate(0.047 + i * 0.022, 0.338, 0.0465));
  const rims = [];
  for (const [y, n, x0, dx] of [[0.118, 17, -0.33, 0.038], [0.068, 15, -0.29, 0.04]]) for (let i = 0; i < n; i++) {
    const x = x0 + i * dx, round = step(-0.045, 0.06, y) * 0.28 + 0.72, z = beamAt(x) * round + 0.0022;
    const turn = Math.atan2(beamAt(x - 0.01) - beamAt(x + 0.01), 0.02) * round;
    glow.push(new THREE.CircleGeometry(0.0095, 14).rotateY(turn).translate(x, y, z));
    rims.push(new THREE.TorusGeometry(0.0108, 0.0024, 6, 16).rotateY(turn).translate(x, y, z));
  }
  g.add(solid(1, paint(0xeee8da, { emissive: 0x25201a }), 'houses', ...white));
  g.add(solid(1, paint(0x6a4a30), 'trim', ...trim));
  g.add(solid(1, new THREE.MeshBasicMaterial({ color: 0xffd47a }), 'windows', ...glow));
  g.add(solid(1, paint(0x9a7b45), 'rims', ...rims));
  for (const [x0, x1, y, z] of [[-0.39, 0.3, 0.178, 0], [-0.3, 0.18, 0.248, 0.07], [-0.2, 0.13, 0.31, 0.056]]) {
    const at = (x) => z || beamAt(x), line = [];
    for (let i = 0; i <= 14; i++) { const x = x0 + (x1 - x0) * i / 14; line.push([x, y + 0.028 + (z ? 0 : 0.035 * Math.pow(Math.abs((x + 0.42) / 0.84 - 0.45) / 0.55, 2.2)), at(x)]); rail.push(G.cyl(0.0017, 0.0017, 0.028, x, line[i][1] - 0.014, at(x))); }
    rail.push(tube(line, 0.0026));
  }
  for (const [x, h, y] of [[-0.3, 0.27, 0.17], [0.27, 0.34, 0.17]]) rail.push(G.cyl(0.003, 0.006, h, x, y + h / 2, 0), G.cyl(0.002, 0.002, 0.07, x, y + h * 0.82, 0, 0, 0, Math.PI / 2));
  g.add(solid(1, paint(0xcfc4ae), 'rails', ...rail));
  const funnel = new THREE.Group(); funnel.name = 'funnel'; funnel.position.set(-0.085, 0.3, 0); funnel.rotation.z = 0.14; g.add(funnel);
  funnel.add(solid(1, paint(0xc23525, { emissive: 0x2a0804 }), 'red', new THREE.CylinderGeometry(0.043, 0.048, 0.13, 32).scale(1.15, 1, 0.85).translate(0, 0.063, 0)));
  funnel.add(solid(1, paint(0x15151a), 'cap', new THREE.CylinderGeometry(0.0445, 0.044, 0.036, 32).scale(1.15, 1, 0.85).translate(0, 0.144, 0)));
  funnel.add(solid(1, paint(0xf1ece0), 'band', new THREE.CylinderGeometry(0.0455, 0.046, 0.012, 32).scale(1.15, 1, 0.85).translate(0, 0.104, 0)));
  return g;
}

// all the bodies of a group of people in one mesh, all their arms in one instanced one
export function crowd(spots, coats, hairs, size) {
  const list = [];
  spots.forEach((p, i) => {
    const coat = coats[i % coats.length], hair = hairs[i % hairs.length];
    for (const [g, c] of [[G.lathe([[0.001, 0.028], [0.022, 0.03], [0.019, 0.055], [0.015, 0.078], [0.008, 0.088], [0.001, 0.09]]), coat],
      [G.capsule(0.0065, 0.026, -0.009, 0.018, 0), 0x2a2630], [G.capsule(0.0065, 0.026, 0.009, 0.018, 0), 0x2a2630],
      [G.sphere(0.0155, 0, 0.104, 0), 0xe6b08c], [G.sphere(0.0162, 0, 0.109, -0.004), hair]]) list.push([g.scale(size, size, size).translate(...p), c]);
  });
  const group = new THREE.Group(); group.name = 'people'; group.add(still(1, list, 'bodies'));
  const arms = many([[G.capsule(0.0062, 0.036, 0, 0.022, 0), 0x6b4652], [G.sphere(0.008, 0, 0.047, 0), 0xf0bc96]], spots.length * 2, 0.7);
  arms.name = 'arms'; group.add(arms);
  return { group, arms, wave(i, left, right) {
    const p = spots[i];
    arms.set(i * 2, p[0] - 0.016 * size, p[1] + 0.079 * size, p[2] + 0.004, size, left);
    arms.set(i * 2 + 1, p[0] + 0.016 * size, p[1] + 0.079 * size, p[2] + 0.004, size, right);
  } };
}

export function quay() {
  const g = new THREE.Group(); g.name = 'quay';
  const blocks = [], light = [];
  for (let r = 0; r < 3; r++) for (let i = -1; i < 4; i++) {
    const x0 = Math.max(0.13, 0.13 + i * 0.11 + (r % 2) * 0.055), x1 = Math.min(0.4, 0.13 + (i + 1) * 0.11 + (r % 2) * 0.055);
    if (x1 - x0 > 0.02) blocks.push(rbox(x1 - x0 - 0.004, 0.043, 0.29, 0.008).translate((x0 + x1) / 2, 0.022 + r * 0.045, 0.15));
  }
  for (let i = 0; i < 3; i++) light.push(rbox(0.092, 0.02, 0.31, 0.007).translate(0.176 + i * 0.094, 0.142, 0.15));
  g.add(solid(1, mat.stone(1, 0x75695c), 'wall', ...blocks), solid(1, mat.stone(1, 0xa4937c), 'coping', ...light));
  g.add(still(1, [[G.lathe([[0.001, 0], [0.022, 0], [0.015, 0.012], [0.013, 0.03], [0.022, 0.04], [0.018, 0.05], [0.001, 0.052]], 0.37, 0.15, 0.2), 0x26242a]], 'bollard'));
  return g;
}

export function gangway() {
  const list = [[rbox(0.17, 0.012, 0.05, 0.003), 0x8a6a45]];
  for (let i = 0; i < 5; i++) list.push([G.cyl(0.0022, 0.0022, 0.04, -0.075 + i * 0.0375, 0.022, 0.022), 0xd8cdb4]);
  list.push([G.cyl(0.003, 0.003, 0.165, 0, 0.042, 0.022, 0, 0, Math.PI / 2), 0xd8cdb4]);
  return still(1, list, 'gangway');
}

// ribbons and the mooring rope: one instanced strip from a to b with sag and flutter, all bent in the shader
export function ribbons(n) {
  const S = 22, base = new THREE.PlaneGeometry(1, 1, S, 1), g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.attributes.position); g.instanceCount = n;
  const make = (name, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const A = make('ia', 3), B = make('ib', 3), C = make('ic', 3), P = make('ip', 4);
  const material = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { uPh: { value: 0 }, uK: { value: 1 } },
    vertexShader: `attribute vec3 ia, ib, ic; attribute vec4 ip; uniform float uPh; varying vec3 vC; varying float vS;
      vec3 at(float s){ vec3 p = mix(ia, ib, s); p.y -= ip.x*4.0*s*(1.0-s);
        float w = mix(sin(s*3.14159), s, ip.z);
        p.y += ip.y*w*sin(s*13.0 - uPh*9.0 + ip.w); p.z += ip.y*w*0.7*cos(s*9.0 - uPh*6.0 + ip.w);
        p.y = max(p.y, 0.035); return p; }
      void main(){ float s = position.x + 0.5; vec3 p = at(s), q = at(s + 0.02);
        vec2 t = normalize(q.xy - p.xy + vec2(1e-5, 0.0)); float wide = length(ic) > 0.0 ? ic.x : 0.0;
        float width = floor(ip.w/10.0) > 0.5 ? 0.012 : 0.0072; if(ic.x < 0.0) width = 0.0;
        p.xy += vec2(-t.y, t.x)*position.y*width; vC = abs(ic); vS = sin(s*31.0 + ip.w);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }`,
    fragmentShader: `uniform float uK; varying vec3 vC; varying float vS; void main(){ gl_FragColor = vec4(vC*(0.93 + 0.1*vS), uK); }` });
  const mesh = new THREE.Mesh(g, material); mesh.name = 'ribbons'; mesh.frustumCulled = false; mesh.userData.flies = true;
  return { mesh, set(i, a, b, color, sag, amp, free, phase) {
    A.setXYZ(i, a[0], a[1], a[2]); B.setXYZ(i, b[0], b[1], b[2]); C.setXYZ(i, color[0], color[1], color[2]); P.setXYZW(i, sag, amp, free, phase);
  }, commit() { A.needsUpdate = B.needsUpdate = C.needsUpdate = P.needsUpdate = true; } };
}

export function water() {
  const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) < 0 ? 0.12 : 1.55, back = p.getY(i) > 0; p.setXYZ(i, x, back ? 0.205 : 0.022, back ? -0.36 : 0.3); }
  const material = new THREE.ShaderMaterial({ transparent: true,
    uniforms: { uPh: { value: 0 }, uStern: { value: new THREE.Vector2(0.41, 0) }, uWake: { value: 0 } },
    vertexShader: 'varying vec3 q; void main(){ q = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 q; uniform float uPh, uWake; uniform vec2 uStern;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float far = clamp((0.3 - q.z)/0.66, 0.0, 1.0), ph = uPh*6.2831853;
        float n = noise(vec2(q.x*26.0 + sin(ph)*0.8, q.z*75.0 + cos(ph)*0.8));
        vec3 col = mix(vec3(0.035,0.085,0.13), vec3(0.36,0.23,0.24), far*far);
        col += (n - 0.5)*0.07;
        float path = exp(-pow((q.x - 1.32)/(0.07 + 0.2*(1.0-far)), 2.0));
        float gl = smoothstep(0.55, 0.85, noise(vec2(q.x*34.0, q.z*120.0 + sin(ph*2.0)*1.2)));
        col = mix(col, vec3(1.0,0.66,0.28), path*(0.22 + 0.65*gl));
        col += vec3(0.5,0.28,0.12)*smoothstep(0.72,0.9,n)*0.25;
        // the wake: from where the stern lay to where it is now
        vec2 a = vec2(0.41, 0.03), ab = uStern - a; float t = clamp(dot(q.xz - a, ab)/max(dot(ab,ab), 1e-4), 0.0, 1.0);
        float d = length((q.xz - a - ab*t)*vec2(1.0, 0.85));
        float w = 0.028 + 0.07*(1.0 - t);
        float churn = noise(vec2(q.x*48.0 + sin(ph*3.0)*1.5, q.z*60.0 + cos(ph*3.0)*1.5));
        float edge = exp(-pow((d - w*0.8)/0.014, 2.0)) + 0.8*(1.0 - smoothstep(0.0, w*0.7, d))*(0.35 + t);
        float foam = uWake*clamp(edge,0.0,1.0)*smoothstep(0.2, 0.7, churn + 0.2);
        col = mix(col, vec3(1.0,0.93,0.84), foam*0.92);
        float alpha = smoothstep(0.12, 0.2, q.x)*(1.0 - smoothstep(1.42, 1.55, q.x))*(1.0 - smoothstep(0.93, 1.0, far));
        gl_FragColor = vec4(col, alpha);
      }` });
  const mesh = new THREE.Mesh(g, material); mesh.name = 'water';
  return mesh;
}
