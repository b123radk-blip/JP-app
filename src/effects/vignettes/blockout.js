// A plan's layout in rough shapes and the real models, before anything is built (scripts/plan-check.mjs; not for cards).
// Opus writes the layout as data in the recipe, and the inspection measures it like a built scene: the real people at
// their real sizes and clips, plain boxes for the props. So a plan's numbers and goals are checked before a builder starts.
//   { "type": "blockout", "loop": 7, "things": [
//       { "name": "wallL", "box": [0.25, 1.05, 0.5], "at": [0.655, 0, 0], "color": "#b0583a" },
//       { "name": "sea", "box": [0.95, 0.04, 0.55], "at": [0.92, 0, -0.18], "tilt": [25, 0] },
//       { "name": "ball", "ball": 0.06, "at": [1.1, 0.5, 0], "flies": true },
//       { "name": "post", "cyl": [0.03, 0.6], "at": [0.6, 0, -0.2] },
//       { "model": "guy2", "h": "ADULT", "clips": [[0, "Walk"], [1.2, "Idle"]],
//         "keys": [[0, 0.95, 0, -0.45, 0], [1.2, 0.95, 0, -0.33, 0], [2, 0.95, 0, -0.3, 90], [4.5, 0.95, 0, 0.33, 90]] } ] }
// Lengths in u (the kanji's height): x from the kanji's right edge, y up from the ground line, z toward the learner. `at` is
// the bottom middle of a shape (a ball's too) and the feet of a model. `keys`: [seconds into the loop, x, y, z, turn]
// with straight moves between them (turn in degrees: 0 faces the learner, 90 faces +x). `tilt`: [about x, about z] in
// degrees (a top tilted toward the learner: positive x). `h`: a model's height in u, or ADULT / TEEN / KID. A box's
// mesh is named `name` (a model goes by its model name), so the plan's goals find it.
// A model's `hands`: [{ "side": "R", "to": [x, y, z] or "<a thing's name>", "t": [from, to] }]: the hand reaches there
// (two-bone IK, as the built scene would), so a reach that the arm can't make shows in the numbers. A reach eases in over
// the layout's `ramp` seconds (default 0.4; 0 = jump there), from the hand's last reach when one ends where it starts,
// and eases out after its window: goals on a hand should start once it has arrived (from + ramp).
// `clips` entries may end with "hold" ([1.5, "SitDown", "hold"]): the clip plays once and keeps its last pose.
// `bows`: [{ "k": 0.6, "t": [from, to] }]: bends forward from the waist (model-kit bow), before the hands reach; it
// eases in and out over the ramp inside its window.
// `hidden`: [[from, to], ...]: a thing out of sight then (a fish under the water, scale 0 in the built scene).
// Real shapes: `"make": "<code>"` builds a thing from kit code (THREE, G, solidProp, merge, mesh, solid, many, K = ready
// props, u, D) and returns it, e.g. a key lying along z: "return solidProp([[G.box(0.03*u, 0.03*u, 0.36*u, 0, 0, -0.18*u),
// 0xe0a828], [G.torus(0.06*u, 0.015*u, 0, 0, 0.04*u), 0xe0a828]])" (name its parts mesh.name = '...' to tell them apart).
// A boxed shape is only as true as its box: a key, a fish, a broom or a dustpan's walls should be made, so plan-check
// measures the real shape going into the door or the water. A made thing's `at` / keys place its own origin.
// Keys may carry a pitch and a roll after the turn: [t, x, y, z, turn, pitch, roll] (degrees; pitch + = nose down when
// it faces you, about its own x after the turn; roll about its own z, applied first: build a thing that spins about its
// long axis, like a key turning in a lock, with that axis along z). `pivot`: "middle" (turn about the middle of its
// shape, e.g. a fish leaping) or [x, y, z] in u from its origin.
// People are alive (kit a.alive: breath, weight shift, glances) unless "alive": false; a model's `looks`: [{ "at": "cup"
// or [x, y, z], "t": [from, to] }] turns its head toward that (easing in and out over the ramp): goal `looks`.
// Worn things: `"worn": { "by": "grandpa", "on": "eyes", "t": [[3, 5]], "out": 0.024 }` puts the thing on his eyes
// (a.onEyes, turned with his head) inside each window, easing in from its keyed place and back out over the ramp; "on":
// "head" with "r" (rim radius in heights) seats a hat (a.wear). Give the person before the thing. Sized from the person:
// `"make": "return spectacles(who('grandpa'))"` (kit-worn.js: rings round his measured eyes, panes, arms; parts lensL
// lensR rims hingeL hingeR arms; about 3% of the kanji from the seat, so a `big` goal on glasses asks min 3).
// A phone at the ear: `"worn": { "by": "gal2", "on": "ear", "side": "R", "t": [[0, 8]] }` (a.phoneAtEar): the phone lies
// against that side of the head and that hand holds it, so give the hand no `hands` entry in those windows.
// Weather over the whole scene (kit-weather.js): `{ "weather": "snow", "name": "snow", "at": [0.65, 0, 0], "cover": [1, 4], "on": [[0, 8]] }`
// (snow rain leaves petals wind; `cover`: when it starts and is done piling up on the ground, gone again by the loop's end;
// `on`: when it falls; `amount`, `size` [w, h, d]). Never make snow or rain from balls.
// Library objects: `"object": "shoe3"` places the ready object (src/effects/pieces/objects/, list in library.json;
// `"scale": 1.2`, `"opts": {"on": 1}`), resting on its origin like a made thing. An object the plan's objects.json still
// has to make (not in the library yet) stands in as its `box` [x, y, z] (its planned size) until it is built.
import * as THREE from 'three';
import { acts } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import * as PROPS from '../pieces/kit-props.js';
import * as THINGS from '../pieces/kit-things.js';
import { ADULT, TEEN, KID } from './q-common.js';
import { spectacles } from './kit-worn.js';
import { weather } from './kit-weather.js';
import { OBJECTS } from '../pieces/objects/index.js';

