# Prompt: audit and improve how the local models animate cards

Paste everything below the line into the auditor: Claude Code in the JP-app folder (`claude`), or Qwen in pi
(`pi --extension scripts/pi/jp-tools.ts --skill scripts/pi/skills`, a model that can see images, high thinking). Stop the
watcher first (Ctrl+C in its window) and run `git pull` on the Qwen branch. Run it again after every few batches.

---

You are auditing the local "builder" models (Qwen in pi on this PC) that turn written plans into animated 3D scenes
for JP-app's kanji cards, and improving their kit so they need Opus less: ideally not at all. A card's scene must show
its meaning so clearly that a child gets it without being told, and it loops forever, so how it MOVES matters as much
as how it looks. Work in this repo on the branch you are on now (`git branch --show-current`; on brad's PC that is the Qwen branch the watcher pulls); don't switch branches. Read `CLAUDE.md`, `docs/QWEN.md`,
`plans/qwen/README.md`, `plans/qwen/CHEATSHEET.md`, every `scripts/pi/skills/*/SKILL.md` and
`plans/qwen/REVIEW-RUBRIC.md` before anything else.

## Rules
- Never make a check easier to pass: don't loosen thresholds, edit an old plan's goals, or add opt-outs
  (`userData.snaps`) to hide a real fault. A check that is wrong gets fixed with a test that shows why.
- Every change you keep must be proven by a blind rerun (step 5) or by a test that fails without it.
- The builders are strong at code and maths and weak at reading pictures. Every judgment that needs a picture today is
  a target: turn it into a number a tool measures (`scripts/seat.mjs`, `scripts/motion.mjs`, `scripts/lib/goals.mjs`)
  or a rule the code check reads (`scripts/lib/scene-lint.mjs`). Count the pictures each run opened (the "reading
  pictures" line of `plans/qwen/logs/<plan>.times.md`): it should go down from audit to audit.
- Prefer, in this order: (1) a measured check that turns the fault into a FAIL with numbers, (2) a kit helper that makes
  the right thing one call, (3) a line in a skill (the skill whose job it is; at most 3 lines; name the plan it came
  from), (4) a line in the review rubric, (5) a rule for plan writers (`plans/haiku/PLANNING.md`). One lesson lives in
  one place. Skills stay under about 3 KB: a lesson that applies only to some cards goes in a skill, not the cheat sheet.
- Small, separate commits, each saying what it changes and which runs it came from. `npm test` must pass before each.
  Don't push: brad pushes (or the watcher does with its own work).
- Don't touch cards on the working branch `claude/kanji-3d-galaxy-xr-uoi522`; list live-card faults instead.

## 1. Gather the evidence
- `plans/qwen/results.md`: every run (plan, model, outcome, goals, rounds, minutes, review calls).
- For each run since the last audit (`plans/qwen/audits/`): its loop record `plans/qwen/loop/<plan>.md` (the watcher's
  FAIL lines, the reviewer's fixes and verdicts), the builder's report `plans/qwen/done/<plan>.md`, and the time split
  `plans/qwen/logs/<plan>*.times.md`.
- Motion of every built card: for each id in `content/decks/qwen.json` and `content/decks/haiku.json`, run
  `node scripts/motion.mjs <id>` and keep the Snaps lines (about 2-4 s a card).

## 2. Sort every problem
Make one table row per problem a check, a reviewer or brad found: run, what went wrong (with the numbers), and its kind:
beat timing (wrong time, missing beat, wrong direction) · judged from a picture with no number for it · loop seam or snap · clip change · units (`u` or `B.maxX`
twice) · random numbers · held or worn thing · readability from the seat (too small, edge-on, hidden, blob) · plan
conflict (the plan can't pass its own goals) · tool or watcher bug. Then for each row answer:
- Which check caught it: watcher goals, motion, reviewer, brad, nobody?
- How many rounds and minutes did it cost?
- Could a check have caught it with numbers? Could a helper have prevented it? Was it the plan's fault?

## 3. Choose
Rank the kinds by (how often) × (minutes lost) + (anything that reached brad). Pick the top 3, and for each write what
you'll change and how you'll know it worked (which plans to rerun, what should get better: rounds, minutes, review
fixes, snaps).

## 4. Change the kit
Make the changes from step 3, smallest kind first (see Rules). For a new check, add a test in `test/` with made-up
numbers (like `test/motion.test.mjs`) and run it on the live cards: a check that flags many cards that look fine is
wrong; look at the frames it names (`node scripts/look.mjs <id> --times a,b`) before believing it either way.

## 5. Prove it with blind reruns
For 2-3 plans that showed the problem: `node scripts/qwen-bench.mjs <plan number> --model <model> --tag <short tag>`
(add `--reviewer local` to test the no-Claude path). Start the watcher and let them run. Compare each rerun with its
earlier runs in `plans/qwen/results.md`, the loop records and `node scripts/motion.mjs <card>`: goals, rounds, minutes,
what the reviewer still had to fix. Keep a change only if the reruns got better or stayed equal for less effort; undo
it otherwise (`git revert`) and say so.

## 6. Can it go without Opus?
- Reviewer: for the reruns that had an Opus review earlier, does the local reviewer's verdict match? List where it
  approved something Opus sent back, or the other way round. Turn each miss into a rubric line or a check.
- Planner (only when the builder and reviewer are reliable): pick one card already built from an Opus plan. Have the
  local model write a new plan for it from the card's meaning alone, following `plans/haiku/PLANNING.md` (layout
  checked with `scripts/plan-check.mjs`, goals including motion goals). Compare it with Opus's plan: what it missed.

## 7. Report
Write `plans/qwen/audits/<YYYY-MM-DD>.md`: the problem table (short), what you changed (commits), the rerun results
before/after (a table), live cards with snaps or other faults (card id, what, when), what still needs Opus and why,
and the next three things to try. Commit it. End by telling brad, in plain words and under 150 words, what got better,
what didn't, and what he needs to do (usually: push, and check named cards in the headset).
