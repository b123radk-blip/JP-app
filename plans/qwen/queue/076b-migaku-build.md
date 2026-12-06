> **Build from Qwen's own plan** (planning task 076-plan-migaku.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 076: 磨く "to polish; to shine" (card w1523940), scene `q-polish2`

Card: w1523940
Model: basalt
Reviewer: local
Inspect: --loop 6

**The idea a child should get:** a dusty brown shoe sits on a little wooden stool. A soft white polishing **cloth floats
down onto it and scrubs it back and forth**, then lifts up and does a happy flip — and the shoe is suddenly **shiny
dark leather with a burst of golden sparkles** over it. The cloth settles back to hover. What says 磨く in one look:
**a cloth rubbing something until it shines** (靴を磨く — the card's own sentence).

## Ideas (Stage 1)

1. **a girl polishes a shoe on a stool** — she stands beside the stool, holds the cloth in one hand and rubs the shoe;
   it goes dull → shiny, sparkles, she nods. instant 3, story 2, life 3, new 1 (exactly "a person standing and doing
   the plain action") = **9**.
2. *(no person)* **a magic cloth polishes the shoe by itself** — the cloth floats down, scrubs the shoe back and forth,
   flips happily, and the shoe turns shiny with a sparkle burst. instant 3, story 2, life 3 (the cloth flips and bobs,
   the shoe reacts by shining), new 3 = **11**.
3. **a boy brushes his teeth** (歯を磨く) — toothbrush, foam, mirror. instant 3, story 1 (nothing changes or pays off),
   life 2, new 2 = **8**.

**Pick #2** (highest): the self-moving cloth keeps the whole meaning on screen — cloth rubbing → shoe shines — with no
arm-reach, no crouch and no second character to hide, and the flip gives it the life a standing person (#1) would; #1
scores lowest on *new* because it is the plain person-doing-the-action shape. #3's toothbrush is small and its story
never pays off.

Payoff: 4.2s — the cloth's last scrub ends, it flips up and over, and the shoe turns from dusty brown to glossy dark
with a golden sparkle burst over it: the moment "polish" becomes "shine".

**Child test, one sentence:** what is on screen *is* the meaning — a cloth scrubbing a shoe back and forth until the
shoe shines (磨く = to polish / to shine something).

**Distinctness:** no other card in this batch has a floating polishing cloth, a shoe on a stool, or a dull-to-shiny
payoff; no person, no cup, table, broom, book, key, door, headwear or eyewear anywhere. (The earlier 磨く plan 066 and the
old scene `q-polish.js` were not opened; this is built fresh.)

**Verb:** none — nothing in `plans/qwen/verbs/index.json` covers polish (its templates are sweeping, borrowing,
wearing things on, unlocking, leaping, eating); there is no hand at all here, so no `tilt` / `in` goals, only the
cloth's `strokes` (the same shape as sweep's stroke goal, measured on the cloth's own path).

**Skills:** animate-beats (the scrub strokes, the flip, the loop closing on itself), read-from-the-seat (the shoe and
cloth must read at a glance), act-it-out (the strokes rule: the cloth goes out and comes back, never creeps one way).

## Code

- The scene is `q-polish2`: replace the stub `src/effects/vignettes/q-polish2.js` (it already exports `SCENES`, is
  already registered, and the card `content/cards/w1523940.json` already points at `{ "type": "q-polish2" }`). Start
  the file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, `sky:day`) stays
  and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-polish2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 35 is the stub). Rewrite it as
  `VM(4, ...)` — stool, shoe and cloth are one `solidProp` each (3 dc) plus the sparkle burst (1 dc) — no models, so
  the model list stays `[]`, and the description, for example: `磨く: a magic cloth floats down, scrubs a dusty shoe on
  a stool back and forth, flips happily, and the shoe turns shiny with a sparkle burst`. Set the cost so
  `node scripts/check-piece-costs.mjs vignette "^q-polish2$"` says `0 cost mismatches`.
- Imports: `THREE`; `acts`, `timeline`, `inOut`, `between`, `bump`, `smooth` from `./timeline.js`; `G` from
  `../pieces/shape-kit.js`; `solidProp` from `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`;
  `lerp`, `pop` from `./q-common.js`. No person, no `model-kit.js`, no new helpers beyond the small key-walker the
  builder may write in the file (its name goes in the Imports line if it is imported from elsewhere).

## The props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the stool | `stool` (`stool.name = 'stool'`), one `solidProp`, 1 dc: a warm wood box #b08050, `G.box(0.48, 0.26, 0.28)·u` | bottom-middle on the ground at `(0.72, 0, 0.02)`; it spans x[0.48, 0.96], y[0, 0.26], z[-0.12, 0.16]; its top is at y 0.26 |
| the shoe | `shoe` (`shoe.name = 'shoe'`), one `solidProp`, 1 dc: a dusty brown shoe, built about its **bottom-middle** origin: sole `G.box(0.40, 0.04, 0.14)` at y 0.02 in dark #3a2a1e, heel/upper `G.box(0.24, 0.09, 0.13)` at (−0.065, 0.085, 0) in #6a4a30, toe piece `G.box(0.13, 0.05, 0.125)` at (0.12, 0.065, 0) in #6a4a30; total 0.40 long (along x) × 0.13 tall | on the stool's top, its origin at `(0.72, 0.25, 0.02)` (a hair into the stool: the `rests` rule allows 0.02u); its top is at y ≈ 0.38. It **never moves** (a `still` goal checks it). The builder makes it read as polished at the payoff: lerp its three colours toward glossy (#241608 sole, #3a2412 upper, #4a3018 toe) with a small emissive over 3.5–4.1, and back over 5.3–5.9 so the loop ends dusty again |
| the cloth | `cloth` (`cloth.name = 'cloth'`), one `solidProp`, 1 dc, built about its **centre**: bottom slab `G.box(0.17, 0.03, 0.13)` in white #e8f0f4 at (0, 0, 0), folded top `G.box(0.13, 0.026, 0.10)` in pale blue #c9dcea at (0.012, 0.028, 0.005); total 0.17 × 0.056 × 0.13 | hovering over the shoe, centre at `(0.72, 0.47, 0.02)` at rest. `cloth.userData.flies = true` and `cloth.userData.moves = 'it is a magic cloth; it hovers and scrubs by itself'`: it flies, so FLOATS ABOVE and the push-from-behind rule leave it alone. It never touches the stool | 
| the sparkles | none named: `burst(u, { s: 0.06, color: 0xffe060 })` from `kit-things.js` — the size `s` multiplies `u`, so this is a 0.06u-wide golden star burst (passing a scaled u instead would be a speck) — shown with `pop` over `(0.72, 0.46, 0.02)` from 3.6 to 4.6 (the payoff); kit effects in the air on purpose are not faults |

Nobody else is in the scene — no person, no ground, no bubble. The scene sits in the ~1u of room to the right of the
word (x 0.48–0.96) and is about 0.5 tall, well inside the frame; the word itself is never covered.

## Timing (loop 6 s; nothing moves while the strokes draw; every change is back where it started by t = 6)

The cloth's path is the story. Its keys below (also in `layout.json`) are `[t, x, y, z, turn, pitch, roll]`; the
builder walks them piecewise, easing each leg with `smooth` so no corner snaps.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.8 | hover: the cloth bobs gently over the dusty shoe on its stool (y 0.47 → 0.45 → 0.47) | cloth centre (0.72, 0.47, 0.02); shoe unchanged |
| 0.8 – 1.1 | **the cloth settles down** onto the shoe's top (y 0.47 → 0.415, x → 0.68); its bottom is a hair (0.02) above the shoe top — it rubs, it does not sink in | cloth (0.68, 0.415, 0.02) |
| 1.1 – 3.4 | **the scrub**: three back-and-forth strokes (six legs) along the shoe's length (x between 0.62 and 0.82, each leg 0.10–0.20u), y steady at 0.415: x 0.68 → 0.82 (t1.5) → 0.62 (t1.9) → 0.82 (t2.3) → 0.62 (t2.7) → 0.82 (t3.1) → 0.72 (t3.4). This is the `strokes` window; every leg goes out and comes back | cloth ends (0.72, 0.415, 0.02) |
| 3.4 – 4.4 | **the lift and the happy flip**: the cloth rises to y 0.60–0.62 while it turns a full 360° about its own x (pitch, a somersault): pitch 0 (t3.4) → 180° (t3.9) → 360° (t4.4) | cloth (0.72, 0.62, 0.02), pitch 360° (= unturned) |
| 3.6 – 4.6 | **the payoff**: the sparkle burst pops over the shoe (3.6–4.6); the shoe's colours lerp to glossy over 3.5–4.1 | shoe glossy, its top still at 0.38, sparkles above it |
| 4.4 – 5.3 | **the cloth settles back**: y 0.62 → 0.50 → 0.47, pitch stays 360° (it is unturned; the quaternion equals the start's) | cloth (0.72, 0.47, 0.02) |
| 5.3 – 5.9 | the shoe's gloss lerps back to dusty brown (the loop must end as it began) | shoe dusty again |
| 5.9 – 6.0 | one last bob to the rest height, so the loop ends exactly where it started | cloth (0.72, 0.47, 0.02), everything as at t 0 |

Rest is 0.8 s at the start and ~0.7 s at the end (both ≤ 1.5 s); the action fills 0.8 – 5.3. The shoe never moves and
the stool never moves; only the cloth (and the shoe's colour, the burst) change, and every one of them is back at its
t = 0 state by t = 6, so the loop closes with no fade and no teleport.

## Kit calls (the same seconds and numbers as the layout)

```js
const u = stage.u, B = stage.box, floor = B.minY;
const stool = solidProp([[G.box(0.48 * u, 0.26 * u, 0.28 * u, 0, 0.13 * u, 0), 0xb08050]]);
stool.name = 'stool'; stool.position.set(B.maxX + 0.72 * u, floor, 0.02 * u);
const shoe = solidProp([[G.box(0.40 * u, 0.04 * u, 0.14 * u, 0, 0.02 * u, 0), 0x3a2a1e],
  [G.box(0.24 * u, 0.09 * u, 0.13 * u, -0.065 * u, 0.085 * u, 0), 0x6a4a30],
  [G.box(0.13 * u, 0.05 * u, 0.125 * u, 0.12 * u, 0.065 * u, 0), 0x6a4a30]]);
shoe.name = 'shoe'; shoe.position.set(B.maxX + 0.72 * u, floor + 0.25 * u, 0.02 * u);   // never moves
const cloth = solidProp([[G.box(0.17 * u, 0.03 * u, 0.13 * u, 0, 0, 0), 0xe8f0f4],
  [G.box(0.13 * u, 0.026 * u, 0.10 * u, 0.012 * u, 0.028 * u, 0.005 * u), 0xc9dcea]]);
cloth.name = 'cloth'; cloth.userData.flies = true;                                       // magic: hovers and scrubs by itself
const spark = burst(u, { s: 0.06 });                                                 // the payoff's golden star burst
group.add(stool, shoe, cloth, spark);
const KEYS = [[0, 0.72, 0.47], [0.4, 0.72, 0.45], [0.8, 0.72, 0.47], [1.1, 0.68, 0.415],
  [1.5, 0.82, 0.415], [1.9, 0.62, 0.415], [2.3, 0.82, 0.415], [2.7, 0.62, 0.415],
  [3.1, 0.82, 0.415], [3.4, 0.72, 0.415], [3.9, 0.72, 0.60], [4.4, 0.72, 0.62],
  [4.9, 0.72, 0.50], [5.3, 0.72, 0.47], [5.65, 0.72, 0.45], [6, 0.72, 0.47]];
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;                                  // pre: the strokes are still drawing
  // walk KEYS piecewise, easing each leg (smooth) so the direction changes at every corner are position-continuous
  const [cx, cy] = walk(KEYS, v);   // small local helper: the leg's fraction through smooth()
  cloth.position.set(B.maxX + cx * u, floor + cy * u, 0.02 * u);
  cloth.rotation.x = 2 * Math.PI * smooth(between(v, 3.4, 4.4));                         // one full flip, 360° = unturned
  const gloss = inOut(v, 3.5, 0.6, 5.3, 0.6);                                            // 0 dusty -> 1 glossy -> 0
  // lerp the shoe's three colours toward glossy (#241608 / #3a2412 / #4a3018) by gloss, plus a small emissive
  pop(spark, bump(v, 3.6, 1.0), B.maxX + 0.72 * u, floor + 0.46 * u, 0.02 * u);          // the sparkle burst, 3.6-4.6
}
```

- `inOut(v, at, dur, until, back)` (timeline.js) rises over `dur` from `at`, holds until `until`, falls over `back`;
  `between(v, a, b)` is 0 before `a`, 1 at `b`; `bump(v, at, dur)` is 0, up to 1, back down. `walk` is the builder's
  own small piecewise-lerp over KEYS (name it in the Imports line if it lives elsewhere). Everything is a pure
  function of `t`: no state between frames, no `Math.random`, no clip switch (there is no person).
- The cloth's bottom stays 0.02u above the shoe top while it scrubs (y 0.415, cloth half-height 0.015, shoe top
  0.38): it reads as rubbing without ever sinking into the shoe. Never lower it below y 0.40.
- The cloth is `flies` — FLOATS ABOVE and the "nothing slides unless pushed" rule leave it alone; the shoe and stool
  never move, so nothing else slides either. plan-lint warns that the cloth is "inside the shoe's box": that is its
  centre-vs-centre heuristic not knowing a `make` shoe's real size — at every stroke moment the cloth's bottom (y 0.40)
  is 0.02u above the shoe's top (y 0.38), so no skin ever enters the shoe; the plan keeps it that way on purpose.

## Goals and checks

- `plans/qwen/qplans/076-migaku/goals.json` is the last word on what must hold. After building, run `check_goals`
  (card `w1523940`, goals `plans/qwen/qplans/076-migaku/goals.json`, loop 6) after every change; then one full inspect
  run: `node scripts/inspect.mjs w1523940 --goals plans/qwen/qplans/076-migaku/goals.json --loop 6
  --times 0.5,2.0,4.0,5.5 --out plans/qwen/renders/076-migaku` and the orbit render
  `node scripts/orbit.mjs w1523940 --times 2.0,4.0 --out plans/qwen/renders/076-migaku.jpg`.
- **Why the `big` goal asks 9, not 15.** The meaning-carrier is the shoe: a shoe is a small everyday object, and at
  0.40 × 0.13 it shows 12% of the kanji's size from the seat (measured by plan_check); 15% would need a shoe nearly
  half as tall as the kanji is wide, which stops reading as a shoe. The cloth and the sparkle burst carry the rest of
  the read.
- **Why no `looks` / `sees` goals.** There is no person and no face in the scene.
- **Why the gloss and the sparkles have no goals.** A colour lerp and particles are not measurable; the numbers that
  are measurable are the shoe's stillness, the cloth's strokes and flip, and the shoe's size in view. The builder's
  comment and this plan carry the rest.
- What the plan check said (planner round 1): `node scripts/plan-check.mjs w1523940
  plans/qwen/qplans/076-migaku/layout.json --goals plans/qwen/qplans/076-migaku/goals.json --times 2.0,4.0` —
  **12 of 12 PASS** (shoe shows 12%, kanji 100% visible, the cloth makes 3 back-and-forth strokes of 0.10–0.20u and
  turns a full 360°, the shoe never drifts), **no snaps**, the loop closes, nothing slides, and the whole-loop fault
  list is **empty**. `plan-lint`: 0 errors; its one WARN (the flying cloth "inside the shoe's box") is the
  centre-vs-centre heuristic not knowing the made shoe's size — see the Kit calls note above.
- Ask at the end: would a child who has never seen 磨く guess "polish / shine" from the scene alone — a cloth scrubbing
  a shoe back and forth, then a flip and a sparkle burst on a suddenly shiny shoe? If the cloth reads as just
  floating, make the scrub read (clear out-and-back strokes along the shoe's length, cloth a hair on the shoe).

## Commit

`磨く: a magic cloth scrubs a dusty shoe until it shines, then flips happily (plan 076)`, then the report as the
README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.