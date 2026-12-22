# Plan task 218: plan the card 顔 "face; visage" (card w1217730), then it gets built

Task: plan
Card: w1217730
Model: glimmer-basalt
Build model: glimmer-basalt-mix
Out: plans/qwen/qplans/218-face/plan.md, plans/qwen/qplans/218-face/goals.json, plans/qwen/qplans/218-face/layout.json, plans/qwen/qplans/218-face/objects.json
Build: 218b-face-build.md
Idea: A huge plain yellow ball floats in the middle, blank. One after another things fly in and stick to its front: a big round eye, a second eye, a nose, a wide red mouth, two ears at the sides. Then it blinks, smiles wider and winks at us. Staging: the ball 0.7 wide and facing us straight on, each part 0.12 or more and dark against the yellow, nothing else in the scene, no body and no person; the last two seconds are the finished, smiling, blinking round head.
Idea: A girl stands holding a big round mirror beside her at the height of her head. The mirror is empty at first; then two eyes, a nose and a mouth appear in it one by one, large, and the mirror smiles; she points at each part of her own head as it appears. Staging: the mirror 0.6 wide and turned to us, twice as big as her head, its parts bold and simple; she stands left of it, turned to us; it ends with the big smiling mirror picture and her pointing at her own nose.
Idea: A snowman's big white head sits in the middle, bare. A child walks up beside it and puts on a black eye, another black eye, an orange carrot nose and a row of black dots for a mouth, stepping back after each; at the end the head looks out at us, smiling, and turns left and right. Staging: only the head (0.65 wide) on the ground, no body, facing us; the child on the right, never in front of it; the last two seconds show nothing but the finished head and the child beside it.
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face

**You are the planner**, not the builder. Write a plan for this card's scene, its goals and its layout, check them with
plan-check, and fix them until they work. Write no scene code. When your plan is clean, the watcher queues its build at
once: a builder (you, in the next run) builds the scene from your plan alone, so it must say everything.

**The card:** the word 顔 (かお), meaning "face; visage". A child who has never seen the word must understand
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
1. `plans/qwen/qplans/218-face/plan.md`: in the style of plan 201: the idea a child should get; the scene `q-face` (the stub file
   `src/effects/vignettes/q-face.js`, already registered and used by the card; the catalog line in `src/effects/vcat-qw.js`,
   which the builder rewrites with the real description, models and cost); every person and prop with sizes, colours,
   positions in u and names (`mesh.name`), how each is held or worn; the beats with their seconds over the loop, every
   change coming back before the loop ends; a `Skills:` line and a `Verb:` line if it uses a verb template; the commit line.
   Lines at the top: `Card: w1217730`, `Model: glimmer-basalt`, `Reviewer: local`, `Inspect: --loop <seconds>`.
2. `plans/qwen/qplans/218-face/goals.json`: every requirement as a number (PLANNING.md's table), including what makes it read and look natural.
3. `plans/qwen/qplans/218-face/layout.json`: the blockout of the key moments.
3b. `plans/qwen/qplans/218-face/objects.json` (NEW, the skill's Stage 1b): the things this card's meaning rests on.
   Reuse what `src/effects/pieces/objects/library.json` has; describe each new one fully (it is made by its own object
   task before the build, checked alone, and asked about by a model that sees only its picture). Place them in the
   layout with `"object"`.
4. `node scripts/plan-lint.mjs plans/qwen/qplans/218-face/plan.md`: fix every ERROR. `node scripts/plan-check.mjs w1217730 plans/qwen/qplans/218-face/layout.json --goals plans/qwen/qplans/218-face/goals.json`:
   read the whole report and `seat.jpg`; change the layout or goals until every goal it can check passes and the faults
   list is empty or explained.
5. Commit the three files ("Qwen plans 顔 (task 218)"), then a short report in `plans/qwen/done/218-plan-face.md`: the
   idea in one sentence, why a child gets it, what could still look unnatural, and the last plan-check Goals line. Commit it.
