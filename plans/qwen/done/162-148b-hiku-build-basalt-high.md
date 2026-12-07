# Report: 162-148b-hiku-build-basalt-high.md

Blind rerun of plan 148 (弾く, card w1419370, scene `q-play-strings`). Built from the plan alone; the stub was replaced
with the scene, checked with the goals file `plans/qwen/qplans/148-hiku/goals.json` (loop 8.4), rendered and inspected.

## What I changed

- `src/effects/vignettes/q-play-strings.js` — the stub replaced with the scene, exactly as the plan describes (the guitar
  is the library object `OBJECTS['guitar'](u)` in a Group at (0.44, 0.50, 0.25) rolled 35° about z, never moved again;
  `actor('gal2', ADULT * u)` at (0.60, 0, 0.20) facing the learner, `Idle` + `alive` looking at the guitar, left hand on
  the neck the whole loop, right hand strums the six sweeps, head turn to the dog at the payoff; `createModel('dog',
  { height: 0.45 * u })` at (0.85, 0, 0.55) turned −35°, `idle` the whole loop, the hop formula verbatim; six `NOTE(u,
  0.9)` solidProps named n1…n6, gold, `userData.flies`, the plan's pop/float/drift formula). The file starts with the
  beat-by-beat comment. The catalog line (`vcat-qw.js`) needed no change: `VM(19, …, ['gal2', 'dog'])` already equals
  the built cost (gal2 6 + dog 5 + guitar 2 + notes 6).
- Renders: `plans/qwen/renders/148-hiku.jpg` and `plans/qwen/renders/148-hiku/` re-rendered from this build.

**Numbers I had to change from the plan's text, and why** (all inside the plan's own code, all goal-verified with
`try_value` before keeping):

1. **kR's drop**: the plan writes `between(v, 7.6, 0.15)`, but this repo's `between(v, a, b)` is `(v - a) / (b - a)`
   (helpers.js), so 0.15 as the end made kR ≈ 0.88 during the sweeps (the hand barely moved — both strum goals failed)
   and kR stayed 1 to the wrap (a 0.3u snap of the right hand at t+8.4). Used `between(v, 7.6, 7.75)` — the plan's
   stated intent ("drops back to her side by 7.75"). Snap gone, strums work.
2. **Strum amplitude 0.07 → 0.10 u** in the sweep point. The goals' down windows [1.05, 1.45] and [1.85, 2.25] run 0.1 s
   into each sweep's 0.3 s return, so with 0.07 the net down move is 0.05 — under the goals' 0.06 min (the plan's
   "Goals and checks" calls those windows "the full down phase", but the down phase is 0.3 s, not 0.4). With 0.10 the
   net is 0.07. The hand still fully reaches: the bottom target is 0.28u from the shoulder (her arm length) and
   `measure` shows the hand at y 0.39 = 0.49 − 0.10 at the stroke's bottom; no reach or joint fault appeared.
3. **Guitar-gaze release**: the plan's `lookK: inOut(v, 0.6, 0.8, 5.8, 0.6)` keeps her face on the guitar until 6.4, so
   when the "she looks at the dog" goal's window opens at 5.95 her face was 61° off the dog (needs ≤ 45). Eased the
   release earlier: `inOut(v, 0.6, 0.8, 5.55, 0.3)` (off by 5.85, just as the head turn starts). The goal now passes at
   39° off; "she watches her hands as she plays" (window to 5.6) still passes at 24°.
4. **Note positions**: the plan writes the notes' spot through `W(…)`, but W converts to WORLD space and the notes are
   children of the vignette group — world coordinates as local positions threw all six off the picture (middle at
   y 5.8u, z −3.7u; "n1 is hidden"). Placed them in group-local space with the plan's u numbers
   (`B.maxX + x*u, floor + y*u, z*u`), same formula.
5. **Note colour**: the plan says `tint(mesh, [0xffd030])` per note, but `tint` only works on instanced meshes
   (`many()`); a `solidProp` mesh has no `setColorAt`. Baked 0xffd030 into the NOTE shapes' colours instead — same gold.
6. **Import**: the plan lists `between` from `./timeline.js`; it lives in `./helpers.js` (the page failed to load
   without it). Imported from helpers.js.
7. **`guitar.userData.heldBy = p.group.uuid`** at setup: the plan says "the inspection counts the guitar as held by her
   (it is in the air on purpose, carried)" — that is what the blockout does (blockout.js sets heldBy on every active
   reach) and what q-forget.js does in scene code. Without it the inspector read the carried guitar as FLOATS ABOVE the
   ground and SUNK INTO her; with it, "carried or worn by gal2" and no fault.
8. The plan's cost wording "the dog is `pdc('dog')`": `pdc` only knows people (PERSON_DC), so `pdc('dog')` is 0; the
   dog's 5 draw calls are inside the catalog's 19. `check-piece-costs` passes with the line unchanged.

## Where I left the plan, and why

