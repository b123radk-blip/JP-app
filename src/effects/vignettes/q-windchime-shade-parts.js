// props of q-windchime-shade: an old veranda, a glass wind chime, a bamboo blind, maple, iced barley tea, a fan. All sizes in u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';
import { mat, rbox, solid } from './scene-kit.js';
export const TILT = 0.22, floorAt = (z) => 0.035 + (0.34 - z) * Math.sin(TILT) + 0.025; // top of the tilted boards at z
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
export function veranda(u) {
  const g = new THREE.Group(); g.name = 'veranda'; const floor = mat.wood(u, 0x6b4a34, { along: 'x' }), beamM = mat.wood(u, 0x3f2a1e, { along: 'x' });
  const boards = new THREE.Group(); boards.name = 'boards'; boards.position.set(0, 0.035 * u, 0.34 * u); boards.rotation.x = TILT; g.add(boards);
  boards.add(solid(u, floor, 'floor', ...[0, 1, 2, 3, 4].map((i) => rbox(1.32, 0.05, 0.132, 0.008).translate(0.79, 0, -0.62 + i * 0.137))));
  g.add(solid(u, beamM, 'beam', rbox(1.34, 0.085, 0.16, 0.012).translate(0.8, 1.118, 0.06), rbox(1.32, 0.022, 0.05, 0.004).translate(0.79, 0.005, 0.33),
    rbox(0.05, 1.09, 0.06, 0.01).translate(0.155, 0.545, -0.33), rbox(0.065, 1.09, 0.08, 0.012).translate(1.45, 0.545, -0.3)));
  return { g, woods: [floor, beamM] };
}
// the sunlit garden, out of focus: a shader painting
export function garden(u) {
  const m = new THREE.ShaderMaterial({ uniforms: { uCool: { value: 0 }, uSway: { value: 0 } }, toneMapped: false, vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform float uCool, uSway; varying vec2 p;
    float h(vec2 q){ return fract(sin(dot(q, vec2(41.3,289.1)))*43758.5453); }
    float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float blob(vec2 q, vec2 c, vec2 r, float s){ return smoothstep(1.0+s, 1.0-s, length((q-c)/r) + (n(q*11.0)-0.5)*0.5); }
    void main(){ vec2 q = vec2(p.x*1.28, p.y*1.06); vec2 w = q + vec2(uSway*0.012*sin(q.y*9.0), 0.0);
      vec3 c = mix(vec3(0.93,0.86,0.58), vec3(0.97,0.95,0.80), smoothstep(0.55,1.0,q.y));
      c = mix(c, vec3(0.50,0.62,0.28), blob(w, vec2(0.16,0.55), vec2(0.34,0.22), 0.35));
      c = mix(c, vec3(0.66,0.72,0.30), blob(w, vec2(0.55,0.48), vec2(0.28,0.17), 0.35));
      c = mix(c, vec3(0.42,0.56,0.27), blob(w, vec2(1.10,0.62), vec2(0.36,0.30), 0.35));
      c = mix(c, vec3(0.74,0.77,0.38), blob(w, vec2(0.90,0.90), vec2(0.30,0.14), 0.5));
      c += 0.10*smoothstep(0.55,0.95,n(w*17.0))*smoothstep(0.8,0.4,q.y)*smoothstep(0.25,0.4,q.y);
      float ground = smoothstep(0.42,0.34,q.y + (n(q*5.0)-0.5)*0.08);
      c = mix(c, mix(vec3(0.96,0.84,0.55), vec3(0.99,0.91,0.66), n(q*vec2(6.0,22.0))), ground);
      float lan = max(max(blob(q,vec2(0.66,0.50),vec2(0.085,0.028),0.25), blob(q,vec2(0.66,0.445),vec2(0.045,0.045),0.25)), blob(q,vec2(0.66,0.36),vec2(0.025,0.08),0.25));
      c = mix(c, vec3(0.52,0.52,0.40), lan*0.85);
      vec3 cool = c*vec3(0.60,0.84,0.97) + vec3(0.02,0.05,0.10);
      c = mix(c, cool, uCool);
      float edge = smoothstep(0.0,0.14,1.0-p.y); c *= mix(0.55, 1.0, edge);
      gl_FragColor = vec4(min(c, vec3(0.95)), 1.0); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.28 * u, 1.06 * u), m); mesh.position.set(0.79 * u, 0.57 * u, -0.38 * u); mesh.name = 'garden';
  return { mesh, uni: m.uniforms };
}
// ---- the chime ----
const R = 0.12, MOUTH = 2.25;
// a flat painted shape laid onto the bowl: outline in (arc x, arc y), drawn as rings toward its middle
function painted(outline, lon, lat) {
  const c = outline.reduce((a, p) => [a[0] + p[0] / outline.length, a[1] + p[1] / outline.length], [0, 0]);
  const pts = new THREE.SplineCurve(outline.map((p) => new THREE.Vector2(p[0], p[1]))).getPoints(48), N = 6, pos = [], idx = [], n = pts.length;
  for (let r = 0; r <= N; r++) for (const p of pts) {
    const x = c[0] + (p.x - c[0]) * r / N, y = c[1] + (p.y - c[1]) * r / N, a = lon + x / R, b = lat + y / R, rr = R * 1.012;
    pos.push(rr * Math.cos(b) * Math.sin(a), rr * Math.sin(b), rr * Math.cos(b) * Math.cos(a));
  }
  for (let r = 0; r < N; r++) for (let i = 0; i < n - 1; i++) { const k = r * n + i; idx.push(k, k + n, k + n + 1, k, k + n + 1, k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function fish(lon, lat, dir, tilt, s = 1.18) {
  const c = Math.cos(tilt), n = Math.sin(tilt), T = (o) => o.map(([x, y]) => [(x * c - y * n) * dir * s, (x * n + y * c) * s]);
  const body = T([[0.040, 0.002], [0.030, 0.015], [0.010, 0.019], [-0.010, 0.012], [-0.020, 0.003], [-0.012, -0.010], [0.008, -0.016], [0.030, -0.012], [0.040, 0.002]]);
  const tail = T([[-0.015, 0.003], [-0.034, 0.022], [-0.054, 0.027], [-0.043, 0.006], [-0.052, -0.020], [-0.032, -0.015], [-0.015, 0.003]]);
  const fin = T([[0.004, 0.016], [-0.008, 0.032], [-0.014, 0.012], [0.004, 0.016]]); const eye = T([[0.029, 0.010], [0.032, 0.006], [0.029, 0.002], [0.026, 0.006], [0.029, 0.010]]);
  return { red: [painted(body, lon, lat), painted(tail, lon, lat), painted(fin, lon, lat)], eye: [painted(eye, lon, lat).scale(1.006, 1.006, 1.006)] };
}
export function bowl(u) {
  const g = new THREE.Group(); g.name = 'bowl';
  const prof = []; for (let i = 0; i <= 28; i++) { const th = MOUTH - i / 28 * (MOUTH - 0.08); prof.push(new THREE.Vector2(R * Math.sin(th), R * Math.cos(th))); }
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xd4f2f4, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.24, depthWrite: false });
  const rimGlass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 n, e; void main(){ vec4 m = modelViewMatrix*vec4(position,1.0); n = normalMatrix*normal; e = -m.xyz; gl_Position = projectionMatrix*m; }',
    fragmentShader: 'varying vec3 n, e; void main(){ vec3 N = normalize(n); float f = pow(1.0-abs(dot(N, normalize(e))), 2.2); float s = pow(max(dot(N, normalize(vec3(-0.5,0.6,0.62))),0.0), 30.0); gl_FragColor = vec4(mix(vec3(0.72,0.93,0.97), vec3(1.0), s), f*0.85 + s*0.8); }' });
  const shell = new THREE.LatheGeometry(prof, 48).scale(u, u, u);
  const back = new THREE.Mesh(shell, glass); back.name = 'bowl-glass'; const sheen = new THREE.Mesh(shell, rimGlass); sheen.name = 'bowl-sheen'; sheen.renderOrder = 3;
  const f1 = fish(-0.34, 0.14, 1, 0.22), f2 = fish(0.44, -0.2, -1, 0.18, 1.0);
  const red = solid(u, std(0xd8321f, { side: THREE.DoubleSide, roughness: 0.3, emissive: 0x4a0a04 }), 'goldfish-and-knot', ...f1.red, ...f2.red, new THREE.SphereGeometry(0.016, 14, 10).translate(0, R + 0.008, 0), new THREE.CylinderGeometry(0.02, 0.024, 0.01, 16).translate(0, R - 0.001, 0));
  const weed = (lon, k) => painted([[0, -0.03], [0.006 * k, -0.008], [-0.002, 0.012], [0.005 * k, 0.03], [-0.008 * k, 0.012], [-0.006, -0.01], [-0.008, -0.03], [0, -0.03]], lon, -0.42);
  const green = solid(u, std(0x1c5640, { side: THREE.DoubleSide }), 'weed-and-eyes', ...f1.eye, ...f2.eye, weed(-0.72, 1), weed(-0.55, -1), weed(0.8, 1));
  const lip = solid(u, std(0x8fd0dc, { roughness: 0.15, emissive: 0x1c4a52 }), 'rim', G.torus(R * Math.sin(MOUTH), 0.0055, Math.PI * 2, 0, 0, 0).clone().rotateX(Math.PI / 2).translate(0, R * Math.cos(MOUTH), 0));
  g.add(back, red, green, lip, sheen);
  return g;
}
export const cord = (u, len, name) => solid(u, std(0xe8ded0), name, new THREE.CylinderGeometry(0.0028, 0.0028, len, 6).translate(0, -len / 2, 0));
export const clapperBead = (u) => solid(u, std(0xbfeaf0, { roughness: 0.08, emissive: 0x2a5860, metalness: 0.2 }), 'clapper', new THREE.CylinderGeometry(0.011, 0.011, 0.06, 12), new THREE.SphereGeometry(0.019, 16, 12).translate(0, -0.03, 0), new THREE.SphereGeometry(0.013, 10, 8).translate(0, 0.028, 0));
// the paper strip: bend(angle, wave, phase) lays its rows along a streaming line
export function strip(u, L = 0.3, W = 0.082) {
  const NY = 30, geo = new THREE.PlaneGeometry(1, 1, 4, NY), p = geo.attributes.position, col = [];
  const top = new THREE.Color(0xfbf7ec), blue = new THREE.Color(0x7fc4d6), red = new THREE.Color(0xd9584a);
  for (let i = 0; i < p.count; i++) {
    const s = 0.5 - p.getY(i), x = p.getX(i), c = top.clone().lerp(blue, THREE.MathUtils.smoothstep(s + 0.08 * Math.sin(x * 9), 0.45, 0.95));
    if (s < 0.07) c.copy(red);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const base = Float32Array.from(p.array);
  const mesh = new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, side: THREE.DoubleSide, emissive: 0x6a6a62, roughness: 0.85 })); mesh.name = 'paper-strip'; mesh.frustumCulled = false;
  const bend = (a, wave, ph) => {
    let x = 0, y = 0, prev = 0;
    for (let row = 0; row <= NY; row++) {
      const s = row / NY, th = a * Math.min(1, 0.55 + s) + wave * s * Math.sin(s * 8 - ph), ds = (s - prev) * L; prev = s;
      x -= Math.sin(th) * ds; y -= Math.cos(th) * ds;
      const tw = wave * s * 1.6 * Math.sin(s * 6 - ph * 0.7), nx = Math.cos(th), ny = -Math.sin(th);
      for (let c = 0; c <= 4; c++) {
        const i = row * 5 + c, w = base[i * 3] * W;
        p.setXYZ(i, (x + nx * w * Math.cos(tw)) * u, (y + ny * w * Math.cos(tw)) * u, (w * Math.sin(tw) + wave * 0.08 * s * Math.sin(s * 5 - ph)) * u);
      }
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh, bend };
}

