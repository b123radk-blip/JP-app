# Qwen on brad's PC: Opus plans, Qwen builds

Opus (Claude, in the cloud) designs a card's scene and pushes a plan to `plans/qwen/queue/` on the branch
`claude/project-thread-qtx77d`. On the PC, `scripts/qwen-watch.mjs` pulls every minute, hands each new plan to pi with
Qwen, and pushes the result: code, a six-angle render (`plans/qwen/renders/`), Qwen's report (`plans/qwen/done/`) and
pi's log (`plans/qwen/logs/`). Opus reviews it, merges what passes into the working branch, and writes a follow-up plan
for the rest. Qwen's standing rules: `plans/qwen/README.md`.

## One-time setup (PowerShell, in the JP-app folder, one command at a time)

1. `git checkout claude/project-thread-qtx77d`
2. `git pull`
3. `npm install`
4. `npx playwright install chromium` (downloads the browser the renders use)
5. Test a render: `node scripts/orbit.mjs 5915`, then `start .cache\orbit.jpg`: a sheet of 夕 from six angles.
6. Test pi without the chat window: `pi -p "Say hi"`. It should answer with Qwen and return to the prompt. If it uses
   another model, find Qwen's name with `pi --list-models` and use it below as `$env:PI_ARGS = "--model <name>"`.

## Each session

1. Start the model (as usual).
2. Double-click `Start Qwen watcher.cmd` in the JP-app folder (or run `node scripts/qwen-watch.mjs` there). Leave the
   window open; it prints a line when it starts and finishes a plan. Ctrl+C stops it. It runs pi with your line
   `--provider ninfer-quasar --model qwen3.8-27b-quasar --thinking medium` (repair rounds switch to `--thinking xhigh`) plus the JP-app tools.
3. Tell Opus when it says a plan is done (or just ask Opus to check).

## Choosing the model (27B, Flash or Qwen 4)

The models the watcher knows are in `scripts/qwen-models.json`: each has its pi flags, the thinking level for repair
rounds and the minutes per round. `27b` is the default. To run another one, start the watcher with its name:
`node scripts\qwen-watch.mjs --model flash` (or drag the same words after the .cmd file). A plan can also pick its own
model with a line `Model: flash`, which wins over `--model`; that is how Opus queues the same card for both models to
compare them. Every round's log, the loop record and Opus's review prompt name the model, and each finished plan adds a
row to `plans/qwen/results.md` (date, plan, model, outcome, goals passed, rounds, minutes, Opus calls).
`qwen4` is Qwen 4 35B A3B (a mixture-of-experts model, 3B active), added 2026-12-04; its first runs are plans 027-029
(傘, 鍵, 眼鏡, the same plans the 27B built as 021, 022 and 020).
`PI_ARGS` still replaces a model's pi flags (logged as model `custom`); `REPAIR_THINKING`, `--minutes` and
`--fix-minutes` override its other settings.

## The repair loop (Qwen fixes, Opus reviews)

Each plan now runs as rounds, with no copying between agents:
1. Qwen builds the plan (30 min at most).
2. The watcher checks the work itself, without trusting Qwen's report: `npm test`, and the plan's goals with
   `inspect.mjs --goals --quick` (it finds the card from a line `Card: <id>` in the plan, or `(card <id>)` in its title;
   a line `Inspect: --loop 9` adds flags). Any FAIL goes back to Qwen for the next round (15 min at most).
3. When everything passes, Opus reviews once through Claude Code on the PC: it reads the plan and the code, renders
   the card, runs inspect and looks at the pictures, and answers approve, fix (a list that goes to Qwen for the next
   round) or needs_opus (the plan itself needs a new design: left for Opus in the cloud).
4. It stops at APPROVED, or after 4 Qwen rounds, 2 Opus calls or 120 minutes, whichever comes first.

Each plan's rounds, goal lines, Opus's verdicts and the outcome are in `plans/qwen/loop/<plan>.md`; Opus's raw answers
in `plans/qwen/logs/<plan>.review-<round>.json`. Limits: `--rounds 4 --reviews 2 --minutes 30 --fix-minutes 15
--plan-minutes 120`; `--no-review` turns Opus off.

Rules the watcher keeps: neither agent may change the plan, its goals file or the measuring scripts (the watcher puts
them back and says so); Opus may only read and run the render and inspect scripts, and a review that changes a file
doesn't count; nothing is merged into the working branch without a cloud Opus look.

