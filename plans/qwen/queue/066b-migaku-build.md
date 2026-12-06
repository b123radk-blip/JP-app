> **Build from Qwen's own plan** (planning task 066-plan-migaku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 066: 磨く "to polish; to shine" (card w1523940), scene `q-polish`

Card: w1523940
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a girl stands beside the word with a white cloth in her hand. She bends over a big
brown shoe lying on a little wooden stand and **rubs it with the cloth — three strokes back and forth** along it. When
she stops, the shoe has **turned shiny** (a darker, glossy brown) and **golden sparkles rise off it** while she looks at
her work and gives one small nod. Then the shine fades and the scene is exactly where it began, so what the learner
sees again and again is: rubbing a thing with a cloth → the thing **shines**. The one thing that says 磨く is the
after-state: a dull thing made bright by rubbing, with sparkles to prove it.

It is a different story from every other card in this batch: nothing is swept along a floor (掃除's broom and dustpan),
nothing is stuck on a wall (貼る), nothing is set down on a table (置く), nothing is worn on the head or face (帽子, 眼鏡),
no key or door (鍵), no rain, no pond, no fish. The working thing here is a **cloth on a shoe**, the motion is
**short back-and-forth strokes on one spot**, and the payoff is a **material change plus sparkles**, not a moved object.

Skills: hold-a-prop (her palm rests on the cloth's left edge for the whole loop — the cloth never leaves her hand, so
one `grip` with k = 1 carries it), pose-a-person (the bow over the shoe, the head down while she works, the nod at the
end), animate-beats (the stroke path, the staggered sparkle pops, the gloss easing back so the loop closes).
No `Verb:` — no verb template in `plans/qwen/verbs/index.json` covers "polish"; but the strokes are measured with the
sweep template's `strokes` goal format and the realism rules apply: every stroke goes out and comes back.

## Code

- The scene is `q-polish`: replace the stub `src/effects/vignettes/q-polish.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1523940.json` already points at
  `{ "type": "q-polish" }`). Start the file with a comment describing the scene beat by beat. The rest of the recipe
  (`ivory`, `draw`, `sky:day`) stays, and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-polish': VM(1, ...)` in `src/effects/vcat-qw.js` (line 25 is the stub). Write it as
  `VM(pdc('gal3') + 6, ...)` — the girl (6 dc) plus the stand, the shoe, the cloth and three sparkle bursts (6 dc) —
  and the models `['gal3']`, so `node scripts/check-piece-costs.mjs vignette "^q-polish$"` says `0 cost mismatches`.
  The description, for example: `磨く (gal3): a girl bends over a big brown shoe on a little wooden stand and polishes
  it with a white cloth, three strokes back and forth; the shoe turns shiny and golden sparkles rise off it while she
  looks at it and nods; the shine fades and the loop begins again`.
