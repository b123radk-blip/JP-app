> **Finish the build.** `src/effects/vignettes/q-shower3.js` is your scene from rounds 2-3 of task 093b (the girl under the shower head, as planned). Rounds 3-4 of 093b failed on a checker bug (the shower head's open rim counted the girl under it as inside it; round 4 then moved the water away from her). The check is fixed: keep her under the head and the water falling on her. Make the falling water clearly visible from the seat (bigger, brighter drops or streaks), then finish the plan.

> **Build from Qwen's own plan** (planning task 093-plan-abiru.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `shower-column` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['shower-column'](u * scale, opts)` gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 093: 浴びる "to dash over oneself; to take" (card w1547450), scene `q-shower3`

Card: w1547450
Model: basalt
Reviewer: local
Inspect: --loop 8

A new scene for the word 浴びる (あびる): water is dashed over a person. This plan is in words, with **goals** in
`plans/qwen/qplans/093-abiru/goals.json` and the checked blockout in `plans/qwen/qplans/093-abiru/layout.json`.
Read `plans/qwen/CHEATSHEET.md` first and use your tools (`check_goals`, `measure`, `try_value`). You write the code;
the plan gives the numbers.

## Ideas

1. **The shower drenching** (picked): a girl stands under a standing shower column; the water switches on and dashes
   down over her head; she flinches (cold!), then raises her arms, washes her hair and shakes her head. Actor: `gal2`.
   Cue: the water column falling from the head above onto her. Result: she is soaked — a puddle grows at her feet and
   she shivers. *instant 3, story 3, life 3, new 2 = 11.*
2. [no person] **The tipping bucket**: a red bucket on a high stone ledge tips over by itself and pours water onto a
   dog below; the dog jumps and circles in the spray, then shakes. Actor: `dog` (jump/run clips). Cue: the water falling
   from the ledge. Result: the dog is wet and dodging. *instant 2, story 2, life 3, new 3 = 10.*
3. **The little rain cloud**: a small cloud hovers over a boy; rain pours on him; he looks up, spreads his arms, gets
   rained on, jumps in a puddle. Actor: `guy2`. Cue: rain from the cloud. Result: soaked, puddle. *instant 2, story 2,
   life 2, new 2 = 8.*

Picked 1: the highest score, and the only one where the water is dashed over **a person's own head** — which is what
浴びる means (its example sentence, さっとシャワーを浴びた, "she grabbed a shower"). Idea 2's bucket tips with no cause
and reads as "the dog is wet", not as dashing water over oneself.

Payoff: 1.9 s: the cold water hits her and she flinches — shoulders up, a small hop, head tucking in — and stays
soaked (the puddle at her feet keeps growing, she keeps shivering till 2.5 s).

**Child test, one sentence:** water pours from a head above down over the girl, and she shivers and then washes her
hair — water is being dashed over herself; that is 浴びる.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) matches.

**Skills:** pose-a-person (the raised arms, the head shake, the flinch), animate-beats (the loop closes on itself),
read-from-the-seat (the eyes goal under the water).

## Code

- `src/effects/vignettes/q-shower3.js` is a stub: replace it with the scene `q-shower3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-shower3': VM(1, ...)`). Keep the description true; set the cost
  so the cost check passes (the column object 3 dc, the water pool 1, the puddle 1, the girl 6).
- Examples: `src/effects/vignettes/q-pour.js` (`grip`/`hold`), `plans/qwen/CHEATSHEET.md` (the scene file shape).
- Imports: `acts, timeline, bump, inOut, between, rand` from `./timeline.js`; `actor` from `./model-kit.js`;
  `many`, `burst`, `DROP` from `../pieces/kit-things.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from
  `../pieces/shape-kit.js`; `OBJECTS` from `../pieces/objects/index.js`; `ADULT`, `pop` from `./q-common.js`.
- Every frame, right after `a.pose('Idle', t)`: `a.alive(v, { loop, look, lookK })` — the girl breathes, shifts her
  weight and glances (the `looks` window 0.8 to 2.2 drives `look`/`lookK`); without it she stands frozen.

## The people, the fixture and the water (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` (0.9u): `actor('gal2', ADULT * u)` | feet at x 0.47, z 0.05, turned 30° (a little to the learner's right) |
| the shower column | `pipe` (`OBJECTS['shower-column'](u)`, the group `.name = 'pipe'`), a made object (objects.json) | base at x 1.14, z 0.05, turned −99° (its arm reaches over the girl toward −x); its head ends at **(0.55, 1.0, −0.04)**, facing straight down |
| the water | `water` (`water.name = 'water'`, `userData.flies = true`): one `many()` pool of 30 `DROP(0.05*u, 0x8fd4ff)` drops | a column from the head (~y 1.0) down to the floor at x 0.56, z −0.02, spread ±0.04 in x, ±0.02 in z; shown only 1.7 to 5.6 |
| the puddle | `puddle` (`puddle.name = 'puddle'`): one flat `solidProp` disc, light blue #5aa7c4, r 0.16, 0.018 tall | on the ground at x 0.5, z 0.02 (under where the water lands); grows 1.9 to 6.4, hidden from 6.4 |

- The girl's head tops out at about y 0.9; her hands reach at most y ≈ 0.83 (measured with kit_try), so **she never
  touches the shower head** (its head is at y ≈ 1.0) — the column stands for her, and the water dashes over her head
  from above. The water column lands on her crown and runs down her back; it is a `many()` pool, so drops passing
  through her are not faults and she is never "carrying" it.
- The water column (x 0.56) falls just behind her face from the learner's seat, so her eyes stay clear (the `sees`
  goal measures 78% under the water). If `sees` still fails, move the column 0.03 back (z −0.05) — never shrink her.
