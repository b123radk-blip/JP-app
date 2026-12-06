# Report: 073b-oku-build

## What I changed

- `src/effects/vignettes/q-put-down2.js`: replaced the stub with the scene, the plan's design and numbers. A `gal2`
  schoolkid (`TEEN * u`, feet at (0.26, 0, 0.18), turned **+30°** every frame, never walks) beside a low `table`
  (`solidProp`: a 0.30 × 0.04 × 0.26 top whose **top surface is y 0.18**, four 0.045 square legs, wood #c08a4e /
  #8a5f34, origin on the floor at (0.56, 0, −0.05), never moved) and her `bag` (`solidProp` built about the **top of its
  flap**: body #3a6ad0, flap #2f56a8, a gold #e0b040 half-torus handle whose apex is 0.053u above the origin and whose
  wire's centre line is 0.04u above it; bottom always 0.18u below the origin). The bag's place is a pure function of `v`
  (the plan's beat table): origin (0.50, 0.26, 0.19) at her side → (0.52, 0.48, 0.14) carried (1.0–1.4) → (0.54, 0.35,
  0.01) on the table top (1.8–2.2) → held to 5.3 → up again to the carry place (5.3–5.7) → down to her side (6.0–6.4).
  She `pose('Idle', t)` first every frame, `bow` 0.22 (1.4–3.0, straightening by 3.4), one long `alive` `look` window
  (0.6–4.2/4.6) at the bag's live middle, two head nods (`turn('Head')`, 3.5 and 4.0), and a `grip` of her **left**
  hand on the handle's live wire line with `r` = the wire radius so the palm's skin rests on the wire and the fist never
  goes inside the bag; `kHold` is 1 whenever she holds it and 0 while the bag stands on the table, so the let-go is the
  grip easing out (2.6–3.0) and not a teleport. The gold `sparkle` (`burst(u, { s: 0.24, color: 0xffe060 })`, already
  `flies`) is a kit `pop` at (0.66, 0.56, −0.02), full 3.4–3.95, gone by 4.1, scale 0 outside that. Nothing is worn and
  no second hand touches anything.
- `src/effects/vcat-qw.js` line 32: `'q-put-down2': VM(pdc('gal2') + 3, '置く (gal2): a schoolkid carries her school bag
  up, lowers it onto her low wooden table, lets go and straightens up with a nod — the bag stays there on the table top;
  she lifts it back down to her side', ['gal2'])`.

Four places where the plan's snippet did not agree with the plan's own tables, and the API translations I had to make
(the design and every beat are unchanged):

1. **World points, not group-local ones.** The snippet's `TMP.set(bagX * u, …)` / `TMP2` go straight into `a.alive`'s
   `look` and `a.grip`, but those two take **world** points (the vignette group is not at the scene's origin), which is
   why `q-pour.js` wraps them in `group.localToWorld(...)`. Without it the look pointed away from the bag and the grip
   missed the handle completely (the fist sat nowhere near the bag while `kHold` was 1 — I had to instrument the scene
   to see it). Both calls are now `group.localToWorld(TMP2.set(B.maxX + …, floor + …, …))`, and every x in the plan is
   taken from `B.maxX` (the kanji's right edge), as the plan's own coordinate note says.
2. **The lift-back window.** The snippet's `down` term is `1 - between(v, 6.0, 0.4)`, which would leave the bag 0.13u
   *below* its start place during 5.7–6.0 (0.26 − 0.13). The plan's text and its goals say the bag holds at the carry
   place to 6.0 and "never start the fall earlier" than 6.0, so the fall to her side rides `up`'s `1 - between(v, 6.0,
   6.4)` and `down`'s `1 - between(v, 5.3, 5.7)` is what lifts the bag off the table. Measured: up 0.13 at 5.3–5.7,
   nothing 5.7–6.0, down 0.22 at 6.0–6.4 — the goal's own window.
3. **The bag's z on the table.** The snippet's `- 0.08 * down` lands the origin at z 0.06 while the plan's table and
   its offset goal want z **0.01** (the middle 0.06 from the table top's middle at −0.05). I used `- 0.13 * down`, which
   gives exactly the plan's stated numbers: measured middle [0.54, 0.29, 0.01] and the goal reads
   `at [-0.02, 0.11, 0.06] from 0.56,0.18,-0.05`.
4. **`between` is (v, start, end)**, not (at, duration): every window above is written the repo's way (`between(v,
   1.0, 1.4)`, …), matching the plan's beat table.

Three small changes I made to make the scene read (all measured, all inside the plan's "up to two tries" and none of
them touching a number the plan fixes):

- **The reach to the handle came from her hip straight through the bag.** With the plan's grip point alone,
  `check_goals` reported `gal2 PASSES INTO bag` at t+1.5, t+5 and t+6 (10–43 skin points of `LowerArmL` / `FistL`
  inside the mesh). The plan's own beat table already says she reaches for it "above it at (0.54, 0.50, 0.02) by 5.0,
  onto the handle by 5.3", so I added an `over` term (0.097u above the live wire line and 0.13u in front of it while
  she reaches, settling over 5.0–5.3). Faults: 3 moments → 0 over the whole loop; the hand is 0.10u from the bag at
  t+5 (above the handle) and on it by 5.3, before the bag moves.
- **The grip's point was the wire's apex with the wire's radius as `r`,** which puts the palm's *skin* a whole wire
  radius (0.013u) above the wire: `held-4-front-t0.5.jpg` and a `--look … --zoom 3` at t+0.5 showed the fist floating
  over the handle (35 skin points within 0.01u, 0.005u nearest). The point is now the wire's own centre line at the
  apex (0.04u above the origin) with the same `r` = 0.013u, so the palm rests on the wire: the seat's touch reads
  **touching (79 of 475 skin points within 0.01u)** and the close-up shows the fist on the handle. Side effect: the
  reaching waypoint is y 0.487 instead of the plan's 0.50 (0.013u lower); no goal measures it.
- **The nod's amplitude.** The plan says the nod is a `turn('Head')` (never `a.nod` alone, which comes out ~0) and
  gives no number. 0.18 rad came out as a 0.01u dip of the head's middle — invisible; I raised it to **0.3 rad** (17°
  peak) on the plan's two bumps (3.5 and 4.0). Still 20 of 20 and no faults (`joints move as a body can` still passes).

Both plan-lint warnings are handled the way the plan says: **one** long `look` window (0.6–4.6, no overlapping windows)
and the sparkle **not** moved (its real box never meets the bag's: at the payoff the bag's top is 0.403 and the pop
starts at 0.44).

## Where I left the plan, and why (or "Nowhere")

Nowhere in the design. Every goal passes, every beat is at the plan's second, and the only numbers that differ from
the plan's snippet are the four translations above plus the three reading fixes, each measured and each still inside
the plan's own tables. One catalog number differs from the plan's *instruction*: the plan says
`VM(pdc('gal2') + 5, …)` **and** requires `check-piece-costs` to say `0 cost mismatches`; those two cannot both hold —
the scene really builds at `pdc('gal2') + 3` draw calls (the girl's model, the merged table, the merged bag, the burst:
13 dc for the whole vignette, 18 for the card), and declaring +5 gives
`MISMATCH … built {"drawCalls":13} declared {"drawCalls":15}`. I kept the plan's acceptance criterion and wrote **+3**
(its own text also says "so `check-piece-costs` says 0 cost mismatches"), which is now `0 cost mismatches`.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-put-down2.js` and `node --check src/effects/vcat-qw.js`: silent (`SYNTAX-OK`).
- `npm test`:
  ```
  ℹ tests 80
  ℹ pass 79
  ℹ fail 0
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
    0 pair(s) at or above 0.72
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-put-down2$"`: `728 recipes, 0 cost mismatches`
- `node scripts/scene-lint.mjs w1421850`: `## Code check: src/effects/vignettes/q-put-down2.js (scene q-put-down2): 0 errors, 0 warnings` / `nothing found`
- `check_goals` (goals `plans/qwen/goals/073b-oku-build.json`, loop 7), last run:
  ```
  ## All checks: 20 of 20 PASS (with motion, seat and code checks)
  ## Goals: 9 of 9 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
  ## The whole loop, every 0.5 s from t+0 to t+6.5 (numbers only; the T ids differ from moment to moment)
    no measured faults at any moment
  ## Snaps …
    none: everything moves smoothly, through the wrap and the strokes finishing
  ## Motion goals: 10 of 10 PASS
  ## Seat goals: 1 of 1 PASS
    PASS her left hand holds the bag by its handle while she carries and sets it down (t+0.4 to t+2.6): 11 moments, e.g. t+0.4: touching (79 of 475 skin points within 0.01u) (needs ≤ 0.02)
  ```
  Rounds: built as written, the goal lines already passed but the whole-loop scan listed `gal2 PASSES INTO bag` at
  t+1.5, t+5 and t+6 (10–43 skin points of `LowerArmL` / `FistL` inside the mesh — the straight reach from her hip)
  → the `over` waypoint → **20 of 20 PASS, faults 0** → the two reading fixes above (the grip on the wire, the nod at
  0.3 rad) → still **20 of 20 PASS**, `Faults over the whole loop: 0 before, 0 after`.
- `motion` (loop 7): `none: everything moves smoothly, through the wrap and the strokes finishing`; motion goals
  10 of 10 PASS. The beat timeline against the plan's table: `bag` — up 0.22 at t+1–1.4 (the carry), down 0.13 at
  1.8–2.2 (the lowering), **nothing 2.2–5.3** (it stands on the table while she lets go: the `still` goal reads
  `drifts up to 0u and turns up to 0°`), up 0.13 at 5.3–5.7, nothing 5.7–6.0, down 0.22 at 6.0–6.4. `gal2 left hand` —
  on the handle 0.87–2.23 (riding it), off and down 0.18 at 2.6–3.33 (the let-go to her hip), up 0.31 at 4.73–5.7 (the
  reach, then riding the lift), down 0.2 at 6.0–6.4. `gal2 chest` tips 8° at 1.3–1.9 and straightens 3.03–3.33 (the
  bow). `gal2 head` — the plan's `looks` requirement read off the timeline as it asks: turns 64° over t+0.43–2.03 and
  70° over t+3.1–4.6 (toward the bag on the table, one window, no snap), tiny alive glances left at 5.67–5.87 and
  6.37–6.53. The `sparkle` is not in the timeline (a `pop` scales it, it does not move it), so the payoff is checked
  with `seat` instead: hidden at t+0.5/1.4/2.2/5.8 ("sparkle is not in the scene"), 27.4% of the kanji's height at
  t+3.5 sitting **above** the bag (picture y 29.9–35.7 vs the bag's 36–41.5) and 99% visible.
- `node scripts/inspect.mjs w1421850 --goals plans/qwen/qplans/073-oku/goals.json --loop 7 --times
  0.5,1.4,2.2,3.6,4.5,5.8 --out plans/qwen/renders/073-oku`: `## Goals: 9 of 9 PASS`, `no measured faults at any
  moment`, `(no fault close-ups: no measured faults)`.
- `node scripts/orbit.mjs w1421850 --times 1.4,2.2,3.6 --out plans/qwen/renders/073-oku.jpg`: rendered (six views).
- `seat` (t 0.5, 1.4, 2.2, 3.5, 5.8): gal2 87–90% of the kanji's height and **100% visible**, 0.65–0.68 kanji widths
  right of the kanji's middle, overlapping the kanji's box by only 2–6% of its own; the bag 26–27% of the kanji's
  height (goal ≥ 8) and 89–100% visible; the table 20%; the word 100%; everything on the picture (max seat x 73.8 <
  95) and nothing under the meaning label (the lowest thing, the table, ends at picture y 45.3, the label starts at
  47.6). Hand to bag: touching at t+0.5/1.4/2.2, 0.044u at the payoff (her hand is at her hip). Her **face** is only
  14–54% turned at the learner (her own arm and hair over it while she bends to place the bag; 50% at rest, 54% at the
  end) — there is no `faces` goal for her in goals.json and she is turned +30° and looking at the bag by design, so I
  left it; it is the one thing in the scene I would not call perfect.

## What I see in the render (each of the six views, one line each, and any fault left)

From `plans/qwen/renders/073-oku.jpg` (t+1.4 / 2.2 / 3.6 per row):

- **front**: at 1.4 the blue bag is up at her chest by its gold handle above the empty table; at 2.2 she is bent over
  it and the bag stands on the table top; at 3.6 she is upright, her hand is gone and the bag stands alone with the
  gold star above it. Reads as put-down → let-go → it stays.
- **right side**: edge-on — she and the bag are between that camera and the kanji, so the tile is mostly her back and
  the bag's side; review camera only (the seat view has both clear).
- **top**: the strokes, her hair and the bag's top in a line; the table's top under the bag, nothing stacked wrongly.
- **back-left**: from behind, the table and the bag read clearly and she stands to their right; at 3.6 the star is
  between her head and the bag, nothing floating.
- **front-right**: the closest view to the story — the bag on the table top at 2.2 with her hand coming off it, the
  star at 3.6; the table's four legs on the ground.
- **low front**: the whole scene low; her feet and the table's legs on the ground line, the bag and the star above it,
  nobody sinking.
- `plans/qwen/renders/073-oku/t3.6-learner.jpg` (what the learner sees at the payoff): the word 置く, the girl at its
  right, the blue bag on the small table and the star above it — a child can say she put it there and left it.
- No fault left in any view; frames the orbit tiles cut are review-camera framing, not scene faults.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last inspect run lists no possible faults at all:

```
  no measured faults at any moment
  ...
  No measured faults. Still look at the pictures: the numbers cannot see everything.
  (no fault close-ups: no measured faults)
  (no people close-ups: no fault names a person or animal; --people adds them)
```

The notes it does make, and why each is fine:

- `T2 mesh table … is on T1 model gal2 (worn or held)` and `T3 mesh bag … is on T1 model gal2` — the plan's own note:
  `inspect-page.mjs` calls any small mesh whose box crosses a person's box "worn or held", and she stands right beside
  the table and carries the bag past her body, so the boxes necessarily overlap. What checks the same thing is the
  `offset` goal (the bag's middle [−0.02, +0.11, +0.06] over the table top's middle), `clear: table` (nothing sinks
  into it) and the fault scan (no FLOATS ABOVE for the bag: its bottom is 0.17 against a 0.18 top, 0.01u in, so the
  contact is never read as floating). The `held.jpg` close-ups I looked at confirm it: the table stays on the floor and
  the bag rides on her fist while she carries it.
- `T1 model gal2 right hand at [0.15,0.22,0.19]: nearest own body part right knee 0.11u away` — her right hand rests
  at her side by the clip's Idle pose, as the plan says (no second contact).
- `T1 model gal2 left hand at [0.49,0.34,0.15] … nearest other thing T3 mesh bag 0.03u away` (t+0.5) and `0u away`
  (t+1.4) — the hand is on the handle, which is the goal (`touching`, 79 skin points within 0.01u).
- `T1 model gal2: 96% visible (4% behind the bag)` at t+1.4 — the bag is in front of her arm while she carries it past
  her body; the goal (≥ 85) passes at all 18 moments and the learner picture shows both.
- The two `--look … --zoom 3` close-ups I took myself (t+0.5 and t+5.35 from front-right) show the palm's skin on the
  gold wire and the fist outside the bag at both ends of the hold — no fist inside the mesh.