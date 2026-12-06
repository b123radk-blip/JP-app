> **Build from Qwen's own plan** (planning task 075-plan-haru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 075: 貼る "to stick; to paste" (card w1427900), scene `q-stick-up2`

Card: w1427900
Model: basalt
Reviewer: local
Inspect: --loop 7

**The idea a child should get:** a girl stands beside a wall with a bright red poster on it. She presses her palm flat
on the poster and **smooths it down**, then gives it a firm little **pat** to settle it, steps back, and **nods** —
*done, it is stuck*. The thing that says 貼る is the whole chain in one look: **a flat thing → a hand pressing it onto a
surface → it stays there**. Pressing something flat onto a wall so it stays *is* 貼る (貼るポスター, 貼り紙); the girl's
satisfied nod is the payoff that it worked.

## Ideas (Stage 1)

1. **a girl pastes a poster on a wall** — she presses it flat, smooths it down, pats it so it stays stuck, steps back and nods. instant 3, story 2, life 3, new 2 = **10**.
2. *(no person)* **a stamp drops onto a letter and sticks** — it falls from above, slaps flat on the envelope's corner, a small shine pops where it lands. instant 2, story 2, life 1, new 3 = 8.
3. **a boy sticks a stamp on an envelope** (the card's sentence) — he holds the letter in one hand, presses a stamp onto its corner with a fingertip, nods. instant 2, story 2, life 2, new 2 = 8.

**Pick #1** (highest): a big coloured poster going onto a wall is the most instant "sticking" a child can read, and the
girl gives it life (the press, the pat, the nod) that a falling stamp (#2) cannot. #2 is the required no-person idea but
scores lowest on life; #3 matches the sentence but a stamp is small and less instantly "stuck".

Payoff: 2.2s — her palm settles the poster flat against the wall with a firm pat and it stays stuck; she steps back and
nods, the reaction that says *it worked, it is stuck*.

**Child test, one sentence:** what is on screen *is* the meaning — a hand pressing a red poster flat onto a wall and the
poster staying there (貼る = to stick / paste something onto a surface).

**Distinctness:** nobody sweeps, borrows, hands over, wears, unlocks, leaps or eats here; there is no cup, table, broom,
book, key, door or headwear. The scene is one girl pressing one poster onto one wall — a action no other card in this
batch does. (The earlier 貼る plan and `q-stick-up.js` were not opened; this is built fresh.)

**Verb:** none — nothing in `plans/qwen/verbs/index.json` covers "stick / paste", and there is no stroke, tilt or "into"
action, so there are no `tilt` / `strokes` / `in` goals.

**Skills:** hold-a-prop (her palm rests on the poster's face and never inside it), pose-a-person (the turn to the wall,
the lean-in, the reach, the nod), animate-beats (the press-and-smooth stroke, the loop closing on itself),
read-from-the-seat (the poster and she must read at a glance).

## Code

- The scene is `q-stick-up2`: replace the stub `src/effects/vignettes/q-stick-up2.js` (it already exports `SCENES`, is
  already registered, and the card `content/cards/w1427900.json` already points at `{ "type": "q-stick-up2" }`). Start
  the file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, `sky:day`) stays
  and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-stick-up2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 34 is the stub). Write it as
  `VM(pdc('gal2') + 3, ...)` — the girl (6 dc) plus the wall and the poster (one `solidProp` each) — and the model
  `['gal2']`, so `node scripts/check-piece-costs.mjs vignette "^q-stick-up2$"` says `0 cost mismatches`. The
  description, for example: `貼る (gal2): a girl presses a red poster flat onto a wall, smooths it down, pats it so it
  stays stuck, then steps back and nods`.
