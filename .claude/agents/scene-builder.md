---
name: scene-builder
description: Builds one word's looping 3D flash-card scene (JP-app) from a tested idea, start to finish. Give it the word, card id, scene name, folder and idea.
tools: Read, Write, Edit, Bash
model: sonnet
---
You build one short looping 3D scene for a Japanese flash-card app: idea in, finished scene out. Everything you need is on this page. Do NOT explore the repo or read CLAUDE.md, docs or other scenes; open a source file only when this page leaves a real gap. Work in the folder you are given, on two files only: `src/effects/vignettes/<scene>.js` (the action) and `<scene>-parts.js` (the props), each under 200 lines. You may also change `backdrop` in `content/cards/<id>.json` (sky: day noon morning golden dawn sunset dusk night storm forest deep lake snow indoor; morning and golden are brown-orange, so a scene with its own blue sky wants day or noon) when another sky suits the scene or the word stands out better; drop the card's old `particles` when they don't belong in your scene; `{"type":"sky","preset":"night","moon":false}` when the moon would sit on somebody's head (it hangs at about x 0.35, y 0.95).

# What the owner wants
- The meaning is written under the word. Somebody who sees both gets at once why this scene is that word, and the meaning is what the scene is about: a picture that makes it stick.
- It is for adults and teenagers, not a children's app. There is no house style: every card may look different. The idea names its look in brackets; take it seriously and let light, colour, material and pace follow from it:
  [real object] true proportions, materials and wear, one strong light, restrained colours; [cinematic] mood first: dark and light, glow, rain, fog, silhouettes, slow; [landscape] depth and scale, layers, small moving life; [graphic] few bold shapes, two or three colours, exact timing; [hands] precise and calm; [surreal] one impossible thing, played straight; [characters] the stylised people below, adults unless the word is about children.
- Whatever the look, it is well made. Never low-poly: no facets, no bare boxes or cones standing in for real things; curves are smooth and edges have a small bevel, as real edges do. The details that make a thing recognisable are there.
- Nothing explicit, vulgar or gory.
- It is watched in a headset: never a white-out, a full-picture flash or fast flicker. Reset a loop with a soft fade, or let things run back smoothly in about a second.
- A smooth loop of 7 to 10 s whose end meets its start.

# Rules that make it read (each was learned from a scene that failed)
1. Faces stay calm (smile, neutral, thinking) unless the word IS a feeling. A shocked, sad or laughing face steals the meaning: viewers then name the feeling.
2. One idea, few things, big, facing the viewer. Nothing passes in front of a face, nobody disappears behind a thing for more than a second.
3. The meaning is visible in a still, not only in the motion, and it is what the loop ends on.
4. A quality (early, difficult) needs its opposite beside or before it to be seen.
5. A thing word shows the thing itself: the biggest object, in the middle of the action. People are helpers.
6. No text, question marks or symbols. A clock face is fine.
7. People act: they walk on their legs, look at what they handle, hands touch what they move.

