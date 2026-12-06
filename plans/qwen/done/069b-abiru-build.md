# Report: 069b-abiru-build

## What I changed

- `src/effects/vignettes/q-shower.js`: replaced the stub with the scene, exactly the plan's structure — `gal2` at
  `(0.62, 0, 0.05)` turn 0, the stand (`pipe` + `sHead`, merged, `sHead` flies) with its foot at `(0.95, 0, −0.05)`,
  the water (`many(DROP(u), 44)`, named `water`, flies) at `(0.64, 0, 0.02)`, loop 7 s. Beats as the plan's table:
  hands up 0.8–1.2 and down 5.4–5.8, head back `a.turn('Head', -0.3 * inOut(v, 1.2, 0.8, 4.8, 0.8))`, two bounces
  `+0.025u * (bump(v, 2.4, 0.4) + bump(v, 3.6, 0.4))`, water `k` fading in 1.3–1.6 and out 5.2–5.5, each drop a pure
  function of `v` (phase `rand(i, 3)`, fixed x/z `rand(i, 1)`/`rand(i, 2)` within ±0.08, 0.55 s cycle, gone in the last
  2% of the cycle).
- `src/effects/vcat-qw.js`: the catalog line is now `VM(pdc('gal2') + 3, '浴びる (gal2): ...', ['gal2'])` as the plan
  says (woman + stand 2 + water 1).

Three things the plan's text could not be followed literally; all three are fixed inside the plan's own numbers (no
design change):

1. **`between`'s arguments.** The plan imports `between` from `./timeline.js` and writes it as `between(v, at, dur)`
   (`between(v, 0.8, 0.4)`, `between(v, 1.3, 0.3)`, ...). The repo's `between` lives in `./helpers.js` and takes
   `(start, end)`: `between(v0, a, b) = clamp01((v0 − a) / (b − a))`. Taken literally, `between(v, 0.8, 0.4)` is a
   *falling* ramp — the hands never rose and the water never came on (round 1: 11 of 15 PASS, both `moves up` goals and
   the `spread` goal failing with "0 of 0 water"). I converted each pair to the repo convention, keeping the plan's
   times exactly: `(0.8, 0.4)` → `between(v, 0.8, 1.2)`, `(5.4, 0.4)` → `between(v, 5.4, 5.8)`, `(1.3, 0.3)` →
   `between(v, 1.3, 1.6)`, `(5.2, 0.3)` → `between(v, 5.2, 5.5)` — the same windows the plan's prose names ("fades in
   1.3–1.6", "hands at her sides by 5.8"). `timeline` was in the plan's import list but no beat uses it (the plan's own
   kit calls use `between`/`inOut`/`bump`/`rand`), so I left it out.
2. **`handTo` needs world space.** The effect group sits at the kanji's height, so the plan's local targets are not
   world points; cached as-is the hands reached down-forward (round 2: 13 of 15, hands "up 0.06, toward you 0.17").
   Like `q-call.js`, each frame the target is `group.localToWorld(...)` of the plan's point — same numbers
   `(0.42 / 0.82, 0.76, 0.12)`.
