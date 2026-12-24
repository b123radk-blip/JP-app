// 校長 principal (w1279590): a school yard, morning. The old principal stands on a wooden platform behind his lectern,
// far above three rows of pupils in caps, one finger raised, and talks on with quiet pleasure while the sun crosses the
// sky and turns it gold. Loop 10 s: pages turn at 1.2 2.6 4.0 5.4 6.6 and the pile shrinks; from 2 the pupils sag, a
// snail creeps the platform's edge, a spider webs the microphone, leaves settle on him. 7.0 last page, the pupils
// straighten in hope, 7.8 he brings a second pile up from under the lectern, 8.8 they droop; the day runs back by 10.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball } from './toy-people-kit.js';
import { shadow, glow, fader, rbox } from './scene-kit.js';
import * as P from './q-principal-speech-parts.js';

const LOOP = 10, TAU = Math.PI * 2, PX = 0.87, PZ = -0.12, FLIPS = [1.2, 2.6, 4.0, 5.4, 6.6];
const ROWS = [[0.11, [0.36, 0.6, 1.16, 1.4]], [0.21, [0.45, 0.7, 1.05, 1.3]], [0.32, [0.33, 0.58, 1.17, 1.42]]];
const KIDS = ROWS.flatMap(([z, xs]) => xs.map((x) => ({ x, z })));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const U = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.55 * u, 1.25 * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top, low; varying vec2 q; void main(){ vec3 c = mix(low, top, smoothstep(.15, .85, q.y));
      float a = 1. - smoothstep(.74, 1., length((q - vec2(.5, .24)) * vec2(2., 1.3)));
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` }));
  sky.name = 'sky'; sky.renderOrder = -6; put(sky, 0.88, 0.66, -0.47);
  const sunBall = still(u, [[ball(0.055, 0, 0, 0, 1, 1, 0.3), 0xffd870]], 'sun', { glow: 1 }); put(sunBall, 0.4, 0.8, -0.45);
  const halo = glow(u, { color: 0xffc060, w: 0.36 }); put(halo, 0.4, 0.8, -0.44);
  put(P.yard(u), 0, 0, 0); put(P.school(u), 0, 0.02, -0.4); put(P.pole(u), 0.23, 0.04, -0.26);
  put(P.platform(u), PX, 0, PZ);
  const lect = put(P.lectern(u), PX, P.TOP, PZ + 0.085);

  const man = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'grey', outfit: 'suit', top: 0x2a2c3a, bottom: 0x24262f, tie: 0x8a2430, glasses: 0x2a2024, mustache: 0xc8c4c0 });
  put(man.group, PX, P.TOP, PZ - 0.03); man.group.scale.setScalar(1.05);
  man.group.getObjectByName('torso').add(P.regalia(u));
  const finger = still(u, [[new THREE.CapsuleGeometry(0.0115, 0.05, 4, 10), 0xf2bc96]], 'finger'); man.group.add(finger);

  // the desk: the pile to read on his left (+x), the read ones on the other side, the sheet in the air
  const todo = put(P.pile(u, 'pile-to-read'), PX + 0.115, P.TOP + 0.26, PZ + 0.085), done = put(P.pile(u, 'pile-read'), PX - 0.14, P.TOP + 0.26, PZ + 0.085);
  const fresh = put(P.pile(u, 'pile-new'), PX + 0.115, P.TOP, PZ + 0.085), freshF = fader(fresh), doneF = fader(done);
  const page = still(u, [[rbox(0.088, 0.004, 0.066, 0.0012), 0xfffdf4]], 'page', { glow: 0.45 }); group.add(page); page.userData.flies = true;

  const web = put(P.web(u), PX - 0.068, P.TOP + 0.33, PZ + 0.135), webF = fader(web);
  const sn = put(P.snail(u), 0.5, P.TOP, PZ + 0.115); sn.scale.setScalar(1.15); const snF = fader(sn);
  const leaves = [[0xd8842c, -0.088, 0.475, 2.4], [0xb8482c, 0.09, 0.475, 3.8], [0xe0a830, 0.008, 0.745, 5.2]].map(([c, x, y, at], i) => {
    const m = P.leaf(u, c); group.add(m); m.userData.flies = true; return { m, f: fader(m), x, y, at, i };
  });
  const { legs, body } = P.pupils(u, KIDS.length); group.add(legs, body);
  const shades = [...ROWS.map(([z]) => z), PZ + 0.13].map((z, i) => { const s = shadow(u, { w: i < 3 ? 1.22 : 0.92, d: i < 3 ? 0.08 : 0.1 }); return { s: put(s, 0.87, P.yY(z) + 0.004, z), z }; });
  const o = L(0, 0, 0), c1 = new THREE.Color(), V = new THREE.Vector3();

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    // the day: the sun crosses, the sky turns gold, shadows turn and grow; all of it runs back at the end
    const day = EASE.smooth(between(v, 0.3, 7.6)) - EASE.smooth(between(v, 8.6, 9.95));
    U.top.value.setHex(0x78b4e8).lerp(c1.setHex(0xd88c58), day); U.low.value.setHex(0xe4f2f8).lerp(c1.setHex(0xffd468), day);
    const sx = lerp(0.42, 1.36, day), sy = 0.78 + 0.22 * Math.sin(Math.PI * day);
    sunBall.position.copy(L(sx, sy, -0.45)); halo.position.copy(L(sx, sy, -0.44)); halo.set(0.55);
    for (const q of shades) { q.s.set(0.75); q.s.scale.z = 1 + 1.4 * day; q.s.position.x = L(lerp(0.91, 0.79, day), 0, 0).x; q.s.position.z = L(0, 0, q.z + 0.03 * day).z; }

    // the speech
    man.reset(); man.idle(time, LOOP); man.face('smile', 0.85);
    man.blink(bump(v, 1.9, 0.2) + bump(v, 4.7, 0.22) + bump(v, 8.9, 0.2));
    let flip = -1, turned = 0, reach = 0;
    FLIPS.forEach((at) => { const k = between(v, at, at + 0.55); turned += EASE.smooth(k); if (k > 0 && k < 1) flip = k; reach = Math.max(reach, inOut(v, at - 0.3, 0.3, at + 0.4, 0.3)); });
    const take = inOut(v, 7.55, 0.45, 8.55, 0.5);          // down for the second pile
    const lift = EASE.smooth(between(v, 8.05, 8.75));
    man.lean(0.3 * take, 0.12 * take);
    man.look(0.22 * reach + 0.3 * take + 0.14 * Math.sin(TAU * ph * 3) * (1 - take), -0.18 * reach - 0.25 * take + 0.05 * Math.sin(TAU * ph * 14) * (1 - reach), 0.05 * Math.sin(TAU * ph * 5));
    const wag = Math.sin(TAU * ph * 9);
    man.arm('R', [(-0.215 - 0.012 * wag) * u, (0.55 + 0.018 * wag) * u, 0.09 * u], 1 - 0.0 * take);
    const hx = flip >= 0 ? lerp(0.12, 0.015, EASE.smooth(flip)) : 0.12;
    const desk = [hx * u, (0.3 + (flip >= 0 ? 0.07 * Math.sin(Math.PI * flip) : 0)) * u, 0.12 * u];
    man.arm('L', take > 0 ? [lerp(0.12, 0.17, take) * u, lerp(0.3, lerp(0.2, 0.33, lift), take) * u, 0.13 * u] : desk, Math.max(reach, take, 0.15));
    man.flush?.();
    finger.position.copy(man.handPos('R')); finger.position.y += 0.05 * u; finger.position.z += 0.012 * u;

    // paper: the pile shrinks, the read one grows; then a whole new pile comes up and the read one is put away
    const restock = between(v, 8.05, 8.85);
    const left = Math.max(0.05, 1 - turned / 5 * 0.95);
    todo.scale.y = lerp(left, 1, between(v, 9.1, 9.6)); todo.visible = v < 8.05;
    done.scale.y = Math.max(0.05, turned / 5) * (1 - 0.9 * between(v, 8.3, 9.2)); doneF(v < 1.2 ? 0 : 1 - between(v, 8.6, 9.3));
    const up = EASE.smooth(restock);
    fresh.scale.setScalar(1.2); todo.scale.x = todo.scale.z = 1.2; done.scale.x = done.scale.z = 1.2; todo.scale.y *= 1.25; done.scale.y *= 1.25; fresh.scale.y = 1.25;
    fresh.position.copy(L(PX + 0.115 + 0.05 * Math.sin(Math.PI * up), P.TOP + lerp(0.05, 0.262, up), PZ + 0.085 + 0.075 * Math.sin(Math.PI * up)));
    freshF(v >= 8.05 ? Math.min(1, restock * 4) : 0);
    page.visible = flip >= 0;
    if (flip >= 0) {
      const a = Math.PI * EASE.smooth(flip);
      page.position.copy(L(PX + 0.115 * Math.cos(a) * (a < Math.PI / 2 ? 1 : 1.04), P.TOP + 0.262 + lerp(0.1 * left, 0.1 * turned / 5, flip) + 0.09 * Math.sin(a), PZ + 0.09));
      page.rotation.z = a * 0.9 - (a > Math.PI / 2 ? Math.PI * 0.9 : 0);
    }

    // time passing on him
    const gone = 1 - between(v, 9.1, 9.8);
    const w = EASE.smooth(between(v, 2.2, 5.5)); web.scale.setScalar(0.2 + 0.8 * w); webF(Math.min(w * 1.5, gone));
    sn.position.copy(L(lerp(0.49, 1.27, between(v, 0.2, 9.4)) + 0.006 * Math.sin(TAU * ph * 8), P.TOP, PZ + 0.115));
    snF(Math.min(between(v, 0, 0.5), 1 - between(v, 9.4, 9.95)));
    for (const l of leaves) {
      const k = between(v, l.at, l.at + 1.3), e = EASE.smooth(k);
      V.set(PX + l.x * 1.05 + (1 - e) * (0.12 * Math.sin(k * 7 + l.i) + 0.1 * (l.i - 1)), P.TOP + lerp(1.0, l.y * 1.06, k), PZ + 0.075);
      l.m.position.copy(L(V.x, V.y, V.z)); l.m.rotation.set(0.5 + (1 - e) * Math.sin(k * 11), 0, (l.i - 1) * -0.35 + (1 - e) * Math.sin(k * 9));
      l.f(v < l.at ? 0 : Math.min(k * 4, gone));
    }

    // the rows: upright, sagging, straight again with hope, sagging worse
    const tired = EASE.smooth(between(v, 1.6, 6.4)) * (1 - EASE.smooth(between(v, 6.9, 7.5))) + EASE.smooth(between(v, 8.5, 9.1)) * (1 - EASE.smooth(between(v, 9.3, 9.95)));
    const hope = inOut(v, 7.0, 0.5, 8.3, 0.5);
    KIDS.forEach((k, i) => {
      let tilt = (i % 2 ? 1 : -1) * 0.11 * ((i * 7) % 3) * tired, drop = (0.012 + 0.008 * (i % 3)) * tired;
      if (i === 5) { tilt += 0.2 * Math.sin(TAU * ph * 4) * tired; }                       // one sways
      if (i === 1 || i === 6) drop += (0.038 + 0.012 * Math.sin(TAU * ph * 6 + i)) * tired;  // knees give
      const x = o.x + (k.x + 0.008 * Math.sin(TAU * ph * 3 + i) * tired) * u, y = o.y + P.yY(k.z) * u, z = o.z + k.z * u;
      legs.set(i, x, y, z, 1, 0);
      body.set(i, x + Math.sin(tilt) * 0.08 * u, y + (0.012 * hope - drop) * u + (1 - Math.cos(tilt)) * 0.08 * u, z, 1 + 0.03 * hope, -tilt);
    });
    legs.commit(); body.commit();
  } };
}
export const SCENES = { 'q-principal-speech': make };
