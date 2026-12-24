// Props of 変わる: the hanging cloths of a fabric shop (one sheet, the pattern runs in the shader), the branch and floor,
// and a finely scaled chameleon whose colour is a wave running from nose (along = 0) to tail (along = 1).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, V3, sheet } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const W = 1.2;                                            // one cloth; four make the round: green orange violet tartan
// pattern id: 0 green 1 orange 2 violet 3 tartan; bright = the animal's own, lighter shade
const PAT = `
  float band(float x, float a, float b){ return smoothstep(a - .02, a, x) - smoothstep(b, b + .02, x); }
  vec3 tartan(vec2 p, float hi){
    vec2 f = fract(p); float bx = band(f.x, .12, .46), by = band(f.y, .12, .46);
    vec3 c = mix(mix(vec3(.86,.07,.06), vec3(.05,.17,.72), .22 * bx + .22 * by), vec3(.03,.09,.5), bx * by);
    float lx = band(f.x, .68, .76), ly = band(f.y, .68, .76);
    c = mix(c, vec3(1.,.8,.06), max(lx, ly) * .92);
    float wx = band(f.x, .86, .885), wy = band(f.y, .86, .885);
    return mix(c, vec3(.96,.93,.84), max(wx, wy) * .8) * (1. + hi * .12) + hi * .03;
  }
  vec3 plain(float id, float hi){
    if (id < .5) return mix(vec3(.03,.22,.07), vec3(.23,.62,.09), hi);
    if (id < 1.5) return mix(vec3(.62,.13,.005), vec3(1.,.4,.02), hi);
    return mix(vec3(.07,.016,.2), vec3(.34,.13,.72), hi);
  }`;

export function cloths(u) {
  const uni = { o: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.DoubleSide,
    vertexShader: `uniform float o; varying float c; varying vec2 q;
      void main(){ q = uv; vec3 p = position; c = uv.x * 1.18 + o;
        float deep = .35 + .65 * (1. - uv.y);
        p.z += ${(0.024 * u).toFixed(5)} * sin(c * 41.888) * deep;
        p.y += ${(0.012 * u).toFixed(5)} * (1. - smoothstep(0., .2, uv.y)) * sin(c * 41.888 + 1.3);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying float c; varying vec2 q; ${PAT}
      void main(){
        float k = mod(floor(c / ${W.toFixed(1)}), 4.), f = mod(c, ${W.toFixed(1)});
        vec3 col = k > 2.5 ? tartan(vec2(c, q.y) * 3.6, 0.) * .32 : plain(k, k < .5 ? .16 : k < 1.5 ? .08 : .12);
        float fold = .8 + .28 * cos(c * 41.888 - .8) + .05 * sin(c * 17.);
        col *= fold * (.72 + .28 * smoothstep(0., .45, q.y)) * (.97 + .03 * sin(c * 900.) * sin(q.y * 800.));
        float edge = min(f, ${W.toFixed(1)} - f);
        col = mix(vec3(.02,.01,.008), col, smoothstep(.006, .016, edge));
        col = mix(col, vec3(.85,.72,.45), band(edge, .024, .028) * step(.5, fract(q.y * 40.)));
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18 * u, 0.97 * u, 220, 16), m); mesh.name = 'cloths';
  return { mesh, uni };
}

export function shop(u) {
  const g = new THREE.Group(); g.name = 'shop';
  const wood = mat.wood(u, 0x6e4224, { gloss: 0.5 });
  g.add(solid(u, wood, 'rail', tube([[0.25, 1.105, -0.22], [1.49, 1.105, -0.22]], 0.02, 8), ball(0.033, 0.25, 1.105, -0.22), ball(0.033, 1.49, 1.105, -0.22),
    rbox(0.05, 1.11, 0.05, 0.014).translate(0.26, 0.555, -0.25), rbox(0.05, 1.11, 0.05, 0.014).translate(1.48, 0.555, -0.25), rbox(1.3, 0.05, 0.36, 0.012).translate(0.87, 0.0, -0.11)));
  return g;
}

export function branch(u) {
  const bark = mat.wood(u, 0x7a5434, { gloss: 0.12, light: 0.2 });
  const pts = [[0.27, 0.27, 0], [0.55, 0.285, 0.01], [0.85, 0.268, -0.005], [1.15, 0.283, 0.01], [1.47, 0.275, 0]];
  return solid(u, bark, 'branch', tube(pts, 0.052, 60), ball(0.052, 0.27, 0.27, 0), ball(0.052, 1.47, 0.275, 0));
}
// one leaf on a short twig, and one knot of bark: instanced along the branch
export const leafGeo = (u) => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.035, -0.045, 0.09, -0.035, 0.12, 0); s.bezierCurveTo(0.09, 0.035, 0.035, 0.045, 0, 0);
  return G.slab(s, 0.006, 0.002).scale(u, u, u);
};

// ---- the chameleon ----
export function skin() {
  const uni = { from: { value: 0 }, to: { value: 0 }, front: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float along; varying float vS; varying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = along; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float from, to, front, uInv; varying float vS; varying vec3 vP; ${PAT}
      vec3 h3(vec3 p){ return fract(sin(vec3(dot(p, vec3(127.1,311.7,74.7)), dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6)))) * 43758.5); }
      vec2 cells(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
          vec3 g = vec3(x, y, z), r = g + h3(i + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h3(i + g).x; } else b = min(b, d); }
        return vec2(sqrt(b) - sqrt(a), id); }
      vec3 coat(float id){
        vec2 p = vP.xy * uInv;
        if (id > 2.5) { vec2 r = vec2(p.x * .96 - p.y * .27, p.x * .27 + p.y * .96); r += .014 * vec2(sin(p.y * 31.), sin(p.x * 23.)); return tartan(r * 9., 1.); }
        return plain(id, 1.);
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float ink = vS + .045 * sin(vP.y * uInv * 60. + vP.x * uInv * 23.) + .025 * sin(vP.y * uInv * 143.);
        float done = 1. - smoothstep(front - .035, front + .035, ink);
        vec3 col = mix(coat(from), coat(to), done);
        float wet = (1. - smoothstep(0., .09, abs(ink - front))) * step(.01, front) * step(front, 1.09);
        col = mix(col, vec3(1., .95, .7), wet * .5);
        vec2 sc = cells(vP * uInv * 62.);
        col *= (.74 + .26 * smoothstep(0., .18, sc.x)) * (.9 + .2 * sc.y);
        float side = .5 + .5 * sin(vS * 70.); col *= 1. - .14 * smoothstep(.7, 1., side) * step(.2, vS) * step(vS, .9);
        diffuseColor.rgb = col; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float rim = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4);
        totalEmissiveRadiance += diffuseColor.rgb * .26 + vec3(1., .96, .8) * rim * .55; }`);
  };
  return { material: m, uni };
}

