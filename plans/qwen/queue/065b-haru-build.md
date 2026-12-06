> **Build from Qwen's own plan** (planning task 065-plan-haru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 065: 貼る "to stick; to paste" (card w1427900), scene `q-stick-up`

Card: w1427900
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a woman stands beside the word holding a white poster with a red sun on it. She turns
to the little wall section next to her, sets the poster on the wall and **presses it flat with her palm** — a small
smoothing slide down its edge — then lets go, and it **stays there on the wall**. She straightens up, looks at it and
gives one small nod: it is stuck. The loop ends where it began (the poster is back in her hand), so what the learner
sees again and again is: holding → up on the wall → pressed flat → hands off → **it stays**. The one thing that says
貼る is the letting go on a **vertical** surface: the hand comes off and the paper does not come with it.

It is a different story from every other card in this batch: nothing is put down on a table top (置く sets a cup down
and the surface is horizontal — here the surface is a wall and the action is pressing), nobody hands anything over
(借りる), nothing is swept (掃除), nothing goes on a head or face (帽子, 眼鏡), no key and no door (鍵), and there
is no camera, dog or photograph (撮る). The carried thing is a flat poster, the target a wall, and the working motion
is a press-and-smooth, not a set-down.

Skills: hold-a-prop (her palm rests on the poster's left edge while she carries and presses it, never a fist inside
it), pose-a-person (the turn to the wall, the small bow while she presses, the nod at the end), animate-beats (the
poster's path, the shrink-and-regrow loop seam, the loop closing). No `Verb:` — no verb template in
`plans/qwen/verbs/index.json` covers "stick", and nothing here is a stroke that must come back, a tilt or an "into"
action, so there are no `tilt` / `strokes` / `in` goals.

## Code

- The scene is `q-stick-up`: replace the stub `src/effects/vignettes/q-stick-up.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1427900.json` already points at
  `{ "type": "q-stick-up" }`). Start the file with a comment describing the scene beat by beat. The rest of the
  recipe (`ivory`, `draw`, `sky:day`) stays, and the recipe's motion stays `none` — the scene never touches
  `stage.glyph`.
- Its catalog line is `'q-stick-up': VM(1, ...)` in `src/effects/vcat-qw.js` (line 24 is the stub). Write it as
  `VM(pdc('gal2') + 2, ...)` — the woman (6 dc) plus two `solidProp` meshes (the wall, the poster) — and the models
  `['gal2']`, so `node scripts/check-piece-costs.mjs vignette "^q-stick-up$"` says `0 cost mismatches`. The
  description, for example: `貼る (gal2): a woman beside a little wall section sticks a white poster with a red sun
  onto it — she turns, sets it on the wall and presses it flat with her palm, lets go, and it stays while she looks
  at it and nods; it goes back to her hand`.
- The numbers below are the checked layout `plans/qwen/qplans/065-haru/layout.json`, run with
  `node scripts/plan-check.mjs w1427900 plans/qwen/qplans/065-haru/layout.json --goals plans/qwen/qplans/065-haru/goals.json --times 1.8,2.5,3.0,4.5`:
  **17 of 17 goals PASS**, every reach OK against her 0.28u arm (0.19 – 0.29u),
  **no snaps**, the loop closes, nothing slides, every held move has the body in it, and the whole-loop fault list is
  **empty**: the wall touches the ground line, the poster's back touches the wall's face, her palm rests on the
  poster's edge (0.012u of skin to surface at the press) without sinking in, and she never touches anything but the
  air and the poster.
- Imports: `THREE`; `acts`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`; `actor` from
  `./model-kit.js`; `ADULT`, `pop`, `lerp` from `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from
  `../pieces/kit-rig.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2`: `actor('gal2', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`). Measured on the real model: 0.37 wide × 0.93 tall × 0.42 deep facing the learner, hips 0.28, chest 0.46, shoulders 0.55, head bone 0.64, top 0.93, **arm 0.28** | feet at `(0.70, 0, 0.10)`; she faces the learner (**turn 0**) at rest and **45°** while she sticks the poster (+° turns toward +x). She never walks: her feet stay on that spot for the whole loop (a goal checks it) |
