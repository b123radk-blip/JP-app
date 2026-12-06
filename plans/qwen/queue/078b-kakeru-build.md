> **Build from Qwen's own plan** (planning task 078-plan-kakeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 078: 掛ける "to hang up; to let hang" (card w1207610), new scene `q-hang-up2`

Card: w1207610
Model: basalt
Reviewer: local
Inspect: --loop 8

## Ideas

1. **The coat on the hook, twice** (a person + a coat + a wall hook): a girl stands beside a wall hook with a blue
   coat on it. She takes the coat off, lifts it to show it, hangs it back — and the coat swings on the hook. Then she
   takes it off again, hangs it again, and it swings itself still. Her eyes follow the coat the whole loop.
   *instant 3* (a coat going ONTO and OFF a hook **is** 掛ける; the sentence on the card is exactly this —
   コートをハンガーに掛ける), *story 3* (take → show → hang → swing: every move causes the next, and the swing is the
   proof it is hung, not dropped), *life 2* (one person: her gaze tracks the coat, her hand releases and returns;
   the swing is the scene's life), *new 2* (hanging a coat is the everyday reading, but the two passes and the
   settling swing are not the stub's). **Total 10 — picked.**
2. **No person: the coat hangs itself** — a blue coat hops off the floor, lands on the wall hook by itself, swings,
   settles, drops off and hops back; the loop begins again. *instant 3* (the coat on the hook swinging reads as
   hung), *story 2* (掛ける is a transitive verb — someone hangs something; a coat that hangs itself loses the
   "let hang" half), *life 2*, *new 2*. Total 9.
3. **No person, pure object: the swaying hanger** — an empty hanger swings on a hook in a draught, slowly, forever;
   a coat drapes over it at the loop's turn. *instant 2* (a swaying empty hanger could be dancing or drying),
   *story 1* (nothing is hung by anyone, nothing changes but the sway), *life 2*, *new 1*. Total 6.

Idea 1 wins: the card's own example sentence (コートをハンガーに掛しておきなさい) is this exact action, so the
scene illustrates the sentence a child will read next, and the swing after each hang is the payoff that makes
"hang" land as a result rather than a movement.

Payoff: 7.6 s: the coat she just hung swings gently on the hook and settles — it is hanging, not falling.

**Child test:** what is on screen *is* the meaning — a girl takes a blue coat off a wall hook, shows it, hangs it
back and it swings on the hook; a child who has never seen 掛ける guesses "hanging the coat up".

`Verb:` none — `plans/qwen/verbs/index.json` has no hang-type verb template; the hangs are plain carries (the hand
takes, moves and returns the coat), covered by the `touches` and `moves` goals below.

Skills: animate-beats (the two identical hang passes offset so the loop closes on the swing at rest, the release
and re-grab windows, the pitch swing decaying to 0 by 7.9), hold-a-prop (the hand grips the coat's left sleeve from
the front — the fist rests against the sleeve's surface, never inside it), read-from-the-seat (the coat must show
≥ 8% of the kanji while hung and while held; the girl must never be covered by the coat).

## Code

- The scene is `q-hang-up2`: replace the stub `src/effects/vignettes/q-hang-up2.js` (it already exports `SCENES`,
  is already registered in `qwen-batch.js`, and the card `content/cards/w1207610.json` already points at
  `{ "type": "q-hang-up2" }`). Start the file with a comment describing the scene beat by beat. The rest of the
  recipe (backdrop `sky:indoor`) stays; the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-hang-up2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 37). Write it as
  `VM(pdc('gal2') + 3, ...)`: the girl (her model) plus the wall slab (1: one box), the hook (1: one merged mesh,
  arm + tip) and the coat (1: one merged mesh, body + two sleeves + collar) — and the model `['gal2']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-hang-up2$"` says `0 cost mismatches`. The description, for
  example: `掛ける (gal2): a girl takes a blue coat off a wall hook, lifts it to show it and hangs it back — the
  coat swings on the hook; she does it once more and the swing settles`.
