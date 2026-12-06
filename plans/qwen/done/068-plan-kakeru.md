# Report: 068-plan-kakeru

## What I wrote

`plans/qwen/qplans/068-kakeru/plan.md`, `goals.json` and `layout.json` (a plan, not scene code — nothing under `src/`
or `content/` was touched).

**The idea in one sentence:** a woman carries a red coat to a little wooden coat rack, lifts its collar over the
rack's brass peg, lets go and steps back — the coat **hangs from the peg and swings** — and then lifts it off again so
the loop closes on the pose it started from.

**Why a child gets it:** the meaning is the middle three seconds, and it is the only thing that happens there: a thing
goes up **onto** a hook, the hand leaves it, and it stays there moving. There is nothing else in the scene to read it
as — no wearing, no putting down, no handing over — and the peg, the ring round it and the swinging coat are all on
the picture at once. The coat shows 49–54% as big as the kanji and the woman 97% visible, so neither hides the other.

**What could still look unnatural** (all written into the plan for the builder):

- **The hand on the collar cannot be measured on a blockout.** A blockout hand is a fist paddle aimed at a point, and
  on the real model its skin never comes within 0.18u of a ring 0.032u thick however the reach point is placed (I tried
  three placements: 0.19, 0.11 and 0.06 of a gap), and a ring's bounding box has its hole in it, so a `clear` goal on
  the same hand can never hold. The goals therefore measure what the blockout can prove, and the plan says the contact
  is the builder's job with skill `hold-a-prop` (`a.grip('L', collarLiveMiddle, toward, 0.071 * u, k)`, the palm's
  surface on the ring), checked with `measure` and `held.jpg` after building. plan.md explains this in its Goals
  section.
- **The coat's boxes overlap the rack's arm.** A coat hung on an arm really does drape over it; the blockout measures
  three crude boxes, so `plan-check` lists `peg SUNK INTO coatBody`, `rackWood SUNK INTO coatBody`,
  `coatBody FLOATS ABOVE rackWood` and `coatBody / placket FLOATS ABOVE the ground line` (it hangs in the air on the
  peg — that is the card). These are listed and explained in plan.md, not fixed by moving things apart.
- **Her forearm reaches past the coat's box** at t 0.75 – 1.0 and 4.25 – 4.75 (`gal PASSES INTO coatBody`), because the
  layout's reach is keyed `to: "collar"` (which is what makes `plan-lint` see the hand on the coat: 0 errors) and the
  paddle lands inside the coat's box. The built scene's `grip` rests the palm outside the ring; the plan tells the
  builder to pull the grip out (bigger `r`, or `toward` more from the side) if that fault shows on the built scene.
- The rest is 1.0 s of quiet at the wrap (0.5 s at the start, the coat's last swing and a settle at the end); the
  action is the other five seconds of the 7 s loop.

## Checks (real last lines)

- `node scripts/plan-check.mjs w1207610 plans/qwen/qplans/068-kakeru/layout.json --goals .../goals.json --times 1.4`
  → `## Goals the layout can check: 17 of 17 PASS`; every reach OK (0.18 – 0.24u against her 0.28u arm), `moves
  smoothly: no snaps, the loop ends where it starts`, `nothing slides by itself`, `the body works with the hands`,
  `tools go and come back`. The fault list is the blockout artifacts explained above.
  The model's real numbers the plan is built on: `gal (h ADULT): 0.37 x 0.93 x 0.45 facing you; hips 0.28, chest 0.46,
  shoulders 0.55, head bone 0.64, top 0.93; arm 0.28 (hand reaches up to about 0.83)`.
- `node scripts/plan-lint.mjs plans/qwen/qplans/068-kakeru/plan.md` → `plan-lint: 0 errors, 0 warnings`.
- Not run: `npm test`, `check-piece-costs`, `inspect`, `orbit` — there is no scene yet (this is the plan).

## Commits

`Qwen plans 掛ける (task 068)` (twice: the rough first pass, then the checked numbers). Not pushed.

## Last plan-check Goals line

`## Goals the layout can check: 17 of 17 PASS`