| the wall | `wall` (`wall.name = 'wall'`): one `solidProp`, **1 draw call**: plaster #d8c49e slab `G.box(0.34*u, 0.78*u, 0.07*u)` centred at y `0.39*u`, a wood #8a6a4a base `G.box(0.38*u, 0.09*u, 0.09*u)` at y `0.045*u` and a matching top trim `G.box(0.38*u, 0.05*u, 0.09*u)` at y `0.79*u` | bottom middle at `(1.17, 0, -0.03)`; its **face is at z 0.005**, turned at the learner. It shows 72% as big as the kanji and 100% visible |
| the poster | `note` (`note.name = 'note'`): one `solidProp`, **1 draw call**: white #fdfaf0 paper `G.box(0.24*u, 0.30*u, 0.014*u)` with a red sun disc `G.cyl(0.055*u, 0.055*u, 0.006*u, 0, 0.03*u, 0.008*u, Math.PI/2)` in #e04a3a on its **+z** face; glow 0.4. **Its origin is its middle**, and `note.userData.flies = true` for the whole loop (it is stuck on a vertical wall and never falls — without `flies` the fault scan calls it FLOATING) | held: its middle at `(0.90, 0.47, 0.30)` in her left hand in front of her chest; stuck: its middle at `(1.12, 0.47, 0.012)`, its **back at z 0.005 touching the wall's face**. It shows 24% as big as the kanji and 90%+ visible |

Her **left** hand is the working hand (she faces the learner, so her left side is toward the wall, +x). Her right
hand never leaves her side. Nobody else is in the scene: no ground, no bubble, no second person.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