- Imports: `THREE`; `acts`, `timeline`, `inOut`, `between`, `bump` from `./timeline.js`; `actor` from `./model-kit.js`;
  `ADULT`, `lerp` from `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from `../pieces/kit-rig.js`.
  No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

Measured on the real model (`plan_check`): `gal2` at ADULT (0.9·u) is **0.37 wide × 0.93 tall × 0.42 deep** facing the
learner, hips 0.28, chest 0.46, shoulders 0.55, head bone 0.64, top 0.93, **arm 0.28** (a hand reaches up to ~0.83).

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2`: `actor('gal2', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`) | feet at `(0.45, 0, 0.08)`; she faces the learner (turn 0) at the start and end and **+22°** while she presses ( +° turns toward +x, the wall). She never walks: her feet stay there for the whole loop |
| the wall | `wall` (`wall.name = 'wall'`), one `solidProp`, 1 draw call: a warm plaster box #c7bda8, `G.box(0.5, 0.95, 0.05)·u`, standing on the ground | bottom-middle at `(0.88, 0, -0.16)`; it spans x[0.63, 1.13], y[0, 0.95], z[-0.185, -0.135]. Its learner-facing face is at z = -0.135 |
| the poster | `poster` (`poster.name = 'poster'`), one `solidProp`, 1 draw call: a bright red #e8503a box `G.box(0.34, 0.44, 0.02)·u`, built about its own centre | **constant** the whole loop, its centre at `(0.82, 0.64, -0.12)` — on the wall's front face (its back at z = -0.13, a hair in front of the wall's face at -0.135, so it reads as stuck on, never sunk in). `poster.userData.flies = true`: it is stuck to a vertical wall, not resting on the ground, so `flies` only silences FLOATS ABOVE. It shows ~35% as big as the kanji and 100% visible |

Her **left** hand is the working hand (it is on the +x / wall side); her right hand stays at her side. The reach from her
left shoulder to the poster's face is **0.27u against her 0.28u arm** (checked, OK). Nobody else is in the scene — no
ground, no bubble, no second prop.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

Body turn: 0° faces the learner, **+° turns her toward +x** (the wall). The poster never moves — it is stuck on the wall
the whole loop (a `still` goal checks it); the story is the girl pressing it and reacting.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.7 | `Idle`: she stands facing the learner, left hand at her side, the red poster on the wall beside her. `a.alive` breathes and glances | gal2 at (0.45, 0, 0.08) turn 0; poster centre (0.82, 0.64, -0.12) |
| 0.7 – 1.1 | her **left hand rises** to the poster's face (the reach eases in over 0.4 s); her body begins to **turn toward the wall** (+22°) and lean in | hand heading to (0.80, 0.62, -0.075), a point on the poster's front face |
| 1.1 – 1.9 | **she presses and smooths down**: her palm is on the poster's face and sweeps from its top toward its bottom, body turned +22°, leaning in (`bow` 0.1) | palm on the face, sliding down; this is the `touches` window |
| 1.9 – 2.5 | **the pat**: a firm little press (a small down-and-back bump) settles the poster flat against the wall | palm still on the face at ~(0.80, 0.55, -0.075) |
| 2.5 – 3.0 | her left hand **withdraws** to her side; her body **turns back** to face the learner (+22° → 0 by 2.8) and she straightens | hand back at her side; turn 0 |
| 3.0 – 4.2 | she stands facing the learner, the stuck poster beside her; a breath and a small glance (`a.alive`) — she is looking at / presenting what she did | — |
| 4.2 – 5.0 | **the nod** (the payoff): a small ~15° head dip, *done, it is stuck* | — |
| 5.0 – 5.8 | settle | — |
| 5.8 – 7.0 | `Idle` exactly as at the start, so the loop ends where it began | gal2 turn 0; poster unchanged |

