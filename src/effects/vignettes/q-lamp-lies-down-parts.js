// Props for q-lamp-lies-down: a bendable cast-iron street lamp, the paving by a canal, a doorstep and a cat. Unit space (u = 1).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { mat, rbox, solid, glow } from './scene-kit.js';
import { rand, lerp } from './timeline.js';

export const LAMP = { len: 0.9, foot: 0.056, straight: 0.66, globe: 0.06, rest: 0.098 };
const N = 56, S = 12, sm = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const radius = (s) => lerp(0.035, 0.022, sm(s / 0.8)) + 0.012 * Math.max(0, 1 - Math.abs(s - 0.02) / 0.06) + 0.009 * Math.max(0, 1 - Math.abs(s - 0.13) / 0.018) + 0.009 * Math.max(0, 1 - Math.abs(s - 0.63) / 0.016);

// one lamp: the post is one tube bent anew each frame along a spine given by its angle from upright at every length s
export function lamp(iron) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(solid(1, iron, 'foot', lathe([[0, 0], [0.062, 0], [0.064, 0.016], [0.048, 0.024], [0.042, 0.048], [0.034, 0.058], [0, 0.058]])));
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * S * 3), nor = new Float32Array((N + 1) * S * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, c = a + S, d = b + S; idx.push(a, b, c, b, d, c); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
  const post = new THREE.Mesh(geo, iron); post.name = 'post'; post.frustumCulled = false; g.add(post);
  const head = new THREE.Group(); head.name = 'lamp-head'; g.add(head);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(LAMP.globe, 32, 22), new THREE.MeshBasicMaterial({ color: 0xffcf80 })); bulb.name = 'globe'; head.add(bulb);
  head.add(solid(1, iron, 'cap', lathe([[0, 0.084], [0.012, 0.082], [0.016, 0.07], [0.04, 0.056], [0.058, 0.032], [0.052, 0.03], [0, 0.046]]), G.torus(LAMP.globe + 0.001, 0.004, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2), ball(0.011, 0, -LAMP.globe - 0.004, 0)));
  const halo = glow(1, { color: 0xffa546, w: 0.34, power: 2.2 }); g.add(halo);
  const pool = glow(1, { color: 0xff9a3c, w: 0.4, h: 0.26, power: 1.4 }); pool.rotation.x = -Math.PI / 2; g.add(pool);
  const P = new THREE.Vector3(LAMP.foot * 0, 0, 0), D = new THREE.Vector3(), T = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  // angle(s): from upright, + toward the facing d; yaw 0 faces -x, PI faces +x; reach: how far the post has come forward
  g.userData.shape = (angle, yaw, reach, light, stretch = 0) => {
    D.set(-Math.cos(yaw), 0, Math.sin(yaw)); side.set(D.z, 0, -D.x);
    P.set(0, LAMP.foot - 0.01, 0); const ds = LAMP.len / N;
    for (let i = 0; i <= N; i++) {
      const s = i * ds, th = angle(s), st = Math.sin(th), ct = Math.cos(th);
      T.copy(D).multiplyScalar(st).addScaledVector(Y, ct);
      if (i) { P.addScaledVector(T, ds); if (s > 0.08) P.y = Math.max(P.y, LAMP.rest); }
      up.crossVectors(side, T).normalize();
      const z = reach * sm(s / 0.34), r = radius(s);
      for (let j = 0; j < S; j++) {
        const a = j / S * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), k = (i * S + j) * 3;
        const nx = side.x * c + up.x * q, ny = side.y * c + up.y * q, nz = side.z * c + up.z * q;
        pos[k] = P.x + nx * r; pos[k + 1] = P.y + ny * r; pos[k + 2] = P.z + z + nz * r; nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    head.position.copy(P).addScaledVector(T, LAMP.globe * 0.85); head.position.z += reach; head.position.y = Math.max(head.position.y, LAMP.rest);
    head.quaternion.setFromUnitVectors(Y, T.negate()); head.scale.set(1 - stretch * 0.12, 1 + stretch * 0.3, 1 - stretch * 0.12);
    bulb.material.color.setRGB(0.25 + 0.75 * light, 0.14 + 0.55 * light, 0.07 + 0.25 * light);
    halo.position.copy(head.position); halo.position.z += 0.065; halo.set(0.7 * light);
    pool.position.set(head.position.x, 0.006, head.position.z + 0.02); pool.set(0.55 * light * Math.max(0.35, 1 - head.position.y * 0.55));
  };
  return g;
}

export function quay() {
  const g = new THREE.Group(); g.name = 'quay';
  const slabs = [], tone = [0x4a4c5c, 0x54556a, 0x434454];
  for (let r = 0; r < 6; r++) for (let c = 0, x = 0.13; x < 1.5; c++) { const w = Math.min(1.5 - x, 0.13 + rand(r, c) * 0.09); slabs.push([rbox(w - 0.007, 0.03, 0.093, 0.008).translate(x + w / 2, -0.015, -0.25 + r * 0.098), tone[(r + c * 2) % 3]]); x += w; }
  g.add(still(1, slabs, 'paving', { glow: 0.16, roughness: 0.8 }));
  const stone = mat.stone(1, 0x6a6a7a, { light: 0.12 });
  g.add(solid(1, stone, 'kerb', ...Array.from({ length: 6 }, (_, i) => rbox(0.224, 0.038, 0.06, 0.012).translate(0.245 + i * 0.228, 0.012, -0.325))));
  return g;
}

