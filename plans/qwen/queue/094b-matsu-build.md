Card: w1410590
Model: basalt
Reviewer: local
> **Build from Qwen's own plan** (planning task 094-plan-matsu.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `bus2` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['bus2'](u * scale, opts)` gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# 094 — 待つ (まつ) "to wait" — a woman at a bus stop, and the bus comes

The word has no kanji of its own: 待 is outside the deck, so this is the whole word (待つ)
over a plain sky, and the scene is the whole memory. 待つ is what you do when the thing you
want is not here yet — so the scene shows the two halves of waiting: a person who does not
move, and the thing that eventually arrives.

## Ideas
- [no person] a cat waiting at a gate for its owner (nothing of mine to act; a cat has
  no clip here, and the meaning is a person's patience, not an animal's) — score 9
- a woman at a bus stop checking her watch, then turning as the bus pulls up — **13**
  (she waits, she looks at the time, the bus arrives and she turns to it: 待 is an act with a
  beginning, a middle and a payoff, and the payoff is the thing that was waited for) — picked
- standing at a red light — 12 (the same waiting, but the light is the story and the person is
  scenery)
- 待tsuzuku (to wait on, to serve) for the same word — no: this card is the word itself.

## Why this one
The child test: could a child who has never seen 待つ say what it means from the scene alone?
Yes — a woman standing still at a sign while the road is empty, and then a bus coming and her
turning to it, is waiting. The two things that make it read: **she never goes anywhere** (the
whole loop is still: her feet do not move) and **the bus is the only thing that moves** in the
first half. Nothing else in the frame competes.

Payoff: 4.7 s — the bus stops in front of her (3.4–4.5), and at 4.7 s she turns her whole
body to it, brings a hand up beside her face and her head tips toward it: *there it is.* The
bus then stays stopped for 2 s while she looks at it (nothing waits longer than the payoff).

## Files
- scene: `src/effects/vignettes/q-wait3.js` + the catalog line in `src/effects/vcat-qw.js`
  (`"q-wait3"`). It is the third of the 待つ family; `q-wait.js` and `q-wait2.js` stay as they
  are — I did not open them, by the task's rule.
- the card's recipe is NOT changed here (that is the builder's task, `094b-matsu-build.md`).
  The plan says what it must be: `{ "material": "ivory", "backdrop": "sky:dusk", "vignette": "q-wait3" }`
  (the word has no kanji to style, so the scene carries everything; dusk is the light at a bus
  stop at the end of the day).

### Cast
- **gal2** (ADULT, h 1.0u) — the woman. Stands at (0.28, 0, -0.08), 1.5u right of the word's
  centre, turned 18° (her body faces a little away from the learner, toward the road: a person
  waiting does not look at you) and turned to 42° from 5.1. Clip `Idle` for the whole loop, with
  `a.alive()`'s breath and weight shift always on. Her head turns toward the road target
  (x 1.1) for 0.4–3.4 and toward the bus for 3.9–6.4, and tips down 0.3 rad at 1.3–2.3 (a glance
  at her wrist). Nothing else about her moves: no walk, no step, no lean.
  Hands (arm 0.28u from a shoulder 0.55u up — every reach below is measured by plan_check):
  right hand to look at her watch (0.26, 0.45, 0.17) at 0.9–2.3, both hands up beside her head
  at 4.8–6.3 (right (0.16, 0.75, 0.08), left (0.44, 0.78, -0.26)). Her hair covers part of her
  face from this side, which is why her body turn stays small (18°) while she waits: 30° and her
  face went mostly away. The watch hand sits at chin height on this model — keep it there or
  lower, never at face height, or she covers her own face.
- **bus** = `bus2` from the object library (`library: true`, objects.json), scaled 0.72
  (≈ 0.55 × 0.25 × 0.19u), lying along the road at z 0.28, turned 180° so its front faces the
  learner's side. It is the thing being waited for, and the only prop.
Names the goals use, spelled exactly so the builder sets them: `road.name = 'road'`,
  `bus.name = 'bus'` (the library prop), and nothing else needs a name.
- road: a flat box `[1.2, 0.06, 0.3]` at (1.1, 0, 0.28) — the strip of road the bus drives on,
  its top at 0.06 so the wheels rest on it, not sunk into the floor.
- stop sign: a thin post `[0.02, 0.46]` at (0.62, 0, -0.12) with a small plate `[0.18, 0.11,
  0.025]` on top, tilted 20° toward the learner. It says *stop here* — without it there is
  nothing that makes a patch of road a bus stop.

