// 緑 green (w1555300): a forest floor at first light, dim and nearly colourless, one fern frond rolled up like a snail.
// Light comes through leaves from the upper left (0.3-2.2 s), the frond uncurls (0.8-3.4), two more (2.2-4.2) and five
// more (2.8-5) open round it, broad leaves and clover unfold and moss swells over stones and log. The lush green holds
// (5-8.4) while a drop runs down the big frond (5.1-6.7), hangs and falls (7.3-7.75). Then all curls back (8.4-9.8).
import * as THREE from 'three';
import { acts, inOut, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { FRONDS, midrib, ground, noise, mat, build, grid, fernMesh, leafMesh } from './q-green-fern-parts.js';

// --- the moss: a soft mound and thousands of tiny sprigs on it ---
function mossMesh(U) {
  const A = { position: [[], 3], aN: [[], 3], aL: [[], 2] }, index = [], NU = 120, NV = 70;
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    const a = i / NU * 6.28318, r = j / NV, k = r * (0.9 + 0.1 * r * noise(i * 0.4, 2)), x = 0.79 + 0.66 * k * Math.cos(a), z = -0.03 + 0.37 * k * Math.sin(a), e = 0.006;
    const n = new THREE.Vector3(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize();
    A.position[0].push(x, ground(x, z), z); A.aN[0].push(n.x, n.y, n.z); A.aL[0].push(noise(x * 9 + 3, z * 9), 0);
  }
  grid(index, 0, NU, NV);
  for (let i = 0, made = 0; made < 3600 && i < 6000; i++) {
    const x = 0.14 + 1.3 * rand(i, 21), z = -0.38 + 0.71 * rand(i, 22), h = ground(x, z);
    if (h < 0.015) continue;
    made++;
    const tone = noise(x * 9 + 3, z * 9) * 0.7 + 0.3 * rand(i, 23);
    for (let k = 0; k < 3; k++) {
      const a = rand(i, 24 + k) * 6.28, len = 0.011 + 0.012 * rand(i, 27 + k), dx = Math.cos(a) * len * 0.7, dz = Math.sin(a) * len * 0.7, w = 0.0038, off = A.position[0].length / 3;
      for (const [px, py, pz, tip] of [[x + Math.sin(a) * w, h - 0.004, z - Math.cos(a) * w, 0.2], [x - Math.sin(a) * w, h - 0.004, z + Math.cos(a) * w, 0.2], [x + dx, h + len, z + dz, 1]]) {
        A.position[0].push(px, py, pz); A.aN[0].push(dx * 20, 0.7, dz * 20 + 0.3); A.aL[0].push(tone, tip);
      }
      index.push(off, off + 1, off + 2);
    }
  }
  const m = new THREE.Mesh(build(A, index), mat(U, `
    attribute vec3 aN; attribute vec2 aL; varying vec2 vL; void main(){ vec3 p = position; p.y *= mix(0.45, 1.0, uMoss); if (aL.y > 0.5) p.y -= (1.-uMoss)*0.008;
      vP = p; vN = aN; vL = aL; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`, `
    varying vec2 vL; void main(){ vec3 n = normalize(vN); float key = max(dot(n, LD), 0.), d = dapple(vP), grain = vn(vP*150.);
      vec3 c = mix(vec3(0.001,0.02,0.008), vec3(0.04,0.17,0.006), smoothstep(0.15,0.85,vL.x)); c *= (0.35 + 0.95*key)*(0.55 + 0.9*grain)*(0.75 + 0.8*vL.y);
      c += vec3(0.16,0.34,0.008)*d*(0.25+0.75*vL.y)*(0.5+grain); gl_FragColor = vec4(finish(c), 1.);
    }`));
  m.name = 'moss';
  return m;
}

// --- wet dark stones and the old log; moss creeps over their tops ---
function rockMesh(U) {
  const list = [];
  const add = (g, kind) => { g.setAttribute('aK', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(kind), 1)); list.push(g); };
  [[0.34, 0.17, 0.12, 0.075, 0.09], [1.19, 0.2, 0.15, 0.09, 0.11], [0.7, 0.26, 0.085, 0.05, 0.065], [1.34, 0.02, 0.085, 0.07, 0.08], [0.22, -0.02, 0.07, 0.055, 0.07]].forEach(([x, z, a, b, c], i) => {
    const g = new THREE.SphereGeometry(1, 44, 30), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k), r = 0.8 + 0.3 * noise(X * 1.7 + i * 7, Y * 1.7 + Z * 1.3) + 0.08 * noise(X * 5 + Z * 3, Y * 5 + i);
      p.setXYZ(k, x + X * a * r, ground(x, z) + 0.015 + Y * b * r, z + Z * c * r);
    }
    g.computeVertexNormals(); add(g, 0);
  });
  const log = new THREE.CylinderGeometry(1, 1, 1, 72, 40), p = log.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k), a = Math.atan2(Z, X), rim = Math.hypot(X, Z);
    const r = 1 + 0.12 * Math.abs(Math.sin(a * 11 + 3 * noise(Y * 5, a))) + 0.18 * noise(a * 3, Y * 7) - 0.12;
    p.setXYZ(k, X * 0.105 * (rim > 0.01 ? r : 1), Y * 0.66, Z * 0.105 * (rim > 0.01 ? r : 1));
  }
  log.computeVertexNormals(); log.rotateZ(Math.PI / 2 - 0.13); log.rotateY(0.2); log.translate(1.02, 0.18, -0.04); add(log, 1);
  const A = { position: [[], 3], normal: [[], 3], aK: [[], 1] }, index = [];
  for (const g of list) {
    const off = A.position[0].length / 3;
    for (const k of ['position', 'normal', 'aK']) for (const v of g.attributes[k].array) A[k][0].push(v);
    for (const i of g.index.array) index.push(i + off);
    g.dispose();
  }
  const m = new THREE.Mesh(build(A, index), mat(U, `
    attribute float aK; varying float vK;
    void main(){ vP = position; vN = normal; vK = aK; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
    varying float vK; void main(){ vec3 n = normalize(vN), V = vec3(0.,0.25,0.97); float grain = vn(vP*70.), big = vn(vP*16.); vec3 c;
      float spec = pow(max(dot(n, normalize(LD+V)), 0.), vK < 0.5 ? 40. : 12.); if (vK < 0.5) c = vec3(0.016,0.019,0.019)*(0.5+grain+0.6*big);
      else c = vec3(0.022,0.015,0.009)*(0.3 + 1.6*vn(vec3(vP.x*14., vP.y*90., vP.z*90.))); float key = max(dot(n, LD), 0.); c *= 0.45 + 1.5*key;
      c += vec3(0.16,0.2,0.19)*spec*(0.35+grain)*(vK < 0.5 ? 1. : 0.25); float cover = n.y*0.75 + (big-0.5)*1.5 + 0.35*(vn(vP*40.)-0.5);
      float moss = smoothstep(0.0, 0.14, cover - mix(1.05, 0.28, uMoss));
      vec3 mc = mix(vec3(0.002,0.03,0.008), vec3(0.06,0.21,0.006), vn(vP*28.))*(0.4+key)*(0.4+1.2*vn(vP*170.));
      mc += vec3(0.14,0.3,0.008)*dapple(vP)*(0.4+vn(vP*120.)); c = mix(c, mc, moss); gl_FragColor = vec4(finish(c), 1.);
    }`));
  m.name = 'stones-log';
  return m;
}

