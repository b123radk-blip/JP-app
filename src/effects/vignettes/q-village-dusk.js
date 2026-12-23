// 村 village (w1406820): a model valley among dark forest hills, seen a little from above: eight thatched houses close
// together, a stream with a bridge and a water wheel, rice paddies, one lane. Gold afternoon turns to blue dusk (0.6..4.6),
// mist gathers, smoke rises from two roofs, the windows light one after another (2.2..4.8), a tiny walker with a lantern
// comes home along the lane (1.0..6.2). The lit cluster is held to 8.3, then it fades back to afternoon. Loop 9.6 s.
import * as THREE from 'three';
import { acts, inOut, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, mist, steam, fader } from './scene-kit.js';
import { U, HOUSES, BIG, shapeOf, height, land, firs, houses, windows, water, wheel, walker } from './q-village-dusk-parts.js';

const LOOP = 9.6, TILT = 0.58, LIT = [3.1, 4.3, 3.7, 4.6, 2.3, 2.7, 3.4, 4.0];

// far ridges: flat soft-edged silhouettes that fade into the air
function ridge(u, { y, amp, seed, day, eve }) {
  const s = new THREE.Shape(), x0 = 0.36, x1 = 1.58; s.moveTo(x0, 0.02);
  for (let i = 0; i <= 120; i++) { const k = i / 120, x = x0 + (x1 - x0) * k, taper = Math.min(1, k * 7, (1 - k) * 7); s.lineTo(x, 0.02 + (y + amp * (Math.sin(x * 7 + seed) * 0.7 + Math.sin(x * 17 + seed * 3) * 0.3) + (i % 2 ? 0.009 * rand(i, seed) : 0)) * Math.sqrt(taper)); }
  s.lineTo(x1, 0.02); s.closePath();
  const m = new THREE.ShaderMaterial({ uniforms: { d: U.d, a: { value: new THREE.Color(day) }, b: { value: new THREE.Color(eve) } },
    vertexShader: 'varying float h; void main(){ h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float d; uniform vec3 a, b; varying float h; void main(){ gl_FragColor = vec4(mix(a, b, d), 1.);\n#include <colorspace_fragment>\n}` });
  return Object.assign(new THREE.Mesh(new THREE.ShapeGeometry(s).scale(u, u, u), m), { name: 'far-ridge' });
}
function sky(u) {
  const m = new THREE.ShaderMaterial({ uniforms: { d: U.d }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float d; varying vec2 q; void main(){ float y = q.y;
      vec3 day = mix(vec3(1., .70, .30), vec3(.50, .64, .82), smoothstep(.45, .92, y));
      vec3 eve = mix(vec3(.50, .26, .38), vec3(.045, .085, .25), smoothstep(.45, .85, y));
      float a = smoothstep(0., .3, q.x) * smoothstep(1., .72, q.x) * smoothstep(0., .1, q.y) * (1. - smoothstep(.45, 1., q.y));
      gl_FragColor = vec4(mix(day, eve, d), a);\n#include <colorspace_fragment>\n}` });
  const x = new THREE.Mesh(new THREE.PlaneGeometry(1.72 * u, 1.24 * u), m); x.name = 'sky-glow'; x.renderOrder = -1; return x;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (to, o, x, y, z) => { o.position.copy(L(x, y, z)); to.add(o); return o; };
  put(group, sky(u), 0.88, 0.76, -0.72);
  put(group, ridge(u, { y: 0.76, amp: 0.08, seed: 2, day: 0x8a86a0, eve: 0x2a2c58 }), 0, 0, -0.64);
  put(group, ridge(u, { y: 0.66, amp: 0.07, seed: 5, day: 0x56646a, eve: 0x171c3c }), 0, 0, -0.56);
  const haze = put(group, mist(u, { color: 0xb8a8c0, w: 1.4, h: 0.2, seed: 3 }), 0.84, 0.43, -0.5);
  // the land is tipped toward the viewer about its front edge
  const tip = new THREE.Group(), model = new THREE.Group(), pivot = L(0.82, 0, 0.34); tip.name = 'tipped'; model.name = 'valley';
  tip.position.copy(pivot); tip.rotation.x = TILT; model.position.copy(pivot).negate(); tip.add(model); group.add(tip);
  const world = new THREE.Group(); world.name = 'land-model'; world.scale.setScalar(u); put(model, world, 0, 0, 0);
  const stream = water();
  world.add(...land(), firs(), ...houses(), ...windows(LIT), ...stream.list);
  const mill = new THREE.Group(); mill.name = 'mill'; mill.position.set(1.315, 0.085, 0.11); mill.rotation.y = -0.5; const spin = wheel(); mill.add(spin); world.add(mill);
  const man = walker(); world.add(man);
  const lamp = glow(u, { color: 0xffb050, w: 0.13, power: 1.7 }), pool = glow(u, { color: 0xff9a40, w: 0.14, h: 0.09 }); pool.rotation.x = -Math.PI / 2;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffdc90, transparent: true })); core.name = 'lantern'; world.add(core);
  lamp.scale.setScalar(1 / u); pool.scale.setScalar(1 / u); world.add(lamp, pool);
  const fadeMan = fader(man), fadeCore = fader(core);
  // a warm pool of light under the cluster, and low mist at the foot of the hills
  const hearth = glow(u, { color: 0xff8a30, w: 0.85, h: 0.45 }); hearth.rotation.x = -Math.PI / 2; put(model, hearth, 0.8, 0.075, -0.02);
  const low = [[0.33, 0.085, -0.12, 0.36], [1.34, 0.09, -0.1, 0.36], [0.8, 0.095, -0.31, 0.95]].map(([x, y, z, w], i) => put(model, mist(u, { color: 0x93a4cc, w, h: 0.11, seed: i + 5 }), x, y, z));
  const smoke = [1, 4].map((n, i) => {
    const h = HOUSES[n], s = shapeOf(h[2] * BIG), at = L(h[0], height(h[0], h[1]) + s.wall + s.rise * 0.9, h[1]).sub(pivot).applyAxisAngle(new THREE.Vector3(1, 0, 0), TILT).add(pivot);
    const m = steam(u, { w: 0.12, h: 0.32, color: 0xd8dcf0 }); m.position.copy(at); group.add(m); return m;
  });
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const back = between(v, 8.35, 9.55), dusk = between(v, 0.6, 4.6);
    const d = dusk * dusk * (3 - 2 * dusk) * (1 - back * back * (3 - 2 * back));
    U.d.value = d; U.v.value = v; U.off.value = back; U.warm.value = between(v, 2.3, 5.0) * (1 - back);
    spin.rotation.z = -ph * Math.PI * 2 * 0.8;                       // 8 of 10 paddles round: seamless
    // the walker comes home up the lane
    const k = between(v, 1.0, 6.2), show = between(v, 0, 0.4) * (1 - between(v, 6.25, 6.8));
    stream.path.getPointAt(Math.min(0.999, k), P); stream.path.getTangentAt(Math.min(0.999, k), Q);
    const step = Math.sin(v * 9) * Math.min(1, k * 8, (1 - k) * 8), over = Math.max(0, 1 - Math.abs(P.z - 0.222) / 0.055);
    man.position.set(P.x, 0.022 + over * 0.024 + Math.abs(step) * 0.003, P.z); man.rotation.y = Math.atan2(Q.x, Q.z); man.scale.setScalar(1.25);
    man.legs[0].rotation.x = step * 0.6; man.legs[1].rotation.x = -step * 0.6; fadeMan(show);
    core.position.set(P.x - 0.028, man.position.y + 0.045, P.z + 0.01); fadeCore(show);
    lamp.position.set(core.position.x, core.position.y, core.position.z + 0.012); pool.position.set(core.position.x, man.position.y + 0.006, core.position.z);
    lamp.set(show * (0.35 + 0.65 * d), ph); pool.set(show * 0.7 * d, ph);
    hearth.set(0.34 * between(v, 2.3, 5.0) * (1 - back), ph);
    haze.set(0.25 + 0.5 * d, ph); low.forEach((m, i) => m.set(0.15 + 0.75 * d, ph + i * 0.3));
    smoke.forEach((m, i) => m.set(1.1 + 0.6 * inOut(v, 0.5, 2, 8, 1.5), (ph * 3 + i * 0.4) % 1));
  } };
}
export const SCENES = { 'q-village-dusk': make };
