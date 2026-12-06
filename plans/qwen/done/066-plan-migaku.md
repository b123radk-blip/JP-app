# Report: 066-plan-migaku (planner run for 磨く, card w1523940)

## What I changed

Wrote the plan for the new card 磨く "to polish; to shine" (scene `q-polish`) in three files —
`plans/qwen/qplans/066-migaku/plan.md`, `goals.json`, `layout.json` — and checked them until clean. No scene code was
written; the stub `src/effects/vignettes/q-polish.js` and its catalog line stay for the builder (066b).

The idea: a girl (`gal3`) stands beside the word with a white cloth, bends over a big brown shoe on a little wooden
stand and rubs it with three short back-and-forth strokes; the shoe then turns shiny (its material colour lerps dull →
glossy) and three golden sparkles pop and rise over it while she nods; the shine fades and the sparkles pop out before
the loop ends where it began.

Why a child gets it: the whole meaning is on screen as action and after-state — rubbing a dull thing with a cloth and
watching it become bright, with sparkles as the proof. Nothing else in the batch looks like it: no floor sweeping
(掃除), no wall poster (貼る), no set-down (置く), nothing worn (帽子, 眼鏡).

Layout rounds (all with `node scripts/plan-check.mjs w1523940 … --goals …`):
- Round 1: shoe on a low stool beside her — every reach TOO FAR (her 0.28u arm cannot reach a 0.45-high work surface
  0.3u to her left; the check measures from the unbowed shoulder), cloth FLOATS over the shoe, strokes leg too long.
- Round 2: tall stand — same geometry problem, plus her forearm passing into the shoe's heel.
- Round 3: low stand (top 0.20) + a 0.35 bow so the shoulder comes down to the work: 15 of 17, fist dipping into the
  heel at t+4 (an ease-gap between two reaches) and the first stroke under the `moves` min.
- Round 4: chained the last stroke reach into the hold (no gap), shoe 0.34 long for `big` margin: 17 of 17 but two
  reaches TOO FAR by 0.01u.
- Round 5 (final): girl 0.01 closer, stroke end 0.01 in: **17 of 17 PASS, every reach OK (0.21 – 0.28u), no snaps, no
  faults**; seat.jpg at 1.6 / 3.2 / 5.0 reads girl + stand + shoe + cloth on the shoe mid-stroke, then upright with
  sparkles over the shoe.

`node scripts/plan-lint.mjs plans/qwen/qplans/066-migaku/plan.md`: **0 errors, 0 warnings**.

## Where I left the plan, and why

Nowhere — every goal the layout can check passes and the fault list is empty. Two judgement calls are written into
plan.md so the builder does not "fix" them:
- The `rests` goal window is 5 – 8 s, not the whole loop: the support scan reads her hand next to the shoe as "held by
  gal3" during the strokes (1.5 – 4.3), so a whole-loop `rests` fails on the word "held". The fault scan and the
  `still` goal cover the shoe's seating all loop.
- The `strokes` goal's len is 0.08 – 0.45 u: the walk in from her chest and the walk back are the same direction as the
  first and last stroke legs, so the counter merges them into 0.39 and 0.24 legs. The strokes themselves are 0.08u
  legs — her arm length caps the amplitude; the `moves` goal asks only ≥ 0.07 for the first out-stroke.

What could still look unnatural (for the builder / Opus to judge in the render): the strokes are short (0.08u) because
of the arm reach, so the rubbing may read subtle at seat distance — the plan's fallback is to let the bow ride each
stroke (`a.turn('Abdomen', 0.05 * live)`) if the three strokes do not read as strokes; and the shine is a pure colour
lerp, so if it reads as "the shoe got dark" rather than "shiny", the sparkles and the nod carry it, or Opus may add a
slight emissive lift on the shoe during the shine window.

## Checks (paste the real last lines of each)

`node scripts/plan-lint.mjs plans/qwen/qplans/066-migaku/plan.md`:

    plan-lint: 0 errors, 0 warnings

`node scripts/plan-check.mjs w1523940 plans/qwen/qplans/066-migaku/layout.json --goals plans/qwen/qplans/066-migaku/goals.json --times 1.6,3.2,5.0`:

    ## Goals the layout can check: 17 of 17 PASS

      PASS the shoe being polished shows big: 34 moments, e.g. t+0: shows 14% as big as the kanji (needs ≥ 12)
      PASS the stand it rests on shows: 34 moments, e.g. t+0: shows 25% as big as the kanji (needs ≥ 8)
      PASS the learner sees the girl: 34 moments, e.g. t+0: 98% visible (needs ≥ 85)
      PASS the learner sees the word: 34 moments, e.g. t+0: 100% visible (needs ≥ 95)
      PASS her left hand holds the cloth from the start (t+0.5 to t+1.1): 5 moments, e.g. t+0.5: touching (171 of 475 skin points within 0.01u) (needs ≤ 0.03)
      PASS the cloth makes at least 3 strokes out and back along the shoe (t+1.2 to t+4.5): cloth makes 3 back-and-forth strokes (legs 0.39, 0.08, 0.08, 0.08, 0.08, 0.24u; needs ≥ 3, each 0.08-0.45u)
      PASS a stroke goes right along the shoe (t+1.5 to t+1.9): cloth moves right 0.09u (needs ≥ 0.07; all of it: right 0.09)
      PASS the shoe never moves on the stand (t+0 to t+8): shoe drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+0)
      PASS the shoe rests on the stand (t+5 to t+8): 12 moments, e.g. t+5: shoe (brown/dark brown #8a5a30/#3a2a1a): touches T1 mesh stand (brown/brown #8a6a4a/#9a7a56)
      PASS sparkles shine over the shoe once it is polished (t+4.2 to t+6.2): 8 moments, e.g. t+4.25: 2 of 2 spark within 0.4u of shoe (needs ≥ 2)
      PASS the sparkles show (t+4.2 to t+6.2): 8 moments, e.g. t+4.25: 100% visible (needs ≥ 40)
      PASS her fist never sinks into the shoe, the stand or the cloth: 34 moments, e.g. t+0: nothing passes into it
      PASS she never leaves her spot: her foot stays on it: 34 moments, e.g. t+0: 0.1u apart (needs ≤ 0.18)
      PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
      PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
      PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
      PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps

    ## Faults measured over the whole loop

      no measured faults at any moment

Every reach line says OK (0.21 – 0.28u against her 0.28u arm); no TOO FAR, no snap. I looked at the seat picture
(`.cache/plan-check/w1523940/seat.jpg` at 1.6 / 3.2 / 5.0): the girl, the stand and the shoe sit to the right of the
word, the cloth is on the shoe mid-stroke at 1.6 and 3.2, and at 5.0 she is upright with three golden sparkles over
the shoe; the kanji and the meaning label are clear of everything.