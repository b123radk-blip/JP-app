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
   nest and stays, and the chick does `gesture-positive` and looks at it. *instant 2* (a child reads "the egg rolls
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
| the schoolkid | `gal2`: `actor('gal2', TEEN * u)` (`TEEN` = 0.75 from `q-common.js`, a schoolkid) | feet at `(0.20, 0, 0.18)`, turned **+30°** (her face a little toward the table on her right) the whole loop; she never walks |
| the low table | `table` (one `solidProp`: a top and four legs, wood #c08a4e / #8a5f34) | its centre on the ground at `(0.60, 0, 0.12)`; the top is `0.48 × 0.04 × 0.36` with its **top surface at y 0.24**, the legs `0.045` square from y 0 to 0.20 at ±0.20, ±0.14 |
| the school bag | `bag` (`bag.name = 'bag'`; one `solidProp`, its **origin at its bottom middle**) | blue #3a6ad0 body, #2f56a8 flap, a gold #e0b040 half-torus handle; from her hand at t = 0 to the table top at 2.8 |
| the star pop | `sparkle` (`sparkle.name = 'sparkle'`; `burst(u, { s: 0.24, color: 0xffe060 })`; `burst` is already `flies`) | at `(0.54, 0.66, 0.13)`, above and a little right of the bag on the table at the payoff (its box y 0.54–0.78, clear of the bag's top 0.45 and of her head); **hidden (scale 0) except 3.3–4.1** |

- **The bag, built about its bottom middle** (sizes in u): body `G.box(0.22, 0.16, 0.13, 0, 0.08, 0)` #3a6ad0; flap
  `G.box(0.23, 0.05, 0.14, 0, 0.155, 0.005)` #2f56a8; handle `G.torus(0.05, 0.013, Math.PI, 0, 0.17, 0)` #e0b040 — a
  half ring standing up from the flap, its top at y 0.22 above the origin. Its wire is 0.013u (over the 0.011u
  minimum). Its whole height is 0.22u, so **her hand on the handle is 0.22u above the bag's bottom**: every reach
  below is to the handle's height, and the bag's bottom is that minus 0.22.
- **The table is a real shape, not a flat tile**: a top and four legs (`solidProp`, one mesh each). Its top is at
  y 0.24 — 32% of her height, a child's low table (座卓), which is also what keeps the whole reach inside her arm.
- **Her arm is 0.23u at `TEEN` height** (0.75u tall): measured on the real model, her chest landmark sits at
  y 0.458 and z 0.07 behind her feet, and `handTo` reaches a point 0.24u from the chest (tried with `kit_try`:
  `(0.62, 0.44, 0.18)` from a body at `(0.30, 0, 0.14)` arrived exactly). Every reach below is inside that, and she
  **bows 0.22** while she places so her shoulder comes toward the table; don't move the people.
- **She holds the bag by its handle with her left hand only** (her left hand is the one on the learner's right, the
  table's side, at a +30° turn). Her right hand stays at her side the whole loop: no second contact to get wrong.
- Clear ground: her body spans about x 0.07–0.33 at +30°, the table starts at x 0.36 — a gap of 0.03u; nobody passes
  into anybody, and the bag is only ever over the table's top, never through it.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.8 | `Idle`: she stands at +30° holding the bag by its handle in front of her hips, looking at it | bag bottom `(0.26, 0.09, 0.22)`, hand on the handle above it |
| 0.8 – 1.2 | she looks at the table and **bends forward** (`bow` up to 0.22 over 0.9–2.9) | — |
| 1.2 – 2.0 | **the carry**: the bag goes up and right in front of her, bottom `(0.26, 0.09, 0.22)` → `(0.44, 0.38, 0.17)` (her hand 0.22u above it, on the handle) | bag up at chest-to-shoulder height |
| 2.0 – 2.8 | **the lowering**: bottom → `(0.48, 0.23, 0.13)`; at 2.8 its bottom meets the table top (y 0.24, the bottom 0.01u into it so the `rests` goal's 0.02u tolerance is never spent) and it stops | the bag standing on the table |
| 2.8 – 3.3 | **the letting go**: her left hand comes back down to her side `(0.24, 0.26, 0.06)`; the bag does not move | hand off the bag (0.13u from it) |
| 3.3 – 4.1 | **the payoff**: she straightens up (the bow eases out by 3.3), turns her head to the bag (`turn('Head')` toward it) and the **star pop** goes off above it (`pop(sparkle, ...)`, full size 3.45–3.95, gone by 4.1) | the bag alone on the table |
| 4.1 – 4.9 | rest: `Idle`, the bag standing on the table where she put it — the meaning lands | — |
| 4.9 – 5.3 | she reaches for the handle again | hand on the handle |
| 5.3 – 6.5 | **she lifts the bag back down to her side**: bottom `(0.48, 0.23, 0.13)` → `(0.44, 0.36, 0.18)` at 5.7 → `(0.26, 0.09, 0.22)` at 6.5 | — |
| 6.5 – 7.0 | `Idle` exactly as at t = 0 (bag at her side, hand on its handle, no bow, no look), so the loop ends where it began | — |

Rest is 0.8 s at the start and 0.8 s at the end (both her `alive` breath and glances, and the bag standing still —
which is the point of the card); the action fills the other 5.4 s. Nothing is thrown away at the wrap: she stands in
her starting pose and facing at both ends, the bow is over by 3.3, the look is over by 4.6, the bag is back at
`(0.26, 0.09, 0.22)` and the sparkle is hidden at both ends.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', TEEN * u);                        // her feet: (B.maxX + 0.20*u, floor, 0.18*u)
a.group.rotation.y = 30 * D;                              // turned toward the table, every frame, whole loop
// table: one solidProp, origin at the floor under its centre, at (B.maxX + 0.60*u, floor, 0.12*u), never moved
// bag: one solidProp built about its bottom middle (body, flap, handle above); bag.name = 'bag'
// sparkle: const sp = burst(u, { s: 0.24, color: 0xffe060 }); sp.name = 'sparkle';   // burst is already flies
const loop = 7;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  const up = between(v, 1.2, 0.8) * (1 - between(v, 5.3, 1.2));       // off the ground and off the table: 0 at her side, 1 in the air
  const down = between(v, 2.0, 0.8) * (1 - between(v, 5.3, 0.8));     // on the table top: 0 in the air, 1 down there
  const bagX = 0.26 + 0.18 * up + 0.04 * down;                        // the layout's keys: 0.26 -> 0.44 -> 0.48
  const bagY = 0.09 + 0.29 * up - 0.15 * down;                        // 0.09 at her side, 0.38 carried, 0.23 on the table
  const bagZ = 0.22 - 0.05 * up - 0.04 * down;                        // 0.22 -> 0.17 -> 0.13
  bag.position.set(B.maxX + bagX * u, floor + bagY * u, bagZ * u);
  pop(sparkle, between(v, 3.3, 0.15) * (1 - between(v, 3.95, 0.15)), B.maxX + 0.54 * u, floor + 0.66 * u, 0.13 * u);
  // her: pose first, then the bow, the look, then the hand on the handle
  a.pose('Idle', t);                                 // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.20 * u, floor, 0.18 * u);
  a.bow(0.22 * inOut(v, 0.9, 0.4, 2.5, 0.4));        // leans in while she places, straightens by 3.3
  // where she looks: the bag's live middle, ONE long window (overlapping windows snap the head, plan 072)
  a.alive(v, { loop, look: TMP.set(B.maxX + bagX * u, floor + (bagY + 0.11) * u, bagZ * u), lookK: inOut(v, 0.6, 0.4, 4.2, 0.4) });
  // the grip: the palm against the handle's arc, never the fist inside it; k is 1 whenever she holds it
  const kHold = 1 - between(v, 2.8, 0.4) + between(v, 4.9, 0.4);     // on it from the start, off 2.8-4.9, on again
  const handleMid = TMP2.set(B.maxX + bagX * u, floor + (bagY + 0.22) * u, bagZ * u);   // the handle's LIVE middle, every frame
  a.grip('L', handleMid, a.at('chest', TMP3, 0, 0, -1), 0.013 * u, Math.min(1, kHold));
  a.hold(bag, 'L', group, 0.013 * u);                 // the bag rides on the hand while kHold is 1
}
```

- `TMP / TMP2 / TMP3` are one module-level `THREE.Vector3` each (never allocate inside `step`); `handleMid` is a
  plain lower-case name (plan-lint reads an ALL-CAPS second argument to `grip` as a fixed point).
- `up` and `down` hit the layout's keys exactly at their ends (t = 0 `(0.26, 0.09, 0.22)`, t = 2.0 `(0.44, 0.38,
  0.17)`, t = 2.8 `(0.48, 0.23, 0.13)`, t = 6.5 back at the start); the layout's straight key at 5.7 is only a
  straight-line drawing of the same curve, so the eased version is what the built scene uses.
- **`a.grip` gets the handle's live middle every frame** (`handleMid` = the bag's position + 0.22u — the handle's
  height above the bag's bottom), never a fixed point while the bag moves; `toward` points from her hand to the handle so the palm
  faces it, `r` is the handle's wire radius (0.013u) so the palm rests against it and the fist stays outside.
- **The let-go is the grip amount, not a teleport**: while `kHold` falls from 1 to 0 (2.8–3.2) the hand eases back to
  her side and the bag stays where it is; from 4.9 `kHold` rises again and the hand comes back to the handle before
  the bag moves at 5.3. Because the hand is on the handle at t = 0 *and* at t = 7 (the last reach runs to the loop's
  end), the loop closes.
- The star pop is a kit `pop` of `burst` (already `flies`), never a hand-written fade, and it sits **above and to the
  right of** the bag (x 0.54, y 0.66; the bag's top is 0.45) so its box never covers the bag during its `big` window
  and never touches her head (at x 0.48 / y 0.60 her hair and upper arm were inside it: 7 skin points at t+4).
- She touches nothing else: no second hand, nothing worn, nothing on the ground but the table's four legs.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/073-oku/goals.json`; the checked layout is
  `plans/qwen/qplans/073-oku/layout.json`. `plan_lint` gives **0 errors, 1 warning** (the `looks` one, explained
  below) and `plan_check` gives **20 of 20 PASS, no snap, no TOO FAR** (every reach 0.18–0.22u against her 0.23u arm).
  The numbers the goals were taken from:
  - the bag shows **14%** of the kanji (goal ≥ 8); the star pop **7%** at t+3.5 (goal ≥ 5 — s 0.20 showed only 4%,
    s 0.24 shows 7%); the bag is **95%** visible;
  - the carry moves the bag **up 0.29u** (goal ≥ 0.2), the lowering **down 0.15u** and the lift-back **down 0.21u**
    (goals ≥ 0.1); the bag drifts **0u** while it stands on the table (goal ≤ 0.008);
  - her left hand is **touching** the bag while she carries and sets it down (249 of 475 skin points within 0.01u;
    goal ≤ 0.02) and is **0.07u** off it once it is on the table (goal ≥ 0.05 — see the let-go note below);
  - the bag's middle sits **[-0.12, +0.11, +0.01]** from the table top's middle while it stands there (goal x −0.25 to
    −0.02, y 0.06 to 0.16, z ±0.10);
  - she is **86%** visible (goal ≥ 85 — tight: if the built scene drops under it, step her 0.02u toward +x and re-check
    the reach), the word **100%**, nothing passes into her or into the table at any of the 28 moments.
- While building, after every change: `check_goals` with card w1421850, goals
  `plans/qwen/qplans/073-oku/goals.json`, loop 7.
- The `moves` goals are the carry (up), the lowering (down) and the lift-back (down); `still` is the bag standing on
  the table while she lets go, straightens and nods — that stillness **is** 置く, so never let the bag jiggle there.
- **Every fault plan_check lists is `model gal2 PASSES INTO mesh bag` — and it is a layout artefact, not a design
  fault.** A blockout reach can only follow a thing's middle (`"to": "bag"`) or a fixed point, and the bag moves, so
  the layout puts her fist *inside* the bag; the whole-loop scan then counts her skin points inside it. In the built
  scene the palm rests against the handle's arc (0.013u wire, `grip` with `r` = the wire radius) and her fist stays
  outside the bag — which is what `clear: gal2` with `except: ["bag"]` is for. Nothing else is on the fault list: no
  FLOATS ABOVE, no SUNK INTO, no body through the table, at any moment.
- **There is no `rests` goal, and that is on purpose.** `scripts/lib/inspect-page.mjs` reports any small mesh whose box
  intersects a person's box as *"is on <person> (worn or held)"*, and her arm necessarily reaches into the bag's box
  while she carries and sets it down, so `{ "rests": "bag", "on": "table" }` FAILs at every moment even when the bag
  stands properly on the table top (it did: measured, then dropped). What checks the same thing here is the `offset`
  goal (the bag's middle over the table top's middle, 0.11u above it), `clear: table` (nothing sinks into it) and the
  fault scan listing no FLOATS ABOVE for the bag.
- **No `looks` goal in goals.json — do not add one** (this is plan-lint's one warning). The look itself is required
  (she watches the bag from the lift to the payoff) and it is in the **layout**:
  `"looks": [{ "at": "bag", "t": [0.6, 4.6] }]` — **one** long window; overlapping look windows snapped the head in
  plan 072. `scripts/lib/goals.mjs`, which every `inspect.mjs` / `plan_check` run judges goals.json with, does not know
  a `looks` goal (`motionGoal` lists moves / turns / still / sees / apart / spread / under / touches / tilt / strokes /
  in) and calls it an *unknown goal*, FAILing it at all 28 moments (measured), although `scripts/lib/motion.mjs`
  measures it fine. Those are library files no agent may change, so the watching stays where it can be checked: the
  layout's `looks`, the beat timeline's `gal2 head` line and the body rules (`joints move as a body can`, `alive`).
  While building, run `node scripts/motion.mjs w1421850 --goals plans/qwen/qplans/073-oku/goals.json --loop 7` and read
  the `gal2 head` line: the head must be toward the bag from about t+1 to about t+4.6, not frozen and not snapping.
- **The let-go reads 0.07u, not the 0.13u of the drawing**: the layout's hand lands 0.07u from the bag (its IK does not
  quite reach the point that close to the body), so the goal asks ≥ 0.05 rather than 0.08. In the built scene the hand
  drops all the way to her side, so the real number is bigger; never tighten this goal to 0.08 again.
- If `clear: gal2` or `clear: table` complains, `measure` the two at the failing moment (`what: "gal2 left hand,bag,table"`)
  and move the bag's place further from her body (x 0.48 → 0.52) or the table's legs in — never shrink the bag.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-put-down2$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (does the bag read as a bag going onto the table?) and `held.jpg`:
  `node scripts/inspect.mjs w1421850 --goals plans/qwen/qplans/073-oku/goals.json --loop 7 --times 0.5,1.8,2.8,3.6,4.5,5.8 --out plans/qwen/renders/073-oku`.
  Then the orbit render: `node scripts/orbit.mjs w1421850 --times 1.8,2.8,3.6 --out plans/qwen/renders/073-oku.jpg`.
  Ask yourself: would a child see her **put** the bag on the table and see it **stay** there?

## Commit

`置く: a schoolkid sets her bag down on her low table, lets go and it stays there (plan 073)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.