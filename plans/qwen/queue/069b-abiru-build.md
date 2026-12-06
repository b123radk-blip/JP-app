> **Build from Qwen's own plan** (planning task 069-plan-abiru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 069: 浴びる "to dash over oneself; to take (a shower)" (card w1547450), scene `q-shower`

Card: w1547450
Model: basalt
Reviewer: local
Inspect: --loop 7

**The idea a child should get:** a woman stands beside the word under a **shower stand** — a metal pipe that rises
from the floor behind her and reaches over her head, ending in a shower head. **Water pours down from the shower head
onto her head**, drop after drop. She feels it: she **throws both hands up beside her head, tips her face back into
the water and bounces twice with joy**, hands still up, head still back. Then she lowers her hands, her head comes
forward again, **the water stops**, and she stands Idle exactly as she started, so the loop can begin again. The one
thing that says 浴びる is the middle of it: **water dashing down over a person from above**.

It is a different story from every other card in the batch: nothing is held, worn, hung, swept, given, locked or
photographed; nobody walks in; there is no umbrella and no rain from the sky (傘's girl stays dry under a canopy —
here the water falls **on** her from a fixture above, and she loves it). The water is a narrow stream from a shower
head, not weather.

Skills: pose-a-person (the hands up beside the head by `handTo`, the head tipped back with `a.turn('Head', ...)` —
never `a.nod`, which comes out 0), animate-beats (the water fading in and out, the two bounces, the loop closing on the
same Idle pose), read-from-the-seat (the stream must read as water over her, not a line of drops). No `Verb:` —
`plans/qwen/verbs/index.json` has no verb for this, and nothing here is held, so there is no `touches` goal.

## Code

- The scene is `q-shower`: replace the stub `src/effects/vignettes/q-shower.js` (it already exports `SCENES`, is
  already registered, and the card `content/cards/w1547450.json` already points at `{ "type": "q-shower" }`). Start
  the file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, `sky:indoor`)
  stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-shower': VM(1, ...)` in `src/effects/vcat-qw.js` (line 28 is the stub). Write it as
  `VM(pdc('gal2') + 3, ...)`: the woman (her model) plus the stand (2: the merged pipe and the merged shower head) and
  the water (1: one instanced mesh of drops), and the model `['gal2']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-shower$"` says `0 cost mismatches`. The description, for example:
  `浴びる (gal2): a woman stands under a shower stand while water pours from the shower head onto her head; she throws
  both hands up, tips her face back into the water and bounces happily, then the water stops and she is Idle again`.
- Imports: `THREE`; `acts`, `timeline`, `between`, `bump`, `inOut`, `rand` from `./timeline.js`; `actor` from
  `./model-kit.js`; `ADULT` from `./q-common.js`; `G`, `merge`, `mesh`, `solid` from `../pieces/shape-kit.js`;
  `many`, `DROP` from `../pieces/kit-things.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2`: `actor('gal2', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`) | feet at `(0.62, 0, 0.05)`, facing the learner (turn 0) the whole loop; she never walks (a goal checks nothing moves her feet, and the two bounces are a hop in place) |
