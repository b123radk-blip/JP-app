> **Build from Qwen's own plan** (planning task 063-plan-oku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 063: 置く "to put; to place" (card w1421850), scene `q-put-down`

Card: w1421850
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a woman stands beside the word holding a cup. She turns to the little wooden table
next to her, bends toward it and **sets the cup down on the gold ring in the middle of the table top** — then she opens
her hand and it stays there. She straightens up, looks at it and nods: it is put. Nothing is thrown, nothing is given to
anybody, nothing is worn: one woman, one cup, one table, and the one thing that says 置く is the **letting go** — her
hand comes off the cup and the cup does not come with it. The loop ends where it began (the cup is back in her hand), so
what the learner sees again and again is: holding → down on the table → hands off → it stays.

It is a different story from every other card in this batch: nobody walks in, nobody hands anything to anybody
(借りる), nothing is swept (掃除), nothing is worn on a head or face (帽子, 眼鏡), no key and no door (鍵), and the cup
is not carried away, drunk from or given — it is only *set down and left*.

Skills: hold-a-prop (her hand on the cup's side, then off it), pose-a-person (turn, bow, the head looking at the table),
animate-beats (the cup going down, the ring pulsing, the loop closing). No `Verb:` — no verb template in
`plans/qwen/verbs/index.json` covers "put", and nothing here is a stroke, a tilt or an "into" action, so there are no
`tilt` / `strokes` / `in` goals.

## Code

- The scene is `q-put-down`: replace the stub `src/effects/vignettes/q-put-down.js` (it already exports `SCENES` and is
  already registered in `qwen-batch.js`; the card `content/cards/w1421850.json` already points at
  `{ "type": "q-put-down" }`). Start the file with a comment describing the scene beat by beat. The card's rest of the
  recipe (`ivory`, `draw`, `sky:indoor`) stays, and the recipe's motion stays `none` — the scene never touches
  `stage.glyph`.
- Its catalog line is `'q-put-down': VM(1, ...)` in `src/effects/vcat-qw.js` (line 22 is the stub). Keep the models
  `['gal2']` and set the cost to `pdc('gal2') + 3` (the woman plus three `solidProp` meshes: the table, the cup, the
  gold ring) so `node scripts/check-piece-costs.mjs vignette "^q-put-down$"` says `0 cost mismatches`. Write the
  description as, for example: `置く (gal2): a woman at a little wooden table sets a cup down on a gold ring in the
  middle of its top, lets go, and the cup stays there while she straightens up and nods; it goes back to her hand`.
- The numbers below are the checked layout `plans/qwen/qplans/063-oku/layout.json`, run with
  `node scripts/plan-check.mjs w1421850 plans/qwen/qplans/063-oku/layout.json --goals plans/qwen/qplans/063-oku/goals.json
  --times 1,1.8,2.2,2.6`: **17 of 17 goals PASS (including `clear` — no fist inside the cup, the table or the ring at
  any moment), every reach OK against the arm (0.20 / 0.22 / 0.24 / 0.18 u against an arm of 0.28 u), no snap, and no
  fault at any moment**: the table touches the ground line, the ring touches the table top, the cup touches the table
  top, her palm rests on the cup's side while she carries it (0.004 u of skin to surface at t 1.7) without sinking in,
  and the woman never touches anything but the air.
- Imports: `THREE`; `acts`, `timeline`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`;
  `actor` from `./model-kit.js`; `ADULT`, `pop` from `./q-common.js`; `G` from `../pieces/shape-kit.js`;
  `solidProp` from `../pieces/kit-rig.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2`: `actor('gal2', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`). Measured on the real model: 0.37 wide × 0.93 tall × 0.42 deep facing the learner, hips 0.28, chest 0.46, shoulders 0.55, head bone 0.64, top 0.93, **arm 0.28**, her hand reaching up to about 0.83 | feet at `(0.42, 0, 0.10)`; she faces **12°** at rest and **45°** while she puts the cup down (turn 0 faces the learner, + turns toward +x). She never walks: her feet stay on that spot for the whole loop (a goal checks it) |
| the table | `table`: one `solidProp`, wood #9a6a3a top and #7a4a28 legs, **1 draw call**; `table.name = 'table'` | bottom middle at `(0.88, 0, 0)`: top `G.box(0.38*u, 0.035*u, 0.24*u)` centred at y `0.345*u` so its **surface is at y 0.36**, and four legs `G.cyl(0.018*u, 0.018*u, 0.33*u)` at x ± `0.16*u`, z ± `0.09*u`, centred at y `0.165*u`. From the learner's seat it shows **21%** as big as the kanji and 100% visible |
| the ring that marks the place | `spot`: one flat torus, gold #ffd75e, glow 0.9, **1 draw call**; `spot.name = 'spot'` | `G.torus(0.12*u, 0.014*u).rotateX(Math.PI/2)` at `(0.88, 0.37, 0.03)` — it lies on the table top and sinks 0.01 into it, so it reads as painted on. 55% visible from the seat (the table's near edge cuts the rest); it pulses once as the cup lands |
| the cup | `cup`: one `solidProp`, ivory #f4efe6 body with a blue #3a6ad0 handle, glow 0.3, **1 draw call**; `cup.name = 'cup'`; its **origin is its bottom middle** | `G.cyl(0.11*u, 0.085*u, 0.15*u, 0, 0.075*u, 0, 0, 0, 0, 20)` (a slightly tapered cup, 0.15 tall, radius 0.11 at the rim) plus a handle `G.torus(0.045*u, 0.014*u, 0, 0.11*u, 0.085*u, 0)` on its +x side, facing the learner. Held: in her left hand at `(0.76, 0.52, 0.20)`; set down: its bottom at `(0.88, 0.36, 0.03)`, on the ring. It shows 11% as big as the kanji in her hand and 8% on the table, 81-100% visible |

Her **left** hand is the working hand: she faces the learner, so her left side is the side toward the table (+x). Her
right hand never leaves her side. Nobody else is in the scene: no ground, no wall, no bubble, no second person.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

The cup is **placed by its own path** and her hand is put on it with `grip`, never the other way round (skill
`hold-a-prop`: pass the prop's live middle every frame). Body turn: 0° faces the learner, **+° turns her toward +x**.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.9 | `Idle`: she stands at 12°, the cup in her left hand at chest height, in front of her and just left of the table | cup bottom `(0.76, 0.52, 0.20)`; her left hand on its side at `(0.615, 0.595, 0.20)` |
| 0.9 – 1.6 | **she turns to the table and looks down at it**: her body turns 12° → 45°, her head tips down toward the table top | 45°, head tipped about 0.25 rad |
| 1.2 – 1.6 | **her hand takes hold of the cup** (grip `k` 0 → 1 over this window): the palm against the cup's −x side, its middle at the cup's mid-height. In the layout the hand is a chain of point reaches that ride the cup's side: `(0.615, 0.595, 0.20)` → `(0.675, 0.515, 0.115)` (at 2.0) → `(0.69, 0.435, 0.03)` (at 2.4) | the palm on the cup's side once it is on the table |
| 1.2 – 2.8 | **she bends toward the table**: `a.bow(0.3)` in and out over the window (ease 0.4 s inside it) | — |
| 1.6 – 2.4 | **the cup goes down onto the ring**: its bottom moves `(0.76, 0.52, 0.20)` → `(0.82, 0.44, 0.115)` (at 2.0) → `(0.88, 0.36, 0.03)`; **0.16 u down**, 0.12 right, 0.17 away from the learner, in two 0.4 s segments so the layout's hand (which eases with smoothstep) rides the cup's side without lagging behind it. Her hand follows it (the grip's live middle) | the cup flat on the ring, 0.03 z from the table's centre |
| 2.4 – 2.75 | **the ring pulses as it lands**: `spot` scales 1 → 1.12 → 1 (`bump(v, 2.5, 0.35)`), its glow up with it; the cup does not move | — |
| 2.9 – 3.4 | **she lets go**: the grip `k` 1 → 0, her hand drops back to her side and out of the cup's way | hand `(0.54, 0.40, 0.12)`; the cup stays put |
| 3.4 – 4.4 | **she straightens up and turns back**: bow 0.3 → 0, body 45° → 12°, her head follows the cup down and then lifts | 12° |
| 4.4 – 6.3 | `Idle`, she looks at the cup on the table and gives one small nod (`a.turn('Head', 0.2 * inOut(v, a, 4.8, 0.5, 0.5))`); **the cup does not move at all** (a `still` goal covers 2.9 – 6.3) | — |
| 6.4 – 6.7 | **the cup shrinks to nothing on the ring** (scale 1 → 0 with `pop`); it is out of sight 6.7 – 7.15 | — |
| 7.15 – 7.5 | **it pops back into her hand** (scale 0 → 1 with `pop`) at `(0.76, 0.52, 0.20)`, the place it started | — |
| 7.5 – 8.0 | `Idle` as at the start, so the loop ends where it began | — |

Rest is 0.9 s at the start and 0.5 s at the end; the rest of the loop is the action. A thing that cannot come back
(the cup leaving her hand) shrinks away where it lands and grows back in her hand during the last 1.6 s, as
`q-ponder.js` and `q-try-hats.js` do — no lump ever teleports.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', ADULT * u), table = /* the table above */, spot = /* the ring */, cup = /* the cup */;
const loop = 8, R = 0.11 * u;                       // the cup's radius: the palm rests against it, never inside
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;              // pre: the strokes are still drawing
  a.pose('Idle', t);                                                 // ALWAYS first, every frame
  a.group.position.set(B.maxX + 0.42 * u, floor, 0.10 * u);
  const turn = between(v, 0.9, 1.6) * (1 - between(v, 3.4, 4.4)) * 33 * D + 12 * D;   // 12° -> 45° -> 12°
  a.group.rotation.y = turn;
  a.bow(0.3 * inOut(v, 1.2, 0.4, 2.4, 0.4));                          // bends toward the table: in 1.2-1.6, out 2.4-2.8
  // the cup's own path (pure function of v): held -> down on the ring -> hidden -> back in the hand
  const k = between(v, 1.6, 2.4);                                     // 0 while held, 1 once it is on the ring
  const held = [0.76, 0.52, 0.20], landed = [0.88, 0.36, 0.03];
  cup.position.set(THREE.MathUtils.lerp(held[0], landed[0], k) * u, THREE.MathUtils.lerp(held[1], landed[1], k) * u,
    THREE.MathUtils.lerp(held[2], landed[2], k) * u);
  cup.rotation.set(0, 0, 0);                                          // it never tips: it stands upright
  const gone = between(v, 6.4, 6.7) * (1 - between(v, 7.15, 7.5));    // 1 while it is out of sight
  pop(cup, 1 - gone, cup.position.x, cup.position.y, cup.position.z);
  // her hand: on the cup's side while she carries and sets it, off it afterwards
  const mid = cup.position.clone().add(new THREE.Vector3(0, 0.075 * u, 0));
  const toward = mid.clone().sub(a.at('chest')).normalize();          // from her body to the cup: the palm faces it
  const hold = between(v, 1.2, 1.6) * (1 - between(v, 2.9, 3.4));    // grip in, grip out
  a.grip('L', mid, toward, R, hold);
  spot.scale.setScalar(1 + 0.12 * bump(v, 2.5, 0.35));
}
```

- `a.grip('L', mid, toward, R, hold)` puts her palm's surface against the cup (skill `hold-a-prop`); `mid` is the
  cup's **live** middle every frame, never a fixed point, and `hold` is the 0..1 amount, so the hand eases onto the cup
  1.2 – 1.6 and off it 2.9 – 3.4. Do **not** also call `a.hold`: the cup has its own path above. Checked on the real
  model with `kit-try.mjs` (gal2 at 0.42, 0, 0.1 turned 45°, bow 0.3, the cup's middle at (0.88, 0.435, 0.03),
  r 0.11*u): **her left hand lands at (0.718, 0.45, 0.074), 0.156 u from the cup's middle** — with the cup's radius
  0.11 u and the palm 0.033 u thick that is the palm resting on its side, which is what the `touches` goal measures.
- Do not put `cup.userData.flies` on it (it rests on the table and must be measured as resting); the ring's pulse is a
  scale, not a flight.
- `between(v, a, b)` is from `./helpers.js`, `bump` / `inOut` from `./timeline.js` (`inOut(v, at, dur, until, back)`).
  Everything is a pure function of `t`: no state between frames, no `Math.random`.

## Goals and checks

- `plans/qwen/qplans/063-oku/goals.json` is the last word on when each beat happens: 17 goals, and the layout already
  passes all 17 (`17 of 17 PASS`, no snap, no fault). After building, run
  `check_goals` (card `w1421850`, goals `plans/qwen/qplans/063-oku/goals.json`, loop 8) after every change; then
  `node scripts/inspect.mjs w1421850 --goals plans/qwen/qplans/063-oku/goals.json --loop 8 --times 0.5,2.2,3.6,5.5
  --out plans/qwen/renders/063-oku` and `node scripts/orbit.mjs w1421850 --times 1.2,2.4,3.6 --out
  plans/qwen/renders/063-oku.jpg`.
- **Why there is a `clear` goal, and how the layout carries it.** "No fist inside a thing" is measured over the whole
  loop, and on the blockout her hand is a *point* reach: a hand parked at a fixed point next to a moving cup ends up
  inside the cup's box (that was the round-1 fault, 49 skin points at t 1.5 – 2.75). The layout now avoids it two ways,
  and the builder must keep the same idea in the built scene: the hand's reaches are **chained and ride the cup's side**
  — one reach per 0.4 s segment of the cup's descent, each ending where the next begins, each parked 0.145 u (while she
  carries it high) or 0.19 u (while it is on the table) from the cup's axis at its mid-height, and the cup's keys carry
  quarter-point keys at the smoothstep fractions (0.156 / 0.5 / 0.844) so the layout's eased hand neither lags behind
  nor runs ahead of the cup. The palm's skin stays outside the cup's surface (0.004 u at t 1.7) and the `clear` goal
  passes at all 35 moments. Built with `grip` it is simpler: the palm's surface rests on the cup and no skin point is
  inside it. Still, after building read the whole-loop fault list of `inspect.mjs` (or `check_goals`): there must be
  **no** `gal2 PASSES INTO cup` line at any moment. If one shows inside the carry, the palm is sinking in: `measure`
  her left hand and the cup (`what: "gal2 left hand,cup"`) and pull the grip out (a bigger `r`, or `toward` more from
  the side).
- **What a flat table cannot show, and why the plan leaves it:** from the learner's seat the camera is level with the
  middle of the card, so any horizontal surface is seen almost edge-on — the measured table top is turned **−5°**
  (0 = edge-on) and the ring **−7°**. There is no `faces` goal for that: tilting the table 20°+ toward the learner (the
  usual fix for a pool or a road) would make a table stand at an angle and would tip the cup with it. What carries the
  reading instead is the shape (a slab on four legs, 21% of the kanji's size, 100% visible), the cup standing upright on
  it (8% / 81% visible, nothing but the ring's near edge in front of it), her hand lowering it and then coming off, and
  the ring pulsing where it lands. If Opus wants the surface itself to read, the change is a table whose top is tilted
  about its own x by ~20° with the cup tilted the same way — a bigger design decision, left to him.
- Ask at the end: would a child who has never seen 置く guess "put it down" from the scene alone — a cup going down onto
  a marked place, a hand opening and leaving it there? If the hand looks like it is still holding the cup at t 4-6, the
  `beyond` goal is the one to fix (it wants her hand 0.12 u further from the cup than it is).

## Commit

`置く: a woman sets a cup down on the ring on her little table and lets go (plan 063)`, then the report as the README
says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.