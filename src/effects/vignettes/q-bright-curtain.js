// 明るい light; bright (w1532350): a dim room with a tall window, dark green curtains shut but for a blade of sun, a table
// with a carafe, a bowl of oranges, a book and a plant, all murky. Two hands take the curtain edges and draw them apart in
// one long pull: light floods in and every colour wakes. Loop 9 s: 0-0.5 dim; 0.3-1.3 the hands come; 1.5-3.4 they pull;
// 3.6-4.3 they leave; 4-6.4 the bright room holds; 6.2-6.9 they return; 7-8.4 they close; 8.4-9 they leave, dim.
import * as THREE from 'three';
import { acts, inOut, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { G } from '../pieces/shape-kit.js';
import { WIN, TABLE, CARAFE, COMMON, END, shared, roomMat, walls, floor, table, things, carafe } from './q-bright-curtain-parts.js';

const LOOP = 9, SHUT = 0.007, OPEN = 0.29, MOTES = 70;
const GRIP_Y = [0.84, 0.78], CLOTH_Z = WIN.z + 0.095, BAR = 0.02;        // where each hand holds; the gathered edge
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);                  // a long soft pull
const open = (v) => ease(between(v, 1.55, 3.55)) - ease(between(v, 6.9, 8.4));

// one curtain as a sheet: s runs from the fixed outer edge to the free inner edge; the folds deepen as it gathers
function curtain(U, name) {
  const uni = { ...U, uOuter: { value: 0 }, uInner: { value: 1 }, uLag: { value: 0 }, uHold: { value: 0.7 }, uPinch: { value: 0 } };
  const geo = new THREE.PlaneGeometry(1, 1, 132, 30).translate(0.5, 0.5, 0);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.DoubleSide,
    vertexShader: `uniform float uOuter, uInner, uLag, uHold, uPinch; varying vec3 vP, vN; varying vec2 vS; varying float vFold;
      void main() {
        float s = position.x, h = position.y;
        float inner = uInner + uLag * abs(h - uHold) * 1.5;
        inner += sign(inner - uOuter) * 0.026 * uPinch * exp(-pow((h - uHold) / 0.085, 2.0));   // gathered into the fist
        float w = inner - uOuter;
        float bunch = 1.0 - clamp((abs(w) - 0.1) / 0.33, 0.0, 1.0);
        float amp = mix(0.017, 0.034, bunch) * (0.65 + 0.35 * (1.0 - h));
        float a = s * 6.2832 * 4.5 + 0.6;
        float x = uOuter + w * s + 0.006 * sin(a * 0.5 + h * 3.0) * (1.0 - h) * s * (1.0 - s) * 4.0;
        float y = mix(0.025, 1.075, h) - 0.012 * (0.5 - 0.5 * cos(a)) * smoothstep(0.93, 1.0, h);
        float flat_ = 1.0 - 0.9 * smoothstep(0.86, 1.0, s) * (1.0 - smoothstep(0.08, 0.24, abs(h - uHold)));
        float z = ${(WIN.z + 0.095).toFixed(3)} + amp * sin(a) * flat_;
        float slope = amp * cos(a) * 6.2832 * 4.5 / w;
        vN = normalize(vec3(-slope * 0.8, 0.0, 1.0)); vS = vec2(s, h); vFold = sin(a); vP = vec3(x, y, z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, z, 1.0);
      }`,
    fragmentShader: `varying vec3 vP, vN; varying vec2 vS; varying float vFold; ${COMMON}
      void main() {
        vec3 c = vec3(0.012, 0.115, 0.055);
        c *= 0.72 + 0.34 * vFold;
        vec3 col = room(c, normalize(vN), vP, 0.0, 0.05);
        col += vec3(1.0, 0.72, 0.3) * smoothstep(0.95, 1.0, vS.x) * (0.5 - 0.3 * uK);
        gl_FragColor = vec4(col, 1.0); ${END}
      }`,
  }));
  m.name = name; m.frustumCulled = false; m.userData.uni = uni; return m;
}

