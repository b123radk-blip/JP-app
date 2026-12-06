> **Build from Qwen's own plan** (planning task 074-plan-toru.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 074: 撮る "to take (a photograph)" (card w1298790), new scene `q-photo2`

Card: w1298790
Model: basalt
Reviewer: local
Inspect: --loop 7

## Ideas

1. **Dad photographs the girl; the flash makes her throw her hands up.** A man stands in profile holding a chunky dark
   camera with both hands. A woman stands a little toward the learner, facing him. He **raises the camera and aims it
   at her**; **the shutter clicks — a white-gold star flash pops at the lens** — and she **throws both hands up in
   delight**, feet planted. He lowers the camera and they stand easy again. *instant 3* (a person holding a
   camera-box-with-a-lens up, a flash popping, the subject's hands flying up: a child reads "taking a photograph"
   with no guessing), *story 3* (raise → aim → **flash** → hands up → lower), *life 3* (her hands fly up at the flash
   and she watches him the whole time, he watches her), *new 1* (a person with a camera is the plain action — the
   marked beat is the flash and the hands-up it causes). **Total 10 — picked.**
2. **No person: a camera on a little tripod photographs a chick.** A tripod-held camera faces a chick posing in front
   of it; the flash pops, the chick does `gesture-positive` and dances. *instant 2* (a tripod reads less surely than
   hands holding a camera, and "the chick dances" is not yet "someone took a photo"), *story 2*, *life 3* (the chick
   reacts), *new 3*. Total 10 — but its instant score is lower and a tripod is another prop to get right, so idea 1
   wins on clarity, which is the point.
3. **No person: a giant kit hand holds the camera over the word and flashes.** *instant 2*, *story 2* (nothing else on
   screen changes), *life 1* (nothing reacts), *new 2*. Total 7 — a hand with no body reads as a bug, and there is
   nobody to be pleased by the photo.

Idea 1 wins: 撮る is an action someone does **to** something, and the only way a child sees "take a photograph" in one
glance is the camera up, the flash, and the subject's reaction to it.

Payoff: 3.6 s: the **flash pops at the lens** and the girl **throws both hands up in delight** at once — the picture
was taken, and she loves it.

**Child test:** what is on screen *is* the meaning — a person holds a camera-box with a lens up at another person, a
star-flash goes off at the lens, and the person being photographed throws both hands up in delight.

No `Verb:` — `plans/qwen/verbs/index.json` has no verb for photographing (sweep, hand-over, wear-face, wear-head,
unlock-open, leap, eat-drink); nothing here is a stroke, a handing over, a wearing or a jump **by** the actor.

Skills: pose-a-person (the two `handTo`/`grip` holds, `a.alive` with one long `look` each — never `a.nod` alone),
hold-a-prop (the palms against the camera's sides, never the fist inside it; `grip`'s `toward` is a world **unit
vector**), animate-beats (the raise, the hold, the flash and the hands-up all back at the t = 0 pose by t = 7, no clip
switch in one frame), read-from-the-seat (the camera must read big; nobody hides behind the other).

## Code

- The scene is `q-photo2`: replace the stub `src/effects/vignettes/q-photo2.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1298790.json` already points at
  `{ "type": "q-photo2" }`). Start the file with a comment describing the scene beat by beat. The rest of the recipe
  (`ivory`, `draw`, `sky:day`) stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-photo2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 33). Write it as
  `VM(pdc('guy') + pdc('gal2') + 2, ...)`: the two people (their models) plus the camera (1 dc, one `solidProp`) and
  the flash (1 dc, the kit `burst`), and the models `['guy', 'gal2']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-photo2$"` says `0 cost mismatches` (set the dc to what the cost
  check wants). The description, for example: `撮る (guy, gal2): a man raises a chunky camera with both hands and aims
  it at a woman beside him; a white-gold star flash pops at the lens and she throws both hands up in delight; he
  lowers the camera and they stand easy again`.
- Imports: `THREE`; `acts`, `inOut`, `between` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT`,
  `pop` from `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from `../pieces/kit-rig.js`; `burst` from
  `../pieces/kit-things.js`. No new helpers (`const D = Math.PI / 180` locally).

