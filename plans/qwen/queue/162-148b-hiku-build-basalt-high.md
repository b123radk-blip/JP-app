> **Build from Qwen's own plan** (planning task 148-plan-hiku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `guitar` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['guitar'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 148: 弾く "to play (a stringed instrument or piano)" (card w1419370), new scene `q-play-strings`

> **Blind rerun (162-148b-hiku-build-basalt-high):** the same plan as 148b-hiku-build, to measure the builder kit (tag "high"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1419370
Wait: 148b-hiku-build-obj-guitar.md
Model: basalt
Reviewer: local
Inspect: --loop 8.4

A new word card: 弾く (ひく), "to play (a stringed instrument or piano)". This plan is in words, with **goals** in
`plans/qwen/qplans/148-hiku/goals.json`, the checked blockout in `plans/qwen/qplans/148-hiku/layout.json` and the
objects in `plans/qwen/qplans/148-hiku/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a woman stands holding a guitar — left hand on the neck, right hand over the
soundhole. She **sweeps her right hand down over the strings**, again and again, and **a golden note pops out of the
guitar and floats up with every sweep**. A small dog beside her **bounces with every sweep**, and at the last note the
dog **leaps for joy** while she **turns her head to look at it**. The thing everyone cares about is the guitar under
her sweeping hand, the notes it gives off, and the little dog the music cheers up: that *is* 弾く.

## Ideas

1. A woman stands with a guitar: her right hand sweeps down over the strings every 0.8 s, a golden note pops out of
   the soundhole and floats up with each sweep, and a small dog beside her bounces with every sweep — at the last
   note the dog leaps for joy and she turns her head to look at it. Scores: instant 3, story 3, life 3, new 2,
   sense 3 = 14
2. [no person] A guitar leans on a stool by itself: its strings tremble on their own and golden notes float up out of
   the soundhole while the guitar rocks a little. Scores: instant 3, story 2, life 1, new 2, sense 1 = 9
3. A boy sits at an upright piano and presses the keys; golden notes rise from the keyboard and he turns to smile at
   the learner. Scores: instant 2, story 3, life 2, new 1, sense 3 = 11

**Pick: idea 1**

Round 2 (what changed and why): the fresh judge scored the old idea 1 only 10 — "just a looping strum with no change
or event, the plain person-doing-the-action". Idea 1 is improved exactly where the judge found it weak, by giving the
loop an event and a second actor that reacts: (a) a small dog beside her bounces with every sweep, so something alive
reacts to the playing (life); (b) the last note brings a payoff — 0.2 s later the dog leaps for joy twice and she
turns her head to look at it, so there is a start, a turn and an end instead of one plain loop (story, new). Ideas 2
and 3 are unchanged (idea 2 still has no reason a child would find natural; idea 3 is still the plain action).

Payoff: 5.55 s: the last golden note pops out of the soundhole, and 0.15 s later (5.7 s) the dog leaps for joy (0.08 u
in 0.55 s, then a second smaller leap of 0.06 u at 6.3 s) while she turns her head to look at the dog (5.85–6.9 s),
so the playing ends in a leap and a glance; the result stays on screen until 6.9 s.

Child test, one sentence: what is on screen *is* the meaning — a woman holds a guitar, sweeps her hand over its
strings, a note floats up out of the instrument with every sweep, and a little dog beside her bounces and leaps for
joy while she looks at it.

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-play-strings.js` is a stub: replace it with the scene `q-play-strings`, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat. It is already registered
  (`qwen-batch.js`) and the card already uses it (`"vignette": {"type": "q-play-strings"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-play-strings': VM(...)`): keep the type, list the models
  (`['gal2', 'dog']`) and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the dog is
  `pdc('dog')`, the guitar is the library object's own cost, the six notes are shapes.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `createModel` from `../models.js`; `NOTE`,
  `tint` from `./q-music.js`; `between`, `inOut`, `bump` from `./timeline.js`; `OBJECTS` from
  `../pieces/objects/index.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`.
- **The guitar is the object, never your own:** `const gtr = OBJECTS['guitar'](u); gtr.name = 'guitar';` once at
  setup, in a Group whose position is `(B.maxX + 0.44 * u, B.minY + 0.50 * u, 0.25 * u)` and whose rotation is
  `(0, 0, 35°)` (roll about its own z: the neck end at +x tips up), and it never moves again.
- **The woman:** `const p = actor('gal2', ADULT * u);` standing with her feet at `(B.maxX + 0.60 * u, B.minY,
  0.20 * u)`, facing the learner (`a.group.rotation.y = 0`), `p.pose('Idle', t)` first every frame, then
  `p.alive(v, { loop: 8.4, seed: 3, look: W(0.34, 0.44, 0.28), lookK: inOut(v, 0.6, 0.8, 5.8, 0.6) })` — she
  breathes, shifts weight and **looks down at the guitar and her hands** while she plays (the `looks` goal).
- **She looks at the dog at the payoff:** right after `alive`, `p.turn('Head', 0, 0.45 * inOut(v, 5.85, 0.4, 6.5,
  0.4), 0)` — +y about the up axis turns her head toward +x, where the dog is (checked: 0.45 rad ≈ 26°, about
  2°/frame, no snap): it eases up 5.85–6.25 s, holds to 6.5 s and eases back by 6.9 s. The eyes stay on the dog; the
  smile is the clip's own.
- **Left hand on the neck, the whole loop:** every frame `p.handTo('L', W(0.55, 0.575, 0.30), 1)` — k is 1 from the
  first frame to the last, so the hand is on the neck at t = 0 and at the loop's end (no snap at the wrap) and the
  inspection counts the guitar as held by her (it is in the air on purpose, carried). The fingers rest **on** the
  neck's front (+z side), never inside it.
- **Right hand strums:** the sweep point is `P(s) = W(0.355 + 0.02 * s, 0.49 - 0.07 * s, 0.30 - 0.01 * s)` where `s`
  (0 at the top, 1 at the bottom of the sweep) is the max over the six starts `t0 = 1.05, 1.85, 2.65, 3.45, 4.25,
  5.05` of: `(v - t0) / 0.3` while `t0 ≤ v ≤ t0 + 0.3`, `(t0 + 0.6 - v) / 0.3` while `t0 + 0.3 ≤ v ≤ t0 + 0.6`,
  else 0 — each sweep is 0.3 s down and 0.3 s back up, the stroke comes back. `p.handTo('R', P(s), kR)` with
  `kR = between(v, 0.2, 0.5) * (1 - between(v, 7.6, 0.15))`: the hand eases over the strings by 0.5 s, strums, and
  drops back to her side by 7.75. The hand hovers over the strings, never inside the guitar. (Both hand points are
  within her 0.28 arm: 0.24-0.27 from the shoulder, checked.)
- **The dog:** `const dog = createModel('dog', { height: 0.45 * u }); dog.group.name = 'dog';` — the little Kenney
  cube-pet dog, standing beside her at its spot `(B.maxX + 0.85 * u, B.minY, 0.55 * u)` (a little toward the
  learner), turned `-35°` every frame (`dog.group.rotation.set(0, -35 * Math.PI / 180, 0)`: three-quarters toward
  the learner and toward her). `dog.pose('idle', t)` first every frame (the `idle` clip, the whole loop, never
  switched), then the bounce — its root leaves the ground only by `hop`, a pure function of v:
  `const hop = 0.04 * (bump(v, 1.15, 0.3) + bump(v, 1.95, 0.3) + bump(v, 2.75, 0.3) + bump(v, 3.55, 0.3) +
  bump(v, 4.35, 0.3) + bump(v, 5.15, 0.3)) + 0.08 * bump(v, 5.7, 0.55) + 0.06 * bump(v, 6.3, 0.45);`
  then `dog.group.position.set(B.maxX + 0.85 * u, B.minY + hop, 0.55 * u);` — it bounces 0.04 u with every sweep
  (0.1 s after each sweep starts, 0.3 s each, landing before the next), and at the payoff it leaps 0.08 u (5.7–6.25 s,
  0.15 s after the last note pops) and a second smaller 0.06 u (6.3–6.75 s). Every bump is 0 outside its window, so
  the hop is 0 at t = 0 and t = 8.4 and the loop closes.
- **The six notes:** `NOTE(u, 0.9)` from `q-music.js`, one `solidProp` each, tinted gold `0xffd030`
  (`tint(mesh, [0xffd030])`), named `n1` … `n6` (`notes[i].name = 'n' + (i + 1)`), `userData.flies = true` (they are
  in the air on purpose). Note i pops at `pi = 1.55 + 0.8 * i` and is gone 2.0 s later; every frame
  `const f = (v - pi) / 2.0, k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;` then scale the note by k (0 outside
  its window, so at t = 0 and t = 8.4 all six are at scale 0 and the loop closes) and place it at
  `W(0.28 + 0.02 * i - 0.06 * f, 0.54 + 0.02 * i + 0.44 * f, 0.28 + 0.02 * f)`: it pops out over the soundhole,
  floats up 0.44 u and drifts 0.06 u **toward the kanji** (never into her body, which starts at x 0.415, and never
  near the dog at x ≥ 0.73) while it shrinks away.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at (0.60, 0, 0.20), facing the learner; her arm is 0.28, both hand targets are within it (0.24 and 0.20 from her shoulders, checked) |
| the guitar | `guitar` — the object `OBJECTS['guitar'](u)`, real size (0.55 × 0.21 × 0.06, 1.03 m long) | centre at (0.44, 0.50, 0.25), rolled 35° about z: the body end at (0.22, 0.34), the neck end at (0.66, 0.66); the soundhole at (0.33, 0.43, 0.28), the neck grip point at (0.55, 0.58, 0.28) |
| the dog | `dog` — `createModel('dog', { height: 0.45 * u })`, `dog.group.name = 'dog'`, `idle` clip the whole loop | feet at (0.85, 0, 0.55), turned −35° (three-quarters toward the learner and her); it never leaves its spot except by its hop: 0.04 u with every sweep, 0.08 u at 5.7 s and 0.06 u at 6.3 s |
| the notes | `n1` … `n6` (`NOTE(u, 0.9)` tinted `#ffd030`) | pop at (0.28 + 0.02 i, 0.54 + 0.02 i, 0.28) at 1.55 / 2.35 / 3.15 / 3.95 / 4.75 / 5.55 s, rise 0.44 u and drift −x 0.06 over 2.0 s, each gone 2.0 s after it pops (the last at 7.55) |

## Timing (loop 8.4 s; nothing moves while the strokes draw)

The loop is 8.4 s because her Idle clip is 4.2 s: 8.4 is exactly two Idle cycles, so the clip pose at the loop's end
matches its start (loop 8 snapped the hands at the wrap in the checked layout).

- 0.0 to 1.05: **rest**: she stands holding the guitar, left hand on the neck from the first frame, right hand
  easing over the soundhole by 0.5 s, looking down at it, breathing and shifting weight (alive). The dog stands at
  its spot turned −35°, idle and breathing. No note is out.
- **the sweeps**: six of them, every 0.8 s: down at 1.05, 1.85, 2.65, 3.45, 4.25, 5.05 (each 0.3 s down 0.07 u, then
  0.3 s back up). Her body sways with alive; her head follows her hands.
- **the dog bounces with the music**: 0.1 s after each sweep starts (1.15, 1.95, 2.75, 3.55, 4.35, 5.15 s) it hops
  0.04 u over 0.3 s and lands before the next sweep.
- **the notes** pop 0.2 s after each sweep lands: at 1.55, 2.35, 3.15, 3.95, 4.75, 5.55 s. Each floats up 0.44 u
  over 2.0 s and shrinks away: `n1` gone by 3.55 … `n6` gone by 7.55.
- **the payoff**: 5.55 s the last note pops; **5.7 s the dog leaps for joy** (0.08 u, 5.7–6.25 s) and a second
  smaller leap follows (0.06 u, 6.3–6.75 s); **5.85–6.9 s she turns her head to look at the dog** (up 5.85–6.25,
  hold to 6.5, back by 6.9). Her right hand stays at rest over the strings the whole time.
- 7.6 to 7.75: her right hand drops back to her side (the left hand never leaves the neck).
- 7.75 to 8.4: **rest**: standing with the guitar, no notes out, the dog back on the ground at its spot — every
  note is at scale 0 and the hop is 0 at t = 0 and t = 8.4, the right hand is back in the clip pose, the head turn is
  back to 0, the clip phase matches, so the loop ends exactly where it started.

## Goals and checks

- After every change: `check_goals` with card w1419370, goals `plans/qwen/qplans/148-hiku/goals.json`, loop 8.4.
- The left-hand touch goal runs 0.6 to 7.2 (the hand is on the neck the whole loop); the sweep goals measure the
  right hand's down-and-back strokes over their full down phase (1.05-1.45, 1.85-2.25); the still goal is her left
  hand on the neck between the sweeps (its turn tolerance is 30°: the wrist reorients as her body breathes).
- The dog's two `moves` goals measure its root's rise from the window's start to its end (the check takes the net
  move): the first sweep's bounce runs 1.15-1.3 s, ending at the apex, 0.04 u up (min 0.03); the joy leap runs
  5.7-6.0 s, ending at its apex, 0.08 u up (min 0.06). Every hop rises and falls over at least 0.3 s, so nothing
  snaps in one frame.
