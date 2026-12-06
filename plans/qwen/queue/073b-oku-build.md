> **Build from Qwen's own plan** (planning task 073-plan-oku.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 073: 置く "to put; to place" (card w1421850), new scene `q-put-down2`

Card: w1421850
Model: basalt
Reviewer: local
Inspect: --loop 7

## Ideas

1. **She sets her bag down on her table and lets go** (the card's own sentence かばんを机の上に置いてください): a
   schoolkid stands beside a low wooden table with her school bag hanging from her left hand. She looks at the table,
   bends forward a little, **carries the bag up, lowers it onto the table top and takes her hand away** — and the bag
   **stays there**, standing on its own, while she straightens up, turns her head to it and nods; a little star pop
   goes off above it. Then she lifts it back down to her side so the loop can start again.
   *instant 3* (a child sees a bag land on a table and stay: that is 置く), *story 3* (lift → lower → let go → it stays
   → she is pleased), *life 3* (she bends, watches it the whole way, straightens, turns her head to it and nods),
   *new 2* (a person placing a thing is the plain action; the marked beat is the letting go). **Total 11 — picked.**
2. **No person: a chick pushes an egg into its nest.** A chick walks up to a shallow nest on the ground, walks into
   the egg so it rolls (a thing moves only because the chick pushes it — the realism rule), the egg settles in the
   nest and stays, and she does `gesture-positive` and looks at it. *instant 2* (a child reads "the egg rolls
   into the nest", not "she puts it"), *story 2*, *life 3*, *new 3*. Total 10 — and the push reads as 転がる / 入る.
3. **No person: a giant kit hand over a table.** A big open hand (`createHand`) lowers a cup onto a table, opens its
   fingers and lifts away; the cup stays. *instant 3*, *story 2* (nothing else changes), *life 1* (nothing on screen
   reacts), *new 2*. Total 8 — a hand with no body reads as a bug, and there is nobody to be pleased.

Idea 1 wins: the meaning is in the two halves of 置く — the thing **goes down** and it **stays** — and the only person
on screen reacts to it (she watches it down, lets go, straightens and nods at it).

Payoff: 3.4 s: her hand comes off the bag and the bag **stands on the table by itself**; she straightens up, turns her
head to it and nods, and the little star pop goes off above it. The placing worked.

**Child test:** what is on screen *is* the meaning — she lowers the bag onto the table, takes her hand away, and the
bag stays right there on the table top.

No `Verb:` — `plans/qwen/verbs/index.json` has no verb for placing (sweep, hand-over, wear-face, wear-head,
unlock-open, leap, eat-drink), and nothing here is a stroke, a tilt, a handing over or a wearing: the bag is set on a
table, not passed to anybody, and nothing is worn.

Skills: pose-a-person (the `handTo`/`grip` on the handle, the bow while she places, `a.alive` with one long `look` at
the bag — never `a.nod` alone, which comes out ~0, so the nod is a `turn('Head')`), hold-a-prop (the palm against the
handle, never the fist inside it), animate-beats (the carry, the lowering, the let-go and the lift-back all coming
back to the t = 0 pose by t = 7, and no clip switch in one frame), read-from-the-seat (the bag must read big and the
girl must not hide behind the table).

## Code

- The scene is `q-put-down2`: replace the stub `src/effects/vignettes/q-put-down2.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1421850.json` already points at
  `{ "type": "q-put-down2" }`). Start the file with a comment describing the scene beat by beat. The rest of the recipe
  (`ivory`, `draw`, `sky:indoor`) stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-put-down2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 32). Write it as
  `VM(pdc('gal2') + 5, ...)`: the girl (her model) plus the table (1 dc, one merged/`solidProp` group), the bag (1),
  the star burst (1) — and the model `['gal2']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-put-down2$"` says `0 cost mismatches`. The description, for
  example: `置く (gal2): a schoolkid carries her school bag up, lowers it onto her low wooden table, lets go and
  straightens up with a nod — the bag stays there on the table top; she lifts it back down to her side`.
