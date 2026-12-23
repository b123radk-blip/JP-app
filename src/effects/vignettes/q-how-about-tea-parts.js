// いかが: the dining car's wall with its night window, and the silver tray with pot, lid, cup and saucer, three cakes.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, lathe, tube, ball } from './toy-people-kit.js';
import { mat, solid, rbox, glow } from './scene-kit.js';

export function car(u, L) {
  const g = new THREE.Group(); g.name = 'car';
  const put = (m, x, y, z) => { m.position.copy(L(x, y, z)); g.add(m); return m; };
  const wood = mat.wood(u, 0x4a2216, { along: 'y' });
  // wall round the window: below, above, and three uprights
  put(solid(u, wood, 'wall', rbox(1.04, 0.36, 0.03, 0.008)), 0.87, 0.18, -0.43);
  put(solid(u, wood, 'wall-top', rbox(1.04, 0.1, 0.03, 0.008)), 0.87, 1.11, -0.43);
  put(solid(u, wood, 'uprights', ...[-0.49, 0.49].map((x) => rbox(0.07, 0.72, 0.035, 0.012).translate(x, 0, 0))), 0.87, 0.71, -0.425);
  put(solid(u, mat.metal(0xb88a3c), 'brass', rbox(0.93, 0.018, 0.03, 0.007).translate(0, 0.365, 0), rbox(0.93, 0.018, 0.03, 0.007).translate(0, 1.055, 0), G.cyl(0.008, 0.008, 0.93, 0, 0.3, 0.03, 0, 0, Math.PI / 2)), 0.87, 0, -0.415);
  const ph = { value: 0 };
  const view = new THREE.Mesh(new THREE.PlaneGeometry(0.93 * u, 0.7 * u), new THREE.ShaderMaterial({ uniforms: { ph },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q;
      void main(){ vec3 c = mix(vec3(.003,.006,.018), vec3(.012,.03,.085), q.y);
        float hill = .3 + .09 * sin((q.x + ph) * 12.566) + .04 * sin((q.x + ph) * 31.416); c = mix(c, vec3(.0005,.001,.004), 1. - smoothstep(hill, hill + .01, q.y));
        for (int i = 0; i < 16; i++) { float f = float(i), h = fract(sin(f * 17.3) * 437.5), sp = 2. + mod(f, 3.);
          vec2 d = vec2(fract(h + f * .137 - ph * sp) * 1.3 - .15 - q.x, .12 + .28 * fract(h * 7.3) - q.y) * vec2(1.33, 1.);
          d.x /= 1. + sp * .5; float l = exp(-dot(d, d) * 5500.) + .25 * exp(-dot(d, d) * 700.);
          c += l * mix(vec3(1.,.62,.22), vec3(.6,.8,1.), step(.75, fract(h * 3.1))); }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  view.name = 'night-window'; put(view, 0.87, 0.71, -0.44);
  const red = mat.cloth(u, 0x6e1420), fold = (s) => [0, 1, 2].map((i) => G.capsule(0.028 - i * 0.003, 0.62 - i * 0.04, s * (0.43 - i * 0.034), 0.02 * i, 0, 0));
  put(solid(u, red, 'drapes', ...fold(1), ...fold(-1)), 0.87, 0.71, -0.4);
  // a small lamp on the sill
  put(still(u, [[lathe([[0.001, 0], [0.04, 0.002], [0.012, 0.025], [0.009, 0.11], [0.001, 0.115]]), 0xb88a3c]], 'lamp-foot'), 1.27, 0.37, -0.37);
  put(still(u, [[lathe([[0.075, 0.09], [0.064, 0.12], [0.04, 0.165], [0.001, 0.172]]), 0xffc878]], 'lamp-shade', { glow: 0.95 }), 1.27, 0.37, -0.37);
  put(glow(u, { color: 0xffb060, w: 0.46 }), 1.27, 0.5, -0.33).set(0.55);
  return { group: g, step(f) { ph.value = f; } };
}

// the tray and what stands on it; every item's origin is on the tray's top
export function service(u) {
  const tray = new THREE.Group(); tray.name = 'tray';
  const silver = mat.metal(0xc6cbd4), china = mat.china(0xf6f1e6), gold = mat.metal(0xd2a548);
  const oval = (r, y0, y1) => new THREE.LatheGeometry([[0.001, y0], [r - 0.015, y0], [r, y1], [r + 0.008, y1 + 0.004], [r + 0.004, y1 + 0.01], [r - 0.012, y1 + 0.002], [r - 0.022, 0.001], [0.001, 0.001]].map(([a, b]) => new THREE.Vector2(a, b)), 56).scale(1, 1, 0.5);
  tray.add(solid(u, silver, 'tray-dish', oval(0.36, -0.018, 0.002)));
  // teapot: spout to +x, handle to -x
  const pot = new THREE.Group(); pot.name = 'teapot'; tray.add(pot);
  pot.add(solid(u, china, 'pot-body', lathe([[0.001, 0.002], [0.042, 0.004], [0.046, 0.016], [0.076, 0.045], [0.08, 0.075], [0.064, 0.11], [0.038, 0.126], [0.001, 0.126]]),
    tube([[0.066, 0.05, 0], [0.104, 0.064, 0], [0.114, 0.105, 0], [0.14, 0.122, 0]], 0.015), tube([[-0.07, 0.096, 0], [-0.118, 0.106, 0], [-0.128, 0.064, 0], [-0.068, 0.036, 0]], 0.011)));
  pot.add(solid(u, gold, 'pot-bands', G.torus(0.076, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.088, 0), G.torus(0.04, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.126, 0)));
  const lid = new THREE.Group(); lid.name = 'lid'; tray.add(lid);
  lid.add(solid(u, china, 'lid-dome', lathe([[0.042, 0], [0.038, 0.01], [0.022, 0.022], [0.001, 0.026]])), solid(u, gold, 'lid-knob', ball(0.014, 0, 0.037, 0)));
  // cup on its saucer: handle to +x
  const cup = new THREE.Group(); cup.name = 'cup'; tray.add(cup);
  cup.add(solid(u, china, 'cup-china', lathe([[0.001, 0.002], [0.062, 0.004], [0.094, 0.016], [0.096, 0.021], [0.06, 0.012], [0.001, 0.011]]),
    lathe([[0.001, 0.014], [0.03, 0.014], [0.048, 0.04], [0.058, 0.088], [0.054, 0.09], [0.045, 0.045], [0.028, 0.022], [0.001, 0.022]]),
    tube([[0.052, 0.074, 0], [0.085, 0.076, 0], [0.084, 0.044, 0], [0.043, 0.034, 0]], 0.0085)));
  cup.add(solid(u, gold, 'cup-rim', G.torus(0.056, 0.0032, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.09, 0), G.torus(0.094, 0.003, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.019, 0)));
  const tea = still(u, [[new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), 0xb8561a]], 'tea', { glow: 0.6, roughness: 0.2 }); cup.add(tea);
  const cakes = [[G.cyl(0.085, 0.06, 0.012, 0, 0.006, 0, 0, 0, 0), 0xe4e8ee]];
  const cake = (x, z, sponge, icing, top) => cakes.push([lathe([[0.001, 0.012], [0.027, 0.012], [0.03, 0.046], [0.001, 0.046]]).translate(x, 0, z), sponge],
    [lathe([[0.031, 0.042], [0.032, 0.05], [0.022, 0.058], [0.001, 0.06]]).translate(x, 0, z), icing], [ball(0.01, x, 0.064, z), top]);
  cake(-0.043, 0.018, 0xf0d090, 0xf08aa0, 0xc81c30); cake(0.04, 0.022, 0x5a2c18, 0x3a180c, 0xf4e8d0); cake(0.0, -0.038, 0xf2d89c, 0xfdf6e8, 0x7aa83a);
  const plate = still(u, cakes, 'cakes', { glow: 0.3 }); tray.add(plate);
  return { tray, pot, lid, cup, tea, plate };
}
