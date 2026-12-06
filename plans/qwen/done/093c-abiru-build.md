# Report: 093c-abiru-build

## What I changed

The scene `src/effects/vignettes/q-shower3.js` already existed from rounds 2-3 of 093b (a girl under a standing
shower column; the water dashes over her head; she flinches, raises her hands, washes her hair, shakes the drops
off, shivers as a puddle grows and shrinks away). The task was: keep her under the head, the water falling on her,
make the falling water clearly visible from the seat, and finish the plan. Three changes:

1. **The water is visible.** The plan's `DROP(0.05 * u, 0x8fd4ff)` made sub-pixel drops: `DROP(arg)` builds a
   sphere of radius `0.022 * arg`, so `0.05 * u` gave drops of radius 0.001u (every other scene passes `DROP(u)`
   or more — h-forget's rain uses `DROP(u)`). Now `DROP(0.9 * u, 0xbfe9ff)` at instance scale 1.15 with glow 0.6:
   drops of ~0.023u, brighter than the plan's `0x8fd4ff`. Same 30 drops, same column (x 0.56, ±0.04/±0.02),
   same 0.55 s cycle and on/off windows. The seat now reports the pool at 2.2 picture-units wide (was 1.4),
   30 shown, overlapping gal2 91-94%, and her eyes still show 70-78% under it.
2. **The raised hands clear the shower head.** Inspect's goal run failed "nothing passes through the girl" at
   t+2.2 (17 skin points inside the head's mesh near FistR/FistL): at the flinch-hop peak her raised fists
   reached into the head disc (its bottom at y 0.94, her head tops at 0.96). The hold-phase targets went from
   `(0.3/0.68, 0.86)` to `(0.27/0.72, 0.72 + 0.05*k2)`, z 0.11/0.12 — still clearly raised (0.44u up from rest,
   the goal wants ≥ 0.15), but the fists now stay below and wide of the disc. Verified at t+2.2 with a full
   inspect: 0 points inside, goal PASS.
3. Everything else is as built in rounds 2-3 (the column's base at x 0.75 not the plan's 1.14, as the file's
   header explains: the gooseneck reaches 0.19u toward -x, so the head lands over the girl).

## Where I left the plan, and why

- **The pipe's FLOATS ABOVE fault stays** (`mesh white #e6ebf1 ... gap 0.05u`). It is a measurement artifact of
  the object: the silver frame's lowest point (y 0.05u) is hidden inside the base's collar (which rises to
  0.058u), and the checker's probe ray down the pipe's axis falls through the base plate's 0.004u centre hole.
  The only lever I have is moving the pipe group, and I tested lowering it 0.05u (`try_value`): it fixed the
  float but created three worse faults — the dark base SUNK INTO the ground (-0.05u), the fists passing into the
  head (91-136 points), and a FITS BADLY. The object file is untouchable per the task, so the fault stays and is
  explained here. (Suggest for Opus: give `shower-column.js` a closed base centre, or let the float check skip a
  mesh whose lowest vertex sits inside another resting mesh.)
- **A FITS BADLY line at t+2.2** (the worn-fits check): because the head disc's box touches her head region, the
  check treats the standing shower head as a worn thing and reports her hair sticking out 0.01u at the flinch-hop
  peak. There is no PASSES INTO fault (0 points inside) and no `fits` goal; she is meant to stand right under the
  head. Not fixed, explained.
- The plan's hold-phase hand numbers (`x 0.36/0.6, y 0.8`) are not kept exactly: the built code needed wider and
  lower hands (change 2) to keep the `clear gal2` goal; the plan's own goal wins over its numbers.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-shower3.js` — prints nothing.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` /
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)` /
  `0 pair(s) at or above 0.72` / `recipe check ok` — 86 pass, 0 fail, 1 skipped (ffmpeg not installed).
- `node scripts/check-piece-costs.mjs vignette "^q-shower3$"`: `731 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1547450` (the `motion` tool, loop 8): Snaps `none`; timeline holds the plan's beats —
  still 0-0.8; hands up 0.8-1.37 (0.44-0.45u) with the head turning to the pipe (the glance); chest turn 1.7-2.5
  (the flinch); hands down by 4.7 (wash then back); head shake 4.6-5.57; wring 6-6.6, head shrug 6.4-6.6; puddle
  appears t+1.93, disappears t+6.4; loop ends where it starts. All 6 motion goals PASS.
- Full inspect (`--loop 8 --times 0.5,1.8,2.2,3.0,4.1,5.0,6.2 --goals ...`), Goals 5 of 5 PASS at 20 moments;
  the motion/seat/code checks in `check_goals`: `All checks: 15 of 15 PASS (with motion, seat and code checks)`.
- The seat tool at t+1.8/3.0/5.0: water 30 shown, spread x 0.08u y ~1u z 0.04u, over gal2 91-94%; eyes 70-78%;
  puddle grows (3.5% then 6.3% of the kanji's height) and is gone by 6.4.

## What I see in the render (each of the six views, one line each, and any fault left)

The orbit sheet's default moments are t+0.5 and t+1.5 — both before the water switches on (1.7), so the orbit
shows the dry scene; the water was checked in the inspect's learner views (t+3, t+5 tiles) instead.

- front: the girl stands right of 浴びる under the standing column, the arm arcing over her; at t+1.5 both hands
  are up toward the head. Clean.
- right side: the column reads as a standing shower (thin pipe, gooseneck, round base); she is behind it, hair
  near the head. Clean.
- top: the head disc over her with the arm reaching back to the base — reads as a shower from above. Clean.
- back-left: from behind, base plate on the ground, her raised arm visible at t+1.5. Clean.
- front-right: the whole card together — kanji, girl, column; she is clearly under the head. Clean.
- low front: the base plate rests on the ground line, the head above her; at t+1.5 the hands are up. Clean.
- From the learner's seat (t+3): the girl with her arms up under the head, the light-blue puddle at her feet,
  bright drops falling over her; 26 draw calls of the 160 budget. A child would see water dashed over herself.
- Fault left: the silver-frame FLOATS ABOVE (0.05u) described above; nothing else.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

Last full run, per moment:

- `T2 mesh white #e6ebf1: FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.05u)` — at every moment.
  The pipe's silver frame rises out of its base collar (the collar hides the pipe's bottom); the checker's ray
  down the axis misses through the base plate's 0.004u centre hole. Lowering the pipe (the only lever) trades it
  for a SUNK base and fists through the head — tested, worse. Left, explained above; the object file is off-limits.
- `T3 mesh white/grey #dfe7ef/#7f93a8 on T1 model gal2's head: covers 63% of the head and hair above its bottom;
  hair or head sticks out up to 0.01u ... FITS BADLY` — at t+2.2 only, the flinch-hop peak: her hair comes within
  0.01u of the head disc while she flinches under it. The check misreads the standing fixture as a worn thing;
  there is no PASSES INTO fault (0 skin points inside) and the scene is meant to have her right under the head.
- No other fault at any of the 20 moments; the earlier `PASSES INTO ... 17 skin points ... FistR, FistL` at
  t+2.2 is gone (change 2). The held.jpg "is on model gal2" lines for the head and the puddle are the same
  worn/held misread of nearby fixtures, with close-ups to check by eye — the close-ups show her hands beside,
  not inside, the head, and the puddle flat on the ground at her feet.