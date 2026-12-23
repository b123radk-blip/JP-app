// Props for ドア "door": the red panelled door in its white frame, the sea behind it, the meadow, the sheep, the gull, the wash.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const DW = 0.46, DH = 0.9;                       // the leaf, u
export const ground = (z) => 0.1 - z * 0.3;          // the meadow leans toward the viewer

export function door(u) {
  const g = new THREE.Group(); g.name = 'door';
  const red = mat.lacquer(0xcc1519), dark = mat.lacquer(0x900d13), white = mat.china(0xf2efe6), brass = mat.metal(0xd9a640);
  red.emissiveIntensity = 0.3; dark.emissiveIntensity = 0.25; for (const m of [red, dark]) { m.clearcoat = 0.15; m.clearcoatRoughness = 0.45; m.roughness = 0.68; }
  const post = (x) => rbox(0.07, DH + 0.03, 0.09, 0.012).translate(x, (DH + 0.03) / 2, -0.01);
  g.add(solid(u, white, 'frame', post(-DW / 2 - 0.036), post(DW / 2 + 0.036), rbox(DW + 0.15, 0.075, 0.095, 0.012).translate(0, DH + 0.053, -0.01), rbox(DW + 0.2, 0.025, 0.12, 0.008).translate(0, DH + 0.102, -0.008),
    rbox(0.09, 0.05, 0.11, 0.008).translate(-DW / 2 - 0.036, 0.02, -0.01), rbox(0.09, 0.05, 0.11, 0.008).translate(DW / 2 + 0.036, 0.02, -0.01)));
  g.add(solid(u, mat.stone(u, 0x9a968c), 'step', rbox(DW + 0.19, 0.06, 0.13, 0.012).translate(0, -0.028, -0.005)));
  const hinge = new THREE.Group(); hinge.name = 'hinge'; hinge.position.set(-DW / 2 * u, 0, 0.022 * u); g.add(hinge);
  const panels = [], fields = [], T = 0.034;
  const cx = DW / 2;
  for (const side of [1, -1]) for (const [y, h] of [[0.185, 0.23], [0.45, 0.2], [0.72, 0.25]]) for (const px of [-0.103, 0.103]) {
    const z = side * (T / 2 + 0.004), w = 0.155;
    for (const s of [-1, 1]) panels.push(rbox(w, 0.018, 0.016, 0.007).translate(cx + px, y + s * (h / 2), z), rbox(0.018, h, 0.016, 0.007).translate(cx + px + s * (w / 2), y, z));
    fields.push(rbox(w - 0.05, h - 0.05, 0.012, 0.006).translate(cx + px, y, side * (T / 2)));
  }
  hinge.add(solid(u, red, 'leaf', rbox(DW - 0.006, DH - 0.006, T, 0.006).translate(cx, DH / 2 + 0.002, 0), ...fields), solid(u, dark, 'mouldings', ...panels));
  const fittings = [];
  for (const y of [0.14, 0.76]) fittings.push(G.cyl(0.009, 0.009, 0.09, 0.004, y, 0.014, 0, 0, 0, 12));
  for (const side of [1, -1]) fittings.push(G.cyl(0.026, 0.026, 0.008, DW - 0.045, 0.405, side * 0.028, Math.PI / 2, 0, 0, 24), G.cyl(0.008, 0.008, 0.03, DW - 0.045, 0.405, side * 0.04, Math.PI / 2, 0, 0, 12), G.sphere(0.008, DW - 0.045, 0.345, side * 0.022, 1, 1.6, 0.6));
  fittings.push(G.sphere(0.026, cx, 0.66, 0.028, 1, 1, 0.45), G.sphere(0.012, cx, 0.66, 0.042), rbox(0.1, 0.028, 0.008, 0.004).translate(cx, 0.3, 0.023));
  hinge.add(solid(u, brass, 'fittings', ...fittings));
  const knocker = solid(u, brass, 'knocker', G.torus(0.035, 0.008, Math.PI * 2, 0, -0.032, 0), G.sphere(0.014, 0, -0.067, 0));
  knocker.position.set(cx * u, 0.655 * u, 0.047 * u); hinge.add(knocker);
  const knobs = [1, -1].map((side) => { const k = solid(u, brass, 'knob', G.sphere(0.035, 0, 0, 0, 1.25, 0.82, 0.8), G.torus(0.02, 0.005, Math.PI * 2, 0, 0, side * 0.024)); k.position.set((DW - 0.045) * u, 0.405 * u, side * 0.062 * u); hinge.add(k); return k; });
  return { group: g, hinge, knobs, knocker };
}

