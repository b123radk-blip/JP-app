# Plan task 216: plan the card 難しい "difficult; hard" (card w1460850), then it gets built

Task: plan
Card: w1460850
Model: glimmer-basalt
Build model: glimmer-basalt-mix
Out: plans/qwen/qplans/216-difficult/plan.md, plans/qwen/qplans/216-difficult/goals.json, plans/qwen/qplans/216-difficult/layout.json, plans/qwen/qplans/216-difficult/objects.json
Build: 216b-difficult-build.md
Idea: A boy sits behind a desk facing us, a white sheet of paper and a pencil in front of him. He bends over it, scratches his head, and big yellow question marks pop up over his head one after another; a crumpled paper ball flies off, then another, until a heap lies beside the desk and three huge question marks hang over him while he holds his head in both hands. Staging: the desk in the middle and low so his whole face shows, the question marks at least 0.25 tall (made from a torus arc, a short bar and a ball), the paper heap on the right; the last two seconds are the held head, the question marks and the heap.
Idea: A man stands facing us beside a big wall with one round hole in it and holds a red square block that is plainly too wide. He pushes the block at the hole and it stops, turns it and tries again, leans his whole weight on it and it still stops; sweat drops fly off his head and he looks at the block, puzzled, under one big question mark. Staging: the hole and the block both face the learner side by side so the square and the round shape are seen at once, block 0.3 wide and bright, man on the left, wall on the right; it ends with the block still outside.
Idea: A woman holds a big cube made of small red, blue, yellow, green and white squares, all mixed up, in front of her chest. She twists one layer, then another, faster and faster, and the colours stay mixed; she turns it round, tilts her head, and big question marks pop up on both sides of her head. Staging: she faces us, the cube is 0.35 wide and turned three-quarters so three mixed sides show, her face free above it; the last seconds are the still-mixed cube, sweat drops and the question marks.
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!216)\d+b?-(?:plan-)?difficult

**You are the planner**, not the builder. Write a plan for this card's scene, its goals and its layout, check them with
plan-check, and fix them until they work. Write no scene code. When your plan is clean, the watcher queues its build at
once: a builder (you, in the next run) builds the scene from your plan alone, so it must say everything.

**The card:** the word 難しい (むずかしい), meaning "difficult; hard". A child who has never seen the word must understand
the meaning from the scene alone, at a glance, from the learner's seat. The scene plays to the right of the word (about
1u of room shows there), on it, above it, or in depth; the word itself stays in view. The idea and a rough layout are
usually settled before you start (the prompt says so): then keep them. If not, start from three really different ideas (the
skill's Stage 1). Other cards' plans may be read for their format; never copy their story.

> **Write it literally:** the builder starts on low thinking, so give exact numbers, exact names and one way to do each thing. The thing the meaning rests on must be big, in front, and bright against what is behind it from the learner's seat: after plan-check passes, the watcher asks your picture questions about your blockout from the seat, before anything is built.

## Read first
- `scripts/pi/skills/plan-a-card/SKILL.md`: plan in its four stages (story, layout, goals, check) with the tools plan_lint,
  kit_try and plan_check it names. Save all three files early and improve them.
- `plans/haiku/PLANNING.md`: how a plan is written and checked (the layout, the goals, plan-check).
- The example to copy the FORMAT and the care of (never the story): `plans/qwen/qplans/201-busy/` (plan.md, goals.json,
  layout.json, objects.json). Its scene was built in two rounds and guessed at once. See how every person faces the learner, each
  thing has its own side, nothing covers a face, the plan names the exact kit call for each hold, and the last seconds say the word.
- `plans/qwen/CHEATSHEET.md`: what the kit can do, and the skills in `scripts/pi/skills/` (act-it-out, hold-a-prop,
  wear-on-head-or-face, pose-a-person, read-from-the-seat, animate-beats).
- `docs/MODELS.md`: the people and animal models and their clips; `src/effects/vignettes/blockout.js`: the layout format
  (real shapes with `make`, worn things, reaches).
- `plans/qwen/verbs/`: goal templates for actions (copy a verb's goals when the scene does it).
- Goal formats: the top comments of `scripts/lib/goals.mjs`, `scripts/motion.mjs`, `scripts/lib/realism.mjs`, `scripts/seat.mjs`.

## What to write
1. `plans/qwen/qplans/216-difficult/plan.md`: in the style of plan 201: the idea a child should get; the scene `q-difficult` (the stub file
   `src/effects/vignettes/q-difficult.js`, already registered and used by the card; the catalog line in `src/effects/vcat-qw.js`,
   which the builder rewrites with the real description, models and cost); every person and prop with sizes, colours,
   positions in u and names (`mesh.name`), how each is held or worn; the beats with their seconds over the loop, every
   change coming back before the loop ends; a `Skills:` line and a `Verb:` line if it uses a verb template; the commit line.
   Lines at the top: `Card: w1460850`, `Model: glimmer-basalt`, `Reviewer: local`, `Inspect: --loop <seconds>`.
2. `plans/qwen/qplans/216-difficult/goals.json`: every requirement as a number (PLANNING.md's table), including what makes it read and look natural.
3. `plans/qwen/qplans/216-difficult/layout.json`: the blockout of the key moments.
3b. `plans/qwen/qplans/216-difficult/objects.json` (NEW, the skill's Stage 1b): the things this card's meaning rests on.
   Reuse what `src/effects/pieces/objects/library.json` has; describe each new one fully (it is made by its own object
   task before the build, checked alone, and asked about by a model that sees only its picture). Place them in the
   layout with `"object"`.
4. `node scripts/plan-lint.mjs plans/qwen/qplans/216-difficult/plan.md`: fix every ERROR. `node scripts/plan-check.mjs w1460850 plans/qwen/qplans/216-difficult/layout.json --goals plans/qwen/qplans/216-difficult/goals.json`:
   read the whole report and `seat.jpg`; change the layout or goals until every goal it can check passes and the faults
   list is empty or explained.
5. Commit the three files ("Qwen plans 難しい (task 216)"), then a short report in `plans/qwen/done/216-plan-difficult.md`: the
   idea in one sentence, why a child gets it, what could still look unnatural, and the last plan-check Goals line. Commit it.