const tag = (geo, fn) => {
  const p = geo.attributes.position, a = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) a[i] = typeof fn === 'number' ? fn : fn(i);
  geo.setAttribute('along', new THREE.BufferAttribute(a, 1)); return geo;
};
// a soft tube along points with a radius at each (t 0..1), squeezed sideways by flat; along runs s0..s1
function body(u, pts, radius, s0, s1, { flat = () => 1, n = 40, m = 20 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), false, 'centripetal');
  const geo = sheet(n, m, (s, t) => {
    const p = c.getPointAt(s), d = c.getTangentAt(s), up = V3(-d.y, d.x, 0).normalize(), side = V3().crossVectors(d, up).normalize(), r = radius(s), a = -t * Math.PI * 2;
    const q = p.addScaledVector(up, Math.cos(a) * r).addScaledVector(side, Math.sin(a) * r * flat(s));
    return [q.x * u, q.y * u, q.z * u];
  });
  return tag(geo, (i) => s0 + (s1 - s0) * Math.floor(i / (m + 1)) / n);
}
const table = (rows) => (s) => { let i = 0; while (i < rows.length - 2 && s > rows[i + 1][0]) i++; const [a, b] = [rows[i], rows[i + 1]]; const k = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; };
const joinGeo = (list) => {
  const out = new THREE.BufferGeometry(), idx = []; let base = 0;
  const flat = list.map((g) => { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return g; });
  for (const g of flat) { for (const i of g.index.array) idx.push(i + base); base += g.attributes.position.count; }
  for (const [n, size] of [['position', 3], ['normal', 3], ['along', 1]]) { const a = new Float32Array(base * size); let o = 0; for (const g of flat) { a.set(g.attributes[n].array, o); o += g.attributes[n].array.length; } out.setAttribute(n, new THREE.BufferAttribute(a, size)); }
  out.setIndex(idx); return out;
};

