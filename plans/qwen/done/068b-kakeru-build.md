# Report: 068b-kakeru-build

## What I changed

- `src/effects/vignettes/q-hang-up.js`: replaced the stub with the scene, built exactly as the plan's beat table and
  kit calls say — the woman (`actor('gal', ADULT * u)`, feet at (0.44, 0, 0.14), never walks), the rack (`rackWood`
  merged base+post+arm, brass `peg` with its ball), the coat built about the collar's centre (collar ring, merged
  `coatBody`, `placket`), `coat.userData.flies = true`, the turn 0° → +35° → 0°, the two leans (`bow` + `bump`), the
  nod, the coat's scripted path over the peg and back, and the pitch swing 16 → −14 → 9 → −5 → 2 → 0 through the
  plan's key seconds (each segment a smoothstep `timeline` beat, so nothing jumps at a key).
- `src/effects/vcat-qw.js`: the catalog line, `VM(pdc('gal') + 5, '掛ける (gal): a woman with a red coat turns to a
  little wooden coat rack, lifts its collar over the brass peg and lets go; the coat hangs from the peg and swings
  while she watches, then she lifts it off again and brings it back down', ['gal'])`.
- Renders committed: `plans/qwen/renders/068-kakeru.jpg` (orbit) and `plans/qwen/renders/068-kakeru/` (inspect).

Where I deviated from the plan's literal numbers (all inside the code the plan gave me, each to fix a measured fault
or a broken expression — details in "Where I left the plan"):

1. **Nod expression.** The plan's `a.turn('Head', 0.2 * inOut(v, a, 2.5, 0.4, 0.4))` has a stray `a` argument; read
   as written it can never nod. I used `inOut(v, 2.5, 0.4, 2.9, 0.4)`: the head tips down over 2.5–2.9 (the plan's
   nod window) and is back by 3.3 (motion timeline: head turns at t+2.53–3.27).
2. **Grip k at the wrap.** The plan's `between(v, 0, 0.05) * (1 - between(v, 1.6, 2.0)) + between(v, 3.9, 4.3)` is 0
   at v = 0 but 1 just before the wrap: a snap at the loop seam, and it contradicts the plan's own start pose ("her
   left hand on the collar"). I used `1 - between(v, 1.6, 2.0) + between(v, 3.9, 4.3)` — the same windows the plan
   names (on for the carry and the take-off, off 2.0–3.9 while the coat hangs), and 1 at both ends of the loop.
