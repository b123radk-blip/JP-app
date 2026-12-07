> **Build from Qwen's own plan** (planning task 151-plan-tsukareru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 151: 疲れる "to get tired; to tire" (card w1483740), new scene `q-tired`

> **Blind rerun (161-151b-tsukareru-build-basalt-high):** the same plan as 151b-tsukareru-build, to measure the builder kit (tag "high"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1483740
Model: basalt
Reviewer: local
Inspect: --loop 8

Card file: `content/words/w1483740.json` — 疲れる / つかれる / "to get tired; to tire", a godan verb
(`effect.vignette` is already `{"type": "q-tired"}`; the scene module and its catalog line exist as a stub).
The word is spent energy itself: nothing is done to it, a body runs out.

## What it is (one line)

A tired man stops beside the word, bends forward and gasps, sags lower until his head hangs, and
**five blue sweat drops flick off his head** and fall; he straightens up and stands spent.

## Ideas

1. A man stops beside the word, folds forward to pant, sags until his head hangs, and sweat drops flick off his head. Scores: instant 9, story 8, life 9, new 8, sense 9 = 43
2.  [no person] the same slump drawn on a paper sign beside the word, with sweat drops under it. Scores: instant 5, story 5, life 2, new 6, sense 4 = 22
3.  [no person] a potted flower that stands tall, droops lower each loop and perks back at the end. Scores: instant 6, story 6, life 7, new 6, sense 5 = 30
4.  [no person] a battery emblem draining from full to empty beside the word. Scores: instant 4, story 4, life 2, new 7, sense 3 = 20

**Pick: idea 1**

Idea 2 is idea 1 without the body; 3 and 4 are props that have to be *read* as tiredness (a drooping
flower can read as dead, a draining battery as a phone), and neither says the meaning as directly as
a spent body does. Idea 1 was picked because the meaning is a body's state and a bent-over, gasping,
sweating man says it with no decoding at all. Nothing about ideas 2 to 4 is built.

Payoff: 3.55 s: five blue sweat drops flick off his head, arc out toward the word and fall away while he keeps pumping.

## Story (what the learner sees, in order)

| time | beat |
|---|---|
| 0 – 0.9 s | the man stands beside the word, upright, breathing (Idle) |
| 0.9 – 2.6 s | he stops and folds forward over his hips, head out in front, and pants |
| 2.6 – 3.4 s | he sags a little further forward, head hanging |
| 3.4 – 5.6 s | **payoff:** five blue sweat drops flick off his head, arc out toward the word and fall away, shrinking as they go |
| 3.6 – 5.4 s | he keeps pumping: the slouch jolts with each breath, as a body out of breath does |
| 5.6 – 7.2 s | he straightens all the way back up |
| 7.2 – 8 s | quiet rest: he stands, spent, and the loop closes on the opening pose |

The whole action is one slump: forward, lower, drops, back up. No hand ever reaches anything — the
arms hang, because a man who is spent does not use his hands (and see the reach note below).

## Where it happens (the layout block below is the whole picture)

The kanji 疲れる sits centred on the word's own origin; the man stands to its **right**, at
x 0.72, 0.28 toward the learner, turned −60° (three-quarter, facing back toward the word) so his
slouch shows across the picture instead of straight at the camera. He plays on the word itself:
nothing of his covers a stroke.

**Turn, measured:** turned face-on to the learner, a full slump moved his head only 0.13 u forward
while he is 1.04 u tall — straight at the camera, so from the seat it is invisible (the check measured
the head 0.13 u in front of the hips at t+4.6 and the seat picture still read "standing upright").
Turned −60° toward the word the same slump moves his head 0.14 u **sideways**, toward the word, and
0.08 u lower, and the seat picture at t+4.6 shows a tilted, head-down man. The goals therefore
measure the head against the hips in **x** (across the picture), not z.

## Plan for the builder

**Files.** New `src/effects/vignettes/q-tired.js` (the stub already exists; keep it under 300 lines),
catalog entry `'q-tired'` in `src/effects/vignette-catalog.js` (already registered, cost `pdc('guy2')`),
`"vignette": {"type": "q-tired"}` in the card (already set). No new prop, no new object library entry:
`objects.json` is empty on purpose: the only actor is the model `guy2`, which the layout names, and no
prop carries the meaning.

**Verb:** none. Nothing in `plans/qwen/verbs/index.json` fits: nothing here is swept, handed over,
worn, unlocked, eaten or carried — 疲れる is a body running down, so this plan writes its own goals
(the head-over-hips `offset` goals and the drops' `big` goal).

Skills: pose-a-person, animate-beats, read-from-the-seat

**Imports.** `import { acts, timeline, lerp, tremble } from './timeline.js';`,
`import { actor } from './model-kit.js';`, `import { many } from '../pieces/kit-things.js';`,
`import { G } from '../pieces/shape-kit.js';`, `import { between } from './helpers.js';`.

**The beats**, once per frame at the top of `step(t)` (`loop = 8`):

```js
const A = acts(ctx, t, loop), v = A.pre ? -1 : A.v;
const T = timeline(v, { fold: [0.9, 1.7], sag: [2.6, 0.8], up: [5.6, 1.6] });
```

**Kit calls, in this order, every frame** (`a` is `actor('guy2', 1.0 * u)` placed at `W(0.72, 0, 0.28)`,
turned `-60 * Math.PI / 180`):

```js
a.pose('Idle', v);                                       // standing, breathing
a.alive(v, { loop: 8, look: W(0.2, 0.02, 0.58), lookK: lookK(v), seed: 0.3 });  // breath, weight, glance down
a.bow(bowOf(v));                                         // 0 -> 0.5 -> 0.68 -> 0
a.turn('Head', (0.22 + 0.05 * pump(v)) * slump(v));     // his head hangs, and jolts with each breath
```

with these helpers in the same module (every one of them is 0 at v 0 and v 8, so the loop closes):

```js
const bowOf = v => v < 0.9 ? 0
  : v < 2.6 ? 0.5 * T.fold                       // folds forward to pant
  : v < 5.6 ? 0.5 + 0.18 * T.sag                  // sags a little further
  : lerp(0.68, 0, T.up);                          // straightens up by 7.2
const slump = v => between(v, 2.6, 3.4);                              // 0 until the sag, 1 from 3.4 on
const lookK = v => between(v, 1.4, 2.6) * (1 - between(v, 6.6, 7.4));  // he looks down, then up again
const pump  = v => tremble(v, 2.5) * (between(v, 3.6, 4.0) - between(v, 5.0, 5.4));
```

**The drops.** Once at setup:

```js
const drops = many([[G.sphere(0.03 * u, 0, 0, 0, 0.8, 1.5, 0.8), 0x7ad0ff]], 5, 0.9);
drops.name = 'sweat';        // the goals measure a thing named 'sweat'
group.add(drops);
```

and every frame, after the poses (the source follows his head, so it has to come last):

```js
const S = new THREE.Vector3();
a.at('over', S, 0, -0.1, -0.02);                      // the crown: about 0.3 u above the head bone
for (let i = 0; i < 5; i++) {
  const k = between(v, 3.55 + 0.12 * i, 4.7 + 0.12 * i);          // 0 before, 1 when it lands
  const s = k <= 0 || k >= 1 ? 0 : 1 - 0.55 * k;                  // invisible, then shrinking
  drops.set(i, S.x - (0.22 + 0.04 * i) * u * k,
    S.y + 0.12 * u * Math.sin(Math.PI * k) - 0.5 * u * k * k,     // a flick up, then down
    S.z + 0.08 * u * k, s);
}
drops.commit();
```

`kit-try` measured the slumped head bone at **(0.688, 0.590, 0.321)**, so the crown the drops leave
from is about (0.66, 0.89, 0.33) and each one lands near x 0.44 - 0.60, y 0.39, i.e. in the gap
between the word and the man (the man stands 0.72 u right of the kanji's right edge, so nothing
lands on a stroke). The drops must be **blue** (`0x7ad0ff`, the watering-can blue already in
`batch3b.js`), not white: white reads as sparks. Five of them, all born between 3.55 s and 4.03 s,
all gone by 5.2 s, so nothing is in the air when he straightens up.

**Nothing else.** No ground strip (the man's feet rest on the floor line at y 0; a strip prop read as
a stray plank in the seat picture), no props, no particles from the strokes. The recipe under the
vignette stays as the card has it.

**Reach note (measured, `kit-try` on `guy2`).** The kit's arm is 0.28 u and `a.handTo` will not put a
hand on his own knees (0.38 u from the shoulder) or his forehead; every reach I tried came back
"TOO FAR / the fist stops short". So the plan uses no reach at all: the slump is `a.bow` plus
`a.turn('Head', ...)`, the arms hang. Do not add a hand-on-knee or hand-on-forehead gesture — it
cannot be reached and the builder would ship a broken pose. (The kit's head gestures are
`a.turn('Head', ...)`, `a.nod`, `a.shake`; there is no `a.headTip` — the plan uses `a.turn`.)

**Scale.** `actor('guy2', 1.0 * u)` — the man is 1.04 u tall standing (measured), i.e. about the
height of the word's tallest glyph, and he shows 99% of the kanji's height in the seat picture.

## The layout block (what `plan_check` measured)

```json
{ "type": "blockout", "loop": 8, "things": [
  { "model": "guy2", "h": 1.0,
    "keys": [[0, 0.72, 0, 0.28, -60], [8, 0.72, 0, 0.28, -60]],
    "clips": [[0, "Idle"]],
    "bows": [{"k": 0.5, "t": [0.9, 2.6]}, {"k": 0.68, "t": [2.6, 5.6]}, {"k": 0, "t": [5.6, 7.2]}],
    "looks": [{"at": [0.2, 0.02, 0.58], "t": [1.4, 5.6]}] } ] }
```

Measured on the real model with this block (`node scripts/plan-check.mjs w1483740 layout.json --goals goals.json`):

- the man: 0.42 x **1.04** x 0.35 u facing the learner, hips 0.31, chest 0.51, shoulders 0.61, head
  bone 0.71, top 1.04, arm 0.31 (hand reaches up to about 0.93 u); soles 0 to 0 above the ground
- head from hips, upright (t+0.1..0.8): **[-0.01, 0.57, -0.01]**
- head from hips, panting (t+1.8..2.15): **[-0.10, 0.53, 0.07]**
- head from hips, slumped (t+3.05..5.2): **[-0.13, 0.52, 0.08]** — the goal reads "further out in
  front than the pant" as `x` below -0.11 and the head's height below 0.54
- 16 of 16 checkable goals PASS, 3 more only once built (the drops and two picture questions);
  no snaps, the loop ends where it starts; no measured faults at any moment

## Goals (`goals.json`, every number taken from the checks above)

| goal | what it proves |
|---|---|
| `big guy2 >= 15` | the man is a sixth of the kanji's height or more (measured 99%) |
| `visible guy2 >= 85`, `visible kanji >= 95` | neither the man nor the word covers the other (both measured 100%) |
| `clear guy2` | nothing passes through him |
| head-over-hips `x` upright / panting / slumped | he starts straight, folds forward, and sags **further** — the three numbers above |
| head-over-hips `y` upright / panting / slumped | he starts high, bends, and in the slump his head hangs low over his hips |
| `big sweat >= 5` at t 3.8..4.8 | blue drops big enough to see are out in the air beside his head |
| two picture probes at t 2.2 and t 4.6 | the bend reads as spent, not as a bow; the drops read as sweat |

The `t` windows stop at 2.15 s and 5.2 s on purpose: `plan_check`'s bows ease out over 0.4 s inside
their windows (2.6, 5.6), and the last 0.4 s of each is the transition, not the pose.

## Lint notes

- `looks: no looks goal for any actor` — answered: there is one `looks` (t 1.4..5.6) and it is not
  worth a goal; the head's place is measured by the four head-over-hips goals instead.
- Similarity: the only other person scenes in the deck are 上手 / 下手 (hammer) and 押 (shove); this
  scene has no prop, no contact and no motion of the glyph, so it shares nothing with them.
- The catalog line is `src/effects/vcat-qw.js` (`'q-tired'`), which the builder rewrites with the real
  description, models and cost (`VM(pdc('guy2'), …, ['guy2'])`).

## Commit

`疲れる: a worn-out man gasps, sags and sheds sweat drops beside the word (plan 151)`, then the report
as the README says.