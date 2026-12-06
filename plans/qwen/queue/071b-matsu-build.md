> **Build from Qwen's own plan** (planning task 071-plan-matsu.md; its plan-check FAILs were a checker bug, fixed in eba66e2: 19/19 now). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 071: 待つ "to wait" (card w1410590), new scene `q-wait2`

Card: w1410590
Model: basalt
Reviewer: local
Inspect: --loop 7

## Ideas

1. **The crossing light** (a person + an object): a schoolgirl waits at the kerb beside a traffic light whose **red**
   lamp is lit. She fidgets — two little hops in place, a head shake — and keeps glancing at the red lamp. Then the
   **amber** comes on (still waiting), and then the **green**: a little star burst pops above the light and she jumps
   and puts a hand up. The light cycles back to red by the end, so the loop can begin again.
   *instant 3* (red means wait, green means go — drilled into every child), *story 3* (red → amber → green, waiting ends),
   *life 3* (fidgeting, glances, a head shake, a jump of joy), *new 2* (a person standing by a pole — but the pole
   changes and she reacts to it). **Total 11 — picked.**
2. **No person: an hourglass on a little table.** Sand runs from the top bulb to the bottom; the last grain falls, a
   star pops, and the glass tips over and starts running again. *instant 2* (a child reads "time / soon", not "wait"),
   *story 3*, *life 2* (nothing alive to react), *new 3*. Total 10.
3. **Waiting for a friend at the school gate** (two people): a boy waits by a post, taps his foot, looks down the path;
   a girl walks in from off the picture and he jumps and waves. *instant 3*, *story 3*, *life 2* (only one of them
   reacts), *new 1* (the plainest "someone waits, someone comes" — closest to the old bus-stop scene for this word).
   Total 9.

Idea 1 wins: the light itself carries the meaning (red = wait, green = go) and something on screen changes twice, so the
scene is a story rather than a person standing.

Payoff: 3.2 s: the light turns green — a star burst pops above the light and the girl jumps and puts a hand up; the waiting is over.

**Child test:** what is on screen *is* the meaning — a red lamp is lit while she waits and fidgets, and when it turns
green she jumps.

Skills: pose-a-person (the hops, the head shake, the hand up at the payoff — never `a.nod` alone, which comes out ~0),
animate-beats (the three lamp changes, the burst popping in and back to nothing, the light back to red before the loop
ends), read-from-the-seat (the lamp and the housing must read against the dusk sky). No `Verb:` —
`plans/qwen/verbs/index.json` has no verb for waiting, and nothing here is a stroke, a tilt, a carry, a handing over or
a wearing: she touches nothing.

## Code

- The scene is `q-wait2`: replace the stub `src/effects/vignettes/q-wait2.js` (it already exports `SCENES`, is already
  registered in `qwen-batch.js`, and the card `content/cards/w1410590.json` already points at
  `{ "type": "q-wait2" }`). Start the file with a comment describing the scene beat by beat. The rest of the recipe
  (`ivory`, `draw`, `sky:dusk`) stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-wait2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 30). Write it as
  `VM(pdc('gal2') + 5, ...)`: the girl (her model) plus the light's post and housing (1: one merged mesh), the three
  lamps (3), the star burst (1) — and the model `['gal2']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-wait2$"` says `0 cost mismatches`. The description, for example:
  `待つ (gal2): a schoolgirl waits at the kerb beside a traffic light with its red lamp lit; she fidgets — two little
  hops and a head shake — the amber comes on, then the green: a star burst pops there and she jumps and puts a hand up;
  the light goes back to red`.
- Imports: `THREE`; `acts`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`; `actor` from
  `./model-kit.js`; `ADULT`, `TEEN`, `pop` from `./q-common.js`; `G`, `merge`, `mesh`, `solid` from
  `../pieces/shape-kit.js`; `solidProp` from `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`. No new
  helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2`: `actor('gal2', TEEN * u)` (`TEEN` = 0.75 from `q-common.js`, a schoolkid) | feet at `(0.70, 0, 0.12)`, turned **−15°** (facing the learner, her face a little toward the light) the whole loop; she never walks — every move is in place |