// one length of bamboo blind: thin reeds and two threads, hanging from y = 0
export function blindPiece(u, w, h, n, first) {
  const g = new THREE.Group(); g.name = 'blind';
  g.add(solid(u, mat.wood(u, 0xc09a5c, { along: 'x' }), 'reeds', ...Array.from({ length: n }, (_, i) => new THREE.CylinderGeometry(0.0085, 0.0085, w, 7).rotateZ(Math.PI / 2).translate((rand(i, 3) - 0.5) * 0.008, -(i + 0.5) * h / n, 0))));
  const threads = [-0.34, 0, 0.34].map((k) => rbox(0.007, h, 0.022, 0.002).translate(k * w, -h / 2, 0));
  if (first) threads.push(rbox(w + 0.02, 0.04, 0.035, 0.008).translate(0, -0.01, 0)); g.add(solid(u, std(0x3d4a38), 'threads', ...threads));
  return g;
}

// ---- maple ----
function leafShape() {
  const s = new THREE.Shape(), tips = [[-2.35, 0.55], [-1.45, 0.8], [-0.7, 0.95], [0, 1.05], [0.7, 0.95], [1.45, 0.8], [2.35, 0.55]];
  const P = (a, r) => [Math.sin(a) * r * 0.052, Math.cos(a) * r * 0.052 + 0.035];
  s.moveTo(0, 0.012);
  tips.forEach(([a, r], i) => { s.quadraticCurveTo(...P(a - 0.22, r * 0.62), ...P(a, r)); s.quadraticCurveTo(...P(a + 0.2, r * 0.62), ...P(a + (i < 6 ? 0.37 : 0.3), 0.34)); });
  s.lineTo(0, 0.012); return s;
}
export function maple(u, branches) {
  const g = new THREE.Group(); g.name = 'maple'; const wood = [], spots = [];
  branches.forEach((pts, b) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)));
    wood.push(new THREE.TubeGeometry(c, 24, 0.008, 7));
    for (let i = 0; i < 17; i++) {
      const k = 0.18 + 0.82 * i / 16, at = c.getPoint(k), side = i % 2 ? 1 : -1;
      const q = at.clone().add(V((rand(i, b) - 0.5) * 0.07, side * (0.02 + rand(i, b + 7) * 0.04), (rand(i, b + 9) - 0.3) * 0.05));
      wood.push(new THREE.TubeGeometry(new THREE.LineCurve3(at, q), 1, 0.0032, 5));
      spots.push({ p: q.multiplyScalar(u), a: (side > 0 ? 0 : Math.PI) + (rand(i, b + 3) - 0.5) * 1.8 - 0.5 * side, s: 0.85 + rand(i, b + 5) * 0.35 });
    }
  }); g.add(solid(u, std(0x4a3426), 'twigs', ...wood)); const geo = new THREE.ShapeGeometry(leafShape(), 5).scale(u, u, u);
  const front = new THREE.InstancedMesh(geo, std(0x3f7d34, { emissive: 0x10240c, side: THREE.FrontSide }), spots.length), back = new THREE.InstancedMesh(geo, std(0xc3dcae, { emissive: 0x2c4030, side: THREE.BackSide }), spots.length);
  front.name = 'leaves-top'; back.name = 'leaves-under'; back.instanceMatrix = front.instanceMatrix; front.frustumCulled = back.frustumCulled = false; g.add(front, back);
  const o = new THREE.Object3D(); o.rotation.order = 'ZYX'; const move = (w, v) => {
    spots.forEach((l, i) => {
      const f = Math.sin(v * (6 + rand(i, 1) * 3) + i * 1.7);
      o.position.copy(l.p); o.scale.setScalar(l.s);
      o.rotation.set(0.2 * w * f, w * (i % 3 === 0 ? 0.6 : 2.5) * (0.75 + 0.25 * f), l.a + w * (0.45 + 0.25 * f));
      o.updateMatrix(); front.setMatrixAt(i, o.matrix);
    });
    front.instanceMatrix.needsUpdate = true;
  };
  return { g, move };
}