// the canal and the far bank: houses with a few lit windows, their light lying broken on the water
export function canal(xs) {
  const g = new THREE.Group(); g.name = 'canal';
  const U = { ph: { value: 0 } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.17), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ vec3 c = mix(vec3(.02, .035, .075), vec3(.06, .09, .17), q.y * 4. + .5); float a = 0.;
      ${xs.map((x) => `a += exp(-pow((q.x - ${(x - 0.93).toFixed(3)} + .006 * sin(q.y * 190. + ph * 6.2832 * 3.)) / .022, 2.)) * (.45 + .55 * sin(q.y * 240. - ph * 6.2832 * 4.));`).join('\n')}
      c += vec3(.9, .55, .2) * max(a, 0.) * .55; gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` }));
  water.position.set(0.93, 0.02, -0.44); water.name = 'water'; water.userData.U = U; g.add(water);
  const houses = [], lit = [];
  [[0.42, 0.15, 0.36], [0.56, 0.14, 0.47], [0.71, 0.17, 0.33], [0.88, 0.14, 0.52], [1.03, 0.17, 0.4], [1.19, 0.14, 0.49], [1.34, 0.17, 0.36]].forEach(([x, w, h], i) => {
    houses.push([rbox(w - 0.006, h - 0.1, 0.02, 0.006).translate(x, 0.1 + (h - 0.1) / 2, -0.465), i % 2 ? 0x1a2038 : 0x222844]);
    const roof = new THREE.Shape(); roof.moveTo(-w / 2, 0); roof.lineTo(0, 0.07); roof.lineTo(w / 2, 0); roof.closePath();
    houses.push([new THREE.ExtrudeGeometry(roof, { depth: 0.02, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }).translate(x, h - 0.002, -0.475), 0x141828]);
    for (let k = 0; k < 2; k++) if (rand(i, k + 5) > 0.45) lit.push([rbox(0.022, 0.03, 0.006, 0.004).translate(x - 0.028 + k * 0.056, h - 0.07 - rand(i, k) * 0.06, -0.452), 0x8a6a3a]);
  });
  g.add(still(1, houses, 'houses', { glow: 0.3 }), still(1, lit, 'windows', { glow: 0.9 }));
  return g;
}

export function doorway() {
  const g = new THREE.Group(); g.name = 'doorway';
  g.add(solid(1, mat.stone(1, 0x8a8494, { light: 0.14 }), 'door-stone', rbox(0.19, 0.42, 0.08, 0.012).translate(0.225, 0.21, -0.02), rbox(0.21, 0.035, 0.11, 0.01).translate(0.225, 0.43, -0.015),
    rbox(0.22, 0.038, 0.25, 0.012).translate(0.23, 0.019, 0.14)));
  g.add(solid(1, mat.wood(1, 0x2f5a52, { along: 'y', light: 0.18 }), 'door', rbox(0.12, 0.33, 0.014, 0.005).translate(0.225, 0.2, 0.024),
    ...[0.12, 0.28].map((y) => rbox(0.085, 0.11, 0.012, 0.006).translate(0.225, y, 0.031))));
  g.add(solid(1, mat.metal(0xc8a050), 'door-knob', ball(0.011, 0.263, 0.19, 0.045)));
  return g;
}

export function cat() {
  const g = new THREE.Group(); g.name = 'cat';
  const fur = 0xd8894a, pale = 0xf4dcb8, dark = 0xa85a28, one = (list, name) => still(1, list, name, { glow: 0.28, roughness: 0.95 });
  const body = new THREE.Group(); body.name = 'cat-body'; g.add(body);
  body.add(one([[G.capsule(0.043, 0.07, 0, 0, 0).rotateZ(Math.PI / 2), fur], [ball(0.05, 0.04, 0.002, 0), fur], [ball(0.038, -0.045, -0.008, 0.004), pale],
    ...[-0.02, 0.012, 0.045].map((x) => [G.torus(0.044, 0.006, Math.PI, 0, 0, 0).rotateY(Math.PI / 2).translate(x, 0.004, 0), dark])], 'cat-torso'));
  const head = new THREE.Group(); head.name = 'cat-head'; body.add(head);
  const ear = (z) => new THREE.ConeGeometry(0.019, 0.036, 16).rotateX(z * 0.3).translate(-0.004, 0.04, z * 0.027);
  head.add(one([[ball(0.043, 0, 0, 0, 0.95, 0.9, 1.05), fur], [ear(1), fur], [ear(-1), fur], [ball(0.018, -0.034, -0.012, 0.012), pale], [ball(0.018, -0.034, -0.012, -0.012), pale], [ball(0.006, -0.05, -0.004, 0), 0x8a3a30]], 'cat-face'));
  const eyes = new THREE.Group(); eyes.name = 'cat-eyes'; head.add(eyes);
  eyes.add(one([[ball(0.0065, -0.038, 0.01, 0.018), 0x1a1410], [ball(0.0065, -0.038, 0.01, -0.018), 0x1a1410]], 'cat-eye-pair'));
  const legs = [[-0.045, 0.024], [-0.045, -0.024], [0.05, 0.026], [0.05, -0.026]].map(([x, z]) => { const l = new THREE.Group(); l.name = 'cat-leg'; l.position.set(x, -0.015, z); l.add(one([[G.capsule(0.014, 0.045, 0, -0.03, 0), fur], [ball(0.016, -0.006, -0.058, 0, 1.2, 0.8, 1), pale]], 'cat-paw')); body.add(l); return l; });
  const tail = new THREE.Group(); tail.name = 'cat-tail'; tail.position.set(0.085, 0.01, 0); body.add(tail);
  tail.add(one([[tube([[0, 0, 0], [0.045, 0.012, 0], [0.072, 0.05, 0], [0.066, 0.095, 0]], 0.012), fur], [ball(0.0125, 0.066, 0.095, 0), dark]], 'cat-tail-fur'));
  g.userData = { body, head, eyes, legs, tail };
  return g;
}
