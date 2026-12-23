// 大勢 (w1414220): a model of a big city crossing on a wet evening, tipped toward the viewer. Loop 10 s: 0-0.8 one person
// with a yellow umbrella waits alone on the middle island, the signals red; 0.8 they turn green; 0.8-3.2 people come from all
// four corners, ten, fifty, three hundred; 3.2-7.2 the crossing is full and everybody walks through everybody; 7.2-9.65 the
// streams drain off to the corners; then only the yellow one is left. The walkers move in the vertex shader: each has a
// start, an end, a bow, a start and end time, chosen beforehand so that they keep out of each other's way.
import * as THREE from 'three';
import { acts, inOut, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { ground, city, halos, yellowOne, LAMPS, SIGNALS, D } from './q-crowd-crossing-parts.js';
import { WAYS } from './q-crowd-crossing-parts-ways.js';
import { G } from '../pieces/shape-kit.js';

const LOOP = 10, N = 320, TILT = 0.68;
const COATS = [0x9aa6b8, 0xc8b496, 0x8c4a52, 0x6f7f5c, 0x4f6a94, 0xd9d4c8, 0x8a8790, 0xb0704c, 0x56808a, 0x454a5c, 0x7a5f80, 0xa3b0a0];
const HAIR = [0x17120f, 0x2b1c14, 0x4a2e1c, 0x14141a, 0x7a5a34, 0x8a8a90];

// every walker's way, corner to corner (found beforehand: q-crowd-crossing-parts-ways.js)
const ways = Array.from({ length: N }, (_, i) => { const [sx, sz, ex, ez, t0, t1, bow] = WAYS.slice(7 * i, 7 * i + 7).map((v) => v / 1000); return { sx, sz, ex, ez, t0, t1, bow }; });

// one person 0.07 tall, facing +z: coat, head, hair, arms, legs, shoes. part: 0 body, 1 2 legs, 3 4 arms; role picks a colour
function figure() {
  const P = [], nor = [], part = [], role = [];
  const add = (g, p, r) => { const n = g.index ? g.toNonIndexed() : g; P.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); for (let i = 0; i < n.attributes.position.count; i++) { part.push(p); role.push(r); } };
  add(new THREE.LatheGeometry([[0.0005, 0.022], [0.0125, 0.023], [0.0095, 0.038], [0.0118, 0.049], [0.0085, 0.0545], [0.0005, 0.056]].map(([r, y]) => new THREE.Vector2(r, y)), 9).scale(1.08, 1, 0.75), 0, 0);
  add(new THREE.SphereGeometry(0.0085, 8, 5).translate(0, 0.0625, 0.0005), 0, 1);
  add(new THREE.SphereGeometry(0.0094, 7, 3, 0, Math.PI * 2, 0, Math.PI * 0.56).rotateX(-0.45).translate(0, 0.0637, -0.0004), 0, 2);
  for (const [s, p] of [[-1, 1], [1, 2]]) {
    add(new THREE.CylinderGeometry(0.0044, 0.003, 0.025, 6, 1, true).translate(s * 0.0052, 0.0145, 0), p, 3);
    add(new THREE.SphereGeometry(0.0038, 5, 2).scale(1, 0.7, 1.6).translate(s * 0.0052, 0.0028, 0.0018), p, 4);
    add(new THREE.CylinderGeometry(0.0034, 0.0027, 0.022, 5, 1, true).rotateZ(s * 0.13).translate(s * 0.0142, 0.0407, 0), p + 2, 0);
    add(new THREE.SphereGeometry(0.0029, 4, 2).translate(s * 0.0157, 0.029, 0), p + 2, 1);
  }
  const g = new THREE.InstancedBufferGeometry();
  for (const [n, a, k] of [['position', P, 3], ['normal', nor, 3], ['part', part, 1], ['role', role, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  return g;
}

const MOVE = `
attribute vec4 aPath, aTime; uniform float uV;
struct Way { vec2 at; vec2 dir; float size; float dist; };
Way way() {
  float s = clamp((uV - aTime.x) / (aTime.y - aTime.x), 0.0, 1.0);
  vec2 d = aPath.zw - aPath.xy, n = normalize(vec2(-d.y, d.x));
  Way w; w.at = aPath.xy + d * s + n * aTime.z * sin(3.14159 * s); w.dir = normalize(d + n * aTime.z * 3.14159 * cos(3.14159 * s));
  w.size = smoothstep(aTime.x, aTime.x + 0.35, uV) * (1.0 - smoothstep(aTime.y - 0.35, aTime.y, uV)); w.dist = s * length(d); return w;
}`;

function walkers(list, uV) {
  const geo = figure(), A = { aPath: [], aTime: [], aCoat: [], aHair: [], aSkin: [] }, c = new THREE.Color();
  list.forEach((w, i) => {
    A.aPath.push(w.sx, w.sz, w.ex, w.ez); A.aTime.push(w.t0, w.t1, w.bow, 0.86 + rand(i, 20) * 0.28);
    c.set(COATS[Math.floor(rand(i, 21) * COATS.length)]).multiplyScalar(0.85 + rand(i, 22) * 0.35); A.aCoat.push(c.r, c.g, c.b);
    c.set(HAIR[Math.floor(rand(i, 23) * HAIR.length)]); A.aHair.push(c.r, c.g, c.b);
    c.set([0xf2c8a4, 0xe0aa80, 0xb87c54, 0xf6d4b8][Math.floor(rand(i, 24) * 4)]); A.aSkin.push(c.r, c.g, c.b);
  });
  for (const [n, a] of Object.entries(A)) geo.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), a.length / list.length));
  geo.instanceCount = list.length;
  const mat = new THREE.MeshLambertMaterial();
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uV = uV;
    sh.vertexShader = `attribute float part, role; attribute vec3 aCoat, aHair, aSkin; varying vec3 vTint; ${MOVE}
` + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `Way w = way();
        float cyc = w.dist / (0.05 * aTime.w) * 6.28318, swing = sin(cyc + aTime.x * 9.0);
        float ang = 0.0, piv = 0.027;
        if (part > 0.5) ang = (part < 1.5 ? swing : part < 2.5 ? -swing : part < 3.5 ? -swing : swing) * (part < 2.5 ? 0.55 : 0.45);
        if (part > 2.5) piv = 0.051;
        mat3 face = mat3(w.dir.y, 0.0, -w.dir.x,  0.0, 1.0, 0.0,  w.dir.x, 0.0, w.dir.y);
        mat3 sw = mat3(1.0, 0.0, 0.0,  0.0, cos(ang), sin(ang),  0.0, -sin(ang), cos(ang));
        vec3 objectNormal = face * (sw * normal);
        vTint = role < 0.5 ? aCoat : role < 1.5 ? aSkin : role < 2.5 ? aHair : role < 3.5 ? aCoat * 0.32 + 0.015 : vec3(0.012);`)
      .replace('#include <begin_vertex>', `vec3 p = position; p.y -= piv; p = sw * p; p.y += piv + 0.0012 * abs(cos(cyc + aTime.x * 9.0));
        vec3 transformed = face * (p * aTime.w * w.size) + vec3(w.at.x, 0.001, w.at.y);`);
    sh.fragmentShader = 'varying vec3 vTint;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vTint;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vTint * 0.3;');
  };
  const m = new THREE.Mesh(geo, mat); m.name = 'crowd'; m.frustumCulled = false;

  // long soft shadows, away from the low light (to the right and toward the viewer)
  const sg = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  sg.index = quad.index; sg.setAttribute('position', quad.attributes.position); sg.setAttribute('aPath', geo.attributes.aPath); sg.setAttribute('aTime', geo.attributes.aTime); sg.instanceCount = list.length;
  const sm = new THREE.ShaderMaterial({ uniforms: { uV }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    vertexShader: `${MOVE} varying vec2 vQ; varying float vK;
      void main() { Way w = way(); vQ = position.xz * 2.0; vK = w.size;
        vec2 along = normalize(vec2(0.8, 0.6)), q = along * (position.x * 0.075 + 0.028) + vec2(-along.y, along.x) * position.z * 0.026;
        vec3 p = vec3(w.at.x + q.x * w.size, 0.0022, w.at.y + q.y * w.size);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'varying vec2 vQ; varying float vK; void main() { float a = max(0.0, 1.0 - dot(vQ, vQ)); gl_FragColor = vec4(0.0, 0.005, 0.02, a * 0.7 * vK); }' });
  const sh = new THREE.Mesh(sg, sm); sh.name = 'shadows'; sh.frustumCulled = false;
  return [m, sh];
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), uV = { value: 0 };
  const model = new THREE.Group(); model.name = 'crossing'; model.scale.setScalar(u); model.rotation.x = TILT;
  model.position.copy(L(0.79, D / 2 * Math.sin(TILT) + 0.045, -0.04)); group.add(model);
  model.add(ground(), ...city(), ...walkers(ways, uV));
  const one = yellowOne(); one.position.y = 0.012; one.scale.setScalar(1.15); model.add(one);
  model.add(halos(LAMPS.map(([x, z]) => [x - Math.sign(x) * 0.05, 0.205, z]), 'lamp-glows'));
  // the walk signals: red above, green below, one pair of materials for all four posts
  const bulbs = (y, name) => { const m = new THREE.Mesh(mergeGeos(SIGNALS.map(([x, z]) => G.sphere(0.0085, x, y, z + 0.008, 1, 1, 0.6))), new THREE.MeshBasicMaterial()); m.name = name; model.add(m); return m.material; };
  const red = bulbs(0.138, 'red'), green = bulbs(0.118, 'green');
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    uV.value = v;
    const go = inOut(v, 0.55, 0.3, 9.2, 0.4);
    red.color.setRGB(lerp(1, 0.12, go), 0.015, 0.01); green.color.setRGB(0.01, lerp(0.07, 1, go), lerp(0.05, 0.5, go));
    one.rotation.y = 0.35 * Math.sin((v / LOOP) * Math.PI * 2);
  } };
}
function mergeGeos(list) {
  const pos = list.flatMap((g) => Array.from(g.toNonIndexed().attributes.position.array)), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
}
export const SCENES = { 'q-crowd-crossing': make };
