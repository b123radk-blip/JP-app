# Plan 058: 眼鏡 "glasses; eyeglasses" (card w1577670), scene `q-glasses`

Card: w1577670
Model: basalt
Reviewer: local
Inspect: --loop 9
Verb: wear-face
Skills: wear-on-head-or-face, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat, fix-a-failing-goal
Commit: `Qwen plans 眼鏡 (task 058)`

**The idea a child should get:** the writing wobbles and he cannot read it — an old man puts his round glasses on,
and the moment the rims settle over his eyes the writing goes still: glasses are for seeing clearly. What is on
screen *is* the meaning: two rims over his eyes, the temples back to his ears, his eyes showing through.

## Code

- `src/effects/vignettes/q-glasses.js` is a stub: replace it with the scene `q-glasses`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js` imports it).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-glasses': VM(pdc('grandpa') + 4, ..., ['grandpa'])`). Keep the
  cost and the model; set the description to the beats below, e.g. "an old man squints at the wobbly kanji, lifts his
  round glasses up with one hand and puts them on with both (the rims right over his eyes, the temples back to his
  ears); the writing goes still and he reads it; then he takes them off again, a sparkle catches the rim, and the
  writing wobbles".
- The card `content/cards/w1577670.json`: set its vignette to `{ "type": "q-glasses" }` (keep material `ivory`,
  reveal `draw`, backdrop `sky:day`; no recipe motion — the scene moves the glyph itself).