// ---- tea and fan ----
export function teaGlass(u) {
  const g = new THREE.Group(); g.name = 'tea'; const cyl = (rt, rb, h, y, open = false) => new THREE.CylinderGeometry(rt, rb, h, 36, 1, open).translate(0, y, 0);
  g.add(solid(u, mat.wood(u, 0x3a271c), 'coaster', cyl(0.092, 0.092, 0.016, 0.008)));
  g.add(solid(u, std(0xc87616, { roughness: 0.15, emissive: 0x5a2c02, transparent: true, opacity: 0.9 }), 'barley-tea', cyl(0.069, 0.06, 0.21, 0.133)));
  const ice = [[-0.022, 0.238, 0.02, 0.5], [0.028, 0.232, -0.008, -0.4], [-0.004, 0.185, 0.045, 0.9], [0.022, 0.12, 0.044, 0.2]].map(([x, y, z, r]) => rbox(0.048, 0.046, 0.048, 0.012).rotateZ(r).rotateY(r * 1.7).translate(x, y, z));
  g.add(solid(u, std(0xe4f4f4, { roughness: 0.08, emissive: 0x54706c, transparent: true, opacity: 0.78 }), 'ice', ...ice));
  const shell = solid(u, mat.glass(0xd8f2f6, 0.2), 'glass', cyl(0.076, 0.065, 0.29, 0.16, true)); shell.renderOrder = 2;
  const edges = [new THREE.TorusGeometry(0.076, 0.0036, 8, 40).rotateX(Math.PI / 2).translate(0, 0.305, 0), cyl(0.066, 0.064, 0.016, 0.024)];
  const drop = (i) => { const a = (rand(i, 2) - 0.5) * 2.4, y = 0.05 + rand(i, 4) * 0.19, r = 0.065 + 0.011 * (y - 0.015) / 0.29; return new THREE.SphereGeometry(0.0045 + rand(i, 6) * 0.004, 8, 6).scale(1, 1.35, 0.6).rotateY(a).translate(r * Math.sin(a), y, r * Math.cos(a)); };
  const dropM = std(0xf2ffff, { roughness: 0.05, emissive: 0x6a8a90 }); g.add(shell, solid(u, dropM, 'drops-and-edges', ...edges, ...Array.from({ length: 24 }, (_, i) => drop(i))));
  const run = solid(u, dropM, 'running-drop', new THREE.SphereGeometry(0.009, 10, 8).scale(1, 1.5, 0.6)); g.add(run);
  return { g, run };
}
export function fan(u) {
  const g = new THREE.Group(); g.name = 'fan'; const paper = new THREE.Shape(); paper.absellipse(0, 0.06, 0.115, 0.1, 0, Math.PI * 2);
  const wave = new THREE.Shape(); wave.moveTo(-0.1, 0.02); wave.quadraticCurveTo(-0.05, 0.075, 0, 0.04); wave.quadraticCurveTo(0.05, 0.005, 0.102, 0.05); wave.quadraticCurveTo(0.07, -0.04, 0, -0.038); wave.quadraticCurveTo(-0.07, -0.035, -0.1, 0.02);
  g.add(solid(u, std(0xf1e9d8, { emissive: 0x25221c }), 'fan-paper', new THREE.ShapeGeometry(paper, 40)));
  g.add(solid(u, std(0x3f78a8), 'fan-wave', new THREE.ShapeGeometry(wave, 20).translate(0, 0, 0.002)));
  const ribs = [-3, -2, -1, 0, 1, 2, 3].map((i) => new THREE.TubeGeometry(new THREE.LineCurve3(V(0, -0.045, 0.004), V(i * 0.031, 0.152 - i * i * 0.006, 0.004)), 1, 0.0018, 5));
  g.add(solid(u, mat.wood(u, 0xb88a4e, { along: 'y' }), 'fan-frame', ...ribs, new THREE.TorusGeometry(1, 0.04, 6, 56).scale(0.115, 0.1, 0.1).translate(0, 0.06, 0), rbox(0.026, 0.14, 0.014, 0.006).translate(0, -0.11, 0)));
  return g;
}

