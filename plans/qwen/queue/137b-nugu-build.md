> **Build from Qwen's own plan** (planning task 137-plan-nugu.md; the layout's hat path was fixed by Opus, see "Opus fix" below). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `straw-hat` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['straw-hat'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 137: 脱ぐ "to take off; to undress" (card w1416400), new scene `q-take-off`

Card: w1416400
Wait: 137b-nugu-build-obj-straw-hat.md
Model: basalt
Reviewer: local
Inspect: --loop 7

A new word card: 脱ぐ (ぬぐ), "to take off; to undress". This plan is in words, with **goals** in
`plans/qwen/qplans/137-nugu/goals.json`, the checked blockout in `plans/qwen/qplans/137-nugu/layout.json` and the
objects in `plans/qwen/qplans/137-nugu/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a hot day. A man stands at home wearing a big **straw sun hat**. He is hot: his hand
goes up to the brim, **the hat comes off his head** — his head is bare now — and he **fans himself with the hat**,
twice, while it waves in front of his chest. Then he puts the hat back on his head and stands easy again. The thing
everyone cares about is the straw hat **leaving his head into his hand**: that *is* 脱ぐ.

## Ideas

1. A man on a hot day lifts his straw sun hat off his head with one hand and fans himself with it, twice, then puts it
   back on. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A straw sun hat hangs on a hook by the door, a gust of wind takes it off the hook and it lands on the
   floor. Scores: instant 2, story 2, life 1, new 2, sense 1 = 8
3. A woman in a thick jacket at the door pulls it off her shoulders with both hands and holds it out. Scores: instant 3,
   story 3, life 2, new 2, sense 2 = 12

**Pick: idea 1**

Payoff: 1.8 s: the hat has left his head and is tipped up at his left, and his bare head shows; 0.5 s later (2.3 s) the
first fan stroke starts and the fanning carries on to 3.9 s, so the meaning (a thing coming off the body) stays on
screen from 1.4 s to 4.7 s.

Child test, one sentence: what is on screen *is* the meaning — a man's hand takes a straw hat off his head, the hat is in
his hand and he waves it to cool himself, and his head is bare.

Verb: wear-head — the linter reads a straw hat in the scene as this verb, and the last beat really does put it back on:
its five goals are copied into `goals.json` (with this plan's own times) at 2.4 to 6.6 s. The card's meaning is 脱ぐ, so
what the rest of the plan and of the goals is about is the hat **leaving** the head (1.4 to 3.9 s), not going on.

Skills: pose-a-person, hold-a-prop, wear-on-head-or-face, animate-beats, read-from-the-seat

**Why not shoes.** 脱ぐ is most often used with 靴 (the card's own sentence is 靴を脱ぐ), but this kit cannot act it out:
on the real `guy2` at ADULT height the shoulders sit at y 0.55 and the arm reaches 0.28u (the plan-check line: "hand
reaches up to about 0.83"), so a hand on a shoe at foot height (y 0.01) is 0.54u below the shoulder — TOO FAR by 0.26u
even before a bow — and a shoe already on the foot puts the foot inside the prop, which inspect reports as a body
passing through a thing. The hat is the one thing a person really does take off that this arm can reach (the brim's rim
is 0.33u from the shoulder, inside the arm), so the scene shows 脱ぐ on the head. (Opus: shoes would need a seated or
one-knee-up pose in `model-kit.js`, not a scene.)

**Why not the library `sun-hat`.** Its proportions cannot sit on these models. Measured on the blockout: the object's
crown radius is 0.043u at its real size while his head and hair are 0.25u wide, and `wear` seats a hat where the head is
as wide as its rim — so a real-size hat perches on top (fits 2-55%), and at 2.4x real (0.46u across) the head still
sticks out of the crown (fits 66%, the brim at eye level). A hat that fits his head needs its crown at his head's radius,
which for this object is about 3x real: 0.6u across, wider than the man. So the hat is a new object (objects.json),
sized from **his** measured head, at 2x real (a picture-book sun hat), with the brim 1.45x the crown instead of 2.2x.

## Code

- `src/effects/vignettes/q-take-off.js` is a stub: replace it with the scene `q-take-off`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-take-off"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-take-off': VM(...)`): keep the type, list the model (`['guy2']`)
  and set the cost so `check-piece-costs` passes: the man is `pdc('guy2')`, the straw hat is `pdc(2)` (its own budget:
  brim + crown + band), nothing else in the scene is drawn.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT` from `./q-common.js`; `inOut`, `between`,
  `bump` from `./timeline.js`; `THREE` from `three`; `G`, `solidProp` from the shape / rig kit (`../pieces/shape-kit.js`,
  `../pieces/kit-rig.js`).
- **The hat is the object this plan's objects.json describes** (`straw-hat`, 0.38 x 0.15 x 0.38u, origin at the middle of
  the brim's underside), built with kit shapes sized from his measured head, the way `q-try-hats.js` and `q-hat-wind.js`
  build caps:
  `const hu = ADULT * u, r = who.headR(0.14) + 0.012, brim = 1.45 * r, ch = 0.13 * hu;` then
  `solidProp([[G.cyl(r * hu, r * hu, ch, 0, ch / 2, 0), 0xe8c96a], [G.cyl(brim * hu, brim * hu, 0.014 * hu, 0, 0.007 * hu, 0), 0xe8c96a],
  [G.cyl(r * hu * 1.03, r * hu * 1.03, 0.03 * hu, 0, 0.018 * hu, 0), 0x6b4a26]], 0.25)` and `hat.name = 'sun-hat'` (the
  goals and the `fits` goal look for that name). Never resize it afterwards: `fits` measures it on his head as it is.
- **Worn while it is on his head** (0 to 1.4 and 5.0 to 7.0, every frame): `who.wear(hatGroup, group, 0.137)` on a
  helper `THREE.Object3D` added to `group`, then copy the helper's position and quaternion to the hat's group (the way
  `q-hat-wind.js` does it), easing in and out over the ramp between the helper's place and the keyed path below. 0.137 is
  the rim radius in his heights; the blockout measured that seat: the brim's underside at y 0.88 and 100% of the head and
  hair above it inside the hat. Do not pick another number without measuring `fits` again.
- **In his hand while it is off** (1.4 to 4.9): `who.grip('R', hatBrimEdge, toward, r, k)` every frame, where
  `hatBrimEdge` is the hat's **live** position plus 0.19u toward −x (its brim edge on his right side) and `toward` is
  from the hand to the hat (UP and inward while he holds it up, so the palm faces the brim and the forearm stays below
  it); `r = 0.02 * u`, `k = inOut(v, 0.7, 0.4, 5.4, 0.4)`. Then `who.hold(hat, 'R', group, 0.02 * u)` so the hat rests
  against his palm, never inside the fist. The hat's own place is the keyed path below; the grip only turns his arm.
- **Alive:** right after `who.pose('Idle', t)` every frame call `who.alive(v, { loop: 7, seed: 5, glanceK: 0 })`: he
  breathes and shifts his weight all loop. `glanceK: 0` is deliberate — with the eyes wandering, a hat worn on the head
  turns with them and the `still` goal (5.4 to 6.6) fails; he faces the learner the whole loop instead.
- **The lean while he fans:** `who.bow(0.06 * inOut(v, 2.3, 0.4, 3.9, 0.4))`: he leans into the fan strokes and is back
  to 0 by 4.3 (the chest and hips work while the hand moves the hat, the realism effort rule).

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | feet at x 0.50, z 0.10, facing the learner. Measured on the real model: hips y 0.28, chest y 0.46, shoulders y 0.55, head bone y 0.64, top y 0.93; arm 0.28u, so his hand reaches up to about y 0.83 and no further; his head and hair are 0.25 wide and 0.32 deep; his right side is at −x (his resting right hand is at x ≈ 0.34, his left hand at x 0.66) |
| the straw hat | `sun-hat` — the `straw-hat` object of objects.json, 0.38 x 0.15 x 0.38 (2x real, sized from his head), origin at the middle of the brim's underside | on his head (worn) from 0 to 1.4 and 5.0 to 7; in his right hand from 1.4 to 4.9, on the path below |

## Timing (loop 7 s; nothing moves while the strokes draw)

- **0.0 to 0.7 — rest**: `Idle`, the hat worn on his head, he faces the learner and breathes.
- **0.7 to 1.4 — the hand to the brim**: his right hand comes up from his side to the brim's right edge and hooks under
  it. The hand's point is (0.28, 0.77, 0.09) — 0.26u from his shoulder, inside the arm; the grip is on by 1.1 (a reach
  eases in over 0.4 s).
- **1.4 to 1.8 — the hat comes off**: the hat leaves his head up 0.05 and 0.10 toward the kanji and tips 6°: its origin
  (0.50, 0.88, 0.02) → (0.40, 0.93, 0.04), roll −6°. **Payoff at 1.8: the hat is off his head and his bare head shows.**
- **1.8 to 2.3 — down to fanning height**: (0.40, 0.93, 0.04) → out in front of him (0.32, 0.82, 0.38) by 2.05 → (0.26, 0.52, 0.20), never through his face, the tip easing to −5°, his right hand
  under the brim the whole way.
- **2.3 to 3.9 — two fan strokes**, each out and back 0.04u at y 0.52, z 0.20 to 0.21: out to (0.22, 0.52, 0.21) by 2.7,
  back to (0.26, 0.52, 0.20) by 3.1, out to (0.22, 0.52, 0.21) by 3.5, back to (0.26, 0.52, 0.20) by 3.9. His hand
  stays at (0.24, 0.495, 0.21) under the brim (0.02u of skin to the brim: the `touches` goal).
- **3.9 to 4.3 — the hat goes up over his head**: (0.26, 0.52, 0.20) → out to his side in front (0.22, 0.70, 0.36) by 4.05 → (0.36, 0.92, 0.30) by 4.2 → (0.42, 1.00, 0.06). His hand goes back up to the
  brim's edge (0.28, 0.77, 0.09) to meet it — the hand cannot follow the hat above y 0.83 (the arm is 0.28u from a
  shoulder at y 0.55), so it waits under the brim while the hat rises past it.
- **4.3 to 4.7 — it comes down onto the head**: (0.42, 1.00, 0.06) → (0.50, 0.90, 0.03), 0.10u down (the template's
  `moves down` goal).
- **4.7 to 5.4 — it settles**: from 5.0 `wear` seats it and it settles onto its worn place (0.50, 0.88, 0.02) by 5.2,
  where it stays; his hand is still under the brim, touching it (the `touches` and `still` goals).
- **5.4 to 5.9 — the hand lets go**: `k` is 0 by 5.8 and the hand drops to his side at (0.40, 0.30, 0.06).
- **5.9 to 7.0 — rest**: the hat worn and still, he breathes: the loop ends exactly where it started (the hat is worn at
  t = 0 and t = 7, the lean is back to 0 by 4.3, the tip back to 0 by 4.7).

## Goals and checks

- After every change: `check_goals` with card w1416400, goals `plans/qwen/qplans/137-nugu/goals.json`, loop 7.
- The plan-check of this layout (2026-12, loop 7): **20 of 21 goals PASS**, every reach inside the arm (0.26 to 0.29u
  against 0.28u), no snaps, the loop closes, `fits` 100%, `big` 20%, `visible guy2` 98%, `visible kanji` 100%.
- **One goal is known to FAIL in the blockout: `clear` ("nothing passes through the man").** It is the fist and forearm
  against the brim while he holds the hat (11 to 14 skin points at the grab, up to 57 where the brim passes his chin),
  and the blockout cannot judge it: its hat is a coarse stand-in and the built hat's brim is a thin disc the palm rests
  against, not a solid. Four layouts were tried (the hand at the brim's centre, outside its edge, below its rim, lower
  down the fan): each still shows some fist skin inside the hat's surface, because holding a hat *means* the hand is
  against it. Build it, then judge this one by hand: `node scripts/inspect.mjs w1416400 --goals ...` and look at
  `held.jpg` — the fist must rest **against** the brim's edge, never inside the crown. If the built scene really shows
  skin inside the crown, move `hatBrimEdge` out (its 0.19u toward −x is the brim's radius plus a fist's width) rather
  than dropping the goal.
- If `fits` FAILs after the change, `wear`'s rim radius (0.137) or the crown's radius is wrong; measure with
  `measure --what "guy2 head (middle),sun-hat"` and never shrink the head or resize the hat.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-take-off$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1416400 --goals plans/qwen/qplans/137-nugu/goals.json --loop 7 --times 0.6,1.8,2.6,3.4,4.9
  --out plans/qwen/renders/137-nugu`, then `node scripts/orbit.mjs w1416400 --times 1.8,2.6,3.4 --out
  plans/qwen/renders/137-nugu.jpg`. Ask yourself: would a child see a thing coming off a body?

## Lint notes

- looks: no `looks` goal, on purpose. His head stays toward the learner all loop (one whole-loop look window, which also
  keeps his glances damped so the worn hat stays still for the `still` goal). He does not chase the hat with his eyes:
  the hat he fans with is 0.26u to his right and 0.26u below his head, so looking at it is a 57° turn down and past this
  neck's range (measured 65° off), and a hat-look window beside the whole-loop one snapped his head 11° in one frame.
- objects: the layout places `"object": "straw-hat"` and draws it from kit shapes (`make`) so the blockout measures the
  hat's real thin brim and crown instead of a 0.38u slab (the slab put his forearm and chin inside the hat at every
  moment); the object task still makes the object to objects.json's size and its own probes check it reads as a hat.
- clear: see "Goals and checks" — known FAIL in the blockout, judged by hand once built.

## Commit

`脱ぐ: a man lifts his straw hat off his head and fans himself with it (plan 137)`, then the report as the README says.

## Opus fix (2026-12-07)
The planning rounds ended with the hat moving straight through his face (1.8-2.3 and 3.9-4.3). The hat path now goes out in front of him (keys 2.05, 4.05, 4.2 in layout.json; layout.json wins over any number above). plan-check: 21 of 21.
