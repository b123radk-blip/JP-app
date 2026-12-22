---
name: plan-a-card
description: Plan a card's scene for a builder (plan.md, goals.json, layout.json) in four checked stages so it builds right the first time. Use whenever the task is to write or fix a plan, not scene code.
---

# Planning a card

A plan is done when a builder who reads only it builds a scene that reads at a glance and passes every goal.
Work in 4 stages. Finish each stage's check before you start the next.
**Save early:** write plan.md, goals.json and layout.json in Stage 1-2 (rough is fine) and improve them after; a run
that times out with no plan.md is lost. **Don't grind:** if one goal still fails after 4 tries of the same kind,
stop tuning it: say in plan.md what fails and why, and go on (a builder or Opus settles it).

## Stage 1: ideas, then story and beats (plan.md)
- **Three ideas first** (a section `## Ideas` in plan.md): three really different ways to show the meaning, and **at
  least one with no person** (an animal, an object or nature doing it: a dog waiting by its empty bowl, a kettle that
  boils, a flower opening); mark that one `[no person]` (plan_lint looks for it). Each idea names who or what
  acts, the cue, and the visible result. Score each 0-3 on: *instant* (a child gets it at a glance), *story* (something changes: a
  start, a turn, a payoff), *life* (someone or something reacts: a jump, a wag, a glance, a smile), *new* (not a person
  standing and doing the plain action), *sense* (every actor does what it would really do, for a reason a child
  knows: an animal acts like that animal, a thing is used for what it is for; 0 = it makes no sense in real life).
  Write the section in exactly this form (plan_lint reads it; any other form, such as one free "score 9", is an ERROR):
  ```
  ## Ideas
  1. <who acts, the cue, the visible result>. Scores: instant N, story N, life N, new N, sense N = total
  2. [no person] <...>. Scores: instant N, story N, life N, new N, sense N = total
  3. <...>. Scores: instant N, story N, life N, new N, sense N = total

  **Pick: idea N**
  ```
  Three numbered lines, nothing else in the list; the pick is the highest total with sense at least 2 (both checked). A fresh judge then scores your three ideas without your scores; if
  it rates another idea 2 or more higher, or your pick low on sense, the plan comes back to you.
- **Settled already?** When the task prompt says the ideas are settled (a fresh model guessed the word from each before you
  started), keep the Ideas section and its `Settled:` line, and plan that idea.
- **Does it say the word?** Run `guess_meaning` (card, plan) on the three ideas before any layout. A fresh model that never
  sees the word says what each one teaches. LOST names what it reads as instead: change what happens, or pick another.
- **One idea, nothing extra:** every person, thing and beat must add to the meaning; cut the rest. The LAST thing that
  happens is what gets remembered, so end on the meaning (a second story after it teaches that second story instead). At most two people (a word about many, such as everyone or a family: four to six real people) and three things that matter.
- **Payoff:** a line `Payoff: <second>: <what happens>`: the moment the meaning lands (the bus finally comes and he
  jumps; the light comes on and the cat blinks). Something reacts to it, 0.15-0.55 s after it, and the result stays on
  screen at least 0.4 s inside the loop.
- **Child test, one sentence:** what is on screen *is* the meaning (glasses on his face, dust onto the pan).
- **Verb:** read `plans/qwen/verbs/index.json`. If the card matches a verb (sweep, hand-over, wear-face, wear-head,
  unlock-open, leap, eat-drink), write `Verb: <verb>` (several: `Verb: a, b`) and plan to meet **every** goal of its
  template. If the scene can't meet one, change the scene.
