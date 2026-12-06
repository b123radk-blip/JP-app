# Report: 092b-abiru-build

## What I changed

- `src/effects/vignettes/q-shower3.js` — the stub replaced with the scene, beat by beat in a header comment: gal2
  (TEEN, 0.75u) at x 0.66 / z 0.10 facing the learner; `shower` (pipe at x 0.98 z −0.04 up to y 0.94, arm 0.28 going
  −x, head disc r 0.055→0.042 at x 0.71 y 0.93, greys as the plan's table); `knob` (red stem + lever on the pipe at
  x 0.92 y 0.5, `flies`, slides up 0.045 while open); `water` (`flies(many(DROP, 16, 0.7))`, the plan's fall formula
  `y = 0.86 − ((v−1.6)*0.6 + rand(i,3)) mod 0.9`, scattered x 0.70 ± 0.10 / z 0.04 ± 0.08 with `rand(i,1..3)`, visible
  1.6–4.5 fading in at the head and out at the floor); `puddle` (flat squashed sphere 0.52 × 0.01 × 0.32 at x 0.66
  z 0.14, grows 1.9–2.4, soaks 5.6–6.6). Beats: glance to the head (0.2–1.2, blended), left hand to the valve
  (`handTo('L', W(0.9, 0.56, 0.035))`, 0.9–1.7 and 3.5–4.6), valve up 1.2–1.6 / down 3.9–4.4, flinch
  (`bump(v, 1.85, 0.55)` on the group z only — no y keys), right hand up under the stream (`handTo('R', W(0.6, 0.46,
  0.2))`, 1.9–3.2), head shake + abdomen tremble 2.4–3.9 (`who.shake`, amplitude 0.45 rad), `who.alive` every frame
  right after `pose('Idle', t)` with the glance point lerped between the head and the water's middle so it never jumps.
- `src/effects/vcat-qw.js` — the catalog line: `'q-shower3': VM(pdc('gal2') + 4, '浴びる (gal2): …', ['gal2'])`.

## Where I left the plan, and why

1. **Valve-up easing.** The plan's words say "ease `out`" but its own code line is `between(v, 1.2, 1.6)` (linear); I
   used linear. Measured why: with an ease-out the knob has already moved 0.026u by t+1.3, leaving 0.019u for the goal
   window [1.3, 1.7] that needs ≥ 0.03 — the goal would FAIL; linear moves 0.034u inside the window (it measures
   "up 0.03u").
