> **Build from Qwen's own plan** (planning task 147-plan-noboru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 147: 登る "to ascend; to go up" (card w1352570), new scene `q-climb`

> **Blind rerun (160-147b-noboru-build-basalt-high):** the same plan as 147b-noboru-build, to measure the builder kit (tag "high"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1352570
Model: basalt
Reviewer: local
Inspect: --loop 8

A new word card: 登る (のぼる), "to ascend; to go up". This plan is in words, with **goals** in
`plans/qwen/qplans/147-noboru/goals.json`, the checked blockout in `plans/qwen/qplans/147-noboru/layout.json` and the
objects in `plans/qwen/qplans/147-noboru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers. The monkey is a **static model** (its file has no
animation clips), so it has no rig: you move the whole monkey group, you never pose a bone on it.

**The idea a child should get:** a monkey climbs **up** a tall tree. It clings to the front of the brown trunk at the
foot of the tree, scrambles **up** the trunk to the leafy green top, and just as it tops out the leaves **rustle and
scatter up**; it clings at the top and looks out, then climbs back down. Going *up* the tree *is* 登る.

## Ideas

1. [no person] A monkey clings to the front of a tall tree trunk, scrambles up to the leafy top; as it tops out the
   leaves rustle and scatter up, it clings at the top, then climbs back down. Scores: instant 3, story 3, life 2,
   new 2, sense 3 = 13
2. A little girl scrambles up a tall ladder and raises both arms in triumph at the top rung. Scores: instant 2,
   story 3, life 3, new 2, sense 2 = 12
3. [no person] A vine creeps up a garden pole, its leaves unfurling toward the sun higher and higher. Scores:
   instant 2, story 2, life 1, new 3, sense 2 = 10

**Pick: idea 1**

Payoff: 3.9 s: the monkey tops out and a scatter of green leaves bursts up from the crown (the leaves rustle at its
arrival), staying on screen from 3.9 s to 5.2 s while the monkey clings at the top.

Child test, one sentence: what is on screen *is* the meaning — a monkey climbs from the bottom of a tree all the way up
to the leaves, and the leaves scatter as it arrives.

Skills: animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-climb.js` is a stub: replace it with the scene `q-climb`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-climb"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-climb': VM(...)`): keep the type `q-climb`, list the model
  `['monkey']`, and set the cost so `check-piece-costs` passes: the monkey is `pdc('monkey')`, the tree (trunk + three
  canopy balls) is 4 dc, the leaves are 1 dc — total `pdc('monkey') + 5`. Write a description like
  `登る (monkey): a monkey clings to a tall tree trunk and scrambles up to the leafy top; the leaves scatter as it tops out`.
- Imports (every helper, with its file): `createModel` from `../models.js`; `inOut`, `between` from `./timeline.js`;
  `pop` from `./q-common.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`.
- **The tree is plain kit shapes (scenery), one trunk and three canopy balls**, all named so the goals find them:
  - the trunk: `solidProp([[G.cyl(0.11 * u, 0.11 * u, 0.82 * u, 0, 0.41 * u, 0), 0x7a4a24]])`, `.name = 'tree'`, in a
    Group placed at `B.maxX + 0.62 * u`, floor, `0`. It stands from y 0 to y 0.82 (its top), radius 0.11.
  - the crown: one big green ball on the trunk top and two smaller ones resting on its upper slopes, their **middles**
    at `(0.62, 1.02, 0)` r 0.22 `#4f8f38` (`leaf1`), `(0.50, 1.33, 0.04)` r 0.14 `#5aa040` (`leaf2`),
    `(0.74, 1.33, -0.04)` r 0.14 `#5aa040` (`leaf3`) — i.e. `G.sphere(r * u, 0, 0, 0)` in a Group at those middles,
    each `.name = 'leaf1'` … `'leaf3'`. The two smaller balls sit **on** `leaf1`, not in it: under their middles
    `leaf1`'s surface is at y 1.20, and each small ball's bottom is at y 1.19 — a hundredth of a unit into the surface,
    so it *touches* `leaf1` (within the 0.02 u touching tolerance, never a sunk gap) and the crown still reads as one
    leafy cluster. The crown's top is at y 1.47.
- **The monkey is a static model, moved as a whole, never posed:** `const m = createModel('monkey', { height: 0.42 *
  u }); m.group.name = 'monkey'; m.group.userData.flies = true; group.add(m.group);`. `userData.flies = true` is
  **required**: the monkey is up on the tree, not on the ground, so without it inspect reports it FLOATS ABOVE the
  ground line at every moment of the climb; with it, inspect says "in the air on purpose" (flies skips only the
  floating check — the monkey never passes into the trunk, its back stays a hair in front of it). It is 0.42 u tall,
  0.25 wide, 0.41 deep (facing the learner).
  It stands on the **front** face of the trunk, facing the learner (its back to the trunk), so its body is never inside
  the trunk: every frame `m.group.position.set(B.maxX + 0.62 * u, B.minY + y * u, 0.33 * u)`, where `y` is its feet
  height (its group origin is at its feet). `y` runs 0.06 (foot of the trunk) to 0.38 (top, just under the leaves); its
  head at the top reaches y 0.80, clear of the crown (bottom y 0.80). `z 0.33` puts its back at z ≈ 0.125, a hair in
  front of the trunk's front face (z 0.11), so it clings without passing into the trunk.
- **The climb is one number:** `const climb = inOut(v, 0.5, 3.0, 5.0, 2.3);` — 0 before 0.5, up to 1 by 3.5 (the
  scramble up), held to 5.0 (at the top), back down to 0 by 7.3 (the climb down), so the loop closes. Then
  `const y = 0.06 + 0.32 * climb;`. A small hand-over-hand sway while it is moving, gone at both ends so the loop
  closes: `const moving = climb > 0.001 && climb < 0.999 ? 1 : 0; m.group.position.x += 0.015 * u * Math.sin(v * 7) * moving;`.
  A gentle idle sway so it never stands frozen while at rest: `m.group.rotation.z = 0.03 * Math.sin(v * 2 * Math.PI / 4);`
  (two whole cycles in the 8 s loop, so it is 0 at t = 0 and t = 8).
- **The leaves (the payoff):** a small cluster of flat green leaves as one mesh, in the air on purpose:
  `const leaves = solidProp([[G.box(0.05 * u, 0.012 * u, 0.03 * u, 0, 0, 0), 0x4f8f38], [G.box(0.04 * u, 0.012 * u,
  0.028 * u, 0.04 * u, 0.02 * u, 0.01 * u), 0x5aa040], [G.box(0.04 * u, 0.012 * u, 0.028 * u, -0.04 * u, 0.01 * u,
  -0.01 * u), 0x5aa040], [G.box(0.035 * u, 0.012 * u, 0.024 * u, 0.01 * u, -0.02 * u, 0.03 * u), 0x4f8f38]], 0.4);
  leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);`. Every frame pop it at the crown, rising and
  shrinking to nothing: `const f = (v - 3.9) / 1.3; const k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;
  pop(leaves, k, B.maxX + (0.62 + 0.06 * f) * u, B.minY + (1.02 + 0.28 * f) * u, 0.16 * u);`. It is at scale 0 at
  t = 0 and t = 8 (k = 0), so the loop closes.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the monkey | `monkey` — `createModel('monkey', { height: 0.42 * u })`, a static model, moved as a whole | on the front of the trunk, facing the learner, feet `y` 0.06 → 0.38, at x 0.62, z 0.33 |
| the trunk | `tree` — a brown cylinder, radius 0.11, height 0.82 | bottom middle at (0.62, 0, 0), standing to y 0.82 |
| the crown | `leaf1` (r 0.22, #4f8f38), `leaf2`, `leaf3` (r 0.14, #5aa040), green balls, the two small ones resting on `leaf1` | middles at (0.62, 1.02, 0), (0.50, 1.33, 0.04), (0.74, 1.33, −0.04); the leafy top, to y ≈ 1.47 |
| the leaves | `leaves` — one mesh of four flat green leaf boxes, `flies` | pop at the crown (0.62, 1.02, 0.16), rising to (0.68, 1.30, 0.16), from 3.9 s to 5.2 s |

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0.0 to 0.5: **rest**: the monkey clings to the foot of the trunk (feet y 0.06), the crown still, the leaves at scale 0.
- 0.5 to 3.5: **the climb up**: `inOut` rise — the monkey scrambles up the front of the trunk, feet y 0.06 → 0.38,
  with the small side sway; it ends just under the leaves.
- 3.5 to 5.0: **at the top**: the monkey holds at feet y 0.38, clinging and looking out (the gentle idle sway).
- **3.9 (payoff, 0.4 s after it tops out): the leaves scatter** — the green leaf cluster pops at the crown and drifts
  up (y 1.02 → 1.30), shrinking to nothing by 5.2 s. It stays on screen from 3.9 to 5.2 s (≥ 0.4 s).
- 5.0 to 7.3: **the climb down**: `inOut` fall — the monkey climbs back down the trunk, feet y 0.38 → 0.06.
- 7.3 to 8.0: **rest**: the monkey is back at the foot of the trunk (feet y 0.06), the leaves gone; the loop ends
  exactly where it started.

## Goals and checks

- After every change: `check_goals` with card w1352570, goals `plans/qwen/qplans/147-noboru/goals.json`, loop 8.
- The monkey is a **static model**, so it has no `visible` goal (the seat cannot measure a non-skinned animal); the two
  **probe** goals are what prove the monkey reads and that it goes up. `moves: monkey dir up` proves the climb and
  `big: tree` proves the tree is seen.
- If `moves: monkey dir up` FAILs, `measure` (`what: "monkey"`) at 0.6 and 3.4 and confirm the feet run 0.06 → 0.38
  (0.32 u up, ≥ 0.25); do not shrink the climb.
- If the probes FAIL, the monkey is too small or dark against the sky: raise its height to 0.46 * u (and the feet span
  with it) — but the plan-check numbers are set for 0.42 * u, so only do this if a probe really fails.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-climb$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1352570 --goals plans/qwen/qplans/147-noboru/goals.json --loop 8 --times 0.3,2.0,3.6,4.5
  --out plans/qwen/renders/147-noboru`, then `node scripts/orbit.mjs w1352570 --times 1.0,3.0,4.2 --out
  plans/qwen/renders/147-noboru.jpg`. Ask yourself: would a child see a monkey climb up a tree?

## Lint notes

- monkey FLOATS ABOVE the ground line (whole loop, worst 0.38 u): **meant, and gone in the built scene** — the monkey
  is on the tree, not on the ground; it clings to the trunk and climbs, so its feet are above the ground while it is
  up the trunk. The Code section sets `m.group.userData.flies = true` on it, which makes inspect report "in the air on
  purpose" instead of FLOATS ABOVE (flies skips only the floating check); its back rests against the trunk
  (z ≈ 0.125 against the trunk face at z 0.11), so it is not sinking in. plan-check on the *layout* still lists the
  fault because the blockout only carries `flies` on made things, never on a model — that is a limit of the blockout,
  not of the built scene. The README lists a fault the plan wants (a bird in the air, a climber on a tree) as fine.
- leaf2 / leaf3 SUNK INTO leaf1: **fixed in the layout** — the two smaller crown balls now rest on `leaf1`'s upper
  slopes (middles y 1.33, bottoms y 1.19 against the surface at y 1.20): they touch it within 0.02 u instead of
  sinking into it, and the crown still reads as one leafy cluster.
- visible: the monkey is a **static model with no rig**, so the seat cannot measure it (the seat only tracks skinned
  bodies, `inspect-page.mjs`); the two **probe** goals prove the monkey reads as a monkey and that it goes up, and
  `moves: monkey dir up` proves it is there and climbing. There is no `visible` goal to add that could pass.
- shape: the monkey is a climber pressed to the trunk going **straight up and back down**, not a leaping animal arcing
  through the air, so it has no nose-up / nose-down pitch to add (and `pivot: "middle"` would tip it off the trunk).
- flies: the leaves are a scatter of leaves flying **off** the crown, in the air on purpose; at t = 0 they are at
  scale 0 (invisible), and while they rise (3.9–5.2 s) they pass through the crown's box (plan-lint flags leaf1 at
  0 s, leaf2 at ≈ 4.2 s): in the built scene the leaves mesh carries `userData.flies`, and inspect leaves flies
  meshes out of the pass-through check entirely, so this can never become a PASSES INTO fault there — that is leaves
  bursting out of the crown and rustling away, not a body sinking into it.

## Commit

`登る: a monkey scrambles up a tree and the leaves scatter as it tops out (plan 147)`, then the report as the README
says.