- **Beat table:** seconds, who does what, where each moving thing is at the end of each beat.
  - Rest at most 1-1.5 s; the action fills the rest of the loop.
  - **Alive:** every person calls `a.alive(v, { loop, look, lookK })` right after `pose()` (breath, weight shift,
    glances; nobody stands frozen 1.5 s: the motion check fails it). Say in the beats what each person LOOKS at
    (the cup going down, the friend, the bus): layout `"looks": [{ "at": "cup", "t": [a, b] }]` and a `looks` goal.
    The point is fixed: the middle of a rubbing or sawing path, not the thing itself (her head would swing along).
    On the phone: layout `"worn": { "by": "gal2", "on": "ear", "side": "R", "t": [[0, 8]] }` on the red `handset` (scale about 2),
    no `hands` entry for that hand; in the code `a.phoneAtEar`.
    Animals too: a tail, an ear, a head that turns toward what happens.
  - **Bodies:** elbows fold one way and necks turn about 75° at most (the motion check measures them): reach in front
    of the body; turn the body toward a thing behind it instead of twisting the arm.
  - Every moved or turned thing is back at its t = 0 place and pose by the loop's end. A thing that cannot come back
    (pushed dust, a diving fish) shrinks to nothing and grows back during the rest.

## Stage 1b: the objects (objects.json)
The things the card depends on (the shoe being polished, the coat being hung, the bus that comes) are made one at a time
by object tasks BEFORE the build, each checked alone and asked about by a model that sees only its picture. Write
`objects.json` beside plan.md (format and rules: the top of `scripts/lib/object-lint.mjs`; plan_lint checks it):
- **Reuse first:** read `src/effects/pieces/objects/library.json`. A thing that is there: `{ "name": "shoe3",
  "library": true, "role": "..." }` (not the `replacedBy` ones). A new object needs a name no file in
  `src/effects/pieces/objects/` has: that file belongs to another card's scene.
