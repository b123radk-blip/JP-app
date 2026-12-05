# Report: 035-kagi-key-qwen4-tools

Blind rerun of plan 022 as 035 (tag "tools"). Built from the plan alone: no earlier scene version, report, loop record,
log or render of this card was read. Every goal PASSes and the whole-loop list has two lines left, both about the lock
and both consequences of the plan's own design (explained under Inspection).

## What I changed

- **`src/effects/vignettes/q-key-door.js`** (115 lines, the stub replaced): the scene `q-key-door`, exported as
  `SCENES`, with the beat-by-beat comment the plan asks for at the top of the file.
  - The door assembly: a `hinge` group (turned −π/4, at the door's right edge) holding a `leaf` group with the door
    (`door`, 0.42 × 0.85 × 0.04 with its knob) and the lock (`lock`, a dark disc on the door's front face); the hinge
    group goes into the scene **before** the static group, so the first thing whose name says "door" is the leaf that
    swings and not the frame (`door frame` stays still). The static group holds the `wall` (four boxes round a hole
    exactly the opening's size), the `door frame` and the `room light` 0.06u behind the wall.
  - The key (`gold key`): one `solidProp` whose **origin is the blade's tip** (a `G.torus` bow, a 0.12u blade and two
    teeth), so it is placed by its tip and turned about the blade axis with a quaternion built from the door's back
    direction. The hand grips the **top of the bow's ring** every frame (`grip('L', …, 0.012u, 1, { out: 0.6, down: 0.6 })`,
    the palm against the ring's flat side, `toward` from the hand to the bow), so the fist rests on the ring and never
    inside it, and turns with the key.
  - Beats (`timeline`): `align` 1.0–1.45 (the key lines up in front of the lock), `insert` 1.45–1.85 (the last 0.1u
    along the door's back direction, the tip 0.01u inside the face), `turn` 1.85–2.3 (a quarter turn about the blade,
    back again while the hand lowers), `pull` 2.3–2.6 (straight back out, the door still shut), `lower` 2.6–3.6 (the
    hand to (0.70, 0.40, 0.12) as the door swings), `raise` 6.4–7.2 (the key back up, so the loop ends where it
    started). The door: `leaf.rotation.y = -OPEN * inOut(v, 2.6, 1.0, 5.4, 1.0)` — open 3.6–5.4, shut 5.4–6.4 as the
    plan's timing says. The glint (a white `burst` at the bow) and the click (a yellow `burst` at the lock) are
    `bump`s at 0.4 and 2.3. He nods and turns his head to the open door 3.6–5.4.
- **`src/effects/vcat-qw.js`**: the cost only — `VM(pdc('guy3') + 8, …)`, description and models kept. The built scene
  is 18 draw calls (the man's 10 plus wall, frame, room light, door, lock, key and the two bursts).

### Rounds (`check_goals` with the plan's goals file, loop 8, after each change set)

1. First build from the plan (stub replaced, everything named and placed as the plan says): **10 of 14 PASS**.
2. Structural rework — the `hinge`/`leaf` split (so "door" is the leaf), the wall moved behind the door's plane and the
   frame made proud of it (neither box contains the swinging leaf any more), the man from 0.56u to 0.46u: **12 of 14**.
3. The wall's right-hand panel widened 0.45u → 0.62u: the goals stayed **12 of 14** (that change removed a fault, not a
   goal — see below).
4. The man from 0.46u to 0.36u, and the lock moved to where the blade actually goes (leaf-local −0.36u, y 0.44u, with
   the key's `clock` point following it): **14 of 14 PASS**, goals 10 of 10, snaps none.

## Where I left the plan, and why

Two numbers differ from the plan. Both were forced by a measured failure, and both were checked both ways with
`try_value` (the plan's number put back, then my number again):

1. **The man's feet: x 0.36u instead of the plan's 0.56u** (still z 0.02, `rotation.y = 0.6`, `ADULT * u`). With him
   at 0.56u two goals FAIL, measured:
   - `the key shows big` — **0% as big as the kanji at every moment** (needs ≥ 1): his own body and arm stand between
     the seat and the key, which the plan puts at (0.72, 0.45, 0.12), inside his box.
   - `nothing passes through him` — **FAIL at t+3.5**: `model guy3 PASSES INTO mesh gold key: 5 skin points inside it,
     near the bones FistL` (his lowered fist ends up inside the key).
   At 0.36u both PASS (the key 2% and visible, nothing passes into it). 0.46u was not enough.
2. **The wall's right-hand panel: 0.62u wide at x 0.31u instead of the plan's 0.45u at x 0.225u** (the other three
   wall boxes are as the plan says). At 0.45u the whole-loop scan lists
   `mesh wall SUNK INTO mesh door (gap -0.85u)` from t+3.5 to t+5.5: once the leaf swings open it stands under the
   wall's own bottom-middle, so the support ray hits the leaf's top. Widening the panel moves the wall's merged box's
   middle clear of the swung leaf and the fault goes. The goals are 14 of 14 either way; I kept 0.62u so the
   whole-loop list stays clean. The wall still hides everything behind the door that is not seen through the opening.

Everything else is the plan's: the door turned −π/4 with its middle at (0.95, −0.1), the 0.42 × 0.85 opening, the
knob 0.06 in from the left edge at y 0.5, the lock 0.06 in from the left edge at y 0.44, the room light 0.06 behind
the wall, the key's sizes, the man's clip and turn, and the whole timing list.

One note on the plan's own text: its inspect line says `--out plans/qwen/renders/031-kagi-key-qwen4-high`, which is
the *earlier* run's folder (it exists and holds that run's pictures). The README's rule is the plan's name, so the
renders are in `plans/qwen/renders/035-kagi-key-qwen4-tools` (`.jpg` for the orbit sheet) and nothing of the earlier
run was touched.

## Checks

`node --check src/effects/vignettes/q-key-door.js` and `node --check src/effects/vcat-qw.js`: printed nothing.

`npm test`, last lines:

    ℹ tests 72
    ℹ pass 71
    ℹ fail 0
    ℹ cancelled 0
    ℹ skipped 1
    ℹ duration_ms 707.6867
    content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
    deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
      0 pair(s) at or above 0.72
    recipe check ok

`node scripts/check-piece-costs.mjs vignette "^q-key-door$"`:

    701 recipes, 0 cost mismatches

(the first run said `MISMATCH … built {"drawCalls":18,…} declared {"drawCalls":17,…}`; the catalog now says `+ 8`.)

`motion` (loop 8) — **Snaps: none** ("everything moves smoothly, through the wrap and the strokes finishing"). Beat
timeline against the plan's beats:

    door: t+2.63-3.57: moves right 0.25, away 0.03; turns (about the up axis) 75° | t+5.43-6.37: moves left (toward
          the kanji) 0.25, toward you 0.03; turns (about the up axis) 75°
    lock: t+2.63-3.57 … | t+5.43-6.37 …            (the lock swings with the leaf, as the plan says)
    wall, door frame, room light, guy3: still
    guy3 head: t+3.6-4.37: turns 20° | t+4.77-5.4: turns 20°
    guy3 left hand: t+0.1-3.6: moves down 0.04; rolls 175° | t+4.53-5.33: rolls 34° | t+5.7-7.17: moves up 0.02 …
    gold key: t+1.03-3.57: moves down 0.05

The plan's beats: the key goes in by 1.85 (the key starts moving at 1.03, `align` then `insert`), turns 1.85–2.3 (the
hand rolls with it, 175° of roll over that window), the click at 2.3, the key drawn back 2.3–2.6 (`check_goals`
measures 0.1u of key movement in that window), the door open 2.6–3.6 (measured 2.63–3.57, 75°), the head and nod
3.6–5.4, the door shut 5.4–6.4 (measured 5.43–6.37), idle to 8.0. All within ±0.2 s and the right directions. The
`motion` tool summarises each named thing's *net* movement per segment, so the key's three sub-beats (in, turn, out)
show as one segment; `check_goals`' `moves: gold key [2.25,2.6]` goal confirms the draw-back separately.

`seat` (loop 8) at t+0.5, 2, 3.5 — what the learner sees: the kanji at x 40.9–58.9; the door 92% of the kanji's
height, 1.33 kanji widths to its right and 14.1u·px clear of it; the man 116% of the kanji's height, 2.5 clear; the
`gold key` 14.7% of the kanji's height and **72–76% seen from the seat** (the rest behind his own hand and arm); the
`lock` 79% seen at t+0.5, 52% at t+2 (the key is in it), 0% at t+3.5 (the leaf has swung away behind the frame — the
plan's design); the meaning label sits at y 47.6–53.9 with nothing of the scene under it.

## What I see in the render

`plans/qwen/renders/035-kagi-key-qwen4-tools.jpg` (six angles, t+0.5 and t+1.5):

- **front**: the kanji 鍵, and to its right the man at his closed front door, his left arm out holding the gold key by
  its bow with the blade pointing at the lock. Reads as "a man with a key at a door".
- **right side**: mostly the wall's edge and a yellow strip — the room light seen past the wall from behind it. The
  review camera is behind the wall here; nothing of the scene is broken, and from the seat (t+3.5) the light shows only
  through the doorway.
- **top**: the man's head and shoulders, the door leaf and its knob, the kanji below. No gap under anything.
- **back-left**: the man from behind, the key still in his hand at the door, the wall's edge and the kanji. Nothing
  floats or sinks.
- **front-right**: the man and the key close to the door leaf, the lock visible on its face.
- **low front**: the same read as the front view from below: man, door, key.

The fault left in every view is the lock's (below); `held.jpg` (the key from front, left and right at t+0.5) shows the
fist resting on the **top of the bow's ring** with the ring hanging clear below the fist — the blade, its two teeth and
the white glint all outside the hand, nothing through it.

Would a child see a key opening a door? Yes: at t+0.5–2 a man holds a gold key at a locked door, the blade goes into
the lock, and at t+3.5 the door stands open on a warm lit room (`t3.5-learner.jpg`). The key itself is small on screen
(2% of the kanji's size, the goal's bar is 1%) — a key is small; the story carries the read.

## Inspection

`node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/035-kagi-key-qwen4-tools.json --loop 8 --times
0.5,2.0,3.5 --out plans/qwen/renders/035-kagi-key-qwen4-tools` (report in that folder).

**Goals: 10 of 10 PASS** — the last run's lines:

    PASS he holds the key by its bow at first (t+0 to t+1): 3 moments, e.g. t+0: 0u apart (needs ≤ 0.04)
    PASS his hand stays on the key while it goes in and turns (t+1 to t+2.6): 4 moments, e.g. t+1: 0u apart (needs ≤ 0.04)
    PASS the key's blade is in the lock (t+1.85 to t+2.25): 1 moments, e.g. t+2: 0u apart (needs ≤ 0.01)
    PASS the door swings open (t+3.6 to t+5.4): 3 moments, e.g. t+4: 0.13u apart (needs ≥ 0.06)
    PASS the door is shut at first (t+0 to t+2.5): 6 moments, e.g. t+0: 0u apart (needs ≤ 0.03)
    PASS nothing passes through him (his hand against the key's bow, never through the door): 16 moments, e.g. t+0: nothing passes into it
    PASS the learner sees him: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
    PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
    PASS the key shows big: 16 moments, e.g. t+0: shows 2% as big as the kanji (needs ≥ 1)
    PASS the door shows big (t+0 to t+2.2): 5 moments, e.g. t+0: shows 131% as big as the kanji (needs ≥ 40)

and from `check_goals`, the three motion goals and the seam: **no snaps**, `gold key` moves 0.1u in [2.25, 2.6], the
`door` turns 75° in [2.5, 3.7], and the `door` drifts 0u / 0° while the key turns.

Bodies passing into things: **none**. Hands: his left hand is on the key at every moment (0u to `gold key`), his right
hand hangs by his side; no hand fault. From the seat: `guy3` 100% visible, the kanji 100%.

**POSSIBLE FAULTS, the whole loop every 0.5 s (the only two lines, both the lock):**

    - t+0 to t+1.5, t+2.5 to t+7.5 (worst at t+0): mesh lock (black #101010): FLOATS ABOVE the ground line (bottom of
      the kanji) (gap 0.42u)
    - t+2 (worst at t+2): mesh lock (black #101010): SUNK INTO mesh gold key (yellow #e0b030) (gap -0.03u)

- **`SUNK INTO gold key` at t+2** is what the plan asks for: at that moment the key's blade is in the lock, which is
  exactly the goal `the key's blade is in the lock` (PASS, 0u apart). A key in a lock is inside the lock's box.
- **`FLOATS ABOVE the ground line`** is a limitation of the inspection's support check, not a fault in the scene: it
  casts a ray down from a mesh's bottom-middle and calls it a fault when nothing is under it. The lock is a disc fixed
  to the *front face of a vertical door* at y 0.44u, exactly where the plan puts it ("a small dark disc on the door's
  front face, 0.06 in from the left edge, at y 0.44, on the door so it swings with it"), so there is nothing under it
  but the ground — the same is true of the knob, which is merged into the door and so is never checked on its own. The
  check exempts things worn or held by a person and things marked `flies`, but it has no exemption for a prop fixed to
  another prop. I tried the two positions that could change the verdict and both are worse: with the disc flush in the
  door's face (z 0.02u) the same ray hits the door's top and the fault becomes `SUNK INTO mesh door (gap -0.43u)`; the
  only way to make it say "touches" would be to move the lock off the door, which the plan forbids. It is not marked
  `flies` because it is not meant to fly. `faults.jpg` tiles 1–2 confirm the disc sits on the door's face, not in the
  air.

Nothing else is listed at any moment of the loop: the door, the wall, the frame, the room light, the man and the key
all "touch the ground line" or are "on guy3 (worn or held)", and the two kit bursts (the glint and the click) are not
listed as faults.

## What I could not check from here

No headset. The scene is measured and rendered only: whether the key reads at arm's length in the headset, and whether
the fist really rests on the bow rather than through it when the user sees it moving, are for brad to check.