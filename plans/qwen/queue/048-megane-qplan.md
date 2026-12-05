# Plan 045: 眼鏡 "glasses; eyeglasses" (word card w1577670), new scene `q-glasses-qp`

> **Plan test (build 048-megane-qplan):** this plan was written by Qwen 4 itself (task 045, then fixed after Opus's plan review), not by Opus. Build it exactly as written. The scene is `q-glasses-qp` (a stub now); the card points at it on this branch. Do not look at `q-glasses.js` or any earlier plan, report or loop record for this card.

Card: w1577670
Model: qwen4
Reviewer: local
Inspect: --loop 8

A new word card, and a card about **one small thing on a face**: round spectacles. This plan is in words, with **goals**
in `plans/qwen/goals/048-megane-qplan.json` and the checked blockout in `plans/qwen/qplans/045-megane/layout.json`.
Read `plans/qwen/CHEATSHEET.md` first (above all "People" and "Props") and the three skills its `Skills:` line names;
use your tools (`check_goals`, `measure`, `try_value`, `motion`, `seat`). You write the code; the plan gives the numbers,
and every reach and every position below has already been made against the real `grandpa` model with
`node scripts/plan-check.mjs w1577670 plans/qwen/qplans/045-megane/layout.json --goals plans/qwen/goals/048-megane-qplan.json`
(6 of the goals it can check all PASS; the other 8 are motion and seat goals, which only the built scene can answer).

**The idea a child should get:** an old man stands beside the big 眼鏡. At first he holds his round spectacles in both
hands in front of his chest and squints at the writing — the kanji wobbles, as if he cannot make it out. He raises the
spectacles in front of his face (two round rings, turned to you), then puts them **on**: the lenses right over his eyes,
the arms back to his ears. At once the kanji goes still and the lenses flash. He turns to look at it — now he can see it.
Then he takes them off again and holds them at his chest, and the writing starts to wobble: that is the loop. The thing
everyone cares about is the glasses: the two rings on his face.

## Code

- `src/effects/vignettes/q-glasses-qp.js` is a stub: replace it with the scene `q-glasses-qp`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card already
  uses it (`"vignette": { "type": "q-glasses-qp" }`), so nothing else in `content/` changes.
- Its catalog line in `src/effects/vcat-qw.js` is already there; **rewrite its description** to the scene you built and
  set the cost so `node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"` says `0 cost mismatches`. It builds to
  about `pdc('grandpa') + 6` (grandpa, three glasses meshes, two glint bursts): start there and let the cost check tell
  you the number.
- Imports you will need (all exist): `THREE`; `{ acts, timeline, bump, inOut }` from `./timeline.js`; `{ between }` from
  `./helpers.js`; `{ clamp01, smooth }` from `../pieces/util.js`; `{ actor }` from `./model-kit.js`; `{ ADULT, pop }` from
  `./q-common.js`; `{ G, mesh, solid, merge }` from `../pieces/shape-kit.js`; `{ burst }` from `../pieces/kit-things.js`.
- Examples: `src/effects/vignettes/q-pour.js` (`grip` + `hold`; **this plan uses `grip` only** — see *His hands* below),
  `src/effects/vignettes/q-try-hats.js` (a thing fitted to the head's measured shape, worn every frame).

Skills: wear-on-head-or-face, hold-a-prop, animate-beats. (No `Verb:` line: this is not one of the verb templates.)

## The person and the prop (lengths in u: x from the kanji's right edge, y up from the ground, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| grandpa | `actor('grandpa', ADULT * u)` — 0.9u tall | feet at x **0.45**, y 0, z **0.05**, facing the learner (`rotation.y = 0`); he never walks |
| the glasses | a `THREE.Group` named **`glasses`**, pivot at the middle between the two lenses | in his hands, then on his face; every number below is the pivot |

Measured on the real model at that place (`plan-check` / `measure`, all in u): he is 0.32 wide, 0.93 tall, 0.29 deep;
hips 0.24, chest 0.38, shoulders 0.458, the head bone 0.533, the top of his head 0.93; **his arm is only 0.24 long** (a
hand reaches up to about y 0.70, so nothing in this plan is farther than that from a shoulder — every reach below is 0.19
to 0.22). His shoulders are at (0.383, 0.458, −0.008) right and (0.550, 0.458, −0.009) left; the middle of his painted
eyes is at **(0.468, 0.632, 0.102)**; `grandpa.shape().eyes` in heights is `apart 0.158`, `half 0.142`, `z 0.142`,
`top 0.436`, and the head's radius at eye height is 0.16 heights (0.144u).

### The glasses (size them from his eyes, never by eye)

- `const gu = ADULT * u, e = grandpa.shape().eyes;` heights × `gu` are world units.
- **Two lens rings**, each `G.torus(0.05 * gu, 0.013 * gu)`, standing in the x-y plane (no rotation: they face the
  learner), centres at **x ±0.071u** from the pivot (`e.apart / 2 * gu` = 0.079 heights), y 0, z 0. The wire is fat on
  purpose: grandpa renders at only about 31% of the kanji's size on the learner's picture, where a `0.007 * gu` tube
  would be about 2 px and the rings would not read as spectacles (the `big` goal is ≥ 5 for this reason). The two rings
  must not touch: their inner edges are at ±0.014u, so there is 0.028u of air between them and `apart` still holds.
- Name the two rings **`lensL`** (the one at −x, over his right eye, the side toward the kanji) and **`lensR`** (+x).
  They are separate meshes, not one merged prop, so the `apart` goal can find them.
- **No panes.** Leave the lenses empty: a see-through disc dims his eyes and the `sees` goal (plan 034 lost 40% to a pane).
- **Frame**: one more mesh named `frame`, colour `#20242c`, **one mesh, not three**: `G.poly` tubes of radius
  `0.011 * gu` — a bridge across the nose joining the two rings' inner edges, and two temples from the rings' outer edges
  at **x ±0.128u** (`e.half * gu`) running back and slightly up to about **(±0.15u, +0.015u, −0.13u)** in the glasses'
  own frame — that is at his ears (`grandpa.at('earR')` / `at('earL')`); check with `measure` that the temple ends land
  near the ears and pull them in if not. Dark wire on his light face reads at a glance; the kanji's backdrop is `sky:day`.
  `G.poly` takes `[x, y, z]` points, so the temples' back ends really do go back in z.
- **Merge the three frame tubes into that one mesh** with `merge` from `shape-kit.js`:
  `const frame = mesh(merge([bridge, templeL, templeR]), solid(0x20242c, 0.25))`, then `frame.name = 'frame'` and
  `glasses.add(frame)`. The rings stay separate (`group.add(lensL)`, `group.add(lensR)`, each `mesh(G.torus(...),
  solid(...))`): `glasses.name = 'glasses'`, `lensL.name = 'lensL'`, `lensR.name = 'lensR'`.

### The three places the glasses go (the pivot; every beat below moves between them)

| where | how it is placed | pivot (x, y, z) |
|---|---|---|
| at his chest, in his hands (t 0 and t 8) | placed directly: the lerp's chest end, identity quaternion | **(0.441, 0.42, 0.17)** |
| just in front of his face (t 2.2 and t 5.6) | `grandpa.onEyes(glasses, group, { out: 0.22 })` | (0.441, 0.627, 0.318) |
| worn, on his nose (t 2.9 to t 5.0) | `grandpa.onEyes(glasses, group, { out: 0 })` | (0.441, 0.627, 0.12) |

`onEyes` is the only way to place them on his face (the middle of the eyes, turned with the head, `out` heights in front
of the face). Its `out` is what carries the last half of the motion, so the whole path is one continuous curve:
**`const out = 0.22 * (1 - T.on + T.off)`** — 0.22 at his chest, 0 on his nose, back to 0.22, with no jump anywhere.

### His hands

The glasses are held by their two ends, the frame's outer edges, **0.128u from the pivot on either side** (with the rings
above, that is exactly each ring's outer edge: 0.071 + 0.05·`gu` + 0.013·`gu` ≈ 0.128u). **Never `grandpa.hold` in this
scene**: `hold` copies the palm point into `prop.position`, so calling it for a second hand drags the glasses' pivot
(their middle) into that hand, overwrites the lerp and jumps them off-centre. **The hands follow the glasses, never the
other way round.** Every frame, after `pose` and the head moves: place the glasses with
`grandpa.onEyes(glasses, group, { out: 0.22 })` and copy the result — position and quaternion — into a scratch pose
**F**; then set `glasses.position` / `glasses.quaternion` yourself, to the lerp / slerp of the chest pivot — (0.441,
0.42, 0.17), identity quaternion — and `F` by `T.up` on the way up and by `1 - T.down` on the way down (between 2.2 and
5.6 the `onEyes` call with `out`, below, drives them instead). Only after the glasses are placed, while `hk > 0`, bring
the hands: `grandpa.grip(side, end, toward, 0.01 * u, hk)` on each end, `end = glasses.localToWorld(v.set(±0.128 * u,
0, 0))` (the glasses' own matrix, so the hands follow the glasses), `toward` from the hand to the frame. Both hands:
`'R'` on the −x end, `'L'` on the +x end. The glasses rest **against the palm, never inside the fist** (skill
`hold-a-prop`).

## Timing (loop 8 s; nothing moves while the strokes draw: `const v = A.u < 0 ? 0 : A.v`)

The beats, one line each (`timeline` eases every one 0 → 1; the ends meet the start):

```js
const T = timeline(v, { up: [1.4, 0.8, 'out'], on: [2.2, 0.7], off: [5.0, 0.6], down: [5.6, 0.7] });
const out = 0.22 * (1 - T.on + T.off);                          // onEyes' out: 0.22 at his chest, 0 on his nose
const clear = inOut(v, 2.9, 0.4, 6.3, 0.4);                     // 1 while the glasses are on: the kanji is steady
const hk = smooth(clamp01(1 - between(v, 3.0, 3.5) + between(v, 4.6, 5.0)));   // his grip: 1, off 3.0-3.5, back 4.6-5.0
const look = clamp01(1 - between(v, 1.5, 1.8) + between(v, 3.7, 4.0) - between(v, 4.45, 4.6) + between(v, 6.3, 6.7));
const nod = inOut(v, 4.0, 0.15, 4.15, 0.15);                    // one nod, while he faces the kanji
```

`look` is 1 = looking at the kanji, 0 = at you: 1 at t 0, down to 0 by 1.8 (he faces you for the lift), up to 1 by 4.0
(he turns to the kanji and nods **while wearing the glasses**, so `onEyes` carries them with the head), back to 0 by
4.6 (**before** his hands come back at 4.6–5.0, so the glasses come off squared to you), and up to 1 again by 6.7 — 1 at
t 8 as at t 0, so the loop closes. `onEyes` follows the head: with the old `look` (still 1 through the whole off beat)
the glasses would come off turned about 17° away from the learner.

- **0 to 1.4 — he cannot see it.** Both `Idle`. He holds the glasses at his chest, lenses toward you, and turns his head
  toward the kanji: `grandpa.turn('Head', 0.12 * look, -0.3 * look, 0)` (−y turns his face toward −x, where the kanji
  is; +x tips it forward, so he leans in a little to peer). The kanji wobbles:
  `stage.glyph.rotation.z = 0.055 * (1 - clear) * Math.sin(Math.PI * v / 2)` (two slow swings per loop; it is 0 at both
  ends of the loop, so nothing snaps at the wrap; keep the recipe's motion `none`).
- **1.4 to 2.2 — up.** He raises them: while `hk` is 1, place the glasses **directly** at `lerp(chest, F, T.up)` — from
  the chest pivot (0.441, 0.42, 0.17), identity quaternion, to `F`, the `onEyes(0.22)` pose (0.441, 0.627, 0.318) —
  slerping the quaternion by the same `T.up`; the hands only `grip` the ends and follow the glasses. His head comes back
  to face you (`look` eases to 0 over 1.5–1.8). This is the moment the learner sees two round rings: keep them turned to you.
- **2.2 to 2.9 — on.** From here the glasses are placed by `grandpa.onEyes(glasses, group, { out })`, every frame,
  **after** `pose` and after any head move. `out` eases 0.22 → 0, so they slide from in front of his face onto his nose
  and the arms go back to his ears. Both hands stay on the ends and follow them (`hk` is still 1).
- **2.9 to 3.5 — he lets go.** `hk` eases to 0 and his hands drop to his sides (the clip's own pose); the glasses stay
  on his face (`onEyes` every frame). The kanji stops wobbling (`clear` rises 2.9–3.3).
- **3.0 to 3.6 — the flash.** Two `burst(u, { s: 0.035, color: 0xffffff })` (kit-things; its `s` scales the star by
  `s * u`, so this is about 0.035u across — `burst(0.04 * u)` would come out at 0.2 · 0.04u ≈ 0.008u and would not show;
  it is `flies`, so not a fault) popped with `pop(b, bump(v, 3.1, 0.5), x, y, z)` at the **upper-outer rim of each ring**,
  not at the lens centres (a flash there would cover his eyes inside the `sees` window 3.0–3.7): the point is
  `group.worldToLocal(glasses.localToWorld(v.set(±0.10 * u, 0.035 * u, 0.015 * u)))`, −x for `lensL`, +x for `lensR`.
- **3.6 to 4.5 — he sees it.** He turns his head back to the kanji (`look` rises 3.7–4.0) and nods once, pleased,
  **while still facing the kanji**: `grandpa.turn('Head', 0.25 * nod)` (about 14°; `nod` rises 4.0–4.15 and is back down
  by 4.3 — done before his hands move at 4.6, so nothing overlaps). **Do not use `grandpa.nod`**: it is
  `turn('Head', 0.28 * k * max(0, sin(7t)))`, and with `t = v` from 4.0 `7v` is already past 28 rad, so the sine is
  negative and the dip would be invisible (about 0.003 rad). He turns back to the learner before the off beat:
  `look` falls 4.45–4.6, so the glasses are worn and squared to you through 4.6–5.6. The kanji stands still.
- **4.6 to 5.0 — hands back.** His hands come back to the ends (`hk` rises 4.6–5.0) while the glasses stay **on** his
  nose (`out` is still 0 until 5.0): the grip is complete before they move off, so nothing floats free of a hand.
- **5.0 to 5.6 — off.** `out` eases 0 → 0.22 (`T.off`): the glasses come off his face and stand in front of it, turned
  to you, both hands still on the ends and following them.
- **5.6 to 6.3 — down.** The glasses go back down, placed **directly** at `lerp(F, chest, T.down)` — the up beat's lerp
  read backwards: from (0.441, 0.627, 0.318) to (0.441, 0.42, 0.17), quaternion slerped the same way; the hands only
  `grip` the ends. The kanji starts to wobble again (`clear` falls 6.3–6.7).
- **6.3 to 8 — back to the start.** `Idle`, the glasses in both hands at his chest, his head turned to the kanji
  (`look` is 1 at 8 as it is at 0), the kanji wobbling. The loop ends where it began.

Order inside `step` every frame: `grandpa.pose('Idle', t)` **first**, then the head — `turn('Head', 0.12 * look,
-0.3 * look, 0)` and then `turn('Head', 0.25 * nod)`, in that order — then the
glasses — `onEyes(0.22)` copied into `F`, then the lerp or the `onEyes(out)` drive, which read the head's new pose —
then the grips (they read the glasses' new matrix, so the hands follow the glasses), and last the glyph's wobble.

## Goals and checks

`plans/qwen/goals/048-megane-qplan.json` holds all 14. What each one is for:

- `visible` grandpa 80 and the kanji 95: the word and the man both stay in the learner's picture.
- `offset` glasses from `grandpa chest` at t 0–1.3: he really holds them out in front of his chest at the start.
- `big` glasses ≥ 5 while he holds them in front of his face (grandpa renders at about 31% of the kanji, so the fatter
  rings of the glasses section are what makes them read): the glasses are not a speck.
- `point` glasses `near` `grandpa eyes` ≤ 0.09 while worn: the lenses are over his eyes. It measures the whole prop's box
  centre, and the temples reach back toward his ears, so it is a coarse check — the exact one is the `sees` goal.
- `clear` grandpa (the glasses on his face are excepted): no hand sinks into his body.
- `touches` glasses by his right hand at 0.2–2.9 and 5.1–6.3, and by his left hand at 0.2–2.9, within 0.02: the hands
  really hold them (skin to surface, not the fist near the box).
- `sees` `grandpa eyes` ≥ 60 at 3.0–3.7 (a bare face shows about 80%): his eyes really show **through** the two rings.
  It is also the check that the fatter rings of the glasses section do not hide his eyes: if it FAILs the rings overlap
  or are too thick — move the centres out to ±0.071u or thin the wire; never shrink the head.
- `apart` `lensL` `lensR` ≥ 2: two lenses, not one black blob over his face.
- motion: `moves` glasses up ≥ 0.15 (1.4–2.2) and down ≥ 0.15 (5.6–6.3), and `still` glasses ≤ 0.05 (3.0–3.6): the
  glasses travel, and then sit on his face without drifting while he looks at you.

Run after every change: `check_goals` with card w1577670, goals `plans/qwen/goals/048-megane-qplan.json`, loop 8.
Then the README's checks: `node --check` on the files you changed, `npm test`,
`node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"`, then
`node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/048-megane-qplan.json --loop 8 --times 0.5,1.8,2.6,3.2,3.9,5,6.6 --out plans/qwen/renders/045-megane`
and `node scripts/orbit.mjs w1577670 --times 0.5,2.6,3.4,5 --out plans/qwen/renders/045-megane.jpg`.
Look at `seat.jpg` / the learner's view and ask: **at a glance, is that a pair of glasses on his face?**

Two things no tool can check, so look at them yourself: the wobble of the kanji (motion tracks the scene's props, not the
glyph) and whether the glasses read as spectacles rather than a dark patch (open `held.jpg`).

**Known blockout faults (they are not yours to fix, and inspect will not report them once built):** the blockout's
glasses are one solid box, so `grandpa PASSES INTO glasses` near `FistR`/`FistL` while he holds them (the blockout's hand
reaches the box's middle; yours grips the ends) and near `Head` while they are on (a solid box over his face). The built
glasses are three thin wires with air between them. The same box is why plan-check measures `grandpa` at 79% visible at
t+5.75, one percent under the ≥ 80 `visible` goal: 5.6–5.75 the box is still in front of his face on its way down.
Three wires do not hide a fifth of him, so this one is the blockout's, not the scene's — but measure it in the built
scene and say so if the real wires do cost him that much.

## Commit

`眼鏡: an old man puts his round spectacles on and the wobbly kanji goes still (plan 045)`, then the report as the README says.