- The water falls into the puddle by design (water dashed over her pools at her feet). `flies` only skips the floating
  check; the pool is not a body, so drops reaching the puddle are not PASSES INTO faults (plan-check: no faults).
- `mesh.name` for every goal name: `pipe`, `water`, `puddle` (the girl is the model `gal2`).

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 0.8: `Idle`, dry, standing under the head. She is alive (breath, weight shift).
- 0.8 to 1.6: **the anticipation**: she looks up at the head (`looks` window 0.8 to 2.2) and raises both hands toward
  it: `handTo('R', W(0.36, 0.8, 0.09), k)`, `handTo('L', W(0.6, 0.8, 0.1), k)` with
  `k = inOut(v, 0.8, 0.4, 3.1, 0.4)` (up by 1.2, held, down from 3.5).
- 1.6: **the water switches on**: `pop(burst(u, { s: 0.05, color: 0x9ad8ff }), ...)` at the head (0.573, 1.05, −0.02),
  gone by 1.9; from 1.7 the `water` pool shows: every frame each drop i falls from y 1.05 to y 0.02 on a 0.55 s cycle,
  phase `rand(i, 1)`, fixed x/z jitter, scale 0.9; the pool group scales to 0 outside 1.7 to 5.6.
- 1.9 to 2.5: **the payoff — the cold**: the flinch. `const sh = bump(v, 1.9, 0.6)`: the group rises
  `0.025 * u * sh` (a small hop), `a.turn('Chest', 0.12 * sh, 0, 0)`, shoulders hunch, head tucks (a.turn('Head', 0.1*sh)).
  Her hands stay up. This is 0.1–0.6 s after the water lands on her (1.75) and it holds 0.6 s.
- 2.6 to 3.5: **she relaxes and enjoys it**: arms wider over her head, head tips back a little
  (`a.turn('Head', -0.15 * k2, 0, 0)`, `k2 = inOut(v, 2.6, 0.4, 3.1, 0.4)`), one happy bounce
  (`bump(v, 2.9, 0.4) * 0.012 * u`).
- 3.5 to 4.7: **she washes her hair**: both hands to the sides of her head: `handTo('R', W(0.42, 0.72, 0), k3)`,
  `handTo('L', W(0.59, 0.72, 0), k3)`, `k3 = inOut(v, 3.5, 0.4, 4.3, 0.4)`, elbows out, small scrub circles
  (±0.01u on each hand).
- 4.7 to 5.2: **she shakes her head**: `a.turn('Head', 0, 0.3 * Math.sin((v - 4.7) * 12) * w, 0)` with
  `w = inOut(v, 4.7, 0.1, 5.0, 0.2)` (two shakes); a few drops fly off (`burst(u, { s: 0.03 })` at her head, 4.9).
- 5.2 to 5.6: **the water switches off**: the `water` pool scales to 0 by 5.6; her hands come down
  (the reach window ended at 4.7, they ease back to the clip).
- 5.6 to 6.0: one last shiver (the cold stays): `bump(v, 5.6, 0.4) * 0.012 * u` hop.
- 6.0 to 6.6: she wrings her hair dry: hands at her head sides again (short `handTo` up/down), then a small smile-shrug.
- 6.6 to 8.0: `Idle` again, standing in the puddle as it shrinks away (hidden from 6.4); the loop ends where it started.

Every moved thing is back at its t = 0 place and pose by 8.0: hands down, water off, puddle gone, head level.

## Goals

Every requirement is a number in `plans/qwen/qplans/093-abiru/goals.json`; after every change run `check_goals`
(card w1547450, goals that file, loop 8). There are 11 goals: the girl and the kanji are seen and the girl shows big;
the shower column shows; her eyes show under the falling water; she glances at the shower before the water comes; her
hands rise to meet the water; she flinches when the cold hits; nothing passes through the girl; and the two probes ask
the picture questions (what is above her — the shower head; what changes from picture 1 to picture 3 — the water starts
pouring on her). Two goals were dropped as unmeasurable at the blockout stage: "the water shows big" (the `many()`
instanced pool measures 0% as big as the kanji, so a `big` goal on it can never pass) and "the puddle rests on the
ground" (the `rests` check reads gal2's body as the puddle's support, so it names the girl, not the ground). The
builder can still verify both by eye. Never edit the goals file.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/093-abiru/plan.md` — 0 errors before you build.
- After the build: `node --check`, `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-shower3$"`
  (must say 0 cost mismatches), then the README's motion/orbit/inspect order with `--goals
  plans/qwen/qplans/093-abiru/goals.json --loop 8 --times 0.5,1.8,2.2,3.0,4.1,5.0,6.2`.
- Ask of the render: would a child see water dashed over herself and a girl shivering?

## Commit

`浴びる: she douses herself under the shower and shivers (plan 093)`, then the report as the README says.