- The `looks` goal for the dog runs 5.95-6.6 with max 45 — it stops before her head turn starts easing back (6.5-6.9
  s), so the goal holds while she is looking: her head is 26° over toward it at its most and the dog is ~45° off her
  facing when she is not, so 45 has room at every moment in the window.
- If "her left hand holds the guitar's neck" FAILs, `measure` (`what: "gal2 left hand,guitar"`) at the failing
  moment and move the hand point out to the neck's front surface (+z), never inside the neck.
- If a note faults with her body (PASSES INTO near FistL or the shoulder), keep every note at x ≤ 0.40: her body
  starts at x 0.415 (checked width 0.37 at x 0.60).
- **Faults line, meant:** the whole-loop scan lists "model dog: FLOATS ABOVE the ground line (gap 0.08 u)" at the
  hop moments (t+1.25 … t+6.5): the dog's leaps take it 0.04-0.08 u off the ground for a second at a time — it is
  jumping, not floating; it lands at the end of every window and stands on the ground at t = 0 and t = 8.4.
- The fault line "gal2: 81-87% visible, 16% behind the guitar" is **meant**: the guitar crosses in front of her
  torso as she plays (the plan's `visible` goal for her is 80, and she reads clearly: head, arms and legs show).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-play-strings$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1419370 --goals plans/qwen/qplans/148-hiku/goals.json --loop 8.4 --times 0.5,1.4,3.0,5.0,6.1
  --out plans/qwen/renders/148-hiku`, then `node scripts/orbit.mjs w1419370 --times 1.4,3.0,6.1 --out
  plans/qwen/renders/148-hiku.jpg`. Ask yourself: would a child see a woman playing a guitar, hear the notes, and
  see the dog bounce and leap?

## Lint notes

- visible: the guitar crosses in front of the woman's torso while she plays — that is what a guitar player looks
  like from the front; her `visible` goal is 80 (not 85) and the fault line it leaves in the inspection is meant.
- still: the left hand's wrist turns up to ~20° as her body breathes around the fixed point (its position never
  drifts, 0u); the goal's `maxTurn` is 30 for that.

## Commit

`弾く: a woman strums a guitar, golden notes float up with every sweep and a dog bounces and leaps along (plan 148)`, then the report as the README
says.