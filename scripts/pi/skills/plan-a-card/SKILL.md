---
name: plan-a-card
description: Plan a card's scene for a builder (plan.md, goals.json, layout.json) so it builds right the first time - the order to work in, the checks (plan-check, plan-lint, kit-try) and the kit facts plans got wrong before. Use whenever the task is to write or fix a plan, not code.
---

# Planning a card

A plan is finished when a builder who reads only it builds a scene that reads at a glance and passes every goal.
Most plan mistakes are the plan disagreeing with itself or with what a kit call really does. Work in this order:

## 1. The idea, then the beats
- One sentence a child gets: what is on screen **is** the meaning (the glasses on his face, the dust going onto the pan).
- Write the beats as a table: seconds, who does what, where every moving thing is at each beat's end. The action should
  fill most of the loop; at most about 1-1.5 s of rest (plan-lint warns past 35% idle).
- Every change comes back before the loop ends. A thing that cannot come back (pushed dust, a fish that dives) shrinks
  away or hides, and grows back during the rest; in the layout give it `"hidden": [[from, to]]`.
- If the card's action is a verb with a template in `plans/qwen/verbs/` (index.json lists its words), copy **all** its
  goals and write the `Verb:` line. Leaving one out means the scene is not doing the verb yet: change the scene instead.

## 2. The layout (blockout) and plan-check
- A reach `{ "side": "R", "to": ..., "t": [a, b] }` is where the hand **stays** for the whole window. It eases in over
  0.4 s (from the last reach if that one ends at `a`, else from the clip's pose) and eases out after `b`. So start a
  reach 0.4 s before the hand must be there, and chain reaches end to start while a hand carries something.
- A held thing moves only while a hand is on it: its keys may change only inside an arrived reach that follows it
  (`"to": "<its name>"` follows it exactly).
- **Real shapes for what matters:** anything that goes into, onto or through something (a key into a lock, a fish
  out of water, a broom on the floor, a cup at a mouth, glasses on a face) is built in the layout with
  `"make": "return solidProp([[G.box(...), color], ...])"` (kit code; a box can't show a tip inside a door). Tilt it with
  pitch / roll in its keys `[t, x, y, z, turn, pitch, roll]` and `"pivot": "middle"` to turn about its body; a leaping
  animal pitches nose up, then down. A thing that spins about its long axis (a key turning) is built along z and rolls.
  A thing out of sight (a fish under water, scale 0) gets `"hidden": [[from, to]]`. Then plan-check shows "lock SUNK
  INTO key" or "fish PASSES INTO pond" before anyone builds it. Examples: `plans/qwen/layouts/examples/` (a made key
  pitched into a lock; a leaping fish with pitch, pivot and hidden).
- Containers have walls (a dustpan: floor plate, back, two low sides, handle; a bowl is a cylinder with depth), never a
  flat tile; tilt tops toward the learner.
- Run `node scripts/plan-check.mjs <card> <layout> --goals <goals>` and fix until every goal it can check passes.

## 3. The goals
- Hands on things: `touches` + `by` + `within 0.015`, never `point ... near` (a fist centre passes while missing).
- Goal windows start when the reach has arrived (reach start + 0.4 s) and end when it lets go.
- `clear` on every person over the whole loop (fists go inside held things exactly while they hold them).
- The key thing: `big` (held prop about 8, main thing 15+, never under 5), `visible` on every person (85).
- Over the eyes: `sees "<who> eyes"` min 60. On a head: `fits`.
- Every name a goal uses must appear in the plan as the mesh name (`x.name = 'lensL'`).

## 4. Kit facts (try anything you are unsure of with kit-try before you write it)
`node scripts/kit-try.mjs --who grandpa --setup "<code once>" --step "<code every frame>" --times 1,2.5`
prints what the calls really did: each bone moved and turned vs the plain clip, each prop's middle, size and gap to
each hand, and errors. `mark('aim', point)` adds a dot so you see how far a reach fell short.
- `a.local(x, y, z)` is in the person's own heights (y 0.55 = chest), **not u**.
- `a.hold(prop, side, space, r)` puts the prop's middle against that one palm. With two hands the second call wins and
  the prop jumps: place a two-hand prop yourself every frame and use `grip` for both hands.
- `a.nod(k, t)` is `turn('Head', 0.28 k max(0, sin 7t))`: it depends on t and can come out ~0. For one nod use
  `a.turn('Head', 0.25 * inOut(v, a, 0.15, b, 0.15))`.
- `burst(u, { s })` is s·u wide (default 0.2): `burst(0.04 * u)` is a 0.008u speck. A flash over a face covers the eyes.
- `userData.flies` (or kit `flies()`) only skips the floating check; a thing inside another still PASSES INTO it.
- Several `G.poly` tubes are one mesh only with `mesh(merge([a, b, c]), solid(color))`; wire under 0.01u thick is
  about 2 px from the seat.
- Name every helper the code uses in the plan's imports line, with its file (`smooth`, `clamp01` from `../pieces/util.js`).

## 5. Before you commit
`node scripts/plan-lint.mjs <plan.md>` (finds goals.json and layout.json beside it) must show 0 errors; read every
warning and fix it or say in the plan why it is fine. Then plan-check once more and copy its Goals line into the report.