export function chameleon(u, look) {
  const g = new THREE.Group(); g.name = 'chameleon';
  const trunk = new THREE.Group(); trunk.name = 'trunk'; g.add(trunk);
  const mesh = (geo, name) => { const m = new THREE.Mesh(geo, look.material); m.name = name; m.frustumCulled = false; return m; };
  const su = (geo, s) => tag(geo.scale(u, u, u), s);
  // nose -> head -> back -> the curled tail, all one skin
  const spine = [[0.45, 0.06, 0], [0.34, 0.095, 0], [0.22, 0.07, 0], [0.06, 0.085, 0], [-0.1, 0.075, 0], [-0.22, 0.03, 0], [-0.32, 0.005, 0.01], [-0.41, -0.05, 0.03], [-0.435, -0.14, 0.05],
    [-0.38, -0.205, 0.07], [-0.3, -0.19, 0.075], [-0.275, -0.125, 0.075], [-0.32, -0.085, 0.075], [-0.37, -0.11, 0.075], [-0.355, -0.145, 0.075]];
  const rad = table([[0, 0.012], [0.025, 0.042], [0.09, 0.09], [0.16, 0.082], [0.25, 0.135], [0.32, 0.128], [0.4, 0.085], [0.47, 0.05], [0.65, 0.034], [0.85, 0.02], [1, 0.008]]);
  const parts = [body(u, spine, rad, 0, 1, { n: 170, m: 28, flat: table([[0, 0.9], [0.12, 0.72], [0.25, 0.6], [0.45, 0.8], [1, 1]]) })];
  // the helmet-like casque, the ridge of small spines along the back, the mouth's lip
  parts.push(body(u, [[0.37, 0.14, 0], [0.29, 0.195, 0], [0.205, 0.225, 0]], table([[0, 0.028], [0.45, 0.062], [1, 0.006]]), 0.05, 0.14, { n: 16, m: 16, flat: () => 0.4 }));
  const c = new THREE.CatmullRomCurve3(spine.map((p) => V3(...p)), false, 'centripetal');
  for (let i = 0; i < 30; i++) {
    const s = 0.17 + i * 0.011, p = c.getPointAt(s), d = c.getTangentAt(s), up = V3(-d.y, d.x, 0).normalize(); if (up.y < 0) up.negate();
    const h = 0.03 * (1 - 0.55 * i / 30);
    parts.push(su(new THREE.ConeGeometry(h * 0.42, h, 7).rotateZ(Math.atan2(-up.x, up.y)).translate(p.x + up.x * (rad(s) + h * 0.3), p.y + up.y * (rad(s) + h * 0.3), 0), s));
  }
  trunk.add(mesh(joinGeo(parts), 'skin'));
  const dark = still(u, [-1, 1].flatMap((s) => [[tube([[0.445, 0.048, s * 0.022], [0.39, 0.043, s * 0.058], [0.33, 0.038, s * 0.064], [0.285, 0.055, s * 0.06]], 0.0055, 16), 0x1a2410], [ball(0.007, 0.43, 0.082, s * 0.024), 0x1a2410]]), 'mouth', { glow: 0.1 });
  trunk.add(dark);
  // the cone eyes: a scaled dome that swivels, a ringed lid and a bead of a pupil
  const eyes = [1, -1].map((s) => {
    const e = new THREE.Group(); e.name = 'eye' + s; e.position.set(0.335 * u, 0.115 * u, s * 0.055 * u); trunk.add(e);
    const turn = new THREE.Group(); turn.name = 'turret' + s; turn.scale.setScalar(1.28); e.add(turn);
    turn.add(mesh(joinGeo([su(new THREE.ConeGeometry(0.058, 0.052, 28, 3, true).rotateX(Math.PI / 2).translate(0, 0, 0.022), 0.07), su(new THREE.TorusGeometry(0.021, 0.01, 10, 24).translate(0, 0, 0.042), 0.07), su(new THREE.TorusGeometry(0.055, 0.007, 8, 32).translate(0, 0, 0), 0.1)]), 'lid' + s));
    turn.add(still(u, [[ball(0.02, 0, 0, 0.042, 1, 1, 0.75, 20), 0x0c0a08], [ball(0.006, 0.006, 0.008, 0.059), 0xffffff]], 'pupil' + s, { glow: 0.3, roughness: 0.2 }));
    return { base: e, turn, s };
  });
  // legs: hip -> knee -> wrist, a mitten foot of two pads that clasps the branch
  const legs = [[0.17, 1, 0.24, 0], [-0.17, 1, 0.46, Math.PI], [0.14, -1, 0.26, Math.PI], [-0.2, -1, 0.48, 0]].map(([x, s, at, phase], i) => {
    const l = new THREE.Group(); l.name = 'leg' + i; l.position.set(x * u, 0.015 * u, s * 0.04 * u); g.add(l);
    const fwd = x > 0 ? 1 : -1, knee = [fwd * 0.075, -0.035, s * 0.055], foot = [fwd * 0.025, -0.135, s * 0.025];
    const list = [body(u, [[0, 0.02, 0], knee, foot], table([[0, 0.042], [0.5, 0.027], [1, 0.021]]), at, at, { n: 18, m: 12 })];
    for (const t of [-1, 1]) list.push(body(u, [[foot[0], foot[1] + 0.008, foot[2]], [foot[0] + t * 0.035, foot[1] - 0.008, foot[2] + s * 0.008], [foot[0] + t * 0.047, foot[1] - 0.042, foot[2] + s * 0.004]], table([[0, 0.022], [0.6, 0.019], [1, 0.009]]), at, at, { n: 10, m: 10 }));
    l.add(mesh(joinGeo(list), 'legskin' + i));
    return { group: l, phase };
  });
  return { group: g, trunk, eyes, legs };
}