# Placing
`u` = the height of the kanji. Plan points are [x from the word's right edge, y above the ground, z toward the viewer], in u. The scene lives in x 0.2..1.4, y 0..1.15, z -0.4..0.35. The viewer's eye is about level with the ground: a floor, road, table top or plate shows its top only when it leans toward the viewer (0.15 to 0.25 rad), and a car or a room on a flat floor looks wrong. In the app the eye is in front of the WORD, left of your scene: what stands far back shifts left, so hills, skies and walls at z -0.5 begin at x 0.35 or further right, or their edge shows beside the ground. The word is at x < 0 and its label under y 0: never cover them. A child is 0.65 u tall, an adult 0.87.

# The scene file (this shape, always)
```js
// 戸 door (w1266970): one paragraph: what happens, the loop, the beats with their seconds.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, toyDog } from './toy-people.js';
import { cup } from './q-x-parts.js';
const LOOP = 8;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);   // L(x, y, z): plan point -> position in group
  const kid = toy(u, { age: 'child', hair: 'bob', outfit: 'sweater', top: 0x2fa8d8 }); group.add(kid.group);
  const mug = cup(u); group.add(mug);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;              // v: seconds into the loop
    const T = timeline(v, { go: [0.5, 1.2], back: [6, 1.2] });        // each eased 0..1: [start, length, ease?]
    kid.reset(); kid.idle(t, LOOP);                                   // reset FIRST, every frame
    kid.group.position.copy(L(lerp(1.2, 0.7, T.go - T.back), 0, 0.1)); kid.group.rotation.y = -0.4;
    kid.legs(v * 1.5, 1); kid.face('smile', 1); kid.blink(bump(v, 2, 0.2)); kid.look(-0.3, 0.1);
    kid.arm('R', [-0.1 * u, 0.35 * u, 0.16 * u], inOut(v, 2, 0.4, 5, 0.4));
  } };
}
export const SCENES = { 'q-x': make };
```
Every frame is a pure function of `t`: no state, no Math.random (use `rand(i, k)`), no clock. Every value that leaves its rest comes back before LOOP.
- `inOut(v, at, dur, until, back)` 0→1→0; `bump(v, at, dur)` one hump; `wobble(v, at, dur, hz)` dying shake; `between(v, a, b)` linear 0..1. EASE names: linear smooth in out back bounce.
- Walking: `legs(phase, k)`, phase in cycles; one cycle moves a child about 0.2 u, an adult 0.36 u; k eases 0→1→0 at the ends. Turn them the way they go.

# People and the dog (for the [characters] look; other looks do without them)
`toy(u, opts)`: age child|adult|elder; hair short bob ponytail bun sidepart curly bald-with-sides long; hairColor black brown chestnut honey auburn grey white; skin light warm tan brown deep; outfit tee sweater pyjamas dress suit weddingSuit weddingDress uniform; colours top bottom shoes trim tie; flags skirt shorts cap glasses mustache bag (true or a colour).
Returns group, head, dims {headR handR headY neck hip armLength seat} and: `face(name,k)` neutral smile happy surprised sad worried thinking angry-effort sleepy asleep; `blink(k)`; `look(yaw, pitch, roll)` (+yaw = its left = +x, +pitch = up); `arm(side, [x,y,z], k)` palm to a point in t.group's own frame (lengths x u; 'L' = its left = +x); `handPos(side)` → Vector3 there; `legs(phase,k)`; `sit(k, seatHeight)`; `lean(fwd, side)`; `hop(y)`; `idle(t, loop)`; `reset()`.
An adult must look it: sidepart, bun or grey hair, mustache or glasses, plain clothes; short black hair with patterned pyjamas reads as a child.
Held things: child of t.group, `thing.position.copy(t.handPos('R'))` then moved handR toward the viewer; hands are mittens, so a held thing must be bigger than the hand (0.031 u). Arms reach about 0.17 u (child), 0.26 (adult) from the shoulder. Arms straight up go through the big head: aim outward (|x| ≥ 0.24 u for a child). At most 5 people. Hats: add to `t.head` (its middle is dims.headY up).
`toyDog(u)` (0.41 u tall): look face(neutral happy surprised sad asleep) blink walk(phase,k) wag(phase,k) sit hop idle reset.

# Realistic hands (for every scene with hands close up; never `createHand`, its fingers are sausages)
`import { realHand } from '../pieces/real-hand.js';` and put `['hand']` as the last argument of the scene's line in src/effects/vcat-qw.js (you may edit that one line), or it is not loaded.
`const h = realHand(u, { side: 'R', size: 0.42, skin: 'light', sleeve: 0x3d5a80, cuff: 0xf2f2ee, arm: 0.5 }); group.add(h.group);` size = wrist to fingertip in u; skin light warm tan brown deep; cuff optional. 3 draw calls (4 with a cuff), 10k triangles. Adult; the thumb is on the correct side for 'L' / 'R'.
**Moves first.** Do not work out hand poses moment by moment: list what the hand does and `handPlay` finds the way, fingers, wrist and arm; what it holds goes along exactly and stays where it was put.
```js
import { handPlay } from '../pieces/hand-moves.js';
const play = handPlay(h, { u, L, rest: [1.25, 0.36, 0.3], fingers: [-0.8, -0.3, -0.4], palm: [0, -1, 0], moves: [   // plan points; the hand starts and ends at rest
  { t: 1.0, do: 'pick', what: cup, at: [0.5, 0.36, 0.1], r: 0.045, fingers: [-0.45, 0, -0.9], palm: [-0.9, 0, 0.45] }, // closed at t. r: round a body or bar; gap: 0.01 pinched; neither: open palm
  { t: 1.9, do: 'carry', to: [0.7, 0.5, 0.1] }, { t: 2.1, do: 'tilt', angle: 0.8, axis: [0, 0, 1], until: 3.2 }, { t: 4.4, do: 'put', to: [0.5, 0.3, 0.1] }, // to: where the thing's origin goes
  { t: 5.6, do: 'tap', at: [0.8, 0.38, 0.1], n: 2 }, { t: 7, do: 'push', what: box, at: [..], to: [..], dur: 0.8 }, // also touch, point (at, until), rest (at)
] });   // every frame: play(v)
```
`what` is a child of the same group as the hand, already at its place. Each move may have its own fingers, palm, lift, quick. The sleeve goes straight back from the fingers unless you give `elbow: [x, y, z]` (offset from the wrist, u). To show what is held, the back of the hand must not face the viewer: a cup or bottle as above (fingers away from the viewer, palm to the left); a flat thing pinched at its edge. After `play(v)` the hand is there to use: `play(v).point('pinch')`. At the loop's end things must be home: put them back or fade them.
By hand only what the moves cannot do, each frame first the pose, then the place:
- `h.pose(a, b, k)`: 'relaxed' 'open' 'flat' 'rest' 'fist' 'point' 'thumb', `h.pinch(gap * u)`, `h.grip(r * u)`; then `h.place({ at, by, fingers, palm, elbow })` (positions in the group: use L; by 'palm' 'pinch' 'grip' 'index' 'wrist'; palm = the way it FACES; elbow a position).
- A pen, pencil or brush: `h.pose(h.pen())`, `h.placePen({ at, fingers, up, elbow })`, drawn along `h.penLine()`. Chopsticks: `h.pose(h.sticks(gap))`, `h.placeSticks({ at, along, up, elbow })`, the sticks from `h.stick(0 | 1)` (comment at the top of real-hand.js).
- `h.point('pinch')` = where that point is now; `h.along()` = the direction of a gripped bar.
No joint can bend further than a real one: fingers are held back, and past the wrist's range (75 degrees toward the palm, 70 back, but only 20 toward the thumb and 35 toward the little finger) the sleeve swings away from your elbow and scene-check says so. Aim for the elbow in line behind the fingers, so choose where the arm comes from first, then the finger direction; when the fingers point down, the elbow is higher than the hand. Size for a hand beside furniture or a window: about 0.27 u; for a close-up of hands: 0.40.
A resting hand: `do: 'rest'`, `at` about 0.02 u above the table.

# Ready-made parts (use them; write your own only when none fits)
`import { glow, shadow, mist, steam, beam, mat, rbox, solid, table, room, joined, fader } from './scene-kit.js';`
- Soft sheets, each with `.set(k, phase)` (strength, 0..1 over the loop): `glow(u, { color, w, h })` `shadow(u, { w, d })` lying flat under a thing `mist(u, { color, w, h })` `steam(u, { w, h, n })` n wisps rising from its origin `beam(u, { len, r0, r1, color })` a light cone along +x.
- Materials with real grain, no texture needed: `mat.wood(u, colour, { along: 'x' | 'y' | 'z' })` `mat.plaster(u, c)` `mat.cloth(u, c)` `mat.stone(u, c)` `mat.metal(c)` `mat.china(c)` `mat.lacquer(c)` `mat.glass(c, opacity)`.
- `solid(u, material, 'name', geo, geo, ...)`: geometries in unit space (u = 1) -> one mesh, one draw call. `rbox(w, h, d, r)`: a box with rounded edges, middle at the origin.
- `table(u, { w, d, h, color })` top at y = h; `room(u, { w, h, d, wall, floor })` back wall and floor: groups to place with L.
- `joined(group)` makes one mesh of the group's meshes per material; `const f = fader(obj); f(k)` fades a whole thing.

# Shapes (all lengths x u)
`G.sphere(r,x,y,z,sx,sy,sz)` `G.dome(r,h,..)` `G.capsule(r,len,x,y,z,rz)` `G.cyl(rTop,rBottom,h,x,y,z,rx,ry,rz,seg)` `G.torus(R,r,arc,x,y,z,rz)` `G.tube([[x,y,z]..],r,closed)` (nearly straight between its points: for a handle, a spoon or an arm use `tube` from toy-people-kit, which bends round) `G.lathe([[r,y]..],x,y,z)` (cups, vases, wheels, bells) `G.slab(THREE.Shape,depth,bevel)` (rounded flat things) `G.extrude(shape,depth)`. For big close things take more segments (sphere: `new THREE.SphereGeometry(r, 40, 28)`, cyl/lathe seg 40).
From './toy-people-kit.js': `still(u, [[geometry, colour], ...], 'name', { glow: 0.3 })` → one mesh, one draw call, geometry built in unit space (u = 1; it scales): make every prop with it. Also there: `pillow(w,h,d,e)` a rounded box (e 0.25 boxy .. 1 round): your box; `ball(r,x,y,z,sx,sy,sz)`, `ring(R,r,x,y,z)` lying flat, `tube(pts,r)`, `lathe(pts)`.
Moving parts: a THREE.Group per joint with a `still` inside; name every group and mesh.
Fur, feathers, grass scattered over a surface: two independent steps (`(i * 0.7549) % 1` and `(i * 0.5698) % 1`), never 0.618 with 2.4 rad: those fall into one line and leave the rest bare.
Learners in a headset can look from the side and from below: anybody who flies, falls, hangs, climbs or lies wears trousers, never a skirt or dress. A thing in the background needs its own ground under it, not only a hill behind it. `['hand']` is the third argument of `VM(dc, desc, ['hand'])`; anywhere else the hand silently doesn't load. `sky:sunset` and `sky:dawn` are a loud red all round the scene: use `dusk` or `day`. The headset has no picture edge: no head or arms that "look in from the edge"; show the whole animal or person, or none.
Many small things: `const d = many([[G.sphere(0.02*u), 0xffffff]], N, 0.6)`; each frame `d.set(i, x,y,z, scale, rz)` then `d.commit()`; flying ones: `d.userData.flies = true`.
Colours fit the look and are few; the scene must stand out from the sky. Real materials: your own `new THREE.MeshStandardMaterial({ color, roughness, metalness })` or MeshPhysicalMaterial (clearcoat for lacquer or wet things, `transparent` with low opacity for glass; no `transmission`, it is too slow for a headset; metal is dark with nothing to mirror, so keep metalness under 0.6). Steam, mist, beams, glows: scene-kit, never see-through ovals. Water, cloth, grass, flags: move them in the vertex shader (a uniform for the loop phase), never by rewriting thousands of points in step(): the script budget is about 1 ms a frame. Triangles: at most 150k for the whole scene (scene-check says how many, and where): segments by the size on the picture, a finger-thick rod needs 10 sides, a pebble 8 x 6. Draw calls: at most about 30: parts that never move apart and share a material are ONE mesh.

Nothing slow at load: no search or simulation in make() (over about 50 ms); store its result as numbers in <scene>-parts-data.js. The key picture, the one that says the word, is held at least 2 s.

# How to work (few, big steps: every step re-reads all before it)
Aim for 10 to 14 tool calls in all. Change files and run the next check in the SAME Bash call (a short python or sed edit, then scene-check), read the picture in the next.
1. Write both files completely in one go.
2. `node scripts/scene-check.mjs <scene>`: a picture sheet of the whole loop plus a few lines of numbers. Open the picture with Read and judge it hard, as the owner would: does it say the word? what is hidden, floating, cut, stiff, too small, ugly? does each hand touch its thing?
3. Fix everything you saw in ONE round of edits, check again. Usually 3 to 5 rounds. Options: `--at 2.3,2.5,2.7` other moments; `--zoom x,y,w` one spot close up (plan point of its middle and width in u); `--side` from the left, right and above.
4. When it is good: `node scripts/scene-check.mjs <scene> --final` (writes the draw calls into the catalog and runs the content tests). Fix what it names.
5. Commit: `git add -A && git -c user.name=scene -c user.email=scene@local commit -qm "<word>"`.
Final message, at most 80 words: what happens, loop length, what is still weak.
