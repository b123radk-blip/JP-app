# Plan 070: つける "to turn on; to switch on" (card w1610400), scene `q-switch-on`

Card: w1610400
Model: basalt
Reviewer: local
Inspect: --loop 7

**The idea a child should get:** a woman stands beside the word at night. On the wall to her right is a light switch
with a **red knob**, and above it a **light bulb** hangs from the wall on a short arm and cord. She reaches over,
**pushes the red knob up — and the bulb lights up** yellow, with a glow and a little star pop. She looks up at the
light and nods, happy. Then she reaches over again, **pushes the knob back down, and the light goes out**. She stands
Idle exactly as she started, so the loop can begin again. The one thing that says つける is the middle of it: **a hand
flips a switch and a light comes on**.

It is a different story from every other card in the batch: nobody puts anything down (置く), nobody hangs anything
(掛ける), nothing is worn (帽子, 眼鏡), no key and no door (鍵), nothing is swept, photographed, stuck on, polished,
grown, borrowed, called, waited for or showered under. The switch is on a **wall beside her** and the light is a
**bulb on the wall above the switch** — nothing is held, worn or carried, and the only mover is the knob.

Skills: pose-a-person (the reach to the knob, the head turned up at the bulb — never `a.nod` alone, which comes out
~0), hold-a-prop (**only** for the palm-against-the-knob push: `grip`, never the fist inside the knob), animate-beats
(the two pushes, the glow and sparkle appearing and shrinking to nothing, the loop closing on the same Idle pose with
the knob down), read-from-the-seat (the bulb and the red knob must read against the night sky). No `Verb:` —
`plans/qwen/verbs/index.json` has no verb for this, and nothing here is a stroke, a tilt or a push into something.

## Code

- The scene is `q-switch-on`: replace the stub `src/effects/vignettes/q-switch-on.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1610400.json` already points at
  `{ "type": "q-switch-on" }`). Start the file with a comment describing the scene beat by beat. The rest of the
  recipe (`ivory`, `draw`, `sky:night`) stays and the recipe's motion stays `none` — the scene never touches
  `stage.glyph`.
- Its catalog line is `'q-switch-on': VM(1, ...)` in `src/effects/vcat-qw.js` (the stub is line 29). Write it as
  `VM(pdc('gal3') + 4, ...)`: the woman (her model) plus the wall assembly (1: one merged mesh), the knob (1), the
  bulb (1) and the glow (1) — and the model `['gal3']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-switch-on$"` says `0 cost mismatches`. The description, for
  example: `つける (gal3): a woman at night pushes a red switch knob up on the wall beside her; the bulb above it
  lights up yellow with a glow and a star pop, she looks at it and nods; she pushes the knob back down and the light
  goes out`.
- Imports: `THREE`; `acts`, `timeline`, `between`, `bump`, `inOut` from `./timeline.js`; `actor` from `./model-kit.js`;
  `ADULT` from `./q-common.js`; `G`, `merge`, `mesh`, `solid` from `../pieces/shape-kit.js`; `solidProp` from
  `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`; `pop` from `./q-common.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal3`: `actor('gal3', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`) | feet at `(0.72, 0, 0.10)`, facing the learner (turn 0) the whole loop; she never walks (a goal checks nothing moves her feet; the happy hop at 2.2 is in place) |
