> **Build from Qwen's own plan** (planning task 070-plan-tsukeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 070: つける "to turn on; to switch on" (card w1610400), scene `q-switch-on`

Card: w1610400
Model: basalt
Reviewer: local
Inspect: --loop 7

**The idea a child should get:** a woman stands beside the word at night, her left hand resting on a wall switch with
a **red knob**. Above the switch a **light bulb** hangs from the wall on a short arm and cord. She **pushes the red
knob up — and the bulb lights up** yellow with a halo and a little star pop. She turns her head up to the light,
nods, and gives a happy hop in place. Then she **pushes the knob back down, and the light goes out**. One last glance
at the dark bulb, then Idle exactly as she started, so the loop can begin again. The one thing that says つける is the
middle of it: **a hand flips a switch and a light comes on**. Her hand never leaves the knob — she stands at the
switch the whole loop, which keeps the whole story inside one small reach (no arm swinging through the wall).

It is a different story from every other card in the batch: nobody puts anything down (置く), nobody hangs anything
(掛ける), nothing is worn (帽子, 眼鏡), no key and no door (鍵), nothing is swept, photographed, stuck on, polished,
grown, borrowed, called, waited for or showered under. The switch is on a **wall beside her** and the light is a
**bulb on the wall above the switch** — nothing is held, worn or carried, and the only mover is the knob.

Skills: pose-a-person (the head turned up at the bulb — never `a.nod` alone, which comes out ~0), hold-a-prop
(**only** for the palm-against-the-knob press: `grip`, never the fist inside the knob), animate-beats (the two pushes,
the halo and sparkle popping in and back to nothing, the loop closing on the same Idle pose with the knob down),
read-from-the-seat (the bulb and the red knob must read against the night sky). No `Verb:` —
`plans/qwen/verbs/index.json` has no verb for this, and nothing here is a stroke, a tilt or a push into something.

## Code

- The scene is `q-switch-on`: replace the stub `src/effects/vignettes/q-switch-on.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1610400.json` already points at
  `{ "type": "q-switch-on" }`). Start the file with a comment describing the scene beat by beat. The rest of the
  recipe (`ivory`, `draw`, `sky:night`) stays and the recipe's motion stays `none` — the scene never touches
  `stage.glyph`.
- Its catalog line is `'q-switch-on': VM(1, ...)` in `src/effects/vcat-qw.js` (the stub is line 29). Write it as
  `VM(pdc('gal3') + 6, ...)`: the woman (her model) plus the wall panel + plate (1: one merged mesh), the lamp arm +
  cord (1), the knob (1), the bulb (1), the halo (1) and the star burst (1) — and the model `['gal3']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-switch-on$"` says `0 cost mismatches`. The description, for
  example: `つける (gal3): a woman at night pushes a red switch knob up on the wall beside her; the bulb above it
  lights up yellow with a halo and a star pop, she looks at it and nods; she pushes the knob back down and the light
  goes out`.
