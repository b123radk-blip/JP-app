# Plan 208: 戸 "door" (card w1266970), new scene `q-door-to`

Card: w1266970
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

## Ideas
1. Two people stand on opposite sides of a wooden panel set into a wall, and one knocks and waves through the narrow gap at its edge. The other slides the panel sideways, and both lean in face to face through the wide opening left behind. Scores: instant 3, story 3, life 3, new 3, sense 3 = 15
2. [no person] A cat waits in the rain beside a wooden panel in a wall, pawing at it and watching the warm light beyond. A gust of wind nudges the panel and it swings open inward, and the cat slips straight through into the dry light. The cat shakes off the rain inside, the panel still swung open behind it. Scores: instant 3, story 3, life 2, new 3, sense 3 = 14
3. A person carrying a heavy bag pushes on a wooden panel in a wall, but it moves only a little before catching. The person pulls it fully open with both hands, steps through, and lets it swing shut behind them. Scores: instant 2, story 2, life 2, new 1, sense 3 = 10

**Pick: idea 2**

Settled: idea 2 (tested on a fresh model before the plan)

Payoff: 3.0 s: the gust swings the door open by itself and the warm light shows through the doorway; 0.2 s after
the payoff (3.2 s) the cat walks through into the light, and at 4.8 s it shakes off the rain inside while the door
stays open behind it (the shake holds until 6.0 s).

Child test, one sentence: a big wooden panel in a wall swings open by itself and a cat walks straight through it
into the warm light — what is on screen *is* a door.

No verb template applies (no person acts on a thing; the wind opens the door). `Verb:` none.

Skills: animate-beats, read-from-the-seat, pose-a-person (the cat is a static model moved by hand, as in `q-cat`)

## Layout (checked with plan_check: 25 of 25 PASS, no snaps, no TOO FAR; only the two probe goals are BUILD)

All lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner. Layout file:
`plans/qwen/qplans/208-door/layout.json`; goals: `plans/qwen/qplans/208-door/goals.json`.

- **The door** is a hinged leaf, not the library `door` object: the library door bakes `opts.open` in when it is
  built (`src/effects/pieces/objects/door.js` reads it once), so it cannot swing during the loop, and the swing is
  the whole meaning. The leaf is a plain box on a hinge pivot, exactly as plan 138 did; the library door is only
  the size reference (0.477 × 1.06). Leaf: box 0.46 × 1.0 × 0.05, `#8a5a30`, hinge at **x 0.55, z 0** (the holder
  origin; `pivot: [-0.23, 0, 0]`), leaf spanning x 0.55–1.01 when shut. It turns 0° → 75° (free end sweeps to
  x 0.67, z −0.44, away from the learner, into the house) and back.
- **The knob** is a gold ball r 0.022, `#f4c445`, 0.42u from the hinge, 0.07u proud of the leaf's front face
  (shut: (0.97, 0.55, 0.07); open: (0.726, 0.55, −0.388)). In the built scene the knob is a **child of the hinge
  group** at local (0.42, 0.55, 0.07) — never a separately keyed mesh. (The layout keys it separately only so
  plan_check can measure the arc; at t+2.5 and t+7.25 it reports `SUNK INTO door`, but that is the rotated leaf's
  axis-aligned bounding box, not the real leaf: the knob sits 0.07u off the leaf centreline, ball radius 0.022,
  leaf half-thickness 0.025, so it clears the leaf by 0.023u. Mounting it on the hinge removes the fault.)
- **The curtained window** is the library `window` (0.53 × 0.636 × 0.064) at (0.275, 0.5, 0.01), set into the
  front face of `wallL` — house context beside the door, and its bottom (0.5) is above the cat's top (0.365),
  so the cat never covers it. Its cost is the library object's draw calls, on top of the kit shapes below.
- **The wall** is three `#5b6470` boxes at z −0.03, depth 0.06: `wallL` 0.55 × 1.15 at x 0.275 (spans 0–0.55),
  `wallR` 0.44 × 1.15 at x 1.32 (spans 1.10–1.54), `lintel` 0.55 × 0.2 at (0.825, 1.0) (spans x 0.55–1.10,
  y 1.0–1.2). No frame posts: a post at the opening edge is pierced by the swinging leaf.
- **The room light** is a warm box 0.44 × 0.9 × 0.02, `#ffd27a`, at (0.79, 0, **−0.55**). It is deeper than the
  leaf's reach (max z −0.44), so the leaf never crosses it; the learner sees it only through the doorway, only
  when the door is open (55% visible at t+4.5, goal ≥ 40).
