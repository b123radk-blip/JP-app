# Plan task 217: plan the card 早い "early; soon" (card w1404975), then it gets built

Task: plan
Card: w1404975
Model: glimmer-basalt
Build model: glimmer-basalt-mix
Out: plans/qwen/qplans/217-early/plan.md, plans/qwen/qplans/217-early/goals.json, plans/qwen/qplans/217-early/layout.json, plans/qwen/qplans/217-early/objects.json
Build: 217b-early-build.md
Idea: The sun is only a thin orange slice on the horizon and a crescent moon is still up. A small boy with his school bag on stands all alone at a closed school gate, looks up at a big round clock whose short hand points down to the left at six, looks left and right at nobody, yawns, and sits down to wait. Staging: the gate behind him, the big clock (0.4 wide) beside the gate, the boy in front on the free side facing us; nobody else ever comes; it ends with him sitting alone while the sun has risen only a little.
Idea: Two beds stand side by side under a dark sky with a crescent moon. In one a boy sleeps on and on under his blanket; in the other a girl sits up all at once while it is still dark, stretches, hops out and stands there dressed and wide awake, waving, while the first pale light only just begins behind her and the boy still sleeps. Staging: beds seen from their long side so both heads show, the girl on the free side facing us, an alarm clock between them that has not rung; it ends with her up, him asleep and the sun just peeping.
Idea: A long table is laid with six empty chairs and plates. One woman is already sitting there, all alone, hands on the table; she looks at a big wall clock, looks at the empty chairs, looks at the clock again, and taps her fingers. Only at the very end does the first other guest walk in, and she waves. Staging: the table low and turned so all the empty chairs show, she faces us in the middle, the clock big (0.4 wide) above on the right; for most of the loop she is the only one there.
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!217)\d+b?-(?:plan-)?early

**You are the planner**, not the builder. Write a plan for this card's scene, its goals and its layout, check them with
plan-check, and fix them until they work. Write no scene code. When your plan is clean, the watcher queues its build at
once: a builder (you, in the next run) builds the scene from your plan alone, so it must say everything.

**The card:** the word 早い (はやい), meaning "early; soon". A child who has never seen the word must understand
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
1. `plans/qwen/qplans/217-early/plan.md`: in the style of plan 201: the idea a child should get; the scene `q-early` (the stub file
   `src/effects/vignettes/q-early.js`, already registered and used by the card; the catalog line in `src/effects/vcat-qw.js`,
   which the builder rewrites with the real description, models and cost); every person and prop with sizes, colours,
   positions in u and names (`mesh.name`), how each is held or worn; the beats with their seconds over the loop, every
   change coming back before the loop ends; a `Skills:` line and a `Verb:` line if it uses a verb template; the commit line.
   Lines at the top: `Card: w1404975`, `Model: glimmer-basalt`, `Reviewer: local`, `Inspect: --loop <seconds>`.
2. `plans/qwen/qplans/217-early/goals.json`: every requirement as a number (PLANNING.md's table), including what makes it read and look natural.
3. `plans/qwen/qplans/217-early/layout.json`: the blockout of the key moments.
3b. `plans/qwen/qplans/217-early/objects.json` (NEW, the skill's Stage 1b): the things this card's meaning rests on.
   Reuse what `src/effects/pieces/objects/library.json` has; describe each new one fully (it is made by its own object
   task before the build, checked alone, and asked about by a model that sees only its picture). Place them in the
   layout with `"object"`.
4. `node scripts/plan-lint.mjs plans/qwen/qplans/217-early/plan.md`: fix every ERROR. `node scripts/plan-check.mjs w1404975 plans/qwen/qplans/217-early/layout.json --goals plans/qwen/qplans/217-early/goals.json`:
   read the whole report and `seat.jpg`; change the layout or goals until every goal it can check passes and the faults
   list is empty or explained.
5. Commit the three files ("Qwen plans 早い (task 217)"), then a short report in `plans/qwen/done/217-plan-early.md`: the
   idea in one sentence, why a child gets it, what could still look unnatural, and the last plan-check Goals line. Commit it.
