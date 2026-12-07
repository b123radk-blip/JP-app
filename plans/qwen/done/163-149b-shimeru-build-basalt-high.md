# Report: 163-149b-shimeru-build-basalt-high

## What I changed

- `src/effects/vignettes/q-tie-up.js`: replaced the stub with the scene `q-tie-up`, built exactly as the plan
  says: the library `desk` at (0.44, 0, 0.20) turned 90°, the library `parcel` (`parcelG.name = 'parcel'`) at
  (0.45, 0.372, 0.20), the knot cinch `c` from the plan's three `inOut` terms, the sparkle `burst(u, {s: 0.18})`
  popped with the plan's `inOut(v, 3.5, 0.15, 4.05, 0.15)`, `gal2` at (0.81, 0, 0.20) turned −90° with
  `pose('Idle', t)` → `alive(v, {loop: 8.4, look: parcel, lookK: 1})` → `bow(0.4 · inOut(0.9…5.5))` → the two
  `handTo` pulls (s = 0.04 / 0.05 / 0.06 + 0.025 tug) → the head `turn` nod at 5.9–6.5. Loop 8.4 (two Idle
  cycles), every frame a pure function of t, the knot relaxes to loose 6.6–7.8 so the loop closes.
- Two numbers inside the plan's code, both tried with `try_value` first (0.615 and 0.605 both failed touches
  goals; 0.59 keeps all four touches goals PASS):
  1. **Knot re-centre (setup, not per-frame):** the parcel object bakes the knot's geometry around the parcel
     origin, so the plan's `knot.scale` about that origin would sink the knot into the box at c = 1 (its payoff).
     Once at setup I `knot.geometry.translate(-0.125u, -knotY0, 0)` and `knot.position.set(0.125u, knotY0, 0)`
     (`knotY0 = 0.20u`, the knot's own rest height) so the plan's per-frame
     `knot.scale.set(1 + 0.25c, 1 - 0.35c, 1 + 0.25c); knot.position.y = knotY0 - 0.02c·u` cinches the knot about
     its own bottom centre: it flattens, widens and squeezes 0.02 u down on the box top, tails rigid. The object
     file is not changed; both knot goals PASS (down 0.02 u on the last pull, still 3.4–6.4).
  2. **Grip height 0.59 instead of the plan's 0.575:** the blockout's parcel was a plain box (top 0.572), but the
     built parcel's ribbon band tops the box at 0.578 and the tails at 0.586, so at 0.575 both fists passed into
     the box / ribbon band (fault at t+1.5–2, 3, 4–5, 9 skin points). At 0.59 the fists ride the tail strips
     (all four `touches` goals PASS, 36–48 of 475 skin points within 0.01 u) and the pass-through is gone except
     at the payoff apex (below).
- `knot.name = 'knot'` re-stated in the scene so the code check finds the name the goals use (the object already
  sets it; the check wants it in this file).
- Catalog line in `src/effects/vcat-qw.js` already matched the plan (`pdc('gal2') + 1 + 4 + 1`); not touched.
  `check-piece-costs`: 0 mismatches (desk 1 dc, parcel 4 dc, burst 1 dc, gal2).

## Where I left the plan, and why

One goal fails and two whole-loop faults remain; none is fixable inside the code the plan gave me:

1. **`nothing passes through the woman` FAILs at t+3.1–3.7** (4–5 skin points near `FistL`): at the payoff apex
   the left hand rides to z 0.31 + 0.06 = 0.37, but the built `tailA` ends at z 0.328 (0.09 strip + 0.09 drape
   over the box end), not the z 0.37 the plan's tail-tip numbers assume; the wrist is also reach-clamped to
   ~0.34, so the fist's back edge presses into the ribbon band on the box's +z face (z 0.320–0.326, top 0.572).
   The plan's own remedy for this ("the fix is a longer tail (longer `tailA`/`tailB` in the object)") lives in
   the object file, which I must not change. Raising the hand to clear the band (0.605 / 0.615, tried) makes the
   touches goals FAIL at the pull apexes instead (gaps 0.016–0.03 u); 0.59 is the best compromise found.
2. **`tailA` / `tailB` SUNK INTO the parcel body (gap −0.09 u) at t+0–1 and 6–8:** static, present before any
   animation: the object's tail drapes intersect its own ribbon band on the box faces (drape z 0.120–0.128 vs
   band z 0.120–0.126), and the bbox test reads the drape hanging on the face as sunk. Nothing in the scene code
   influences it; it is the parcel object's own geometry.
