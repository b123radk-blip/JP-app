> **Build from Qwen's own plan** (planning task 077-plan-saku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 077: 咲く "to bloom; to flower" (card w1297210), new scene `q-bloom2`

Card: w1297210
Model: basalt
Reviewer: local
Inspect: --loop 8

## Ideas

1. **The chick's peck** (an animal + a flower, no person): a chubby chick stands beside a pink bud on a short green
   stem. It fidgets with two little hops, leans in and pecks the bud with its `eat` clip — and the bud pops open into
   a big flower, six pink petals round a gold centre, with a sparkle popping above it. The chick hops back in surprise
   and dances; the petals fold back into the bud and the loop begins again.
   *instant 3* (a closed bud opening into a flower **is** blooming), *story 3* (peck → pop → dance: the peck causes
   the bloom, so the change has a reason), *life 3* (fidgets, a surprise hop, a dance), *new 2* (a bloom is the
   classic, but the chick pecking it open is not). **Total 11 — picked.**
2. **No person: the pure time-lapse bloom** — a stem, a bud, petals swinging out on hinges, a sparkle, a sway in the
   breeze, then the petals folding back. *instant 3*, *story 2* (nothing changes but the flower), *life 2* (only the
   plant moves), *new 1* (this is exactly what the old `q-bloom` scene already does — a repeat, not a new idea).
   Total 8.
3. **A girl discovers the bloom** (a person + a flower): a schoolgirl walks up to a closed bud just as it opens; she
   claps and jumps. *instant 3*, *story 2* (she arrives after the bloom, so nothing she does causes it), *life 3*,
   *new 1* (person + flower is the most ordinary pairing there is). Total 9.

Idea 1 wins: the causality (the peck opens the flower) makes the meaning land as a story rather than a plant
photograph, and the chick's fidgets, surprise hop and dance give the scene life with no person in it.

Payoff: 2.7 s: the peck lands — the bud pops open into the full flower with a sparkle above it, and the chick hops
back in surprise before it dances.

**Child test:** what is on screen *is* the meaning — the chick pecks a closed pink bud and a big flower opens in its
place; a child who has never seen 咲く guesses "the flower opened".

`Verb:` none — `plans/qwen/verbs/index.json` has no verb for blooming, and nothing here is a stroke, a tilt, a carry,
a handing over or a wearing: the chick holds and touches nothing (its beak comes near the bud, never into it).

Skills: animate-beats (the bud↔flower swap hidden by the two sparkle pops, the idle/eat/dance clip switches, the
fidget hops, the loop closing on the bud), read-from-the-seat (the flower must read big and pink against the dawn
sky; the chick must not cover it).

## Code

- The scene is `q-bloom2`: replace the stub `src/effects/vignettes/q-bloom2.js` (it already exports `SCENES`, is
  already registered in `qwen-batch.js`, and the card `content/cards/w1297210.json` already points at
  `{ "type": "q-bloom2" }`). Start the file with a comment describing the scene beat by beat. The rest of the recipe
  (`ivory`, `draw`, `sky:dawn`) stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-bloom2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 36). Write it as
  `VM(pdc('chick') + 4, ...)`: the chick (its model) plus the stem and its two leaves (1: one merged mesh), the bud
  (1), the flower (1: one merged mesh) and the sparkle burst (1) — and the model `['chick']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-bloom2$"` says `0 cost mismatches`. The description, for example:
  `咲く (chick): a chubby chick fidgets beside a pink bud on its stem, leans in and pecks it — the bud pops open into
  a big flower, six pink petals round a gold centre, with a sparkle above; the chick hops back in surprise and
  dances; the petals fold back into the bud and the loop begins again`.
- Imports: `THREE`; `acts`, `inOut`, `bump` from `./timeline.js`; `between` from `./helpers.js`; `actor` from
  `./model-kit.js`; `pop` from `./q-common.js`; `G`, `merge`, `mesh`, `solid` from `../pieces/shape-kit.js`;
  `solidProp` from `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`. No new helpers.