// outside: sky, soft green hills, a few round trees
function view(U) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.92).translate(WIN.cx, (WIN.y0 + WIN.y1) / 2, WIN.z - 0.045), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vQ; uniform float uK;
      float disc(vec2 c, float r) { return 1.0 - smoothstep(r - 0.004, r + 0.004, length(vQ - c)); }
      void main() {
        vec3 col = mix(vec3(0.45, 0.7, 0.88), vec3(0.11, 0.36, 0.8), smoothstep(0.45, 1.0, vQ.y));
        float cl = max(max(disc(vec2(0.64, 0.86), 0.05), disc(vec2(0.7, 0.88), 0.065)), disc(vec2(0.77, 0.855), 0.045)) * step(0.84, vQ.y);
        col = mix(col, vec3(0.95), cl);
        float h1 = 0.52 + 0.07 * sin(vQ.x * 7.0 + 1.0);
        col = mix(col, vec3(0.19, 0.46, 0.2), 1.0 - smoothstep(h1 - 0.004, h1 + 0.004, vQ.y));
        float h2 = 0.41 + 0.06 * sin(vQ.x * 9.0 + 4.0);
        col = mix(col, vec3(0.3, 0.55, 0.1), 1.0 - smoothstep(h2 - 0.004, h2 + 0.004, vQ.y));
        float tr = max(max(disc(vec2(1.08, 0.64), 0.07), disc(vec2(1.13, 0.6), 0.055)), disc(vec2(1.04, 0.58), 0.055));
        col = mix(col, vec3(0.06, 0.27, 0.09), tr);
        col += vec3(0.16, 0.1, 0.03) * exp(-18.0 * length(vQ - vec2(0.57, 0.99)));
        col = mix(vec3(1.0, 0.72, 0.32), col, smoothstep(0.0, 0.3, uK));
        gl_FragColor = vec4(col, 1.0); ${END}
      }`,
  }));
  m.name = 'view'; m.frustumCulled = false; return m;
}

// light in the air and on the table (added light): the beam, the spot the carafe throws
function beam(U) {
  const pos = [], idx = [];
  for (let k = 0; k < 3; k++) {                                // three upright sheets: each shows as a slanting band
    const o = pos.length / 3;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) pos.push(j / 8, i / 8, k - 1);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const q = o + i * 9 + j; idx.push(q, q + 1, q + 9, q + 1, q + 10, q + 9); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform float uGap; varying vec3 vQ;
      void main() {
        float h = position.x, t = position.y, a = position.z;
        vec3 p = vec3(${WIN.cx.toFixed(3)} + a * uGap * 0.75, mix(0.5, ${WIN.y1.toFixed(3)}, h), ${(WIN.z + 0.12).toFixed(3)}) + vec3(-0.42, -0.64, 0.66) * t * 0.7;
        p.y = max(p.y, 0.02); vQ = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `uniform float uK; varying vec3 vQ;
      void main() {
        float across = smoothstep(0.0, 0.3, vQ.x) * (1.0 - smoothstep(0.7, 1.0, vQ.x));
        float along = (1.0 - smoothstep(0.3, 1.0, vQ.y)) * smoothstep(0.0, 0.2, vQ.y);
        float streak = 0.75 + 0.25 * sin(vQ.x * 17.0 + vQ.z * 2.0);
        gl_FragColor = vec4(vec3(1.0, 0.82, 0.5) * across * along * streak * mix(0.045, 0.06, uK), 1.0); ${END}
      }`,
  }));
  m.name = 'beam'; m.frustumCulled = false; m.renderOrder = 5; return m;
}
function spot(U) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.11).rotateX(-Math.PI / 2 + 0.3).translate(CARAFE.x - 0.02, TABLE + 0.024, CARAFE.z + 0.13), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uK; varying vec2 vQ;
      void main() {
        float r = length(vQ);
        float a = (1.0 - smoothstep(0.2, 1.0, r)) * 0.35 + exp(-30.0 * (r - 0.55) * (r - 0.55)) * 0.3 + exp(-25.0 * dot(vQ - vec2(0.15, 0.05), vQ - vec2(0.15, 0.05))) * 0.8;
        gl_FragColor = vec4(vec3(0.85, 0.95, 1.0) * a * uK * uK, 1.0); ${END}
      }`,
  }));
  m.name = 'spot'; m.renderOrder = 4; return m;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), U = shared();
  const set = new THREE.Group(); set.name = 'room'; set.position.copy(L(0, 0, 0)); set.scale.setScalar(u); group.add(set);
  const back = walls(U);
  back.onBeforeRender = () => U.uInv.value.copy(set.matrixWorld).invert();
  const curtains = [curtain(U, 'curtain-left'), curtain(U, 'curtain-right')];
  // the floor and the table top tip a little toward the viewer, so the window's shapes of light show on them
  const tip = (angle, y, z, ...list) => {
    const g = new THREE.Group(), in_ = new THREE.Group(); g.name = 'tipped'; g.position.set(0, y, z); g.rotation.x = angle;
    in_.position.set(0, -y, -z); in_.add(...list); g.add(in_); return g;
  };
  set.add(back, view(U), ...curtains, tip(0.24, 0, -0.33, floor(U)), tip(0.27, TABLE, 0.08, table(U), things(U), carafe(U), spot(U)), beam(U));

  // two real hands, backs toward us, the fingers hooking round the free edge of the cloth
  const hands = [-1, 1].map((s, i) => {
    const h = realHand(1, { side: s < 0 ? 'L' : 'R', size: 0.27, skin: 'light', sleeve: 0x5878a8, arm: 0.42 });
    set.add(h.group);
    const tints = [];
    h.group.traverse((o) => {
      if (!o.isMesh) return;
      o.material.transparent = true; o.renderOrder = 6;
      tints.push({ m: o.material, color: o.material.color.clone(), glow: o.material.emissive.clone() });
    });
    return { h, s, y: GRIP_Y[i], tints };
  });
  const grey = new THREE.Color(), dim = new THREE.Color(0.2, 0.175, 0.16);
  // the hands live in the same light as the room: dim grey-brown, then their own colour
  function light({ m, color, glow }, k, alpha) {
    for (const [out, from] of [[m.color, color], [m.emissive, glow]]) {
      const lum = 0.3 * from.r + 0.55 * from.g + 0.15 * from.b;
      out.copy(from).lerp(grey.setRGB(lum, lum, lum), 0.65 * (1 - k));
      out.r *= lerp(dim.r, 1, k); out.g *= lerp(dim.g, 1, k); out.b *= lerp(dim.b, 1, k);
    }
    m.opacity = alpha;
  }

  // dust hanging in the beam
  const dust = new THREE.InstancedMesh(G.sphere(0.0046), new THREE.MeshBasicMaterial({ color: 0xffe7b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), MOTES);
  dust.name = 'dust'; dust.frustumCulled = false; dust.userData.flies = true; dust.renderOrder = 7; set.add(dust);
  const m4 = new THREE.Matrix4();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const o = open(v), gap = lerp(SHUT, OPEN, o), k = Math.pow(o, 0.8);
    U.uGap.value = gap; U.uK.value = k;
    // the bottom of the cloth trails the hand while it moves
    const vel = (open(v + 0.06) - open(v - 0.18)) / 0.24;
    curtains.forEach((c, i) => {
      const s = i ? 1 : -1, n = c.userData.uni;
      n.uOuter.value = WIN.cx + s * (WIN.hw + 0.06); n.uInner.value = WIN.cx + s * gap; n.uLag.value = -s * 0.055 * vel;
    });
    const here = Math.max(inOut(v, 0.3, 0.9, 3.85, 0.75), inOut(v, 5.9, 0.9, 8.55, 0.45));
    const close = Math.max(inOut(v, 0.95, 0.5, 3.6, 0.45), inOut(v, 6.5, 0.45, 8.4, 0.35));   // fingers round the edge
    hands.forEach(({ h, s, y, tints }, i) => {
      const away = 1 - here, hold = h.grip(BAR);
      if (close > 0) h.pose('open', hold, close); else h.pose('relaxed', 'open', here);
      const at = [WIN.cx + s * (gap + 0.2 * away), y - 0.14 * away, CLOTH_Z + 0.1 * away + 0.035 * (1 - close)];
      h.place({ at, by: 'grip', fingers: [-s, 0.36 + 0.12 * (1 - close), 0], palm: [0, 0, -1], elbow: [at[0] + s * 0.66, at[1] - 0.34, CLOTH_Z + 0.16] });
      h.group.visible = here > 0.001;
      for (const tint of tints) light(tint, k, Math.min(1, here * 1.6));
      const cloth = curtains[i].userData.uni; cloth.uHold.value = (y - 0.025) / 1.05; cloth.uPinch.value = close;
    });
    // motes drift down the beam; each turns a whole number of times a loop
    const p = v / LOOP;
    for (let i = 0; i < MOTES; i++) {
      const tt = (rand(i, 1) + p * (1 + (i % 2))) % 1, a = rand(i, 2) * 2 - 1, h = lerp(0.5, 1.0, rand(i, 3));
      const x = WIN.cx + a * gap * 1.1 - 0.42 * tt * 0.72 + 0.012 * Math.sin(2 * Math.PI * (p * 3 + rand(i, 4)));
      const y = h - 0.64 * tt * 0.72, z = WIN.z + 0.1 + 0.66 * tt * 0.72;
      const sc = Math.sin(Math.PI * tt) * (0.5 + rand(i, 5)) * (0.25 + 0.75 * k) * (y > 0.06 ? 1 : 0);
      m4.makeScale(sc, sc, sc).setPosition(x, y, z); dust.setMatrixAt(i, m4);
    }
    dust.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-bright-curtain': make };