## The people and the props (lengths in u: x from the word's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man (the photographer) | `guy`: `actor('guy', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`) | feet at `(0.98, 0, 0.02)`, turned **−73°** (he faces the girl, his left side toward the learner), whole loop; he never walks |
| the girl (the one photographed) | `gal2`: `actor('gal2', ADULT * u)` | feet at `(0.38, 0, 0.22)`, turned **+70°** (she faces him, her face a little toward the learner), whole loop |
| the camera | `camera` (`camera.name = 'camera'`; one `solidProp`, its **origin at its middle**) | dark #30343c body `G.box(0.24, 0.15, 0.085)`, lens `G.cyl(0.04, 0.04, 0.055, 0, 0.015, 0.065, PI/2)` #c8ccd4 sticking out of its **front (+z)**; at `(0.86, 0.40, 0.02)` at rest, turned **−73°** like him (the lens then points at the girl); it rises to y 0.54 at 1.6 and is back at 0.40 by 5.2 |
| the flash | `flash` (`flash.name = 'flash'`; `burst(u, { s: 0.28, color: 0xfff4c0 })`; `burst` is already `flies`) | at `(0.69, 0.56, 0.06)`, just in front of the lens tip; **hidden (pop k 0) except 3.45–4.15** |

- **The camera is built with its lens along +z** (toward the learner at turn 0): with `camera.rotation.y = -73 * D`
  the lens points where the man faces, at the girl. The man's **left hand is on the camera's +x side** (world
  `(0.933, y, 0.192)`), his **right hand on its −x side** (`(0.827, y, -0.152)`), y = the camera's y — the two fists
  at the camera's two sides, 0.18 from its middle (its half-width is 0.12, so the fists clear it by ~0.02).
- **The man's arms are short** (arm 0.27u at `ADULT`; his shoulders sit at y 0.53): every reach below is 0.17–0.26u
  from a shoulder, all marked OK by `plan_check`; **don't move the people or raise the camera above y 0.56** — at
  y 0.66 his head brushed the camera's top corner (round 2 fault, fixed by lowering it).
- Clear ground: only the two people's feet touch the floor — **she never leaves it** (her reaction is her hands,
  never a hop: the fault scan reads any sole over 0.02u above the ground at its 0.25 s samples as FLOATS ABOVE, and
  the watcher fails the plan on that line whatever this plan says); the camera and the flash are in the air on purpose
  (the flash is `flies`; the camera is held — never add a `rests` goal on it).

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.0 | `Idle`: he holds the camera at rest with both hands at its sides, she stands facing him; both start looking at each other (the looks ease in 0.4–0.8) | camera `(0.86, 0.40, 0.02)`, hands `(0.933, 0.40, 0.192)` / `(0.827, 0.40, -0.152)` |
| 1.0 – 1.6 | **the raise**: the camera goes up 0.14 to chest-chin height and he aims it at her; his hands ride it up (grip on the live middle every frame) | camera `(0.86, 0.54, 0.02)` |
| 1.6 – 2.4 | hold, aimed at her (the camera is dead still 1.6–4.6) | — |
| 3.45 – 4.15 | **the flash**: the star pop at the lens — k up 3.45–3.6, full 3.6–3.95, gone by 4.15 | `flash` at `(0.69, 0.56, 0.06)` |
| 3.6 – 4.0 | **the hands-up**: at the flash she throws both hands up in delight — L eases to `(0.45, 0.76, 0.10)`, R to `(0.31, 0.76, 0.34)` over the reach's 0.4 s; held to 5.4, eased out by 5.8; her feet stay planted | her hands up, feet on the ground |
| 4.6 – 5.2 | **the lower**: the camera goes back down 0.14 to rest; his hands ride it down | camera `(0.86, 0.40, 0.02)` |
| 5.2 – 7.0 | `Idle` exactly as at t = 0 (her hands down by 5.8, the looks over by 6.2, the flash hidden), so the loop ends where it began | — |

Rest is 1.0 s at the start and ~1.0 s at the end (both `alive`: breath, weight shift, glances — nobody stands frozen);
the action fills the other 5 s. Nothing is thrown away at the wrap: both stand in their starting poses and turns, the
camera is at rest with both hands on its sides, the flash is hidden.

## Kit calls (the same seconds and numbers as the layout)

