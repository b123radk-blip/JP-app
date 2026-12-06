# Report: 065b-haru-build.md

## What I changed

- `src/effects/vignettes/q-stick-up.js`: replaced the stub with the scene, built from the plan's kit calls and the
  checked layout `plans/qwen/qplans/065-haru/layout.json`: `gal2` (ADULT) at `(0.70, 0, 0.10)`, the plaster wall
  section (`wall`, one `solidProp`, bottom middle `(1.17, 0, -0.03)`, face at z 0.005) and the white poster with the
  red sun (`note`, one `solidProp`, origin its middle, `userData.flies = true`), Idle the whole loop, turn 0° → 45° → 0°,
  bow 0.22 in/out over 2.3–3.4, one head nod at 4.9, the poster's path held → wall → (unseen) → hand with `pop` for the
  shrink-and-regrow, and one `grip` on the poster's live middle for the palm on its left edge. Positions follow the
  plan's table convention (x from the kanji's right edge = `B.maxX + x * u`, y from the ground line = `floor + y * u`,
  as `q-put-down.js` does) — the plan's snippet left `B.maxX` / `floor` out of `note.position`, which would have put
  the poster at the world origin instead of beside the kanji.
- `src/effects/vcat-qw.js` line 24: the stub replaced with
  `VM(pdc('gal2') + 2, '貼る (gal2): a woman beside a little wall section sticks a white poster with a red sun onto it — she turns, sets it on the wall and presses it flat with her palm, lets go, and it stays while she looks at it and nods; it goes back to her hand', ['gal2'])`.

Three numbers differ from the plan's snippet, each inside the plan's own repair guidance:

1. **`slide` gated by `press`.** The snippet's `slide = 0.05 * u * (1 - between(v, 2.9, 3.3))` is 0.05u during the
   whole carry and at the loop start, which contradicts the plan's own beat table (palm on the edge at
   `(0.745, 0.47, 0.30)` at rest) and the layout's hand keys (y 0.47 until 2.5), and it would jump the hand 0.05u at
   the loop seam (slide 0.05 at v = 0, 0 at v → 8). `0.05 * u * press * (1 - between(v, 2.9, 3.3))` reproduces the
   table exactly: palm at mid-edge height while carrying, up to 0.52 over 2.5–2.9, smoothed down to 0.47 by 3.3, and
   the seam closes.
