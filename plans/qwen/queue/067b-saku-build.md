> **Build from Qwen's own plan** (planning task 067-plan-saku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 067: 咲く "to bloom; to flower" (card w1297210), scene `q-bloom`

Card: w1297210
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a small garden bed beside the word. On it a green stem carries a **closed pink bud**,
and two smaller side buds stay closed all loop — the contrast. The bud **opens**: its six pink petals swing out around
a gold centre (each petal turns ~90° on its own hinge, from converging-up to a flat radial fan facing the learner),
the flower **lifts a little** as its stem seems to stretch, and one gold sparkle pops once when it is fully open. The
open flower holds while it shows off, then the petals **fold back up** into the bud and the loop begins again. A child
watches before → open → before: that change is 咲く. The thing on screen *is* the meaning: a bud turning into a flower
and back, nothing else telling the story.

**How it differs from every other card.** 花 (`q-flower`, card 7f8e) is the closest: a person in a pot, the stem
*growing* by scaling, the bud opening by *scaling* up, a きれい! label. Here there is **no person, no pot, no label**:
a soil bed instead, the opening is petals **rotating on hinges** (a mechanical fan, not a scale), the head **faces the
learner** like a sunflower (petals in the vertical plane), the flower lifts on a static stem, and the two closed side
buds make the change the only movement. No card in `plans/qwen/` has a personless time-lapse bloom with hinge petals.

Skills: animate-beats (the petal hinges, the sway that is exactly periodic with the loop, the loop seam). No
pose-a-person / hold-a-prop / wear-on-head-or-face: **no person and nothing held** — the flower is planted. No
`Verb:` line: 咲く is not in `plans/qwen/verbs/index.json`, and nothing here is a stroke that must come back, a tilt
or an "into" action.

## Code

- The scene is `q-bloom`: replace the stub `src/effects/vignettes/q-bloom.js` (it already exports `SCENES`, is already
  registered, and the card `content/cards/w1297210.json` already points at `{ "type": "q-bloom" }`). Start the file
  with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, the card's own
  `sky:dawn`) stays, and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-bloom': VM(1, ...)` in `src/effects/vcat-qw.js` (line 26 is the stub). Write it as
  `VM(13, ..., [])` — soil 1 dc, stem 1, the head 8 (gold core + 6 petal meshes + merged sepals), the two side buds
  1 each, the sparkle burst 1 — and **no models**, so
  `node scripts/check-piece-costs.mjs vignette "^q-bloom$"` says `0 cost mismatches`. The description, for example:
  `咲く: a time-lapse bloom beside the word — a closed pink bud on its stem opens six petals around a gold centre
  (they swing out on hinges, the flower lifting a little), a sparkle pops once, it holds while two smaller buds stay
  closed, then the petals fold back up and the loop begins again`.
- The numbers below are the checked layout `plans/qwen/qplans/067-saku/layout.json`, run with
  `node scripts/plan-check.mjs w1297210 plans/qwen/qplans/067-saku/layout.json --goals plans/qwen/qplans/067-saku/goals.json`:
  **12 of 12 goals PASS** (the open flower shows **27%** as big as the kanji, 100% visible), **no snaps**, the loop
  closes, nothing slides, and the whole-loop fault list is **empty**. The seat picture at t+1 / t+3 / t+5 reads: a
  closed bud on its stem between two smaller closed buds → the open pink flower with its gold centre → still open;
  the word 咲く 100% visible beside them.
- Imports: `THREE`; `acts`, `timeline`, `inOut` from `./timeline.js`; `G`, `mesh`, `solid` from `../pieces/shape-kit.js`;
  `solidProp` from `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`; `pop`, `lerp` from `./q-common.js`
  (`lerp` if `q-common.js` has it, else a local `(a, b, k) => a + (b - a) * k` is forbidden — use `THREE.MathUtils.lerp`).
  No new helpers.