- The chick model has **no bones** (checked with `kit_try`: only its middle moves, no Head/Fist bones), so it gets
  no gestures, no `alive` look and no head turns: every move is a clip (`idle`, `eat`, `dance` — its own clips,
  lowercase names as in `docs/MODELS.md`) plus its group's position keys below. Do not call `a.alive` on it (there
  is nothing to animate); the fidget hops are its life.

## The chick, the stem and the flower (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the chick | `chick`: `actor('chick', 0.42 * u)` | feet at `(0.70, 0, 0.10)` the whole loop except its hops and steps below; turned **−90°** (`a.group.rotation.y = -Math.PI / 2`, facing the stem) every frame |
| the stem | `stem` (`stem.name = 'stem'`), one merged `solidProp`, its origin at its bottom middle | at `(0.30, 0, 0.10)`: the stalk `G.cyl(0.016*u, 0.024*u, 0.20*u, 0, 0.10*u, 0)` #4f9a3f and two leaves, flattened spheres `G.sphere(0.06*u, -0.065*u, 0.09*u, 0, 1.5, 0.4, 0.7)` and `G.sphere(0.05*u, -0.06*u, 0.16*u, 0, 1.5, 0.4, 0.7)`, both #5cb04a — **both on the −x side** (toward the kanji), away from the chick |
| the bud | `bud` (`bud.name = 'bud'`), a sphere r `0.075 * u`, #e86aa0 | its bottom on the stem's top: middle `(0.30, 0.275, 0.10)`; **in the scene 0–2.7 and 6.5–8, gone 2.7–6.5** (scale 0, the sparkle covers the swap) |
| the flower | `flower` (`flower.name = 'flower'`), one merged `solidProp` built about its own centre | its centre at `(0.30, 0.385, 0.10)`; six petal spheres `G.sphere(0.065*u)` #f07ab0 at radius 0.125 (at 0°, 60°, … : `(0.125, 0)`, `(0.0625, 0.108)`, `(−0.0625, 0.108)`, `(−0.125, 0)`, `(−0.0625, −0.108)`, `(0.0625, −0.108)`) and a gold centre `G.sphere(0.07*u, 0, 0, 0.025*u)` #ffd23e bulging toward the learner; **in the scene 2.8–6.5, gone outside** (scale 0) |
| the sparkle | `sparkle` (`sparkle.name = 'sparkle'`; `burst(u, { s: 0.18, color: 0xffe27a })`; `burst` is already `flies`) | at `(0.30, 0.72, 0.14)`, above the flower; **shown 2.55–3.3 and 6.45–7.05 only** (scale 0 outside, via `pop`) |

