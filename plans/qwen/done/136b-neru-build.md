# Report: 136b-neru-build

## What I changed

- **`src/effects/vignettes/q-sleep.js`** — replaced the stub with the `q-sleep` scene, exactly as the plan's Code section
  describes, exported as `SCENES`.
  - The **bed** is the library object: `OBJECTS['bed'](u * 1)`, `bed.name = 'bed'`, placed at `(B.maxX + 0.72*u, floor,
    0.02*u)`. No own pillow or blanket (the object carries its own white pillow and blue blanket). Head at −x, toward the
    kanji, unchanged.
  - The **sleeper** is `actor('guy2', ADULT * u)`, rolled onto his side with the whole-group turn
    `rotation.order = 'YXZ'; rotation.set(0, 0, Math.PI/2)` and `position.set(B.maxX + 1.20*u, B.minY + 0.30*u, 0.02*u)`,
    head toward −x on the bed's pillow, face toward the learner. No bone turns fight the roll.
  - **Alive**: `p.alive(v, { loop: 8, seed: 5 })` right after `p.pose('Idle', t)`, no `look` target.
  - **The yawn**: `p.toMouth('R', bump(v, 0.5, 1.2))` (see "Where I left the plan" — the plan wrote `bump(v, 0.5, 0.8)`).
  - **The nuzzle**: `p.turn('Head', 0, 0.35 * inOut(v, 4.3, 0.8, 5.7, 0.8))` — about 20° into the pillow and back.
  - **The Z letters**: `['Z','z','Z','z'].map(...)` → `label(u, c, '#4a5ac0', 0.1 + 0.03*i)`, named `z1`..`z4`,
    `userData.flies = true`; each frame `f = (v - 1.6 - i)/2.3`, `k = f>0 && f<1 && v<7 ? sin(π f) : 0`,
    `pop(zs[i], k, B.maxX + (0.30 + 0.03*i + 0.10*f)*u, B.minY + (0.62 + 0.45*f)*u, 0.18*u)`.
  - **The slippers**: two rose boxes `0.09 × 0.05 × 0.24` (#e06070), `slipper-l` at x 0.88 and `slipper-r` at x 1.01, both
    z 0.42, on the floor in front of the bed. Nothing else moves.
  - Imports exactly as the plan lists (`label, pop, ADULT` / `bump, inOut` / `actor` / `OBJECTS` / `solidProp` / `G`), plus
    `THREE` and `acts` (both needed for the standard `acts(ctx, t, loop)` → `v` pattern every scene uses).
- **`src/effects/vcat-qw.js`** — the `q-sleep` catalog line: kept the type, listed the model (`['guy2']`) and set the cost
  to `pdc('guy2') + 1 + 2 + 4` (the man 6, the bed object 1, two slippers 2, four Z labels 4 = 13) with a description.

## Where I left the plan, and why

One number: the yawn bump is `bump(v, 0.5, 1.2)`, not the plan's `bump(v, 0.5, 0.8)`.

The plan's Code section writes `bump(v, 0.5, 0.8)`, but its own goals note says "the yawn's hand is at its mouth around
0.9 to 1.3" and the blockout reach is `t:[0.5, 1.4]`. The goal `his right hand rises to his mouth in the yawn` measures
the **net displacement** of the hand across the window `[0.5, 1.3]`. With `bump(v, 0.5, 0.8)` the hand rises to the mouth
(peak ~0.9) and returns to rest exactly at t+1.3 — the window's end — so the net displacement over `[0.5, 1.3]` is ~0.01u
and the goal FAILs ("0.01u, needs ≥ 0.08; all of it: back where it started"). `measure` confirmed: hand at `[0.93, 0.16,
-0.05]` at t+0, out to `[0.53, 0.35, 0.14]` at t+0.9, back to `[0.93, 0.17, -0.07]` at t+1.3.

I lengthened the bump to `bump(v, 0.5, 1.2)`: the hand rises to the mouth (peak ~1.1), is still ~87% up at the window's
end t+1.3, and returns to rest by ~1.7 — so "his hand is back at his side" during the settle, and it matches the blockout
reach `t:[0.5, 1.4]` better than the 0.8 bump did. Net displacement over `[0.5, 1.3]` is now 0.44u (PASS). This is the
one number I changed; the beat's timing intent (yawn ~0.5–1.3, hand back at the side to settle) is preserved.

Everything else is exactly as the plan wrote it. (The `z1` code-check **warning** — "the goals name z1 but no prop is
named that" — is a false positive: the code names the Z letters dynamically, `z.name = 'z' + (i + 1)`, as the plan
specifies, and the goals/motion tools resolve `z1`..`z4` correctly. It is a warning, not an error.)

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-sleep.js` → `q-sleep OK`; `node --check src/effects/vcat-qw.js` → `vcat OK`
- `npm test` →
  `ℹ tests 91 / ℹ pass 90 / ℹ fail 0 / ℹ cancelled 0 / ℹ skipped 1`,
  `content check ok: 855 cards ... recipe check ok`, `0 pair(s) at or above 0.72`
- `node scripts/check-piece-costs.mjs vignette "^q-sleep$"` → `741 recipes, 0 cost mismatches`
- `motion` (loop 8) → `Snaps: none`; `Motion goals: 6 of 6 PASS`. Beat timeline holds against the plan:
  `guy2 right hand: t+0.5-1.7: moves out and back (up to 0.48u, 142°)` (yawn);
  `guy2 head: t+4.27-4.93 tips 16°` and `t+5.33-6.4 moves back` (nuzzle in 4.3–5.1, back 5.7–6.5); `z1` up 0.33u (goal).
- `check_goals` (loop 8) → `All checks: 14 of 14 PASS`.
- `seat` (t 0.3, 1.0, 2.2, 4.8, 7.0; `sees guy2 eyes`) → eyes 77–83% shows (needs 60); bed 33.5% of kanji height, box area
  23.1%; Z letters pop and drift (z3 at 16.7% of kanji height at t+4.8) and all gone by t+7.
- `inspect` (loop 8, times 0.3,1.0,2.2,4.8,7.0) → `Goals: 5 of 5 PASS`, `no measured faults at any moment`.
- `orbit` → `plans/qwen/renders/136-neru.jpg` (six angles, two moments each).

## What I see in the render (each of the six views, one line each, and any fault left)

- **front** (t+1, +2.2, +4.8): the man lies on his side facing the learner, head on the white pillow, body on the blue
  blanket, headboard toward the kanji; rose slippers stand in front; blue Z letters rise above his head; moon in the sky.
- **right side**: the bed seen end-on — the headboard, the pillow with the man's head, the blue blanket and the slippers;
  the man lies flat along the bed.
- **top**: looking down the bed — the man's body on the blanket, his head on the pillow, the slippers in front; a clear
  sleeping-in-a-bed layout.
- **back-left**: from behind the bed — the man's back and the blanket, the pillow at the near end.
- **front-right**: the man and bed at an angle, the Z letters stacked up and to the right.
- **low front**: the learner's low view — the man lying in the bed, the pillow, the slippers, the moon; reads as sleeping.

No fault left. The orbit framing cuts some tile edges (the review camera), which is not a fault.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine)

The last inspect run reports `No measured faults at any moment` and `No measured faults` per moment — there is no
POSSIBLE FAULTS section to list. For reference, what it did measure and confirm is fine:

- `T1 bed / T2 slipper-l / T3 slipper-r`: all touch the ground line. `T4 guy2`: touches `T1 bed` (his side rests on the
  blanket's top, head on the bed's own pillow) — not a fault, that is 寝る.
- Bodies passing into things: `none`.
- Hands: the right hand at rest sits on the bed box (`0u away, inside its box`) between yawns — it is resting on the bed,
  which is where a sleeping hand belongs, and it rises to the mouth only during the yawn. The left hand is 0.17u from the
  bed (at his side). No hand-through-body.
- Seat visibility: guy2 90–95% visible (the rest behind the bed's blanket, as it should be), bed 90%, kanji 100%.