// the summer sea behind the door: a flat pane the size of the opening, painted with depth (layers slide as the eye moves)
export function sea(u) {
  const U = { ph: { value: 0 }, wash: { value: 0 }, U: { value: u } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(DW * u, DH * u).translate(0, DH / 2 * u, 0), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `uniform float U; varying vec2 q; varying float sx; void main(){ q = uv; vec3 cam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz, d = position - cam; sx = d.x / max(.001, abs(d.z)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float ph, wash; varying vec2 q; varying float sx; const float T = 6.2831853;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float fb(vec2 p){ return n(p) * .55 + n(p * 2.3) * .3 + n(p * 5.1) * .15; }
      void main(){
        float sh = clamp(sx, -.8, .8), H = .5; vec2 p = q; float x = (p.x - .5) * .51 + sh * .25;
        vec3 c = mix(vec3(.62, .87, .98), vec3(.02, .33, .82), smoothstep(H, 1., p.y));
        vec2 cq = vec2((p.x - .5) * .51 + sh * .4, p.y);
        float cl = smoothstep(.5, .68, fb(cq * vec2(9., 11.) + vec2(sin(T * ph) * .2, 3.)) - abs(p.y - .68) * .9);
        c = mix(c, vec3(.97, .97, .93), cl);
        if (p.y < H) {
          float d = H - p.y, z = .045 / (d + .012);
          c = mix(vec3(.02, .28, .62), vec3(.03, .68, .72), smoothstep(.04, .32, d)); c = mix(c, vec3(.42, .72, .86), smoothstep(.03, 0., d));
          float w = sin(z * 17. - T * ph * 4. + n(vec2(x * 14. * z + 3., z * 4.)) * 5.);
          c += vec3(.2, .28, .26) * smoothstep(.72, 1., w) * smoothstep(0., .08, d);
          float gl = step(.93, n(vec2(x * 90., p.y * 190.) + vec2(sin(T * ph * 3.), cos(T * ph * 2.)) * 1.4)) * smoothstep(.25, 0., abs(x - .07)) * smoothstep(.0, .04, d);
          c += vec3(.5, .45, .25) * gl;
        }
        for (int i = 0; i < 3; i++) { float fi = float(i), s = .085 - fi * .022, bx = (i == 0 ? .28 : i == 1 ? .66 : .84) - sh * -.3 + .03 * sin(T * ph + fi * 2.), by = H - .035 + fi * .022 + .004 * sin(T * ph * 3. + fi);
          vec2 b = vec2((p.x - bx) * .51, p.y - by) / s;
          if (b.y > 0.05 && b.y < 1.5 && b.x > -.55 * (1.5 - b.y) / 1.5 && b.x < -.03) c = vec3(.99, .97, .92);
          if (b.y > 0.05 && b.y < 1.2 && b.x > .03 && b.x < .5 * (1.2 - b.y) / 1.2) c = vec3(.9, .9, .9);
          if (b.y < 0. && b.y > -.22 && abs(b.x) < .6 + b.y) c = vec3(.75, .12, .1);
        }
        float hx = p.x + sh * .5, land = H + .075 * smoothstep(.62, 1.05, hx) * (.7 + .5 * n(vec2(hx * 9., 1.))); if (p.y > H && p.y < land) c = mix(vec3(.16, .42, .3), vec3(.3, .58, .36), n(q * vec2(30., 50.)));
        float shore = .14 + .03 * sin(q.x * 7. + 1.) - .085 * wash + .006 * sin(q.x * 31. + T * ph * 3.);
        if (p.y < shore) { c = mix(vec3(.97, .83, .55), vec3(.99, .9, .66), n(q * vec2(50., 90.))); c = mix(c, c * vec3(.72, .7, .68), smoothstep(shore - .05, shore, p.y)); }
        float foam = smoothstep(.022, 0., abs(p.y - shore - .004 * n(q * 40.))) + .6 * smoothstep(.012, 0., abs(p.y - shore - .055 - .01 * sin(q.x * 13. - T * ph * 4.)));
        c = mix(c, vec3(.96, .98, .97), clamp(foam, 0., 1.));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  m.name = 'sea'; return { mesh: m, set(ph, wash) { U.ph.value = ph; U.wash.value = wash; } };
}

// the water that spills over the threshold onto the mat: k 0 (none) .. 1 (at its furthest)
export function wash(u) {
  const U = { k: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58 * u, 0.3 * u, 24, 16).rotateX(-Math.PI / 2).translate(0, 0, 0.15 * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = vec2(uv.x, 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, ph; varying vec2 q; const float T = 6.2831853;
      void main(){ float edge = k * (.82 + .1 * sin(q.x * 9. + 1. + T * ph * 2.) + .06 * sin(q.x * 23. - T * ph * 3.)) * smoothstep(0., .22, q.x) * smoothstep(1., .78, q.x);
        float a = step(q.y, edge) * step(.02, k); if (a < .5) discard;
        float foam = smoothstep(.09, .015, edge - q.y) + .35 * smoothstep(.6, 1., sin(q.x * 31. + q.y * 17.) * sin(q.x * 13. - q.y * 29. + T * ph * 4.));
        vec3 c = mix(vec3(.1, .62, .7), vec3(.96, .98, .97), clamp(foam, 0., 1.));
        gl_FragColor = vec4(c, (.68 + .3 * clamp(foam, 0., 1.)) * smoothstep(0., .1, k));
        #include <colorspace_fragment>
      }` }));
  m.name = 'wash'; m.renderOrder = 3; m.userData.flies = true;
  return { mesh: m, set(k, ph) { U.k.value = k; U.ph.value = ph; m.visible = k > 0.02; } };
}