const SIZES = { ADULT, TEEN, KID }, D = Math.PI / 180, w = new THREE.Vector3(), w2 = new THREE.Vector3();
const K = { ...PROPS, ...THINGS };
const ease = (f) => (f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f));
const colour = (c) => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c ?? 0x9aa4b0);

// [x, y, z, turn] at time v from keys (held before the first and after the last)
function at(th, v) {
  const k = th.keys ?? [[0, ...(th.at ?? [0.9, 0, 0]), th.turn ?? 0]];
  const pad = (r) => [r[1] ?? 0, r[2] ?? 0, r[3] ?? 0, r[4] ?? 0, r[5] ?? 0, r[6] ?? 0];   // keys may leave out turn, pitch, roll
  if (v <= k[0][0]) return pad(k[0]);
  for (let i = 1; i < k.length; i++) if (v <= k[i][0]) { const f = (v - k[i - 1][0]) / Math.max(1e-6, k[i][0] - k[i - 1][0]), a = pad(k[i - 1]), b = pad(k[i]); return b.map((x, j) => a[j] + (x - a[j]) * f); }
  return pad(k.at(-1));
}
// a model's clip at time v: [name, seconds into it, hold (play once, keep the last pose)]
function clipAt(th, v) {
  const c = th.clips ?? [[0, th.clip ?? 'Idle']];
  let cur = c[0];
  for (const x of c) if (v >= x[0]) cur = x;
  return [cur[1], Math.max(0, v - cur[0]), cur[2] === 'hold'];
}

// a layout thing from kit code ("make"): the same names a scene has, returning an Object3D (or its meshes added to `out`)
// who(model): a model listed earlier in the layout (for things sized from a person: spectacles(who('grandpa')))
function makeThing(th, u, who) {
  const out = new THREE.Group(), names = ['THREE', 'G', 'solidProp', 'merge', 'mesh', 'solid', 'many', 'K', 'u', 'D', 'out', 'who', 'spectacles'];
  // eslint-disable-next-line no-new-func
  const made = new Function(...names, th.make)(THREE, G, solidProp, merge, mesh, solid, many, K, u, D, out, who, spectacles);
  if (made && made !== out) out.add(made);
  return out;
}

