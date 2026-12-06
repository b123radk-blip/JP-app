# Report: 080b-tsukeru-build.md

## What I changed

- `src/effects/vignettes/q-switch-on2.js`: the stub is gone and the scene is the plan's, beat for beat.
  - **The people and the props, as the plan's table.** `actor('gal2', ADULT * u)` with her feet at `(0.40, 0, 0.08)` and
    `group.rotation.y = 30 * D` every frame; the TV group `tv` at `(0.85, 0, 0)` with four named meshes, each with its own
    `.position` at its centre as the plan's kit fact asks (`tvBase` 0.18 × 0.025 × 0.12 at y 0.0125, `tvPost` cyl
    0.028/0.024 × 0.39 at y 0.215, `tvFrame` 0.28 × 0.20 × 0.03 at y 0.50, `screen` 0.24 × 0.16 × 0.01 at (0, 0.50,
    0.021)); the remote as one group named `remote` holding the mesh `remote` (0.03 × 0.016 × 0.075) and `btn`
    (0.012 × 0.006 × 0.012 at (0, 0.011, 0.02)).
  - **The kit calls, the plan's own seconds and points**: `REST/MID/UP` and `SCREEN`, `kU` / `kA` / `kM` crossfades,
    `dip = 0.02u * (bump(v, 1.5, 0.3) + bump(v, 6.1, 0.3))`, `pose('Idle', t)` first, the head nod with each press,
    `alive` with `look: SCREEN` and `lookK: inOut(v, 0.6, 0.4, 6.8, 0.4)`, `grip('L', hand, toward, 0.012u, k)` on the
    hand's live place every frame, then `hold(remote, 'L', group, 0.012u)`, then the remote's own yaw so its long axis
    points at `SCREEN` (that came out at 105° at the lift point against the layout's 110°, so the aim is right).
  - **The screen's light** is a colour and glow blend on the one `screen` material (no new mesh, no light): dark
    #1b2430 → glowing yellow #ffd75e, `emissiveIntensity` 0.2 → 1.1, over 1.75-1.9 and back over 6.5-6.65. The red
    button flashes #d03040 → #ff5060 with each dip (measured: `ff5060` at t+1.65 and t+6.25, `d03040` outside).
  - **The two star pops** at the screen's middle `(0.85, 0.50, 0.06)`, `burst(u, { s: 0.05, color: 0xffe27a })` (already
    `flies`), one at 1.85 gone by 2.4 and one at 2.7 gone by 3.1, never over her face.
- `src/effects/vcat-qw.js`: the catalog line is now
  `VM(pdc('gal2') + 8, 'つける (gal2): a girl presses the TV remote\'s red button at night; the dark screen blazes
  yellow with a star pop, she watches it, and presses it back off', ['gal2'])`. The plan asked for `pdc('gal2')` + the
  TV + the remote + the bursts; the real built cost is `pdc('gal2') + 8` (the first try said 9 and the cost check
  reported `built {"drawCalls":18} declared {"drawCalls":19}`). **The catalog's `models` list also had to change from
  `[]` to `['gal2']`:** with the stub's empty list the app never loaded `gal2`, so `createModel` returned an empty
  group and `inspect` died with `Cannot read properties of undefined (reading 'updateWorldMatrix')`.

### Three numbers I had to change (and why)

1. **`between()`'s third number is the END time, not a length** (`src/effects/vignettes/helpers.js`:
   `between = (v0, a, b) => clamp01((v0 - a) / (b - a))`). The plan's snippets
   pass lengths (`between(v, 1.75, 0.15)`, `between(v, 1.85, 0.25)`), which with that definition are always 0 for
   `v > a` (the slope is negative): measured with the plan's numbers the screen never turned yellow at all
   (`emissiveIntensity` went *negative*, -0.44 at t+2) and **neither star ever appeared** (`pop` k stayed 0). I kept
   the plan's *times* and gave the function end times: the light `between(v, 1.75, 1.9) - between(v, 6.5, 6.65)`, the
   big star `between(v, 1.85, 2.05) * (1 - between(v, 2.15, 2.4))`, the small one `between(v, 2.7, 2.9) *
   (1 - between(v, 2.9, 3.1))`. Verified in the page: `screen` is `1b2430` at t+0.5, `ffd75e` (intensity 1.1) at
   t+2-6.4, `1b2430` again at t+7; `star1` visible 1.9-2.3, `star2` 2.8-3.0. The plan's hand crossfades
   (`between(v, 0.9, 1.3)` …) were already end times and needed no change.