- Imports: `THREE`; `acts`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`; `actor` from `./model-kit.js`;
  `ADULT`, `pop` from `./q-common.js`; `G`, `merge`, `mesh`, `solid` from `../pieces/shape-kit.js`; `solidProp` from
  `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal3`: `actor('gal3', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`) | feet at `(0.76, 0, 0.10)`, facing the learner (turn 0) the whole loop; she never walks (the happy hop at 2.2 is in place) |
| the wall | `wall` (one merged mesh: the panel and the switch plate, light warm grey #d9d2c3) | the panel's bottom middle at `(1.09, 0, −0.28)`; the panel is `0.44 × 1.30 × 0.07` |
| the lamp | `lamp` (one merged mesh: the arm and the cord, same grey; `userData.flies = true` — it is fixed to the panel, the checker only looks down) | arm from the panel's front face toward the learner near the top; the cord hangs from the arm's end at `(1.00, 1.13–1.22, −0.04)` |
| the switch knob | `knob` (a `solidProp` box, red #d03040) | on the plate's front face, middle at `(1.00, 0.62, −0.17)` when **off** (down), `(1.00, 0.71, −0.17)` when **on** (up) |
| the bulb | `bulb` (a `solidProp` sphere, r `0.085 * u`, dark grey-blue #7c848e when off; `flies` — it hangs from the cord on purpose) | middle at `(1.00, 1.045, −0.04)`, its top (y 1.13) touching the cord's bottom |
| the halo | `glow` (a flat disc facing the learner, r `0.13 * u`, #ffdf70, glow 0.9; `flies`; `pop`-ped; **behind** the bulb, never around it) | middle at `(1.00, 1.00, −0.145)`; **hidden (scale 0) except 1.95–4.35** |
| the star pop | `sparkle` (`burst(u, { s: 0.22, color: 0xffe060 })`; `burst` is already `flies`) | at `(1.00, 1.045, 0.16)` — in front of the bulb toward the learner, so its box stays clear of the bulb's and the halo's; **hidden except 1.95–2.7** |

- **The wall is one merged mesh, built about the panel's bottom middle as its origin** (sizes in u): the panel
  `G.box(0.44, 1.30, 0.07, 0, 0.65, 0)`; the switch plate `G.box(0.16, 0.24, 0.03, −0.09, 0.66, 0.05)` on the panel's
  front face (the panel spans local z −0.035..0.035, so the plate sits just proud of it). World: the panel spans
  x 0.87–1.31, y 0–1.30, z −0.315..−0.245; the plate spans x 0.92–1.08, y 0.54–0.78, z −0.245..−0.215 — its front
  face is at **z −0.215**. `mesh(merge([...]), solid(0xd9d2c3, 0.45))`, `m.name = 'wall'`.
- **The lamp is a separate mesh with `flies = true`**, built about the same origin: the arm
  `G.box(0.05, 0.05, 0.22, −0.09, 1.22, 0.14)` runs from the panel's front face toward the learner near the top
  (world x 0.975–1.025, y 1.195–1.245, z −0.25..−0.03 — its back end bites 0.005 into the panel's face, that is the
  attachment); the cord `G.cyl(0.008, 0.008, 0.09, −0.09, 1.175, 0.24)` hangs from the arm's end
  (world `(1.00, 1.13–1.22, −0.04)`). `mesh(merge([...]), solid(0xd9d2c3, 0.45))`, `m.name = 'lamp'`,
  `m.userData.flies = true`. It must **not** be merged into the wall: the wall's box would then swallow the woman's
  outstretched fist and read SUNK INTO her.
- **The knob** is `0.055 × 0.10 × 0.09`, its back face on the plate's front face (z −0.215..−0.125): off at y 0.62,
  on at y 0.71 (it moves **0.09 up**, chest height — her shoulder is at y 0.55 and the knob is well inside her arm).
  It is the only prop that moves.
- **The bulb hangs from the cord**: cord bottom y 1.13, bulb top y 1.13 at `(1.00, 1.045, −0.04)`. When the light is
  **on** (1.9–4.2) the builder sets the bulb's material emissive to #ffdf70 (emissiveIntensity ~0.9); when **off** it
  is the dark #7c848e with no emissive — a pure function of `v` (`v >= 1.9 && v < 4.2`), no state.
- **The halo is a flat disc behind the bulb, not a shell around it** (the kit material is opaque: a sphere around the
  bulb would hide it from the learner and score 0%): `G.cyl(0.13, 0.13, 0.01, 0, 0, 0, Math.PI / 2)` — a disc facing
  the learner — at `(1.00, 1.00, −0.145)`, its front face 0.01u behind the bulb's back. Its top (y 1.13) clears the
  cord's bottom, it clears the plate behind (z −0.15 vs −0.215) and the woman's head (x 0.87 vs her head's 0.86).
- Her arm is 0.28u and reaches up to about y 0.83: the knob at `(1.00, 0.62–0.71, −0.17)` is within her **left**
  hand's reach from where she stands (checked with the real model in
  `plans/qwen/qplans/070-tsukeru/layout.json`: the hand target is `(0.935, 0.70, −0.10)`, 0.21u from her shoulder).
  She presses with her left hand (`'L'`): the knob is on her left side (she faces the learner, so world +x is her
  left).

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.5 | `Idle`: she faces the learner, her **left hand already rests on the knob** (the grip k is 1 from the first frame — the setup pose never jumps); the knob is **down** (off), the bulb dark, no halo | — |
| 1.5 – 1.9 | **she pushes the knob up**: the knob goes y 0.62 → 0.71; her hand tracks it (the `grip` centre is the knob's live middle every frame) | knob up; the `moves up` goal at 1.5 – 2.0 |
| 1.9 | **the light comes on**: the bulb's emissive turns on; the halo `pop`s in (1.9 – 2.3); the sparkle `pop`s (1.9 – 2.7) | bulb lit, halo and star at the bulb |
| 2.1 – 2.7 | **her head turns up and over to the bulb**: `a.turn('Head', −0.15 * k, −0.35 * k, 0)`, `k = inOut(v, 2.1, 0.6, 4.0, 0.6)` — held to 4.0, forward again by 4.6 | head toward the bulb |
| 2.2 – 2.6 | **a happy hop in place**: `+0.02 * bump(v, 2.2, 0.4)` on her group's y (feet leave the floor on purpose) | — |
| 2.9 – 3.6 | **she nods at the light**: two small head dips, `a.turn('Head', 0.2 * (bump(v, 2.95, 0.3) + bump(v, 3.3, 0.3)), …)` added to the same turn (the plan-lint's own way: `a.nod` with `t = v` can come out ~0) | — |
| 3.8 – 4.2 | **she pushes the knob back down**: y 0.71 → 0.62, hand tracking it | knob down |
| 4.2 | **the light goes out**: the bulb's emissive off; the halo shrinks to 0 (4.15 – 4.45) | dark again |
| 5.0 – 5.9 | **one last glance at the dark bulb**: a small head turn back up-left, `k2 = inOut(v, 5.0, 0.3, 5.5, 0.4)`, added to the same Head turn — the light is off, she sees it | — |
| 5.9 – 7.0 | `Idle` exactly as at the start, so the loop ends where it began (her head is forward again from 5.9) | — |

Rest is 1.5 s at the start and 1.1 s at the end in the **layout** (knob and body only); the built scene's last beat —
the glance at the dark bulb, 5.0–5.9 s — is a head turn the layout cannot show. Nothing is thrown away at the wrap:
the knob is down and the light is off at both ends, and she ends in the same Idle pose.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal3', ADULT * u);                    // her feet: (B.maxX + 0.76*u, floor, 0.10*u), turn 0 the whole loop
// wall: one merged mesh (panel + plate), its panel's bottom middle at (B.maxX + 1.09*u, floor, -0.28*u)   (m.name = 'wall')
// lamp: one merged mesh (arm + cord), the SAME origin, m.userData.flies = true, m.name = 'lamp'
// knob: solidProp box 0.055 x 0.10 x 0.09, red;  knob.name = 'knob'
//   every frame: knob.position.set(B.maxX + 1.00*u, floor + (0.62 + 0.09 * onK) * u, -0.17*u)
//   where onK eases 0 -> 1 over 1.5-1.9 and back 1 -> 0 over 3.8-4.2  (0 at both ends of the loop)
// bulb: sphere r 0.085*u at (B.maxX + 1.00*u, floor + 1.045*u, -0.04*u); bulb.userData.flies = true; bulb.name = 'bulb'
//   every frame: const lit = v >= 1.9 && v < 4.2;  bulb material emissive #ffdf70 / emissiveIntensity lit ? 0.9 : 0
// glow (the halo): a flat disc G.cyl(0.13*u, 0.13*u, 0.01*u, 0, 0, 0, Math.PI/2), #ffdf70, glow 0.9,
//   at (B.maxX + 1.00*u, floor + 1.00*u, -0.145*u) BEHIND the bulb; flies; glow.name = 'glow';
//   pop(glow, inOut(v, 1.9, 0.4, 4.15, 0.3), ...)   (0 outside -> scale 0, hidden at the loop's ends)
// sparkle: burst(u, { s: 0.22, color: 0xffe060 }); sparkle.name = 'sparkle';
//   at (B.maxX + 1.00*u, floor + 1.045*u, 0.16*u), in front of the bulb so it never sits inside their boxes;
//   pop(sparkle, between(v, 1.9, 0.25) * (1 - between(v, 2.45, 0.25)), ...)   (gone by 2.7)
const loop = 7;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.76 * u, floor + 0.02 * bump(v, 2.2, 0.4), 0.10 * u);
  const kHead = inOut(v, 2.1, 0.6, 4.0, 0.6);            // looks up at the bulb; forward again by 4.6
  const k2 = inOut(v, 5.0, 0.3, 5.5, 0.4);               // one last glance at the dark bulb, gone by 5.9
  a.turn('Head', -0.15 * kHead - 0.1 * k2 + 0.2 * (bump(v, 2.95, 0.3) + bump(v, 3.3, 0.3)), -0.35 * kHead - 0.2 * k2, 0);
  // the press: her left hand's palm against the knob's left face, the fist never inside it.
  // grip takes the knob's LIVE middle every frame; `toward` points from her hand to the knob, angled 0.35 toward the
  // learner so the fist's back stays clear of the plate's face. k is 1 from the first frame: her hand rests on the
  // knob for the whole loop (the setup pose never jumps when the strokes finish), and it rides the knob up and down:
  a.grip('L', knobLiveMiddle(), new THREE.Vector3(1, 0, -0.35).normalize(), 0.032 * u, 1);
}
```

- **She holds nothing**: the knob is fixed to the wall; her hand only presses against its left face (`grip` with
  r 0.032·u puts the palm against it and twists the wrist so the palm faces the knob; kit-try on the real model puts
  the hand bone at about (0.93, knob y − 0.04, −0.13) with the palm ~0.01u off the face). The `touches` goal checks
  the palm-to-knob gap over the push; the fist must never pass into the knob or the plate (the `clear` goal). A few
  skin points registered on the **knob** during a push are the intended press — the `clear` goal has
  `except: ["knob"]`; do not chase them. Points on the **wall** are a real fault: keep the fist in front of the
  plate's face (z −0.215). If the palm reads too far from the face in the built scene, nudge r (0.030–0.034) — the
  touch gap must stay ≤ 0.015u.
- The halo and the sparkle are kit `pop`s (never a hand-written fade), and both are `flies`, so their appearing is
  not a FLOATS ABOVE fault. The sparkle is gone by 2.7, long before the light goes out.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/070-tsukeru/goals.json`; the checked layout is
  `plans/qwen/qplans/070-tsukeru/layout.json` — `plan-check` gives **13 of 13 PASS, no faults, no snaps**, the reach
  0.21u of 0.28u OK. The measured numbers the goals were taken from:
  - knob up **0.09u** at 1.5–2.0 and down **0.09u** at 3.8–4.3 (goals ask ≥ 0.07);
  - knob still up while lit: drift **0u**, worst near t+2 (goal ≤ 0.015);
  - palm-to-knob: **0.01u** at t+1.6, 6 of 475 skin points within 0.01u (goal ≤ 0.015);
  - bulb shows **12%** of the kanji (goal ≥ 8); halo shows **8%** while lit (goal ≥ 6);
  - gal3 **100%** visible (goal ≥ 85); the kanji **100%** visible (goal ≥ 95);
  - `clear: gal3`: nothing passes into it at any of the 28 moments (the knob is excepted — the intended press).
- After every change: `check_goals` with card w1610400, goals `plans/qwen/qplans/070-tsukeru/goals.json`, loop 7.
- If `clear: gal3` complains about the hand against the knob during a push, that is the intended press: the goal has
  an `except` for it — do not move the knob or the wall to satisfy it.
- `plan-lint` gives **0 errors** and two warnings, both expected:
  - `idle` (nothing in the **layout** moves from 4.2 s): the layout models only the knob and the body; the built
    scene's glance at the dark bulb (5.0–5.9 s) is a head turn the layout cannot show. The loop's real rest is 1.5 s
    at the start and 1.1 s at the end.
  - `flies` (the lamp's box is inside the wall's box): the lamp's arm is **fixed to the panel's front face** and
    sticks 0.22 toward the learner; the wall's union box swallows the sticking-out part, but the arm and the panel
    only touch at the attachment (0.005 bite) — there is no real overlap, and the lamp is `flies` because the checker
    only looks down at it.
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