# Report: 079b-abiru-build

## What I changed
- `src/effects/vignettes/q-shower2.js`: replaced the stub with the scene `q-shower2` exactly as the plan says —
  `gal2` at `ADULT` height standing at x 0.62, z 0.05 facing the learner; the standing shower as one fixture in two
  named pieces (`shower` pole on the ground behind her, `showerhead` arm + disc above her head, `flies`); the water as
  a `flies` `many()` pool of 22 `DROP(u, 0x7fd0ff)` droplets dashing from the head (y 1.13) down over her head and
  body, spread ≈0.2 u across, each cycling down once per second (a whole number of falls per loop, so the seam
  closes), staggered by `rand(i, 1..3)`. Beats (loop 7): `Idle` 0-1.2; the cold flinch `bow(0.22 * bump(v, 1.2, 0.5))`
  1.2-1.7; chained `handTo` reaches on the plan's exact waypoints (R: shoulder -> chest -> up over her head
  3.2-4.0 -> down -> up; L mirrors), each leg a `timeline` beat easing into the next, k easing in at 1.7-2.3 and out
  5.6-6.0; head tips back (`turn('Head', -0.16 * lookK)`) and `alive` looks up at the shower head with lookK
  2.0-5.6 (`inOut(v, 2.0, 0.4, 5.2, 0.4)`); `Idle` 6.0-7.0, loop closes where it started.
- **One number changed from the plan's table, which the plan explicitly allows:** the pole (and with it the head
  assembly) moved from z −0.30 to **z −0.42**. The `clear` goal FAILed at t+2.5-5: her long hair reaches z −0.32 and
  passed into the pole ("52 skin points inside it, near the bones Head"). The plan says "If `clear` FAILs on the pole
  or arm, move the shower back / up so nothing solid touches her". At z −0.42 the pole's front is −0.38, clearing the
  hair by 0.06 u. The spray's z base and the look target moved with the disc (z −0.02). `try_value` confirmed the
  change took `clear` from FAIL to PASS and everything else stayed PASS; I kept it with one try (of the two allowed).
- `src/effects/vcat-qw.js`: the catalog line is now `VM(pdc('gal2') + 3, '浴びる (gal2): a woman stands under a
  standing shower, water dashing down from the head over her head and body the whole loop; she flinches at the cold,
  then throws both arms up into the water, head tipped back, and washes happily', ['gal2'])` (pole + head + the water
  pool = 3 dc; the stub's "the builder writes the real line" note replaced as it asked).

## Where I left the plan, and why
Nowhere — every beat of the plan is in the code, and every goal says PASS. The only deviation is the pole's z (above),
which the plan itself prescribes as the fix.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-shower2.js && node --check src/effects/vcat-qw.js` — printed nothing.
- `npm test` — `ℹ tests 80 / ℹ pass 79 / ℹ fail 0 / ℹ skipped 1`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-shower2$"` — `728 recipes, 0 cost mismatches`.
- `motion` (loop 7): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`; Motion goals `6 of 6 PASS`. Beat timeline against the plan: flinch at 1.2-1.7 (chest/left hand move, 11°) ✓; left hand path 1.9-6 (up to 0.5u) ✓; head looks up at the shower head 2-2.4 (79°) and returns 5.2-6.5 ✓; the right hand's travel shows in the timeline only as a 4° tip (the tool lists moves past its threshold), but the motion goals measured it: `she throws her right arm up into the water (t+3.2 to t+4): gal2 right hand moves up 0.18u (needs ≥ 0.15)` and `her left arm rises too (t+3 to t+4): gal2 left hand moves up 0.14u (needs ≥ 0.1)` — both PASS.
- `node scripts/orbit.mjs w1547450 --out plans/qwen/renders/079b-abiru-build.jpg` — rendered (six angles, t+0.5/1.5).
- `node scripts/inspect.mjs w1547450 --goals plans/qwen/qplans/079-abiru/goals.json --loop 7 --out plans/qwen/renders/079b-abiru-build`:

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
Goals: **5 of 5 PASS** —
`PASS the person shows big` (98% at t+0, needs ≥ 12) ·
`PASS the learner sees the person` (100% visible, needs ≥ 85) ·
`PASS the learner sees the kanji` (100% visible, needs ≥ 95) ·
`PASS the water pours down right over her head` (at [-0.03, 0, -0.02] from gal2 head (middle), window x [-0.16, 0.16], y [-0.05, 0.5]) ·
`PASS nothing passes through her (the water on her is the point)` (nothing passes into it at any of the 14 moments).
Whole loop every 0.5 s: "no measured faults at any moment". POSSIBLE FAULTS: **none** — the sheet says "(no fault close-ups: no measured faults)".

## What I see in the render
- front: the woman stands under the shower head with droplets dashing onto her head; the kanji 浴びる reads to her left; she is well inside the picture.
- right side: the pole behind her back (clear of her hair now), the arm reaching forward over her head to the disc, water falling from it down her front.
- top: the disc above and just in front of her head, the pole behind — the fixture reads as one piece.
- back-left: her hair hangs behind her back and no longer touches the pole; the kanji sits clear beside her.
- front-right: the word, the label and the scene all read together; the fixture stands behind-right of her.
- low front: she is fully visible with the water over her head; nothing floats or sinks (pole and her both "touch the ground line").
- Payoff close-up (t+3.6, front-right): both fists up at the sides of her head, head tipped back, droplets landing on her face and chest — the plan's "ahh, a refreshing shower" reads. One note for Opus: with the plan's waypoints the hands come close to her face at the sides of her head; it stays inside the joints check and the face is never covered on the seat map, but a slightly wider x on the "up" waypoints would keep them further from the face.
- Seat map (t 0.5 / 2.5 / 3.6 / 5.8): she shows 135-141% of the kanji's height at x 69-80 (inside the picture), the water 88-101% of the kanji's height right above her head, nothing under the meaning label, kanji 100% visible.