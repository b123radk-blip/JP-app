// Props of q-swim-race: the cut-open pool (tiles with wandering light, water surface, glass front), lane ropes, starting
// blocks, start lamp, and the swimmers (one live mesh each). Plan coordinates in u; everything here sits at L(0, 0, 0).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, live, limb, reach, V3, ball } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const K = 1.32;                                             // the swimmers' size
export const XL = 0.34, XR = 1.46, ZF = 0.34, ZB = -0.34;
export const water = (z) => 0.52 - z * 0.76;                      // the surface leans toward the viewer
export const floorY = (z) => 0.02 + (0.34 - z) * 0.44;
export const LANES = [0.22, 0, -0.22];                            // front to back

const HEAD = 'varying vec3 p; uniform float uU; void main(){ p = position / uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const CAUSTIC = `uniform float ph; varying vec3 p; const float T = 6.2831853;
  float web(vec2 q){ float a = T * ph; float s = sin(q.x * 31. + sin(q.y * 23. + a) * 1.7 + a) + sin(q.y * 37. + sin(q.x * 27. - a) * 1.6 - a) + sin((q.x + q.y) * 21. + a * 2.);
    return pow(max(0., 1. - abs(s) * .75), 3.); }`;
function mat(U, frag, o = {}) {
  return new THREE.ShaderMaterial({ uniforms: U, vertexShader: o.vs ?? HEAD, fragmentShader: `${CAUSTIC} void main(){ ${frag}\n#include <colorspace_fragment>\n}`, side: THREE.DoubleSide, transparent: !!o.clear, depthWrite: !o.clear });
}
// a sheet in plan units from fn(s, t) -> [x, y, z]
function quad(u, nu, nv, fn) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), a = g.attributes.position, q = g.attributes.uv;
  for (let i = 0; i < a.count; i++) { const [x, y, z] = fn(q.getX(i), q.getY(i)); a.setXYZ(i, x * u, y * u, z * u); }
  return g;
}