- Imports: `THREE`; `acts`, `inOut`, `between` from `./timeline.js`; `actor` from `./model-kit.js`; `TEEN`, `pop` from
  `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from `../pieces/kit-rig.js`; `burst` from
  `../pieces/kit-things.js`. No new helpers (`const D = Math.PI / 180` locally, as `q-photo.js` does).

## The people and the props (lengths in u: x from the word's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the schoolkid | `gal2`: `actor('gal2', TEEN * u)` (`TEEN` = 0.75 from `q-common.js`, a schoolkid) | feet at `(0.26, 0, 0.18)`, turned **+30°** (her face a little toward the table on her right) the whole loop; she never walks |
| the low table | `table` (one `solidProp`: a top and four legs, wood #c08a4e / #8a5f34) | its origin on the ground at `(0.56, 0, -0.05)`; the top is `0.30 × 0.04 × 0.26` with its **top surface at y 0.18**, the legs `0.045` square from y 0 to 0.14 at ±0.115, ±0.09 |
| the school bag | `bag` (`bag.name = 'bag'`; one `solidProp`, its **origin at the top of its flap**, where the handle rises) | blue #3a6ad0 body, #2f56a8 flap, a gold #e0b040 half-torus handle; 0.23u wide, 0.233u tall, 0.14u deep |
| the star pop | `sparkle` (`sparkle.name = 'sparkle'`; `burst(u, { s: 0.24, color: 0xffe060 })`; `burst` is already `flies`) | at `(0.66, 0.56, -0.02)`: above the bag on the table, a little right and behind it; **hidden (scale 0) except 3.2–4.1** |

- **The bag, built about the top of its flap** (sizes in u, the origin at 0): body `G.box(0.22, 0.16, 0.13, 0, -0.10, 0)`
  #3a6ad0 (its bottom at **-0.18**); flap `G.box(0.23, 0.05, 0.14, 0, -0.025, 0.005)` #2f56a8 (the top of the flap is
  the origin); handle `G.torus(0.05, 0.013, Math.PI, 0, -0.01, 0)` #e0b040 — a half ring standing up out of the flap,
  its **apex 0.053 above the origin**. Its wire is 0.013u (over the 0.011u minimum). So **the bag's bottom is always
  0.18u below its origin**, and **her hand's point is 0.08u above the origin** — 0.027u clear over the handle's apex,
  which is what keeps her fist out of the wire. Every place of the bag below is given as its origin.
- **Her hand's point is the handle, never the bag's middle.** That is the whole reason the round-2 faults are gone:
  a blockout reach aimed at a moving thing's *middle* parks the fist inside the thing (round 1 listed
  `model gal2 PASSES INTO mesh bag` at 22 of the 28 moments). Every reach in the layout is to a **fixed point over the
  handle** at that beat — 0.08u above the bag's origin while she holds it (`(0.50, 0.34, 0.18)` at her side,
  `(0.52, 0.56, 0.14)` carried, `(0.54, 0.43, 0.01)` on the table) and her hip `(0.34, 0.30, 0.16)` while she is
  letting go — so the blockout's fist sits over the handle and the whole-loop scan finds nothing inside the bag.
  Long windows matter here: the reach eases in over 0.4 s, so a beat that must be *held* gets a window at least 0.4 s
  long (the let-go is one 2 s window to her hip, which is why her hand is properly down by t+3).
- **The table is a real shape, not a flat tile**: a top and four legs (`solidProp`). Its top is at y 0.18 — 24% of her
  height, a child's low table (座卓), which is also what keeps the whole reach inside her arm (0.23u at `TEEN`).
- **Her arm is 0.23u at `TEEN` height** (0.75u tall): measured on the real model with `plan_check` and `kit_try`, her
  left shoulder sits near `(0.29, 0.45, 0.10)` while she is bent, and every reach below is 0.17–0.24u from it —
  at or just inside the arm. She **bows 0.22** from 1.4 to 3.0 so her shoulder comes toward the table; don't move the
  people.
- **She holds the bag by its handle with her left hand only** (her left hand is the one on the learner's right, the
  table's side, at a +30° turn). Her right hand stays at her side the whole loop: no second contact to get wrong.
- Clear ground: nothing but her feet and the table's four legs touch the floor; the bag is only ever over the table's
  top (0.41–0.71 in x), never through it, and her body never reaches the table's box.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

The bag is placed by its **origin** (the top of its flap); the bottom is 0.18 below it, so the origins below are
bottom y 0.08 (at her side), 0.30 (carried, chest height) and 0.17 (on the table top, 0.01u into it so the contact is
never reported as floating).

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.0 | `Idle`: she stands at +30° holding the bag by its handle in front of her hips, looking at it; the hand's reach eases in over 0–0.4 | bag origin `(0.50, 0.26, 0.19)`, hand `(0.50, 0.34, 0.18)` |
| 0.6 | she starts looking at the table (`look` at the bag, one long window to 4.6) | — |
| 1.0 – 1.4 | **the carry**: the bag goes up and toward the table, origin → `(0.52, 0.48, 0.14)`; her hand rides the handle | bag bottom 0.08 → 0.30 |
| 1.4 – 1.8 | hold at the top of the carry (the bow reaches 0.22 at 1.4) | bag origin `(0.52, 0.48, 0.14)` |
| 1.8 – 2.2 | **the lowering**: origin → `(0.54, 0.35, 0.01)`; at 2.2 the bottom (0.17) meets the table top (0.18) | the bag standing on the table |
| 2.2 – 2.6 | hold it there while her fingers let go | bag origin `(0.54, 0.35, 0.01)`, hand `(0.54, 0.43, 0.01)` |
| 2.6 – 4.6 | **the letting go**: one long reach takes her hand off the handle and down to her side `(0.34, 0.30, 0.16)` (it arrives by about 3.0 and stays); the bag does not move | hand 0.11u off the bag, at her hips |
| 3.2 – 4.1 | **the payoff**: the **star pop** goes off above the bag (full size 3.4–3.95, gone by 4.1); she straightens up (the bow eases out to 0 by 3.0–3.4) | the bag alone on the table |
| 3.4 – 4.6 | she turns her head to the bag and nods at it (the head `turn` inside the one long look) | the bag still, 0u drift |
| 4.6 – 5.3 | she reaches for the handle again: above it at `(0.54, 0.50, 0.02)` by 5.0, onto the handle `(0.54, 0.43, 0.01)` by 5.3 | hand on the handle before the bag moves |
| 5.3 – 5.7 | **she lifts it back up** to the carry place, origin → `(0.52, 0.48, 0.14)` | — |
| 5.7 – 6.4 | **and brings it back down to her side**: origin → `(0.50, 0.26, 0.19)` at 6.4 | bottom back at 0.08 |
| 6.4 – 7.0 | `Idle` exactly as at t = 0 (bag at her side, hand on its handle, no bow, no look), so the loop ends where it began | — |

Rest is 1.0 s at the start and 0.6 s at the end (both her `alive` breath and glances, and the bag standing still —
which is the point of the card); the action fills the other 5.4 s. Nothing is thrown away at the wrap: she stands in
her starting pose and facing at both ends, the bow is over by 3.4, the look is over by 4.6, the bag is back at
`(0.50, 0.26, 0.19)` and the sparkle is hidden at both ends.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', TEEN * u);                        // her feet: (0.26*u, floor, 0.18*u)
a.group.rotation.y = 30 * D;                              // turned toward the table, every frame, whole loop
// table: one solidProp, origin at the floor under its centre, at (0.56*u, floor, -0.05*u), never moved
// bag: one solidProp built about the TOP OF ITS FLAP (body -0.18..-0.02, flap -0.05..0, handle to +0.053);
//      bag.name = 'bag'
// sparkle: const sp = burst(u, { s: 0.24, color: 0xffe060 }); sp.name = 'sparkle';   // burst is already flies
const loop = 7;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  const up = between(v, 1.0, 0.4) * (1 - between(v, 5.3, 0.4));      // off the ground and off the table
  const down = between(v, 1.8, 0.4) * (1 - between(v, 6.0, 0.4));    // on the table top
  const bagX = 0.50 + 0.02 * up + 0.02 * down;                       // the layout's origins: 0.50 -> 0.52 -> 0.54
  const bagY = 0.26 + 0.22 * up - 0.13 * down;                       // 0.26 at her side, 0.48 carried, 0.35 on the table
  const bagZ = 0.19 - 0.05 * up - 0.08 * down;                       // 0.19 -> 0.14 -> 0.01
  bag.position.set(bagX * u, floor + bagY * u, bagZ * u);
  pop(sparkle, between(v, 3.2, 0.2) * (1 - between(v, 3.95, 0.15)), 0.66 * u, floor + 0.56 * u, -0.02 * u);
  // her: pose first, then the bow, the look, then the hand on the handle
  a.pose('Idle', t);                                 // ALWAYS first, every frame, before any gesture
  a.group.position.set(0.26 * u, floor, 0.18 * u);
  a.bow(0.22 * inOut(v, 1.4, 0.4, 3.0, 0.4));        // leans in while she places, straightens by 3.4
  // where she looks: the bag's live middle, ONE long window (overlapping windows snap the head, plan 072)
  a.alive(v, { loop, look: TMP.set(bagX * u, floor + (bagY - 0.06) * u, bagZ * u), lookK: inOut(v, 0.6, 0.4, 4.2, 0.4) });
  // the grip: the palm against the handle's arc, never the fist inside it; k is 1 whenever she holds it
  const kHold = 1 - between(v, 2.6, 0.4) + between(v, 4.9, 0.4);     // on it from the start, off 2.6-4.9, on again
  const handle = TMP2.set(bagX * u, floor + (bagY + 0.053) * u, bagZ * u);   // the handle's LIVE apex, every frame
  a.grip('L', handle, a.at('chest', TMP3, 0, 0, -1), 0.013 * u, Math.min(1, kHold));
  a.hold(bag, 'L', group, 0.013 * u);                 // the bag rides on the hand while kHold is 1
}
```