- **The cat** is the Everything Library model `cat` (`createModel('cat', { height: 0.35 * u })`, as in `q-cat`),
  a static model with no clips or bones: moved by position and whole-group turn only, plus the bob/roll below.
  Measured size: 0.39 long × 0.35 high × 0.11 deep sideways. It waits at **(1.18, 0, 0.18)**, turned −90°
  (facing the door, i.e. facing −x). Its path is two legs, not a diagonal: first across to x 0.88 at z 0.18
  (3.2–3.9 s), then in to z −0.32 at x 0.88 (3.9–4.6 s). A diagonal cuts the wallR corner (x ≥ 1.10) and the
  swung leaf; the two legs clear both (plan_check: `clear: cat` PASS).
- **The rain** is a `many()` pool of 24 pale drops (0.012 × 0.09 × 0.012, `#9fc8e8`) spread over x 1.02–1.32,
  z −0.08–0.28, y 0.12–0.78 (`spread: rain` PASS: x 0.30, z 0.36, line 0.19). In the built scene the drops fall
  (y decreases, reset at the top) and lean slightly; the pool is `flies: true`. Rain falls outside the door the
  whole loop.
- **The gust** is three thin white streaks (0.55 × 0.02 × 0.02, `#ffffff`, `flies: true`) at y 0.45, 0.65, 0.85,
  z 0.30, sweeping from x 1.35 to 0.35 during 1.2–2.0 s (the layout keys one representative streak; the built
  scene makes three, staggered 0.1 s apart).

## Beats (loop 8 s; nothing moves while the strokes draw)