Body turn: 0° faces the learner, **+° turns her toward +x**.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.8 | `Idle`: she stands at 0° facing the learner, the poster in her left hand in front of her chest, her **palm already on its left edge** (grip `k` = 1 from the start — she is holding it) | poster middle `(0.90, 0.47, 0.30)`; palm on its edge at `(0.745, 0.47, 0.30)` |
| 0.8 – 1.5 | **she turns to the wall**: her body turns 0° → 45°, her head follows toward the wall | 45° (a `turns` goal: ≥ 25° in this window) |
| 1.5 – 2.5 | **the poster goes up onto the wall**: its middle moves `(0.90, 0.47, 0.30)` → `(1.12, 0.47, 0.012)`, **0.22 right, 0.29 away from the learner**, eased over the window; her palm rides its left edge the whole way (the grip's live middle) | the poster's back flat on the wall's face; a `moves` goal: ≥ 0.2 right in this window |
| 2.3 – 3.4 | **she leans in to press**: `a.bow(0.22)` in and out over the window (ease 0.4 s inside it) | — |
| 2.5 – 3.3 | **the press**: the poster does not move at all; her palm slides **down the poster's left edge**, from `(0.95, 0.52, 0.024)` to `(0.955, 0.47, 0.024)` — pressing it flat against the wall (a `touches` goal: her skin within 0.02 of the poster over 2.7 – 3.3) | the palm low on the edge |
| 3.3 – 3.8 | **she lets go**: the grip `k` 1 → 0, her hand drops back to her side at `(0.62, 0.44, 0.10)`; the poster stays (a `still` goal covers 2.6 – 6.1, a `beyond` goal checks her hand is off it from 3.6) | — |
| 3.5 – 4.5 | **she straightens up and turns back**: bow out, body 45° → 0° | 0° |
| 4.5 – 6.2 | `Idle`, she looks at the stuck poster and gives one small nod (`a.turn('Head', 0.15 * bump(v, 4.9, 0.7))`); **the poster does not move at all** | — |
| 6.2 – 6.5 | **the poster shrinks to nothing on the wall** (scale 1 → 0 with `pop`) | — |
| 6.5 – 7.0 | it is out of sight (scale 0); during it its place eases back to her hand, unseen | — |
| 7.0 – 7.3 | **it pops back into her hand** (scale 0 → 1 with `pop`) at `(0.90, 0.47, 0.30)`, the place it started, and her palm returns to its edge over 6.9 – 7.4 | — |
| 7.3 – 8.0 | `Idle` exactly as at the start, so the loop ends where it began | — |

Rest is 0.8 s at the start and 0.7 s at the end; the rest of the loop is the action. A thing that cannot come back
(the poster leaving her hand) shrinks away where it lands and grows back in her hand during the last 1.8 s, as
`q-put-down.js` (plan 063) does — no lump ever teleports.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', ADULT * u), wall = /* the wall above */, note = /* the poster above */;
note.userData.flies = true;                                   // stuck on a wall, never falls: skips FLOATS ABOVE
const loop = 8;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;              // pre: the strokes are still drawing
  a.pose('Idle', t);                                                 // ALWAYS first, every frame
  a.group.position.set(B.maxX + 0.70 * u, floor, 0.10 * u);
  a.group.rotation.y = 45 * D * between(v, 0.8, 1.5) * (1 - between(v, 3.5, 4.5));   // 0° -> 45° -> 0°
  a.bow(0.22 * inOut(v, 2.3, 0.4, 3.0, 0.4));                         // leans in to press: in 2.3-2.7, out 3.0-3.4
  a.turn('Head', 0.15 * bump(v, 4.9, 0.7));                           // one small nod at the stuck poster
  // the poster's own path (pure function of v): held -> onto the wall -> (unseen) -> back in the hand
  const k = between(v, 1.5, 2.5) * (1 - between(v, 6.5, 7.0));        // 0 held, 1 on the wall
  note.position.set(lerp(0.90, 1.12, k) * u, 0.47 * u, lerp(0.30, 0.012, k) * u);
  note.rotation.set(0, 0, 0);                                         // it never tips: it stands square on the wall
  const gone = between(v, 6.2, 6.5) * (1 - between(v, 7.0, 7.3));     // 1 while it is out of sight
  pop(note, 1 - gone, note.position.x, note.position.y, note.position.z);
  // her hand: the palm's surface on the poster's left edge while she carries and presses it, off it after.
  // grip takes the poster's LIVE middle every frame, so the palm rides it through the whole carry by itself.
  const mid = note.position.clone();
  const press = between(v, 2.5, 2.9);                                 // 0 while carrying, 1 once it is on the wall
  const slide = 0.05 * u * (1 - between(v, 2.9, 3.3));                // the smoothing slide: high, then down the edge
  mid.y += slide;
  const toward = mid.clone().sub(a.at('chest')).normalize();          // from her body to the poster: the palm faces it
  const hold = Math.max(1 - between(v, 3.3, 3.8), between(v, 6.9, 7.4));   // on it from the start, off 3.3-3.8, on again 6.9-7.4
  a.grip('L', mid, toward, (0.12 + 0.005 * press) * u, hold);         // r = half the poster's width: the palm lands ON the edge
}
```

- `a.grip('L', mid, toward, r, hold)` puts her palm's surface against the thing (skill `hold-a-prop`); `mid` is the
  poster's **live** middle every frame, never a fixed point, and `r` is the distance from the middle to the surface
  the palm presses — here half the poster's width, so the palm lands on its **left edge** (the checked layout's hand
  points `(0.745, 0.47, 0.30)` at rest and `(0.95, 0.52, 0.024)` at the press are that edge). Do **not** also call
  `a.hold`: the poster has its own path above. The press adds `+0.005u` to `r` so the palm slides **on** the edge,
  never into the paper.
- `pop(mesh, k, x, y, z)` from `q-common.js` for the shrink-and-regrow; `between` from `./helpers.js`, `inOut` /
  `bump` from `./timeline.js`. Everything is a pure function of `t`: no state between frames, no `Math.random`, and
  the clip never changes (Idle the whole loop).
- The built scene must keep the layout's line: the palm's **surface** rests on the poster's edge and follows its live
  middle, so after building the whole-loop fault list must have **no** `gal2 PASSES INTO note` or `... INTO wall` line
  at any moment, and the `touches` goal (skin within 0.02 of the poster, 2.7 – 3.3) must pass. If one fails,
  `measure` her hand and the poster (`what: "gal2 left hand,note"`) at the failing moment and pull the grip out (a
  bigger `r`, or `toward` more from the side) — never sink the fist in — and look at `held.jpg`.

## Goals and checks

- `plans/qwen/qplans/065-haru/goals.json` is the last word on when each beat happens. After building, run
  `check_goals` (card `w1427900`, goals `plans/qwen/qplans/065-haru/goals.json`, loop 8) after every change; then
  `node scripts/inspect.mjs w1427900 --goals plans/qwen/qplans/065-haru/goals.json --loop 8 --times 0.5,2.2,2.9,4.8
  --out plans/qwen/renders/065-haru` and `node scripts/orbit.mjs w1427900 --times 1.2,2.5,4.0 --out
  plans/qwen/renders/065-haru.jpg`.
- **Why the poster carries `flies` for the whole loop.** It is stuck on a **vertical** wall: the fault scan reads
  "above the ground line" and would call it FLOATS ABOVE at every moment it is on the wall (and in her hand).
  `userData.flies` skips FLOATS ABOVE only, not PASSES INTO — the plan check ran with it and the fault list is
  empty. Keep it; do not "fix" the float by moving the poster.
- **Why the press goal is on the edge, not the face.** The blockout's hand is a point reach: a palm parked on the
  poster's front face reads 0.025 – 0.031 from its surface while it eases (round 1's FAIL), and deep on the face the
  fist's skin sank into the paper. On the left edge the same palm measures 0.012 (PASS) at every pressed moment
  while `clear gal2` stays clean. Built with `grip` the palm rests on the edge exactly; keep `r` at half the width
  and the slide on the edge.
- **Why the hand chain in the layout looks lumpy.** The blockout's hand eases smoothstep between point reaches while
  the poster's keys move it linearly, so the layout's carries a chain of reaches (0.745 → 0.915 → 0.945 → 0.95 →
  0.955) timed to stay a hand-width off the moving edge — that is what keeps `clear gal2` green over 1.5 – 2.5. The
  built scene does not need any of it: one `grip` on the poster's live middle rides it perfectly.
- **Why there is no `faces` goal.** The poster stands square on the wall with its picture on the face turned at the
  learner, so what carries it is `big` (24%) and `visible` (90%+); there is no top to look down on.
- **What the plan check said (planner round 3).** `node scripts/plan-check.mjs w1427900
  plans/qwen/qplans/065-haru/layout.json --goals plans/qwen/qplans/065-haru/goals.json --times 1.8,2.5,3.0,4.5`:
  **17 of 17 PASS**, every reach OK (0.19 – 0.29u against her 0.28u arm), **no snaps**, the loop closes, nothing
  slides, every held move has the body in it, and the whole-loop fault list is **empty**. `plan-lint`: see the commit
  report. The seat picture at 1.8 / 2.5 / 3.0 / 4.5 reads: woman, wall, poster going up, pressed, stuck — the kanji
  100% visible beside them.
- Ask at the end: would a child who has never seen 貼る guess "stick; paste" from the scene alone — a paper lifted to
  a wall, pressed flat with the palm, and left stuck there? If the press reads as a tap rather than a smoothing,
  lengthen the slide (2.5 – 3.3) rather than moving the poster.

## Commit

`貼る: a woman presses a poster flat onto a little wall — up, press, hands off, it stays (plan 065)`, then the
report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M
PASS you got.