| the shower stand | `shower` (a `THREE.Group` named `shower`; its parts `pipe` #9fb2bd, `sHead` #c8d2da) | the pipe's foot at `(0.95, 0, −0.05)`, behind and to her right |
| the water | `water` (`many(DROP(u), 44)` with `water.name = 'water'` and `water.userData.flies = true`), one instanced mesh | the group's place `(0.64, 0, 0.02)`, right over her head |

- **The stand, built about the pipe's foot as its origin, sizes in u:** `pipe` is one merged mesh: an upright
  `G.cyl(0.03, 0.036, 1.15)` (centre y 0.575) and a horizontal arm `G.box(0.31, 0.05, 0.05)` at y 1.15 running from
  the pipe's top toward **−x** (over her), centre x −0.155 — merged so the cantilever never reads FLOATS ABOVE on its
  own. `sHead` is one merged mesh hanging from the arm's far end at local x −0.31: a neck `G.cyl(0.02, 0.02, 0.09)`
  (centre y 1.10) and a downward shower head `G.cyl(0.05, 0.075, 0.06)` (narrow at the top, wide at the bottom; centre
  y 1.05), so the head's bottom is at y 1.02. World: the pipe stands at x 0.95, the arm reaches x 0.95 → 0.64, and the
  **shower head hangs at (0.64, 1.02–1.14, −0.05)** — right over her head (her feet are at x 0.62, her head's top at
  about y 0.93). The pipe (x 0.95, r 0.036) is clear of her body (she spans x 0.44–0.80), and the arm is 0.09u above
  her head, so nothing of the stand passes into her (the `clear` goal checks this over the whole loop). `sHead` also
  carries `userData.flies = true`: it hangs cantilevered from the pipe's arm with nothing under it, and the checker
  would otherwise call it FLOATS ABOVE her head (the layout does exactly this, and plan-check then shows no fault).
- **The water is a narrow stream over her head, and it never falls beside her:** 44 drops (`DROP(u)`, light blue
  #7fd0ff), each a pure function of `v` with its own phase `rand(i, 3)`. A drop starts at y 1.00 under the shower
  head, falls straight down, and **every drop stops at y 0.99 and is gone within 0.1 s** (scale to 0 — a tiny splash
  of at most 1.3× is allowed, but it must not grow into her head): the column is only ±0.08 around her axis
  (x 0.56–0.72, z −0.06–0.10), which is her head's width, so **no drop ever falls past her head where her arms or
  shoulders could be hit** — her hands go up at x offset ±0.20 and her body is 0.185 half-wide, both outside the
  column, and the `clear` goal proves it. Do not widen the column beyond ±0.10.
  - Falling: `y = 1.00 − 1.6 * u * frac(v / 0.55 + rand(i, 3))`-style cycling (about 0.55 s from head height to the
    stop), each drop's x and z fixed within ±0.08 of (0.64, 0.02) (`rand(i, 1)`, `rand(i, 2)`).
  - Visibility: `k = between(v, 1.3, 0.3) * (1 − between(v, 5.2, 0.3))` — the water is off at the loop's ends, fades
    in 1.3–1.6 (after her hands are up at 1.2) and is gone by 5.5 (before her hands are back down at 5.8). Every
    drop's scale is `k`, and a drop that has passed its stop height within the cycle is scaled 0 until its next cycle.
- Her arms are short (an arm is about 0.28u) and she must not walk: both hands reach a point beside her head at
  **(0.42, 0.76, 0.12)** (her right, on the learner's left) and **(0.82, 0.76, 0.12)** (her left), within her reach
  from where she stands. Every reach starts 0.4 s before the hand has to be somewhere, because a reach eases in over
  0.4 s.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

The stand never moves. The water is a property of the scene, not of her hands.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.6 | `Idle`: she faces the learner, arms at her sides; **no water yet** | — |
| 0.8 – 1.2 | **both hands rise** beside her head (`handTo` both hands, k from `between(v, 0.8, 0.4)`): they arrive at (0.42, 0.76, 0.12) and (0.82, 0.76, 0.12) | hands up (the `moves up` goals at 0.8 – 1.8) |
| 1.2 – 2.0 | **her head tips back into the water**: `a.turn('Head', −0.3 * inOut(v, 1.2, 0.8, 4.8, 0.8))` — back 17°, held from 2.0 to 4.8, forward again 4.8 – 5.6 | head back — **no goal measures it** (see below), the builder holds it against the motion timeline |
| 1.3 – 1.6 | **the water starts**: the drops fade in (`k` above) and pour from the shower head onto her head | water on over her (the `spread` and `count` goals from 1.7) |
| 2.4 – 2.8 and 3.6 – 4.0 | **two happy bounces in place**: `+0.025 * bump(v, 2.4, 0.4)` and `+0.025 * bump(v, 3.6, 0.4)` added to her group's y (feet leave the floor by 0.025u — on purpose, a hop, not a fault) | — |
| 1.7 – 4.4 | she holds the pose: hands up, head back, water on her (the `still` goals check the hands stay up) | — |
| 5.2 – 5.5 | **the water stops** (the fade-out of `k`) | water gone by 5.5 |
| 5.4 – 5.8 | **her hands come down** (the reach window ends at 5.4; `handTo`'s k comes back with `between(v, 5.4, 0.4)`) | hands at her sides by 5.8 |
| 5.8 – 7.0 | `Idle` exactly as at the start, so the loop ends where it began (her head is forward again from 5.6) | — |

Rest is 0.6 s at the start and 1.2 s at the end; the other five seconds are the action. Nothing is thrown away at the wrap: the water is off at both ends and she ends in the same Idle pose.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', ADULT * u);                    // her feet: (B.maxX + 0.62*u, floor, 0.05*u), turn 0 the whole loop
const shower = /* the stand above, its pipe's foot at (B.maxX + 0.95*u, floor, -0.05*u); sHead.userData.flies = true */;
const water = many(DROP(u), 44); water.name = 'water'; water.userData.flies = true;   // placed at (B.maxX + 0.64*u, floor, 0.02*u)
const loop = 7;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.62 * u, floor + 0.025 * bump(v, 2.4, 0.4) + 0.025 * bump(v, 3.6, 0.4), 0.05 * u);
  a.turn('Head', -0.3 * inOut(v, 1.2, 0.8, 4.8, 0.8));  // head tips back into the water, held to 4.8, forward again by 5.6
  // her hands up beside her head, nothing held: handTo only (no grip, no prop in the fists).
  const k = between(v, 0.8, 0.4) * (1 - between(v, 5.4, 0.4));
  a.handTo('R', new THREE.Vector3(B.maxX + 0.42 * u, floor + 0.76 * u, 0.12 * u), k);
  a.handTo('L', new THREE.Vector3(B.maxX + 0.82 * u, floor + 0.76 * u, 0.12 * u), k);
  // the water: a pure function of v. Each drop i: fixed x, z within 0.08 of (0.64, 0.02);
  //   fall = frac(v / 0.55 + rand(i, 3)); y = 1.00 - 1.0 * fall (stops at 0.99 -> the drop is done at fall 1);
  //   scale = k * (fall < 0.98 ? 1 : max(0, 1 - (fall - 0.98) / 0.02))   // gone at its stop, never at her body
  // (k fades the water in 1.3-1.6 and out 5.2-5.5, so it is off at both ends of the loop)
  //   water.set(i, x, y * u, z, scale);  ...  water.commit();
}
```

- **Nothing is held**: her hands are empty, so there is no `grip` and no `touches` goal — the hands only rise and
  fall. The fists stay clear of her head (they are 0.20u to its side; the `clear` goal proves it).
- `userData.flies = true` on the **water** only: the drops hang and fall in the air on purpose, so the checker must
  read them as "in the air on purpose", not FLOATS. The stand stands on the ground (no flies).
- The head tip is `a.turn('Head', ...)`, never `a.nod` (which comes out about 0). Negative tips the head **back**.
- **Why the head tip has no `turns` goal:** the blockout cannot tip a head bone (it has no head gestures), so a
  `turns: "gal2 head"` goal can only ever measure the Idle's ~1° sway and would FAIL on the layout no matter what
  (plan 019 hit the same wall with hand-on-ring contacts). The builder checks it on the motion beat timeline instead:
  `gal2 head` tips about 17° between 1.2 and 2.0, holds, and is back to 0 by 5.6.
- The `still` goals on the hands allow `maxTurn: 30`: the fist's rotation sways with the Idle clip under the IK while
  its place stays (measured on the layout: 0u drift, up to 27° of fist rotation).
- Everything is a pure function of `t`: no state between frames, no `Math.random` (the drops' phases come from
  `rand(i, k)`).

## Goals and checks

- `plans/qwen/qplans/069-abiru/goals.json` is the last word on when each beat happens;
  `plans/qwen/qplans/069-abiru/layout.json` is the blockout it was checked with (there the water is the 44 drops
  sitting at their stop height over her head, and the hands are reaches, so a hand's exact pose is the builder's job).
  Checked before handing over: `node scripts/plan-lint.mjs plans/qwen/qplans/069-abiru/plan.md` — **0 errors, 0
  warnings**; `node scripts/plan-check.mjs w1547450 plans/qwen/qplans/069-abiru/layout.json --goals
  plans/qwen/qplans/069-abiru/goals.json` — **15 of 15 PASS**, both reaches within her 0.28u arm (0.28 and 0.26),
  **no faults at any moment**, **no snaps**, the loop closes, nothing slides, every move has the body in it.
- After building, run `check_goals` (card `w1547450`, goals `plans/qwen/qplans/069-abiru/goals.json`, loop 7) after
  every change, then one full inspect run and look at it:
  `node scripts/inspect.mjs w1547450 --goals plans/qwen/qplans/069-abiru/goals.json --loop 7 --times 0.5,1.5,2.6,4.0,5.5 --out plans/qwen/renders/069-abiru`,
  and the orbit render `node scripts/orbit.mjs w1547450 --times 1.5,2.6,4.0 --out plans/qwen/renders/069-abiru.jpg`.
- If a drop ever reads as FLOATS beside nothing (the column wider than her head), narrow the column, never move the
  people. If the `spread` goal fails, widen the drops' x/z within ±0.08 first, then the count.
- Ask at the end: would a child who has never seen 浴びる guess "water dashing over oneself, taking a shower" from the
  scene alone — a shower head above her, water on her head, her face tipped back and her hands up in joy? If the stand
  reads as a lamp post, make the shower head wider (rBot 0.085) and lower (bottom y 1.00), rather than moving the
  people.

## Commit

`浴びる: a woman takes a shower — water pours from a stand's head onto her while she throws her hands up and bounces (plan 069)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.