export function meadow(u, rand) {
  const g = new THREE.Group(); g.name = 'meadow';
  const geo = new THREE.PlaneGeometry(1, 1, 48, 20).rotateX(-Math.PI / 2), p = geo.attributes.position, col = [];
  const c0 = new THREE.Color(0x4f8a2e), c1 = new THREE.Color(0x76a83c), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * 2, b = p.getZ(i) * 2, x = 0.82 + a * 0.68 * Math.sqrt(1 - b * b * 0.45), z = -0.06 + b * 0.4;
    const rim = Math.max(Math.abs(a), Math.abs(b)) > 0.98;
    p.setXYZ(i, x * u, (ground(z) + 0.008 * Math.sin(x * 17 + z * 11) - (rim ? 0.035 : 0) - 0.006) * u, z * u);
    c.copy(c0).lerp(c1, 0.5 + 0.5 * Math.sin(x * 9 + z * 13) * Math.sin(x * 23 - z * 7)); col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const soil = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); soil.name = 'ground'; g.add(soil);
  // blades: 2600 thin leaves in one mesh, swayed in the shader
  const V = [], C = [], W = [], tint = [0x5c9a32, 0x7db23f, 0x97c04c, 0x4a8530].map((h) => new THREE.Color(h));
  for (let i = 0; i < 2600; i++) {
    const a = rand(i, 1) * 2 - 1, b = rand(i, 2) * 2 - 1, x = 0.82 + a * 0.67 * Math.sqrt(1 - b * b * 0.45), z = -0.06 + b * 0.39;
    if (Math.abs(x - 0.71) < 0.34 && z > -0.07 && z < 0.24) continue;
    const y = ground(z) - 0.008, h = 0.022 + rand(i, 3) * 0.038, w = 0.0045, lean = (rand(i, 4) - 0.5) * 0.02, col2 = tint[i % 4];
    V.push(x - w, y, z, x + w, y, z, x + lean, y + h, z); W.push(0, 0, 1);
    for (let k = 0; k < 3; k++) C.push(col2.r, col2.g, col2.b);
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(V.map((v) => v * u), 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); bg.setAttribute('tip', new THREE.Float32BufferAttribute(W, 1));
  const U = { ph: { value: 0 }, U: { value: u } };
  const blades = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexColors: true,
    vertexShader: `attribute float tip; uniform float ph, U; varying vec3 c; void main(){ c = color * (.75 + .45 * tip); vec3 p = position; p.x += tip * U * .016 * (sin(6.2831853 * ph * 3. + p.x / U * 9. + p.z / U * 5.) + .5); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 c; void main(){ gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  blades.name = 'grass'; blades.frustumCulled = false; g.add(blades);
  const flowers = [];
  for (let i = 0; i < 40; i++) { const x = 0.2 + rand(i, 7) * 1.22, z = -0.36 + rand(i, 8) * 0.62; if (Math.abs(x - 0.71) < 0.36 && z > -0.08) continue; flowers.push([ball(0.008, x, ground(z) + 0.03, z, 1, 0.7, 1), i % 3 ? 0xf6f2e4 : 0xf2c938]); }
  g.add(still(u, flowers, 'flowers', { glow: 0.3 }));
  return { group: g, set(ph) { U.ph.value = ph; } };
}

export function sheep(u) {
  const g = new THREE.Group(); g.name = 'sheep';
  const wool = [[ball(0.092, 0, 0.175, 0, 1.3, 0.95, 0.95), 0xe9e4d6]];
  for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + 0.5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.4; wool.push([ball(0.033, Math.cos(a) * r * 0.108, 0.175 + y * 0.075, Math.sin(a) * r * 0.075), 0xefebdf]); }
  wool.push([ball(0.032, -0.14, 0.19, 0), 0xefebdf]);
  g.add(still(u, wool, 'wool', { glow: 0.12 }));
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0.12 * u, 0.215 * u, 0); g.add(head);
  const face = [[ball(0.048, 0.035, 0.012, 0, 1.15, 1, 0.9), 0x3a302c], [ball(0.033, 0.077, -0.008, 0, 1.1, 0.85, 0.95), 0x4a3d37], [ball(0.033, 0.015, 0.052, 0), 0xefebdf], [ball(0.022, 0.04, 0.052, 0.014), 0xefebdf], [ball(0.022, 0.04, 0.052, -0.014), 0xefebdf]];
  for (const s of [-1, 1]) face.push([G.capsule(0.011, 0.035, 0, 0, 0, 0).rotateX(s * 1.25).translate(0.012, 0.022, s * 0.056), 0x3a302c], [ball(0.0095, 0.07, 0.026, s * 0.033), 0xf6f2ea], [ball(0.0055, 0.077, 0.027, s * 0.036), 0x14100e]);
  head.add(still(u, face, 'face', { glow: 0.1 }));
  const legs = [[0.075, 0.045], [-0.07, 0.045], [0.075, -0.045], [-0.07, -0.045]].map(([x, z]) => { const l = new THREE.Group(); l.name = 'leg'; l.position.set(x * u, 0.13 * u, z * u); l.add(still(u, [[G.capsule(0.015, 0.09, 0, -0.065, 0), 0x3a302c], [G.cyl(0.018, 0.02, 0.022, 0, -0.119, 0), 0x1c1614]], 'shank')); g.add(l); return l; });
  return { group: g, head, walk(ph, k) { legs.forEach((l, i) => { l.rotation.z = 0.5 * k * Math.sin(2 * Math.PI * ph + [0, Math.PI, Math.PI, 0][i]); }); } };
}

export function gull(u) {
  const g = new THREE.Group(); g.name = 'gull';
  g.add(still(u, [[ball(0.03, 0, 0, 0, 1.9, 0.85, 0.85), 0xfbfaf6], [ball(0.022, 0.056, 0.015, 0), 0xfbfaf6], [G.cyl(0.001, 0.008, 0.03, 0.088, 0.012, 0, 0, 0, -Math.PI / 2, 12), 0xf0a820], [ball(0.004, 0.066, 0.023, 0.017), 0x181818], [ball(0.004, 0.066, 0.023, -0.017), 0x181818], [ball(0.014, -0.062, 0.002, 0, 2.2, 0.35, 1.2), 0xd8dce0]], 'body', { glow: 0.3 }));
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'wing';
    w.add(still(u, [[tube([[0, 0, s * 0.015], [0.012, 0.004, s * 0.065], [-0.008, 0, s * 0.11]], 0.012).scale(1, 0.35, 1), 0xc4ccd4], [ball(0.03, -0.004, 0, s * 0.05, 0.85, 0.16, 1.4), 0xf4f4f2], [ball(0.018, -0.01, 0, s * 0.122, 0.8, 0.2, 1.5), 0x3a3c44]], 'feathers', { glow: 0.3 }));
    g.add(w); return [w, s];
  });
  return { group: g, flap(a) { for (const [w, s] of wings) w.rotation.x = -s * a; } };
}