- Imports: `THREE`; `acts`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`; `ADULT` from
  `./q-common.js`; `actor` from `./model-kit.js`; `G`, `solidProp` (via `../pieces/kit-rig.js` as in the stub).
  No new helpers.
- The girl is `actor('gal2', ADULT * u)` at `(0.64, 0, 0.24)`, clip `Idle` the whole loop, turned 0° (facing the
  learner); every frame `a.pose('Idle', t)` **first**, then `a.alive(v, { loop, look: W(1.13, 0.58, 0.12), lookK: 0.8 })`
  — the breath, the weight shift and the gaze come from `alive`: her torso and head turn toward the coat (a
  42° head yaw, clamped) for the whole loop, so she never stands frozen and never stops watching it. Then her
  hand reaches. Do not add a separate head turn on top of `alive`'s look.

## The wall, the hook and the coat (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2`: `actor('gal2', ADULT * u)` | feet at `(0.64, 0, 0.24)` the whole loop; `Idle` |
| the wall | `wall` (`wall.name = 'wall'`), one box `G.box(0.34*u, 0.95*u, 0.06*u)` #8a5a30 | middle `(1.13, 0.475, -0.03)`: its face is at z 0, its right edge x 1.30, its left edge x 0.96 — 0.135u of clear air between it and the girl's body (x ≤ 0.825) |
| the hook | `peg` (`peg.name = 'peg'`), one merged `solidProp` #d8b060 | at `(1.13, 0.54, 0)`: the arm `G.box(0.032*u, 0.032*u, 0.10*u, 0, 0, 0.05*u)` (sticking out of the wall, z 0..0.10) and the upturned tip `G.box(0.032*u, 0.09*u, 0.018*u, 0, 0.045*u, 0.091*u)` (y 0.54..0.63, z 0.082..0.10) |
| the coat | `coat` (`coat.name = 'coat'`; **`coat.userData.flies = true`** — see below), one merged `solidProp`, its **origin at the collar's top** | hung at `(1.13, 0.575, 0.1225)`: body `G.box(0.22*u, 0.27*u, 0.045*u, 0, -0.155*u, 0)` #3a6ea8, sleeves `G.box(0.05*u, 0.20*u, 0.045*u, ±0.135*u, -0.13*u, 0)` #2f5a8a, collar `G.box(0.09*u, 0.025*u, 0.045*u, 0, -0.0125*u, 0)` #3a6ea8 |

- **The collar wraps the hook**: the collar box (z 0.10..0.145) touches the tip's front face (z ≤ 0.10) and the
  arm's front face — the coat rests on the hook, never sunk into it and never off it. The tip stays **behind** the
  collar's plane the whole loop, so lifting the coat straight up never clips the tip: the collar slides up along
  the tip's front face.
- **The coat is `flies`**: it hangs on a hook at y 0.34..0.63 and is held in the air by her hand half the loop;
  the fault scanner's downward ray from its bottom middle sees only the ground line (gap 0.34u) and would call it
  FLOATS ABOVE at every hung moment. The blockout carries `"flies": true` on it and the built scene must set
  `coat.userData.flies = true` (as `burst` and the star effects do): it is in the air on purpose, supported by the
  hook and by her hand. The collar's box touches the hook's box at the z = 0.10 plane and nothing is **inside**
  it: the tip mesh ends at z 0.10 and the collar mesh starts at z 0.10 — they rest face to face, which is how a
  coat hangs on a hook; the PASSES INTO scan samples skin points and none of them enter the arm or the tip.
