> **Build from Qwen's own plan** (planning task 136-plan-neru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `bed` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['bed'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 136: 寝る "to sleep (lying down)" (card w1360010), new scene `q-sleep`

Card: w1360010
Model: basalt
Reviewer: local
Inspect: --loop 8

A new word card: 寝る (ねる), "to sleep (lying down)". This plan is in words, with **goals** in
`plans/qwen/qplans/136-neru/goals.json`, the checked blockout in `plans/qwen/qplans/136-neru/layout.json` and the
objects in `plans/qwen/qplans/136-neru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** night time. A man is already **lying in his bed** — on his side, head on the pillow,
facing the learner, slippers standing by the bed. He gives **one last big yawn** (hand to his mouth), settles, and
**Z letters pop up one by one above his head** and drift away as he falls asleep; he nuzzles deeper into the pillow
and lies still, breathing slowly. The thing everyone cares about is the man lying in the bed: that *is* 寝る.

## Ideas

1. A man already lying in his bed gives one last big yawn, settles down, and Z letters pop up one by one above his
   head and drift away while he nuzzles into the pillow and lies still breathing. Scores: instant 3, story 3, life 2,
   new 2, sense 3 = 13
2. [no person] A shiba on a cushion beside the bed sleeps head-down (its Idle_2_HeadLow clip), Z letters drift up
   above it and its breath makes the cushion rise. Scores: instant 3, story 1, life 2, new 2, sense 3 = 11
3. A mum waves goodnight at the foot of the child's bed while the child lies still; Z letters rise above the child.
   Scores: instant 2, story 3, life 3, new 2, sense 3 = 13

**Pick: idea 1**

Payoff: 1.6 s: the yawn is over and the first Z pops above his head; the Zs keep popping and drifting up to 6.9 s
while he nuzzles into the pillow and lies still breathing — the sleeping reads from 1.6 s on and stays on screen
through 6.9 s.

Child test, one sentence: what is on screen *is* the meaning — a man lying in a bed yawns once, then Z letters float
up from him as he falls asleep and does not move again.

Skills: pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-sleep.js` is a stub: replace it with the scene `q-sleep`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-sleep"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-sleep': VM(...)`): keep the type, list the model (`['guy2']`)
  and set the cost so `check-piece-costs` passes: the man is `pdc('guy2')`, the bed is the library object's own cost,
  the pillow and the two slippers are one draw call each, the three Z labels are text planes.
- Imports (every helper, with its file): `label`, `pop`, `ADULT` from `./q-common.js`; `bump`, `inOut` from
  `./timeline.js`; `actor` from `./model-kit.js`; `OBJECTS` from `../pieces/objects/index.js`; `solidProp` from
  `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`.
- **The bed is the library object, never your own:** `const bed = OBJECTS['bed'](u * 1); bed.name = 'bed';` once at
  setup (its `k` is 1: real size, 2 m long), in a Group positioned at `B.maxX + 0.72 * u`, floor, `0.02 * u`; the head
  of the bed is at −x, toward the kanji, and stays there. The object **already has its own white pillow slab** (x
  0.258 to 0.47, top y 0.162) and its **blue blanket** (from x 0.482 to the foot end, top y 0.135) — do not add your
  own pillow or blanket; the sleeper's head rests on the bed's pillow and his side on the blanket.
