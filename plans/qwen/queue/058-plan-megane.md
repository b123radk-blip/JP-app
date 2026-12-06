# Plan task 058: plan the card 眼鏡 "glasses; eyeglasses" (card w1577670), blind

Task: plan
Card: w1577670
Model: basalt
Out: plans/qwen/qplans/058-megane/plan.md, plans/qwen/qplans/058-megane/goals.json, plans/qwen/qplans/058-megane/layout.json
Blind: plans/qwen/qplans/0(?!5[5-9]),-qp\.js,plans/qwen/queue/0(?!19|5[5-9])\d\d,plans/qwen/goals/0(?!19)\d\d,plans/qwen/layouts/0(?!19)\d\d,plans/qwen/(done|loop|logs|audits|calibration|tests)/,plans/qwen/results\.md,q-glasses\.js,git (log|show|diff|blame)

This time **you are the planner**, not the builder: Opus normally writes the plans you build from. Write a plan for
this card's scene, its goals and its layout, check them with plan-check, and fix them until they work. Write no scene
code. A builder (you, in a later run) will build the scene from your plan alone, so it must say everything.

**The card:** the word 眼鏡 (めがね), meaning "glasses; eyeglasses". A child who has never seen the word must understand the
meaning from the scene alone, at a glance, from the learner's seat. The scene plays to the right of the word (about 1u
of room shows there), on it, above it, or in depth; the word itself stays in view.

**Blind:** do not open any earlier plan, goals file, layout, report, loop record, log or audit for this card or any
other card in `plans/qwen/` (except plan 019 below; this includes your own earlier plans in `plans/qwen/qplans/` and every `-qp` scene), nor `src/effects/vignettes/q-glasses.js`, nor git history: the
watcher logs every file you open. Everything you need is listed here.

## Read first
- `plans/haiku/PLANNING.md`: how a plan is written and checked (the layout, the goals, plan-check). Follow it.
- An example of a finished plan and its files: `plans/qwen/queue/019-boushi-cap.md`, `plans/qwen/goals/019-boushi-cap.json`,
  `plans/qwen/layouts/019-boushi-cap.json` (a different card; use its format, not its story).
- `plans/qwen/CHEATSHEET.md`: what the kit can do (people, gestures, grip and hold, props, timing helpers), and the skills
  in `scripts/pi/skills/` (act-it-out, hold-a-prop, wear-on-head-or-face, pose-a-person, read-from-the-seat, animate-beats).
- `docs/MODELS.md`: the people and animal models and their clips; `src/effects/vignettes/blockout.js`: the layout format.
- `scripts/pi/skills/plan-a-card/SKILL.md`: plan in its four stages (story, layout, goals, check) and use the tools plan_lint, kit_try and plan_check it names.
- `plans/qwen/verbs/`: goal templates for actions (copy a verb's goals into your goals file when the scene does it).
- Goal formats: the top comments of `scripts/lib/goals.mjs`, `scripts/motion.mjs`, `scripts/lib/realism.mjs`, `scripts/seat.mjs`.

## What to write
1. `plans/qwen/qplans/058-megane/plan.md`: in the style of plan 019: the idea a child should get; the scene `q-glasses` (the stub file, the catalog line in
   `src/effects/vcat-qw.js`); every person and prop with sizes, colours, positions in u and names (`mesh.name`), how each
   is held or worn; the beats with their seconds over the loop, every change coming back before the loop ends; which
   skills the builder should read (a `Skills:` line) and a `Verb:` line if it uses a verb template; and the commit line.
   Lines at the top: `Card: w1577670`, `Model: basalt`, `Reviewer: local`, `Inspect: --loop <seconds>`.
2. `plans/qwen/qplans/058-megane/goals.json`: every requirement as a number (PLANNING.md's table), including what makes it read and look natural.
3. `plans/qwen/qplans/058-megane/layout.json`: the blockout of the key moments.
4. Run `node scripts/plan-lint.mjs plans/qwen/qplans/058-megane/plan.md` and fix every ERROR; run `node scripts/plan-check.mjs w1577670 plans/qwen/qplans/058-megane/layout.json --goals plans/qwen/qplans/058-megane/goals.json` and read the whole report and
   `seat.jpg`; change the layout or goals until every goal it can check passes and the faults list is empty or explained.
5. Commit the three files ("Qwen plans 眼鏡 (task 058)"), then a short report in `plans/qwen/done/058-plan-megane.md`: the idea in one
   sentence, why a child gets it, what you think could still look unnatural, and the last plan-check Goals line. Commit it.
