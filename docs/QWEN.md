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

`Task: object` makes ONE thing for the library `src/effects/pieces/objects/` (lines Object, Card, Size, Budget, Yaw,
Probe, Opts). `scripts/object-check.mjs <name>` measures it (size, resting, centred, draw calls, at most 8000
triangles, the colours that really show: each colour's share of its pixels, drawn flat, as the card shows it and from
the back; `--opts '{"on":1}'` for a state) and draws `.cache/object/<name>/views.png`. Parts kit
`src/effects/pieces/object-parts.js`: outlines `S.poly S.roundRect S.arch`, `P.row P.mirror P.wheel P.laces`, `decal`
(a painted face). The watcher fails a round in which Qwen did not open views.png after its last change, checks `Opts`
(must pass and change at least 8% of the look), then asks the probe file's questions with the object turning.
A yes/no question that fails is asked again on a 2x close-up (`probe.mjs --zoom 2`): still no = the part is missing;
yes = only too small at the seat. Then the probe's `kind`: `tell` (default) must show at the seat (exaggerate);
`detail` may be moved to a fair angle that Qwen names in `plans/qwen/objects/out/<obj>-angles.json`
(`{goal: {yaw, tilt, why}}`), where it is asked again at seat size and must pass.

Plans name their objects: `objects.json` beside plan.md lists what the card depends on, reused from the library
(`src/effects/pieces/objects/library.json`) or new (brief, size, tell, mustHave, details, probes; rules
`scripts/lib/object-lint.mjs`, run by plan-lint). The layout places them with `"object": name` (new ones with their
planned `box` until made; blockout uses the real library object). After a clean plan with `Build:`, the watcher queues
one object task per new object (`<build>-obj-<name>.md`) and the build waits for them (`Wait:`); its prompt says to
use `OBJECTS[name](u)`. A finished object task adds itself to library.json.

## Numbers instead of pictures (2026-12-04)

The local models are strong at code and maths and weak at reading pictures, so every judgment a reviewer used to make
from a picture now has a number:
- `node scripts/seat.mjs <card> [--times 0.5,3] [--sees "grandpa eyes"] [--pools rain] [--goals g.json]`: what the
  learner sees as text: where the kanji, the label, each person and named prop show on the picture (0-100), how big
  against the kanji, overlaps, whether a face's eyes or a named thing are seen or what covers them (rays from the
  seat), and how a many() pool (rain) is spread and whether it lines up. Seat goals: `sees`, `apart`, `spread`,
  `under`; inspect's goals gained `offset` (where a thing sits from a body point, a window per axis).
- `node scripts/scene-lint.mjs <card | file> [--goals g.json]`: the code slips from past reviews (randomness or state
  between frames, beats past the loop, clips switched in one frame, u applied twice, a world point shifted by the kanji
  edge again, home-made random numbers, goal names the code never gives). ERRORs fail like goals.
- `node scripts/qtool.mjs review <card> <goals> --t <moments>` (pi tool `review_numbers`): all checks, the beat timeline
  and the seat map in one text report, for the builder before it reports and for the local reviewer.
Tested on old builds Opus had sent back: the glasses blob of plan 020 round 1 (eyes 11% seen; the fixed one 93%), the
lined-up rain of 025 (lined up 0.71; good rain 0.1-0.2), the canopy leaning away in 030 round 1 (0.34u off her head,
20 drops under it), and the code slips of 026 (u twice) and 030 (kanji edge twice); each now FAILs with numbers.
The watcher runs seat goals and the code check after inspect and motion.

## A local reviewer instead of Opus

`node scripts\qwen-watch.mjs --reviewer local` (or a plan line `Reviewer: local`) has a local model review the work
instead of Opus: pi with the plan's model (or `--review-model qwen4`), following `plans/qwen/REVIEW-RUBRIC.md` (the
checks Opus's reviews actually caught), answering with the same JSON verdict. A review that changes a file doesn't
count. Use a model that can see images (Qwen 4 can). Compare its verdicts with Opus's on a few plans before trusting it.

## Measuring a kit change: blind reruns

`node scripts/qwen-bench.mjs 020 --model qwen4 --tag motion` queues the same plan and goals under the next number, with
the scene file back to its stub and a note not to look at earlier runs, and commits it (no push). Compare the runs in
`plans/qwen/results.md`. Only plans that built a new scene can rerun this way.

## Auditing and improving the builders

`plans/qwen/AUDIT-PROMPT.md` is a prompt for a model (Claude Code, or Qwen in pi) to audit how the local builders do
on animation, change the kit where it helps most, and prove it with blind reruns. Findings go to `plans/qwen/audits/`.

## Where the time goes

The watcher keeps pi's full session for each plan in `.cache/pi-sessions/<plan>/` (not committed: it holds the
pictures) and pushes a breakdown next to the log, `plans/qwen/logs/<plan>.times.md`: the model's own turns against each
kind of tool run (inspect, orbit, tests, reading pictures, its own measuring scripts), the slowest turns and the rounds.
For runs from before this, `node scripts/qwen-times.mjs --all --push` finds pi's saved sessions on the PC and pushes the
same breakdowns.

## Writing a plan (Opus)

`plans/qwen/queue/<NNN>-<card>.md`, numbered so they run in order. Give: the card id, scene type, files and functions
Qwen may change, what the scene must show, every position and size as numbers (multiples of `u`), the commit message,
and any extra `orbit.mjs` flags. Add a line `Skills: hold-a-prop, wear-on-head-or-face` naming the skills the card needs: the watcher
tells Qwen to read those before it starts. A plan runs once: the watcher writes a `NOT DONE` report when pi ends without one;
delete that report to run the plan again.

Give every plan a goals file, `plans/qwen/goals/<plan>.json` (format at the top of `scripts/lib/goals.mjs`; motion goals
`moves` / `turns` / `still` at the top of `scripts/motion.mjs`): each
must-have of the plan that can be measured (hands at a body part or a thing, how much of a person the learner sees, what
a thing rests on, nothing through a person), with the moments it applies to. `inspect.mjs --goals` prints PASS or FAIL
for each, so Qwen knows when it is done and can't report a goal met that isn't. Name the props the goals refer to in the
plan's code (`mesh.name = 'slide'`): a prop measured by its box is only as exact as the box (a goal near "slide" is met
anywhere inside the whole slide's box). Try the goals on the current scene first (`node scripts/inspect.mjs <id> --goals
g.json --quick`): the ones the old scene fails are the plan's work. Old plans (tests 1 and 2) are in `plans/qwen/old/`.
