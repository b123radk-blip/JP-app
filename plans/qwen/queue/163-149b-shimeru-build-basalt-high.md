> **Build from Qwen's own plan** (planning task 149-plan-shimeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `desk`, `parcel` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['desk'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 149: 締める "to tie; to fasten" (card w1436570), new scene `q-tie-up`

> **Blind rerun (163-149b-shimeru-build-basalt-high):** the same plan as 149b-shimeru-build, to measure the builder kit (tag "high"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1436570
Wait: 149b-shimeru-build-obj-parcel.md
Model: basalt
Reviewer: local
Inspect: --loop 8.4

A new word card: 締める (しめる), "to tie; to fasten". This plan is in words, with **goals** in
`plans/qwen/qplans/149-shimeru/goals.json`, the checked blockout in `plans/qwen/qplans/149-shimeru/layout.json` and the
objects in `plans/qwen/qplans/149-shimeru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers. Every number here was measured on the blockout
with the real models (plan-check: all 22 layout-checkable goals PASS, no reach too far, no snap, no fault).

**The idea a child should get:** a woman stands beside a wooden desk with a cardboard parcel on it, wrapped with a red
ribbon whose knot sits on top near her end with two short tails. She bends over it and **grabs the two tails, one in
each hand, and pulls them apart — the knot cinches tighter**. She pulls twice more, then **one big last pull: the knot
squeezes down flat and tight, a little sparkle bursts on it**, she gives it **one testing tug** (it holds), and she
**nods, pleased**, watching the knot she has fastened. The thing everyone cares about is the red knot on the parcel
getting pulled tighter and tighter under her two hands: that *is* 締める.

## Ideas

1. A woman stands at a desk with a ribbon-wrapped parcel: she takes one tail in each hand and pulls them apart three
   times, the knot cinching tighter with every pull; on the big last pull the knot squeezes flat, a sparkle bursts on
   it, one testing tug holds it and she nods, pleased. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A big lace-up shoe on the ground ties its own laces: the lace ends cross, one loops round the other and
   a bow pulls itself tight with a small burst on the knot, the shoe wiggling happily with each pull, then the bow
   loosens away during the rest. Scores: instant 3, story 3, life 2, new 3, sense 2 = 13
3. A boy fastens the belt of his trousers: he threads the strap through the buckle, pushes it until it clicks and gives
   one testing tug, then nods. Scores: instant 2, story 2, life 2, new 1, sense 3 = 10

**Pick: idea 1**

Payoff: 3.3 s: the big last pull lands and the knot squeezes down flat and tight; **0.2 s later (3.5 s) a little
sparkle bursts on the knot** (gone by 4.2), at 4.4–4.8 s she gives it one testing tug that holds, and at 5.9–6.5 s she
nods at it — so the tying ends in a tug, a burst and a pleased nod; the tight knot stays on screen from 3.3 to 6.6 s.

Child test, one sentence: what is on screen *is* the meaning — a woman holds the two tails of a ribbon on a parcel and
pulls them apart, and the knot cinches tighter and tighter until it is fastened tight with a sparkle.

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-tie-up.js` is a stub: replace it with the scene `q-tie-up`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-tie-up"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-tie-up': VM(...)`): keep the type, list the models (`['gal2']`)
  and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the desk is the library object's own
  cost, the parcel is its budget (4), the sparkle is the burst's cost.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT`, `pop` from `./q-common.js`; `burst`
  from `../pieces/kit-things.js`; `inOut` from `./timeline.js`; `OBJECTS` from
  `../pieces/objects/index.js`.
- **The desk is the library object, never your own:** `const desk = OBJECTS['desk'](u * 1);` once at setup, in a group
  at `(B.maxX + 0.44 * u, B.minY, 0.20 * u)` turned `90°` about y (its long side along z), and it never moves again.
- **The parcel is the object, never your own:** `const parcel = OBJECTS['parcel'](u);` — staged size
  (0.29 × 0.20 × 0.24 in u, its objects.json entry). Put it in a Group (`parcelG`) at
  `(B.maxX + 0.45 * u, B.minY + 0.372 * u, 0.20 * u)` — it rests 0.01 u into the desk top (desk top is at
  `B.minY + 0.382 * u`) so there is no FLOATS fault — and it never moves again. Name it `parcelG.name = 'parcel';`
  and its parts keep the object's names: `knot`, `tailA` (toward +z), `tailB` toward −z).
- **The knot cinch, every frame:** one number `c` (0 loose, 1 tight) from v:
  `const c = 0.35 * inOut(v, 1.3, 0.4, 1.7, 0.4) + 0.25 * inOut(v, 2.1, 0.4, 2.5, 0.4) + inOut(v, 2.9, 0.4, 6.6, 1.2);`
  — each pull tightens it (0.35, then +0.25, then to 1.0; the testing tug does not move it — it is tight), it eases a
  little loose between pulls, and the last pull holds until 6.6 s, easing back to 0 by 7.8 s (the loop-closing
  convention: the ribbon relaxes while she stands). Then
  `const knot = parcelG.getObjectByName('knot'); knot.scale.set(1 + 0.25 * c, 1 - 0.35 * c, 1 + 0.25 * c);
  knot.position.y = knotY0 - 0.02 * c * u;` (`knotY0` the object's own rest height) — the knot flattens, widens and
  squeezes down as it cinches. The tails stay rigid; the hands slide along them (that is the pull).
- **The sparkle:** `const sp = burst(u, { s: 0.18 }); sp.name = 'sparkle'; sp.userData.flies = true;` at the knot
  (`B.maxX + 0.575 * u, B.minY + 0.62 * u, 0.20 * u`), shown with `pop(sp, k, ...)` where
  `k = inOut(v, 3.5, 0.15, 4.05, 0.15)` — it pops on 0.2 s after the last pull lands and is gone
  by 4.2 s (scale 0 outside, so the loop closes). No burst over her face at any time.
- **The woman:** `const p = actor('gal2', ADULT * u);` standing with her feet at `(B.maxX + 0.81 * u, B.minY,
  0.20 * u)`, turned to face the desk and the kanji: `p.group.rotation.y = -Math.PI / 2;` every frame.
  `p.pose('Idle', t)` first every frame, then `p.alive(v, { loop: 8.4, look: W(0.575, 0.575, 0.20), lookK: 1 })` —
  she breathes, shifts weight and **looks down at the parcel and her hands the whole loop** (the `looks` goal).
- **She bends to the parcel:** `p.bow(0.4 * inOut(v, 0.9, 0.4, 5.5, 0.4))` right after `alive` —
  she eases into the bend by 1.3 s, holds it through the three pulls and the testing tug, and straightens up by 5.9 s
  (plan-check measured every hand target inside her 0.28 arm with her standing, so the bend only helps).
- **The pulls:** her two hands never leave the tails from 1.3 to 5.2 s. Grip points on the tails at height
  `B.minY + 0.575 * u` and x `B.maxX + 0.575 * u` (the knot's x): her **right hand on `tailB`** (the −z tail) gripping
  at z `0.20 - 0.11`, her **left hand on `tailA`** (the +z tail) at z `0.20 + 0.11`. Every frame, the hand point is
  the grip point pushed along z by the pull amount `s(v)`: right hand `z = 0.09 - s`, left hand `z = 0.31 + s` (all in
  u), where the amount on the hands is `k = inOut(v, 0.9, 0.4, 5.2, 0.4)` (0 at rest, 1 on the tails) and
  `s = 0.04 * inOut(v, 1.3, 0.4, 1.7, 0.4) + 0.05 * inOut(v, 2.1, 0.4, 2.5, 0.4)
  + 0.06 * inOut(v, 2.9, 0.4, 3.3, 0.5) + 0.025 * inOut(v, 4.4, 0.4, 4.8, 0.4)`
  — three pulls of 0.04, 0.05 and 0.06 u, each 0.4 s out and back (the inOut's last number is the time back), the
  third one holding 0.5 s at its apex before coming back (the payoff pull), and one small 0.025 u testing tug at
  4.4 s (same direction as a pull — checking the knot holds). `p.handTo('R', W(...), k)` and `p.handTo('L', W(...), k)`
  every frame: the hands ride the pull out and back. Her hands stay **on** the tails (skin on the strips), never
  inside the box; at each apex the hand rides to its tail's tip (tailA to z 0.37, tailB to z 0.03).
- **The nod:** after she straightens, `p.turn('Head', 0.25 * inOut(v, 5.9, 0.3, 6.2, 0.3), 0, 0)` — she nods down at
  the tight knot (+x tips the head forward, ~0.25 rad ≈ 14°, about 2°/frame, no snap), back up by 6.5 s. (`a.nod`
  can come out ~0; use the turn.)
- Keep the recipe's motion `none` (the kanji stands still; the story is all in the hands and the knot).

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the desk | the library object `OBJECTS['desk'](u)` | bottom middle at (0.44, 0, 0.20), turned 90°: footprint x 0.281–0.599, z −0.091–0.491, top at y 0.382 |
| the parcel | `parcelG.name = 'parcel'` — the object `OBJECTS['parcel'](u)`, staged size (0.29 × 0.20 × 0.24) | bottom at (0.45, 0.372, 0.20) (0.01 into the desk top): box x 0.305–0.595, z 0.08–0.32, top at y 0.572; the knot on top at (0.575, ~0.595, 0.20) (the ribbon crossing sits 0.125 toward +x, near her end), the tails along z from the knot: `tailA` tip z 0.37, `tailB` tip z 0.03, at y ~0.576 |
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at (0.81, 0, 0.20), turned −90° (facing the desk and the kanji); her arm is 0.28; every hand target (x 0.575, y 0.575, z 0.03–0.37) is inside it (plan-check: 0.25–0.28 from her shoulders) |
| the sparkle | `sparkle` — `burst(u, { s: 0.18 })`, `userData.flies = true` | pops at (0.575, 0.62, 0.20) at 3.5 s, gone by 4.2 s |

## Timing (loop 8.4 s; nothing moves while the strokes draw)

The loop is 8.4 s because her Idle clip is 4.2 s: 8.4 is exactly two Idle cycles, so the clip pose at the loop's end
matches its start.

- 0.0 to 0.9: **rest**: she stands beside the desk turned to it, hands at her sides, looking down at the parcel
  (alive: breath, weight shift). The knot is loose (c 0), no sparkle.
- 0.9 to 1.3: she eases into her bend and both hands reach the tails (right on `tailB` at z 0.09, left on `tailA` at
  z 0.31).
- **pull 1**: 1.3 to 1.7 out (0.04 u each hand, apart along z), 1.7 to 2.1 back; the knot eases to c 0.35, then back
  to ~0.1 between pulls.
- **pull 2**: 2.1 to 2.5 out (0.05 u), 2.5 to 2.9 back; the knot to c 0.6, easing back.
- **pull 3 (the payoff pull)**: 2.9 to 3.3 out (0.06 u), the apex held 3.3 to 3.8 while the knot squeezes to c 1.0,
  back by 4.2.
- 3.5 to 4.2: **the sparkle bursts on the knot** (0.2 s after the pull lands).
- **the testing tug**: 4.4 to 4.8 she gives the knot one small last tug (0.025 u, the way one checks a knot holds —
  the knot does not move, it is tight) and it is back by 5.2.
- 5.2 to 5.9: her hands leave the tails and ease back to her sides as she straightens up from the bend.
- 5.9 to 6.5: **she nods** at the tight knot, still looking at it.
- 6.5 to 7.8: **rest**: standing straight, hands at her sides, watching the knot she fastened (alive); the knot stays
  tight (c 1.0) until 6.6 s, then eases back to loose (c 1.0 → 0 by 7.8) — the ribbon relaxing is the loop-closing
  convention; the result stays on screen from 3.3 to 6.6 s.
- 7.8 to 8.4: **rest**: everything back at its t = 0 place and pose (c 0, hands in the clip pose, head level, clip
  phase matched), so the loop ends exactly where it started.

## Goals and checks

- After every change: `check_goals` with card w1436570, goals `plans/qwen/qplans/149-shimeru/goals.json`, loop 8.4.
- The four `touches` goals run in two windows per hand, 1.35–3.0 and 4.0–5.15: the hands are on the tails from their
  arrival (1.3) to their release (5.2), and they ride the tails at every pull. The gap between the windows (3.0–4.0,
  the payoff apex and its hold) is left out on purpose: there the hand rides at the very tip of its tail, and the
  blockout's parcel is a plain box with no tails, so the layout cannot measure a hand on a tail tip (plan-check: the
  two windows PASS; the apex moments FAIL against the box and are fine on the built tails).
- The pull goals measure each hand's z move over its out phase (measured on the blockout: 0.04, 0.05, 0.06 u against
  mins 0.03, 0.035, 0.04); the first pull's come-back and the testing tug (0.015) are goals too (strokes come back).
- The knot goals measure the part named `knot`: it squeezes down 0.02 u on the last pull (goal min 0.01) and stays
  still while she tugs, nods and rests (max 0.005, 3.4–6.4).
- If the knot goals cannot find `knot` (a part inside the parcel object), give the knot its own name in the code
  (`knot.name = 'knot'`) — the object already names it; do not change the object's file.
- If a hand goal FAILs at an apex, `measure` (`what: "gal2 right hand,parcel"`) at that moment: the fix is a longer
  tail (longer `tailA`/`tailB` in the object), never a hand off the tail.
- If "nothing passes through the woman" faults with the desk at her bend (her chest near the desk edge, x 0.599; her
  body starts at ~0.625), step her 0.01 u back (+x) — plan-check measured no fault with her at 0.81.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-tie-up$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json --loop 8.4
  --times 0.5,1.5,3.1,3.7,4.6,6.0 --out plans/qwen/renders/149-shimeru`, then `node scripts/orbit.mjs w1436570
  --times 1.5,3.1,6.0 --out plans/qwen/renders/149-shimeru.jpg`. Ask yourself: would a child see the knot pull
  tighter and tighter and then fasten tight with a sparkle and a testing tug?

## Lint notes

- idle: after the testing tug (5.2 s) she stands watching the knot she fastened until 7.8 s — in the built scene
  that is alive (breath, weight shift, the glance) plus the knot easing loose 6.6–7.8 s; the blockout's parcel is a
  static box, so the layout cannot show the knot's move and the check sees the stand as idle.

## Commit

`締める: a woman cinches a parcel's ribbon knot tighter and tighter, one big pull, a sparkle, a testing tug and a nod (plan 149)`, then the report as the README
says.