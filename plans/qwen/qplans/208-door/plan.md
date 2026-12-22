# Plan 208: 戸 "door" (card w1266970), new scene `q-door-to`

Card: w1266970
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

## Ideas
1. Two people stand on opposite sides of a wooden panel set into a wall, and one knocks and waves through the narrow gap at its edge. The other slides the panel sideways, and both lean in face to face through the wide opening left behind. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A cat waits outside a big wooden panel in a wall, pawing at it. A gust of wind swings the panel open by itself and warm light shows through the opening, but the cat stays outside, steps closer and watches it; then the panel swings shut again by itself, the last thing that happens. Scores: instant 3, story 3, life 2, new 3, sense 3 = 14
3. A person carrying a heavy bag pushes on a wooden panel in a wall, but it moves only a little before catching. The person pulls it fully open with both hands, steps through, and lets it swing shut behind them. Scores: instant 2, story 2, life 2, new 1, sense 3 = 10

**Pick: idea 2**

Round 2 change: the cat never goes through the panel (no rain, no window, no going inside), so nothing reads as
"enter" or "going home". The panel itself is bigger, opens early (2.0–2.8 s) and swings shut last (6.0–7.0 s), and
the cat stays on the learner's side of the wall (z = 0.18) for the whole loop.

Payoff: 2.8 s: the gust swings the door open by itself and the warm light shows through the doorway; 0.4 s after
the payoff (3.2 s) the cat steps closer to watch it, and the door then stays open until it swings shut again
(6.0–7.0 s), the last action of the loop.

Child test, one sentence: a big wooden panel in a wall swings open by itself, shows the warm light, and swings
shut again — what is on screen *is* a door, and nothing walks through it.

No verb template applies (no person acts on a thing; the wind opens the door). `Verb:` none.

Skills: animate-beats, read-from-the-seat, pose-a-person (the cat is a static model moved by hand, as in `q-cat`)

## Layout (checked with plan_check; see report for the last run)

All lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner. Layout file:
`plans/qwen/qplans/208-door/layout.json`; goals: `plans/qwen/qplans/208-door/goals.json`.

- **The door** is a hinged leaf, not the library `door` object: the library door bakes `opts.open` in when it is
  built (`src/effects/pieces/objects/door.js` reads it once), so it cannot swing during the loop, and the swing is
  the whole meaning. The leaf is a plain box on a hinge pivot, exactly as plan 138 did. Leaf: box 0.58 × 1.08 ×
  0.05, `#8a5a30`, hinge at **x 0.45, z 0** (holder origin; `pivot: [-0.29, 0, 0]`), leaf spanning x 0.45–1.03
  when shut. It turns 0° → 75° (free end sweeps to x 0.57, z −0.46, away from the learner, into the house) and
  back. It is the biggest thing in the scene: `big: door` asks min 15 while shut.
- **The knob** is a gold ball r 0.032, `#f4c445`, at hinge-local (0.50, 0.55, 0.09) — 0.09u proud of the leaf's
  front face (half-thickness 0.025 plus radius 0.032 = 0.057, so it clears the leaf by 0.033u). In the built
  scene the knob is a **child of the hinge group** at that local place — never a separately keyed mesh. The
  layout keys it separately only so plan_check can measure the arc; its keys are computed from the hinge rotation
  (x = 0.45 + 0.50·cos θ + 0.09·sin θ, z = −0.50·sin θ + 0.09·cos θ, at the door's own angles: 0° at 0–2.0 s,
  18.75° at 2.2, 37.5° at 2.4, 56.25° at 2.6, 75° at 2.8–6.0, then 56.25° at 6.25, 37.5° at 6.5, 18.75° at
  6.75, 0° at 7.0–8). Shut: (0.95, 0.55, 0.09); open: (0.666, 0.55, −0.46). Earlier keys put the knob on the
  leaf's centreline mid-swing (the 0.09u face offset was dropped), which is what plan_check reported as
  `SUNK INTO door`.
- **The wall** is three `#5b6470` boxes at z −0.03, depth 0.06: `wallL` 0.45 × 1.15 at x 0.225 (spans 0–0.45),
  `wallR` 0.50 × 1.15 at x 1.28 (spans 1.03–1.53), `lintel` 0.58 × 0.2 at (0.74, 1.08) (spans x 0.45–1.03,
  y 1.08–1.28). No frame posts: a post at the opening edge is pierced by the swinging leaf. No window: it was
  house context that said nothing about a door, and in the blockout its bottom (0.5u up, mounted on the wall's
  face) reported `FLOATS ABOVE the ground line` — cut, not re-mounted.
- **The room light** is a warm box 0.52 × 1.0 × 0.02, `#ffd27a`, at (0.74, 0, **−0.55**). It is deeper than the
  leaf's reach (max z −0.46), so the leaf never crosses it; the learner sees it only through the doorway, only
  when the door is open (`visible: room light` ≥ 40, t 3.0–5.8).
- **The cat** is the Everything Library model `cat` (`createModel('cat', { height: 0.35 * u })`, as in `q-cat`),
  a static model with no clips or bones: moved by position and whole-group turn only, plus the bob/roll below.
  Measured size: 0.39 long × 0.35 high × 0.11 deep sideways. It waits at **(1.18, 0, 0.18)**, turned −90°
  (facing the door, i.e. facing −x), steps to **(1.02, 0, 0.18)** (2.8–3.6 s), watches the open door, steps back
  to (1.18, 0, 0.18) (6.2–6.8 s), and **never leaves z = 0.18**: it never crosses the wall plane, never goes
  inside, and its body (z 0.125–0.235) clears `wallR` (z −0.06–0.0) and the swung leaf (z ≤ −0.46 at the free
  end) by a wide margin (plan_check: `clear: cat` PASS).