```js
const him = actor('guy', ADULT * u), her = actor('gal2', ADULT * u);   // feet (0.98*u, floor, 0.02*u) / (0.38*u, floor, 0.22*u)
him.group.rotation.y = -73 * D;  her.group.rotation.y = 70 * D;        // every frame, whole loop
// camera: one solidProp about its MIDDLE (body 0.24 x 0.15 x 0.085, lens cyl r 0.04 along +z at (0, 0.015, 0.065));
//      camera.name = 'camera';  camera.rotation.y = -73 * D every frame
// flash: const fl = burst(u, { s: 0.28, color: 0xfff4c0 }); fl.name = 'flash';   // burst is already flies
const loop = 7, up = between(v, 1.0, 0.6) * (1 - between(v, 4.6, 0.6));   // 0 at rest, 1 up: the layout's 0.40 -> 0.54
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
  const camY = 0.40 + 0.14 * up;
  camera.position.set(0.86 * u, floor + camY * u, 0.02 * u);            // x and z never move; rotation.y = -73*D
  pop(flash, between(v, 3.45, 0.15) * (1 - between(v, 3.95, 0.2)), 0.69 * u, floor + 0.56 * u, 0.06 * u);
  // the man: pose first, then the look, then both grips on the camera's LIVE middle
  him.pose('Idle', t);
  him.group.position.set(0.98 * u, floor, 0.02 * u);
  him.alive(v, { loop, look: TMP.set(0.38 * u, floor + 0.7 * u, 0.22 * u), lookK: inOut(v, 0.4, 0.4, 5.8, 0.4) });
  const camC = TMP2.set(0.86 * u, floor + camY * u, 0.02 * u);
  him.grip('L', camC, DIR_L, 0.13 * u, 1);                              // DIR_L = (-0.292, 0, -0.956): a UNIT vector, hand -> camera middle
  him.grip('R', camC, DIR_R, 0.13 * u, 1);                              // DIR_R = (0.292, 0, 0.956)
  // the girl: pose, look at him, and the hands-up at the flash
  her.pose('Idle', t);
  her.group.position.set(0.38 * u, floor, 0.22 * u);
  her.alive(v, { loop, look: TMP3.set(0.98 * u, floor + 0.7 * u, 0.02 * u), lookK: inOut(v, 0.4, 0.4, 5.8, 0.4) });
  const kPose = inOut(v, 3.6, 0.4, 5.4, 0.4);   // the hands-up: up 3.6-4.0 with the flash, held, down by 5.8
  her.handTo('L', TMP4.set(0.45 * u, floor + 0.76 * u, 0.10 * u), kPose);
  her.handTo('R', TMP5.set(0.31 * u, floor + 0.76 * u, 0.34 * u), kPose);
}
```

- `TMP…TMP5` are module-level `THREE.Vector3`s (never allocate inside `step`); `DIR_L` / `DIR_R` are module-level unit
  vectors (the camera's local ±x in world at turn −73°: `(cos −73°, 0, −sin −73°)` = `(0.292, 0, 0.956)`).
- **`grip`'s `toward` is a world unit vector from the hand to the thing** (`want = centre − toward·(r + fistHalf)`):
  pass `DIR_L` / `DIR_R` above, never a point. With `r = 0.13 * u` `kit_try` put his fists at `(0.921, 0.497, 0.197)`
  and `(0.836, 0.497, -0.141)` — at the camera's two sides, ~0.03 of skin off its surface, which is what the
  `touches` goals measure (≤ 0.04). His hands are on the camera **the whole loop** (k = 1): the camera moves on its
  own curve and the grips ride its live middle, so nothing is ever held by a hand that is not there.
- The camera's y curve hits the layout's keys exactly (0.40 at 0/1.0, 0.54 at 1.6–4.6, 0.40 at 5.2/7); **the raise
  goal is measured over 1.0–1.6 and the lower over 4.6–5.2**, which are exactly the two halves of `up` — never shift
  them.
- The flash is a kit `pop` of `burst` (already `flies`), never a hand-written fade; it sits in front of the lens tip
  (the tip is at `(0.772, camY + 0.015, 0.047)`) and clear of both people's hands at every moment (the plan_check
  whole-loop scan found nothing inside it).