2. **The screen also gets its emissive colour**, not only its diffuse one. With `color` alone the lit screen came out
   a dull olive under the night sky (the close look at t+2.1 before the change: a #b9a55e-ish panel); copying the
   lerped colour into `emissive` (intensity 0.2 + 0.9·lit) makes it blaze #ffd75e, which is what the plan asks for
   ("glowing yellow, emissive, emissiveIntensity about 1").
3. **grip's `toward` is aimed at `(0.85, 0.50, 0.20)` instead of straight at `SCREEN` `(0.85, 0.50, 0.06)`.** With the
   plan's exact vector the scene had 2 snaps: `remote` and `btn` each jumped **0.11u in one frame at t+3.77 → 3.8 and
   again at t+5.67**. Cause: at the mid point the hand sits in front of the screen, so the direction to the screen is
   behind the palm; `twist()`'s angle then sits at its ±1.75 rad clamp near the atan2 wrap and flips sign in one
   frame, which turned the wrist ~180° and threw the remote (it went from 0.01u *below* the hand at t+3.65 to 0.07u
   *above* it at t+3.79 while the hand itself moved 0.01u). Pulling the aim point toward the viewer (z 0.20) keeps the
   wrist inside its turn: `try_value` took `moves smoothly` from FAIL to PASS with `no snaps`, and I checked three
   pull distances — z 0.45 and 0.28 also removed the snaps but left the second lift at exactly 0.05u (the goal's
   limit), z 0.20 leaves 0.06u, so I kept 0.20 (one try of the two allowed). The remote's own yaw still points at
   `SCREEN`, and `SCREEN` is unchanged for the look target and the star pops.
   Also note the plan's snippet `hand.y -= dip` needs the `u`: I wrote `0.02 * u * dipK` so the dip is the plan's
   0.02u, not 0.02 world units (0.077u here).

## Where I left the plan, and why

Nowhere in the story: every beat, every point and every second of the plan is in the code, and every goal says PASS.
The three changes above are numbers inside the plan's own code (a helper's argument convention, an emissive colour,
grip's aim vector), made because the plan's numbers as written did not work; each is spelled out with its measurement.
Two small differences between the plan's table and its code, which I resolved in favour of the code (the plan's own
"the same seconds and points as the checked layout"):

- the press's dip is the plan's `bump(v, 1.5, 0.3)`, i.e. 1.5-1.8, while the table says 1.3-1.7; the motion timeline
  accordingly shows the press at t+1.5-1.8 and t+6.1-6.4.
