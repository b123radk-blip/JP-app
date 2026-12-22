// 冬 winter (w1446070): a street corner on a winter night. Heavy snow falls through one lamp's warm cone; bare tree, icicles,
// a wall and a bench under snow. Loop 10 s: 0.1-3.7 a woman comes out of the dark at the back right, shoulders hunched, hands
// in her pockets, breath clouding; 3.7-5.6 she stops under the lamp and pulls her scarf up; 5.6-8.7 she walks on to the front
// left and fades (7.7-8.7); 8.7-10 the empty corner, her footprints slowly filling with snow (gone before they are made again).
import * as THREE from 'three';
import { acts, inOut, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { frame, reach, smooth, V3 } from './toy-people-kit.js';
import { BODY, soft } from './q-want-watch-parts.js';
import { ground, lamp, tree, wallBench, woman, mist, floorY, LAMP } from './q-winter-street-parts.js';

const S = 0.94, LOOP = 10, CYCLE = 0.24,   // S: she is scaled so her hat passes under the lantern
  UP = V3(0, 1, 0);
const P = [[1.33, -0.25], [0.87, 0.06], [0.39, 0.27]];
const LEN = [0, 1].map((i) => Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]));
// distance walked: two legs, each easing in and out over 0.4 s
const ease = (v, a, b, r = 0.4) => {
  const T = b - a, x = Math.max(0, Math.min(T, v - a)), k = 1 / (T - r);
  return x < r ? k * x * x / (2 * r) : x > T - r ? 1 - k * (T - x) ** 2 / (2 * r) : k * (x - r / 2);
};
const dist = (v) => LEN[0] * ease(v, 0, 3.8) + LEN[1] * ease(v, 5.5, 8.9);
const at = (d) => {
  const i = d <= LEN[0] ? 0 : 1, k = (d - i * LEN[0]) / LEN[i];
  return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)];
};
const YAW = [0, 1].map((i) => Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]));
const sides = (yaw) => [V3(Math.sin(yaw), 0, Math.cos(yaw)), V3(Math.cos(yaw), 0, -Math.sin(yaw))];

// falling snow: camera-facing soft discs moved in the vertex shader; warm and bright inside the lamp's cone
function snowfall(u, n = 460) {
  const geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2);
  geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.instanceCount = n;
  const a = [], b = [];
  for (let i = 0; i < n; i++) {
    const near = i % 3 === 0, size = i % 19 === 0 ? 0.017 : 0.0055 + 0.0065 * rand(i, 3) ** 2;
    const x = near ? LAMP.x + (rand(i, 1) - 0.5) * 0.55 : 0.2 + rand(i, 1) * 1.22, z = near ? LAMP.z + (rand(i, 2) - 0.4) * 0.35 : -0.33 + rand(i, 2) * 0.66;
    a.push(x, rand(i, 4), z, size); b.push(rand(i, 5) * 6.283, size > 0.01 ? 3 : 2, 0.008 + 0.022 * rand(i, 6), 1 + Math.floor(rand(i, 7) * 2));
  }
  geo.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); geo.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(b), 4));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ph: { value: 0 }, u: { value: u }, lamp: { value: new THREE.Vector3(LAMP.x, LAMP.y, LAMP.z) } },
    vertexShader: `attribute vec4 a; attribute vec4 b; uniform float ph, u; uniform vec3 lamp; varying vec2 q; varying vec3 col; varying float al;
      void main(){
        float f = fract(a.y - ph * b.y), y = 0.02 + f * 1.16;
        vec3 c = vec3(a.x + sin(6.2832 * ph * b.w + b.x) * b.z + 0.012 * sin(6.2832 * ph * 3.0 + f * 9.0 + b.x), y, a.z);
        float down = clamp((lamp.y - 0.03 - y) / 0.9, 0.0, 1.0), rad = 0.06 + 0.3 * down;
        float in_ = (1.0 - smoothstep(rad * 0.6, rad * 1.15, length(c.xz - lamp.xz))) * step(y, lamp.y - 0.03);
        col = mix(vec3(0.70, 0.80, 1.0), vec3(1.0, 0.92, 0.72), in_);
        al = (0.6 + 0.4 * in_) * smoothstep(0.0, 0.12, f) * smoothstep(0.0, 0.1, 1.0 - f);
        q = position.xy;
        vec4 m = modelViewMatrix * vec4(c * u, 1.0);
        m.xy += position.xy * a.w * u * length(modelMatrix[0].xyz);
        gl_Position = projectionMatrix * m;
      }`,
    fragmentShader: 'varying vec2 q; varying vec3 col; varying float al; void main(){ float d = length(q); if (d > 1.0) discard; gl_FragColor = vec4(col, al * (1.0 - smoothstep(0.45, 1.0, d))); }' });
  const m = new THREE.Mesh(geo, mat); m.name = 'snowfall'; m.frustumCulled = false; m.userData.flies = true; m.renderOrder = 3;
  return m;
}