| the light | `light` (one merged mesh: base, post and housing, dark slate #46505c) | its origin (bottom middle) at `(0.40, 0, 0.34)` |
| the red lamp | `lampRed` (`lampRed.name = 'lampRed'`), a sphere r `0.07 * u`, #e0303c | middle `(0.40, 0.92, 0.475)` |
| the amber lamp | `lampAmber` (`lampAmber.name = 'lampAmber'`), a sphere r `0.07 * u`, #f0a020 | middle `(0.40, 0.77, 0.475)` |
| the green lamp | `lampGreen` (`lampGreen.name = 'lampGreen'`), a sphere r `0.07 * u`, #3ec06a | middle `(0.40, 0.62, 0.475)` |
| the star burst | `sparkle` (`sparkle.name = 'sparkle'`; `burst(u, { s: 0.20, color: 0x8affc0 })`; `burst` is already `flies`) | at `(0.40, 1.10, 0.52)`, right above the housing; **hidden (scale 0) except 3.2–4.2** |

- **The light is one merged mesh built about its bottom middle as its origin** (sizes in u): the base
  `G.cyl(0.055 * u, 0.06 * u, 0.03 * u, 0, 0.015 * u, 0)`; the post `G.cyl(0.022 * u, 0.026 * u, 0.53 * u, 0, 0.265 * u, 0)`;
  the housing `G.box(0.24 * u, 0.50 * u, 0.13 * u, 0, 0.77 * u, 0)`. World: the post stands at x 0.374–0.426, y 0–0.53;
  the housing spans x 0.28–0.52, **y 0.52–1.02**, z 0.275–0.405 (its front face at **z 0.405**).
  `mesh(merge([...]), solid(0x46505c, 0.4))`, `m.name = 'light'`. Nothing else is merged into it.
- **The three lamps are separate spheres that just touch the housing's front face** (centre at z 0.475 = the face plane
  0.405 + the radius 0.07, so each bulges its whole width toward the learner and reads as a lens from every angle, and
  none of them is *sunk* into the housing — the whole-loop scan calls a lens half inside a box SUNK INTO): at y **0.92**
  (red, top), **0.77** (amber, middle), **0.62** (green, bottom), all at x 0.40. Their boxes are 0.01 apart edge to edge —
  three separate discs, never one blob. Each is one `solidProp([[G.sphere(0.07 * u), colour]], 0.3)` with its own name.