2. **`toward` sideways (+x) instead of from the chest.** With the chest-based vector the palm faces a diagonal
   (0.80, 0.05, -0.59) once she is turned 45°: the press missed the edge by 0.036 (round 1's touches FAIL) and the
   fist sank into the note during the carry (round 1's clear FAIL). The plan's repair section allows "`toward` more
   from the side"; `(1, 0, 0)` puts the palm's surface on the left edge at both ends of the layout's hand chain
   (rest `(0.745, 0.47, 0.30)`, press `(0.95, 0.52, 0.024)`).
3. **`r` = 0.14 + 0.005·press instead of 0.12 + 0.005·press.** The plan's other allowed fix ("a bigger `r`"). With
   0.12 the fist's middle lands on target but the tilted paddle (the forearm points along +x, so the twist cannot
   fully face the palm +x) clips 6–7 skin points into the note at rest/carry and 13 into the wall at the press. At
   0.14 the palm still touches the edge (43 of 475 skin points within 0.01u over 2.7–3.3) and nothing passes into
   anything. The code comment says so.

## Where I left the plan, and why

Nowhere. Every beat, position and kit call of the plan is in the scene; the three number changes above are the ones
the plan's own "Kit calls" repair paragraph allows (pull the grip out: bigger `r`, `toward` more from the side), and
the slide gate is the plan's beat table read literally.

## Checks

- `node --check src/effects/vignettes/q-stick-up.js` and `node --check src/effects/vcat-qw.js`: printed nothing.
- `npm test` (last lines):
  ```
  ℹ pass 78
  ℹ fail 0
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-stick-up$"`: `718 recipes, 0 cost mismatches`.
- `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`. Timeline
  against the plan's beats: turn 45° at t+0.8–1.5 (head follows), bow tips at t+2.33–2.7 and back at t+3.03–4.5,
  left hand carries with the poster to t+4.73 and returns t+6.6–7.4 (re-grip), head nod tips at t+4.9–5.13 and
  t+5.3–5.6 (the bump at 4.9), wall still. The note is not on the timeline (a `flies` prop), so its path was measured:
  middle (0.90, 0.47, 0.30) at 1.5, (1.01, 0.47, 0.16) at 2, (1.12, 0.47, 0.01) at 2.5 and still at 6.1, half size
  at 6.35, gone at 6.7, half size back in the hand (0.90, 0.47, 0.30) at 7.15, full at 7.5 — the loop closes.
- `node scripts/orbit.mjs w1427900 --times 1.2,2.5,4.0 --out plans/qwen/renders/065-haru.jpg`: rendered.
- `node scripts/inspect.mjs w1427900 --goals plans/qwen/qplans/065-haru/goals.json --loop 8 --times 0.5,2.2,2.9,4.8
  --out plans/qwen/renders/065-haru`: exit 0, `## Goals: 9 of 9 PASS`, `No measured faults` at every moment.
- `seat` at 0.5 / 1.8 / 2.5 / 2.9 / 4.8 / 6.4 / 7.2 with `touches: note:gal2 left hand`: touching at 0.5 (50 points),
  0.012 at 1.8, touching at 2.5 (43) and 2.9 (31), 0.103 off at 4.8 (hand released), 0.041 while re-gripping at 7.2.
  Kanji 100% visible everywhere; the woman 109–113% of the kanji's height, the wall 88.8%, the note 32–35% held and
  stuck; everything right of the kanji (seat x 70–87), inside the picture.
- Final `check_goals` (loop 8): `All checks: 17 of 17 PASS`, `Goals: 9 of 9 PASS`, whole loop `no measured faults at
  any moment`, Snaps `none`, Motion goals 7 of 7, Seat goals 1 of 1, code check `0 errors, 0 warnings`.

Rounds:
- Round 1: built as written; 15 of 17 PASS — `clear gal2` FAIL (fist in the note at t+2) and the press `touches`
  FAIL (0.036 from skin to surface). Cause: the chest-based `toward` is diagonal at the 45° turn.
- Round 2: `toward` sideways; touches PASS (98 points) but `clear gal2` FAIL again (tilted paddle in the note at rest
  and carry, in the wall at the press). 16 of 17.
- Round 3: `r` 0.12 → 0.14; 17 of 17 PASS, kept.

## What I see in the render

- front: t+1.2 she stands facing the learner holding the white poster with the red sun at her chest, the wall section
  beside her; t+2.5 the poster is on the wall and her hand is at its left edge; t+4 she faces the learner again, the
  poster stuck on, hands at her sides.
- right side: the wall edge-on with its base and top trim; the poster a thin white strip square on the wall face, no
  gap behind it; her arm reaching to the poster's edge at t+2.5.
- top: her head and shoulders left of the wall slab, the poster's red sun visible on the wall face at t+2.5 and t+4.
- back-left: the wall from behind with the woman at its face side; at t+2.5 her hand at the poster's edge, at t+4
  both hands down — nothing floats or sinks in any of them.
- front-right: the kanji 貼る left of the scene, the woman and the wall right of it; the poster reads white-on-beige
  with the red sun at every moment.
- low front: same reading from below; the poster flat on the wall, her palm at its edge during the press, hands off
  and the poster staying afterwards.
- No fault left in any view. The child test the plan asks at the end: yes — a paper lifted to a vertical wall,
  pressed flat with the palm in a smoothing slide down its edge, the hand coming off and the paper staying: that is
  貼る. The press reads as a smoothing slide (the palm travels the edge over 2.5–3.3 with the bow in), not a tap.

## Inspection

Last run (`--times 0.5,2.2,2.9,4.8`, with goals): `No measured faults. Still look at the pictures` at all four
moments and over the whole loop — there are no POSSIBLE FAULTS lines to explain. The faults the earlier rounds had
(`gal2 PASSES INTO note` at t+0/2/3.5/7.5 and `gal2 PASSES INTO wall` at t+2.5–3.5) are gone with the sideways
`toward` and the bigger `r`; the final whole-loop scan says `no measured faults at any moment`.