3. **The resting hand.** The plan's table and layout put the left hand at (0.54, 0.38, 0.24) during 2.0–3.5 (a reach
   window), but the bare Idle clip leaves the fist at (0.55, 0.27, 0) — 0.02u from the swaying coat, which failed
   the goal "her hand is off the coat". I added the plan's reach: `a.handTo('L', (0.54, 0.38, 0.24), k)` with k up
   over 1.6–2.0 (the plan's let-go window) and down over 3.5–3.9.
4. **`toward` from the side.** With the plan's chest→collar vector the fist sank under the coat's top and the scan
   said `gal PASSES INTO coatBody ... LowerArmL` at t+1 and t+4.5. I made `toward` purely lateral (`toward.y = 0`),
   the plan's own fix guidance ("toward more from the side ... keep her arm above the coat's shoulder band"): the
   fist stays at the collar's height beside the ring, the palm still against the ring's outer side.
5. **Elbow pole.** t+4.5 still failed with 6 skin points: the left elbow's default pole (out, down 0.8) sags into
   the rack-side sleeve. `a.grip(..., { down: 0.2 })` lifts the elbow above the sleeves; the fault went.
6. **`flies` on the coat's meshes.** The fault scan reads `userData.flies` per mesh, not per group; with it only on
   the coat group the carried `placket` read FLOATS ABOVE (0.19u). Each coat mesh now carries it too (the plan wants
   flies on the coat, not the rack — unchanged).
7. **Catalog dc.** The plan says `pdc('gal') + 4` (rack 2 + coat 2), but the coat the plan specifies is 3 meshes
   (collar, coatBody, placket): built 15 dc. I declared `pdc('gal') + 5` so `check-piece-costs` says 0 mismatches.
8. Of the plan's import list I did not need `lerp` or `pop`; everything else is imported as listed.

## Where I left the plan, and why

Nowhere — every beat, position and number of the plan is in the scene, with the eight deviations above (each a
measured fault or a broken expression, fixed inside the plan's own code and fix guidance). The motion timeline does
not list the coat: kit props with `userData.flies` are kept out of the beat timeline (they are in the air on
purpose), so the coat's beats were held against the plan through the motion goals instead: up 0.18u at t+0.5–1.3
(plan: rises 0.21u, 0.5–1.2 ✓), swings 12° at t+1.7–2.5 ✓, up 0.1u at t+3.9–4.5 ✓, down 0.21u at t+4.5–5.4 ✓, back
to the carry point by 6.3–7.0 ✓.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-hang-up.js` and `... vcat-qw.js`: printed nothing.
- `npm test`: `ℹ pass 78`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-hang-up$"`: `718 recipes, 0 cost mismatches`.
- `node scripts/scene-lint.mjs w1207610`: `0 errors, 0 warnings`, `nothing found`.
- `motion` (tool, loop 7): Snaps — `none: everything moves smoothly, through the wrap and the strokes finishing`.
- Final `check_goals` (round 4): `All checks: 17 of 17 PASS`, `Goals: 8 of 8 PASS`, `no measured faults at any moment`.
- `node scripts/inspect.mjs w1207610 --goals ... --loop 7 --times 0.5,1.4,2.4,4.6`: `## Goals: 8 of 8 PASS`,
  `no measured faults at any moment`.

Rounds (what I changed → result):
1. Built as written → 16 of 17 PASS; FAIL "hand off the coat" (Idle fist 0.02u from it); faults: placket FLOATS
   ABOVE while carried, gal PASSES INTO coatBody at t+1/3/4.5.
2. flies on the coat's meshes + the plan's resting-hand reach + `toward.y *= 0.4` → 17 of 17 PASS; 1 fault left
   (t+1, t+4.5, LowerArmL in coatBody, 6 points).
3. `toward.y = 0` (purely lateral) → t+1 gone, t+4.5 left.
4. `grip(..., { down: 0.2 })` → 0 faults; 17 of 17 PASS, 8 of 8 goals PASS. Kept.

## What I see in the render (each of the six views, one line each, and any fault left)

- front (t+0.5 / 2.4 / 4.6): she stands beside the word with the red coat, hangs it over the peg's ball, the coat
  hangs from the peg with the ball above the collar, then lifts it off again — the story reads.
- right side: the coat hangs behind her shoulder line at t+2.4 with the peg visible above the collar; no bodies
  through the rack.
- top: the rack's arm reaches toward her over the coat; nothing intersects.
- back-left: from behind she and the rack are clear of each other; the coat hangs on the peg, the kanji unhidden.
- front-right: the lift-over-the-peg and the hang both read; her hand is on the collar ring (inspect: left hand
  0.02u from the collar — the palm against the ring, not inside it).
- low front: the coat and the rack read against the sky:indoor backdrop; no fault left in any view.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last inspect run lists no POSSIBLE FAULTS section: `no measured faults at any moment`, and its hands line reads
`T1 model gal left hand ... nearest other thing T4 mesh collar (orange #e8695a) 0.02u away` (the palm on the ring,
as the plan wants), `gal: 99% visible`, `the kanji: 100% visible`. The held.jpg note `mesh peg: is on model gal` is
the size heuristic noticing the peg's box near her box while she lifts the collar over it — the rack stands on the
ground (`rackWood bottom 0`) and nothing is worn. Seat check: while the coat hangs the peg shows 72% and the collar
81–90% in the learner's picture; mid-lift (t+1.4) her arm passes in front of the collar for a moment, which is the
lift itself and settles by t+1.7.

One thing for Opus, not a fault: the plan asks "would the peg read as part of the rack?" — in the renders the ball
reads clearly against the red collar, so I left the peg and arm at the plan's sizes.