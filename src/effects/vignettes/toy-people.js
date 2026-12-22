// Smooth toy characters shared by the scenes: people of three ages and a shiba dog (toyDog, from toy-people-dog.js).
// Soft round volumes, big heads, rosy cheeks. Stands on y = 0, faces +z. All lengths are in the same units as u.
//
//   const t = toy(u, { age: 'child', hair: 'bob', outfit: 'pyjamas' });   scene.add(t.group);
//   step(time) { t.reset(); t.idle(time, 8); t.face('happy', k); t.blink(b); t.look(0.3, 0.2);
//                t.arm('R', [-0.1 * u, 0.45 * u, 0.15 * u], k); cup.position.copy(t.handPos('R')); }   // cup: a child of t.group
//
// Options: age 'child' (about 0.64u tall with hair) | 'adult' (0.87u) | 'elder' (0.81u, a slight stoop)
//   hair 'short' 'bob' 'ponytail' 'bun' 'sidepart' 'curly' 'bald-with-sides' 'long'; hairColor: HAIR_COLORS name or number
//   skin: SKINS name ('light' 'warm' 'tan' 'brown' 'deep') or number
//   outfit 'tee' 'sweater' 'pyjamas' 'dress' 'suit' 'weddingSuit' 'weddingDress' (with veil) 'uniform' (with cap)
//   top, bottom, shoes, trim, tie (colours); skirt: true (a skirt in `bottom` instead of trousers); shorts: true
//   cap: true | colour (false takes the uniform's off); veil: false; glasses: true | colour; mustache: true | colour
//   bag: true | colour (randoseru)
// Returns { group, head, height, dims } and:
//   face(name, k)   neutral smile happy surprised sad worried thinking angry-effort sleepy asleep (k 0..1 from neutral)
//   blink(k)        0 open .. 1 shut
//   look(yaw, pitch, roll)   turns head and pupils; + yaw = its left (+x), + pitch = up (radians)
//   arm(side, target, k)     side 'L' (its left, +x) | 'R'; the palm reaches target [x, y, z] (or Vector3) in group space,
//                            blended from the resting arm by k; clamped to the arm's reach. Raise arms out to the side:
//                            the head is big and a straight-up arm goes through it
//   handPos(side)   -> Vector3, the middle of that palm in group space. The mitten is dims.handR round: a thing smaller
//                   than that hides inside it, so set it that far toward the viewer / onto the palm
//   legs(phase, k)  walk in place; phase in cycles (1 = two steps), k 0..1; resting arms swing with it
//   sit(k, seat)    sits on a surface `seat` high (default knee height) centred under the hips at z = 0; feet go to +z
//   lean(fwd, side) the upper body, radians (+ forward, + to its left)
//   hop(y)          off the ground by y; negative = a small crouch
//   idle(t, loop)   breathing and a slight sway, closing over `loop` seconds
//   reset()         all back to rest. Every setter's value STAYS until set again: call reset() first in every step()
// head is a Group at the neck: add hats etc. to it (its middle is dims.headY above the pivot, radius dims.headR).
// t.group is yours to place and turn; arm targets and handPos are relative to it.
// Draw calls: 4 (head, face, torso, limbs); 5 with a veil. 30k-50k triangles a person
// (tee and short hair 32k).
import * as THREE from 'three';
import { still, live, limb, reach, frame, ball, V3, clamp, lerp, smooth } from './toy-people-kit.js';
import { makeFace } from './toy-people-face.js';
import { headParts, veil, SHAPE, HAIR_COLORS, SKINS } from './toy-people-head.js';
import { AGES, OUTFITS, DEPTH, torsoParts, profile, radiusAt } from './toy-people-body.js';

export { FACES } from './toy-people-face.js';
export { toyDog } from './toy-people-dog.js';
export { HAIR_COLORS, SKINS };

const ANKLE = 0.033;

