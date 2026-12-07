# Plan 148: 弾く "to play (a stringed instrument or piano)" (card w1419370), new scene `q-play-strings`

Card: w1419370
Model: basalt
Reviewer: local
Inspect: --loop 8.4

A new word card: 弾く (ひく), "to play (a stringed instrument or piano)". This plan is in words, with **goals** in
`plans/qwen/qplans/148-hiku/goals.json`, the checked blockout in `plans/qwen/qplans/148-hiku/layout.json` and the
objects in `plans/qwen/qplans/148-hiku/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a woman stands holding a guitar — left hand on the neck, right hand over the
soundhole. She **sweeps her right hand down over the strings**, again and again, and **a golden note pops out of the
guitar and floats up with every sweep**; she watches her hands and sways as she plays. The thing everyone cares about
is the guitar under her sweeping hand and the notes it gives off: that *is* 弾く.

## Ideas

1. A woman stands with a guitar: her right hand sweeps down over the strings every 0.8 s, a golden note pops out of
   the soundhole and floats up with each sweep, and she watches her hands. Scores: instant 3, story 2, life 3, new 2,
   sense 3 = 13
2. [no person] A guitar leans on a stool by itself: its strings tremble on their own and golden notes float up out of
   the soundhole while the guitar rocks a little. Scores: instant 3, story 2, life 1, new 2, sense 1 = 9
3. A boy sits at an upright piano and presses the keys; golden notes rise from the keyboard and he turns to smile at
   the learner. Scores: instant 2, story 3, life 2, new 1, sense 3 = 11

**Pick: idea 1**

Payoff: 1.35 s: the first sweep lands on the strings and 0.2 s later the first golden note pops out of the soundhole
and floats up; a note pops with every sweep until 5.55 s (the last gone by 7.55 s), so the playing reads from 1.35 s
on and the result stays on screen.

Child test, one sentence: what is on screen *is* the meaning — a woman holds a guitar, sweeps her hand over its
strings, and a note floats up out of the instrument with every sweep.

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-play-strings.js` is a stub: replace it with the scene `q-play-strings`, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat. It is already registered
  (`qwen-batch.js`) and the card already uses it (`"vignette": {"type": "q-play-strings"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-play-strings': VM(...)`): keep the type, list the model
  (`['gal2']`) and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the guitar is the library
  object's own cost, the six notes are shapes.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `NOTE`, `tint` from `./q-music.js`;
  `between`, `inOut` from `./timeline.js`; `OBJECTS` from `../pieces/objects/index.js`; `solidProp` from
  `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`.
- **The guitar is the object, never your own:** `const gtr = OBJECTS['guitar'](u); gtr.name = 'guitar';` once at
  setup, in a Group whose position is `(B.maxX + 0.44 * u, B.minY + 0.50 * u, 0.25 * u)` and whose rotation is
  `(0, 0, 35°)` (roll about its own z: the neck end at +x tips up), and it never moves again.
- **The woman:** `const p = actor('gal2', ADULT * u);` standing with her feet at `(B.maxX + 0.60 * u, B.minY,
  0.20 * u)`, facing the learner (`a.group.rotation.y = 0`), `p.pose('Idle', t)` first every frame, then
  `p.alive(v, { loop: 8.4, seed: 3, look: W(0.34, 0.44, 0.28), lookK: inOut(v, 0.6, 0.8, 5.8, 0.6) })` — she
  breathes, shifts weight and **looks down at the guitar and her hands** while she plays (the `looks` goal).
- **Left hand on the neck, the whole loop:** every frame `p.handTo('L', W(0.55, 0.575, 0.30), 1)` — k is 1 from the
  first frame to the last, so the hand is on the neck at t = 0 and at the loop's end (no snap at the wrap) and the
  inspection counts the guitar as held by her (it is in the air on purpose, carried). The fingers rest **on** the
  neck's front (+z side), never inside it.
- **Right hand strums:** the sweep point is `P(s) = W(0.355 + 0.02 * s, 0.49 - 0.07 * s, 0.30 - 0.01 * s)` where `s` (0 at the
  top, 1 at the bottom of the sweep) is the max over the six starts `t0 = 1.05, 1.85, 2.65, 3.45, 4.25, 5.05` of:
  `(v - t0) / 0.3` while `t0 ≤ v ≤ t0 + 0.3`, `(t0 + 0.6 - v) / 0.3` while `t0 + 0.3 ≤ v ≤ t0 + 0.6`, else 0 —
  each sweep is 0.3 s down and 0.3 s back up, the stroke comes back. `p.handTo('R', P(s), kR)` with
  `kR = between(v, 0.2, 0.5) * (1 - between(v, 7.6, 0.15))`: the hand eases over the strings by 0.5 s, strums, and
  drops back to her side by 7.75. The hand hovers over the strings, never inside the guitar. (Both hand points are
  within her 0.28 arm: 0.24-0.27 from the shoulder, checked.)
