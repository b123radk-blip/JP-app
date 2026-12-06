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
the picture at once. The coat shows 24–30% as big as the kanji and the woman 99% visible, so neither hides the other.

## Round 2 — what the watcher found and what I changed

Round 1 left **9 faults** in `plan-check` (the coat's body and placket FLOATS above the ground and the rack, the rack
and the peg SUNK INTO the coat body, and the woman's arm PASSES INTO the coat body at five moments). All nine are now
gone — `plan-check` reports **no measured faults at any moment**. The fixes, all in `layout.json` (and the prose that
describes it in `plan.md`):

- **The rack is low and its arm is merged into `rackWood`.** The old cantilevered arm was a separate box that always
  read FLOATS ABOVE on its own (support rays come from each mesh's own bottom-middle). The post now runs to y 0.50, the
  arm sits at y 0.48, and base + post + arm are one merged `rackWood` mesh, so nothing cantilevers by itself. The peg
  stands at y 0.501 → 0.551 with its ball at 0.581 — just above the woman's shoulder (0.55), a natural hang height.
- **The coat carries `userData.flies`.** It hangs in the air on the peg and nothing but the peg holds it, so the
  checker must read the hanging body as "in the air on purpose", not FLOATS. This also lets `plan-lint`'s unheld rule
  skip it, so the hand may rest at her side while the coat hangs.
- **The coat is hung low and narrow.** The body is 0.20 wide (was 0.28) and its top sits a clear 0.10u below the
  collar, so the whole `coatBody` stays below both the rack arm and the woman's shoulder; the sleeves no longer reach
  the rack's post.
- **The swing is a pitch, not a roll.** A side-to-side roll swept the sleeves out toward the rack's post (that was the
  `rackWood SUNK INTO coatBody` fault). Pitching about the coat's own x keeps the coat's x-extent fixed; the `turns`
  goal still measures 12° because it sums the unwrapped rotation about the dominant axis.
- **The lift-off rises straight up at the peg's z, and the carry-down comes down before it moves forward.** The old
  carry swung the coat forward while it was still high, sweeping the forearm through the hanging body. Now the coat
  rises at the peg (z −0.05), comes down at the peg, and only moves out to the carry point once it is low and the
  coat body is below the arm.
- **The carry-down hand holds the carry point instead of tracking the collar**, so the arm does not follow the coat
  into its own body. The coat descends to the hand; the loop still closes on the collar at `(0.75, 0.42, 0.18)`.
- **Every reach fits** (0.15 – 0.28u against her 0.28u arm); the two formerly-TOO-FAR reaches are now in range.

**What could still look unnatural** (written into the plan for the builder):

- **The hand on the collar cannot be measured on a blockout.** A blockout hand is a fist paddle aimed at a point, and
  on the real model its skin never comes within 0.18u of a ring 0.032u thick however the reach point is placed, and a
  ring's bounding box has its hole in it, so a `clear` goal on the same hand can never hold. The goals therefore
  measure what the blockout can prove, and the plan says the contact is the builder's job with skill `hold-a-prop`
  (`a.grip('L', collarLiveMiddle, toward, 0.065 * u, k)`, the palm's surface on the ring), checked with `measure` and
  `held.jpg` after building. plan.md explains this in its Goals section.
- The rest is 1.0 s of quiet at the wrap (0.5 s at the start, the coat's last swing and a settle at the end); the
  action is the other five seconds of the 7 s loop.

## Checks (real last lines)

- `node scripts/plan-check.mjs w1207610 plans/qwen/qplans/068-kakeru/layout.json --goals .../goals.json`
  → `## Goals the layout can check: 17 of 17 PASS`; `no measured faults at any moment`; every reach within her arm
  (`gal left hand -> collar 0.22u OK`, `-> [0.62,0.46,0.12] 0.15u`, `-> [0.54,0.38,0.24] 0.28u OK`,
  `-> [0.62,0.46,0.12] 0.16u OK`, `-> [0.75,0.42,0.18] 0.25u OK`), `moves smoothly: no snaps, the loop ends where it
  starts`, `nothing slides by itself`, `the body works with the hands`, `tools go and come back`. The model's real
  numbers the plan is built on: `gal (h ADULT): 0.37 x 0.93 x 0.45 facing you; hips 0.28, chest 0.46, shoulders 0.55,
  head bone 0.64, top 0.93; arm 0.28 (hand reaches up to about 0.83)`.
- `node scripts/plan-lint.mjs plans/qwen/qplans/068-kakeru/plan.md` → `plan-lint: 0 errors, 0 warnings`.
- Not run: `npm test`, `check-piece-costs`, `inspect`, `orbit` — there is no scene yet (this is the plan).

## Rounds

- Round 1 (`Qwen plans 掛ける (task 068)`): the rough first pass, then the checked numbers — 17 of 17 PASS but 9
  blockout faults listed and explained.
- Round 2 (this commit): lowered and merged the rack, put `flies` on the coat, narrowed and hung the coat low, switched
  the swing from roll to pitch, re-routed the lift-off and carry-down so the arm never sweeps through the coat, and
  reworked the carry-down hand — **17 of 17 PASS with no measured faults**, `plan-lint` 0 errors 0 warnings. Not pushed.

## Last plan-check Goals line

`## Goals the layout can check: 17 of 17 PASS` — `no measured faults at any moment`