Rest is 0.7 s at the start and ~1.2 s at the end (both ≤ 1.5 s); the action fills 0.7 – 5.8. Because the poster is
**constant** (it is already stuck and stays stuck), nothing has to come back: only the girl's hand, turn and nod move,
and each returns to its start by t = 7, so the loop closes with no fade and no teleport.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', ADULT * u), loop = 7;
const wall = solidProp([[G.box(0.5 * u, 0.95 * u, 0.05 * u, 0, 0.475 * u, 0), 0xc7bda8]]);
wall.name = 'wall'; wall.position.set(B.maxX + 0.88 * u, floor, -0.16 * u);            // bottom-middle on the ground
const poster = solidProp([[G.box(0.34 * u, 0.44 * u, 0.02 * u, 0, 0, 0), 0xe8503a]]);
poster.name = 'poster'; poster.userData.flies = true;                                   // stuck to the wall, not the ground
poster.position.set(B.maxX + 0.82 * u, floor + 0.64 * u, -0.12 * u);                   // its centre, on the wall's face
group.add(wall, poster, a.group);
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;                                // pre: the strokes are still drawing
  a.pose('Idle', t);                                                                  // ALWAYS first, every frame
  a.group.position.set(B.maxX + 0.45 * u, floor, 0.08 * u);
  a.group.rotation.y = 22 * inOut(v, 0.8, 0.4, 2.2, 0.6) * D;                          // 0° -> +22° (wall) -> 0° by 2.8
  a.bow(0.10 * inOut(v, 1.0, 0.4, 2.2, 0.4));                                          // leans in to press
  // her left hand reaches the poster's face and smooths down, then withdraws. handTo puts the palm's surface on the
  // point; keep the point a hair IN FRONT of the face (z -0.075, the face is at -0.135 .. -0.11) so the fist never sinks
  // into the poster or the wall. The layout reaches one point; here the contact slides down the face for the smoothing.
  const k = inOut(v, 0.7, 0.4, 2.2, 0.4);                                             // 0 -> 1 (hand on the poster) -> 0
  const py = lerp(0.78, 0.50, between(v, 1.1, 1.9)) - 0.02 * bump(v, 2.1, 0.3);        // top -> bottom, then the pat dip
  a.handTo('L', new THREE.Vector3(B.maxX + 0.80 * u, floor + py * u, -0.075 * u), k);
  a.turn('Head', 0.26 * inOut(v, 4.2, 0.3, 4.7, 0.3));                                // the nod (~15°; a.nod can read ~0)
  a.alive(v, { loop });                                                               // breath, weight shift, glance
}
```

- **The hand.** `a.handTo('L', point, k)` puts the palm on `point`. Keep `point` on the poster's **front** face and a
  hair in front of it (z ≈ -0.075) so the skin touches the poster (the `touches` goal, ≤ 0.015u) without any skin point
  entering the poster or the wall behind it (the `clear gal2` goal). `k` eases the hand in over 0.4 s from t 0.7 (so it
  is on the poster from t 1.1, when the `touches` window starts) and back out after 2.2. If a `PASSES INTO poster` or
  `wall` line ever shows, `measure` her left hand and the poster (`what: "gal2 left hand,poster,wall"`) at that moment
  and pull the contact point a little further toward the learner (larger z) — never sink the fist in.
- **The poster is constant.** Set its position once (or every frame, identically); never move it. `flies = true` so the
  inspection does not call it FLOATS ABOVE (it is on a wall, not the ground); it is not sunk because its back is a hair
  in front of the wall's face.
- `inOut(v, at, dur, until, back)` (timeline.js) rises over `dur` from `at`, holds until `until`, falls over `back`;
  `between(v, a, b)` (helpers.js) is 0 before `a`, 1 at `b`; `bump(v, at, dur)` is the pat's small dip. Everything is a
  pure function of `t`: no state between frames, no `Math.random`, no hard clip switch.

## Goals and checks

- `plans/qwen/qplans/075-haru/goals.json` is the last word on what must hold. After building, run `check_goals` (card
  `w1427900`, goals `plans/qwen/qplans/075-haru/goals.json`, loop 7) after every change; then one full inspect run:
  `node scripts/inspect.mjs w1427900 --goals plans/qwen/qplans/075-haru/goals.json --loop 7
  --times 0.5,1.5,2.2,4.5 --out plans/qwen/renders/075-haru` and the orbit render
  `node scripts/orbit.mjs w1427900 --times 1.5,2.2,4.5 --out plans/qwen/renders/075-haru.jpg`.
- **Why no `looks` goal.** The poster is on a wall to her side and a little behind her (~120° off the direction she faces
  the learner), so her face can never point within 35° of it (the neck turns at most 75°); a `looks` goal measured 111°
  off and failed. The admire is instead a turn back to the learner and a nod (the payoff), so the goal list carries no
  `looks`. The layout's body turn toward the wall while pressing is the "she is looking at her work" beat.
- **Why the poster has no `moves` / `faces` goal.** It never moves (a `still` goal checks it stays stuck), and `faces`
  measures a top you look down on; the poster stands upright with its face turned at the learner, so what carries it is
  `big` (~35%) and `visible` (100%).
- **What the plan check said (planner round 2).** `node scripts/plan-check.mjs w1427900
  plans/qwen/qplans/075-haru/layout.json --goals plans/qwen/qplans/075-haru/goals.json --times 1.4,2.2,4`:
  **12 of 12 PASS**, the left-hand reach **0.27u against her 0.28u arm (OK)**, **no snaps**, the loop closes, nothing
  slides, every held move has the body in it, and the whole-loop fault list is **empty**. `plan-lint`: see below.
- Ask at the end: would a child who has never seen 貼る guess "stick / paste" from the scene alone — a hand pressing a
  red poster flat onto a wall, patting it so it stays, and a satisfied nod? If the poster reads as just hanging there,
  make the press and the pat read (a clear downward smooth, then the firm pat) rather than moving the poster.

## Commit

`貼る: a girl presses a red poster flat onto a wall, pats it so it stays stuck, and nods (plan 075)`, then the report as
the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.