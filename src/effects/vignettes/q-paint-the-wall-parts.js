// Props of the painting scene: the wall (its paint, cracks and one forgotten spot are drawn by its shader), a rain window
// whose clouds open, a floor with a dust sheet, a chair with a plant, a paint tray and a roller.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const WALL_Z = -0.2, BANDS = [0.235, 0.366, 0.497, 0.628], BW = 0.14, SPOT = [0.355, 0.66];
export const floorY = (z) => 0.035 + (0.3 - z) * 0.12;
export const YELLOW = 0xf6bf14;
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r).translate(x, y, z);
const NOISE = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }`;

// the wall, x 0.14..1.44. uniforms: lo[4] hi[4] the painted stretch of each band, spot (radius), back (fade to grey)
export function wall(u) {
  const c = new THREE.Color(YELLOW);
  const U = { uSize: { value: u }, lo: { value: new THREE.Vector4() }, hi: { value: new THREE.Vector4() }, spot: { value: 0.035 }, back: { value: 0 }, warm: { value: 0 }, paint: { value: c } };
  const geo = new THREE.PlaneGeometry(1.3 * u, 1.14 * u).translate(0.79 * u, 0.57 * u, 0);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 p; uniform float uSize; void main(){ p = position.xy / uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec4 lo, hi; uniform float spot, back, warm; uniform vec3 paint; ${NOISE}
      float seg(vec2 a, vec2 b){ vec2 q = p + (vec2(n(p * 38.), n(p * 38. + 7.)) - .5) * .022, d = b - a; float t = clamp(dot(q - a, d) / dot(d, d), 0., 1.); return length(q - a - d * t) - .0016 * (1. - .5 * t); }
      void main(){
        float grain = n(p * 120.) * .5 + n(p * 34.) * .3 + n(p * 6.) * .7;
        float crack = min(min(seg(vec2(.86, 1.12), vec2(.93, .9)), seg(vec2(.93, .9), vec2(.89, .76))), min(seg(vec2(.93, .9), vec2(1.02, .83)), seg(vec2(.89, .76), vec2(.95, .62))));
        crack = min(crack, min(seg(vec2(.3, .42), vec2(.4, .33)), seg(vec2(.4, .33), vec2(.39, .2))));
        crack = min(crack, min(seg(vec2(.78, .28), vec2(.86, .36)), seg(vec2(.86, .36), vec2(.84, .46))));
        vec3 grey = vec3(.205, .225, .25) * (.8 + .26 * grain) * (.82 + .22 * p.y);
        grey *= 1. - .1 * smoothstep(.55, .8, n(p * 3.5 + 4.));
        grey = mix(grey * .34, grey, smoothstep(0., .0028, crack));
        float d = 9., spray = 9.;
        for (int i = 0; i < 4; i++) {
          float x = ${BANDS[0].toFixed(3)} + float(i) * ${(BANDS[1] - BANDS[0]).toFixed(3)}, a = lo[i], b = hi[i];
          if (b - a < .002) continue;
          vec2 q = abs(p - vec2(x, (a + b) * .5)) - vec2(${(BW / 2).toFixed(3)} - .012, (b - a) * .5 - .012);
          float e = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .012 + (n(vec2(p.y * 70., float(i) * 3.)) - .5) * .006 + (n(p * vec2(90., 30.)) - .5) * .003;
          d = min(d, e);
        }
        float on = 1. - smoothstep(-.0015, .0015, d);
        vec2 cell = floor(p / .016), at = (cell + .2 + .6 * vec2(h(cell), h(cell + 3.))) * .016;
        if (d > .002 && d < .024 && h(cell + 9.) > .66) on = max(on, 1. - smoothstep(.0022, .0038, length(p - at)));
        float hole = length((p - vec2(${SPOT[0]}, ${SPOT[1]})) * vec2(1., .85)) + (n(p * 110.) - .5) * .014;
        on *= smoothstep(spot - .002, spot + .002, hole) * step(.0001, spot) + step(spot, .0001);
        // wet paint: roller streaks and a soft long shine
        float streak = n(vec2(p.x * 190., p.y * 5.)), shine = smoothstep(.55, 1., n(vec2(p.x * 26., p.y * 2.3)));
        vec3 wet = paint * (.86 + .14 * streak) * (.9 + .12 * p.y) + vec3(.3, .25, .12) * shine * shine;
        wet *= 1. - .25 * smoothstep(-.006, 0., d);
        grey = mix(grey, grey * vec3(1.2, 1.08, .92), warm);
        vec3 col = mix(grey, wet, on * (1. - back));
        gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = 'wall'; m.userData.U = U; return m;
}

// window: a sky of its own behind a painted wooden frame; open 0 rain .. 1 sun
export function window_(u) {
  const g = new THREE.Group(); g.name = 'window';
  const W = 0.3, H = 0.38, U = { open: { value: 0 }, ph: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(W * u, H * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float open, ph; ${NOISE}
      void main(){
        vec3 dull = mix(vec3(.13, .16, .2), vec3(.3, .34, .39), q.y), blue = mix(vec3(.75, .72, .55), vec3(.16, .46, .82), q.y);
        float cl = n(q * vec2(4., 5.) + 2.) * .65 + n(q * 11.) * .35, side = abs(q.x - .5) * 2.;
        float gone = smoothstep(open * 1.5 - .25, open * 1.5 + .1, side + (cl - .5) * .7);
        vec3 c = mix(blue, mix(dull, vec3(.5, .52, .56), smoothstep(.45, .75, cl)), mix(1., gone, step(.001, open)));
        c += vec3(1., .8, .35) * open * smoothstep(.34, .0, length((q - vec2(.66, .68)) * vec2(.8, 1.))) ;
        c = mix(c, mix(vec3(.05, .09, .07), vec3(.1, .3, .07), open), step(q.y, .2 + .06 * sin(q.x * 11.) + .03 * sin(q.x * 29.)));
        float col = floor(q.x * 26.), y = fract(q.y * 2.6 + ph * (14. + floor(h(vec2(col, 1.)) * 5.)) + h(vec2(col, 2.)));
        c += vec3(.35, .4, .48) * (1. - open) * step(.55, h(vec2(col, 5.))) * smoothstep(.3, .0, abs(fract(q.x * 26.) - .5)) * step(y, .14);
        gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  sky.name = 'sky'; sky.position.z = 0.004 * u; g.add(sky); g.userData.U = U;
  const F = 0xc9c4ba, list = [];
  for (const s of [-1, 1]) list.push([box(0.028, H + 0.05, 0.035, s * (W / 2 + 0.012), 0, 0.012), F], [box(W + 0.052, 0.028, 0.035, 0, s * (H / 2 + 0.012), 0.012), F]);
  list.push([box(0.012, H, 0.014, 0, 0, 0.012, 0.004), F], [box(W, 0.012, 0.014, 0, 0.03, 0.013, 0.004), F], [box(W + 0.09, 0.022, 0.07, 0, -H / 2 - 0.035, 0.03), F], [box(0.008, 0.035, 0.012, 0.018, -0.02, 0.026, 0.003), 0x6a6058]);
  g.add(still(u, list, 'frame', { glow: 0.16, roughness: 0.6 }));
  return g;
}

// floor boards with a creased dust sheet over the middle; returns { group, wood } (wood.color turns honey)
export function floor(u) {
  const g = new THREE.Group(); g.name = 'floor';
  const wood = mat.wood(u, 0xffffff), lean = Math.atan(0.12), mid = 0.05, d = 0.52;
  const lay = (geo) => geo.rotateX(lean).translate(0, floorY(mid), mid);
  const boards = [];
  for (let i = 0; i < 6; i++) boards.push(lay(box(1.3, 0.024, d / 6 - 0.004, 0.79, -0.012, -d / 2 + (i + 0.5) * d / 6, 0.003)));
  g.add(solid(u, wood, 'boards', ...boards));
  const s = new THREE.PlaneGeometry(0.86, 0.4, 60, 30).rotateX(-Math.PI / 2), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), edge = Math.max(Math.abs(x) / 0.43, Math.abs(z) / 0.2);
    p.setY(i, 0.008 + 0.009 * Math.max(0, Math.sin(x * 34 + Math.sin(z * 21) * 2.4)) * Math.max(0, Math.sin(z * 26 + x * 9)) + 0.003 * Math.sin(x * 71 + z * 53));
    if (edge > 0.93) p.setX(i, x + 0.012 * Math.sin(z * 63)), p.setZ(i, z + 0.01 * Math.sin(x * 47));
  }
  s.computeVertexNormals(); s.translate(0.66, 0, 0.02);
  const sheet = new THREE.Mesh(lay(s).scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0xbdb6a8, roughness: 0.95 })); sheet.name = 'sheet'; g.add(sheet);
  const side = solid(u, mat.plaster(u, 0x55595e), 'side-wall', box(0.02, 1.14, 0.42, 0, 0.57, 0, 0.004));
  side.position.set(1.455 * u, 0, (WALL_Z + 0.2) * u); side.rotation.y = 0.14; g.add(side);
  g.add(still(u, [[box(1.3, 0.05, 0.016, 0.79, floorY(WALL_Z) + 0.02, WALL_Z + 0.01, 0.004), 0x8d867c]], 'skirting', { glow: 0.14 }));
  return { group: g, wood };
}

// a wooden chair with a pot on its seat; origin on the floor. leaves: groups that droop or lift; bud: opens
export function chair(u) {
  const g = new THREE.Group(); g.name = 'chair';
  const wood = mat.wood(u, 0xffffff, { along: 'y' }), legs = [];
  for (const [x, z] of [[-0.085, 0.07], [0.085, 0.07], [-0.085, -0.07], [0.085, -0.07]]) legs.push(box(0.022, z < 0 ? 0.42 : 0.21, 0.022, x, z < 0 ? 0.21 : 0.105, z, 0.007));
  legs.push(box(0.21, 0.028, 0.185, 0, 0.218, 0, 0.01), box(0.19, 0.04, 0.016, 0, 0.385, -0.07, 0.006), box(0.19, 0.024, 0.014, 0, 0.32, -0.07, 0.005), box(0.17, 0.014, 0.012, 0, 0.09, 0.07, 0.004));
  g.add(solid(u, wood, 'chair-wood', ...legs));
  const pot = new THREE.Group(); pot.position.set(0, 0.232 * u, 0.012 * u); g.add(pot);
  pot.add(still(u, [[lathe([[0, 0], [0.038, 0], [0.052, 0.082], [0.058, 0.084], [0.058, 0.1], [0.048, 0.1], [0.046, 0.088], [0, 0.088]], 1, 32), 0xb5603a], [ball(0.046, 0, 0.088, 0, 1, 0.18, 1), 0x3a2416]], 'pot', { glow: 0.2 }));
  const leafGeo = (len) => {
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.bezierCurveTo(0.045, 0.02, 0.04, len * 0.8, 0, len); shape.bezierCurveTo(-0.04, len * 0.8, -0.045, 0.02, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 14), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.4);
    geo.computeVertexNormals(); return geo;
  };
  const leaves = [-1.15, -0.62, 0.66, 1.2, -0.2].map((a, i) => {
    const j = new THREE.Group(); j.name = 'leaf-joint-' + i; j.position.set(0, 0.092 * u, (i - 2) * 0.004 * u);
    const len = 0.13 + 0.015 * (i % 3);
    j.add(still(u, [[tube([[0, 0, 0], [0, len * 0.35, 0]], 0.004, 4), 0x4a7a2a], [leafGeo(len).translate(0, len * 0.3, 0), 0xffffff], [tube([[0, len * 0.3, 0.001], [0, len * 1.15, 0.001]], 0.0016, 6), 0xc8e0a0]], 'leaf-' + i, { glow: 0.2 }));
    pot.add(j); return { j, a };
  });
  const stem = new THREE.Group(); stem.position.set(0, 0.09 * u, 0.012 * u); pot.add(stem);
  stem.add(still(u, [[tube([[0, 0, 0], [0.008, 0.09, 0.008], [0.004, 0.175, 0.012]], 0.0045, 16), 0x4a7a2a]], 'stem'));
  const flower = new THREE.Group(); flower.position.set(0.004 * u, 0.175 * u, 0.012 * u); stem.add(flower);
  const petals = [];
  for (let i = 0; i < 8; i++) petals.push([ball(0.017, 0, 0.026, 0, 0.75, 1.55, 0.3).rotateZ(i * Math.PI / 4), i % 2 ? 0xfff4ea : 0xffffff]);
  flower.add(still(u, petals, 'petals', { glow: 0.45 }), still(u, [[ball(0.016, 0, 0, 0.008, 1, 1, 0.7), 0xf09010]], 'heart', { glow: 0.4 }));
  return { g, leaves, stem, flower, wood };
}

export function tray(u) {
  const P = 0x2a2a30, list = [[box(0.25, 0.012, 0.17, 0, 0.006, 0, 0.005), P]];
  for (const s of [-1, 1]) list.push([box(0.014, 0.044, 0.17, s * 0.122, 0.022, 0, 0.005), P], [box(0.25, 0.044, 0.014, 0, 0.022, s * 0.081, 0.005), P]);
  list.push([box(0.228, 0.014, 0.082, 0, 0.017, 0.036, 0.004), YELLOW], [ball(0.012, 0.06, 0.047, 0.08, 1.2, 0.5, 0.7), YELLOW], [ball(0.008, 0.06, 0.033, 0.087, 0.8, 1.8, 0.5), YELLOW]);
  return still(u, list, 'tray', { glow: 0.22, roughness: 0.35 });
}

// origin at the middle of the grip; the roller's axle is along x at y = LEN
export const LEN = 0.21;
export function roller(u) {
  const g = new THREE.Group(); g.name = 'roller';
  g.add(still(u, [[tube([[0, -0.055, 0], [0, 0.045, 0]], 0.0145, 8), 0x20444c], [ball(0.016, 0, -0.058, 0), 0x20444c], [ring(0.0145, 0.004, 0, 0.042, 0), 0xc8c8cc],
    [tube([[0, 0.04, 0], [0, LEN - 0.078, 0], [0.02, LEN - 0.052, 0], [0.075, LEN - 0.038, 0], [0.09, LEN - 0.012, 0], [0.082, LEN, 0]], 0.0055, 40), 0xb8bcc4],
    [new THREE.CylinderGeometry(0.012, 0.012, 0.016, 16).rotateZ(Math.PI / 2).translate(0.072, LEN, 0), 0x30303a]], 'handle', { glow: 0.25, roughness: 0.35 }));
  const nap = new THREE.CylinderGeometry(0.031, 0.031, 0.14, 40, 24), p = nap.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * Math.sin(i * 12.9898) * (Math.abs(p.getY(i)) < 0.069 ? 1 : 0); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
  nap.computeVertexNormals(); nap.rotateZ(Math.PI / 2).translate(0, LEN, 0);
  g.add(still(u, [[nap, YELLOW]], 'nap', { glow: 0.3, roughness: 0.55 }));
  return g;
}