export function pool(u) {
  const group = new THREE.Group(); group.name = 'pool';
  const U = { ph: { value: 0 }, uU: { value: u } };
  const add = (name, geo, m, order = 0) => { const k = new THREE.Mesh(geo, m); k.name = name; k.renderOrder = order; group.add(k); return k; };
  add('floor', quad(u, 2, 2, (s, t) => { const z = ZF + (ZB - ZF) * t; return [XL + (XR - XL) * s, floorY(z), z]; }), mat(U, `
    vec3 c = vec3(.18, .72, .78);
    for (int i = 0; i < 3; i++) { float zl = .22 - .22 * float(i); float bar = step(abs(p.z - zl), .022) * step(${(XL + 0.09).toFixed(2)}, p.x) * step(p.x, ${(XR - 0.09).toFixed(2)}); c = mix(c, vec3(.02, .13, .3), bar); }
    vec2 g = abs(fract(p.xz * 18.) - .5); c *= 1. - .2 * step(.45, max(g.x, g.y));
    c += vec3(.55, .9, .85) * web(p.xz) * .55; gl_FragColor = vec4(c, 1.);`));
  const tiles = `vec2 g = abs(fract(vec2(p.x + p.z, p.y) * 18.) - .5); float line = step(.45, max(g.x, g.y));
    float h = clamp((p.y - .1) / .65, 0., 1.); vec3 c = mix(vec3(.03, .3, .46), vec3(.1, .6, .72), h); c *= 1. - .18 * line; c += vec3(.4, .8, .8) * web(vec2(p.x + p.z, p.y * 1.4)) * .22;`;
  add('back-wall', quad(u, 2, 2, (s, t) => { const x = XL + (XR - XL) * s; return [x, floorY(ZB) + (water(ZB) - floorY(ZB)) * t, ZB]; }), mat(U, tiles + ' gl_FragColor = vec4(c, 1.);'));
  for (const x of [XL, XR]) add('end-wall', quad(u, 2, 2, (s, t) => { const z = ZF + (ZB - ZF) * s; return [x, floorY(z) + (water(z) - floorY(z)) * t, z]; }), mat(U, tiles + ' gl_FragColor = vec4(c * .9, 1.);'));
  add('surface', quad(u, 50, 20, (s, t) => { const z = ZF + (ZB - ZF) * t; return [XL + (XR - XL) * s, water(z), z]; }), mat(U, `
    float w = web(p.xz * .8 + vec2(.3, .1)); float a = .16 + .42 * w; vec3 c = mix(vec3(.12, .72, .85), vec3(.9, 1., 1.), w);
    gl_FragColor = vec4(c, a);`, { clear: true, vs: `varying vec3 p; uniform float uU, ph; void main(){ vec3 q = position; p = q / uU;
      q.y += uU * .006 * (sin(p.x * 38. + ph * 6.2831853 * 6.) + sin(p.z * 44. - ph * 6.2831853 * 5. + p.x * 11.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }` }), 2);
  add('glass', quad(u, 2, 2, (s, t) => [XL + (XR - XL) * s, floorY(ZF) + (water(ZF) - floorY(ZF)) * t, ZF]), mat(U, `
    float h = (p.y - ${floorY(ZF).toFixed(3)}) / ${(water(ZF) - floorY(ZF)).toFixed(3)}; float shine = smoothstep(.02, 0., abs(fract(p.x * 1.3 - p.y * .9) - .5) - .03);
    gl_FragColor = vec4(mix(vec3(.05, .4, .65), vec3(.3, .85, .95), h), .13 + .06 * h + .07 * shine);`, { clear: true }), 3);
  // tiled rim, the water line and the deck under the blocks
  const tile = 0xdfe9ee, edge = 0x2b6f93, list = [];
  const bar = (a, b, r, c) => list.push([new THREE.TubeGeometry(new THREE.LineCurve3(V3(...a), V3(...b)), 1, r, 8), c]);
  bar([XL, water(ZF), ZF], [XR, water(ZF), ZF], 0.006, 0xc8fbff);
  bar([XL, water(ZB) + 0.012, ZB - 0.012], [XR, water(ZB) + 0.012, ZB - 0.012], 0.02, tile);
  bar([XL, floorY(ZF), ZF], [XR, floorY(ZF), ZF], 0.012, edge);
  for (const x of [XL, XR]) {
    bar([x, floorY(ZF), ZF], [x, water(ZF) + 0.02, ZF], 0.01, edge);
    bar([x, water(ZF) + 0.02, ZF], [x, water(ZB) + 0.02, ZB], 0.018, tile);
  }
  const slope = Math.atan(0.76);
  list.push([rbox(0.23, 0.03, (ZF - ZB) / Math.cos(slope), 0.008).rotateX(slope).translate(XL - 0.11, water(0) + 0.008, 0), tile]);
  const deck = new THREE.Shape(); deck.moveTo(ZF, floorY(ZF)); deck.lineTo(ZF, water(ZF)); deck.lineTo(ZB, water(ZB)); deck.lineTo(ZB, floorY(ZB)); deck.closePath();
  list.push([new THREE.ShapeGeometry(deck).rotateY(-Math.PI / 2).translate(XL - 0.004, 0, 0), 0x6f97ac]);
  list.push([rbox(0.03, water(0) + 0.1, 0.03, 0.008).translate(XL - 0.2, water(0) / 2, ZF - 0.1), 0x45697f]);
  // the hall behind: a tiled wall band with three dim windows, and the starter's lamp post
  list.push([rbox(1.3, 0.035, 0.03, 0.01).translate(0.92, 0.86, -0.46), 0x1d4058], [rbox(1.3, 0.025, 0.03, 0.01).translate(0.92, 1.16, -0.46), 0x1d4058]);
  for (let i = 0; i < 6; i++) list.push([rbox(0.018, 0.3, 0.02, 0.006).translate(0.3 + i * 0.25, 1.01, -0.46), 0x1d4058]);
  bar([0.17, water(-0.33), -0.36], [0.17, 1.08, -0.36], 0.008, 0x9fb4c4);
  list.push([rbox(0.06, 0.05, 0.045, 0.012).translate(0.17, 1.1, -0.36), 0x20303c]);
  for (const [i, z] of LANES.entries()) {                         // starting blocks
    const y = water(z), cap = [0xe23838, 0xf6c628, 0xf2f4f6][i];
    list.push([rbox(0.09, 0.075, 0.1, 0.012).translate(0.23, y + 0.035, z), 0x3d5d78]);
    list.push([rbox(0.19, 0.028, 0.15, 0.01).rotateZ(-0.1).translate(0.275, y + 0.08, z), 0xf4f7f8]);
    list.push([rbox(0.012, 0.024, 0.12, 0.004).translate(0.362, y + 0.064, z), cap]);
  }
  group.add(still(u, list, 'pool-frame', { glow: 0.28 }));
  return { group, step(ph) { U.ph.value = ph; } };
}