- the screen goes dark over 6.5-6.65 (the plan's `between(v, 6.5, …)`), while the table says 6.4-6.6.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-switch-on2.js && node --check src/effects/vcat-qw.js` — printed nothing.
- `npm test` — `ℹ tests 80 / ℹ pass 79 / ℹ fail 0 / ℹ skipped 1`,
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `  0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-switch-on2$"` — `728 recipes, 0 cost mismatches`.
- `node scripts/scene-lint.mjs w1610400` — `## Code check: src/effects/vignettes/q-switch-on2.js (scene q-switch-on2): 0 errors, 0 warnings`.
- `check_goals` (card w1610400, goals `plans/qwen/qplans/080-tsukeru/goals.json`, loop 8): `## All checks: 15 of 15 PASS (with motion, seat and code checks)`; Snaps:
  `none: everything moves smoothly, through the wrap and the strokes finishing`; motion goals `8 of 8 PASS`;
  seat goals `1 of 1 PASS` — `PASS the remote stays in her left hand the whole loop: 32 moments, e.g. t+0: touching (63 of 475 skin points within 0.01u) (needs ≤ 0.015)`.
- `node scripts/motion.mjs w1610400 --goals plans/qwen/qplans/080-tsukeru/goals.json --loop 8` — Snaps `none`, and the
  beat timeline against the plan's table, line by line:
  - `gal2, tv, tvBase, tvPost, tvFrame, screen: still` — the TV never moves, as the plan says.
  - head: `t+0.4-1: turns (about the up axis) 43°` (the plan's look starts at 0.6 and eases over 0.4; `alive`'s
    weight shift also turns the head a little, so the tool's window opens slightly earlier) … `t+6.8-7.2: turns
    41°` — she looks at the screen from the first lift to the last hold and back by 7.2, which is what the plan's
    `looks` window [0.6, 6.8] asks for (there is no `looks` goal, so this is the pinned check).
  - left hand: `t+0.6-1.3: moves up 0.34, toward you 0.14, right 0.08` (the lift, ends 1.3) · `t+1.5-1.8: moves out
    and back (up to 0.02u, 7°)` (the first press) · `t+3.4-3.8: moves left 0.1, down 0.07, toward you 0.05` (down to
    the mid point) · `t+5.6-6.4: moves right 0.1, up 0.07, away 0.05` (the second lift and press, merged by the tool)
    · `t+6.8-7.37: moves down 0.34` (back to rest). `remote` / `btn` mirror it: `t+0.7-1.3: moves up 0.4` …
    `t+6.8-7.2: moves down 0.41`.
  - the two goals the plan pins: `PASS her left hand lifts the remote toward the TV to press it (t+0.9 to t+1.5):
    gal2 left hand moves up 0.33u (needs ≥ 0.06)` and `PASS she lifts the remote a second time to press it again
    (t+5.6 to t+6.2): gal2 left hand moves up 0.06u (needs ≥ 0.05)`.
- `node scripts/orbit.mjs w1610400 --times 0.5,2.5,6.2 --out plans/qwen/renders/080b-tsukeru-build.jpg` — rendered.
- `node scripts/inspect.mjs w1610400 --goals plans/qwen/qplans/080-tsukeru/goals.json --loop 8 --times 0.5,1.6,2.5,4.5,6.2 --out plans/qwen/renders/080b-tsukeru-build` —
  exit 0, goals `6 of 6 PASS`, `no measured faults at any moment`.
- `seat` (t 0.5 / 2.5 / 6.2, `sees: gal2 eyes,screen`, `touches: remote:gal2 left hand`): the TV `88.8% of the
  kanji's height`, its `screen` `23.1%`, the girl `144-146%` of it at x 66.9-75.9 (inside the picture), `screen: 100%
  shows in the learner's picture`, `gal2 left hand to remote: touching (55-63 of 475 skin points within 0.01u)`.
- The screen's colours and the star pops were checked in the page directly (the tools list neither a material's colour
  nor a `flies` pop): `screen` `1b2430` at t+0.5 and 7.0, `ffd75e` with intensity 1.1 at t+2-6.4; `btn` `ff5060` at
  t+1.65 and 6.25; `star1` visible with scale 0.3→0.96 over t+1.9-2.2 and hidden by 2.4, `star2` visible 2.8-3.0.

## What I see in the render

(`plans/qwen/renders/080b-tsukeru-build.jpg`, six angles × t+0.5 / 2.5 / 6.2, plus the inspect sheets)

- **front:** the kanji つける with the girl to its right, one hand raised with the remote, and the TV a dark panel on
  a post beside her; at t+2.5 and 6.2 the panel is a lit yellow rectangle. Nothing floats: her feet and the TV's base
  are both on the ground line.
- **right side:** she is seen from her side, the remote held up in front of her chest, the TV beyond it; her body turn
  toward the TV reads.
- **top:** her head, the post and the panel's edge; the TV stands where the plan puts it, behind-right of her.
- **back-left:** from behind she faces the screen with the TV in front of her — the "watching" pose from the other side.
- **front-right:** the clearest view of the story: word, her raised hand with the remote pointing at the panel, and
  the panel lit at t+2.5 / 6.2.
- **low front:** she stands fully in the picture; the white disc beside her is the night sky's moon, not a prop.
- Close looks I took (and then deleted, they are not part of the commit): the screen at t+2.1 from the front shows the
  star clearly at about a quarter of the screen's width; the hand at t+1.6 from front-right shows the remote resting
  **against** her palm with the red button on top and its long axis toward the panel — no part of the fist inside it.
- Faults left: none measured. Two things I would flag to Opus rather than change (both are design numbers the plan gave):
  - **her eyes are hidden while the hand is up.** `seat` measures `gal2 eyes: 15% shows (t+2.5)` and `16% (t+6.2)`,
    covered by "own body: hand, arm or hair" (13 rays of 22 at t+2.5, 8 of 15 at t+6.2); at t+0.5, with the hand
    down, it is 61%. The
    plan's UP point (0.63, 0.62, 0.12) is at chin height and her body is turned 30°, so from the seat the raised arm
    crosses her face exactly during the payoff. There is no `sees` goal for it and the joints check passes (the hand
    is 0.12u from her eyes, beside the face, not over it), but "she watches it glow" reads more as a silhouette than
    a face. Lowering the lift point would break the plan's own `moves` goals, so I left it.
  - **the star pop disappears into the lit screen.** Once the panel blazes #ffd75e the star (#ffe27a, 0.05u) is a
    barely lighter shape on it (visible in the t+2.1 close look); it reads during the 0.15s switch and in the dark.
    A whiter star (0xfff8d0) or a bigger `s` would keep it; both are the plan's numbers, so I did not change them.
  - The remote itself is small and dark (#23272e on a night sky): 4.5% of the kanji's height on the seat map. Up close
    it reads (dark body, red button); at the seat the story still reads because the hand moves toward the panel and
    the panel lights up.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

`## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)`

- `PASS the TV shows big: 18 moments, e.g. t+0: shows 43% as big as the kanji (needs ≥ 12)`
- `PASS the screen shows too: 18 moments, e.g. t+0: shows 20% as big as the kanji (needs ≥ 8)`
- `PASS the learner sees the girl: 18 moments, e.g. t+0: 100% visible (needs ≥ 85)`
- `PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)`
- `PASS nothing passes through the girl: 18 moments, e.g. t+0: nothing passes into it`
- `PASS nothing passes through the TV: 18 moments, e.g. t+0: nothing passes into it`

Whole loop, every 0.5 s: `no measured faults at any moment`. POSSIBLE FAULTS: **none** — the sheets say
`(no fault close-ups: no measured faults)` and `(no people close-ups: no fault names a person or animal; --people
adds them)`. What the report does list, and why each is fine:

- `T1 model gal2: touches the ground line`, `T2 mesh tvBase: touches the ground line` — both stand on the floor.
- `T3 mesh tvPost: touches T2 mesh tvBase`, `T4 mesh tvFrame: touches T3`, `T5 mesh screen: touches T3` — the TV is
  one fixture: the post on its base, the frame on the post's top, the screen on the frame's front face.
- `T6 mesh remote / T7 mesh btn: is on T1 model gal2 (worn or held: check it sits right in the close-ups)` — the
  close-ups (`held.jpg`) show the remote against her left palm, outside the fist; `seat` measures `touching (63 of
  475 skin points within 0.01u)` and `gal2 left hand` is 0.04u from the remote.
- `T8 mesh star1 (yellow #ffe27a): in the air on purpose (an effect: a star, a heart)` — a `burst`, `flies` by design.
- `Hands: gal2 left hand at [0.61,0.59,0.07]: nearest own body part eyes 0.12u away` — beside the head, not over the
  face (see the eyes note above); the joints check passes.
- `Bodies passing into things: none`.