- **The panel sits right of the arm's path**: the girl's reaching elbow is pushed out and back by the IK pole
  (the blockout's `handTo` uses `{ out: 0.4, down: 0.6 }`), landing near x 0.88, z 0.12..0.15 — inside the old
  panel's x band and z band, which is what made the first layouts flag PASSES INTO at the forearm. The coat's
  panel now spans x 0.98..1.28 (left of the hook's coat centre is the sleeve at 0.97..1.02), so the elbow (x ≤
  0.91) never enters it, and the forearm crosses the panel's front plane (z 0.145) at x ≈ 0.98 where its z is
  already ≈ 0.17, in front of the panel. The hand grips the **left sleeve from the front** at x 1.02: the fist's
  skin rests ~0.02u off the sleeve's front face — against the palm, never inside the sleeve.
- Everything the goals use is named above (`coat`, `gal2`); the wall and the hook are set dressing.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.0 | `Idle`: the girl stands beside the wall, the blue coat on the hook; her head is turned toward it | as at t = 0 |
| 1.0 – 2.35 | **the reach**: hand L eases out to the sleeve — `(0.78, 0.42, 0.26)` by 1.45, `(1.02, 0.48, 0.20)` by 1.9, gripping the sleeve front `(1.02, 0.50, 0.185)` by 2.35 | at the coat |
| 2.35 – 2.8 | **the lift**: the hand rises to `(1.02, 0.56, 0.185)` carrying the coat: the coat's origin y 0.575 → 0.63 (the collar slides up the tip's front face), hand and coat rise together so the grip never opens | coat off the hook, held at 0.63 |
| 2.8 – 3.35 | **the show**: she holds it up, still at `(1.02, 0.56, 0.185)`, coat at 0.63; her gaze follows it | held |
| 3.35 – 3.6 | **the first hang-back**: the coat's origin y 0.63 → 0.575 — back on the hook (the hand stays on the sleeve until 3.6) | coat hung |
| 3.6 – 4.5 | **the release**: the hand lets go forward and down — `(0.95, 0.42, 0.26)` by 4.05, `(0.84, 0.30, 0.20)` by 4.5, then it eases home to `Idle` by 4.9 (the path stays in front of the panel, z ≥ 0.19, so it never crosses the coat) | hand at rest |
| 4.8 – 6.15 | **the second reach**, the same three points and windows shifted: `(0.78, 0.42, 0.26)` by 5.25, `(1.02, 0.48, 0.20)` by 5.7, grip `(1.02, 0.50, 0.185)` by 6.15 | at the coat |
| 6.15 – 6.6 | **the lift** again: coat 0.575 → 0.63, hand to `(1.02, 0.56, 0.185)` | held |
| 6.6 – 7.4 | **the swing — the payoff**: held at 0.63 the coat pitches about its collar: +14° at 6.9, −12° at 7.15, 0° at 7.4 (the hand stays on the sleeve; the collar's z shift at 14° is 0.006u, the grip never opens) | swinging, settling |
| 7.15 – 7.55 | **the second hang-back**: coat 0.63 → 0.575 while the swing finishes (0° by 7.4) | coat hung, at rest |
| 7.15 – 7.6 | **the release**: hand to `(0.84, 0.30, 0.20)`, easing home to `Idle` by 8.0 | hand at rest |
| 7.6 – 8.0 | `Idle` exactly as at the start: coat on the hook at pitch 0, hand at rest | the loop closes |

Rest is at most 1.0 s at any point (0–1.0 before the first reach, 4.5–4.8 and 7.6–8.0 at rest); the girl never
stands frozen for 1.5 s (the `alive` check passes on her `Idle` breath plus her tracked head). Nothing is thrown
away at the wrap: the coat is on the hook at pitch 0 and the hand is at `Idle` at both ends of the loop.

## Kit calls (the same seconds and numbers as the layout)

```js
  const a = actor('gal2', ADULT * u);                    // feet (B.maxX + 0.64*u, floor, 0.24*u), turned 0°, every frame
// wall: one box G.box(0.34*u, 0.95*u, 0.06*u) #8a5a30, middle (B.maxX + 1.13*u, floor + 0.475*u, floor - 0.03*u)
// hook: one merged solidProp #d8b060 at (B.maxX + 1.13*u, floor + 0.54*u, 0):
//   G.box(0.032*u, 0.032*u, 0.10*u, 0, 0, 0.05*u) + G.box(0.032*u, 0.09*u, 0.018*u, 0, 0.045*u, 0.091*u)
// coat: one merged solidProp, origin at the collar top; coat.name = 'coat'; coat.userData.flies = true
const loop = 8;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
  a.pose('Idle', t);                                      // ALWAYS first, every frame
  a.alive(v, { loop, look: W(1.13, 0.58, 0.12), lookK: 0.8 });   // breath, weight shift, and the gaze on the coat
  // the coat's origin y and pitch, pure functions of v (the layout's keys):
  const lift1 = inOut(v, 2.35, 0.45, 3.35, 0.25), lift2 = inOut(v, 6.15, 0.45, 7.15, 0.4);
  const y = 0.575 + 0.055 * Math.max(lift1, lift2);
  const swing = 14 * bump(v, 6.9, 0.3) - 12 * bump(v, 7.15, 0.25);   // or the layout's pitch keys, eased
  coat.position.set(B.maxX + 1.13 * u, floor + y * u, 0.1225 * u);
  coat.rotation.x = swing * Math.PI / 180;
  // the hand: a.handTo('L', target, k) with the layout's windows, each ≥ 0.45 s so the fist arrives before the
  // next one starts (a window shorter than the ramp makes the hand jump at the boundary — the snap check caught
  // that at 0.35 s windows):
  //   1.0–1.45 (0.78,0.42,0.26) · 1.45–1.9 (1.02,0.48,0.20) · 1.9–2.35 (1.02,0.50,0.185) · 2.35–2.8 (1.02,0.56,0.185)
  //   3.6–4.05 (0.95,0.42,0.26) · 4.05–4.5 (0.84,0.30,0.20) · then home
  //   4.8–5.25 · 5.25–5.7 · 5.7–6.15 · 6.15–6.6 (same points as 1.0–2.8) · 7.15–7.6 (0.84,0.30,0.20) · then home
  // the grip: a.handTo('L', W(1.02, 0.50, 0.185), k, { out: 0.4, down: 0.6 }) — the blockout's own numbers;
  // the fist's skin rests against the sleeve's front face (z 0.145), ~0.02u off it, never inside.
}
```

- **The hand never crosses the coat's plane**: every hand point of the release paths keeps z ≥ 0.19 (in front of
  the panel's front face at 0.145) or x ≤ 0.91 (left of the panel); the reach paths keep z ≥ 0.185. The elbow's
  pole (out 0.4, down 0.6, back 0.15) puts it at x ≈ 0.88, clear of the panel's left edge at 0.98 — keep the
  panel at x ≥ 0.96 if you change the girl's x.
- The two hang passes are identical on purpose (the verb is repeated for the learner); they differ only in the
  swing, which belongs to the second pass so the payoff lands once and the loop closes at rest.
- The coat's pitch swing is about its **collar top** (the origin), like a real hung coat; the bottom sweeps
  z 0.1225 ± 0.07 at 14° — clear of the wall (z ≤ 0) and of the girl's idle hand (x ≤ 0.897 vs the coat's x ≥
  0.97).

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/078-kakeru/goals.json`; the checked layout is
  `plans/qwen/qplans/078-kakeru/layout.json`. The last `plan_check` run gives **17 of 17 PASS, no measured fault
  at any moment, no snaps, the loop ends where it starts**, and every reach within the arm (the longest 0.27u of
  the 0.28u arm). The numbers the goals were taken from:
  - the hand takes the coat at **0.018u** from skin to sleeve (goal ≤ 0.025) in both passes — the grip window
    ends at 2.8 / 6.6 where the lifting reach ends (plan-lint requires a touches goal to end with its reach;
    the release eases in from 3.2 / 6.75 and would open the gap again);
  - the coat rises **0.06u** off the hook in each lift (goal ≥ 0.04) and comes back down **0.06 / 0.05u**;
  - the coat shows **33%** of the kanji while hung and **28%** while held (goals ≥ 8);
  - the coat swings **11°** in the payoff window (goal ≥ 8 — the window's end at 7.15 catches the −12° key);
  - the girl is **100%** visible, the word **100%** visible, nothing passes into the girl at any of the 32
    moments (the coat's panel is right of her arm's path, above);
- **No `looks` goal in goals.json** — `scripts/lib/goals.mjs` has no `looks` support (commit 812cc32 reverted
  it), so a `looks` goal would FAIL as an unknown goal; `plan_lint`'s "no looks goal" warning is expected and
  left standing, as in 072-yobu. The gaze lives in the layout (`looks: coat, 0.3–7.6`) and the code note above.
- After every change: `check_goals` with card w1207610, goals `plans/qwen/qplans/078-kakeru/goals.json`, loop 8.
- The `touches` goals measure the fist's skin to the coat's nearest surface; if a future change opens the gap,
  move the grip point 0.005u closer (z 0.185 → 0.18) — never shrink the coat.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-hang-up2$"`. Then one full inspect run and look
  at it, above all `overview.jpg` (does take-off-show-hang-swing read as "hung up"?) and `faults.jpg`:
  `node scripts/inspect.mjs w1207610 --goals plans/qwen/qplans/078-kakeru/goals.json --loop 8 --times
  0.5,2.5,3.1,6.3,7.0 --out plans/qwen/renders/078-kakeru`. Then the orbit render:
  `node scripts/orbit.mjs w1207610 --times 2.5,6.3,7.0 --out plans/qwen/renders/078-kakeru.jpg`. Ask yourself:
  would a child see the coat go onto the hook and swing?

## Commit

`掛ける: a girl hangs a coat on a hook, shows it and hangs it back as it swings (plan 078)`, then the report as
the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS
you got.