- **A new object:** `"library": false`, `what` (what it is and which way it faces: length along x, front toward +z),
  `real` [x, y, z] its real size in metres, `size` [x, y, z] in u = real x 0.53 (an adult, 1.7 m, is 0.9u), `budget` (draw calls), `yaw` (how the scene turns it), `opts` (a state, e.g. `{ "on": 1 }`),
  `mustHave` written in SHAPES, never in words with a second meaning (the object maker is literal: "two hands" became
  human hands on a clock): each part as geometry, colour and place ("hour hand: a thick black bar from the centre to 0.5
  of the radius"; "tea: a flat green disc just below the rim, not above it"),
  `tell` (THE feature that says what it is: it must read at the learner's seat. The learner looks almost level, so
  something on TOP of a low thing (a pattern on a tray) does not show: pick a feature of the outline or the front, or
  have the scene tilt the object), `mustHave` (3-5
  parts a child recognises it by, with colours), `details` (right up close, seen from where a person notices them),
  `probes`: "What is this object?" with 4-6 look-alike choices (what a weak version would look like: a broom -> a
  mop, a rake, a paintbrush) and a yes/no question about the tell (`"kind": "tell"`); a detail's question `"kind":
  "detail"`. Never the card's word or meaning in a question.
- **The key things show:** every object in objects.json that the meaning rests on gets a `big` goal (min 8 or more) and a
  `sees` goal (min 60 or more) in goals.json; people stand beside or behind it, never in front. A place the action only
  happens on (a desk, a bench) gets `"setting": true` instead (plan-lint ERROR key-shows).
- **Only buildable objects:** a new object is plain shapes with numbers (boxes, slabs, discs, cylinders, cones,
  spheres). plan_lint ERRORs on feeling words ("soft", "drooping", "loose", "wrinkles", "realistic") and on a drawn
  creature or scene on an object (a photo of a dog, a picture of the sun): both failed every round (130's cloth read as
  a glove, 133's printed dog as a cat). Pick a story whose things are in the library or are hard shapes.
- **Always** the thing the meaning rests on (the bus that comes, the shower the water falls from, the shoe being
  polished): it is never kit shapes in the layout, however simple it seems (092 drew its shower as five cylinders and
  the shower read as a thin pole). Also what a box would ruin. A stool, a wall, a pebble stay layout
  shapes. People are models, never objects.
- **Real sizes:** every object is shown at its real size beside the people: a library object at `"scale"` = its `k` in
  library.json, a new one at scale 1. A bus is 2.5 times a person, a cup is a hand's size. Another size needs
  `"scaleWhy"` in its objects.json entry, a reason a child's picture book would accept ("the key is the whole story:
  4x") - plan_lint errors without one. Too big for the frame is NOT a reason: stage it. Show the part that matters, full
  size, cut off at the picture's edge (the bus front and its opening door right beside her; the house's doorway).
- **In the layout** place each one with `"object": "<name>"` (`"scale"`, `"opts"` if needed). A new object also gets
  `"box": <its size>` so plan_check can measure it until it is made; size and box agree.

## Stage 2: layout (layout.json), then plan_check
**A settled layout:** when the prompt says a rough scene won, layout.json is that scene and a fresh model already read the word
from it. Keep who stands where, what is biggest and the ending; make it exact, don't restage it.
**What the learner must see** (each of these sank a plan on 2026-12-22):
- The thing the word is about is the biggest or brightest thing, in the middle, unhidden. A small prop with the meaning on it fails:
  雪 fell on one tray by her face and read as "blowing". Weather fills the whole scene:
  layout `{ "weather": "snow", "name": "snow", "at": [0.65, 0, 0], "cover": [1, 4] }` (snow rain leaves petals wind), in the code
  `weather('snow', u, { loop })` from `./kit-weather.js`. Never balls of your own.
- Only animals that read at a glance: shiba, husky, pug, fox, wolf, deer, horse, cow, pig, sheep, llama, elephant, chick, fish,
  whale, dolphin, shark. The `cat` and the birds are static grey shapes: 難しい's cat was taken for a donkey.
- No markers on the ground (rings, pads, arrows), and no object the story works without: みんな stopped on a gold ring nobody needed.
- Each thing has its own side: a phone left, papers right, a child on the free side; nothing in front of a face.
Batch related changes. Run `plan_check` (card, layout, goals) once per batch.
**Do not tune numbers by hand.** As soon as 4 goals or fewer fail, call `nudge` (card, layout, goals): it tries hundreds of
small moves and writes the ones that work into the layout. If it says no small move clears a goal, two goals pull against
each other: change the staging (another side, another height, fewer things) or the goal, then nudge again. Things that show
within 3% of the number asked count as close enough.
Use one-line unique goal labels. Use `"x":[lo,hi]` on offset goals.
Give each key prop matching big and sees windows for at least 0.5 seconds at the payoff.
Use box = size times layout scale. New objects are placeholders until the watcher replays the layout.
On plans with new objects, mark only questions answerable from motion or position alone
`"blockout":true`. Mark details, expressions and effects absent from the layout `"blockout":false`.
Every question is asked again on the finished scene. Fix every FAIL, TOO FAR reach, snap and fault
(PASSES INTO, SUNK INTO, FLOATS ABOVE) before Stage 3.
- **Real shapes:** library objects first (`"object"`). Anything else that goes into, onto or through something (key, fish, broom, cup, glasses, dustpan) is
  `"make": "return solidProp([[G.box(...), color], ...])"`, not a box. Examples: `plans/qwen/layouts/examples/`.
- **Worn things are ready-made:** glasses are `"make": "return spectacles(who('grandpa'))"` (sized from his eyes; parts
  lensL lensR rims hingeL hingeR arms) with `"worn": { "by": "grandpa", "on": "eyes", "t": [[on, off]] }` (list the
  person first). Hats: `"worn": { "by": .., "on": "head", "r": .. }`. Never design glasses by hand or key them onto a face.
  - Keys: `[t, x, y, z, turn, pitch, roll]` in degrees. Roll spins about the thing's own z, so build a key along z.
  - `"pivot": "middle"` for things that pitch about their body (a leaping fish: nose up, then nose down).
  - `"hidden": [[from, to]]` while it is out of sight (scale 0, under the water).
- **Containers** have walls (floor, back, two low sides, a handle), never a flat tile; tops tilt 20° or more to you.
- **Reaches** `{ "side": "R", "to": ..., "t": [a, b] }`: the hand stays at `to` for the window. It eases in over
  0.4 s (from its last reach if that one ends at `a`, else from the clip), and out after `b`. Start a reach 0.4 s
  before the hand must be there. A carried thing: chain reaches end to start, or use `"to": "<its name>"`.
- **Bows** ease in and out over 0.4 s inside their window too.

## Stage 3: goals (goals.json), from the checked layout's numbers
| Requirement | Goal |
|---|---|
| The key thing shows | `{ "big": "<thing>", "min": 8 }` (main thing 15+, never under 5) |
| People and the kanji in view | `{ "visible": "<who>", "min": 85 }`, `{ "visible": "kanji", "min": 95 }` |
| A hand holds a thing | `{ "touches": "<thing>", "by": "<who> right hand", "within": 0.015 }`, never `point ... near` |
| Timing of a hand goal | from the reach's start + 0.4 s to the reach's end |
| No fist inside a thing | `{ "clear": "<who>" }` over the whole loop (no `t`) |
| Over the eyes / on the head | `{ "sees": "<who> eyes", "min": 60 }` / `{ "fits": "<hat>", "on": "<who>", "min": 90 }` |
| It reads without the word | `{ "probe": "<question>", "choices": [..], "answer": "<one of them>", "t": 2 }` (or a strip `[a, b, c]`) |
| Someone watches the action | `{ "looks": "<who>", "at": "<thing>", "t": [a, b], "max": 30 }` |
| A top that must show | `{ "faces": "<thing>", "min": 20 }` |
| Something rests on a surface | `rests` allows 0.02u: start it 0.01u into the surface, keep all bobbing under 0.025u |
**Cause and result:** give the cause one goal and its visible result another (the switch moves AND the lamp lights;
she waves AND a bus drives in). A goal that would still pass with the cause taken away proves nothing: add the result.
**Picture questions** (the builder's scene is shown to a model that sees only the picture, the word hidden, and must
pick your answer twice with the choices reordered): one for the key thing (`"probe": "What is on the wooden stand?",
"choices": ["a shoe", "a box", "a loaf of bread", "a stone"], "answer": "a shoe", "t": 2`) and one for the payoff as a
strip (`"t": [1.5, 3.2, 4.5]`, "What arrives?", "What changes from picture 1 to picture 3?"). Never the word or its
meaning in the question; the wrong choices are what a weak build could really look like (a box for a shoe).
Copy the verb template's goals with your names and beats. Every name a goal uses appears in plan.md as the mesh's
name (`lensL.name = 'lensL'`). Then run `plan_check` again with the goals.

## Stage 4: code notes, kit_try, plan_lint
Write the kit calls into plan.md with the **same seconds and positions** as the layout. Try any call you are unsure of
with `kit_try` (`mark('aim', point)` shows how far a reach falls short; `snap` at a beat change shows what jumps).
- `a.local(x, y, z)` is in the person's own heights (y 0.55 = chest), not u.
- Write points as `L(x, y, z)` for a `.position` and `W(x, y, z)` for a hand or a look, and put `places` (`./helpers.js`)
  in the Imports line: `const { L, W, toWorld } = places(stage, group)`.
- **plan_check does not see a fist, arm or head inside a held thing; the built scene's check does.** Aim every grip at a
  thin part (a handle, a hook), never at the fat of the thing, and keep a raised thing clear of the head.
- `a.hold(prop, side, ...)` is for one hand. A two-hand prop: set its position and turn yourself every frame and
  `a.grip` both hands.
- `a.grip(side, centre, ...)`: pass the prop's live middle every frame, never a fixed point while the prop moves.
- `a.nod(k, t)` can come out ~0: use `a.turn('Head', 0.25 * inOut(v, a, 0.15, b, 0.15))`.
- `burst(u, { s: 0.035 })` is s·u wide; `burst(0.04 * u)` is a speck. No burst over the eyes during a `sees` window.
- `userData.flies` (or `flies()`) skips FLOATS ABOVE only, not PASSES INTO. Put it on drops, puffs and rings on water.
- Several `G.poly` tubes: `mesh(merge([a, b, c]), solid(color))`. Wire 0.011u or thicker.
- Name every helper in plan.md's Imports line with its file (`smooth`, `clamp01` from `../pieces/util.js`).

## Before you commit
`plan_lint` (`node scripts/plan-lint.mjs <plan.md>`): 0 errors. Every warning is fixed, or answered in a section
`## Lint notes` with a line `- <rule>: <why it is fine here>` (an unanswered warning is an error).
`plan_check`: no FAIL, no TOO FAR, no snap, no fault you have not explained. Copy its Goals line into the report.
