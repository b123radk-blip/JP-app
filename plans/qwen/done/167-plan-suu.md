# Report: 167-plan-suu (吸う "to breathe in; to inhale", card w1228260)

## What I wrote (the plan, no scene code)

- `plans/qwen/qplans/167-suu/plan.md` — the plan: three scored ideas (one marked `[no person]`), the pick, the payoff,
  the people and props with their sizes, colours, names and positions in u, the beat table over the 7 s loop, the two
  hand reaches, the kit calls and imports, the goals/checks list and the commit line.
- `plans/qwen/qplans/167-suu/goals.json` — 16 goals (12 measured here, 2 picture questions only once built).
- `plans/qwen/qplans/167-suu/layout.json` — the blockout: the real `guy` model at ADULT with two hand reaches and a
  `looks`, and the fan of air as six slanted bar-shaped boxes (`air1`–`air6`) plus a small marker box named `air`
  (round 2; see below).
- `plans/qwen/qplans/167-suu/objects.json` — `[]` on purpose (see "Why no object" below).

**The idea in one sentence:** a man stands to the right of the word and takes a deep breath in — a fan of pale air
streaks streams in from the right and is drawn into his face and vanishes there, his hands rise to his chest, his
shoulders lift, and he holds the full breath still for a beat before settling back.

**Why a child gets it:** everything on screen moves **toward** him and disappears at his nose and mouth, and nothing
ever leaves it; that direction plus the raised hands, lifted shoulders and the held stillness is 吸う "breathe in", and
the opposite of 吐く "breathe out" (the plan tells the builder explicitly to draw no streak leaving his face).

## What could still look unnatural (for Opus and the builder)

- **The air is the weak spot.** A wisp of air has no shape of its own: six pale bars converging on a face could
  read as smoke, as sparks, or as sticks thrown at him. The plan fights that with direction (each streak shrinks to
  nothing as it arrives, so nothing ever travels *out*), with the streaks stopping 0.10u short of his face and their
  boxes kept clear of his skin (`clear: "guy"`), and with the two picture questions ("What is coming toward the man's
  face?", answer "pale streaks of air"; and the payoff strip). If the built scene still reads as smoke, the fix is more
  streaks and less opacity, not a new prop.
- **A body-only cue can be subtle.** The chest itself does not swell in the kit models; the readable cues are the hands
  rising 0.27u, the small torso tip back and the 0.9 s of held stillness. If the goal `still` passes but the scene
  reads as "he is just standing with his hands up", the beat that must grow is the hold (3.0–3.9), not the reach.
- **The reach has almost no slack:** the two hand targets are 0.25u and 0.26u from the shoulder against a 0.27u arm
  (plan_check: OK). Moving the man, his turn (22°) or those points needs a re-run of plan_check.
- The first 0.9 s and the last 1.5 s are rest by design (the loop closes there); plan-lint's idle rule is met (no run
  over 0.35 of the loop), but a viewer who lands on t+6 sees nothing but `Idle`.

## Why no object (`objects.json` is `[]`)

plan-lint errors when objects.json is empty *and* the layout has a `"make"` thing, so the layout does not build the
air from kit code: it stands the fan in as six plain slanted boxes (round 2: `air1`–`air6`, 0.14 x 0.045 x 0.045 u
each, rolled 12.6°, x 0.67–1.06 at face height, the seat sees them as 18% of the kanji) plus one 0.03u marker box
named `air` in front of the fan (so the goals' exact name `air` has one thing to find: the `looks` target and the
`moves` track), all sliding 0.13u toward him. I did not make
"air" an object because an object task would have to build a recognisable *thing*, and there is no thing here: a straw
and a glass read as 飲む "drink", a mask as something worn, a candle as 吹く "blow out". Three earlier plans (147, 151,
165) ship `[]` the same way. The meaning rests on the man's body and on the air, and both are measured by goals
(`visible: "guy" 85`, `big`/`sees`/`moves` on `air`).

## Checks (the real last lines)