function blockout(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), loop = spec.loop ?? 7, ramp = spec.ramp ?? 0.4;
  const actors = Object.create(null), who = (name) => { const a = actors[name]; if (!a) throw new Error(`who('${name}'): list the model ${name} before this thing`); return a; };
  const list = (spec.things ?? []).map((th) => {
    let a = null, obj;
    if (th.model) {
      a = actor(th.model, (SIZES[th.h] ?? th.h ?? ADULT) * u);
      actors[th.name ?? th.model] ??= a; actors[th.model] ??= a;
      obj = a.group;
      if (th.name) obj.userData.actorName = th.name;
    } else if (th.weather) {
      const [w, h, d] = th.size ?? []; obj = weather(th.weather, u, { loop, ...(w ? { w, h, d } : {}), ...(th.amount ? { amount: th.amount } : {}), ...(th.color ? { color: colour(th.color) } : {}) });
    } else if (th.object && OBJECTS[th.object]) {
      obj = OBJECTS[th.object](u * (th.scale ?? 1), th.opts ?? {});
    } else if (th.make) {
      // a real shape from kit code: the code returns an Object3D built around its own origin (or its pivot)
      obj = makeThing(th, u, who);
    } else {
      const c = colour(th.color), geo = th.box ? G.box(th.box[0] * u, th.box[1] * u, th.box[2] * u, 0, th.box[1] * u / 2, 0)
        : th.cyl ? G.cyl(th.cyl[0] * u, th.cyl[0] * u, th.cyl[1] * u, 0, th.cyl[1] * u / 2, 0) : G.sphere((th.ball ?? 0.05) * u, 0, (th.ball ?? 0.05) * u, 0);
      obj = solidProp([[geo, c]], 0.3);
    }
    if (!th.model && !th.weather) {
      obj.name = th.name ?? 'prop';
      const own = th.make || (th.object && OBJECTS[th.object]);   // made things and objects keep their parts' names
      obj.traverse((m) => { if (m.isMesh) { if (!own || !m.name) m.name = obj.name; if (th.flies) m.userData.flies = true; } });
      if (th.flies) obj.userData.flies = true;
    }
    // the holder is what moves and turns; the thing sits in it so that its pivot is the holder's origin
    const holder = new THREE.Group();
    holder.rotation.order = 'YXZ';
    holder.add(obj);
    if (th.pivot) {
      obj.updateWorldMatrix(true, true);
      const p = th.pivot === 'middle' ? new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3()) : new THREE.Vector3(...th.pivot).multiplyScalar(u);
      obj.position.sub(p);
    }
    group.add(holder);
    return { th, a, obj, holder, resolved: !!(th.object && !th.model && typeof OBJECTS[th.object] === 'function') };
  });
  // a reach's target in world space: a thing's middle (by name) or a point in u
  const target = (to, out) => {
    const o = typeof to === 'string' && group.getObjectByName(to);
    if (o) { o.updateWorldMatrix(true, true); new THREE.Box3().setFromObject(o).getCenter(out); return true; }
    if (Array.isArray(to)) { group.localToWorld(out.set(B.maxX + to[0] * u, B.minY + to[1] * u, to[2] * u)); return true; }
    return false;
  };
  const cast = list.filter(it => it.a);
  const windowK = (t, v) => {
    if (!t || (t[0] < 0.05 && t[1] > loop - 0.05)) return 1;
    if (v < t[0] || v > t[1]) return 0;
    return ramp <= 0 ? 1 : Math.min(ease((v - t[0]) / ramp), ease((t[1] - v) / ramp));
  };
  group.userData.blockout = list;   // for scripts/plan-check.mjs (model sizes, reaches)
  group.userData.target = target;
  return {
    group,
    step(t) {
      for (const it of list) if (!it.a) { delete it.obj.userData.heldBy; delete it.obj.userData.gripBy; }   // set again below by each reach that is on it
      const A = acts(ctx, t, loop), v = A.v < 0 ? 0 : A.v;
      // every thing in place first, then the models' clips and reaches (a hand can reach for a thing listed after it)
      for (const { th, obj, holder } of list) {
        const [x, y, z, turn = 0, pitch = 0, roll = 0] = at(th, v), [tx, tz] = th.tilt ?? [0, 0];
        holder.position.set(B.maxX + x * u, B.minY + y * u, z * u);
        holder.rotation.set((tx + pitch) * D, turn * D, (tz + roll) * D);
        if (th.weather) {
          const c = th.cover, k = c ? Math.min(ease((v - c[0]) / Math.max(0.1, c[1] - c[0])), ease((loop - v) / 0.6)) : 0;
          obj.step(v, { on: th.on ? (th.on.some(([a, b]) => v >= a && v <= b) ? 1 : 0) : 1, cover: k });
        }
        if (th.hidden) obj.visible = !th.hidden.some(([a, b]) => v >= a && v <= b);
      }
      group.updateWorldMatrix(true, true);
      // Reset the whole cast first. Sampling a peer must never use its previous frame.
      const gazes = cast.map(({ th, a }, seed) => {
        const [clip, s, hold] = clipAt(th, v); a.pose(clip, s, !hold);
        const lk = (th.looks ?? []).findLast(l => windowK(l.t, v) > 0);
        const k = lk ? windowK(lk.t, v) : 0;
        if (th.alive !== false) a.alive(v, { loop, seed, glanceK: 1 - k });
        for (const b of th.bows ?? []) {                 // a bow eases in and out over the ramp, like a built one
          if (b.t && (v < b.t[0] || v > b.t[1])) continue;
          const whole = !b.t || (b.t[0] < 0.05 && b.t[1] > loop - 0.05), f = whole || ramp <= 0 ? 1 : Math.min(ease((v - b.t[0]) / ramp), ease((b.t[1] - v) / ramp));
          a.bow((b.k ?? 1) * f);
        }
        return { lk, k, a, enabled: th.alive !== false };
      });
      // Snapshot both heads before either turns. Hands can then reach any worn item.
      const directions = gazes.map(({ lk, enabled }) => {
        if (!lk || !enabled) return null;
        const point = new THREE.Vector3(), peer = actors[lk.at]?.node('Head');
        if (peer) return peer.getWorldPosition(point);
        if (target(lk.at, point)) return point;
        throw new Error(`looks target "${lk.at}" is absent: use a model name, named prop or [x,y,z]`);
      });
      gazes.forEach(({ a, k }, i) => { if (directions[i]) a.lookAt(directions[i], k); });
      for (const { th, a } of cast) {
        // things this person wears: onto the eyes (a.onEyes) or the head (a.wear) inside their windows, easing in from and
        // out to their keyed place over the ramp, after the bows and before the hands (a hand can reach a worn thing)
        for (const it of list) {
          const wn = it.th.worn; if (!wn || actors[wn.by] !== a) continue;
          for (const [w0, w1] of wn.t ?? [[0, loop]]) {
            if (v < w0 || v > w1) continue;
            const whole = w0 < 0.05 && w1 > loop - 0.05, f = whole || ramp <= 0 ? 1 : Math.min(ease((v - w0) / ramp), ease((w1 - v) / ramp));
            const p0 = it.holder.position.clone(), q0 = it.holder.quaternion.clone();
            if (wn.on === 'ear') continue;                // with the hands, below
            if (wn.on === 'head') a.wear(it.holder, group, (wn.r ?? 0.1), { sink: wn.sink ?? 0 }); else a.onEyes(it.holder, group, { out: wn.out ?? 0.024 });
            it.holder.position.lerpVectors(p0, it.holder.position.clone(), f); it.holder.quaternion.slerpQuaternions(q0, it.holder.quaternion.clone(), f);
            it.holder.updateMatrixWorld(true);
          }
        }
      }
      for (const it of list) for (const [w0, w1] of it.th.worn?.on === 'ear' ? it.th.worn.t ?? [[0, loop]] : []) {
        const a = actors[it.th.worn.by], k = windowK([w0, w1], v); if (!a || k <= 0) continue;
        a.phoneAtEar(it.th.worn.side ?? 'R', it.holder, group, k);
        if (k > 0.5) it.obj.userData.heldBy = a.group.uuid; (it.obj.userData.gripBy ??= []).push(a.group.uuid);
      }
      for (const { th, a } of cast) {
        const hs = th.hands ?? [], side = (h) => h.side ?? 'R';
        for (const hd of hs) {
          // a reach eases in over `ramp` seconds from the hand's last place (or the clip's pose) and eases back out
          // after its window unless the next reach of that hand starts there: as a built scene's grip ramps do
          const near0 = (x, y) => Math.abs(x - y) < 0.05, t0 = hd.t?.[0], t1 = hd.t?.[1];
          const near = (x, y) => near0(x, y) || (near0(x, loop) && near0(y, 0)) || (near0(x, 0) && near0(y, loop));
          const others = hs.filter((h) => h !== hd && side(h) === side(hd) && h.t);
          const whole = hd.t && near0(t0, 0) && near0(t1, loop);
          const prev = hd.t && !whole && others.find((h) => near(h.t[1], t0));
          const next = hd.t && !whole && others.find((h) => near(h.t[0], t1));
          // a reach from the loop's start is there from the start; one chained to the next lasts until the next begins
          const atStart = hd.t && near0(t0, 0) && !prev, end = next ? Math.max(t1, next.t[0]) : t1 + ramp;
          if (hd.t && (v < t0 || v > end)) continue;
          const fin = hd.t && !whole && !atStart && ramp > 0 ? ease(Math.min(1, (v - t0) / ramp)) : 1;
          const k = hd.t && !whole && !next && v > t1 ? 1 - ease((v - t1) / ramp) : prev || atStart ? 1 : fin;
          if (!target(hd.to, w)) continue;
          if (prev && fin < 1 && target(prev.to, w2)) w.lerpVectors(w2, w, fin);
          a.handTo(side(hd), w, k, { out: 0.4, down: 0.6 });
          // a reach to a thing by name, mostly arrived: that person holds it (inspect: a fist gripping a brim or a handle
          // is the grip, not a body passing through the thing, and a held thing stands on nothing)
          // gripBy: everyone whose hand is on it or on its way to or from it: in a hand-over that is two people at once
          if (k > 0.05) {
            // (by name, or the thing whose box the fist itself ends in or touches: an arm can fall short of its target)
            a.group.updateWorldMatrix(true, true); const f = a.fist(side(hd), new THREE.Vector3());
            const it = typeof hd.to === 'string' ? list.find((x) => !x.a && x.th.name === hd.to)
              : list.find((x) => !x.a && [w, f].some((p) => new THREE.Box3().setFromObject(x.obj).expandByScalar(0.06 * u).containsPoint(p)));
            if (it) { if (k > 0.5) it.obj.userData.heldBy = a.group.uuid; (it.obj.userData.gripBy ??= []).push(a.group.uuid); }
          }
        }
      }
    },
  };
}

export const SCENES = { blockout };