| the wall assembly | `wall` (one merged mesh: the panel, the switch plate, the lamp arm and the cord, all one light warm grey #d9d2c3) | the panel's bottom middle at `(1.17, 0, −0.13)`; the panel is `0.44 × 1.30 × 0.07` |
| the switch knob | `knob` (a `solidProp` box, red #d03040) | on the plate's front face, middle at `(1.08, 0.78, −0.04)` when **off** (down), `(1.08, 0.87, −0.04)` when **on** (up) |
| the bulb | `bulb` (a `solidProp` sphere, r `0.085 * u`, dark grey-blue #7c848e when off; `userData.flies = true` — it hangs from the cord on purpose) | middle at `(1.08, 1.045, 0.11)`, its top touching the cord's bottom |
| the glow | `glow` (a `solidProp` sphere, r `0.15 * u`, #ffdf70, glow 0.9; `flies`; `pop`-ped) | same middle as the bulb; **hidden (scale 0) except 1.95–4.35** |
| the star pop | `sparkle` (`burst(u, { s: 0.16, color: 0xffe060 })`; `burst` is already `flies`) | same middle as the bulb; **hidden except 1.95–2.7** |

- **The wall assembly is one merged mesh, built about the panel's bottom middle as its origin** (sizes in u): the
  panel `G.box(0.44, 1.30, 0.07, 0, 0.65, 0)`; the switch plate `G.box(0.16, 0.24, 0.03, −0.09, 0.82, 0.05)` on the
  panel's front face (the panel spans local z −0.035..0.035, so the plate sits just proud of it); the lamp arm
  `G.box(0.05, 0.05, 0.22, −0.09, 1.22, 0.14)` running from the panel's front face toward the learner near the top;
  and the cord `G.cyl(0.008, 0.008, 0.09, −0.09, 1.175, 0.24)` hanging from the arm's end. `mesh(merge([...]),
  solid(0xd9d2c3, 0.45))`, `m.name = 'wall'`. Merging keeps the arm and cord from reading FLOATS ABOVE on their own
  (the panel stands on the ground). World: the plate's front face is at z −0.065, the arm's end and the cord at
  `(1.08, 1.13–1.22, 0.11)`.
- **The knob** is `0.055 × 0.10 × 0.05`, its middle on the plate's front face line: off at y 0.78, on at y 0.87 (it
  moves **0.09 up**, and its back face always touches the plate). It is the only prop that moves.
- **The bulb hangs from the cord**: cord bottom y 1.13, bulb top y 1.13 at `(1.08, 1.045, 0.11)`. When the light is
  **on** (1.9–4.2) the builder sets the bulb's material emissive to #ffdf70 (emissiveIntensity ~0.9); when **off** it
  is the dark #7c848e with no emissive — a pure function of `v` (`v >= 1.9 && v < 4.2`), no state.
- Her arm is about 0.3u: the knob at x 1.08 is within her left hand's reach from where she stands (x 0.72; the plan
  was checked with the real model in `plans/qwen/qplans/070-tsukeru/layout.json`). She pushes with her **left** hand
  (`'L'`): the knob is on her left side (she faces the learner, so world +x is her left).

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.8 | `Idle`: she faces the learner, arms at her sides; the knob is **down** (off), the bulb dark, no glow | — |
| 1.0 – 1.4 | her **left hand reaches the knob** (`grip`'s k eases in over 0.4 s) | hand at the knob's left face by 1.4 |
| 1.5 – 1.9 | **she pushes the knob up**: the knob goes y 0.78 → 0.87; her hand tracks it (the `grip` centre is the knob's live middle every frame) | knob up; the `moves up` goal at 1.5 – 2.0 |
| 1.9 | **the light comes on**: the bulb's emissive turns on; the glow `pop`s in (1.9 – 2.3); the sparkle `pop`s (1.9 – 2.7) | bulb lit, glow and star at the bulb |
| 2.2 – 2.6 | **a happy hop in place**: `+0.02 * bump(v, 2.2, 0.4)` on her group's y (feet leave the floor on purpose) | — |
| 2.1 – 2.7 | **her head turns up and over to the bulb**: `a.turn('Head', −0.15 * k, −0.35 * k, 0)`, `k = inOut(v, 2.1, 0.6, 4.0, 0.6)` — held to 4.0, forward again by 4.6 | head toward the bulb |
| 2.3 – 2.7 | her hand **lets go of the knob** (the grip k eases out over 0.4 s after 2.3) and drops to her side | — |
| 2.9 – 3.6 | **she nods at the light**: `a.nod(bump(v, 2.9, 0.7), (v − 2.9) * 1.3)` after the head turn (the nod writes the Head bone on top of it) | — |
| 3.4 – 3.8 | her left hand **reaches the knob again** (grip k eases in) | hand at the knob by 3.8 |
| 3.8 – 4.2 | **she pushes the knob back down**: y 0.87 → 0.78, hand tracking it | knob down |
| 4.2 | **the light goes out**: the bulb's emissive off; the glow shrinks to 0 (4.15 – 4.45) | dark again |
| 4.5 – 4.9 | her hand lets go and drops back to her side | — |
| 5.0 – 7.0 | `Idle` exactly as at the start, so the loop ends where it began (her head is forward again from 4.6) | — |

Rest is 0.8 s at the start and about 1.6 s at the end (the head comes forward and the hand settles); the other five
seconds are the action. Nothing is thrown away at the wrap: the knob is down and the light is off at both ends, and
she ends in the same Idle pose.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal3', ADULT * u);                    // her feet: (B.maxX + 0.72*u, floor, 0.10*u), turn 0 the whole loop
// wall: one merged mesh, its panel's bottom middle at (B.maxX + 1.17*u, floor, -0.13*u)   (m.name = 'wall')
// knob: solidProp box 0.055 x 0.10 x 0.05, red;  knob.name = 'knob'
//   every frame: knob.position.set(B.maxX + 1.08*u, floor + (0.78 + 0.09 * onK) * u, -0.04*u)
//   where onK = timeline's ease for the two pushes: up 1.5-1.9, down 3.8-4.2  (0 at both ends of the loop)
// bulb: sphere r 0.085*u at (B.maxX + 1.08*u, floor + 1.045*u, 0.11*u); bulb.userData.flies = true; bulb.name = 'bulb'
//   every frame: const lit = v >= 1.9 && v < 4.2;  bulb material emissive #ffdf70 / emissiveIntensity lit ? 0.9 : 0
// glow: sphere r 0.15*u, #ffdf70, glow 0.9, same middle; flies; pop(glow, k, ...) with
//   k = inOut(v, 1.9, 0.4, 4.15, 0.3)   (0 outside -> scale 0, hidden at the loop's ends)
// sparkle: burst(u, { s: 0.16, color: 0xffe060 }); sparkle.name = 'sparkle'; at the bulb's middle;
//   pop(sparkle, between(v, 1.9, 0.25) * (1 - between(v, 2.45, 0.25)), ...)   (gone by 2.7)
const loop = 7;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.72 * u, floor + 0.02 * bump(v, 2.2, 0.4), 0.10 * u);
  const kHead = inOut(v, 2.1, 0.6, 4.0, 0.6);
  a.turn('Head', -0.15 * kHead, -0.35 * kHead, 0);      // looks up at the bulb; forward again by 4.6
  a.nod(bump(v, 2.9, 0.7), (v - 2.9) * 1.3);            // one happy nod at the light
  // the push: her left hand's palm against the knob's left face, the fist never inside it.
  // grip takes the knob's LIVE middle every frame and `toward` points from her hand to the knob (+x):
  const kPush1 = inOut(v, 1.0, 0.4, 2.3, 0.4), kPush2 = inOut(v, 3.4, 0.4, 4.5, 0.4);
  a.grip('L', knobLiveMiddle(), new THREE.Vector3(1, 0, 0), 0.028 * u, Math.max(kPush1, kPush2));
}
```

- **She holds nothing**: the knob is fixed to the wall; her hand only presses against its left face (`grip` with
  r 0.028·u puts the palm against it and twists the wrist so the palm faces the knob). The `touches` goal checks the
  palm-to-knob gap over the push; the fist must never pass into the knob (the `clear` goal).
- The glow and the sparkle are kit `pop`s (never a hand-written fade), and both are `flies`, so their appearing is
  not a FLOATS ABOVE fault. The sparkle is gone by 2.7, long before the light goes out.

## Goals and checks

- The goals are in `plans/qwen/qplans/070-tsukeru/goals.json`; the checked layout is
  `plans/qwen/qplans/070-tsukeru/layout.json` (the knob is its real box there, and the hands reach for a point, so
  its hand faults mean nothing; yours must have none).
- After every change: `check_goals` with card w1610400, goals `plans/qwen/qplans/070-tsukeru/goals.json`, loop 7.
- The meaning goals are the knob's two `moves` (up ≥ 0.07 at 1.5 – 2.0, down ≥ 0.07 at 3.8 – 4.3), the knob `still`
  up while the light is on (2.0 – 3.7), and the hand's `touches` on the knob during the first push (1.6 – 2.3).
- If `clear: gal3` complains about the hand against the knob during a push, that is the intended press: the goal has
  an `except` for it — do not move the knob or the wall to satisfy it.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-switch-on$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (does the switch-and-bulb read as "turn on"?) and `held.jpg` (the palm against the knob, never
  inside it): `node scripts/inspect.mjs w1610400 --goals plans/qwen/qplans/070-tsukeru/goals.json --loop 7 --times
  0.5,1.7,2.5,4.0,5.5 --out plans/qwen/renders/070-tsukeru`. Then the orbit render: `node scripts/orbit.mjs w1610400
  --times 1.7,2.5,4.0 --out plans/qwen/renders/070-tsukeru.jpg`. Ask yourself: would a child see a hand flip a
  switch and a light come on?

## Commit

`つける: she pushes a wall switch up and the bulb above it lights up, then off again (plan 070)`, then the report as
the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.