- **The six notes:** `NOTE(u, 0.9)` from `q-music.js`, one `solidProp` each, tinted gold `0xffd030`
  (`tint(mesh, [0xffd030])`), named `n1` … `n6` (`notes[i].name = 'n' + (i + 1)`), `userData.flies = true` (they are
  in the air on purpose). Note i pops at `pi = 1.55 + 0.8 * i` and is gone 2.0 s later; every frame
  `const f = (v - pi) / 2.0, k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;` then scale the note by k (0 outside
  its window, so at t = 0 and t = 8.4 all six are at scale 0 and the loop closes) and place it at
  `W(0.28 + 0.02 * i - 0.06 * f, 0.54 + 0.02 * i + 0.44 * f, 0.28 + 0.02 * f)`: it pops out over the soundhole,
  floats up 0.44 u and drifts 0.06 u **toward the kanji** (never into her body, which starts at x 0.415) while it
  shrinks away.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at (0.60, 0, 0.20), facing the learner; her arm is 0.28, both hand targets are within it (0.24 and 0.20 from her shoulders, checked) |
| the guitar | `guitar` — the object `OBJECTS['guitar'](u)`, real size (0.55 × 0.21 × 0.06, 1.03 m long) | centre at (0.44, 0.50, 0.25), rolled 35° about z: the body end at (0.22, 0.34), the neck end at (0.66, 0.66); the soundhole at (0.33, 0.43, 0.28), the neck grip point at (0.55, 0.58, 0.28) |
| the notes | `n1` … `n6` (`NOTE(u, 0.9)` tinted `#ffd030`) | pop at (0.28 + 0.02 i, 0.54 + 0.02 i, 0.28) at 1.55 / 2.35 / 3.15 / 3.95 / 4.75 / 5.55 s, rise 0.44 u and drift −x 0.06 over 2.0 s, each gone 2.0 s after it pops (the last at 7.55) |

## Timing (loop 8.4 s; nothing moves while the strokes draw)

The loop is 8.4 s because her Idle clip is 4.2 s: 8.4 is exactly two Idle cycles, so the clip pose at the loop's end
matches its start (loop 8 snapped the hands at the wrap in the checked layout).

- 0.0 to 1.05: **rest**: she stands holding the guitar, left hand on the neck from the first frame, right hand
  easing over the soundhole by 0.5 s, looking down at it, breathing and shifting weight (alive). No note is out.
- **the sweeps**: six of them, every 0.8 s: down at 1.05, 1.85, 2.65, 3.45, 4.25, 5.05 (each 0.3 s down 0.07 u, then
  0.3 s back up). Her body sways with alive; her head follows her hands.
- **the notes** pop 0.2 s after each sweep lands: at 1.55, 2.35, 3.15, 3.95, 4.75, 5.55 s. Each floats up 0.44 u
  over 2.0 s and shrinks away: `n1` gone by 3.55 … `n6` gone by 7.55.
- 7.6 to 7.75: her right hand drops back to her side (the left hand never leaves the neck).
- 7.75 to 8.4: **rest**: standing with the guitar, no notes out — every note is at scale 0 at t = 0 and t = 8.4, the
  right hand is back in the clip pose, the clip phase matches, so the loop ends exactly where it started.

## Goals and checks

- After every change: `check_goals` with card w1419370, goals `plans/qwen/qplans/148-hiku/goals.json`, loop 8.4.
- The left-hand touch goal runs 0.6 to 7.2 (the hand is on the neck the whole loop); the sweep goals measure the
  right hand's down-and-back strokes over their full down phase (1.05-1.45, 1.85-2.25); the still goal is her left
  hand on the neck between the sweeps (its turn tolerance is 30°: the wrist reorients as her body breathes).
- If "her left hand holds the guitar's neck" FAILs, `measure` (`what: "gal2 left hand,guitar"`) at the failing moment
  and move the hand point out to the neck's front surface (+z), never inside the neck.
- If a note faults with her body (PASSES INTO near FistL or the shoulder), keep every note at x ≤ 0.40: her body
  starts at x 0.415 (checked width 0.37 at x 0.60).
- The fault line "gal2: 81-87% visible, 16% behind the guitar" is **meant**: the guitar crosses in front of her
  torso as she plays (the plan's `visible` goal for her is 80, and she reads clearly: head, arms and legs show).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-play-strings$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1419370 --goals plans/qwen/qplans/148-hiku/goals.json --loop 8.4 --times 0.5,1.4,3.0,5.0,7.0
  --out plans/qwen/renders/148-hiku`, then `node scripts/orbit.mjs w1419370 --times 1.4,3.0,5.0 --out
  plans/qwen/renders/148-hiku.jpg`. Ask yourself: would a child see a woman playing a guitar and hear the notes?

## Lint notes

- visible: the guitar crosses in front of the woman's torso while she plays — that is what a guitar player looks
  like from the front; her `visible` goal is 80 (not 85) and the fault line it leaves in the inspection is meant.
- still: the left hand's wrist turns up to ~20° as her body breathes around the fixed point (its position never
  drifts, 0u); the goal's `maxTurn` is 30 for that.

## Commit

`弾く: a woman strums a guitar and golden notes float up with every sweep (plan 148)`, then the report as the README
says.