Opus runs on your Claude Code login (the same as typing `claude`), so it uses your subscription, not per-call billing.
If the `ANTHROPIC_API_KEY` environment variable is set, Claude Code would bill the API instead, so the watcher turns
the review off and says why. Before the first run, check in PowerShell that `claude --version` works and that `claude`
opens logged in (type `/exit` to leave). The loop log shows a dollar figure per review: that is Claude Code's
list-price estimate, not a charge; how much of your plan's allowance it used isn't shown anywhere.

The watcher only touches the Qwen branch and skips its turn if the folder has uncommitted changes. For VOICEVOX
work, stop it first and switch back: `git checkout claude/kanji-3d-galaxy-xr-uoi522`, then `git pull`.

## Qwen's tools in pi

`scripts/pi/jp-tools.ts` is a pi extension that gives Qwen three tools, so it gets exact numbers instead of reading long
reports or guessing: `check_goals` (the goals PASS / FAIL and the whole-loop faults, ~8 s), `measure` (sizes and body
points such as hands and feet at a moment, in u, ~6 s) and `try_value` (tries an exact-text edit against the goals and
puts the file back, ~15 s). They run `scripts/qtool.mjs`, which works on its own too (`node scripts/qtool.mjs` lists its
commands). `plans/qwen/CHEATSHEET.md` explains them and the scene kit; the watcher points Qwen at it with every plan.

The watcher loads the extension by itself (`pi --extension scripts/pi/jp-tools.ts`). It sits outside `.pi/`, so pi's
project-trust question never comes up. To use the tools in your own pi chat in this folder, start pi the same way:
`pi --extension scripts/pi/jp-tools.ts`. Tested with pi 1.3.0; the extension imports nothing from pi, so other versions
should load it too.

## Qwen's skills in pi

`scripts/pi/skills/` holds short pi skills (one folder each with a `SKILL.md`): `fix-a-failing-goal` (the repair-round
routine and what each fault means), `hold-a-prop` (palm-side grips, drinking), `wear-on-head-or-face` (`headR`/`wear`,
`onEyes`), `pose-a-person` (clip order, the chibi models' limits) and `read-from-the-seat` (tilt flat tops, make the key
thing big, framing). pi puts only each skill's name and one-line description in Qwen's prompt and Qwen reads the whole
skill when it needs it, so they cost almost nothing until used. The watcher loads them with `--skill scripts/pi/skills`
(outside `.pi/`, so no trust question). In your own pi chat: `pi --extension scripts/pi/jp-tools.ts --skill
scripts/pi/skills`, then type `/skill:hold-a-prop` (any name) to load one by hand. Lessons that apply only to some
cards go in a skill, not the cheat sheet.

## Motion: snaps, the loop's seam, beats (2026-12-04)

Pictures and inspect's 0.5 s scan miss motion faults: the 眼鏡 head-lean that snapped back at the loop's wrap was found
only by Opus's eye (plan 032). `node scripts/motion.mjs <card> [--goals g.json] [--what door]` follows every person,
hand, head and named prop 30 times a second over the loop (about 2-4 s a card) and reports:
- **Snaps**: a part that jumps in one frame when the frames around it barely move, labelled "at the loop's wrap", "as
  the strokes finish" or "in the middle of the action". `mesh.userData.snaps = true` opts a part out (a raindrop that
  jumps back up on purpose); faded or off-picture parts are skipped.
- **The loop**: the scene's own (what it passes to `acts()`; inspect now uses it too instead of 7 s).
- **A beat timeline**: for each part, when it moves, which way, how far, how far it turns, when it appears.
- **Motion goals** in the plan's goals file: `moves`, `turns`, `still` (format at the top of the script), plus an
  automatic "moves smoothly" goal whenever a goals file is given.
The watcher runs it after `inspect --goals` and counts its goals and snaps; Qwen has it as the `motion` tool, and
`check_goals` includes the snaps and motion goals. Kit helpers that prevent the usual causes: `a.poseBlend(a, ta, b,
tb, k)` (ease from one clip into another instead of switching in a frame), `inOut(v, at, dur, until, back)` and
`rand(i, k)` in timeline.js. Skill `animate-beats` explains them; the watcher points Qwen at it on every build.

## Picture questions (2026-12-06)