- **Lying down is a whole-group turn, like `q-bed.js`'s `bed()` helper:** `p.group.rotation.order = 'YXZ';
  p.group.rotation.set(0, 0, Math.PI / 2);` rolls him onto his side, head toward −x, **face toward the learner**;
  `p.group.position.set(B.maxX + 1.20 * u, B.minY + 0.30 * u, 0.02 * u)` puts his feet (the group origin) near the
  foot end: his body spans x 0.27 to 1.20 along the bed's axis, the crown clears the headboard (x 0.19 to 0.24) by
  0.03, his widest part rests 0.005 into the blanket's top (0.135) and his head rests on the bed's pillow (top 0.162).
  Do not fight the roll with bone turns.
- **Alive:** right after `p.pose('Idle', t)` every frame, `p.alive(v, { loop: 8, seed: 5 })` — slow breath and small
  shifts; nobody stands frozen and he never stares at the learner for 1.5 s. No `look` target: he is falling asleep.
- The yawn: `p.toMouth('R', bump(v, 0.5, 0.8))` — the hand rises to his mouth and comes back by itself; keep the hand
  **beside** his face, never over his eyes. The nuzzle: `p.turn('Head', 0, 0.35 * inOut(v, 4.3, 0.8, 5.7, 0.8))` —
  about 20° into the pillow and back; it is inside the 75° neck limit.
- The Z letters: `const zs = ['Z', 'z', 'Z', 'z'].map((c, i) => label(u, c, '#4a5ac0', 0.1 + 0.03 * i));` each named
  `z1`, `z2`, `z3`, `z4` (`zs[i].name = 'z' + (i + 1)`). Every frame:
  `const f = (v - 1.6 - i) / 2.3; const k = f > 0 && f < 1 && v < 7.0 ? Math.sin(Math.PI * f) : 0;`
  then `pop(zs[i], k, B.maxX + (0.30 + 0.03 * i + 0.10 * f) * u, B.minY + (0.62 + 0.45 * f) * u, 0.18 * u)`: each
  pops in, rises 0.45 u and drifts a little right, and shrinks to nothing before the loop ends (at t = 0 all four are
  at scale 0, so the loop closes). They pop at 1.6, 2.6, 3.6, 4.6 s and are each gone 2.3 s later (the last at 6.9).
  They are in the air on purpose: `zs[i].userData.flies = true` so the inspection does not fault them.
- The slippers are plain kit shapes: two small rose boxes 0.09 × 0.05 × 0.24 (#e06070, `slipper-l`, `slipper-r`)
  standing on the floor in front of the bed at x 0.88 and 1.01, z 0.42. Nothing else moves; the pillow and the
  blanket are the bed object's own.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | rolled onto his side (roll 90°), feet (group origin) at (1.20, 0.30, 0.02), head toward −x on the bed's own pillow, face toward the learner |
| the bed | `bed` — the library object `OBJECTS['bed'](u)`, real size (k 1), with its own white pillow and blue blanket | bottom middle at (0.72, 0, 0.02): it spans x 0.19 to 1.25, headboard at the −x end to y 0.292, base top 0.117, pillow top 0.162, blanket top 0.135 |
| the slippers | `slipper-l`, `slipper-r`, boxes 0.09 × 0.05 × 0.24, #e06070 | bottom middles at (0.88, 0, 0.42) and (1.01, 0, 0.42), on the floor in front of the bed |
| the Z letters | `z1`, `z2`, `z3`, `z4` (`label(u, 'Z'/'z'/'Z'/'z', '#4a5ac0', 0.1/0.13/0.16/0.19)`) | pop at (0.30, 0.62, 0.18) and rise 0.45 u while drifting +x 0.10, at 1.6 / 2.6 / 3.6 / 4.6 s, each gone 2.3 s later |

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0.0 to 0.5: **rest**: he lies on his side facing the learner, head on the bed's pillow, eyes open, breathing
  (alive). The Z letters are at scale 0. The slippers stand by the bed.
- 0.5 to 1.3: **the yawn**: `bump(v, 0.5, 0.8)` — his right hand rises to his mouth and back down; his head stays on
  the pillow.
- 1.3 to 1.8: his hand is back at his side; he settles.
- **1.6 (payoff, 0.3 s after the yawn ends): the first Z pops** above his head; `z2` at 2.6, `z3` at 3.6, `z4` at
  4.6. Each rises 0.45 u over 2.3 s and shrinks to nothing: `z1` gone by 3.9, `z2` by 4.9, `z3` by 5.9, `z4` by 6.9.
- 4.3 to 5.1: **the nuzzle in**: his head turns about 20° into the pillow (`inOut(v, 4.3, 0.8, 5.7, 0.8)`).
- 5.7 to 6.5: his head turns back to face the learner, exactly as at t = 0.
- 6.9 to 8.0: **rest**: he lies still, breathing slowly; every Z is gone; the slippers stand; the loop ends exactly
  where it started (all four Z letters are at scale 0 at t = 0 and t = 8).

## Goals and checks

- After every change: `check_goals` with card w1360010, goals `plans/qwen/qplans/136-neru/goals.json`, loop 8.
- The hand goal starts at 0.5 (the blockout's reach eases in over 0.4 s from the clip); the yawn's hand is at its
  mouth around 0.9 to 1.3.
- If "nothing passes through the man" FAILs, `measure` (`what: "guy2,bed"`) at the failing moment and move the body
  axis: his side rests **on** the blanket's top (0.135) and his head rests **on** the bed's pillow (top 0.162), never
  inside either, and the crown (x 0.27) stays clear of the headboard (x 0.19 to 0.24).
- If "his face shows to the learner" FAILs, the roll is wrong: `p.group.rotation.set(0, 0, Math.PI / 2)` must keep his
  face toward +z; do not add bone turns to fix it.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-sleep$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1360010 --goals plans/qwen/qplans/136-neru/goals.json --loop 8 --times 0.3,1.0,2.2,4.8,7.0
  --out plans/qwen/renders/136-neru`, then `node scripts/orbit.mjs w1360010 --times 1.0,2.2,4.8 --out
  plans/qwen/renders/136-neru.jpg`. Ask yourself: would a child see a man lying in a bed fall asleep?

## Lint notes

- looks: the only actor is the sleeper himself and he is falling asleep — he has nothing to look at and there is no
  watcher, so no `looks` goal; his `alive` breath and the nuzzle beat keep him from freezing, and the Z letters carry
  the mid-loop motion.

## Commit

`寝る: a man yawning in his bed falls asleep as Z letters rise (plan 136)`, then the report as the README says.