// --- the drop: clear, so it shows the green behind it, with a bright rim and a catch light ---
function dropMesh(U) {
  const g = new THREE.SphereGeometry(1, 32, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > 0 ? 1 - 0.55 * y * y : 1; p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 1.45 : y, p.getZ(i) * k); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(U, `
    varying vec3 vO;
    void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); vO = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
    varying vec3 vO; void main(){ vec3 n = normalize(vN); float rim = pow(1.-abs(n.z), 1.6);
      float hi = smoothstep(0.93, 0.99, dot(n, normalize(vec3(-0.4,0.55,0.73)))); float low = smoothstep(0.4, 1.0, dot(n, normalize(vec3(0.35,-0.75,0.55))));
      vec3 c = vec3(0.12,0.3,0.06) + vec3(0.45,0.62,0.35)*rim + vec3(0.35,0.7,0.1)*low + vec3(0.8)*hi; gl_FragColor = vec4(finish(c), 0.55 + 0.4*max(rim, hi));
    }`, { transparent: true, depthWrite: false }));
  m.name = 'drop';
  return m;
}
// --- shafts of light through leaves, from the upper left ---
function shaftMesh(U) {
  const A = { position: [[], 3], aL: [[], 3] }, index = [];
  [[0.2, 1.14, 0.62, 0.2, 0.09, -0.2], [0.42, 1.16, 0.98, 0.18, 0.06, 0.1], [0.66, 1.15, 1.22, 0.3, 0.11, -0.3]].forEach(([x0, y0, x1, y1, w, z], i) => {
    const off = A.position[0].length / 3;
    for (let a = 0; a <= 1; a++) for (let b = 0; b <= 8; b++) { const s = b / 8 - 0.5, wd = w * (a ? 1.8 : 0.6); A.position[0].push((a ? x1 : x0) + s * wd, a ? y1 : y0, z); A.aL[0].push(a, b / 8, i); }
    grid(index, off, 1, 8);
  });
  const m = new THREE.Mesh(build(A, index), mat(U, `
    attribute vec3 aL; varying vec3 vL;
    void main(){ vP = position; vL = aL; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
    varying vec3 vL; void main(){ float a = pow(sin(3.14159*vL.y), 2.) * pow(sin(3.14159*vL.x), 1.3); a *= 0.75 + 0.25*sin(vL.y*19. + vL.z*2. + sin(uPh));
      gl_FragColor = vec4(vec3(0.45,0.75,0.3), a*0.13*uLight*uLight);
    }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.name = 'shafts'; m.renderOrder = 2;
  return m;
}

const LOOP = 10;
// [start, length] of each frond's opening
const OPEN = [[0.8, 2.6], [2.2, 1.9], [2.5, 1.9], [3.0, 1.8], [3.2, 1.8], [3.3, 1.8], [3.4, 1.7], [2.9, 2.0]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const U = { uLight: { value: 0 }, uMoss: { value: 0 }, uPh: { value: 0 }, uGrow: { value: 0 }, uOpen: { value: new Array(8).fill(0) }, uShow: { value: new Array(8).fill(0) } };
  const world = new THREE.Group(); world.name = 'forest-floor'; world.position.copy(L(0, 0, 0)); world.scale.setScalar(u); group.add(world);
  const drop = dropMesh(U);
  for (const m of [mossMesh(U), rockMesh(U), fernMesh(U), leafMesh(U), drop, shaftMesh(U)]) { m.frustumCulled = false; world.add(m); }
  const main = FRONDS[0];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = (a, d) => EASE.smooth(between(v, a, a + d));
    U.uPh.value = (v / LOOP) * Math.PI * 2;
    U.uLight.value = back(0.3, 2.2) * (1 - back(8.7, 1.2));
    U.uMoss.value = back(1.4, 3.0) - back(8.5, 1.4);
    U.uGrow.value = 1.05 * (between(v, 2.3, 4.9) - between(v, 8.4, 9.7));
    OPEN.forEach(([at, len], i) => {
      const close = back(8.4 + 0.02 * i, 1.35);
      U.uOpen.value[i] = back(at, len) * (1 - close);
      // the main coil is always there; the others come up out of the moss and go back into it
      U.uShow.value[i] = i === 0 ? 1 : back(at - 0.5, 0.9) * (1 - back(9.0, 0.8));
    });
    // the drop: gathers on the frond, slides to the tip, hangs, falls into the moss
    const open = U.uOpen.value[0], sway = (0.035 * Math.sin(2 * U.uPh.value) + 0.012 * Math.sin(5 * U.uPh.value)) * open;
    const slide = between(v, 5.1, 6.7), hang = between(v, 6.7, 7.3), fall = between(v, 7.3, 7.75);
    const s = lerp(0.42, 1, slide * slide * (1.6 - 0.6 * slide)), p = midrib(main, s, open, sway);
    const r = 0.034 * EASE.out(between(v, 4.8, 5.4)) * (1 + 0.2 * hang);
    let y = p[1] - r * (0.3 + 0.9 * hang), x = p[0], z = p[2] + 0.02;
    const floor = ground(x, z) + 0.01;
    y = lerp(y, floor, fall * fall);
    drop.position.set(x, y, z);
    const gone = between(v, 7.72, 7.9);
    drop.scale.set(r * (1 - 0.1 * fall), r * (1 + 0.25 * inOut(v, 6.8, 0.5, 7.4, 0.2) + 0.3 * fall), r).multiplyScalar(1 - gone);
    drop.visible = r > 0.001 && gone < 1;
  } };
}
export const SCENES = { 'q-green-fern': make };
