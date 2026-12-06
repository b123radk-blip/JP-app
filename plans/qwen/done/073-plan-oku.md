# Report: 073-plan-oku (planning 置く "to put; to place", card w1421850)

I am the planner here, not the builder: no scene code was written. The three files are
`plans/qwen/qplans/073-oku/plan.md`, `.../goals.json`, `.../layout.json`.

## The idea in one sentence

A schoolkid carries her school bag up, lowers it onto her low wooden table, takes her hand away and straightens up
with a nod — and the bag **stays** right there on the table top; at the end of the loop she lifts it back down to her
side so the loop can begin again.

## Why a child gets it

What is on screen *is* the meaning: 置く is the two halves "it goes down" and "it stays", and the scene shows both —
the bag lands on the table (1.8–2.2 s), her hand comes off it (2.6–3.0 s), the bag stands alone while she straightens,
turns her head to it and nods (3.2–4.1 s), and it does not move at all from 2.2 to 5.3 (the `still` goal measures
0u). The bag is the biggest thing in the scene after her (16% of the kanji, 90–100% visible), it is a school bag like the
one in the card's own sentence かばんを机の上に置いてください, and the table has a real top and four legs, so "on the
table" is unmistakable.

Three ideas were scored in the plan (`## Ideas`): this one (11), a chick pushing an egg into its nest with no person
(10, reads as rolling/entering rather than placing) and a giant kit hand over a table with no person (8, nobody
reacts). The person-free ones lost on *instant* and *life*.

## What could still look unnatural (for Opus and the builder)

- **The loop's lift-back (5.3–6.4 s).** The bag has to come back to her hand for the loop to close, so she picks it
  up again after placing it. That is the honest way to loop a one-way verb, but a viewer could read the second half as
  取る as well. If it reads badly, the alternative is a bag that shrinks away and grows back at her side — uglier.
- **The blockout's hand lags at short windows.** A reach eases in over 0.4 s, so in the layout's 0.4 s windows
  `plan_check` says *"the fist stops 0.05–0.16u short"* at the window's middle. That is the ease still travelling, not
  an out-of-arm reach (none is TOO FAR); the built scene's `a.grip` rides the handle's live apex, so it arrives. Don't
  chase those numbers by shortening the arm or the reach.
- **`visible: gal2` was 86% in round 1** (goal 85) — round 2 moved her from x 0.20 to x 0.26 and it measures **100%**
  now; her reaches are 0.18–0.24u against a 0.23u arm.
- **The table is low** (top at y 0.18, 24% of her height) because a higher top puts the bag out of her arm's reach; it
  reads as a child's low table (座卓), which fits the sentence, but it is not a full-size desk.
- **No `looks` goal** (plan-lint's first warning) and **no `rests` goal**: both are library limits explained in the
  plan's `## Goals and checks` — `goals.mjs` calls a `looks` goal unknown and FAILs it, and `inspect-page.mjs` reports
  any small mesh inside a person's box as "worn or held", which her reaching arm guarantees. The look is in the
  layout (`"looks": [{ "at": "bag", "t": [0.6, 4.6] }]`, one long window) and the resting is checked by the `offset`
  goal, `clear: table` and the absence of any FLOATS ABOVE fault.

## Round 2 (the watcher's 13 PASSES INTO faults)

The watcher ran plan-check on the round-1 layout and got **13 `model gal2 PASSES INTO mesh bag`** (31–86 of her skin
points inside the bag at almost every quarter-second, the nearest bones FistL / LowerLegR / UpperLegR / Hips /
UpperArmL). The cause was the layout, not the story: every left-hand reach aimed at `"bag"`, and a blockout reach that
follows a thing puts the **fist at the thing's middle**, i.e. inside it. Three changes, all in the three plan files:

1. **Every reach is now to a fixed point over the handle**, never at the bag: `(0.50, 0.34, 0.18)` at her side,
   `(0.52, 0.56, 0.14)` carried, `(0.54, 0.43, 0.01)` on the table — each 0.08u above the bag's origin, 0.027u clear
   over the handle's apex — plus `(0.34, 0.30, 0.16)` at her hip while she lets go and `(0.54, 0.50, 0.02)` above the
   handle before she re-grips. The reaches are short windows (0.4 s while she holds it, one 2 s window from 2.6 to 4.6
   for the let-go) so the hand is where the beat says it is.
2. **The bag's origin moved from its bottom to the top of its flap**, so the hand is 0.08u from the thing it holds
   instead of 0.26u: `plan_lint`'s "the thing moves with no hand on it" rule (tolerance 0.22u) now sees her hand on it,
   and the geometry is unchanged (body −0.18…−0.02, flap −0.05…0, handle to +0.053 about that origin).
3. **The people and the table moved to fit the arm**: her feet from x 0.20 to x 0.26 (she was 86% visible, now 100%),
   the table from (0.60, 0, 0.12) to (0.56, 0, −0.05) with a smaller top (0.30 × 0.04 × 0.26, surface y 0.18), and the
   lift-back goal re-windowed to 5.7–6.4 with min 0.15 (over 5.3–6.4 the net is only 0.09 because she lifts first).

Where the reach points came from: `kit_try` on the real `gal2` (feet 0.26, 0, 0.18, turn 30) at 14 moments, plus
`plan_check`'s own reach lines, put her left shoulder near `(0.29, 0.45, 0.10)` while she is bent (`(0.27, 0.45, 0.09)`
standing) with the arm at 0.23u — every point above is 0.18–0.24u from it.

Result: `plan-lint` **0 errors, 2 warnings** (the `looks` one, and `flies: sparkle inside bag's box at 1.4 s`, which
uses the layout's placeholder cubes and ignores `hidden` — the real boxes never meet, and the mesh scan agrees), and
`plan-check` **20 of 20 PASS with `no measured faults at any moment`**, no snaps, no reach TOO FAR.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/073-oku/plan.md` → `plan-lint: 0 errors, 2 warnings` (both explained
  above and in the plan).
- `node scripts/plan-check.mjs w1421850 plans/qwen/qplans/073-oku/layout.json --goals .../goals.json` →
  `## Goals the layout can check: 20 of 20 PASS`, `PASS moves smoothly: no snaps, the loop ends where it starts: no
  snaps`, `PASS nothing passes into her`, `PASS nothing passes into the table`, every reach 0.18–0.24u against a 0.23u
  arm and none TOO FAR, and **no faults over the whole loop**. The last Goals line:

```
## Goals the layout can check: 20 of 20 PASS
```

- `kit_try` on the real model (`gal2` at `TEEN`, at 0.30, 0, 0.14) before the layout was written: her chest landmark
  is at y 0.458, and `handTo` arrived exactly at points 0.24u from the chest, with and without a 0.3 bow — that is
  where the bag's places and the table's height came from.

## What is left for the builder

Nothing in the plan is unbuilt: `q-put-down2` is still the stub, the card still points at it, and the catalog line
`'q-put-down2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 32) is still the stub's. The plan's `## Code` section
gives the real cost line (`VM(pdc('gal2') + 5, ...)`, models `['gal2']`), the description, the imports, every prop's
size and colour, the beat table with its seconds, the kit calls with the same numbers as the layout, and the check
commands.