- **The flower's bottom petal touches the stem's top** (its lowest point y 0.212, the stem's top 0.20): the head sits
  on the stalk, never sunk into it — the whole-loop scan calls a head overlapping the stalk SUNK INTO (it did, at
  these numbers, in the first layout). The chick's beak never enters the bud's box: at its lean-in (x 0.62) its
  front skin is at x 0.415, the bud's shrunk box ends at 0.37.
- **The chick is 0.42u tall** (its measured box: 0.36 deep facing you, 0.41 deep in its `eat` clip, 0.37 in `dance`);
  it stands 0.40u of clear ground between it at rest and the flower's petal tips (x 0.49), and 0.06u at its lean-in.
  Everything the goals use is named above (`stem`, `bud`, `flower`, `sparkle`); the chick is found by its model name.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.9 | `idle`: the chick stands beside the stem facing it, the pink bud on the stem's top; it **fidgets**: two little hops in place, group y `+0.02 * bump(v, 0.6, 0.3) + 0.02 * bump(v, 1.15, 0.3)` (0.02u keeps its soles within the 0.02u "touches" band — a bigger hop is a FLOATS ABOVE fault) | on the ground by 1.45 |
| 1.9 – 2.75 | **the peck**: the clip switches to `eat` (it pecks the bud); the body leans in: x 0.70 → 0.62 over 1.9–2.15, held to 2.55, back to 0.70 by 2.8 | leaning at the bud, then back |
| 2.55 – 3.3 | **the first sparkle pops** above the flower (`pop(sparkle, between(v, 2.55, 0.25) * (1 - between(v, 3.05, 0.25)), ...)`) — it covers the bud-out / flower-in swap | gone by 3.3 |
| 2.7 | **the payoff — the bud pops**: the bud scales 1 → 0 over 2.55–2.75; the flower scales 0 → 1 over 2.8–3.4 (ease it out, a touch over 1 so the petals overshoot and settle: the built scene may swing the petals out instead, but the blockout's hidden windows are what the goals measure) | the flower open at `(0.30, 0.385, 0.10)` |
| 2.95 – 3.15 | the chick's **surprise hop**: y `+0.02 * bump(v, 2.95, 0.2)`; then it **steps back** along the ground x 0.70 → 0.76 over 3.15–3.35 (a step, not a slide in the air) | at 0.76 on the ground |
| 3.4 – 5.7 | the chick **dances** (clip `dance`) in place at x 0.76, facing the flower | dancing |
| 5.7 – 6.0 | `idle` again; it steps back to x 0.70 (0.57 → 0.60 … 5.7–6.0) | at 0.70 |
| 6.3 – 6.75 | **the loop closes**: the flower scales 1 → 0 over 6.3–6.5 and the bud scales back 0 → 1 over 6.5–6.75 — the petals fold back into the bud (the same trick as 071's light cycling back to red: the loop must end where it started); the **second sparkle** pops over 6.45–7.05 to cover the swap | the bud on the stem, as at t = 0 |
| 6.8 – 7.35 | the chick fidgets twice more (y `+0.02 * bump(v, 6.8, 0.15) + 0.02 * bump(v, 7.2, 0.15)`), watching the bud come back | on the ground by 7.35 |
| 7.35 – 8.0 | `idle` exactly as at the start | — |

Rest is at most 0.55 s at any point (0–0.6 standing before the first fidget, 1.45–1.9 before the peck, 7.35–8.0 at
the end); the chick never stands frozen for 1.5 s. Nothing is thrown away at the wrap: the chick is `idle` at x 0.70,
the bud is on the stem and both sparkles are hidden at both ends of the loop.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('chick', 0.42 * u);                     // its feet: (B.maxX + 0.70*u, floor, 0.10*u)
a.group.rotation.y = -Math.PI / 2;                      // facing the stem, every frame, whole loop
// stem: one merged solidProp (stalk + two leaves), origin at its bottom middle, at (B.maxX + 0.30*u, floor, 0.10*u); stem.name = 'stem'
// bud: solidProp([[G.sphere(0.075*u), 0xe86aa0]], 0.3); bud.name = 'bud'; middle (B.maxX + 0.30*u, floor + 0.275*u, 0.10*u)
// flower: one merged solidProp (six petal spheres + gold centre), origin at its centre, at (B.maxX + 0.30*u, floor + 0.385*u, 0.10*u); flower.name = 'flower'
// sparkle: const sp = burst(u, { s: 0.18, color: 0xffe27a }); sp.name = 'sparkle'; at (B.maxX + 0.30*u, floor + 0.72*u, 0.14*u)
const loop = 8;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  const clip = v < 1.9 ? 'idle' : v < 2.75 ? 'eat' : v < 3.4 ? 'idle' : v < 5.7 ? 'dance' : 'idle';
  a.pose(clip, t);                                       // ALWAYS first, every frame, before any move
  const x = 0.70 - 0.08 * inOut(v, 1.9, 0.25, 2.55, 0.25) + 0.06 * inOut(v, 3.15, 0.2, 5.7, 0.3);   // lean in and back; step back and home
  const hop = 0.02 * bump(v, 0.6, 0.3) + 0.02 * bump(v, 1.15, 0.3) + 0.02 * bump(v, 2.95, 0.2) + 0.02 * bump(v, 6.8, 0.15) + 0.02 * bump(v, 7.2, 0.15);
  a.group.position.set(B.maxX + x * u, floor + hop * u, 0.10 * u);
  // the bud and the flower scale (pure functions of v; the sparkle hides the swaps):
  const kBud = 1 - inOut(v, 2.55, 0.2, 6.5, 0.25), kFlower = inOut(v, 2.8, 0.6, 6.3, 0.2);
  bud.scale.setScalar(Math.max(0, kBud)); flower.scale.setScalar(Math.max(0, kFlower));
  pop(sparkle, between(v, 2.55, 0.25) * (1 - between(v, 3.05, 0.25)) + between(v, 6.45, 0.25) * (1 - between(v, 6.8, 0.25)), ...);
}
```

- **It holds and touches nothing**: no `grip`, no `hold`, nothing worn — the beak comes near the bud but its box
  never enters it (0.045u of clear ground at the lean-in), so there is no contact to get wrong.
- The chick's clips switch at 1.9, 2.75, 3.4 and 5.7: the blockout's `clips` list switches in one frame and
  `plan_check`'s snap check passed on it, but in the built scene blend the two clips over ~0.2 s with
  `a.poseBlend(from, t, to, tw, k)` around each switch time if the motion check calls a snap at one.
- The two sparkle pops are kit `pop` calls (never a hand-written fade) and `burst` is `flies`, so appearing and
  vanishing are not FLOATS ABOVE faults. They sit **above** the flower (its box bottom 0.63, the flower's top 0.57)
  so they never cover it from the seat.
- The fidget and surprise hops are 0.02u on purpose: the whole-loop scan calls anything whose soles leave the ground
  by more than 0.02u FLOATS ABOVE, and a chick mid-hop is a hop, not a fault — 0.02u stays inside the "touches" band.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/077-saku/goals.json`; the checked layout is
  `plans/qwen/qplans/077-saku/layout.json`. The last `plan_check` run gives **14 of 14 PASS, no measured fault at
  any moment, no snaps, the loop ends where it starts**. The numbers the goals were taken from:
  - the flower shows **40%** of the kanji once open (goal ≥ 15); the bud **8%** before the peck and after it comes
    back (goal ≥ 5); the sparkle **7%** while it pops (goal ≥ 5);
  - the chick leans left **0.08u** into the peck (goal ≥ 0.05); its fidget and surprise hops rise **0.02u / 0.01u**
    (goal ≥ 0.01);
  - the chick is **100%** visible and the word **100%** visible; nothing passes into the chick at any of the 34
    moments, and the whole-loop fault scan finds nothing sunk or floating anywhere (the flower↔stem touch and the
    chick↔bud gap are covered by it, so there is no separate `clear: flower` goal — a `clear` goal may not carry a
    time window, and the flower is out of the scene for half the loop);
- After every change: `check_goals` with card w1297210, goals `plans/qwen/qplans/077-saku/goals.json`, loop 8.
- The `moves` goals measure the chick's group position over the window; the windows end at each hop's peak, and the
  lean window ends at 2.5 while the body is still at the bud (the lean eases back from 2.55).
- If `clear: chick` complains at the peck, `measure` the chick and the bud at the failing moment
  (`what: "chick,bud"`) and move the lean point out (x 0.62 → 0.64) — never shrink the bud.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-bloom2$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (does the peck-open-dance read as "the flower bloomed"?) and `faults.jpg`:
  `node scripts/inspect.mjs w1297210 --goals plans/qwen/qplans/077-saku/goals.json --loop 8 --times
  0.5,2.3,3.5,4.5,6.8 --out plans/qwen/renders/077-saku`. Then the orbit render:
  `node scripts/orbit.mjs w1297210 --times 2.3,3.5,4.5 --out plans/qwen/renders/077-saku.jpg`. Ask yourself: would
  a child see the chick peck a bud and a flower open?

## Commit

`咲く: a chick pecks a bud open into a bloom and dances (plan 077)`, then the report as the README says. Paste the last
Goals lines, and add one line per round: what you changed, and the N of M PASS you got.