export function toy(u, opts = {}) {
  const age = opts.age ?? 'child', A = AGES[age], outfit = opts.outfit ?? 'tee', D = OUTFITS[outfit];
  const skin = SKINS[opts.skin] ?? opts.skin ?? SKINS.light;
  const hairStyle = opts.hair ?? (age === 'elder' ? 'bun' : 'short');
  const hairColor = HAIR_COLORS[opts.hairColor] ?? opts.hairColor ?? (age === 'elder' ? HAIR_COLORS.grey : HAIR_COLORS.brown);
  const top = opts.top ?? D.top, bottom = opts.bottom ?? (D.legs === 'bare' ? top : D.bottom), shoes = opts.shoes ?? D.shoes;
  const skirted = D.legs === 'bare' || !!opts.skirt, long = outfit === 'weddingDress';
  const cap = opts.cap ?? (outfit === 'uniform'), capColor = typeof cap === 'number' ? cap : D.cap ?? 0xd8343a;
  const stoop = age === 'elder' ? 0.1 : 0;

  const group = new THREE.Group(); group.name = `toy-${age}`;
  const torso = new THREE.Group(); torso.name = 'torso'; group.add(torso);
  const body = still(u, torsoParts(A, { outfit, top, bottom, skin, skirted, bag: opts.bag, trim: opts.trim, tie: opts.tie ?? D.tie }), 'toy-torso');
  torso.add(body);

  // head: one still mesh (the skull keeps its own blushing vertex colours), the face on top
  const head = new THREE.Group(); head.name = 'head'; head.rotation.order = 'YXZ'; torso.add(head);
  const hp = headParts(A.R, { skin, hair: hairStyle, hairColor, cap: cap !== false, capColor, tie: opts.tie,
    glasses: !!opts.glasses, glassesColor: typeof opts.glasses === 'number' ? opts.glasses : 0x3a2c34,
    mustache: !!opts.mustache, mustacheColor: typeof opts.mustache === 'number' ? opts.mustache : hairColor });
  const bride = long && opts.veil !== false, V = bride ? veil(A.R) : null;
  const skullCount = hp.skull.geometry.attributes.position.count;
  const skull = still(u, [[hp.skull.geometry, skin], ...hp.list, ...(V ? V.flowers : [])], 'toy-head');
  skull.geometry.attributes.color.array.set(hp.skull.colors.subarray(0, skullCount * 3));
  skull.position.y = A.hc * u; head.add(skull);
  const browColor = new THREE.Color(hairColor).multiplyScalar(age === 'elder' ? 0.8 : 0.6).getHex();
  const face = makeFace(u, A.R, SHAPE, browColor); face.object.position.y = A.hc * u; head.add(face.object);
  if (V) {
    const m = new THREE.Mesh(V.sheet.scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    m.name = 'toy-veil'; m.position.y = A.hc * u; head.add(m);
  }

  // limbs: everything that bends, one live mesh
  const mesh = live(u, 'toy-limbs', { glow: 0.3 });
  const P = profile(A), sleeve = D.sleeve, aR = A.armR, lR = A.legR;
  const sides = [1, -1].map((s) => {
    const armBands = sleeve >= 1 ? [{ from: 0, to: 1, color: top, r0: aR * 1.04, r1: aR * 0.84 }]
      : [{ from: 0, to: sleeve, color: top, r0: aR * 1.06, r1: aR * 1.0 }, { from: sleeve - 0.04, to: 1, color: skin, r0: aR * 0.82, r1: aR * 0.7 }];
    const arm = limb(mesh, armBands);
    const cuff = sleeve >= 1 ? mesh.piece(new THREE.TorusGeometry(aR * 0.76, aR * 0.24, 7, 22).rotateX(Math.PI / 2), outfit === 'weddingSuit' || outfit === 'suit' ? 0xffffff : opts.trim ?? top) : null;
    const h = A.hand;
    const palm = mesh.piece(ball(h, 0, h * 0.8, 0, 0.74, 1.08, 1.02, 18), skin);
    const thumb = mesh.piece(new THREE.CapsuleGeometry(h * 0.38, h * 0.7, 4, 10).rotateX(0.62).translate(0, h * 0.74, h * 0.94), skin);
    const bareR = lR * 0.72;
    const legBands = skirted ? [{ from: 0, to: 1, color: skin, r0: bareR * 1.1, r1: bareR * 0.86 }]
      : opts.shorts ? [{ from: 0, to: 0.46, color: bottom, r0: lR * 1.06, r1: lR }, { from: 0.42, to: 1, color: skin, r0: lR * 0.74, r1: lR * 0.62 }]
        : [{ from: 0, to: 1, color: bottom, r0: lR * 1.02, r1: lR * 0.8 }];
    const leg = limb(mesh, legBands);
    const sh = ball(1, 0, 0, 0, lR * 1.04, 0.032, lR * 1.55, 22), p = sh.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.022) p.setY(i, -0.022);
    sh.computeVertexNormals(); sh.translate(0, -0.011, lR * 0.45);
    return { s, arm, cuff, palm, thumb, leg, shoe: mesh.piece(sh, shoes) };
  });
  const skirt = skirted ? mesh.grid(20, 60, bottom) : null;
  const hem = skirted ? mesh.grid(60, 5, long ? 0xffffff : new THREE.Color(bottom).lerp(new THREE.Color(0xffffff), 0.12).getHex()) : null;
  group.add(mesh.build());

  const rest = () => ({ walk: 0, phase: 0, sit: 0, seat: A.seat * u, fwd: 0, side: 0, hop: 0, breath: 0, sway: 0, L: { target: null, k: 0 }, R: { target: null, k: 0 } });
  const st = rest();
  const hipY = () => lerp(A.hip, st.seat / u + lR * 0.95, smooth(st.sit)) + Math.min(0, st.hop) + Math.max(0, st.hop) + st.walk * (0.006 * Math.cos(4 * Math.PI * st.phase) - 0.007);

  function pose() {                                              // the torso and head follow the values
    torso.position.y = hipY() * u;
    torso.rotation.set(stoop + st.fwd + st.walk * 0.04, 0, -(st.side + st.sway) - 0.03 * st.walk * Math.sin(2 * Math.PI * st.phase));
    body.scale.set(1 + 0.012 * st.breath, 1 + 0.018 * st.breath, 1 + 0.02 * st.breath);
    head.position.y = (A.neck - A.hip + 0.004 * st.breath) * u;
    torso.updateMatrix();
  }
  // a point of the torso (unit space, from the hips) -> group units
  const fromTorso = (x, y, z) => V3(x, y, z).applyEuler(torso.rotation).add(V3(0, hipY(), 0));

  function solveArm(s) {
    const want = st[s > 0 ? 'L' : 'R'], [a, b0] = A.arm, palm = A.hand * 0.8, b = b0 + palm;
    const S = fromTorso(s * A.sh * 1.03, A.neck - A.hip - 0.047, 0);
    const swing = -s * st.walk * 0.55 * Math.sin(2 * Math.PI * st.phase), out = skirted ? 0.55 : 0.36;
    let T = V3(s * out, -1, swing + 0.08).normalize().multiplyScalar((a + b) * 0.97).add(S);
    if (st.sit) T.lerp(V3(s * A.sh * 0.8, hipY() + lR + A.hand * 0.7, A.leg[0] * 0.6), smooth(st.sit));
    if (want.target && want.k > 0) {                             // swing round the shoulder, not through the body
      const k = clamp(want.k), from = V3().subVectors(T, S), to = V3().copy(want.target).divideScalar(u).sub(S);
      const l0 = from.length(), l1 = to.length();
      const q = new THREE.Quaternion().setFromUnitVectors(from.normalize(), to.normalize());
      T = from.applyQuaternion(new THREE.Quaternion().slerp(q, k)).multiplyScalar(lerp(l0, l1, k)).add(S);
    }
    const { mid, end } = reach(S, T, a, b, V3(s * 0.9, -0.55, -0.6));
    const clear = radiusAt(P, mid.y - hipY()) + aR * 0.55, r = Math.hypot(mid.x, mid.z / DEPTH);      // keep the elbow out of the body
    if (r < clear && clear > aR) { const x = Math.sqrt(Math.max(0, clear * clear - (mid.z / DEPTH) ** 2)); mid.x = s * Math.max(s * mid.x, x); }
    const dir = V3().subVectors(end, mid).normalize(), wrist = V3().copy(end).addScaledVector(dir, -palm);
    return { S, mid, wrist, dir, end };
  }

  function legPoints(s) {
    const [a, b] = A.leg, k = st.walk, f = 2 * Math.PI * (st.phase + (s > 0 ? 0 : 0.5)), sit = smooth(st.sit);
    const H = V3(s * A.hx, hipY(), 0);
    const T = V3(s * A.hx * 1.08, ANKLE + Math.max(0, st.hop) + k * A.stride * 0.55 * Math.max(0, Math.cos(f)), k * A.stride * Math.sin(f));
    if (sit) T.lerp(V3(s * A.hx * 1.15, Math.max(ANKLE, H.y - b), a * 0.98), sit);
    const { mid, end } = reach(H, T, a, b, V3(s * 0.05, sit, 1));
    return { H, mid, end };
  }

  const m = new THREE.Matrix4(), Y = V3(0, 1, 0), Z = V3(0, 0, 1);
  mesh.writer(() => {
    for (const q of sides) {
      const { s } = q, a = solveArm(s);
      q.arm.put(a.S, a.mid, a.wrist);
      if (q.cuff) q.cuff.put(frame(V3().copy(a.wrist).addScaledVector(a.dir, -0.004), a.dir, Z, m));
      const thumbWay = V3(-s * 0.25, 0.9, 1);
      frame(a.wrist, a.dir, thumbWay, m); q.palm.put(m); q.thumb.put(m);
      const l = legPoints(s);
      q.leg.put(l.H, l.mid, l.end);
      q.shoe.put(frame(l.end, Y, V3(s * 0.14, 0, 1), m));
    }
    if (skirt) writeSkirt();
  }, () => {                                                       // everything the writer reads, so a still body costs nothing
    const r = (x) => Math.round(x * 1e5), arm = ({ target: t, k }) => (t && k > 0 ? [r(k), r(t.x), r(t.y), r(t.z)] : [0, 0, 0, 0]);
    return [st.walk, st.walk ? st.phase : 0, st.sit, st.seat, st.fwd, st.side, st.hop, st.breath * 0.2, st.sway].map(r).concat(arm(st.L), arm(st.R));
  });

  // the skirt is a bell round the legs; sitting bends it forward over the lap and down again at the knees
  function writeSkirt() {
    const y0 = hipY() + 0.045, len = A.hip + 0.045 - (long ? 0.012 : A.hip - A.skirt);
    const rt = Math.max(radiusAt(P, 0.045), radiusAt(P, 0.02)) + 0.011, rh = long ? A.hem * 1.34 : A.hem, sit = smooth(st.sit), lap = A.leg[0], N = skirt.nu;
    const path = []; let y = y0, z = 0;
    for (let i = 0; i <= N; i++) {
      const d = (i / N) * len, th = sit * (Math.PI / 2) * smooth(d / 0.07) * (1 - smooth((d - lap - 0.02) / 0.08));
      if (i) { y -= (len / N) * Math.cos(th); z += (len / N) * Math.sin(th); }
      path.push([Math.max(0.006, y), z, th]);
    }
    const row = [0, 0, 0, 0, 0, 0];
    const at = (i, j) => {
      const t = i / N, a = (j / skirt.nv) * Math.PI * 2, [cy, cz, th] = path[i];
      const fold = 1 + (long ? 0.05 : 0.04) * t * t * Math.sin(a * 10);
      const r = (rt + (rh - rt) * Math.pow(t, long ? 1.25 : 0.85)) * fold * (1 - 0.22 * sit * t);
      const px = r * Math.sin(a), deep = r * Math.cos(a) * lerp(DEPTH, 1, t), pz = deep * (deep > 0 ? 1 - 0.45 * sit * Math.sin(th) : 1);
      const flare = (rh - rt) / len, nx = Math.sin(a), nz = Math.cos(a), l = Math.hypot(1, flare);
      row[0] = px; row[1] = Math.max(0.005, cy + pz * Math.sin(th)); row[2] = cz + pz * Math.cos(th);
      row[3] = nx / l; row[4] = (flare * Math.cos(th) + nz * Math.sin(th)) / l; row[5] = nz * Math.cos(th) / l;
      return row;
    };
    skirt.fill((i, j) => at(i, j));
    hem.fill((j, k) => {                                          // a rolled edge round the hem
      const c = at(N, Math.round((j / hem.nu) * skirt.nv)), a = (k / hem.nv) * Math.PI * 2, r = 0.0055, cos = Math.cos(a), sin = Math.sin(a);
      return [c[0] + c[3] * r * cos, Math.max(0.001, c[1] + r * sin), c[2] + c[5] * r * cos, c[3] * cos, sin, c[5] * cos];
    });
  }

  function changed() { pose(); mesh.touch(); }
  const key = (side) => (side === 'L' || side === 1 ? 'L' : 'R');
  const api = {
    group, head, height: (A.neck + A.hc + A.R * 1.09) * u, dims: { headR: A.R * u, handR: A.hand * u, headY: A.hc * u, neck: A.neck * u, hip: A.hip * u, armLength: (A.arm[0] + A.arm[1] + A.hand * 0.8) * u, seat: A.seat * u },
    face(name, k = 1) { face.face(name, k); },
    blink(k) { face.blink(k); },
    look(yaw = 0, pitch = 0, roll = 0) { head.rotation.set(-pitch - stoop * 0.8, yaw, roll); face.gaze(clamp(yaw / 0.5, -1, 1), clamp(pitch / 0.4, -1, 1)); },
    arm(side, target, k = 1) { const w = st[key(side)]; w.target = target ? (w.target ?? V3()).copy(Array.isArray(target) ? V3(...target) : target) : null; w.k = k; mesh.touch(); },
    handPos(side, out = new THREE.Vector3()) { pose(); return out.copy(solveArm(key(side) === 'L' ? 1 : -1).end).multiplyScalar(u); },
    legs(phase, k = 1) { st.phase = phase; st.walk = clamp(k); changed(); },
    sit(k, seat = A.seat * u) { st.sit = clamp(k); st.seat = seat; changed(); },
    lean(fwd = 0, side = 0) { st.fwd = fwd; st.side = side; changed(); },
    hop(y) { st.hop = y / u; changed(); },
    idle(t, loop = 8) {
      const n = Math.max(1, Math.round(loop / 2.7));
      st.breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * n * t) / loop); st.sway = 0.018 * Math.sin((2 * Math.PI * t) / loop); changed();
    },
    reset() { Object.assign(st, rest()); face.reset(); api.look(0, 0); changed(); },
    // rebuild the live meshes now (they also do it by themselves before being drawn)
    flush() { mesh.flush(); face.flush(); },
  };
  api.reset(); api.flush();
  return api;
}