3. **Seat-level reading (for Opus, design-level, not changed):** the seat numbers say the knot itself is mostly
   hidden from the learner's seat — rays hitting it: 16% at t+1.5, 7% at t+3.1, 0% at t+3.7 and 4.6, 7% at t+6 —
   covered by the parcel's own near top edge (the seat eye sits below the box top, so top-face features hide
   behind it) and by her body while she bends; and the pulls run along z, i.e. toward/away from the seat camera,
   so the pull motion itself is foreshortened there. Her eyes show 0–18% (she looks down at the parcel the whole
   loop, as the plan wants; no eye goal exists). The parcel (71% visible, 18% of the kanji) and the woman (95–
   100%) read fine, and the sparkle and the hands' pull are visible, but if the knot cinch must read from the
   seat, the knot / parcel placement or the pull axis needs Opus's redesign.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-tie-up.js` → prints nothing (OK).
- `npm test` → `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` /
  `0 pair(s) at or above 0.72` / `recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-tie-up$"` → `746 recipes, 0 cost mismatches`.
- `check_goals` (loop 8.4): `All checks: 23 of 24 PASS`; Goals `4 of 5 PASS` (the FAIL line above);
  Motion goals `15 of 15 PASS`; Seat goals `4 of 4 PASS`; Code check `0 errors, 0 warnings`;
  Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`.
- `motion` (loop 8.4): Snaps `none`; timeline against the plan's beats: head/chest bend in t+0.9–1.27 (plan:
  eases into the bend by 1.3) ✓; hands out from t+0.9 and back t+4.43–5.9 / 4.47–6.1 (plan: hands leave 5.2–5.9,
  straighten by 5.9) ✓; head back up + nod t+5.53–6.47 (plan: nod 5.9–6.5) ✓; the pulls (0.04 / 0.05 / 0.06 /
  0.025 u along z) are under the timeline's display threshold and are verified by the motion goals, all PASS;
  knot cinch / relax likewise (goals PASS); loop ends where it starts ✓.
- `node scripts/orbit.mjs w1436570 --times 1.5,3.1,6.0 --out plans/qwen/renders/149-shimeru.jpg` → done.
- `node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json --loop 8.4
  --times 0.5,1.5,3.1,3.7,4.6,6.0 --out plans/qwen/renders/149-shimeru` → report saved; `Goals: 4 of 5 PASS`.
- `seat` at 1.5 / 3.1 / 4.6 / 6 (plus `sees: knot`, `gal2 eyes`): numbers above.

## What I see in the render (each of the six views, one line each, and any fault left)

- front (t+1.5 / 3.1 / 6): the woman stands beside the desk with the ribbon-wrapped parcel, bends over it with
  both hands at the tail ends through the pulls, and stands upright watching the parcel at t+6; her head comes
  close over the knot at the apex (the knot sits on her end of the parcel top).
- right side: from behind her — desk, her back and bent torso over the parcel; the parcel is behind her at this
  angle (review camera only; the learner's seat is the front view).
- top: the parcel box, the red knot dot on the ribbon crossing and her head over it — the cinch reads from above.
- back-left: the clearest review angle — desk, parcel with the red bands crossing on top and the knot, her bent
  over it at t+1.5 / 3.1, standing and looking down at it at t+6.
- front-right: scene reads beside the kanji; parcel, desk and her bent figure all visible.
- low front: she and the desk read at the kanji's height; the parcel top is edge-on from this low angle.
- Fault left in the pictures: at the payoff apex her left fist's back edge touches the ribbon band on the box's
  front face (the 4–5 skin points above); nothing floats, nothing is sunk in the render except the object's own
  tail-over-band overlap noted above.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

Last run's lines:

```
POSSIBLE FAULTS (each has close-ups on the faults sheet, at its worst moment):
  - T4 mesh tailA (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)
  - T5 mesh tailB (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)
  - T6 model gal2 PASSES INTO T2 mesh red/beige #d03040/#c9a06a: 4 skin points inside it, near the bones FistL
```

- tailA / tailB SUNK INTO: the parcel object's own tails drape over the box ends through its ribbon band
  (static from t+0, before any hand moves); the scene code cannot change the object's geometry — left as is,
  reported for Opus.
- gal2 PASSES INTO (FistL, t+3.1–3.7): the payoff-apex left fist against the +z ribbon band because the built
  tail is 0.04 u shorter than the plan's tail tips assume and the wrist is reach-clamped; the plan's fix (longer
  tail in the object file) is outside what I may change — left failing and reported above.
- The report also lists "mesh knot / tailA / tailB: is on T6 model gal2 (worn or held)" at the bent moments:
  that is the bbox-overlap classification (her bent body and hands are around the knot and tails); the
  close-ups show the knot on the parcel and the tails on the box top, with her hands on the tail strips, which
  is what the plan wants.