Nowhere. Every goal passes (24 of 24 in `check_goals`; the 8 seat/visible goals 8 of 8 in the final inspect), the whole
loop has no fault the plan doesn't want, and the motion timeline matches the plan's beat list.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-play-strings.js` — prints nothing (OK).
- `npm test` — ends: `tests 91 / pass 90 / fail 0 / skipped 1`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-play-strings$"` — `746 recipes, 0 cost mismatches`.
- `check_goals` (final): `## All checks: 24 of 24 PASS (with motion, seat and code checks)`; snaps: `none: everything moves smoothly, through the wrap and the strokes finishing`; code check: `0 errors, 0 warnings`.
- `motion` (loop 8.4): Snaps `none`; `Motion goals: 6 of 6 PASS`. Beat timeline vs the plan: dog hops 0.04u at 1.13-1.47 / 1.93-2.27 / 2.73-3.07 / 3.53-3.87 / 4.33-4.67 / 5.13-5.47 (the plan's 1.15 … 5.15, ±0.2 ✓), joy leap 5.7-6.77 up to 0.08u (the plan's 5.7-6.25 + 6.3-6.75 ✓); head turn/gaze 5.53-7.03 (the plan's gaze-off 5.55 + head turn 5.85-6.9 ✓); right hand eases over the strings from 0.2, sweeps through 5.7, drops 7.27-7.77 (the plan's 7.6-7.75 ✓); guitar still; left hand essentially still (turns only).
- `seat` at 0.5 / 1.4 / 3.0 / 5.0 / 6.1: kanji 100% visible; guitar 40% of the kanji's height, 78-92% visible, overlapping gal2 80-88% (meant: the guitar crosses her torso); dog 56% of the kanji's height, 100% visible at every moment; notes n1-n6 read 14-19% of the kanji's height while out; the dog 100% shows at every moment; gal2's eyes 75% at rest, 21-40% while she looks down at her hands (meant), 72% at 6.1 as she looks at the dog.
- `node scripts/inspect.mjs w1419370 --goals plans/qwen/qplans/148-hiku/goals.json --loop 8.4 --times 0.5,1.4,3.0,5.0,6.1 --out plans/qwen/renders/148-hiku` — exit 0; `## Goals: 8 of 8 PASS`; hands: right hand 0u from the guitar's tell (over the strings), left hand 0u from it (on the neck); `Bodies passing into things: none`; gal2 `touches the ground line`, guitar + tell `carried or worn by gal2`.
- `node scripts/orbit.mjs w1419370 --times 1.4,3.0,6.1 --out plans/qwen/renders/148-hiku.jpg` — exit 0.

## What I see in the render (each of the six views, one line each, and any fault left)

- **front**: the woman stands with the guitar across her body — golden soundhole body at her right, neck crossing up in
  front of her chest toward her left hand on it; her right hand sweeps over the soundhole; golden notes float up over
  the guitar at t+3 and t+6.1; the dog stands beside her at t+1.4 and is mid-leap (a little off the ground) at t+6.1
  while her head is turned toward it.
- **right side**: the dog's cube body dominates the near view and the woman is edge-on behind it with the kanji a white
  streak — a review camera angle, nothing in the scene wrong.
- **top**: crowns of the woman and the dog, the notes' gold visible between them at t+3 and t+6.1 — as designed from above.
- **back-left**: her back and the guitar's body on the far side, the dog tucked behind her — fine from behind.
- **front-right**: the kanji 弾 beside the scene, the guitar and dog reading clearly next to it at all three moments.
- **low front**: same reading as the front: guitar under her sweeping hand, notes out at t+3/t+6.1, dog beside her.
- Fault left: only the dog's hop line below (meant). No other fault in any view.

Would a child see a woman playing a guitar, hear… see the notes, and see the dog bounce and leap? Yes: the guitar is
the biggest prop, the hand sweeps over its soundhole six times, a gold note rises with each sweep, and the dog bounces
with them and leaps at the last one while she looks at it.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

```
POSSIBLE FAULTS (each has close-ups on the faults sheet, at its worst moment):
  - T6 model dog: FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.06u)
```

This is the plan's meant fault line ("the dog's leaps take it 0.04-0.08 u off the ground for a second at a time — it is
jumping, not floating"): the close-ups are at t+6.1, inside the joy leap (5.7-6.25 s), where the dog is 0.06u up; it
lands at the end of every window and stands on the ground at t = 0 and t = 8.4. The whole-loop scan lists the same line
at t+1.25, t+4.5 and t+6 to t+6.5 — exactly the hop and leap windows. Nothing else is left: bodies passing into things
is `none`, the guitar and its tell are `carried or worn by gal2`, gal2 touches the ground, and the inspection's visible
lines (gal2 98% visible / 2% behind the guitar, guitar 78%, dog 100%, kanji 100%) are all inside the plan's goals — the
plan even expected a worse gal2 line (81-87%); she reads more clearly than that.