- **Lit means emissive, and that is a pure function of `v`** (no state, nothing stored between frames):

  | v | lampRed | lampAmber | lampGreen |
  |---|---|---|---|
  | 0 – 2.4 | **lit** (emissive #e0303c, intensity 0.9) | dark | dark |
  | 2.4 – 3.2 | dark | **lit** (#f0a020, 0.9) | dark |
  | 3.2 – 5.8 | dark | dark | **lit** (#3ec06a, 0.9) |
  | 5.8 – 7 | **lit** again | dark | dark |

  A dark lamp keeps its own colour at emissive 0 (it must still read as a coloured lamp, not a grey bead). Ease each
  change over 0.15 s with `inOut` so nothing switches in one frame: e.g.
  `const kRed = 1 - inOut(v, 2.5, 0.15, 5.8, 0.15), kAmber = inOut(v, 2.5, 0.15, 3.2, 0.15), kGreen = inOut(v, 3.2, 0.15, 5.8, 0.15);`
  (kRed is 1 at both ends of the loop, so the light starts and ends red).
- **Her arm** is 0.23u at `TEEN` height (0.78u tall), her shoulder is at y 0.46 and a hand reaches up to about y 0.69:
  the only reach in the scene is her **left** hand up beside her head at the payoff, at `(0.86, 0.58, 0.24)` — **0.18u**
  from her shoulder, inside the arm (checked with the real model in `plans/qwen/qplans/071-matsu/layout.json`: `OK`).
  She touches nothing: no grip, no hold, nothing worn.
- She stands 0.18u of clear ground between her and the light's post (her hips at x 0.70, the housing's right edge at
  x 0.52): nobody passes into anybody.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.35 | `Idle`: she stands at the kerb, the **red lamp lit**, her head turned a little toward the light (`a.alive` with `look` at lampRed's middle, `lookK = inOut(v, 0.3, 0.4, 1.0, 0.4)`) | red lit; she watches it |
| 1.35 – 2.4 | **she fidgets at the red light**: two little hops in place, group y `+0.02 * bump(v, 1.35, 0.35) + 0.02 * bump(v, 1.85, 0.35)`, and an impatient head shake `a.shake(0.6, v)` over 1.35 – 2.3 | back on the ground by 2.2 |
| 2.4 – 3.2 | **the amber comes on**: `kAmber` rises at 2.4; she stops shaking her head and looks at it (`look` at lampAmber, `lookK = inOut(v, 2.4, 0.4, 2.7, 0.4)`), one small hop `+0.015 * bump(v, 2.6, 0.3)` | amber lit; she watches it |
| 3.2 | **the green comes on — the payoff**: `kGreen` rises at 3.2, `kAmber` falls | green lit |
| 3.25 – 4.1 | the **star burst** pops above the light: `pop(sparkle, between(v, 3.25, 0.25) * (1 - between(v, 3.85, 0.25)), ...)` — in and out, gone by 4.1 | gone |
| 3.3 – 3.9 | **she jumps for joy**: group y `+0.03 * bump(v, 3.35, 0.5)` (bigger than the fidget hops; feet leave the floor on purpose) | on the ground by 3.9 |
| 3.5 – 4.9 | her **left hand goes up** beside her head (`a.handTo('L', a.local(0.24, 0.74, 0.10), k)`, `k = inOut(v, 3.5, 0.3, 4.6, 0.4)`), and she keeps looking at the green lamp (`look` at lampGreen, `lookK = inOut(v, 3.3, 0.7, 4.6, 0.4)` — a slow 0.7 s rise: at 0.4 s the head turn comes to 5° in one frame and the snap check calls it a jump) | hand up, then down |
| 5.0 – 5.8 | the green stays lit and her head is forward again (`lookK` 0 from 5.0) | — |
| 5.8 – 6.2 | **the light cycles back to red**: `kGreen` falls, `kRed` rises (0.15 s each) | red lit, as at t = 0 |
| 5.4 – 6.2 | one last glance at the light as it comes back (`look` at lampRed, `lookK = inOut(v, 5.4, 0.4, 5.8, 0.4)`), and the waiting starts again: one small fidget hop, group y `+0.015 * bump(v, 5.9, 0.3)` | on the ground by 6.2 |
| 6.2 – 7.0 | `Idle` exactly as at the start (no look, no hop, no hand), so the loop ends where it began | — |

Rest is 1.35 s at the start and 0.8 s at the end in the **layout** (post, lamps and body only); the built scene also has
the glance at 4.9–5.8, which the layout cannot show. Nothing is thrown away at the wrap: the light is red and she stands
in her starting pose at both ends, and the burst is hidden at both ends.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', TEEN * u);                    // her feet: (B.maxX + 0.70*u, floor, 0.12*u)
a.group.rotation.y = -15 * Math.PI / 180;             // turned 15 deg toward the light, every frame, whole loop
// light: one merged mesh (base + post + housing), its bottom middle at (B.maxX + 0.40*u, floor, 0.34*u); light.name = 'light'
// lamps: three solidProp spheres r 0.07*u at x B.maxX + 0.40*u, z 0.475*u, y 0.92 / 0.77 / 0.62 * u;
//   lampRed.name = 'lampRed', lampAmber.name = 'lampAmber', lampGreen.name = 'lampGreen'; userData.flies = true
//   (they are fixed to the housing: the checker only looks down at them, and their boxes touch the housing)
// sparkle: const sp = burst(u, { s: 0.20, color: 0x8affc0 }); sp.name = 'sparkle';
//   at (B.maxX + 0.40*u, floor + 1.10*u, 0.52*u), right above the housing so its box clears every lamp's box;
//   pop(sp, between(v, 3.25, 0.25) * (1 - between(v, 3.85, 0.25)), ...)      (scale 0 outside 3.25-4.1)
const loop = 7;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  const kRed = 1 - inOut(v, 2.4, 0.15, 5.8, 0.15), kAmber = inOut(v, 2.4, 0.15, 3.2, 0.15), kGreen = inOut(v, 3.2, 0.15, 5.8, 0.15);
  lampRed.material.emissiveIntensity = 0.9 * kRed; lampAmber.material.emissiveIntensity = 0.9 * kAmber;
  lampGreen.material.emissiveIntensity = 0.9 * kGreen;      // their emissive colours are set once at build time
  const hop = 0.02 * bump(v, 1.35, 0.35) + 0.02 * bump(v, 1.85, 0.35) + 0.015 * bump(v, 2.6, 0.3) + 0.03 * bump(v, 3.35, 0.5) + 0.015 * bump(v, 5.9, 0.3);
  a.pose('Idle', t);                                      // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.70 * u, floor + hop * u, 0.12 * u);
  // where she looks: the red lamp, then the amber, then the green, then the red once more; nothing at the two ends
  const lookAt = (v < 2.0 || v > 5.2) ? lampRed : v < 3.2 ? lampAmber : lampGreen;
  const lookK = inOut(v, 0.3, 0.4, 1.0, 0.4) + inOut(v, 2.4, 0.4, 2.7, 0.4) + inOut(v, 3.3, 0.7, 4.6, 0.4) + inOut(v, 5.4, 0.4, 5.8, 0.4);
  a.alive(v, { loop, look: lookAt.getWorldPosition(TMP), lookK: Math.min(1, lookK) });
  if (v > 1.35 && v < 2.35) a.shake(0.6 * inOut(v, 1.35, 0.2, 2.15, 0.2), v);   // impatient, then still
  const kHand = inOut(v, 3.5, 0.3, 4.6, 0.4);             // the "we can go!" hand, up and down inside the window
  a.handTo('L', a.local(0.24, 0.74, 0.10), kHand, { out: 0.9, down: 0.4 });
}
```

- **She holds and touches nothing**: no `grip`, no `hold`, nothing worn, so there is no contact to get wrong and no
  hand can pass into the housing. The `clear` goals check her body against the light and the lamps.
- The burst is a kit `pop` (never a hand-written fade) and is `flies`, so its appearing is not a FLOATS ABOVE fault. It
  sits **above** the housing (its box y 1.00–1.20, the housing's top 1.02) and not in front of a lamp: a burst in front of
  the green lamp covers it from the seat and the `big` goal on that lamp then fails (it did, in the first layout).
- `a.shake(k, t)` turns the head about 0.45·k radians side to side; with the glance at the lamp (about 0.36 rad of head
  turn) the neck stays well under the 75° the motion check allows — do not widen either window.
- **Tried on the real model with `kit-try`** (gal2 at 0.70, 0, 0.12, turned −15°, the hops, the shake, the glances and
  the hand above): no snap at 1.35, 3.3, 3.5 or 5.9; at t+4 her left hand is up beside her head (0.4u above its rest,
  turned 164° — the fist twisting as it rises, which is right for a raised hand) and her hips stay put. With the green
  glance rising over 0.4 s instead of 0.7 s the same run snapped 6° in one frame at t+3.5: keep 0.7 s.
- The three lamps' emissive intensities are the only state-free "story": the plan's beat times above are exactly the
  `inOut` times in the code.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/071-matsu/goals.json`; the checked layout is
  `plans/qwen/qplans/071-matsu/layout.json`. `plan-lint` gives **0 errors, 0 warnings**, and `plan_check` gives
  **19 of 19 PASS, no fault at any moment, no snap, the reach OK (0.18u of a 0.23u arm)**. The numbers the goals
  were taken from:
  - the light shows **46%** of the kanji (goal ≥ 15); the green lamp **6%** (goal ≥ 5); the star burst **8%** at t+3.5
    (goal ≥ 5);
  - her hips stay **0.28u** from the light (goal ≥ 0.05); she drifts **0u / 0°** while the light is red (goal ≤ 0.03 / 5°);
  - the fidget hop lifts her **0.02u** at 1.35–1.53 (goal ≥ 0.01), the joyful one **0.03u** at 3.3–3.62 (goal ≥ 0.02);
  - she is **100%** visible and the word **100%** visible; nothing passes into her or into the light at any of the 28
    moments; her joints and the alive rule pass.
- **The two `looks` goals are measured by the motion check, not by inspect**: `looks` is a motion goal
  (`scripts/lib/body.mjs`'s `looksGoal`, run by `scripts/motion.mjs`), and `scripts/lib/goals.mjs`'s `motionGoal` now
  includes it, so `inspect.mjs` skips it instead of printing "unknown goal". `plan_check` therefore reports them as
  PASS: her face is **6°** off lampRed and **11°** off lampGreen (both need ≤ 30°); `scripts/motion.mjs` alone gives
  **11 of 11 PASS**. `check_goals` on the built scene checks them properly.
- After every change: `check_goals` with card w1410590, goals `plans/qwen/qplans/071-matsu/goals.json`, loop 7.
- The `moves up` goals are the two jumps; `still` is "she does not walk off while the light is red"; the `looks` goals
  are her watching the red lamp and the green lamp (the kit turns the head *and* a little of the chest toward a `look`
  point, so 30° is enough). Their windows sit **inside** the layout's `looks` windows: the blockout eases a look in and
  out over its `ramp` (0.4 s), so a goal that runs to the edge of a window measures a head that is already turning back.
- If `clear: gal2` or `clear: light` complains, `measure` her hips and the light at the failing moment
  (`what: "gal2 hips,light"`) and move her or the post apart — never shrink the light.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-wait2$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (does the light and the waiting girl read as "wait"?) and `faults.jpg`:
  `node scripts/inspect.mjs w1410590 --goals plans/qwen/qplans/071-matsu/goals.json --loop 7 --times
  0.5,1.7,2.8,3.6,5.0 --out plans/qwen/renders/071-matsu`. Then the orbit render:
  `node scripts/orbit.mjs w1410590 --times 1.7,2.8,3.6 --out plans/qwen/renders/071-matsu.jpg`. Ask yourself: would a
  child see a child waiting at a red light and jumping when it turns green?

## Commit

`待つ: a schoolgirl waits at a crossing light — red, amber, then green and she jumps (plan 071)`, then the report as the
README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.