3. **The water's fall formula.** The plan gives three inconsistent ones: `y = 1.00 − 1.6*u*frac(...)`, then
   `y = 1.00 − 1.0*fall`, then "every drop stops at y 0.99". The first two would fall the drops the full height —
   straight through her head and body, which the plan forbids ("gone at its stop, never at her body", and the `clear`
   goal). I used the stop height the layout was checked with (`layout.json` parks the 44 drops at 0.97, "their stop
   height"): drops run y 1.00 → 0.97 over the 0.55 s cycle and shrink to 0 in the last 2% of it, exactly the plan's
   scale formula. Measured, her head's top is at 0.96, so the drops vanish about 0.01u above her hair — they read as
   water landing on her head, not as a float beside it. Note the geometry leaves only ~0.06u between the shower head's
   bottom (1.02) and her head: the "stream" is a dense spray right over her head rather than a long fall. That is the
   plan's fixture height, not something I changed.

## Where I left the plan, and why

Nowhere — every beat, number and prop is in, with the three conversions above (all inside the plan's own values).

## Checks

- `node --check` on both changed files: printed nothing.
- `npm test`: `ℹ pass 78`, `ℹ fail 0`, `content check ok: 855 cards ... recipe check ok`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-shower$"`: `718 recipes, 0 cost mismatches`.
- Goals (last run, `check_goals`, loop 7): **15 of 15 PASS** — "All checks: 15 of 15 PASS (with motion, seat and code
  checks)"; Goals 6 of 6, Motion goals 8 of 8, Seat goals 1 of 1, Code check 0 errors 0 warnings. Whole loop: "no
  measured faults at any moment". Snaps: "none: everything moves smoothly, through the wrap and the strokes finishing".
  - Rounds: round 1 (plan literal) 11 of 15 → fixed `between` → round 2: 13 of 15 → fixed the world-space hand targets
    → round 3: 15 of 15 (kept; nothing changed after).
- `motion` (loop 7) against the plan's beat list: hands "t+0.8-1.2: moves up 0.48/0.49" (plan: rise 0.8–1.2), head
  "t+1.33-1.87: tips 14°" and back "t+4.9-5.47: tips 15°" (plan: back 1.2–2.0 ≈17°, held to 4.8, forward by 5.6 — the
  sampled tips are a few degrees under 17° because of the smooth ease, the window and hold match), bounce moves at
  "t+2.67-2.8" and "t+3.6-4" (plan: bumps at 2.4–2.8 and 3.6–4.0), hands down "t+5.4-5.8" (plan: 5.4–5.8); `gal2,
  shower, pipe: still` otherwise; Snaps: none.
- `seat` (t 0.5, 1.5, 2.6, 4, 5.5): water "0 shown" at 0.5 and 5.5 (off at both ends), "44 shown; spread x 0.16u, z
  0.15u, not lined up" from 1.5 to 4, the drops' box over her head (screen y 21–24, her head at ~22, overlap with
  gal2 44–63%); gal2 137–139% of the kanji's height, kanji and her 100% visible; the stand 34% box area.
- `node scripts/orbit.mjs w1547450 --times 1.5,2.6,4.0 --out plans/qwen/renders/069-abiru.jpg` and
  `node scripts/inspect.mjs w1547450 --goals ... --loop 7 --times 0.5,1.5,2.6,4.0,5.5 --out plans/qwen/renders/069-abiru`
  — report in `plans/qwen/renders/069-abiru/report.txt`, "Goals: 6 of 6 PASS", "No measured faults."

## What I see in the render (each of the six views, one line each, and any fault left)

- front: at t+0.5 she stands Idle under the stand with no water; from t+1.5 both hands are up beside her head and the
  blue drops sit on her hair; the head tip is subtle but visible in profile.
- right side: the pipe behind her, the arm reaching over, the drops over her head; the stand reads as a fixture, not
  a body part.
- top: the arm's cantilever over her and the drop column centred on her head — nothing beside her.
- back-left: hands up, head under the shower head, drops on it.
- front-right: the pose reads clearly — fists up at the sides of her head, water on the head.
- low front: same; at t+5.5 the water is gone and her hands are coming down (k = 0.75 there, as the plan's window says).
- No fault left: the only thing I note is the plan's own geometry — with the shower head at 1.02 and her head top at
  0.96 the fall is ~0.06u, so the water reads as a spray landing on her head rather than a long stream. The plan's
  escape hatch (wider head, rBot 0.085, bottom y 1.00) was not needed: the head shows at 22.5% of the kanji's height
  and the drops land on her hair.

## Inspection (POSSIBLE FAULTS lines of the last run)

"No measured faults." — nothing to justify. Supporting lines from the same run: `T1 model gal2: touches the ground
line`, `T2 mesh pipe: touches the ground line`, `T3 mesh sHead: in the air on purpose` (the plan's `flies`), bodies
passing into things: none, hands: "right hand ... nearest own body part right shoulder 0.28u away" (at t+5.5, mid-way
down the plan's 5.4–5.8 window), learner's seat: gal2 100% visible, the shower 94% visible, the kanji 100% visible.