export function ropes(u) {
  const zs = [0.33, 0.11, -0.11, -0.33], N = 36;
  const beads = many([[new THREE.SphereGeometry(0.0095 * u, 8, 6).scale(1.35, 1, 1), 0xffffff]], N * 4, 0.45); beads.name = 'lane-ropes';
  const c = new THREE.Color();
  for (let i = 0; i < N * 4; i++) beads.setColorAt(i, c.setHex(Math.floor((i % N) / 3) % 2 ? 0xf4f6f2 : 0xe8302c));
  return { mesh: beads, step(ph) {
    zs.forEach((z, k) => {
      for (let i = 0; i < N; i++) {
        const x = XL + 0.02 + ((XR - XL - 0.04) * i) / (N - 1);
        beads.set(k * N + i, x * u, (water(z) + 0.008 + 0.005 * Math.sin(x * 30 + ph * 6.2831853 * 6 + k)) * u, z * u, 1);
      }
    });
    beads.commit();
  } };
}

// One swimmer: a racing suit from shoulder to knee, cap, goggles. put() takes joint places in plan units.
export function swimmer(u, cap) {
  const mesh = live(u * K, 'swimmer'), skin = 0xe8ae86, suit = 0x161c34;
  const torsoGeo = new THREE.LatheGeometry([[0.001, -0.03], [0.03, -0.02], [0.038, 0.005], [0.031, 0.055], [0.041, 0.105], [0.051, 0.145], [0.043, 0.176], [0.018, 0.192], [0.001, 0.196]].map(([r, y]) => new THREE.Vector2(r, y)), 20).scale(0.92, 1, 1.18);
  const torso = mesh.piece(torsoGeo, suit);
  const stripe = mesh.piece(new THREE.TorusGeometry(0.036, 0.0055, 6, 24).rotateX(Math.PI / 2).scale(1, 1, 1.18).translate(0, 0.05, 0), cap);
  const neck = mesh.piece(new THREE.CylinderGeometry(0.018, 0.022, 0.085, 12).translate(0, 0.213, 0), skin);
  // head: +x is the face, +y the crown
  const head = [
    [new THREE.SphereGeometry(0.049, 22, 16).scale(1, 1.02, 0.94), skin],
    [new THREE.SphereGeometry(0.0525, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.54).rotateZ(0.55).scale(1, 1.02, 0.96), cap],
    [new THREE.TorusGeometry(0.0485, 0.0042, 6, 28).rotateX(Math.PI / 2).rotateZ(0.08).translate(0, 0.006, 0), 0x10141c],
    [ball(0.015, 0.042, 0.008, 0.02, 0.6, 0.75, 1), 0x1a2030], [ball(0.015, 0.042, 0.008, -0.02, 0.6, 0.75, 1), 0x1a2030],
    [ball(0.006, 0.05, 0.012, 0.023), 0xbfe8ff],
    [ball(0.0095, 0.05, -0.01, 0), skin],
    [ball(0.008, 0.042, -0.027, 0, 0.6, 0.45, 1.5), 0xa85a50],
  ].map(([g, c]) => mesh.piece(g, c));
  const sides = [1, -1].map(() => ({
    arm: limb(mesh, [{ from: 0, to: 0.12, color: suit, r0: 0.024, r1: 0.022 }, { from: 0.1, to: 1, color: skin, r0: 0.02, r1: 0.012 }], { sides: 10, steps: 9 }),
    leg: limb(mesh, [{ from: 0, to: 0.55, color: suit, r0: 0.031, r1: 0.021 }, { from: 0.53, to: 1, color: skin, r0: 0.0195, r1: 0.012 }], { sides: 10, steps: 9 }),
    hand: mesh.piece(ball(0.021, 0, 0.012, 0, 0.55, 1.2, 0.9, 10), skin),
    foot: mesh.piece(ball(0.02, 0, 0.022, 0, 0.55, 1.5, 0.8, 10), skin),
  }));
  const built = mesh.build();
  // under its lane's water line the swimmer takes the colour of the water
  const W = { value: 0 };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, emissive: 0x333333, transparent: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = W;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uW;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * .25;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.08, .56, .72), .36 * step(vH, uW));');
  };
  built.material = m; built.name = 'swimmer'; built.frustumCulled = false;
  let j = null;
  const M = new THREE.Matrix4(), Z = V3(0, 0, 1), up = V3(), fr = V3(), p = V3();
  mesh.writer(() => {
    if (!j) return;
    const a = j.ang, dir = V3(Math.cos(a), Math.sin(a), 0), n = V3(-Math.sin(a), Math.cos(a), 0);
    const H = V3(j.hip[0], j.hip[1], j.z), S = V3().copy(H).addScaledVector(dir, 0.155);
    frame(M, H, dir, n); torso.put(M); stripe.put(M); neck.put(M);
    const hp = V3().copy(H).addScaledVector(dir, 0.245), h = j.head;
    M.makeRotationZ(h).multiply(new THREE.Matrix4().makeRotationY(j.yaw)).setPosition(hp); head.forEach((q) => q.put(M));
    [1, -1].forEach((s, i) => {
      const q = sides[i], hand = j.hands[i], foot = j.feet[i];
      const sh = V3().copy(S).add(p.set(0, 0, s * 0.05));
      const arm = reach(sh, V3(hand[0], hand[1], j.z + s * (0.055 + (hand[2] ?? 0))), 0.098, 0.105, V3(j.elbow[i][0], j.elbow[i][1], s * 0.7));
      q.arm.put(sh, arm.mid, arm.end);
      up.subVectors(arm.end, arm.mid).normalize(); frame(M, arm.end, up, fr.set(0, 0, 1)); q.hand.put(M);
      const hip = V3().copy(H).add(p.set(0, 0, s * 0.028));
      const leg = reach(hip, V3(foot[0], foot[1], j.z + s * 0.03), 0.122, 0.118, V3(Math.sin(-a) * 0.2 + 0.5, Math.cos(a), 0));
      q.leg.put(hip, leg.mid, leg.end);
      up.subVectors(leg.end, leg.mid).normalize().multiplyScalar(0.55).addScaledVector(dir, -0.2).add(p.set(j.toe, 0, 0)).normalize();
      frame(M, leg.end, up, Z); q.foot.put(M);
    });
  });
  function frame(m4, pos, yAxis, front) {
    const y = V3().copy(yAxis).normalize(), z = V3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = V3().crossVectors(y, z);
    m4.makeBasis(x, y, z).setPosition(pos); return front && m4;
  }
  return { mesh: built, put(joints, waterline, fade) {
    const k = (a) => a.map((x) => x / K);
    j = { ...joints, z: joints.z / K, hip: k(joints.hip), hands: joints.hands.map(k), feet: joints.feet.map(k) }; W.value = waterline * u; m.opacity = fade; built.visible = fade > 0.01; mesh.touch(); mesh.flush();
  } };
}

export const drops = (u, n, color, r, name, glow = 0.8) => {
  const d = many([[new THREE.SphereGeometry(r * u, 7, 5), color]], n, glow); d.name = name; d.userData.flies = true; return d;
};
