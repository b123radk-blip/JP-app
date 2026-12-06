# Plan task 070: plan the card つける "to turn on; to switch on" (card w1610400), then it gets built

Task: plan
Card: w1610400
Model: basalt
Out: plans/qwen/qplans/070-tsukeru/plan.md, plans/qwen/qplans/070-tsukeru/goals.json, plans/qwen/qplans/070-tsukeru/layout.json
Build: 070b-tsukeru-build.md

**You are the planner**, not the builder. Write a plan for this card's scene, its goals and its layout, check them with
plan-check, and fix them until they work. Write no scene code. When your plan is clean, the watcher queues its build at
once: a builder (you, in the next run) builds the scene from your plan alone, so it must say everything.

**The card:** the word つける (つける), meaning "to turn on; to switch on". A child who has never seen the word must understand
the meaning from the scene alone, at a glance, from the learner's seat. The scene plays to the right of the word (about
1u of room shows there), on it, above it, or in depth; the word itself stays in view. One way in (use it or find a
clearer one): switching a light on. The card is new: no scene has been made for it before. Other cards' plans in `plans/qwen/` may be
read for their format; never copy their story (each card's scene must look different from every other card's).

## Read first
- `scripts/pi/skills/plan-a-card/SKILL.md`: plan in its four stages (story, layout, goals, check) with the tools plan_lint,
  kit_try and plan_check it names. Save all three files early and improve them.
- `plans/haiku/PLANNING.md`: how a plan is written and checked (the layout, the goals, plan-check).
- An example of a finished plan and its files: `plans/qwen/queue/019-boushi-cap.md`, `plans/qwen/goals/019-boushi-cap.json`,
  `plans/qwen/layouts/019-boushi-cap.json` (use its format, not its story).
- `plans/qwen/CHEATSHEET.md`: what the kit can do, and the skills in `scripts/pi/skills/` (act-it-out, hold-a-prop,
  wear-on-head-or-face, pose-a-person, read-from-the-seat, animate-beats).
- `docs/MODELS.md`: the people and animal models and their clips; `src/effects/vignettes/blockout.js`: the layout format
  (real shapes with `make`, worn things, reaches).
- `plans/qwen/verbs/`: goal templates for actions (copy a verb's goals when the scene does it).
- Goal formats: the top comments of `scripts/lib/goals.mjs`, `scripts/motion.mjs`, `scripts/lib/realism.mjs`, `scripts/seat.mjs`.

## What to write
1. `plans/qwen/qplans/070-tsukeru/plan.md`: in the style of plan 019: the idea a child should get; the scene `q-switch-on` (the stub file
   `src/effects/vignettes/q-switch-on.js`, already registered and used by the card; the catalog line in `src/effects/vcat-qw.js`,
   which the builder rewrites with the real description, models and cost); every person and prop with sizes, colours,
   positions in u and names (`mesh.name`), how each is held or worn; the beats with their seconds over the loop, every
   change coming back before the loop ends; a `Skills:` line and a `Verb:` line if it uses a verb template; the commit line.
   Lines at the top: `Card: w1610400`, `Model: basalt`, `Reviewer: local`, `Inspect: --loop <seconds>`.
2. `plans/qwen/qplans/070-tsukeru/goals.json`: every requirement as a number (PLANNING.md's table), including what makes it read and look natural.
3. `plans/qwen/qplans/070-tsukeru/layout.json`: the blockout of the key moments.
4. `node scripts/plan-lint.mjs plans/qwen/qplans/070-tsukeru/plan.md`: fix every ERROR. `node scripts/plan-check.mjs w1610400 plans/qwen/qplans/070-tsukeru/layout.json --goals plans/qwen/qplans/070-tsukeru/goals.json`:
   read the whole report and `seat.jpg`; change the layout or goals until every goal it can check passes and the faults
   list is empty or explained.
5. Commit the three files ("Qwen plans つける (task 070)"), then a short report in `plans/qwen/done/070-plan-tsukeru.md`: the
   idea in one sentence, why a child gets it, what could still look unnatural, and the last plan-check Goals line. Commit it.