2. **Valve-down timing.** The plan's prose says the knob slides back "between 4.4 and 4.9", but the checked layout's
   keys are t+3.9 y 0.58 → t+4.4 y 0.535 and the goal window is [3.9, 4.45]. I built 3.9–4.4: the layout and the goal
   are the checked reference, and 4.4–4.9 would put the whole move outside the goal window. (The hand is back on the
   valve by 3.9 either way, as the plan's beat says.)
3. **Flinch bump 0.55 s, not 0.5.** The plan's own words say "back to 0.10 by 2.4" (bump 1.85 + 0.5 ends at 2.35),
   and the move goal [1.8, 2.3] ≥ 0.02u needs the margin: 0.5 s measures 0.0185u (fails at the boundary), 0.55 s
   measures "away 0.03u". Feet stay on the ground (no y keys, as the plan says).
4. **The glance returns to the shower head at ~3.5, not at 6.0**, and `lookK` holds 1 until 7.2–7.5. Reason: the plan
   itself records the blockout's 117° head snap from a look target changing mid-action — a second change at 6.0 risks
   the same, and staring at the water's middle for 2.5 s after the water is off reads as frozen. The point is a lerp
   between the two targets (head ↔ water middle) so the head never jumps, and `lookK` eases to 0 by the wrap: the
   motion check reports no snap through the loop's end.
5. **Water drops drawn at 2× the kit DROP.** At the plan's size the pool measures at most ~4% of the kanji's pixels
   (the drops are small and 58% of the pool hides behind her) and `big water` needs ≥ 6%. At 2× it measures 11–18%
   and the girl still measures 88–93% visible — a spray, not a cone (the seat spread: 16 drops, correlations ≤ 0.27,
   not a line). Noted in a code comment.
6. **Head shake amplitude 0.45 rad** (~26° each side, ~52° peak to peak) plus a 0.04u abdomen tremble. The plan's
   words ask "at least 30°" over 3.1–3.9; its code hint `0.3 * sin` would give only ~17° each side. Measured: her
   eyes sweep 0.14u side to side (x 0.62–0.76) — the shake plainly reads. No goal bounds it (the plan notes the
   blockout could not turn a head, so it has none).

Nothing else: the prop table, the fall formula, the scatters, the hand targets and the reach distances are the plan's
numbers verbatim. The two `probe` goals are picture questions for the watcher (CLAUDE.md: it asks them once every
measured goal passes); I did not run `probe.mjs`.

## Checks (paste the real last lines of each)

`node --check src/effects/vignettes/q-shower3.js && node --check src/effects/vcat-qw.js` — printed nothing.

`npm test`
```
ℹ tests 83
ℹ pass 82
ℹ fail 0
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  0 pair(s) at or above 0.72
recipe check ok
```

`node scripts/check-piece-costs.mjs vignette "^q-shower3$"`
```
731 recipes, 0 cost mismatches
```

`motion` tool (loop 7.5) — Snaps: `none: everything moves smoothly, through the wrap and the strokes finishing`;
motion goals 6 of 6 PASS. Beat timeline against the plan's beats (thing, time ±0.2 s, direction — all match):
```
gal2, gal2 right foot, gal2 left foot, gal2 hips: t+1.83-2.4: moves out and back (up to 0.06u)   <- the flinch, 1.85-2.4
gal2 head: t+0.2-0.5: moves toward you 0.02; tips 40° | t+1.83-3.83: moves back where it started | t+7.2-7.5: tips 40°
gal2 right hand: t+1.83-2.4: moves up 0.22, toward you 0.18 | t+2.57-3.83: moves down 0.24, away 0.17   <- up 1.9-2.3, back by 3.2
gal2 left hand: t+0.9-1.3: moves up 0.33, right 0.09; rolls 178° | t+4.13-4.6: moves down 0.33, left 0.09; rolls 177°
puddle: appears at t+1.93 | disappears at t+6.6
```
The timeline merges the slow parts (the left hand's first return 1.7–2.1 and second reach 3.5–3.9 sit inside its
"t+1.7-3.9: turns 17°" segment, the head shake inside "moves back where it started"); I measured those directly:
left hand at the valve t+1.5 [0.9, 0.56, 0.03], at the side t+2.0–3.2, back on the valve t+3.7–4.2, releasing t+4.5;
her eyes sweep ±0.07u in x over 3.0–3.5 (the shake). The knob and water carry `flies`, so the timeline does not list
them; their goals measure the moves ("knob moves up 0.03u", "knob moves down 0.05u").

`node scripts/orbit.mjs w1547450 --out plans/qwen/renders/092b-abiru-build.jpg` — rendered, and I looked at it
(six views below).

`node scripts/inspect.mjs w1547450 --goals plans/qwen/qplans/092-abiru/goals.json --loop 7.5` (last full run)
```
## Goals: 8 of 8 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
  PASS the learner sees the girl before the water (t+0 to t+1.4): 3 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the girl while the water is on her (t+2 to t+4.4): 5 moments, e.g. t+2: 93% visible (needs ≥ 60)
  PASS the learner sees the kanji: 15 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the water shows big over her (t+2 to t+4.4): 5 moments, e.g. t+2: shows 11% as big as the kanji (needs ≥ 6)
  PASS nothing passes into the girl (a hand never inside a prop): 15 moments, e.g. t+0: nothing passes into it
  PASS the water comes down over her head and body (t+1.9 to t+4.4): 5 moments, e.g. t+2: at [0, -0.23, 0.02] from gal2 head (middle)
  PASS her right hand comes up under the water (t+2.4 to t+3.1): 2 moments, e.g. t+2.5: 0.2u apart (needs ≤ 0.2)
  PASS the puddle is at her feet (t+2.4 to t+4.4): 4 moments, e.g. t+2.5: at [-0.03, -0.23, 0.09] from gal2 hips
No measured faults.
```
`check_goals` (same goals, loop 7.5): all 18 checks PASS — the 8 above, the 3 motion goals in goals.json (valve up,
flinch, valve down), the 1 seat goal (hand holds the valve), plus the 6 realism goals; no faults, no snaps.
`node --check` on the scene and catalog: clean. Code check on `q-shower3.js`: 0 errors, 0 warnings.

`seat` tool (the plan's key moments, with the water pool measured):
```
t+1:    water: 0 shown;  gal2 face: 71% shows
t+2.5:  water: 16 shown; spread x 0.18u, y 0.69u, z 0.15u; lined up x-y 0.07, x-z 0.14, y-z 0.27 (a spray, not a line);
        water box 116% of the kanji's height; gal2 face 70% shows; puddle a thin sliver at her feet (y 41.1-41.8)
t+4.2:  gal2 left hand to knob: touching (24 of 475 skin points within 0.01u)   <- the second push reads as contact
        water: 16 shown, 127% of the kanji's height; gal2 face 55% shows; kanji 100% visible, label clear below it
```

## What I see in the render (each of the six views, one line each, and any fault left)

- **front** (t+0.5, t+1.5): the kanji 浴びる left, the girl standing to its right beside the pipe, the arm reaching
  over her head, the red valve at her head height; at t+1.5 her left hand is up on the valve. Nothing floating.
- **right side**: pipe and girl line up from this angle (she stands right beside the pipe, under the arm); the red
  lever shows at her shoulder; no fault.
- **top**: her head from above, the pipe arm and the puddle slab under her feet; nothing overlaps wrongly.
- **back-left**: the kanji right, the girl left with the pipe behind her; at t+1.5 the hand is on the valve; no fault.
- **front-right**: the whole word 浴びる with its furigana, the girl and pipe to its right, her hand on the red valve
  at t+1.5; the meaning label clear below the word; no fault.
- **low front**: the girl and the pipe from below, the kanji to the left; no fault.
- Fault left: none measured. The knob reports "in the air on purpose" — that is its `flies`, the wall valve the plan
  asks for. The water is not yet on at either rendered moment (it starts at 1.6); the seat numbers above cover it.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run lists no POSSIBLE FAULTS section — "No measured faults." Its rest and contact lines, each with why:
- `T1 model gal2: touches T5 mesh puddle` — her feet stand in the shallow puddle while the water runs; meant (the
  puddle grows under her feet, the plan's beat), and it is 0.01u tall so no SUNK INTO.
- `T2 mesh shower: touches the ground line` — the pipe rises from the ground, as the plan's table says.
- `T3 mesh knob: in the air on purpose (an effect)` — its `flies`: a wall valve on the pipe, not on the ground;
  exactly what the plan asks for so the fault scan leaves it alone.
- `T5 mesh puddle: is ground: its top is on the ground line` — a flat slab on the ground, meant.
- `Bodies passing into things: none.`
- Hands at t+2.5: the right hand 0.13u from her own eyes — the hand-up-under-the-stream pose, near her chin by design
  (the plan puts it at W(0.6, 0.46, 0.2), "at the very end of her arm"); the left hand "0.03u" from the shower mesh is
  its bounding box (the arm reaching over her at y 0.94), not the pipe — the pipe is 0.17u away, and `clear gal2`
  measures nothing passing into her at all 15 moments.