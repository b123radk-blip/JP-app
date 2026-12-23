// Props of q-thick-book: a dark oak desk and two old leather books, one thin, one six times as thick, spines to the front.
// A book's own origin: on the desk, in the middle of its thickness and depth; its spine faces +z.
import * as THREE from 'three';
import { mat, solid, rbox, shadow } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';
import { sheet, tube } from './toy-people-kit.js';

export const H = 0.6, D = 0.34;

// the cream top of the pages, with fine lines (one per few sheets), slightly swollen between the covers
function pageMat(u, W) {
  const m = new THREE.MeshStandardMaterial({ color: 0xe6d3a6, roughness: 0.9, emissive: 0xe6d3a6, emissiveIntensity: 0.14 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float x = vAt.x * 120. + sin(vAt.z * 21.) * .25 + sin(vAt.x * 290.) * .2; float line = smoothstep(.55, .95, abs(sin(x * 3.14159)));
        float edge = smoothstep(.55, 1., abs(vAt.x) / ${(W / 2).toFixed(3)}); diffuseColor.rgb *= (1. - .34 * line) * (1. - .3 * edge) * (.93 + .07 * sin(vAt.x * 97.)); }`);
  };
  m.customProgramCacheKey = () => `pages-${W}`; return m;
}

export function book(u, w, bulge, name) {
  const g = new THREE.Group(); g.name = name;
  const leather = mat.stone(u, 0x7c2c1a, { gloss: 0.45, light: 0.12 }), gold = mat.metal(0xd9a843), tb = Math.min(0.014, w * 0.2), front = D / 2;
  const curve = (s) => front + bulge * Math.pow(Math.max(0, Math.sin(Math.PI * (0.02 + 0.96 * s))), 0.6);
  const spine = (y0, y1, out = 0) => sheet(28, 1, (s, t) => [(s - 0.5) * w, y0 + (y1 - y0) * t, curve(s) + out]);
  const boards = [-1, 1].map((k) => rbox(tb, H, D, tb * 0.4).translate(k * (w - tb) / 2, H / 2, 0));
  const skin = solid(u, leather, 'leather', spine(0.004, H - 0.004));
  g.add(solid(u, new THREE.MeshLambertMaterial({ color: 0x4e180d }), 'boards', ...boards));
  skin.material.side = THREE.DoubleSide;
  // the headcap: the leather turned over at the top and foot of the spine
  const edge = (y, r) => tube(Array.from({ length: 9 }, (_, i) => [(i / 8 - 0.5) * (w - r * 2), y, curve(i / 8) - 0.002]), r, 32);
  g.add(skin);
  // raised bands, each between two gold fillets; a gold frame in one panel
  const bands = [0.09, 0.2, 0.42, 0.52];
  g.add(solid(u, leather, 'bands', edge(H - 0.008, 0.008), edge(0.008, 0.008), ...bands.map((y) => tube(Array.from({ length: 9 }, (_, i) => [(i / 8 - 0.5) * (w - 0.012), y, curve(i / 8) + 0.001]), 0.009, 32))));
  const line = (y, out = 0.0025) => spine(y - 0.0035, y + 0.0035, out);
  g.add(solid(u, gold, 'gold', ...[0.09, 0.2, 0.42, 0.52].map((y) => line(y, 0.0105)), line(0.035, 0.003), line(0.565, 0.003), line(0.262, 0.004), line(0.358, 0.004)));
  const label = mat.stone(u, 0x26140f, { gloss: 0.5 }); label.side = THREE.DoubleSide;
  g.add(solid(u, label, 'label', spine(0.268, 0.352, 0.002)));
  gold.side = THREE.DoubleSide;
  // the pages and the little woven headband
  const inner = w - tb * 2;
  const pages = sheet(40, 12, (s, t) => { const x = (s - 0.5) * inner, z = -D / 2 + 0.012 + t * (D - 0.012 + bulge * 0.8 * Math.pow(Math.sin(Math.PI * (0.02 + 0.96 * s)), 0.6));
    return [x, H - 0.016 + Math.sin(Math.PI * s) * Math.min(0.012, w * 0.05), z]; });
  const pm = pageMat(u, inner); pm.side = THREE.DoubleSide;
  g.add(solid(u, pm, 'pages', pages), solid(u, mat.cloth(u, 0xd8c8a0), 'block', rbox(inner, H - 0.035, D - 0.02, 0.003).translate(0, (H - 0.035) / 2 + 0.008, 0)));
  g.add(solid(u, mat.cloth(u, 0x8a1c22), 'headband', tube(Array.from({ length: 7 }, (_, i) => [(i / 6 - 0.5) * (inner - 0.006), H - 0.01, curve(i / 6) - 0.016]), 0.006, 24)));
  return g;
}

export function desk(u) {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(u, mat.wood(u, 0x4a2a16, { gloss: 0.5 }), 'top', rbox(1.14, 0.04, 0.6, 0.012).translate(0.7, -0.02, 0)));
  g.add(solid(u, mat.wood(u, 0x33190c), 'apron', rbox(1.08, 0.065, 0.5, 0.008).translate(0.7, -0.07, -0.01)));
  return g;
}
export function contact(u, w) { const s = shadow(u, { w, d: 0.5 }); s.position.y = 0.002 * u; s.material.uniforms.k.value = 1; return s; }

// an old brass inkwell, far back on the right: only to set the desk
export function inkwell(u) {
  const g = new THREE.Group(); g.name = 'inkwell';
  g.add(solid(u, mat.glass(0x223048, 0.85), 'ink', G.lathe([[0, 0], [0.05, 0], [0.056, 0.012], [0.052, 0.062], [0.026, 0.074], [0, 0.074]])),
    solid(u, mat.metal(0xb08a40), 'lid', G.lathe([[0, 0.07], [0.028, 0.072], [0.028, 0.092], [0.012, 0.1], [0.01, 0.11], [0, 0.112]])));
  return g;
}