// footprints: one where each step lands; when it lands is found from the distance
function prints(u) {
  const list = [], total = LEN[0] + LEN[1];
  for (let i = 0; ; i++) {
    const d = i * CYCLE / 2 + 0.01;
    if (d > total) break;
    let t = 0; while (t < 9 && dist(t) < d) t += 0.02;
    const [x, z] = at(d), yaw = YAW[d <= LEN[0] ? 0 : 1], [fwd, side] = sides(yaw), sx = i % 2 ? 1 : -1;
    const px = x + fwd.x * 0.05 + side.x * sx * 0.048, pz = z + fwd.z * 0.05 + side.z * sx * 0.048;
    list.push({ t, x: px, z: pz, yaw });
  }
  const g = new THREE.SphereGeometry(1, 20, 12).scale(0.034 * u, 0.006 * u, 0.058 * u);
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.85 }), list.length);
  m.name = 'footprints'; m.frustumCulled = false; m.userData.flies = true; m.renderOrder = 1;
  const o = new THREE.Object3D(), c = new THREE.Color(), deep = new THREE.Color(0x172658), cold = new THREE.Color(0x8fa5da), warm = new THREE.Color(0xf0c88e), snow = new THREE.Color();
  const step = (v) => {
    list.forEach((p, i) => {
      const age = ((v - p.t) % LOOP + LOOP) % LOOP, fill = smooth((age - 1.5) / 6.8), there = smooth(age / 0.15) * (1 - smooth((age - 7.2) / 1.6));
      o.position.set(p.x * u, (floorY(p.z) + 0.002) * u, p.z * u); o.rotation.set(Math.atan(0.25), p.yaw, 0, 'XYZ'); o.scale.setScalar(Math.max(1e-4, there * (1 - 0.25 * fill))); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      const lit = 1 - smooth((Math.hypot((p.x - LAMP.x) / 0.42, (p.z - 0.03) / 0.3) - 0.3) / 0.85);
      snow.copy(cold).lerp(warm, lit);
      m.setColorAt(i, c.copy(deep).lerp(snow, 0.12 + 0.88 * fill));
    });
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  };
  step(0);
  return { mesh: m, step };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const her = woman(u), snow = snowfall(u), feet = prints(u);
  const shadow = soft(u, 0.13, 0.085, 0x0a1030, 0.6, 'shadow', { add: false, flat: true });
  shadow.rotation.x = Math.atan(0.25);
  const puffs = [0.9, 2.6, 4.45, 6.3].map((te) => {
    const g = new THREE.Group(); g.name = 'breath';
    const parts = [0, 1, 2, 3].map((i) => { const s = soft(u, 1, 1, 0xd4e0ff, 0.6, 'breath', { add: false }); s.userData.flies = true; g.add(s); return s; });
    set.add(g);
    return { te, g, parts };
  });
  const tall = new THREE.Group(); tall.name = 'her'; tall.scale.setScalar(S); tall.add(her.root, her.limbs);
  set.add(mist(u), ground(u), lamp(u), tree(u), wallBench(u), feet.mesh, shadow, tall, snow);

  const M = new THREE.Matrix4();
  const place = (obj, pos, up, front) => { frame(pos, up, front, M); obj.quaternion.setFromRotationMatrix(M); obj.position.copy(pos).multiplyScalar(u); };
  const bone = (mesh, a, b, front) => place(mesh, a, V3().subVectors(b, a), front);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    snow.material.uniforms.ph.value = (((A.u < 0 ? t : v) / LOOP) % 1 + 1) % 1;
    feet.step(v);
    const d = dist(v), [x, z] = at(d), phase = d / CYCLE;
    const walk = inOut(v, 0, 0.3, 3.45, 0.35) + inOut(v, 5.5, 0.35, 8.6, 0.3);
    const stop = inOut(v, 3.4, 0.6, 5.3, 0.6);
    const pull = inOut(v, 3.75, 0.55, 5.0, 0.55);                                         // both hands to the scarf
    const up = between(v, 4.15, 4.5) - between(v, 8.95, 9.4);                             // the scarf stays up until she is gone
    const shiver = inOut(v, 5.0, 0.15, 5.45, 0.2) * Math.sin(v * 38);
    const yaw = lerp(lerp(YAW[0], YAW[1], smooth((v - 3.6) / 2.2)), -0.3, stop);
    const k = smooth(between(v, 0.15, 1.2)) * (1 - smooth(between(v, 7.8, 8.8)));
    her.fade(k);

    const floor = floorY(z), dip = walk * 0.007 * Math.abs(Math.sin(phase * Math.PI * 2));
    her.root.position.set(x / S * u, (floor / S - dip) * u, z / S * u); her.root.rotation.y = yaw;
    her.torso.rotation.set(0.14 + 0.03 * walk + 0.05 * pull, 0, 0.018 * shiver + 0.025 * walk * Math.sin(phase * Math.PI * 2), 'YXZ');
    her.head.rotation.set(0.12 - 0.08 * stop + 0.14 * pull, -0.1 * pull + 0.05 * shiver, 0, 'YXZ');
    const rise = smooth(Math.max(0, up));
    her.scarf.position.y = (0.69 - 0.42 + 0.019 * rise) * u; her.scarf.scale.setScalar(1 + 0.03 * rise);
    her.tail.rotation.set(-0.08 * walk - 0.16 * pull, 0, 0.07 * walk * Math.sin(phase * Math.PI * 2));
    her.root.updateMatrix(); her.torso.updateMatrix();
    const R = her.root.matrix, TM = new THREE.Matrix4().multiplyMatrices(R, her.torso.matrix);
    const [fwd, side] = sides(yaw);
    const pt = (m, px, py, pz) => V3(px * u, py * u, pz * u).applyMatrix4(m).divideScalar(u);

    for (const leg of her.legs) {
      const p = ((phase + (leg.sx > 0 ? 0 : 0.5)) % 1 + 1) % 1, stance = p < 0.5;
      const step = (stance ? 0.06 - p * CYCLE : -0.06 + smooth((p - 0.5) * 2) * 0.12) / S, lift = stance ? 0 : 0.03 * Math.sin((p - 0.5) * 2 * Math.PI);
      const hip = pt(R, leg.sx * 0.042, BODY.hip - 0.002, 0);
      const foot = V3(x / S, 0, z / S).addScaledVector(side, leg.sx * 0.048).addScaledVector(fwd, step * walk);
      foot.y = floorY(foot.z * S) / S + BODY.ankle + lift * walk;
      const r = reach(hip, foot, BODY.thigh, BODY.shin, fwd);
      bone(leg.thigh, hip, r.mid, fwd); bone(leg.shin, r.mid.clone().lerp(r.end, 0.42), r.end, fwd);      // only what shows under the coat
      place(leg.shoe, r.end, UP, fwd);
    }
    for (const arm of her.arms) {
      const sh = pt(TM, arm.sx * 0.085, 0.622 - BODY.hip, -0.004);
      const pocket = pt(TM, arm.sx * 0.083, 0.425 - BODY.hip, 0.036);
      const chin = pt(TM, arm.sx * 0.064, 0.6 - BODY.hip + 0.012 * rise, 0.1);
      const wrist = pocket.lerp(chin, pull).addScaledVector(fwd, 0.04 * Math.sin(Math.PI * pull));
      const pole = side.clone().multiplyScalar(arm.sx).addScaledVector(fwd, -0.7).addScaledVector(UP, -0.6 * pull);
      const r = reach(sh, wrist, BODY.upper, BODY.fore, pole);
      bone(arm.upper, sh, r.mid, side); bone(arm.fore, r.mid, r.end, side);
      const dir = V3(0, -1, 0).addScaledVector(side, -arm.sx * 0.3).lerp(V3(0, 1, 0).addScaledVector(side, -arm.sx * 0.5).addScaledVector(fwd, -0.15), pull).normalize();
      place(arm.palm, r.end, dir, side.clone().multiplyScalar(-arm.sx).lerp(fwd.clone().negate(), pull));
      arm.palm.visible = pull > 0.08;                                                     // otherwise it is in the pocket
    }
    shadow.position.set(x * u, (floor + 0.006) * u, z * u); shadow.material.opacity = 0.6 * k;

    for (const q of puffs) {
      const age = v - q.te, life = 1.5, f = age / life;
      q.g.visible = f > 0 && f < 1;
      if (!q.g.visible) continue;
      const [bx, bz] = at(dist(q.te));                                                      // it hangs where she breathed it out
      const here = smooth(between(q.te, 0.15, 1.0) + 0.25) * (1 - smooth(between(q.te + age, 8.0, 8.8)));
      q.parts.forEach((s, i) => {
        const out = 0.09 + 0.15 * Math.sqrt(f) * (0.3 + 0.28 * i);                          // out to the side she faces
        s.position.set((bx - out + (rand(i, 9) - 0.5) * 0.03 * f) * u, (floorY(bz) + 0.615 + 0.07 * f + (rand(i, 8) - 0.35) * 0.05 * f) * u, (bz + 0.09) * u);
        s.scale.setScalar(0.022 + (0.034 + 0.014 * i) * Math.sqrt(f));
        s.material.opacity = 0.85 * smooth(f / 0.15) * (1 - smooth((f - 0.4) / 0.6)) * here;
      });
    }
  } };
}
export const SCENES = { 'q-winter-street': make };
