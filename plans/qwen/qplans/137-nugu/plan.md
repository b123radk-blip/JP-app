# Plan 137: 脱ぐ "to take off; to undress" (card w1416400), new scene `q-take-off`

Card: w1416400
Model: basalt
Reviewer: local
Inspect: --loop 7

A new word card: 脱ぐ (ぬぐ), "to take off; to undress". This plan is in words, with **goals** in
`plans/qwen/qplans/137-nugu/goals.json`, the checked blockout in `plans/qwen/qplans/137-nugu/layout.json` and the
objects in `plans/qwen/qplans/137-nugu/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a hot day. A man stands at home wearing a **straw sun hat**. He is hot: he puts his
hand up to the brim, **lifts the hat off his head** — his head is bare now — and **fans himself with the hat**, twice,
while he watches it wave. Then he puts the hat back on and stands easy again. The thing everyone cares about is the
straw hat **leaving his head into his hand**: that *is* 脱ぐ.

## Ideas

1. A man on a hot day lifts his straw sun hat off his head with one hand and fans himself with it, twice, then puts it
   back on. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A straw sun hat hangs on a hook by the door, a gust of wind takes it off the hook and it lands on the
   floor. Scores: instant 2, story 2, life 1, new 2, sense 1 = 8
3. A woman in a thick jacket at the door pulls it off her shoulders with both hands and holds it out. Scores: instant 3,
   story 3, life 2, new 2, sense 2 = 12

**Pick: idea 1**

Payoff: 2.1 s: the hat clears his head and his bare head shows; 0.5 s later (2.5 s) the first fan stroke starts and the
fanning carries on to 4.1 s, so the meaning (a thing coming off the body) stays on screen from 1.6 s to 4.9 s.

Child test, one sentence: what is on screen *is* the meaning — a man's hand takes a straw hat off his head, the hat is in
his hand and he waves it to cool himself, and his head is bare.

Verb: wear-head — the linter reads a straw hat in the scene as this verb, and the last beat really does put it back on:
its five goals are copied into `goals.json` (with the plan's own times) at 4.55 to 6.5 s. The card's meaning is 脱ぐ, so
what the rest of the plan and of the goals is about is the hat **leaving** the head (1.6 to 4.1 s), not going on.

Skills: pose-a-person, hold-a-prop, wear-on-head-or-face, animate-beats, read-from-the-seat

**Why not shoes.** 脱ぐ is most often used with 靴 (the card's own sentence is 靴を脱ぐ), but a hand can never reach a shoe
on a foot with this kit, and a plan must be buildable: on the real `guy2` at ADULT height (0.9u) the shoulder sits at
about y 0.58 and the arm (upper arm + forearm) reaches about 0.31u, while his own right foot is at (−0.065, 0.01, 0)
from the group — 0.58u below the shoulder, so a reach to a shoe on the floor is TOO FAR by about 0.27u even before a
bow shortens it, and sitting or raising the leg would need leg poses the clips and the kit do not have. The hat is the
one thing a person really does take off that the hand can reach, so the scene shows 脱ぐ on the head. (Opus: if shoes
must be shown, that needs a new seated / one-knee-up pose in `model-kit.js`, not a scene.)

## Code

- `src/effects/vignettes/q-take-off.js` is a stub: replace it with the scene `q-take-off`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-take-off"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-take-off': VM(...)`): keep the type, list the model (`['guy2']`)
  and set the cost so `check-piece-costs` passes: the man is `pdc('guy2')`, the straw hat is the library object's own
  draw calls (its file builds one merged prop), nothing else in the scene is drawn.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT` from `./q-common.js`; `inOut`, `between`,
  `bump` from `./timeline.js`; `OBJECTS` from `../pieces/objects/index.js`; `THREE` from `three`.
- **The hat is the library object, never your own:** `const hat = OBJECTS['sun-hat'](u); hat.name = 'sun-hat';` once at
  setup, in a `THREE.Group` you move and turn as the beats say (scale 1: its real size, 0.36 m across = 0.191u wide,
  0.069u tall, origin at the bottom middle of the brim). Do not resize it: `fits` measures it on his head as it is.
- **Worn while it is on his head** (0 to 1.6 and 4.9 to 7.0, every frame): `who.wear(hatGroup, group, 0.044)` on a
  helper `THREE.Object3D` added to `group`, then copy the helper's position and quaternion to the hat's group (the way
  `q-hat-wind.js` does it). 0.044 is the hat's crown inner radius (0.040u) in his heights (a height is 0.9u).
- **In his hand while it is off** (1.6 to 4.9): `who.grip('R', hatMiddle, toward, r, k)` every frame with the hat's
  **live** middle (`hatGroup`'s world position plus half its height), palm facing the hat (`toward` points from his hand
  to the hat: DOWN and inward while he fans, so the fist and forearm stay outside the brim), `r = 0.012 * u`, `k` from
  `inOut(v, 1.15, 0.45, 4.55, 0.45)`; then `who.hold(hat, 'R', group, 0.012 * u)` so the hat rests against his palm,
  never inside the fist. The hat's own place is the keyed path below; the grip only turns his arm to meet it.
- **Alive:** right after `who.pose('Idle', t)` every frame call `who.alive(v, { loop: 7, seed: 5, look: hatAt, lookK: inOut(v, 2.4, 0.3, 4.2, 0.3) })`, where `hatAt` is the hat group's world position: he breathes and shifts his weight all loop and he watches the hat he fans with from 2.4 to 4.2 (nobody stands frozen, and the chest and hips work while the hand moves the hat, the realism effort rule).
- **The lean while he fans:** `who.bow(0.10 * inOut(v, 2.5, 0.4, 3.3, 0.4))` and the same for 3.3 to 4.1 (`inOut(v, 3.3, 0.4, 4.1, 0.4)`), 0 back by 4.5: he leans into each stroke of the fan.
- The relief after the hat is off: `who.turn('Head', -0.12 * inOut(v, 1.9, 0.4, 3.0, 0.4))` — about 7° back, well
  inside the 75° neck limit; it is back to 0 by 3.4 s.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | feet at x 0.50, z 0.10, facing the learner. Measured on the real model: head bone y 0.63, chest y 0.45, hips y 0.27, resting hands y 0.27, his right side is at −x (right foot −0.07, resting right hand −0.14 from the group) |
| the straw hat | `sun-hat` — the library object `OBJECTS['sun-hat'](u)`, real size (scale 1, 0.191 × 0.069 × 0.191) | on his head (worn) from 0 to 1.6 and 4.9 to 7; in his right hand from 1.6 to 4.9, on the path below |

## Timing (loop 7 s; nothing moves while the strokes draw)

- **0.0 to 1.0 — rest**: `Idle`, the hat worn on his head, he breathes and looks at the learner.
- **1.0 to 1.6 — the hand to the brim**: his right hand rises from his side to the hat's right brim edge and grips it
  (palm up under the brim, `toward` UP into the hat); the grip is there from 1.4 (a reach eases in over 0.4 s).
- **1.6 to 2.1 — the lift**: the hat leaves his head, goes up and a little to his right: its origin (0.50, 0.66, 0.10)
  at 1.8 → (0.44, 0.74, 0.14) at 2.1; his head tips back 0.12 and his eyes clear the brim. **Payoff at 2.1: the hat is
  off; his bare head shows.**
- **2.1 to 2.5 — down to fanning height**: the hat's origin (0.44, 0.74, 0.14) → (0.38, 0.50, 0.18), in front of his
  chest, his right hand still on it.
- **2.5 to 4.1 — two fan strokes** (each out and back, 0.09u, the hat stays in front of his chest at y 0.50, z 0.18 to
  0.20): out to (0.49, 0.50, 0.20) by 2.9, back to (0.40, 0.50, 0.18) by 3.3, out to (0.49, 0.50, 0.20) by 3.7, back
  to (0.40, 0.50, 0.18) by 4.1. He watches the hat the whole time (its middle is his `look` target, 2.4 to 4.2).
- **4.1 to 4.55 — the hat goes up over his head**: (0.40, 0.50, 0.18) → (0.47, 0.80, 0.14), still in his right hand.
- **4.55 to 4.9 — it comes down onto the head**: (0.47, 0.80, 0.14) → (0.50, 0.70, 0.10), 0.10u down; from 4.9 `wear`
  seats it on his head and it settles to its worn place (0.50, 0.66, 0.10) by 5.3, where it stays.
- **4.9 to 5.9 — the hand lets go**: his right hand stays on the hat while it settles into its worn place (4.9 to 5.3),
  then `k` is 0 by 5.4 and the hand drops to his side by 5.8.
- **5.9 to 6.6 — he settles it**: his right hand comes up to the crown's top and presses it down snug (the palm rests on
  the crown, `toward` DOWN, r 0.012u, k from `inOut(v, 5.9, 0.4, 6.2, 0.4)`); the hat does not move (the `still` goal).
- **6.6 to 7.0 — rest**: the hand is back at his side, `Idle`, the hat worn: the loop ends exactly where it started (the
  hat is worn at t = 0 and t = 7, his head turn is back to 0 by 3.4, his lean is back to 0 by 4.5).

## Goals and checks

- After every change: `check_goals` with card w1416400, goals `plans/qwen/qplans/137-nugu/goals.json`, loop 7.
- The hand goal starts at 1.5 (the grip eases in from 1.15 and is on the brim by 1.6) and runs to 4.9, while the hat is
  off his head and in his hand. The `still` goal (5.3 to 6.5) is the hat seated on his head while he presses it snug.
- If `fits` FAILs, the rim radius is wrong: move `wear`'s `r` (0.044 now) — a smaller `r` seats the hat lower on the
  head, a bigger one perches it higher; never shrink the head and never resize the library object.
- If `clear` (nothing passes through the man) FAILs, the fist is inside the brim: `measure` (`what: "guy2 right hand,
  sun-hat"`) at the failing moment and move the grip point out from the brim's edge (radius + r) or turn the palm.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-take-off$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1416400 --goals plans/qwen/qplans/137-nugu/goals.json --loop 7 --times 0.6,1.6,2.3,3.1,4.6
  --out plans/qwen/renders/137-nugu`, then `node scripts/orbit.mjs w1416400 --times 1.6,2.3,3.1 --out
  plans/qwen/renders/137-nugu.jpg`. Ask yourself: would a child see a thing coming off a body?

## Lint notes

- looks: the only actor is the man himself and there is no watcher in the scene, so the `looks` goal names the thing he
  acts on — the hat he is fanning with (2.6 to 4.0), which is also the reason his eyes follow it.

## Commit

`脱ぐ: a man lifts his straw hat off his head and fans himself with it (plan 137)`, then the report as the README says.