## Beat by beat (loop 8.0 s)
| v | what |
|---|---|
| 0.0–0.9 | she stands at the sign and looks up the empty road. Nothing moves but her breath. |
| 0.9–2.3 | she lifts her right hand and looks at her watch: head down, hand held at chest height in front of her, back up by 2.6. |
| 2.3–3.4 | her head is up again, still on the road. The road is still empty. |
| 3.4–4.5 | **the bus** comes in from the right along the road (x 1.85 → 1.3 → 1.05, easing out, a small overshoot at the stop), so it arrives at the sign instead of stopping 1u past her. |
| 4.5–5.0 | it stands still at the stop. Nothing moves. |
| 5.1–6.4 | **the payoff:** her body turns to the bus (18° → 42°, 4.6–5.2), a hand comes up beside her face (4.8–6.3), her head tips toward it. |
| 6.4–7.1 | the bus drives on out of frame to the right; she turns back to the road and the sign. |
| 7.1–8.0 | the road is empty again and she is standing still — the loop closes where it began. |

Timing is a pure function of `t` (kit `timeline` + `inOut`/`between`), no state, no `Math.random`.
Never `a.nod()` — the kit's nod turns the Head bone and the plan tips the Head with `inOut`
instead (plan-lint warns otherwise).

## Goals (goals.json — every number below comes from a measured run)
- `big: bus ≥ 15` at 4.6–6.3 — measured 51% of the kanji's size when it stops.
- `visible: gal2 ≥ 85`, `visible: kanji ≥ 95` over the whole loop — measured 100% at every moment.
- `looks: gal2` toward the road ≤ 50° (1.0–3.3, measured 37°) and toward the bus ≤ 45°
  (5.3–6.3, measured 24°) — she is *watching* something the whole time, which is what waiting is.
- `offset: gal2 ≤ 0.3u` from her spot (0.28, 0.28, -0.08), 0.2–3.4 — she waits *at the stop*.
- `offset` of her right hand within 0.16u of the watch point (0.26, 0.45, 0.17), 1.2–2.4; both
  hands up beside her head, 5.2–6.3.
- `moves: bus ≥ 0.5u` left, 3.4–4.4 (measured 0.8u, all of it toward the kanji); `still: bus
  ≤ 0.02u, ≤ 3°`, 4.5–6.4 — the bus arrives and then *stops*: waiting has an end.
- `turns: gal2 ≥ 20°`, 4.6–5.2 (measured 24°) — the payoff is her turning to it.
- `clear: gal2` — nothing passes into her (the bus stops 0.28u short of her line).
- `probe` × 2: at t+5.0 "what comes to the woman at the sign?" (choices bus / taxi / bicycle /
  train — the answer must be *bus*, the identity of the thing waited for); at t+1.2, +4.0, +5.8
  "what is the woman doing?" (waiting for something to come / sleeping / running away / eating).
- no `rests` goal: the bus flies in and out, so the road's "rests on" rule does not apply to it
  (plan-lint and realism both read that off `flies: true`).

## Checks run
- `plan-lint`: 0 errors, 0 warnings.
- `plan_check` (blockout, times 1.8 / 5.6): 19 of 19 goals PASS, all three reaches OK, no snaps,
  no measured fault at any moment, alive / slides / body-with-hands / tools all pass.
- inspect on the blockout recipe, `--scan 0` over the loop: no faults. From the seat at t+1.8 and
  t+5.6 she is fully in frame, ~0.8 of the kanji's height, the bus 51% at the stop.
- Two faults the blockout found and the numbers above already carry: the sign sank into the post
  (post 0.58 → 0.46, the sign on top at 0.46–0.57) and the bus "floated above the road" until it
  was marked `flies: true` (it flies in from off-frame; the rule is about things that walk).

## Lint notes
- kit: the kit's head-shake gesture is not used anywhere in this plan. Both head tips (the watch
  glance, the payoff) are `a.turn('Head', 0.3 * inOut(v, a, 1.3, 2.3, 0.25))` and
  `a.turn('Head', -0.2 * inOut(v, a, 4.9, 6.0, 0.3))`: a pure function of v, no sine, nothing that
  can be ~0 because of the seconds of the loop.

## Skills
- **pose-a-person** — the Idle clip, the 18° body turn and the two hand reaches (IK), and why the
  head tips with `inOut`, never the kit's sine gesture.
- **hold-a-prop** — not needed: nothing is held. The bus is a scene prop, not in her hand.
- **read-from-the-seat** — the size of the bus at the stop, her body turn (too far and her face
  goes away from the learner), the sign tilted toward the viewer.
- **animate-beats** — the loop closes at 7.1–8.0 where it began, and the bus's ease-out must not
  snap at 4.5 when it stops.

Commit: `plan(qwen): 094 待つ — a woman waits at a bus stop and the bus comes`