- `TMP / TMP2 / TMP3` are one module-level `THREE.Vector3` each (never allocate inside `step`); `handle` is a plain
  lower-case name (plan-lint reads an ALL-CAPS second argument to `grip` as a fixed point).
- `up` and `down` hit the layout's origins exactly at their ends and at every key (t = 0 `(0.50, 0.26, 0.19)`,
  t = 1.4 `(0.52, 0.48, 0.14)`, t = 2.2 `(0.54, 0.35, 0.01)`, held to 5.3, up to `(0.52, 0.48, 0.14)` at 5.7, held to
  6.0, back at the start at 6.4); **the lift-back goal is measured over 5.7–6.4**, which is exactly the down half of
  this curve (0.48 → 0.26, 0.22u), so never start the fall earlier.
- **`a.grip` gets the handle's live apex every frame** (`handle` = the bag's position + 0.053u), never a fixed point
  while the bag moves; `toward` points from her chest to the handle so the palm faces it, `r` is the handle's wire
  radius (0.013u) so the palm rests against it and the fist stays outside. `a.hold` puts the bag's **origin** (the top
  of its flap) against that point, which is exactly the 0.08u gap the layout's reaches use minus the fist's own half.
- **The let-go is the grip amount, not a teleport**: while `kHold` falls from 1 to 0 (2.6–3.0) the hand eases up and
  back to her side and the bag stays where it is; from 4.9 `kHold` rises again and the hand comes back to the handle
  before the bag moves at 5.3. Because the hand is on the handle at t = 0 *and* at t = 7 (the last reach runs to the
  loop's end), the loop closes.
- The star pop is a kit `pop` of `burst` (already `flies`), never a hand-written fade. It sits **above, right of and
  behind** the bag on the table (x 0.66, y 0.56, z -0.02) while the bag on the table spans x 0.425–0.655, y 0.17–0.403
  and z -0.06–0.08: the two boxes overlap in x and z but not in y (the pop's box starts at 0.44), so nothing passes
  into the bag at the payoff, and it is clear of her head (which reaches x 0.42, y 0.78).
- She touches nothing else: no second hand, nothing worn, nothing on the ground but the table's four legs.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/073-oku/goals.json`; the checked layout is
  `plans/qwen/qplans/073-oku/layout.json`. `plan_lint` gives **0 errors, 2 warnings** (both explained below) and
  `plan_check` gives **20 of 20 PASS, no snaps, no faults over the whole loop, no reach TOO FAR**. The numbers the
  goals were taken from:
  - the bag shows **16%** of the kanji (goal ≥ 8) and is **100%** visible; she is **100%** visible (goal ≥ 85 — round 1
    had her at 0.20 and measured 86%, moving her to x 0.26 cleared it); the word **100%**;
  - the star pop **7%** at t+3.5 (goal ≥ 5);
  - the carry moves the bag **up 0.22u** (goal ≥ 0.2), the lowering **down 0.13u** (goal ≥ 0.1) and the lift-back
    **down 0.22u** (goal ≥ 0.15, measured over 5.7–6.4 — over 5.3–6.4 the net is only 0.09 because she lifts first);
  - the bag drifts **0u** while it stands on the table (goal ≤ 0.008);
  - her left hand is **touching** the bag from t+0.4 to t+2.6 (44 of 475 skin points within 0.01u at t+0.4; goal
    ≤ 0.02) and is **0.12u** off it once it is on the table (goal ≥ 0.05);
  - the bag's middle sits **[-0.02, +0.11, +0.06]** from the point over the table top's middle while it stands there
    (goal x −0.08 to +0.04, y 0.06 to 0.16, z −0.06 to +0.12);
  - every reach is **0.18–0.24u from her left shoulder against a 0.23u arm**: `plan_check` marks them all OK and none
    TOO FAR, and where a window is only 0.4 s long with a 0.4 s ease the report says *"the fist stops 0.05–0.16u
    short"* at that window's middle — the blockout's ease still travelling from the previous point, not an out-of-arm
    reach. The built scene's `grip` rides the handle live, so it arrives.
  - her left hand at t+1 is **0.03u** from the bag, at t+3 **0.11u** (at her hip) and at t+5 **0.10u** (above the
    handle she is reaching for); the bag is 90–100% visible at every moment (10% is her own arm in front of it at the
    carry).
- **The 13 `PASSES INTO` faults of round 1 are gone; the fix is in the layout, not in an excuse.** Two changes:
  (1) every left-hand reach now aims at a **fixed point above the handle** (`[0.50, 0.34, 0.18]`, `[0.52, 0.56, 0.14]`,
  `[0.54, 0.43, 0.01]`, …) instead of at `"bag"`, whose middle put the fist inside the mesh; (2) the bag's **origin
  moved from its bottom to the top of its flap**, so `plan_lint`'s "the thing moves with no hand on it" rule sees the
  hand 0.08u from it (its tolerance is 0.22u) instead of 0.26u. The whole-loop scan now reports *"no measured faults
  at any moment"*, and `clear: gal2` / `clear: table` pass at all 28 moments. The builder must keep the built fist
  outside the bag the same way: `grip` on the handle's apex with `r` = the wire radius.
- **There is no `rests` goal, and that is on purpose.** `scripts/lib/inspect-page.mjs` reports any small mesh whose box
  intersects a person's box as *"is on <person> (worn or held)"*, and her arm necessarily reaches into the bag's box
  while she carries and sets it down, so `{ "rests": "bag", "on": "table" }` is meaningless here. What checks the same
  thing is the `offset` goal (the bag's middle over the table top's middle, 0.11u above it), `clear: table` (nothing
  sinks into it) and the fault scan listing no FLOATS ABOVE for the bag.
- **Two warnings, both known and neither an error** (plan-lint's `0 errors, 2 warnings`):
  - `looks`: no `looks` goal in goals.json. The look is required (she watches the bag from the lift to the payoff) and
    it is in the **layout**: `"looks": [{ "at": "bag", "t": [0.6, 4.6] }]` — **one** long window; overlapping look
    windows snapped the head in plan 072. `scripts/lib/goals.mjs`, which every `inspect.mjs` / `plan_check` run judges
    goals.json with, calls a `looks` goal unknown and FAILs it at all 28 moments (measured in round 1), although
    `scripts/lib/body.mjs` / `motion.mjs` measure it fine. Those are library files no agent may change, so the watching
    stays where it can be checked: the layout's `looks`, the beat timeline's `gal2 head` line and the body rules
    (`joints move as a body can`, `alive`). While building, run
    `node scripts/motion.mjs w1421850 --goals plans/qwen/qplans/073-oku/goals.json --loop 7` and read the
    `gal2 head` line: the head must be toward the bag from about t+1 to about t+4.6, not frozen and not snapping.
  - `flies`: *sparkle is inside bag's box at 1.4 s*. That test uses the layout's placeholder boxes (a `make` thing is
    a 0.2u cube about its keyed point) and it ignores `hidden`. The real boxes never meet: at 1.4 the sparkle is
    hidden, and where it shows (3.4–3.95) the bag is on the table (top 0.403) while the pop's box starts at 0.44 —
    and `plan_check`'s whole-loop mesh scan finds nothing inside anything. Do not "fix" it by moving the pop.
- **Every goal window starts where the hand has already arrived** (a reach eases in over 0.4 s): the `touches` goal
  starts at 0.4, the `still` at 2.7 (the hand leaves at 2.6), and the lift-back at 5.7 (the hand is back on the
  handle by 5.3, before the bag moves).
- If `clear: gal2` or `clear: table` complains, `measure` the two at the failing moment (`what: "gal2 left hand,bag,table"`)
  and move the bag's place further from her body (its x 0.52 → 0.54) or the table's legs in — never shrink the bag.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-put-down2$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (does the bag read as a bag going onto the table?) and `held.jpg`:
  `node scripts/inspect.mjs w1421850 --goals plans/qwen/qplans/073-oku/goals.json --loop 7 --times 0.5,1.4,2.2,3.6,4.5,5.8 --out plans/qwen/renders/073-oku`.
  Then the orbit render: `node scripts/orbit.mjs w1421850 --times 1.4,2.2,3.6 --out plans/qwen/renders/073-oku.jpg`.
  Ask yourself: would a child see her **put** the bag on the table and see it **stay** there?

## Commit

`置く: a schoolkid sets her bag down on her low table, lets go and it stays there (plan 073)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.