// ---- moving air and glints ----
export function streaks(u) {
  const rows = [[0.93, 0.05], [0.79, 0.2], [0.66, -0.2], [0.55, 0.22], [0.43, 0.02], [0.31, 0.16], [0.86, -0.25]], N = 40, pos = [], a = [], idx = [];
  rows.forEach(([y, z], k) => {
    const base = pos.length / 3, x0 = 1.4 - rand(k, 1) * 0.2, x1 = 0.17 + rand(k, 2) * 0.15;
    for (let i = 0; i <= N; i++) {
      const s = i / N, x = x0 + (x1 - x0) * s, yy = y + 0.035 * Math.sin(s * 5 + k * 2) - 0.03 * s, zz = z - 0.08 + 0.16 * s, w = 0.0055 * Math.sin(Math.PI * s);
      pos.push(x, yy - w, zz, x, yy + w, zz); a.push(s, k, 0, s, k, 1);
      if (i < N) { const q = base + i * 2; idx.push(q, q + 1, q + 3, q, q + 3, q + 2); }
    }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3).clone()); geo.setAttribute('a', new THREE.Float32BufferAttribute(a, 3)); geo.setIndex(idx); geo.scale(u, u, u);
  const m = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uT: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: 'attribute vec3 a; varying vec3 q; void main(){ q = a; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float uK, uT; varying vec3 q; void main(){ float head = fract(uT*0.55 + q.y*0.37)*1.8 - 0.2; float d = head - q.x; float al = smoothstep(-0.05,0.02,d)*smoothstep(0.5,0.0,d)*(1.0-abs(q.z-0.5)*2.0); gl_FragColor = vec4(0.88,0.99,1.0, al*uK*0.75); }' });
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'breeze'; mesh.renderOrder = 4; mesh.userData.flies = true;
  return { mesh, uni: m.uniforms };
}
export function glint(u) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uK: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ p = uv*2.0-1.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 p; void main(){ float r = length(p); float s = exp(-r*r*40.0) + exp(-abs(p.x)*22.0)*exp(-abs(p.y)*3.2) + exp(-abs(p.y)*22.0)*exp(-abs(p.x)*3.2); gl_FragColor = vec4(vec3(1.0,0.98,0.9), clamp(s,0.0,1.0)*uK*smoothstep(1.0,0.7,r)); }' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.12 * u, 0.12 * u), m); mesh.name = 'glint'; mesh.renderOrder = 6; mesh.userData.flies = true;
  return { mesh, uni: m.uniforms };
}
