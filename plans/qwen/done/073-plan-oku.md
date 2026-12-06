# Report: 073-plan-oku (planning 置く "to put; to place", card w1421850)

I am the planner here, not the builder: no scene code was written. The three files are
`plans/qwen/qplans/073-oku/plan.md`, `.../goals.json`, `.../layout.json`.

## The idea in one sentence

A schoolkid carries her school bag up, lowers it onto her low wooden table, takes her hand away and straightens up
with a nod — and the bag **stays** right there on the table top; at the end of the loop she lifts it back down to her
side so the loop can begin again.

## Why a child gets it

What is on screen *is* the meaning: 置く is the two halves "it goes down" and "it stays", and the scene shows both —
the bag lands on the table (2.0–2.8 s), her hand comes off it (2.8–3.3 s), the bag stands alone while she straightens,
turns her head to it and nods (3.3–4.1 s), and it does not move at all from 2.9 to 4.9 (the `still` goal measures
0u). The bag is the biggest thing in the scene after her (14% of the kanji, 95% visible), it is a school bag like the
one in the card's own sentence かばんを机の上に置いてください, and the table has a real top and four legs, so "on the
table" is unmistakable.

Three ideas were scored in the plan (`## Ideas`): this one (11), a chick pushing an egg into its nest with no person
(10, reads as rolling/entering rather than placing) and a giant kit hand over a table with no person (8, nobody
reacts). The person-free ones lost on *instant* and *life*.

## What could still look unnatural (for Opus and the builder)

- **The loop's lift-back (5.3–6.5 s).** The bag has to come back to her hand for the loop to close, so she picks it
  up again after placing it. That is the honest way to loop a one-way verb, but a viewer could read the second half as
  取る as well. If it reads badly, the alternative is a bag that shrinks away and grows back at her side — uglier.
- **Her fist in the layout.** Every fault `plan_check` lists is `model gal2 PASSES INTO mesh bag`: a blockout reach can
  only follow a thing's middle or a fixed point, so the layout's fist sits inside the bag. In the built scene the palm
  rests against the handle's arc (`grip` with `r` = the 0.013u wire) and the fist stays outside. The builder must not
  "fix" the layout.
- **`visible: gal2` measures 86% against a goal of 85** — tight. If the built scene drops under it, step her 0.02u
  toward +x and re-check the reach (her arm is 0.23u and the reaches are 0.18–0.22u).
- **The table is low** (top at y 0.24, 32% of her height) because a higher top puts the bag out of her arm's reach; it
  reads as a child's low table (座卓), which fits the sentence, but it is not a full-size desk.
- **No `looks` goal** (plan-lint's one warning) and **no `rests` goal**: both are library limits explained in the
  plan's `## Goals and checks` — `goals.mjs` calls a `looks` goal unknown and FAILs it, and `inspect-page.mjs` reports
  any small mesh inside a person's box as "worn or held", which her reaching arm guarantees. The look is in the
  layout (`"looks": [{ "at": "bag", "t": [0.6, 4.6] }]`, one long window) and the resting is checked by the `offset`
  goal, `clear: table` and the absence of any FLOATS ABOVE fault.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/073-oku/plan.md` → `plan-lint: 0 errors, 1 warning` (the `looks` one,
  explained above and in the plan).
- `node scripts/plan-check.mjs w1421850 plans/qwen/qplans/073-oku/layout.json --goals .../goals.json` →
  `## Goals the layout can check: 20 of 20 PASS`, `PASS moves smoothly: no snaps, the loop ends where it starts: no
  snaps`, every reach OK (`gal2 left hand -> bag`: 0.20–0.22u against a 0.23u arm), and the only faults over the whole
  loop are the layout's fist-inside-the-bag ones explained above. The last Goals line:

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