| When | What |
|---|---|
| 0.0–1.2 | Rest. The door is shut; the cat waits in the rain at (1.18, 0, 0.18), turned −90°, pawing: whole-group roll wobble ±0.06 rad at about 2 Hz and a small front bob (the cat has no paw bones — this is the whole-body stand-in from `q-cat`'s gait). The rain falls. |
| 1.2–2.0 | **The gust.** The three streaks sweep past the door from right to left. The cat flinches once (a quick roll wobble, 1.3–1.6 s). |
| 2.2–3.0 | **The door swings open by itself**, 0° → 75° about its left hinge, away from the learner. The warm light shows through the doorway. |
| 3.2–3.9 | The cat walks across to x 0.88, still at z 0.18, facing −x (padding bob: y +0.015·\|sin(9v)\|, roll ±0.04). |
| 3.9–4.6 | The cat walks in through the doorway to (0.88, 0, −0.32), by the warm light. |
| 4.8–6.0 | **Payoff held:** the cat shakes off the rain inside — whole-group shake, rotation.z ±0.10 at about 9 Hz and rotation.y ±0.08, easing in and out over 0.2 s. The door stays open behind it. |
| 6.0–6.5 | The cat walks back out through the still-open doorway to (0.88, 0, 0.18) — the entry path in reverse. |
| 6.5–7.0 | The cat walks back to its waiting place (1.18, 0, 0.18), turned −90°. |
| 7.0–7.6 | The door swings shut, 75° → 0°, once the cat is clear of the doorway. |
| 7.6–8.0 | Rest, exactly as at t 0. The loop closes. |

## Code

- `src/effects/vignettes/q-door-to.js` is a stub: replace it with the scene `q-door-to`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and
  the card already uses it (`"vignette": {"type": "q-door-to"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-door-to': VM(...)`): rewrite it with the real description,
  `['cat']`, and a cost that passes the cost check — leaf + knob one `solidProp` (1), walls + lintel one
  `solidProp` (1), room light (1), rain `many()` (1), gust streaks one `solidProp` (1) = **5**, plus the window
  object's draw calls (the builder confirms the total with `check-piece-costs`).
- Imports (every helper, with its file): `acts`, `timeline`, `between`, `inOut`, `bump` from `./timeline.js`;
  `createModel` from `../models.js`; `many` from `../pieces/kit-things.js`; `solidProp` from
  `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`; `THREE` from `three`. No `actor` / `model-kit`:
  the cat is a static model, as in `q-animals.js` (`q-cat`).
- **The hinge:** `const hinge = new THREE.Group(); hinge.position.set(B.maxX + 0.55 * u, B.minY, 0);`
  `hinge.rotation.y = 75 * (T.open - T.shut) * Math.PI / 180` with
  `timeline(v, { open: [2.2, 0.8, 'out'], shut: [7.0, 0.8] })`. The leaf is
  `solidProp([[G.box(0.46 * u, 1.0 * u, 0.05 * u, 0.23 * u, 0.5 * u, 0), 0x8a5a30]], 0.15)`, named `'door'`;
  the knob `solidProp([[G.sphere(0.022 * u, 0.42 * u, 0.55 * u, 0.07 * u), 0xf4c445]], 0.3)`, named `'knob'`,
  added to the hinge (both children of `hinge`, so they swing together and the knob is never measured against
  the leaf's bounding box). Two raised panels on the leaf's front are optional; if added, keep them inside the
  0.46 × 1.0 slab and inside the same `solidProp`.
- **The wall and the light** are static `solidProp`s at the places in the Layout table; name them `'wallL'`,
  `'wallR'`, `'lintel'`, `'room light'`. The light's material is emissive (`solidProp(..., 1)`). The window is
  `createObject('window')` at (0.275, 0.5, 0.01), named `'window'`, as in the other scenes that place library
  objects.
- **The cat:** `const cat = createModel('cat', { height: 0.35 * u })`, named `'cat'`. Position and turn are pure
  functions of `v` from the beat table (interpolate between the keys in `layout.json` with `between` / `inOut`,
  never state): waiting (1.18, 0.18) until 3.2, across to (0.88, 0.18) by 3.9, in to (0.88, −0.32) by 4.6,
  inside until 6.0, then the entry path in reverse: out to (0.88, 0.18) by 6.5 and back to the waiting place
  by 7.0, waiting until 8. Turn −90° (facing −x) at all times. No shrink reset: the cat walks back out while
  the door is still open, and the door shuts after it. While walking (3.2–4.6) add the
  padding bob; while pawing (0–1.2) and flinching (1.3–1.6) add the roll wobble; while shaking (4.8–6.0) add
  the shake. `cat.group.rotation.y = -Math.PI / 2` plus the shake's small y-wobble only inside the shake window.
- **The rain:** `many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24)`, named `'rain'`,
  `userData.flies = true`. Each drop falls from y 0.78 to 0.12 and resets (a pure function of `v` and its
  index, e.g. `y = 0.78 - ((v * 0.55 + i * 0.17) % 0.66)`), spread over x 1.02–1.32 and z −0.08–0.28 as in the
  layout; lean the drops 0.15 rad about z so they read as falling rain, not upright bars.
- **The gust:** one `solidProp` of three white bars (0.55 × 0.02 × 0.02) at heights 0.45, 0.65, 0.85, z 0.30,
  named `'gust'`, `userData.flies = true`; visible only 1.2–2.0 s, x easing 1.35 → 0.35 (`inOut`), the three
  bars staggered by 0.1 s in their start. Scale 0 outside the window (never leave a hidden bar at scale 1).
- `objects.json` is empty on purpose: the only thing the meaning rests on is the swinging door, and the
  library `door` cannot swing (its `opts.open` is baked at build time), so the leaf is drawn as a hinged box —
  the same decision plan 138 made for its door. The library door's size (0.477 × 1.06) is the leaf's reference.

## Goals and checks

- After every change: `check_goals` with card w1266970, goals `plans/qwen/qplans/208-door/goals.json`, loop 8.
  Then the usual checks: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-door-to$"`, `node scripts/motion.mjs w1266970 --goals
  plans/qwen/qplans/208-door/goals.json` (Snaps: none; door turns 75° at 2.2–3.0 and 7.0–7.6).
- Then one full inspect run and the orbit render, looking above all at: the leaf's free end clearing the cat
  as it walks in (t 4.0–4.6), the knob riding the leaf (t 2.6), the cat dry and shaking in the light (t 5.2),
  and the rain outside only. The `sees door` goal is measured on the leaf while shut; the `big cat` goal at
  the waiting place.
- `plan_check` last run: `Goals the layout can check: 25 of 25 PASS (2 more only once built)`, `PASS moves
  smoothly: no snaps`, and two residual fault lines, both mounting artefacts the built scene avoids: `knob
  SUNK INTO door` at t+2.5 only — the bounding-box artefact explained under "The knob" above (the built
  scene mounts the knob on the hinge) — and `window FLOATS ABOVE the ground line (gap 0.5u)`: the window's
  back half is embedded in `wallL`'s front face, so it is mounted in the wall, not floating; the blockout's
  support test only counts contact from below.

## Commit

`戸: a gust swings the door open and the cat walks through into the light (plan 208)`, then the report as the README says.
