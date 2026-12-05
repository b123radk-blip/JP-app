# How Opus writes a Haiku plan (checked before anyone builds)

Most redo rounds in batch 1 came from plan numbers that could not work with the real models (a 0.16u gap for a man
0.31u deep, a door lower than the girl, a hips goal at a height the hips never reach, feet on the ground while seated)
and from scenes whose key thing was small or seen edge-on from the learner's seat (stones, sorter holes, cake tops).
So every plan's layout is measured first:

1. **Write the layout** as `plans/haiku/layouts/<plan>.json`: a blockout scene (`src/effects/vignettes/blockout.js`)
   with the plan's props as boxes, cylinders or balls at their real sizes and positions (anything that goes into, onto
   or through something as its real shape: `"make"` with kit code, tilted with pitch / roll in its keys; see blockout.js), the real models with their
   moves (`keys`), clips (`clips`) and hand reaches (`hands`). The key moments only; no labels, stars or bubbles.
2. **Write the goals** (`plans/haiku/goals/<plan>.json`), always including, for the thing that carries the meaning:
   - `big`: it shows at least N% as big as the kanji (about 8 for a held prop, 15+ for the main object);
   - `faces`: when its top matters (a pond, a table top, a box with holes), at least 20° toward the learner;
   - `visible` on each person (85) and on the key prop (70).
   - `fits` on anything worn on a head (a hat, a cap, a helmet): it must cover the head and hair (no hair through it)
     and sit centred; a point goal ("hat near top of the head") can pass while hair pokes through the hat.
   - **motion goals** for the beats that carry the meaning (checked by `scripts/motion.mjs`, which also fails any snap):
     `turns` (a door swings ≥ 60° over its beat), `moves` (the key goes in ≥ 0.1u, `"dir": "left"`), `still` (the key
     stays in the lock while the door opens). Give each beat its seconds in a list, and make every change come back
     before the loop ends (the 眼鏡 head-lean snapped at the wrap, plan 032; the 鍵 plan pulled the key out at 2.4 while
     its goals needed it in until 3.3, plan 031).
   - **every visual requirement as a number**, so a small builder and a local reviewer never need to judge a picture:
     | The plan wants | Goal |
     |---|---|
     | X over / beside / in front of Y | `offset` from a body point, a window per axis |
     | the face or eyes show (glasses, a rim, a fist near the face) | `sees: "<who> eyes"`, min 60 (rendered: a bare face shows about 80%) |
     | a hand holds a prop (a handle, a book, a cup) | `touches: "<prop>"`, `by: "<who> right hand"`, within 0.015: skin to surface, not `near` (a fist centre near a slanted handle's box passes while the hand misses it; 掃除, 借りる) |
     | a person works with a thing (sweeps, pushes, saws, stirs) | copy the verb's goals from `plans/qwen/verbs/<verb>.json` and add a `Verb:` line; write strokes that go out and come back, the body leaning or turning with each one, and loose things moving only when pushed from behind (the motion check fails all three otherwise, on every card; 掃除 039 crept 0.025u nudges with dust dragged behind the broom) |
     | two shapes, not one blob (two lenses, two cakes) | `apart` on their names, min 0.5 |
     | rain or sparkles all over, not in a line | `spread` (x, z, line 0.6) |
     | she stays dry / nothing falls through | `under` the thing, pool, max 0 (measured inside the thing's round footprint and below its middle) |
     | a beat happens (door opens, key goes in, stays) | `turns`, `moves` (with `dir`), `still` |
     Name every prop the goals use in the plan's words (`mesh.name = 'lensL'`): the code check fails a goal name the code
     never gives.
3. **Run** `node scripts/plan-check.mjs <card> plans/haiku/layouts/<plan>.json --goals plans/haiku/goals/<plan>.json
   --times <key moments>` and read the whole report: the models' real sizes (facing and sideways), hips and shoulder
   heights, arm reach and clip lifts; the goals (BUILD lines are checked only once built); the faults; `seat.jpg`.
4. **Change the layout or the goals until every goal it can check passes** and `seat.jpg` reads at a glance. A goal
   the layout fails is a plan mistake: never hand it to a builder.
5. Copy the checked numbers into the plan's words, and name the layout file in the plan, so the builder starts from
   numbers that are known to work.
6. **Run** `node scripts/plan-lint.mjs <plan.md> --goals <goals> --layout <layout>` until it shows 0 errors (the plan's
   words, goals and layout agree; reaches ease in over 0.4 s, so hand goals start then; the kit calls do what the words
   say: try any you are unsure of with `scripts/kit-try.mjs`). The skill `scripts/pi/skills/plan-a-card` sums it up.

Layouts from batch 1, as examples: `h8-hosoi-v1.json` (the gap too narrow: the man passes into both walls),
`h4-kimeru-v1.json` (the girl hidden behind the table, the cakes seen from below) and `h4-kimeru-v2.json` (lower table,
bigger cakes, the girl beside it: everything passes but the cake tops at 14°, so tilt them more).