## The props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | What and where |
|---|---|---|
| the bed | `soil` (`soil.name = 'soil'`), 1 `solidProp` | dark soil #6b4a2f box `0.84 × 0.07 × 0.28`, bottom middle at `(1.05, 0, 0)` — it rests on the ground line, spanning x 0.63…1.47 |
| the stem | `stem` (`stem.name = 'stem'`), 1 `solidProp` | green #3f9a45 stalk `G.cyl(0.013u, 0.017u, 0.62u)` (thin at the top) plus two leaf ellipsoids `G.sphere(0.028u, ±0.05u, 0.30u/0.40u, 0, 1.6, 0.55, 0.8)` in #4aae50; base at `(1.05, 0.06, 0)` — the base sinks 0.01 into the soil top (planted, not floating); top at y 0.68 |
| the flower head | `bloom` (`bloom.name = 'bloom'`), 8 dc | one group at rest centred `(1.05, 0.65, 0.03)`, rising to `(1.05, 0.695, 0.03)` while it opens and back by 6.6. Inside: the gold core #ffd23e `G.sphere(0.058u, 0, 0, 0, 1, 1, 0.7)`; **six petals**, each `mesh.name = 'petal'`, pink #ff7aa8, `G.sphere(0.05u, 0, 0.155u, 0, 0.55, 1.9, 0.30)` (0.19 long, 0.055 wide, 0.03 thin; its inner end 0.06 from the head's middle, clear of the core's 0.058 radius), each with `userData.flies = true` (below), on its own hinge (below); three sepals #3f9a45 **named `bud`** (one merged mesh), small ellipsoids cupping the base at 120° apart, static. The whole head is tilted `rotation.x = 0.13` (≈7.5°, its face up toward the learner) |
| the petal hinges | (part of `bloom`) | petal i (i = 0…5, `a = i·60°`): an outer group with `rotation.z = a − 90°`, holding a hinge group whose `rotation.x = θᵢ`; the petal mesh sits at `(0, 0.155u, 0)` inside the hinge. With θ = 0 all six petals point straight up from around the core (**the closed bud**); at θ = 90° petal i lies radially at angle a (**the open flower**). Closed `θc = 0.14 + 0.04·(i % 3)` (≈8–10°, tips leaning a hair toward the learner), open `θo = π/2 + 0.16` (≈100°, tips a touch below the head plane — a soft droop). Each petal swings ≈85–92°, well over 45° |
| the side buds | `budL`, `budR` (named), 1 dc each | small closed buds that **never open** — the contrast: a short green stem (`G.cyl(0.011u, 0.014u, 0.30u/0.24u)`) with a pink bud ellipsoid `G.sphere(0.035u, 0, 0.325u/0.265u, 0, 1, 1.3, 1)` on top; bases at `(0.74, 0.06, 0.05)` and `(1.38, 0.06, −0.03)`, each planted 0.01 into the soil |
| the sparkle | `glit` | `burst(u, { s: 0.3, n: 6, color: 0xffe060 })` from `kit-things.js` (already `flies`): one gold star burst at the open head's middle, shown 3.0–3.9 only |

Nobody else is in the scene: no person, no ground beyond the bed, no bubble, no label. Everything sits within x 0.6…1.5,
y 0…0.85 — to the right of the word, under the kanji's height.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

The whole plant (stem, head, side buds — everything but the soil) sways gently the whole loop:
`plant.rotation.z = 0.025 * Math.sin(t * Math.PI * 0.75)` — exactly 3 cycles per 8 s, so t = 0 and t = 8 match.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.2 | **rest**: the closed bud waits on its stem (petals at θc, converging over the core; sepals cupping the base), the plant sways | bud; the two `bud` goals cover 0 – 1.0 |
| 1.2 – 2.8 | **the opening**: `const k = timeline(v, { open: [1.2, 1.6, 'out'] }).open` (0 → 1, reaching 1 at 2.8); each hinge `θᵢ = lerp(θc, θo, k)`; the head rises `y = 0.65 + 0.045·k` (the stem seems to stretch; its top stays inside the core) | petals a radial fan facing the learner; a `moves` goal: `bloom` ≥ 0.03 up in this window (measured 0.04) |
| 2.8 – 3.0 | settle (nothing new) | — |
| 3.0 – 3.9 | **the sparkle**: `pop(glit, inOut(v, 3.0, 0.3, 3.5, 0.4), ...)` at the head's live middle, `glit.rotation.z = v` | one gold burst, gone by 3.9 |
| 3.2 – 5.2 | **showing off**: the open flower holds; the sway continues (drift ≤ 0.02u, turn ≤ 2°) | a `still` goal covers 3.2 – 5.2 |
| 5.2 – 6.9 | **the folding back**: `timeline(v, { close: [5.2, 1.7, 'in'] }).close` = c (0 → 1 by 6.9); `k' = k·(1 − c)`; hinges back to θc, head down `0.695 → 0.65` (arriving by 6.6) | the closed bud again at 6.9 |
| 6.9 – 8.0 | **rest** as at the start, the same sway, so the loop ends where it began | — |