Numbers can't say "that reads as a shoe", and the local reviewer approved a shoe made of boxes, a coat like a bucket and
a shower with almost no water. `scripts/probe.mjs` renders the card from the learner's seat with the word, label and
buttons hidden and asks the plan's local model one multiple-choice question about that picture (or a numbered strip of
moments), twice with the choices reordered; both must give the planned answer. Plans add them as `probe` goals; the
watcher asks them once every measured goal passes, and a wrong answer goes back to the builder like a failing goal.
A queue file with `Task: probe` and lines `Probe: <card> [scene] <probes.json>` asks them of finished cards (no builder);
`Wait: all` makes a task wait until nothing else is left in the queue.
The model gets a copy of the picture under a random name in a fresh session (folder names such as `shoe-r1` or
`q-polish` gave the answer away before 2026-12-06), at seat pixels (one square crop shared by every moment, at least
224 px a tile), and its answer counts only as a letter or a choice's own words. Yes/no questions about a thing's tells
("can you see laces?") are probes with the choices `yes` and `no`.

## Object tasks (2026-12-06)

**Real sizes** (brad, 2026-12-06): every library object is built at its real size, 1 m = 0.53u (an adult, 1.7 m, is
`ADULT` 0.9u): task lines `Real:` (metres) and `Size:` (= real x 0.53). `library.json` keeps `real` and `k` (the
scale that shows it at real size: 1 for new objects; bus2 7.57, shoe3 0.44). plan-lint (`scripts/lib/object-lint.mjs`)
errors when a layout places a library object off its `k` by more than 20%, or a new object's size is off its real size,
unless its objects.json entry has `scaleWhy`. Too big for the frame is staged, not shrunk. Small things get `Show: k`
(object-check `--show`, and the picture questions): drawn bigger in the pictures only.