- **The gust** is three thin white streaks (0.55 × 0.02 × 0.02, `#ffffff`, `flies: true`) at y 0.45, 0.65, 0.85,
  z 0.30, sweeping from x 1.35 to 0.35 during 1.2–2.0 s (the layout keys one representative streak; the built
  scene makes three, staggered 0.1 s apart). No rain: rain said "outside, going home"; the gust alone explains
  the door opening by itself.

## Beats (loop 8 s; nothing moves while the strokes draw)

| When | What |
|---|---|
| 0.0–1.2 | Rest. The door is shut; the cat waits at (1.18, 0, 0.18), turned −90°, pawing: whole-group roll wobble ±0.06 rad at about 2 Hz and a small front bob (the cat has no paw bones — this is the whole-body stand-in from `q-cat`'s gait). |
| 1.2–2.0 | **The gust.** The three streaks sweep past the door from right to left. The cat flinches once (a quick roll wobble, 1.3–1.6 s). |
| 2.0–2.8 | **The door swings open by itself**, 0° → 75° about its left hinge, away from the learner. The warm light shows through the doorway. |
| 2.8–3.6 | The cat steps closer to (1.02, 0, 0.18), still at z 0.18, facing −x (padding bob: y +0.015·\|sin(9v)\|, roll ±0.04), and watches the open door. |
| 3.6–6.2 | The cat waits by the open door, facing it. The door stays open and the warm light shows. |
| 6.2–6.8 | The cat steps back to its waiting place (1.18, 0, 0.18), turned −90°. |
| 6.0–7.0 | **The door swings shut, 75° → 0°** — the last action of the loop, once the cat is clear of the doorway front. |
| 7.0–8.0 | Rest, exactly as at t 0: the shut door and its knob face the learner. The loop closes. |

## Code

- `src/effects/vignettes/q-door-to.js` is a stub: replace it with the scene `q-door-to`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and
  the card already uses it (`"vignette": {"type": "q-door-to"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-door-to': VM(...)`): rewrite it with the real description,
  `['cat']`, and a cost that passes the cost check — leaf + knob one `solidProp` (1), walls + lintel one
  `solidProp` (1), room light (1), gust streaks one `solidProp` (1) = **4** (the builder confirms the total with
  `check-piece-costs`).
- Imports (every helper, with its file): `acts`, `timeline`, `between`, `inOut`, `bump` from `./timeline.js`;
  `createModel` from `../models.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from
  `../pieces/shape-kit.js`; `THREE` from `three`. No `actor` / `model-kit`, no `many`: the cat is a static
  model, as in `q-animals.js` (`q-cat`), and there is no rain pool.
- **The hinge:** `const hinge = new THREE.Group(); hinge.position.set(B.maxX + 0.45 * u, B.minY, 0);`
  `hinge.rotation.y = 75 * (T.open - T.shut) * Math.PI / 180` with
  `timeline(v, { open: [2.0, 0.8, 'out'], shut: [6.0, 1.0] })`. The leaf is
  `solidProp([[G.box(0.58 * u, 1.08 * u, 0.05 * u, 0.29 * u, 0.54 * u, 0), 0x8a5a30]], 0.15)`, named `'door'`;
  the knob `solidProp([[G.sphere(0.032 * u, 0.50 * u, 0.55 * u, 0.09 * u), 0xf4c445]], 0.3)`, named `'knob'`,
  added to the hinge (both children of `hinge`, so they swing together). Two raised panels on the leaf's front
  are optional; if added, keep them inside the 0.58 × 1.08 slab and inside the same `solidProp`.
- **The wall and the light** are static `solidProp`s at the places in the Layout table; name them `'wallL'`,
  `'wallR'`, `'lintel'`, `'room light'`. The light's material is emissive (`solidProp(..., 1)`).
- **The cat:** `const cat = createModel('cat', { height: 0.35 * u })`, named `'cat'`. Position and turn are pure
  functions of `v` from the beat table (interpolate between the keys in `layout.json` with `between` / `inOut`,
  never state): waiting (1.18, 0.18) until 2.8, to (1.02, 0.18) by 3.6, there until 6.2, back to the waiting
  place by 6.8, waiting until 8. Turn −90° (facing −x) at all times. No shrink reset: the cat never leaves the
  learner's side. While walking (2.8–3.6, 6.2–6.8) add the padding bob; while pawing (0–1.2) and flinching
  (1.3–1.6) add the roll wobble.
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
  plans/qwen/qplans/208-door/goals.json` (Snaps: none; door turns 75° at 2.0–2.8 and 6.0–7.0).
- Then one full inspect run and the orbit render, looking above all at: the leaf's free end and the knob riding
  it (t 2.4), the cat watching the open door from z 0.18 (t 4.5), and the door swinging shut as the last action
  (t 6.5). The `sees door` goal is measured on the leaf while shut; the `big cat` goal at the waiting place.
- `plan_check` last run: see the report in `plans/qwen/done/208-plan-door.md` (Goals line copied there). The two
  round-1 faults are fixed in the layout itself, not explained away: the knob keys now follow the hinge
  rotation with its 0.09u face offset, and the window is cut.

## Commit

`戸: a gust swings the door open and the cat watches, then the door swings shut (plan 208)`, then the report as the README says.