Rest is 1.2 s at the start and 1.1 s at the end; the rest of the loop is the action.

## Kit calls (the same seconds and numbers as the layout)

```js
const u = stage.u, B = stage.box, floor = B.minY, group = new THREE.Group(), loop = 8;
const soil = solidProp([[G.box(0.84 * u, 0.07 * u, 0.28 * u, 0, 0.035 * u, 0), 0x6b4a2f]], 0.4);
soil.name = 'soil'; soil.position.set(B.maxX + 1.05 * u, floor, 0);
const plant = new THREE.Group();                                  // everything that sways; origin at the soil top
plant.position.set(B.maxX + 1.05 * u, floor + 0.06 * u, 0);
const stem = solidProp([[G.cyl(0.013 * u, 0.017 * u, 0.62 * u, 0, 0.31 * u, -0.03 * u), 0x3f9a45],
  [G.sphere(0.028 * u, -0.05 * u, 0.30 * u, -0.03 * u, 1.6, 0.55, 0.8), 0x4aae50],
  [G.sphere(0.028 * u, 0.05 * u, 0.40 * u, -0.03 * u, 1.6, 0.55, 0.8), 0x4aae50]], 0.4);
stem.name = 'stem';
const budL = solidProp([[G.cyl(0.011 * u, 0.014 * u, 0.30 * u, -0.31 * u, 0.15 * u, 0.05 * u), 0x3f9a45],
  [G.sphere(0.035 * u, -0.31 * u, 0.325 * u, 0.05 * u, 1, 1.3, 1), 0xff7aa8]], 0.45);
budL.name = 'budL';
const budR = solidProp([[G.cyl(0.011 * u, 0.014 * u, 0.24 * u, 0.33 * u, 0.12 * u, -0.03 * u), 0x3f9a45],
  [G.sphere(0.035 * u, 0.33 * u, 0.265 * u, -0.03 * u, 1, 1.3, 1), 0xff7aa8]], 0.45);
budR.name = 'budR';
const bloom = new THREE.Group(); bloom.name = 'bloom';            // the head, relative to the plant
bloom.position.set(0, 0.59 * u, 0.03 * u);                        // world y 0.65 at rest; rises to 0.695
bloom.rotation.x = 0.13;                                          // face tilted up toward the learner
bloom.add(mesh(G.sphere(0.058 * u, 0, 0, 0, 1, 1, 0.7), solid(0xffd23e, 0.55)));
const hinges = [];
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2, h = new THREE.Group(); h.rotation.z = a - Math.PI / 2;
  const hinge = new THREE.Group(), p = mesh(G.sphere(0.05 * u, 0, 0.155 * u, 0, 0.55, 1.9, 0.30), solid(0xff7aa8, 0.5));
  p.name = 'petal'; p.userData.flies = true;                      // hung on the head, not standing on anything
  hinge.add(p); h.add(hinge); bloom.add(h); hinges.push(hinge);
}
// sepals: three small green ellipsoids cupping the base, 120° apart, one merged mesh named 'bud' (static)
const glit = burst(u, { s: 0.3, n: 6, color: 0xffe060 }); glit.name = 'glit';
group.add(soil, plant); plant.add(stem, budL, budR, bloom, glit);
const THc = (i) => 0.14 + 0.04 * (i % 3), THo = Math.PI / 2 + 0.16;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;           // pre: the strokes are still drawing
  const k = timeline(v, { open: [1.2, 1.6, 'out'] }).open *      // 0 bud → 1 open
    (1 - timeline(v, { close: [5.2, 1.7, 'in'] }).close);
  plant.rotation.z = 0.025 * Math.sin(t * Math.PI * 0.75);       // 3 cycles per loop: t and t+8 match
  for (let i = 0; i < 6; i++) hinges[i].rotation.x = THREE.MathUtils.lerp(THc(i), THo, k);
  bloom.position.y = (0.59 + 0.045 * k) * u;                     // the lift as it opens (world 0.65 → 0.695)
  const sp = inOut(v, 3.0, 0.3, 3.5, 0.4);                       // the sparkle: in 3.0-3.3, out 3.5-3.9
  pop(glit, sp, bloom.position.x, bloom.position.y, bloom.position.z + 0.06 * u);
  glit.rotation.z = v;
}
```