- Examples: `src/effects/vignettes/q-try-hats.js` (a worn thing placed from the head's measured shape),
  `src/effects/vignettes/q-pour.js` (`grip`). Read the skills in the `Skills:` line before building.

Imports: `actor` from `./model-kit.js`; `acts`, `bump`, `between` from `./timeline.js`; `clamp01`, `smooth` from
`../pieces/util.js`; `burst` from `../pieces/kit-things.js`; `pop`, `ADULT` from `./q-common.js`; `G`, `merge`,
`mesh`, `solid` from `../pieces/shape-kit.js`.

## The people and the glasses (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| grandpa | `grandpa` at `ADULT` height: `actor('grandpa', ADULT * u)` | feet at x 0.68, z 0.05, facing the learner; `Idle` the whole loop |
| the glasses | `glasses` (`glasses.name = 'glasses'`), dark #30343c rims, one group | low in his left hand at A = (0.74, 0.40, 0.13), then on his face; below |

- **Build the glasses exactly as the layout's `make`** (copy it from `plans/qwen/qplans/058-megane/layout.json`):
  two rim rings (`rimL` at +0.086u, `rimR` at −0.086u: torus radius `R = 0.064 * u`, tube `r = 0.018 * u`), a thin
  transparent lens disc in each (`lensL`, `lensR`: `G.cyl((R − r) * u, (R − r) * u, 0.02 * u, ±c * u, 0, 0, π/2, …)`,
  `solid(0xbcd4e6, 0.12, { transparent: true, opacity: 0.04, depthWrite: false })`), a bridge (0.05u wide), two
  temples (`templeL`, `templeR`, 0.12u long running back, −z) and two ear hooks (`hookL`, `hookR`) at the temples'
  ends. Name every part literally — `rimL.name = 'rimL'`, `rimR.name = 'rimR'`, `lensL.name = 'lensL'`,
  `lensR.name = 'lensR'`, `hookL.name = 'hookL'`, `hookR.name = 'hookR'`, and `bridge`, `templeL`, `templeR` — the
  goals and `measure` find them by name, and plan-check's `madeNames` only matches literal `X.name = 'X'`.

  Why these numbers, all measured with `kit-try` on the real ADULT (height 0.9u) at x 0.68, z 0.05, `Idle`:
  - **The eyes.** His worn eye band sits at world y 0.635; the two eye centres are at world x ≈ 0.61 and 0.735 (the
    middle between them, x 0.672, is the glasses' worn x), each eye about 0.025u wide. The rim centres at ±0.086u
    from x 0.672 (so 0.586 and 0.758) put each eye **inside** its rim's hole — hole radius `R − r` = 0.046u, the eye
    only ~0.023u off the hole's centre — so the 0.018u wire never crosses an eye and the eyes keep their own pixels
    (the `sees` goal measured 71%, it wants ≥ 60).
  - **The wire is 0.018u — never thinner.** A 0.014u wire measured only 4% `big` against the kanji (the goal wants
    ≥ 5) and, being too thin, let the rims' boxes miss grandpa's box mid-lift, which inspect then read as FLOATS
    ABOVE. At 0.018u the rims measure 6% `big` and stay seated on him.
  - **The lens discs are nearly invisible (opacity 0.04)** so they do not dim the eyes, but they are real rows for
    the `apart` goal: the two discs at ±0.086u measure 1.6 picture-% apart (the goal wants ≥ 0.5), two lenses, never
    one blob. They also add a few pixels to `big`.
  - **The two rim boxes' inner edges nearly meet** at the bridge (the rims are the narrowest spacing whose rings do
    not cross: 2c must exceed 2(R + r) = 0.164u).

  ```js
  const g = new THREE.Group(); g.name = 'glasses';
  const c = 0.086, R = 0.064, r = 0.018, tl = 0.12, dark = solid(0x30343c);
  const glass = solid(0xbcd4e6, 0.12, { transparent: true, opacity: 0.04, depthWrite: false });
  const rimL = mesh(G.torus(R * u, r * u, Math.PI * 2, c * u, 0, 0), dark); rimL.name = 'rimL'; g.add(rimL);
  const rimR = mesh(G.torus(R * u, r * u, Math.PI * 2, -c * u, 0, 0), dark); rimR.name = 'rimR'; g.add(rimR);
  const lensL = mesh(G.cyl((R - r) * u, (R - r) * u, 0.02 * u, c * u, 0, 0, Math.PI / 2, 0, 0, 24), glass); lensL.name = 'lensL'; g.add(lensL);
  const lensR = mesh(G.cyl((R - r) * u, (R - r) * u, 0.02 * u, -c * u, 0, 0, Math.PI / 2, 0, 0, 24), glass); lensR.name = 'lensR'; g.add(lensR);
  const bridge = mesh(G.box(0.05 * u, r * 1.6 * u, r * 1.6 * u, 0, R * 0.45 * u, 0), dark); bridge.name = 'bridge'; g.add(bridge);
  const templeL = mesh(G.cyl(r * u, r * u, tl * u, (c + R) * u, 0, -tl / 2 * u, Math.PI / 2), dark); templeL.name = 'templeL'; g.add(templeL);
  const templeR = mesh(G.cyl(r * u, r * u, tl * u, -(c + R) * u, 0, -tl / 2 * u, Math.PI / 2), dark); templeR.name = 'templeR'; g.add(templeR);
  const hookL = mesh(G.box(r * 1.6 * u, r * 3 * u, r * 2 * u, (c + R) * u, r * 0.6 * u, -(tl + r) * u), dark); hookL.name = 'hookL'; g.add(hookL);
  const hookR = mesh(G.box(r * 1.6 * u, r * 3 * u, r * 2 * u, -(c + R) * u, r * 0.6 * u, -(tl + r) * u), dark); hookR.name = 'hookR'; g.add(hookR);
  ```

- **The worn place comes from the kit, never by hand** (skill `wear-on-head-or-face`): every frame, after
  `who.pose('Idle', t)` and any head move, `who.onEyes(glasses, group, { out: 0.012 })`. Its pivot is the middle
  between the rims; the glasses turn with the head. Call it in that order — before a head move they would stay where
  the head was. The layout's worn key (0.672, 0.635, 0.13) is only the blockout's approximation of that place.
- **Held low at A = (0.74, 0.40, 0.13):** the left hand rests on the left hook, the glasses in front of his chest, a
  little toward the learner, so the whole glasses stay within his silhouette (inspect reads them as held, not
  floating). Held at chest height (y 0.40, not waist) so the right hook stays clear of his right hand when that hand
  rests at his side after letting go — at y 0.30 the right fist overlapped `hookR` (a PASSES INTO fault).
- His eyes must show through the rims (the `sees` goal wants 60%+): if the built scene measures under it, move the
  rim centres `c` a touch wider or the rims a touch larger `R` — keep the two rings apart (the `apart` goal) and the
  wire at 0.018u. The lens discs stay at opacity ≤ 0.05 (above that the id-buffer draws them over grandpa and the
  `visible` goal reads him as hidden).

## Timing (loop 9 s; nothing moves while the strokes draw — `acts(ctx, t, loop)` gives `v`)

- **0–1:** `Idle`. He holds the glasses low in his left hand and squints at the writing. The kanji wobbles:
  `stage.glyph.rotation.z = 0.05 * Math.sin(2 * Math.PI * v / 1.5) * (1 - worn)` — six whole cycles per loop, so it
  is 0 at both ends of the loop.
- **1–2.6: the lift.** With the left hand the glasses rise from A to his face: `k = smooth(between(v, 1, 2.6))`,
  position lerped from A to the place `onEyes` gives this frame, so at 2.6 they are exactly on his face and no frame
  jumps. The wobble fades as they near it.
- **2.4:** the right hand starts to the right hook (it arrives at 2.8; the layout's reach eases in over 0.4 s).
- **2.6–4.9:** worn. `onEyes` every frame; the glasses are still (the `still` goal); both hands rest on the hooks.
- **4.9–5.3:** the left hand lets go and drops to his side. The right hand stays on the right hook — steadying them
  while he reads.
- **5.4–6.6:** he reads: his eyes show through the rims (the `sees` goal), the glasses big and still, the writing
  still. Keep his head still in this window — `onEyes` follows the head, so any turn or nod here moves the glasses.
- **6.6–7.0:** the left hand comes back to the left hook (it arrives at 7.0).
- **6.9–7.4:** a small white sparkle pops at the top outer edge of the viewer-left rim (`rimR`) as the light catches
  them on the way off: `burst(u, { s: 0.035, n: 6, color: 0xffffff })` (it carries `flies` itself), added to the
  glasses group, shown with `pop(mesh, bump(v, 6.9, 0.5), -0.107 * u, 0.035 * u, 0.01 * u)` — the rim's local top
  outer corner. Nothing else moves in this beat.
- **7.0: the right hand lets go** of the right hook exactly as the glasses start to come off.
- **7.0–8.6: off again.** The left hand (back on the hook at 7.0) carries the glasses down to A alone:
  `k = smooth(between(v, 7.0, 8.6))`, position lerped from the `onEyes` place to A; the right hand is back at his
  side. (The right hand must be off `hookR` before the glasses reach A, or the returning fist clips the hook — the
  layout's right-hand window is 2.4–7 for this reason.)
- **8.6–9:** `Idle`, the glasses low in the left hand, the writing wobbling again: the loop ends where it started.

The wobble envelope, every frame: `const worn = smooth(clamp01((v - 2.4) / 0.4)) * (1 - smooth(clamp01((v - 6.8) / 0.4)));`
— 0 while they are low, 1 while worn, back to 0 by 7.2 as they come off.

## Kit calls (the same seconds and positions as the layout)

Every frame, in this order:

1. `who.pose('Idle', t)` — always first.
2. The glyph wobble above (`stage.glyph.rotation.z`; the recipe's motion stays none).
3. The glasses' place: `who.onEyes(glasses, group, { out: 0.012 })` while worn (2.6–7.0); before and after, call it
   too (it is a pure function of the still Idle head) and then lerp the position between A and that place with the
   `k` above. Use `B.maxX` / `B.minY` for the world origin like the cheatsheet.
4. The hands (skill `hold-a-prop`): the hook rests against the palm, never inside the fist. The windows match the
   layout's hand keys — left `hookL` on [0, 4.9] and [6.6, 9], right `hookR` on [2.4, 7].
   - left: `who.grip('L', hookLW, towardL, 0.02 * u, kL)` — `hookLW` is the `hookL` mesh's **live** world position
     every frame (its `matrixWorld`; the thing moves, so the grip point moves with it, never a fixed point),
     `towardL` the unit vector from his hand to the hook, about `(-1, 0, -0.4)` normalised (the palm faces the hook
     from outside and a little behind), and `kL = clamp01(1 - ramp(4.9, 5.3) + ramp(6.6, 7.0))` with
     `ramp = (a, b) => smooth(between(v, a, b))` — holding from the loop's start (k 1 at t 0, as the blockout's reach
     is), off 4.9–5.3, back on 6.6–7.0, holding to the end.
   - right: `who.grip('R', hookRW, towardR, 0.02 * u, kR)` — the same with the `hookR` mesh's live position,
     `towardR` about `(1, 0, -0.4)` normalised, and `kR = ramp(2.4, 2.8) * (1 - ramp(6.6, 7.0))` — on from 2.8,
     holding through the reading, off 6.6–7.0 (gone by 7.0, before the glasses come down).
   - Do not use `hold` for these: the glasses' place is scripted (or `onEyes`); the hands only rest on the hooks.
5. The sparkle of 6.9–7.4 as above.

## Goals and checks

The goals are `plans/qwen/qplans/058-megane/goals.json`: the `wear-face` template's six goals with these names and
beats (`sees` "grandpa eyes" 60 at 5.4–6.6, `apart` on `lensL`/`lensR` ≥ 0.5 at 5.4–6.6, `touches` of his right hand
on `hookR` within 0.02 at 2.8–5, `moves` "glasses" up ≥ 0.15 at 1–2.6, `still` "glasses" ≤ 0.03 at 5.4–6.6, `big`
"glasses" ≥ 5 at 5.4–6.6), plus `visible` on grandpa (78) and the kanji (95). The layout is
`plans/qwen/qplans/058-megane/layout.json`, already checked on the real models — **plan-check: 12 of 12 goals PASS,
no snaps, the loop closes**.

- After every change: `check_goals` with card w1577670, goals `plans/qwen/qplans/058-megane/goals.json`, loop 9.
- `sees`, `apart` and `touches` are seat goals: on a FAIL read skill `read-from-the-seat`, `measure` the two things
  it names at the failing moment (`what: "grandpa eyes,glasses"`, `"hookR:grandpa right hand"`) and fix the numbers
  — the rim centres `c`, the radius `R`, `out`, the grip radius or `toward` — not by pictures.
- `still` at 5.4–6.6: no head moves while worn (Idle only in that window); `onEyes` follows the head.
- When every goal passes: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-glasses$"`. Then one full inspect run and look at it, above all
  `held.jpg` (the glasses close up: the palms on the hooks, the rims on the face), and an orbit render. Ask
  yourself: would a child see the glasses go on, the eyes show through, and the wobbly writing go still?

### Two blockout faults plan-check still lists, and why the built scene will not have them

- **`rimL`/`rimR` SUNK INTO `lensL`/`lensR` (t+2–2.5, t+6.25–6.5).** The blockout carries each lens as a thin disc
  concentric with its rim ring; inspect's support scan drops a ray down from each mesh's middle to find what it rests
  on, and while the glasses are in the air (the lift) the ray from the rim begins *inside* the lens, so it reports the
  rim "sunk into" the lens. It is an artifact of two concentric primitives in the rough layout, not a visual defect.
  In the built scene, seat each lens in its rim's channel as one fitted frame-and-lens piece (the lens edge captured
  by the rim, the wire in front of it), so no separate disc sits inside a ring's box for the scan to pair.
- **grandpa PASSES INTO `rimL`, 5 skin points near the Head (t+3.5–5, worst t+3.75).** The blockout's rim is a plain
  torus at eye height; during the Idle head-sway grandpa's cheek comes within the wire's box and five skin points —
  just over inspect's four-point reporting threshold — register inside it (the wire is only 0.018u thick, so this is a
  graze, not a penetration). It is right at the threshold and cannot be cleared by moving the glasses: pushing the
  rims forward enough to miss the cheek (worn z above ~0.135) makes their boxes miss grandpa's box mid-loop (FLOATS
  ABOVE), and thinning the wire to miss the cheek drops `big` under 5. In the built scene, seat the frame on the nose
  bridge with the lenses a couple of centimetres in front of the eyes and the temples hinged back to the ears, which
  holds the rims in front of and clear of the cheeks.

## Commit

`Qwen plans 眼鏡 (task 058)` for the plan, the goals and the layout, then the short report
`plans/qwen/done/058-plan-megane.md` (the idea in one sentence, why a child gets it, what could still look
unnatural, the last plan-check Goals line), committed too.