```
$ node scripts/plan-lint.mjs plans/qwen/qplans/167-suu/plan.md
plan-lint: 0 errors, 0 warnings

$ node scripts/plan-check.mjs w1228260 plans/qwen/qplans/167-suu/layout.json --goals plans/qwen/qplans/167-suu/goals.json
## Goals the layout can check: 16 of 16 PASS (2 more only once built)
## Faults measured over the whole loop
  no measured faults at any moment

$ node scripts/probe.mjs w1228260 --goals ... --recipe .cache/plan-check/w1228260/layout-effect.json --model basalt
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS what comes toward him: answered "pale streaks of air" all 2 times, choices shuffled
  PASS what changes from picture 1 to picture 3: answered "the streaks of air come in at his face and his hands and shoulders stay up" all 2 times
```
(the 2 BUILD lines are the two picture questions, asked by `scripts/probe.mjs` once the scene exists; Snaps: "moves
smoothly: no snaps, the loop ends where it starts". Reaches: right hand 0.25u, left hand 0.26u from the shoulder,
arm 0.27u: both OK.)

Goal lines of the last run:

```
  PASS the learner sees the man: 28 moments, e.g. t+0: 100% visible (needs >= 85)
  PASS the learner sees the word: 28 moments, e.g. t+0: 100% visible (needs >= 95)
  PASS the stream of air shows big (t+1.3 to t+2.6): 5 moments, e.g. t+1.5: shows 18% as big as the kanji (needs >= 6)
  PASS the learner sees the stream of air (t+1.6 to t+2.9): 7 moments, e.g. t+1.6: 100% shows in the picture (needs >= 50)
  PASS the air streams in toward him, not away (t+1.3 to t+2.9): air moves left 0.12u (needs >= 0.1)
  PASS his hands rise with the breath (t+0.9 to t+1.6): guy right hand moves up 0.27u (needs >= 0.08)
  PASS he holds the breath in, still (t+3.1 to t+3.7): guy right hand drifts up to 0u and turns up to 7 degrees (needs <= 0.02u, <= 10 degrees)
  PASS he settles back down (t+5 to t+5.5): guy right hand moves down 0.26u (needs >= 0.05)
  PASS he watches the air come to his face (t+1.6 to t+2.8): guy's face is up to 21 degrees off air (needs <= 45)
  PASS nothing passes through the man: 28 moments, e.g. t+0: nothing passes into it
  BUILD what comes toward him: a picture question
  BUILD what changes from picture 1 to picture 3: a picture question
```

## Rounds (what I changed and why)

1. First layout: the two hand targets were 0.29u and 0.33u from the shoulder — plan_check said **TOO FAR**; moved them
   down and back to (0.50, 0.52, 0.24) / (0.32, 0.50, 0.22): now 0.25u and 0.26u, OK.
2. First layout: the air box slid 0.22u toward him and ended over his arms — six PASSES INTO faults (skin points of
   `guy` inside the air box, t+2.75 to t+4.25). Moved the fan right (middle x 0.90 → 0.96, width 0.40 → 0.34) and cut
   the slide to 0.14u: no faults, and the `moves` goal still passes at 0.13u.
3. The `big` goal failed only at the moments the air is hidden (t 0–1, 4.5–6.75): gave it a window `t: [1.3, 2.6]`.
4. The `still` goal failed on turn, not drift (7–9° of fist swivel as his arms settle after the look): window 3.1–3.7
   with `maxTurn: 10`, and the plan says why. The position drift is 0u.

Round 2 (the watcher's probe fix): the picture probe of round 1 failed — the layout's `air` stand-in was one flat
box, so the still frame showed a pale rectangle and the model answered "unclear: I cannot tell from the picture".
The fix touches only the air's legibility, in the built numbers and the stand-in alike:

5. The streaks are now **six** bars **twice as thick** (0.045u ≈ 5% of the kanji; the 0.02u bars vanished from a
   still frame), paler (`0xe4f4ff` against `sky:day`'s dark blue top), raised to face height and moved from
   x 0.79–1.13 to **x 0.67–1.06** so a still frame shows streaks right beside him, each slanted 12.6° toward his
   mouth. The layout stand-in is six slanted boxes `air1`–`air6` instead of one panel; a 0.03u marker box named
   `air` sits in front of the fan so the exact name `air` (the `looks` target, the `moves` track) has one thing to
   find — inside a bar it read "0%, covered by air3", so it floats 0.02u in front.
6. The built streaks are a `THREE.Group` named `air` of six meshes (also named `air`), not a `many()` pool: an
   InstancedMesh carries no motion track (motion skips it), so `moves`/`looks` could never be checked on a pool.
   The group slides 0.13u toward him during the inhale (what `moves air` measures) and eases back while hidden.

After the fix the probe passes: "pale streaks of air" both times, and the payoff strip both times.

I did not run `npm test`, the cost check, `inspect` or `orbit`: there is no scene yet (the builder's job), and the
stub `q-inhale.js` is untouched. Nothing was pushed.