- The numbers below are the checked layout `plans/qwen/qplans/066-migaku/layout.json`, run with
  `node scripts/plan-check.mjs w1523940 plans/qwen/qplans/066-migaku/layout.json --goals
  plans/qwen/qplans/066-migaku/goals.json --times 1.6,3.2,5.0`: **17 of 17 goals PASS**, every reach OK against her
  0.28u arm (0.21 – 0.28u), **no snaps**, the loop closes, nothing slides, every held move has the body in it, tool
  strokes come back, and the whole-loop fault list is **empty**: the shoe touches the stand's top, the cloth floats
  0.015u over the shoe's heel while it rubs (the rub), her palm rests on the cloth's edge, and she touches nothing but
  air, cloth, shoe and stand.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal3`: `actor('gal3', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`). Measured on the real model: 0.37 wide × 0.93 tall × 0.42 deep facing the learner, hips 0.28, chest 0.46, shoulders 0.55, head bone 0.64, top 0.93, **arm 0.28** | feet at `(0.55, 0, 0.06)`; she faces the learner (**turn 0**) for the whole loop and never walks: a goal checks her foot stays on that spot. Her **left** hand is the working hand (she faces the learner, so her left side is toward the stand, +x); her right hand never leaves her side |
| the stand | `stand` (`stand.name = 'stand'`): one `solidProp`, **1 draw call**: wood #8a6a4a body `G.box(0.30*u, 0.18*u, 0.26*u)` centred at y `0.09*u` with a lighter #9a7a56 top plate `G.box(0.34*u, 0.02*u, 0.30*u)` at y `0.19*u` (its top at y **0.20**) | bottom middle at `(0.93, 0, 0.10)`; it shows 25% as big as the kanji |
| the shoe | `shoe` (`shoe.name = 'shoe'`): one `solidProp`, **1 draw call**: dark sole #3a2a1a `G.box(0.34*u, 0.04*u, 0.15*u)` at y `0.02*u`, heel #8a5a30 `G.box(0.16*u, 0.10*u, 0.15*u)` at x `-0.08*u`, y `0.09*u`, toe #8a5a30 `G.box(0.15*u, 0.06*u, 0.14*u)` at x `0.09*u`, y `0.07*u` — its origin its bottom middle, its heel top at y **0.34** in the world | on the stand: bottom middle at `(0.93, 0.20, 0.10)`, heel toward the girl (−x), toe away (+x), never moving all loop (a `still` goal). It shows 14% as big as the kanji. Its mesh material is the shine: lerp its colour between dull `0x8a5a30` and shiny `0x5a3418` (below) |
| the cloth | `cloth` (`cloth.name = 'cloth'`): one group, **1 draw call pair**: white #f2eee2 `G.box(0.10*u, 0.03*u, 0.08*u)` with a fold #e8e2d2 `G.box(0.06*u, 0.025*u, 0.05*u)` on top; **its origin is its middle** | held in her left palm at her chest at `(0.58, 0.46, 0.24)` at rest; over the shoe's heel at `(0.855…0.935, 0.37, 0.10)` while it rubs (its bottom 0.015u over the heel top — the rub) |
| the sparkles | `spark1`, `spark2`, `spark3`: three `burst(u, { s: 0.06 })` / `s: 0.055` / `s: 0.05` from `pieces/kit-things.js` (#ffe040, #ffe040, #fff3c0), named `spark1`…`spark3` (the goals count them together as 'spark'), shown with `pop` | over the shoe at `(0.85, 0.48, 0.06)`, `(1.02, 0.50, 0.16)`, `(0.93, 0.54, 0.10)`, rising 0.10u while they show |

Nobody else is in the scene: no ground prop, no bubble, no second person.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.0 | `Idle`: she stands at 0° facing the learner, the cloth in her left palm at her chest, her palm already on its left edge (`grip` k = 1 from the start — she is holding it) | cloth middle `(0.58, 0.46, 0.24)` |
| 1.0 – 1.4 | **she bends over the shoe**: `bow` in to 0.35, her head follows down toward it | — |
| 1.2 – 1.5 | **the cloth goes up to the shoe**: its middle eases `(0.58, 0.46, 0.24)` → `(0.855, 0.37, 0.10)`, the heel's left end | the cloth's bottom 0.015u over the heel top |
| 1.5 – 3.9 | **three strokes**: the cloth slides along the heel, x `0.855` → `0.935` → `0.855` → … (0.4 s per leg, a smooth cosine so each stroke eases), y and z fixed; her bowed body rides each stroke | 6 legs of 0.08u (a `strokes` goal: ≥ 3 out-and-back, each 0.08–0.45u; a `moves` goal: ≥ 0.07 right in 1.5–1.9) |
| 3.9 – 4.3 | she finishes on the heel and holds the cloth there one beat | cloth `(0.855, 0.37, 0.10)` |
| 3.7 – 4.1 | **she straightens up**: bow out over 0.4 s | 0 |
| 3.9 – 4.4 | **the shoe turns shiny**: its material colour lerps dull `0x8a5a30` → shiny `0x5a3418` | — |
| 4.3 – 4.7 | **the cloth comes back to her chest**: middle eases to `(0.58, 0.46, 0.24)`; her palm rides its edge the whole way | at rest |
| 3.9 / 4.1 / 4.3 | **the sparkles pop** over the shoe one after another (`pop` in over 0.3 s each), rise 0.10u by 6.4 | `spark1`, `spark2`, `spark3` shown |
| 5.5 – 6.2 | she looks at her work and gives **one small nod** (`a.turn('Head', 0.15 * bump(v, 5.5, 0.7))`) | — |
| 6.2 – 6.5 | **the sparkles pop out** (`pop` k → 0) | — |
| 6.6 – 7.4 | **the shine fades back**: the colour lerps shiny → dull, so t = 8 is t = 0 | dull shoe |
| 7.4 – 8.0 | `Idle` exactly as at the start, so the loop ends where it began | — |

Rest is 1.0 s at the start and 0.6 s at the end; the rest of the loop is the action. Nothing disappears and nothing is
left behind: the cloth never leaves her hand, the shoe never leaves the stand, and the two states that cannot come back
by moving (the shine, the sparkles) ease and pop away inside the loop.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal3', ADULT * u), stand = /* the stand above */, shoe = /* the shoe above */, cloth = /* the cloth above */;
const DULL = new THREE.Color(0x8a5a30), SHINE = new THREE.Color(0x5a3418);
const spark = [burst(u, { s: 0.06 }), burst(u, { s: 0.055 }), burst(u, { s: 0.05 })];
spark[0].name = 'spark1'; spark[1].name = 'spark2'; spark[2].name = 'spark3';
spark.forEach((s) => group.add(s));
const loop = 8;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;              // pre: the strokes are still drawing
  a.pose('Idle', t);                                                 // ALWAYS first, every frame
  a.group.position.set(B.maxX + 0.55 * u, floor, 0.06 * u);
  const bow = 0.35 * inOut(v, 1.0, 0.4, 3.7, 0.4);                   // bends over the shoe: in 1.0-1.4, out 3.7-4.1
  a.bow(bow);
  a.turn('Head', 0.22 * bow + 0.15 * bump(v, 5.5, 0.7));             // head down while she works, one nod at the end
  // the cloth: chest -> heel, three strokes (0.4 s a leg), a hold beat, chest again — a pure function of v
  const up = between(v, 1.2, 1.5) * (1 - between(v, 4.3, 4.7));      // 0 at the chest, 1 over the shoe
  const live = between(v, 1.5, 1.54) * (1 - between(v, 3.9, 3.94));  // the stroke window only
  const x = 0.855 + live * 0.08 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (v - 1.5) / 0.8));
  cloth.position.set(lerp(0.58, x, up) * u, lerp(0.46, 0.37, up) * u, lerp(0.24, 0.10, up) * u);
  cloth.rotation.set(0, 0, 0);                                       // it never tips: the palm keeps it flat
  // the shine: dull -> shiny after the last stroke, back to dull before the loop ends
  shoe.material.color.lerpColors(DULL, SHINE, between(v, 3.9, 4.4) * (1 - between(v, 6.6, 7.4)));
  // the sparkles: pop in staggered over the shoe, rise while they show, pop out
  const at = [3.9, 4.1, 4.3], base = [[0.85, 0.48, 0.06], [1.02, 0.50, 0.16], [0.93, 0.54, 0.10]];
  spark.forEach((s, i) => {
    const k = between(v, at[i], at[i] + 0.3) * (1 - between(v, 6.2, 6.5));
    pop(s, k, base[i][0] * u, (base[i][1] + 0.10 * between(v, at[i], 6.4)) * u, base[i][2] * u);
  });
  // her palm on the cloth's left edge for the whole loop: the grip takes the cloth's LIVE middle every frame
  const mid = cloth.position.clone();
  const toward = mid.clone().sub(a.at('chest')).normalize();         // from her body to the cloth: the palm faces it
  a.grip('L', mid, toward, 0.05 * u, 1);                             // r = half the cloth's width: the palm lands ON its edge
}
```

- `a.grip('L', mid, toward, r, k)` puts her palm's surface against the cloth (skill `hold-a-prop`); `mid` is the
  cloth's **live** middle every frame, never a fixed point, and `r` = 0.05u = half its width, so the palm rides its
  left edge (the checked layout's hand points `(0.56, 0.44, 0.21)` at rest and `(0.805…0.885, 0.385, 0.10)` on the shoe
  are that edge). Do **not** also call `a.hold`: the cloth has its own path above, and k = 1 the whole loop because
  she never puts the cloth down.
- `burst(u, { s })` is s wide in u, so `burst(u, { s: 0.06 })` is a 0.06u sparkle; `pop(mesh, k, x, y, z)` from
  `q-common.js` shows and scales it; `burst` carries `flies`, so the sparkles in the air are not FLOATS faults.
  No burst sits over her face at any moment: they sit over the shoe, +x of her head.
- `shoe.material.color.lerpColors(DULL, SHINE, k)`: the shine is a material state, not a move — that is why the shoe
  has no `moves` goal but a `still` one. Keep the two colours exactly as above so the fade-back at 6.6–7.4 is visible.
- Imports: `THREE`; `acts`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`; `actor` from
  `./model-kit.js`; `ADULT`, `lerp`, `pop` from `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from
  `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`. No new helpers.
- The built scene must keep the layout's line: the palm's **surface** on the cloth's edge and the cloth's bottom
  0.015u over the heel while it rubs, so after building the whole-loop fault list must have **no** `gal3 PASSES INTO`
  line and the cloth must not read as FLOATS ABOVE the shoe (0.015u is the rub; do not raise it to "fix" a float — if
  the scan wants more, lower the heel box by 0.005u instead).

## Goals and checks

- `plans/qwen/qplans/066-migaku/goals.json` is the last word on when each beat happens. After building, run
  `check_goals` (card `w1523940`, goals `plans/qwen/qplans/066-migaku/goals.json`, loop 8) after every change; then
  `node scripts/inspect.mjs w1523940 --goals plans/qwen/qplans/066-migaku/goals.json --loop 8 --times 0.5,1.7,3.3,5.0
  --out plans/qwen/renders/066-migaku` and `node scripts/orbit.mjs w1523940 --times 1.7,3.3,5.0 --out
  plans/qwen/renders/066-migaku.jpg`.
- **Why the `rests` goal window is 5 – 8 and not the whole loop.** The support scan reads a hand next to the shoe as
  "held by gal3" while she strokes (1.5 – 4.3), and a `rests` goal then fails on the word "held". After her hand is
  back at her chest (from 4.7) the shoe's support is the stand again; the window checks that. The fault scan still
  covers the shoe's seating all loop (SUNK / FLOATS), and the `still` goal covers its immobility.
- **Why the `strokes` goal's len is 0.08 – 0.45.** The walk from her chest to the shoe and the last walk back are the
  same direction as the first and last stroke legs, so the counter merges them into legs of 0.39 and 0.24 — inside
  0.45, outside 0.35. The strokes themselves are 0.08u legs (her arm is 0.28u and the reach limits the amplitude; the
  `moves` goal asks ≥ 0.07 right for the first out-stroke).
- **Why there is no `faces` goal.** The shoe lies flat on the stand and its top is not the point — the point is the
  rubbing and the shine; what carries the read is `big` (14%) on the shoe, `visible` on the girl and the word, and the
  sparkle goals.
- **What the plan check said (planner round).** `node scripts/plan-check.mjs w1523940
  plans/qwen/qplans/066-migaku/layout.json --goals plans/qwen/qplans/066-migaku/goals.json --times 1.6,3.2,5.0`:
  **17 of 17 PASS**, every reach OK (0.21 – 0.28u against her 0.28u arm), **no snaps**, the loop closes, nothing
  slides, every held move has the body in it, tool strokes come back, and the whole-loop fault list is **empty**.
  The seat picture at 1.6 / 3.2 / 5.0 reads: girl, stand, shoe, cloth on the shoe mid-stroke, and at 5.0 the girl
  upright with three golden sparkles over the shoe — the kanji 100% visible beside them.
- Ask at the end: would a child who has never seen 磨く guess "polish; shine" from the scene alone — a cloth rubbed
  back and forth over a shoe, then a shiny shoe with sparkles rising off it? If the strokes read as one big wave rather
  than three, shorten each leg's ease by lowering the cosine frequency is **not** allowed (the legs are the beat);
  instead make the bow ride each stroke (`a.turn('Abdomen', 0.05 * live)`) so the body visibly works.

## Commit

`磨く: a girl polishes a big shoe on a stand until it shines (plan 066)`, then the report as the README says. Paste the
last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.