- Everything is a pure function of `t`: no state between frames, no `Math.random`, no clip changes (there is no
  person). The sepals stay static (garnish; the goals only check that they sit on the stem before the opening).
- The built scene has **no cut**: `bloom` is visible the whole loop — at t = 0 its petals sit at θc and read as the
  closed bud. (The layout's separate `bud` stand-in and its `hidden` windows exist only because a blockout cannot
  rotate petals; the builder must not copy them.)
- `pop(mesh, k, x, y, z)` from `q-common.js`; `burst` already carries `userData.flies`, so the sparkle is never a
  FLOATS ABOVE fault; it is in the air on purpose and is not a fault either.

## Goals and checks

- `plans/qwen/qplans/067-saku/goals.json` is the last word on when each beat happens. After building, run `check_goals`
  (card `w1297210`, goals `plans/qwen/qplans/067-saku/goals.json`, loop 8) after every change; then
  `node scripts/inspect.mjs w1297210 --goals plans/qwen/qplans/067-saku/goals.json --loop 8 --times 0.5,2.0,3.4,4.5,6.0
  --out plans/qwen/renders/067-saku` and `node scripts/orbit.mjs w1297210 --times 0.5,2.0,3.4 --out
  plans/qwen/renders/067-saku.jpg`.
- **Why the `still` margins are 0.05u / 8°.** The plant sways ±0.025 rad the whole loop: the head drifts ≤ 0.02u and
  turns ≤ 2° inside any window, so the sway never eats the `still` goals — but a builder who adds a bigger sway would
  fail them; keep the sway at 0.025.
- **Why the petals carry `userData.flies`.** Each petal hangs on its hinge in the air: the support scan drops a ray
  from each mesh's middle and finds only the soil 0.5u below, which it calls FLOATS ABOVE because it cannot see the
  hinge. `flies` skips that verdict for the petals only (it never skips PASSES INTO, and there is none: the petal's
  inner end at 0.06 stays clear of the core's 0.058 radius). The gold core keeps no `flies`: at the checked head
  height (0.65 rest, 0.695 open) the ray from it lands more than 0.5u above the soil, which the scan reads as
  "high in the air", not a fault. **Do not lower the head** — at 0.60 the core's gap is 0.47u and it FAILS as
  FLOATS ABOVE (round 2 of the plan check).
- **Why `bud` means two things.** In the layout, `bud` is a stand-in pink bud (the blockout cannot rotate petals,
  so the closed state is a ball and the open state a made fan, swapped with `hidden` windows at 1.2 and 6.9). In the
  built scene there is no stand-in: `bloom` is visible the whole loop and the closed state is its own petals at θc,
  and the name `bud` belongs to the static sepal mesh cupping the head's base. Both readings satisfy the two `bud`
  goals (on the stem, still, over 0 – 1.0) at every moment they run.
- **Why there is no `faces` goal.** The head's face (the petal fan) is turned at the learner by construction
  (`rotation.x = 0.13`, petals in the vertical plane); what carries the reading is `big` (the open fan) and the
  motion goals.
- **Why the petal swing has no `turns` goal.** A `turns` goal needs one named thing to rotate; the blockout's petals
  are static (it cannot hinge them), so a goal on `petal` would FAIL there and lie. The built scene's motion timeline
  must show each `petal` swinging ≈85–92° between 1.2 and 2.8 and folding back between 5.2 and 6.9 — hold the beat
  timeline against the table above line by line (`motion` / `check_goals`).
- Ask at the end: would a child who has never seen 咲く guess "bloom; flower" from the scene alone — a closed bud
  whose petals swing open around a gold centre while its smaller neighbours stay closed? If the opening reads as a
  sunflower face rather than a bloom, lengthen the open beat (1.2 – 2.8) rather than moving the head.

## Commit

`咲く: a time-lapse flower opens its six petals beside the word — bud, swing open, sparkle, fold back (plan 067)`, then the report as the README says.