- She touches nothing else; nothing is worn; the only things off the ground are the camera (held) and the flash
  (flies) — she never leaves the floor.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/074-toru/goals.json`; the checked layout is
  `plans/qwen/qplans/074-toru/layout.json`. `plan_check` gives **23 of 23 PASS, no snaps, no reach TOO FAR**, and the
  whole-loop fault list is **empty** (below). The numbers the goals were taken from:
  - the camera shows **7%** of the kanji (goal ≥ 5) and is **87%** visible (goal ≥ 25 — it drops to ~28% while the
    flash covers it at the payoff, which is why the goal is 25, not 40); he is **94%** visible, she **100%**, the word
    **100%** (goals ≥ 85 / ≥ 95);
  - her left hand rises **0.49u** at the flash (goal ≥ 0.2, measured over 3.6–4.2 — the reach eases her hand up over
    its first 0.4 s, so the window is the ease-in plus a little hold);
  - the flash shows **8%** at t+3.75 (goal ≥ 5);
  - the raise moves the camera **up 0.14u** (goal ≥ 0.12, measured over 1.0–1.6), the lower **down 0.14u** (goal ≥
    0.12, over 4.6–5.2), and the camera is **dead still (0u)** while the flash goes off and she reacts (goal ≤ 0.02, over 1.8–4.5);
  - both his hands **touch** the camera at rest (0.008u from skin to surface), while it is up (0.005–0.016u) and back
    at rest at the end (0.009u) (goals ≤ 0.04); every reach is 0.17–0.26u from a shoulder against his 0.27u arm —
    all OK;
  - `clear: guy`, `clear: gal2` and `clear: camera` pass at all 31 moments: nothing passes into anybody.
- **The whole-loop fault list is empty.** Round 2 had her jump off the ground (two hops, peaks 0.06u / 0.045u); the
  fault scan reads any sole more than 0.02u above the ground line at its 0.25 s samples as FLOATS ABOVE, and the
  watcher fails the plan on that line whatever this plan says — so the reaction is now her **hands** flying up at the
  flash with her feet planted, and there is nothing to flag. Do not bring the hops back.
- **There is no `looks` goal, on purpose.** The looks are required (he watches her from the raise to the lower, she
  watches him) and they are in the **layout**: `"looks": [{ "at": "guy"/"gal2", "t": [0.4, 6.2] }]` — **one** long
  window each; overlapping look windows snapped the head in plan 072. `scripts/lib/goals.mjs` calls a `looks` goal
  unknown and FAILs it, and it is a library file no agent may change, so the watching is checked by the layout, the
  beat timeline and the body rules instead. While building, run
  `node scripts/motion.mjs w1298790 --goals plans/qwen/qplans/074-toru/goals.json --loop 7` and read the `guy head`
  and `gal2 head` lines: each head must be turned toward the other from about t+1 to about t+6, not frozen, not
  snapping.
- **Every hand window starts where the hand has already arrived** (a reach eases in over 0.4 s): the first `touches`
  window starts at 0.4, the up-window at 1.6 (the hand arrives by 1.4), the end-window at 5.4 (the hand is back on
  the camera by 5.0); the `moves` windows are on the camera itself, which the grips carry.
- Rounds that got here (so the builder knows what not to undo): round 1 held the camera at y 0.74 with the fists 0.105
  from its middle — TOO FAR reaches, 25–164 skin points inside the camera and his head through it; round 2 lowered
  and narrowed it and still had 5 head points in at y 0.56 with a viewfinder hump — **the hump is gone and the up
  height is 0.54, not higher**; round 3 replaced the girl's two ground hops (a FLOATS ABOVE fault the watcher fails
  the plan on) with the hands-up reaction at the flash — **her feet never leave the floor**. If `clear: camera` or
  `clear: guy` complains after building, `measure` the two at the
  failing moment (`what: "guy hands,camera"`) and move the fists out along `DIR_L`/`DIR_R` (raise `r` to 0.14 * u),
  never the camera up.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-photo2$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (does the camera read as a camera, and does the flash land on the girl?) and `held.jpg`:
  `node scripts/inspect.mjs w1298790 --goals plans/qwen/qplans/074-toru/goals.json --loop 7 --times 0.5,1.4,2.8,3.8,5.0,6.5 --out plans/qwen/renders/074-toru`.
  Then the orbit render: `node scripts/orbit.mjs w1298790 --times 1.4,2.8,3.8 --out plans/qwen/renders/074-toru.jpg`.
  Ask yourself: would a child see him **take her photograph** — camera up, flash, she throws her hands up?

## Commit

`撮る: a man raises his camera, the flash pops and the girl he photographs throws her hands up in delight (plan 074)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.