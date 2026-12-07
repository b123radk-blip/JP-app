> **Build from Qwen's own plan** (planning task 130-plan-migaku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `shoe3`, `polish-cloth` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['shoe3'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 130: 磨く "to polish; to shine" (card w1523940), new scene `q-polish3`

Card: w1523940
Wait: 130b-migaku-build-obj-polish-cloth.md
Model: basalt
Reviewer: local
Inspect: --loop 7

A word card (磨く, kana-only: 磨 is drawn in the word's look, く is ivory). This plan is in words, with **goals** in
`plans/qwen/qplans/130-migaku/goals.json` and the checked blockout in `plans/qwen/qplans/130-migaku/layout.json`.
Read `plans/qwen/CHEATSHEET.md` first. The scene plays on the word itself and just to its right.

**The idea a child should get:** a woman holds one brown shoe up at her waist and rubs its top with a soft cloth,
back and forth, back and forth. When she finishes, the shoe shines: a bright streak lands on it and gold sparkles pop
over it, and she lifts the shiny shoe up to show it off, proud of her work. The things everyone cares about are the
shoe and the cloth on it: 磨く is rubbing something until it shines.

## Ideas
1. A woman holds a shoe up and rubs its top with a soft cloth back and forth; when she finishes, a white shine streak and gold sparkles pop over it and she lifts the shiny shoe to show it off. Scores: instant 3, story 2, life 3, new 1, sense 3 = 12
2. [no person] a dusty brown shoe rests on an entry step; a warm sunbeam sweeps across it and it turns glossy, gold sparkles popping one by one where the light passes. Scores: instant 2, story 2, life 2, new 3, sense 2 = 11
3. a shoe-shine boy at a stand buffs a customer's shoe with a brush until it gleams, and the customer gives a thumbs-up. Scores: instant 2, story 2, life 2, new 2, sense 2 = 10

**Pick: idea 1**

Payoff: 4.4 s: the last stroke finishes and a white shine streak pops on the shoe with gold sparkles over it
(4.45-4.6 s); she tilts the shoe up to show it off (5.1-5.5 s) and the sparkles stay visible until 6.2 s.

Child test, one sentence: the cloth really rubs the shoe and the shoe really shines afterwards — what is on screen IS
the meaning.

Skills: act-it-out, hold-a-prop, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-polish3.js` is a stub: replace it with the scene `q-polish3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-polish3': VM(...)`). Keep the description; set the cost and the
  models (`['gal2', 'shoe3']`) so the cost check passes.
- Imports line: `acts, timeline, bump, inOut, between` from `./timeline.js`; `actor` from `./model-kit.js`;
  `ADULT` from `./q-common.js`; `pop` from `./q-common.js`; `solidProp` from `../pieces/kit-rig.js`;
  `stars` from `../pieces/kit-things.js`;
  `OBJECTS` from `../pieces/objects/index.js`.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height (0.9u) | feet at x 0.52, z 0.05, facing the learner; she bows a little (0.18) over her work from 1.1 to 4.0 |
| the shoe | `shoe` — the library object `shoe3` at 0.9 scale (see objects.json `scaleWhy`) | its keys place its **bottom** (library objects rest on their origin): held at (0.75, 0.44, 0.16), so its top face is at y 0.559, toe +x; 0.29 x 0.11 x 0.11 |
| the cloth | `cloth` — the library object `polish-cloth` at 0.9 scale | held in her right hand, draped over the shoe's **front-top edge** (y 0.55, z 0.245) while it rubs; it stays there in the show |
| the shine | `shine` — one thin white box 0.11 x 0.012 x 0.035 | flat at (0.7, 0.565, 0.17) on the shoe's top face; rides the tilt at (0.75, 0.54, 0.23) pitch 35; pops 4.35, gone by 6.0 |
| the sparkles | `sparkle` — three small gold stars from `stars(u)` (0.06 u), `userData.flies = true` | pop over the shoe at 4.45-4.6 (y 0.72 flat, 0.70 tilted), gone by 6.2 |

- The shoe rests against the palm from **below its sole**: `a.grip('L', <shoe's live bottom middle>, toward, r, k)`
  with the palm under the sole (`toward` points up into the shoe, r 0.04u), then `a.hold(shoe, 'L', group, 0.04)`.
  The layout's left-hand reaches all aim at (0.64, 0.385, 0.12): the fist's crown sits just under the sole
  (0.44), so the contact is 0.01 u of skin-to-sole — a hold, never a fist inside the shoe.
- The cloth rides in her right hand: `a.grip('R', <cloth's live middle>, toward, r, k)` from the shoe's front side
  (palm facing the cloth, r 0.015u), then `a.hold(cloth, 'R', group, 0.015)`. Its middle is the live keyed point
  below, never a fixed point while it rubs.

## Timing (loop 7 s; the strokes draw until then, `v` is seconds into the loop)

- Every frame, right after `who.pose('Idle', t)`: `who.alive(v, { loop: 7, look: <the shoe's top point>, lookK })`
  (her glances follow the shoe; nobody stands frozen).
- 0 to 1.2: `Idle`, breathing and a weight shift (`a.alive`); her left hand already holds the shoe under its sole,
  her right hand brings the cloth (already at its rubbing place, x 0.60) up to it by 1.2. She looks at the shoe the
  whole time she works.
- 1.2 to 3.9: **the rubbing**: three strokes across the shoe's top edge, each 0.08u, the cloth sliding on the
  surface: x 0.60 -> 0.68 by 1.65, back to 0.60 by 2.1; out by 2.55; back by 3.0; out by 3.45; back to 0.60 by 3.9.
  y stays 0.55 and z 0.245 (the front-top edge; the cross keys only move in x). Her body bows 0.18 into the work,
  right hand with the cloth, left hand steady under the sole.
- 3.9 to 4.3: the last stroke finishes; the cloth rests on the shoe, both hands still.
- 4.35 to 4.6: **the payoff**: the white `shine` pops on the shoe's top (`pop(shine, k, ...)` up over 0.1 s) and
  three `sparkle` stars pop over it (4.45-4.6), then twinkle in place (a slow `alive`-style bob, all under 0.02u).
- 4.5 to 5.0: she lifts and tips the shoe to show it: pitch 0 -> 35 eases in over 5.1-5.5 while the shoe's keys ride
  up slightly (bottom y 0.44 -> 0.46); the tilted top centre is (0.75, 0.537, 0.228), so the shine rides it and the
  cross stays on the front-top edge (y 0.55, z 0.24); the sparkles ride at (0.75, 0.70, 0.28).
- 5.1 to 5.9: she holds it up, tipped toward the learner, and looks at it (`alive` look at the shoe); held to 5.9.
- 5.9 to 6.5: the shoe comes back down (bottom y 0.44, pitch 0); the sparkles shrink away by 6.2, the shine by 6.0.
- 6.5 to 7.0: the shoe is back at (0.75, 0.44, 0.16) and her left hand keeps holding it under the sole all loop (its
  reaches cover 0 to 7, chained at 4.4 and 6.0, so the hand is on the shoe from the first frame and at the last); her
  right hand eases back from the cross by 6.9 (the cross rests on the shoe), `Idle`, so the loop ends exactly where
  it started.

Every moved thing is back at its t = 0 place by 7.0; the sparkles and the shine shrink to nothing before the loop ends.

## Goals and checks

- `plans/qwen/qplans/130-migaku/goals.json` — 20 goals, all named here: the shoe reads big; she is not hidden; the
  shoe and cloth are seen and apart; both hands touch their thing (skin-to-surface, the only contact that counts);
  `moves` for her, the cloth and the shoe (they move where the plan says); `still` for both hands outside the rubbing
  and the show; the point-near (cloth at the shoe); `looks` (she watches the show — window 4.9-5.5, inside the gaze
  plateau); `turns` (the shoe tips); `faces` (its shiny top turns to the learner in the show); `clear` (nothing
  passes through her); plus the two picture questions.
- Two picture questions (`scripts/probe.mjs`, the `t` a strip for each) guard what the goals cannot measure, per
  `plans/qwen/README.md` ("a probe goal, not prose"):
  1. `what she holds` at t+2.2 (mid-rub): is the thing under the cloth a **shoe** (a foot's shoe), or a sock / a
     book / a ball? Answer: a shoe. A viewer must be able to name the object she is working on.
  2. `the payoff` over the strip t+2.2, t+4.6, t+5.4: **what changed** between rubbing and the end — the shoe became
     shiny with sparkles (polished), or it broke / got dirty / was eaten? Answer: it became shiny — sparkles on the
     lifted shoe. This is the whole point of 磨く and the hardest thing for a still frame to show.
- Checks run on the layout, all passing (one tuning round left the fist inside the shoe and the forearm grazing it;
  fixed by the front-top-edge cross and the lower fist):
  - reaches: left hand 0.2u from the shoulder (arm 0.28u), right hand to the cross 0.28u — all OK, no TOO FAR;
  - the stroke legs 0.60 -> 0.68 -> ... -> 0.60, 0.45 s each, 0.15 s holds (goal `0.06..0.09`, three round trips,
    back where it started); the cross keeps its y and z (front-top edge, y 0.55, z 0.245) so the right forearm stays
    in front of the shoe — it droops below the shoe's top face and would graze it from behind (that exact fault,
    measured);
  - the tilt to show: pitch 0 -> 35 (ease) over 5.1-5.5, held to 5.9, back by 6.5; the shine and sparkle ride the
    tilt and are gone by 6.0 / 6.2, so the shoe ends dull again and the loop closes;
  - `plan_lint` on this plan: 0 errors, 0 warnings;
  - `plan_check` on the layout: 20 of 20 checkable goals PASS, no snaps, no faults over the whole loop (the two
    probes only run once built).
- Build note: `polish-cloth` is a new object (`objects.json`); the builder makes it with `solidProp` + the object
  parts kit before `a.hold`, and the shoe stays the library `shoe3` at 0.9 scale. Library objects rest on their
  origin, so a key's y is the **bottom face**: shoe keys bottom y 0.44 (top 0.559); the cross bottom y 0.55 drapes
  the front-top edge (its face against the shoe's front at z 0.215).

## Checks

- The layout checked: `node scripts/plan-check.mjs w1523940 plans/qwen/qplans/130-migaku/layout.json --goals
  plans/qwen/qplans/130-migaku/goals.json` — every goal that can be checked on the layout passes, no TOO FAR reach,
  no snap, no unexplained fault.
- After the build: `check_goals` with card w1523940, goals `plans/qwen/qplans/130-migaku/goals.json`, loop 7; the
  left hand is on the shoe from the first frame (its reach covers the whole loop); the right hand's goals start 0.4 s
  after its reach starts (from 1.2).
- The picture questions ask the model only about what is on screen: what she holds, and what changes from picture
  1 (rubbing) to picture 3 (the shoe lifted, shiny, with sparkles).

## Commit

`Qwen plans 磨く (task 130)`, then the report `plans/qwen/done/130-plan-migaku.md` as `Qwen report: 130-plan-migaku`.