**Six views, one repair round, best version** (brad, 2026-12-21): in the first end-to-end trial two of three cards were
held over one part of an object that was already recognised (grooves on top of a flat bar, asked from a level camera; a
feather's dark tip a few pixels wide), after three rounds each. Now (`lib/object-probes.mjs`, `lib/object-rounds.mjs`):
- "What is this object?" still counts from the card view only, and always.
- A yes/no question about a part that fails there is asked once more on one picture of six sides (`probe.mjs --six`,
  `lib/object-views.mjs`), at the same pixels. Any side that shows it plainly is a PASS, and the build is told which side.
- A part no side shows, or that the free description leaves out, gets one repair round; then the card goes ahead with a
  note in the build's queue file ("## Notes from the ... check").
- Two answers that disagree are settled by a third (`--tie`; since 2026-12-22 on scenes too: 192 and 193 ended "not done" on
  one split picture question each).
- After three rounds the best version tried is put back, not the last; if that one is recognised, the card goes ahead.
- Not opening views.png after the last edit no longer costs a round of its own.

**Hand-overs and reaches in plan-check** (2026-12-21): 忙しい's practice plan took 41 minutes and was still turned down.
- A layout thing remembered one holder, so in a hand-over the other person's hand was "inside the parcel". Now everyone
  whose hand is on it, or on its way to or from it, counts as gripping (`userData.gripBy`, blockout + inspect-page).
- "28 of 28 PASS" hid a TOO FAR reach that the watcher then failed the plan for. The reaches are now one more counted line
  ("every hand can reach what it goes for"), the exit code agrees, and the loop record lists what is still wrong.
- A point with nothing near it only steers an arm and can't be too far; up to 0.04u past the arm is "stops short"
  (contact itself is a `touches` goal).

**No dead ends between objects and build** (2026-12-21, 192 and 193): the re-check with real objects used to stop a build
for good; a rounded thing covers less picture than the box the plan was tuned on. Now a size goal above the card rule
(`big` 8) that the real object misses becomes 8, every other miss goes into the build's queue file for the builder, and
only a check that can't finish holds the card. In describe-it only "looks like something else" counts as not recognised;
a part missing or odd is a part (one repair round, then a note).

## Faster planning (2026-12-22)
Measured on 99 minutes of planning: 56% was waiting for plan-check, and half its runs were 0.01u nudges.
- **Checkers 3-4 times faster, same numbers** (`quiet()` in `lib/browser.mjs`): a page that is only measured no longer draws
  itself 60 times a second, works out a posed skin once per moment (not once per ray), and steps forward in time instead of
  replaying the card for every moment. plan-check measures the sizes alongside the rest.
- **Auto-nudge** (`scripts/nudge.mjs`, tool `nudge`; `lib/check-engine.mjs`, `lib/nudge.mjs`): clears the last 1-4 failing goals
  of a layout with small moves. Plain moves of whole things first (three roads side by side), then an evolution strategy. Half
  the cores, at most 8 browsers. The watcher runs it after a planning round that ends 1-4 goals short; the model then
  only brings plan.md into line. "No small move clears it" means two goals pull against each other: change the staging.
- **Close enough:** `visible`, `big` and `sees` pass within 3% of the number asked (`CLOSE` in `lib/goals.mjs`), and say so.
- **What does it teach?** (`scripts/guess.mjs`, tool `guess_meaning`): a fresh model that never sees the word guesses it, from
  the ideas as text (Stage 1), from the rough scene (once, after every number passes; LOST goes into the repair round), and
  from the finished scene (on record in the loop file, no verdict yet: calibrate it on cards brad has judged first).
- Shell commands in pi stop after 240 s (`jp-tools.ts`): one `while(true){}` had cost a whole round.

## The idea test counts, and faults no card may have (2026-12-22)

Brad's blind picks on three words agreed with `guess.mjs` every time, while both 忙しい scenes passed every measured goal,
were approved, and taught another word. So:
- **Nine ideas, three rough scenes** (`ideaStage`, `stageThem`): before any plan a short session writes nine ideas, a fresh model
  guesses the word from each and a judge scores them. The best three are each staged once as a rough layout
  (`qplans/<n>-<word>/rough-1..3.json`), the word is guessed from their pictures, and `compare-scenes.mjs` settles ties. The plan
  starts from the winner's layout. If none says the word, the best gets one repair; still lost, the word is held at once.
  A task line `Idea: <text>` skips all this.
- The guesser is told the kind of word (thing, action, quality), as the learner is: 戸 "door" was LOST for "enter".
- An object nobody recognises on its own no longer stops its card: the scene goes ahead with a note and has its own test.
- **LOST means another round.** Asked again by a second fresh model first (one LOST can be bad luck). A rough scene that is
  still LOST after its repair round is held (NEEDS OPUS), not built. A FINISHED scene is approved only when two fresh models in
  a row say the word themselves (`guessedTwice`; chosen from a list or one lucky answer is not enough: みんな and 雪 were approved
  that way). Otherwise it goes back to the builder once, then ends as `NEEDS A LOOK`.
- **Words that got stuck**: three ideas in `plans/qwen/ideas.json` go into the task and are staged instead of the model's own.
- **Weather** (`kit-weather.js`: snow rain leaves petals wind) fills a scene or a layout, ready-made.
- **Every card** (inspect goals, `ALWAYS` in `scripts/lib/goals.mjs`; motion): a phone beside a head is at the ear and in a hand,
  nothing someone holds is in another person's face, stacked things touch, and no head swings along with a thing going
  quickly back and forth (石鹸). Checked on 190 existing cards: no false alarm.
- Kit: `a.phoneAtEar`, layout `"worn": { "on": "ear" }`, library objects `handset` and `folder`.

## Queue words yourself (2026-12-22)

    node scripts/queue-words.mjs --next 8 --go        the next 8 words that have no scene
    node scripts/queue-words.mjs 難しい 早い --go        these words
    node scripts/queue-words.mjs 難しい --again --go    start one over

Without `--go` it only lists them. It writes the scene stubs and the planning tasks (template `plans/qwen/templates/plan-word.md`) and
commits them; the running watcher starts them within a minute. Models: `"words"` in `scripts/qwen-models.json`.

## Several agents at once (2026-12-22)

`"agents": 8` in `scripts/qwen-models.json` (or `node scripts/qwen-watch.mjs --agents 8`; `--agents 1` turns it off). The watcher
starts up to that many tasks side by side. Each runs in its own copy of the repo (git worktrees in `<repo>-agents/1` ... `8`,
about 300 MB each, made the first time, safe to delete while the watcher is stopped), and its commits are merged back here
one at a time and pushed.
- The model server must answer that many requests at once, with a full context for each.
- Time limits are stretched (2.75 times for 8), since the agents share the model and the CPU.
- Two tasks on the same card never run together; `Wait:` lines work as before; `Wait: all` runs alone.
- Shared lists (`vcat-qw.js`, `library.json`) merge entry by entry (`scripts/merge-keys.mjs`). A real clash keeps the work on the
  branch `agent-work/<task>` and says so in the task's report.
- Ctrl+C or a server that stops: unfinished tasks start over next time; nothing half done is merged.

## Read it back (2026-12-07)
Many misses came from the brief's words, not the building ("two hands" on a clock gave human hands). `node
scripts/read-back.mjs <object task.md> --model basalt`: a fresh model reads only the brief (no files, no code) and says
back what it would build, which answer each picture question should get, and every place the words could mean two
visibly different things; a second fresh session checks the read-back holds every must-have. Exit 1 (BRIEF UNCLEAR) on
any unclear item, a question it would answer differently from the probe file, or a must-have left out. Queue file
`Task: readback` with `Brief: <task file>` lines reads a whole batch back before it is built (nothing is built; report
in plans/qwen/done/); an object task with `Readback: on` reads itself back first and stops as NOT DONE "brief unclear"
before any building. Task 135 calibrates it on 6 briefs that went wrong and 6 that went right.

## Literal briefs and the loop breaker (2026-12-07)
- `scripts/lib/brief-words.mjs`: object briefs (task files via `object-verify --lint`, plans' objects.json via
  plan-lint) ERROR on feeling words ("soft", "drooping", "realistic") and on a drawn creature or scene on an object;
  WARN on a must-have part with no shape word or no number. Write every part as a shape, a size and a place.
- Loop breaker (qwen-watch runPi): while pi runs, the watcher reads its session; the same check (check tools or a
  scripts/*.mjs checker) failing with the same lines 4 times in a row, or the same crash in our code twice, ends the
  round at once. Stuck twice on the same lines in one task: the task stops (NEEDS OPUS / NOT DONE) instead of a third
  try.

**Plan on one model, build on another:** a plan task's `Build model: basalt-low` line makes the build it queues and
that build's object tasks run on that model key (the planning itself uses `Model:`). Object tasks take `Blind:` too
(regexes of files the task must not open, e.g. an A/B twin); the outcome then says "blind broken".

**Astra pipeline review (2026-12-12, plans/../qwen-loop/pipeline-review/RESPONSE.md in project files):** a build waits for
its objects' real outcome (a NOT DONE object holds only that card); the queue is rescanned after every task, so new
builds and objects run in the same pass; new objects are re-measured in the layout before the build (`Recheck`,
`plan-check --require-objects`); goal shapes are stricter (one goal type each, unique labels, offset needs an axis
range); judge and picture evidence must be complete; child processes start without a shell (Windows: set `PI_JS` to
pi's cli.js if the watcher says it can't find pi); blind tasks are blocked by a pi tool-call hook; an active-task
marker (`.git/qwen-active.json`) is cleared by itself when its worker is gone and nothing is uncommitted; untracked
files no longer stop the watcher and are never swept into a task commit. Optional contrast diagnostic: `QWEN_EDGE=1`.
Tests: `scripts/test/card-pipeline.test.mjs` (part of npm test).

## What confused the builders on 貸す (2026-12-21)
186 (Glimmer) wrote over 200K tokens on a scene whose first version took 5K. Its own log showed why, and most of it was ours:
- **Two kinds of point.** Positions are in the scene's group, hands and looks take world points, and plans wrote `W(x, y, z)`
  for both. `places(stage, group)` in `vignettes/helpers.js` now gives `L`, `W` and `toWorld` (the same names kit_try has),
  and the code check fails a hand or look that gets a scene point.
- **A library object that was itself moved and turned** (the closed umbrella's lean): placing it wiped that out, so no
  number of the plan fitted. An object's own place and turn are zero now: `object-check` and `test/hands.test.mjs` check it.
- **A crash instead of an answer:** `.lerp(point)` with no amount made the arm NaN and `seat` threw. The code check names
  the line; `motion` and `seat` say which hand or prop is nowhere.
- **plan-check skips a fist, arm or head inside a held thing; the built scene's check does not.** plan-check says so now,
  and plan 166 was corrected from a scene that was really built (24 of 24).
- **A new round remembers nothing:** `scripts/lib/round-notes.mjs` passes the last round's own findings to the next one.
