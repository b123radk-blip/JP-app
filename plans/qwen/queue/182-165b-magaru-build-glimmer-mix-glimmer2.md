> **Build from Qwen's own plan** (planning task 165-plan-magaru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 165: 曲がる "to bend; to curve" (card w1239730), new scene `q-bend`

> **Blind rerun (182-165b-magaru-build-glimmer-mix-glimmer2):** the same plan as 165b-magaru-build, to measure the builder kit (tag "glimmer2"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1239730
Model: glimmer-mix
Reviewer: local
Inspect: --loop 6.5
Build: plans/qwen/queue/165b-magaru-build.md

Card file: `content/cards/w1239730.json` — 曲がる / まがる / "to bend; to curve", an intransitive godan verb
(`effect.vignette` is already `{"type": "q-bend"}`; `src/effects/vignettes/q-bend.js` is a registered stub and
`src/effects/vcat-qw.js` has its catalog line `'q-bend': VM(1, ...)` waiting to be rewritten). The word says something
*bends itself* — nothing does it to: a road curves, a stalk bows, a knee bends.

## What it is (one line)

A tall green reed stands beside the word; a gust blows past, the reed **bows far over into a deep C-curve and holds
it**, two leaves shake loose, then it whips back upright, unbroken, and stands straight again.

## Ideas

1. A tall green reed beside the word bows far over into a deep curve in a gust, holds it, sheds two leaves and springs back upright. Scores: instant 3, story 3, life 3, new 3, sense 3 = 15
2. [no person] A path of flat stones runs up to the word and turns a sharp corner around it, and a girl walks the stones and turns with them. Scores: instant 2, story 2, life 2, new 2, sense 3 = 11
3. A boy bending backward into an arch, then back up, while the word's strokes sag with him. Scores: instant 2, story 1, life 2, new 1, sense 2 = 8

**Pick: idea 1**

Idea 2 puts the curve in a road, which a child reads as *a road* first and a curve second, and the walking turns
into a stroll; idea 3 is a person doing the plain action and reads as a gymnast or a bow. Idea 1 was picked because
the visible result **is** the meaning on screen: a straight green line turns into a big arch and back, with a cause
the wind gives it (a thin thing bows in wind, every child knows) and a payoff that also says the other half of the
word — it springs back **unbroken**, which is what 曲がる is not (not 折れる, to break). Nothing of ideas 2 and 3 is built.

Payoff: 2.6 s: the reed stops in its deepest curve and holds it for 0.7 s, and 0.15 s later two leaves shake loose
from its tip and flutter away while the curve is still on screen.

**Child test:** what is on screen *is* the meaning — a green stalk stands straight, blows over into a curve, and
whips back straight, so the child sees something that bends and springs back instead of breaking.

**Verb:** none. Nothing in `plans/qwen/verbs/index.json` fits (nothing here is swept, handed over, worn, unlocked,
eaten, drunk or leapt): 曲がる is a thing moving itself, so this plan writes its own goals (`moves` / `still` on the
reed's tip and the reed's own `big` / `sees` / `rests`).

Skills: animate-beats, read-from-the-seat (no person and no hands in this scene, so the people and prop skills do not come up)

## The scene, thing by thing (u: x from the kanji's right edge, y up from the ground, z toward the learner)

| Thing | Name | What and where |
|---|---|---|
| the reed | `reed` | one green stalk, base at (0.36, 0, 0.06), 0.80 u tall straight, stem 0.11 u thick at the base tapering to 0.07 u, colour #6aa832; six flat leaves #86c34a along its upper half |
| its top | `reedTip` | the tip's leaf cluster (two bars 0.24 and 0.20 u long, 0.06 u tall, #86c34a), a **separate** mesh at the stalk's end, so the goals can measure where the tip is |
| the gust | `gust` | three thin pale streaks (#e8f4ff), each 0.30 x 0.012 x 0.012 u, one `many()` pool |
| the loose leaves | `leaves` | two small green leaf bars (#9ccf55) 0.14 x 0.04 u, one `many()` pool, only in the air 2.7 – 3.65 s, leaving from the tip's place at 2.7 s (0.78, 0.58, 0.33) |

The reed stands to the **right** of the word (its base 0.36 u right of the kanji's right edge), 0.06 u toward the
learner, and it bows **right and toward the learner** so the curve is seen broadside and nothing of it crosses a
stroke: at its deepest the tip is at (0.75, 0.56, 0.33) — 80° of turn, the tip's own direction past horizontal —
still inside the picture. The stalk is the tallest thing in
the scene (0.80 u against a 1 u kanji) and the only green against a `sky:day` backdrop.

## The beats (loop 6.5 s; `v` is seconds into the loop)

| v (s) | beat |
|---|---|
| 0 – 0.9 | the reed stands straight, breathing: a slow idle sway of ±0.008 u at the tip |
| 0.9 – 1.7 | **the gust:** three pale streaks sweep from left to right past the reed at heights 0.30, 0.52 and 0.74, gone by 1.75 |
| 1.5 – 2.6 | **the bow:** the reed bends into its curve, the tip travelling out to (0.75, 0.56, 0.33) (ease `out`) |
| 2.6 – 3.3 | **payoff — the curve holds:** deepest curve, only a tremble of 0.012 u, on screen 0.7 s |
| 2.75 – 3.6 | two leaves shake loose from the tip and flutter right and down, shrinking to nothing by 3.6 |
| 3.3 – 4.2 | **the whip back:** the wind is gone and the reed springs upright, overshooting a little to the left at 3.95 (bend −0.12) |
| 4.2 – 5.4 | it settles: the leftover sway damps from 0.02 u to 0, back to straight |
| 5.4 – 6.5 | quiet rest, straight, so the loop ends where it started |

Rest is 2.0 s of 6.5 (0 – 0.9 and 5.4 – 6.5); the action fills the rest. Every number is back at its t = 0 value by
6.5 s: the bend goes to 0 at 4.2, the sway damps to 0 by 5.4, the streaks and the loose leaves are gone (scale 0)
before 3.6.

**The bend, one number.** Everything the reed does is one value, `k` = bend, 0 straight and 1 the deepest curve:

```js
const bend = v => v < 1.5 ? 0.008 * Math.sin(v * 2.1)                      // idle sway (tiny, under the rests rule)
  : v < 2.6 ? lerp(0, 1, T.bow)                                            // bowing over
  : v < 3.3 ? 1 + 0.012 * tremble(v, 3.0)                                  // holding it, wind still pushing
  : v < 4.2 ? lerp(1, 0, T.whip)                                           // springing back (ease 'back': it overshoots)
  : 0.012 * (1 - between(v, 4.2, 5.4)) * Math.sin(v * 6);                  // damped settling
```

with `const T = timeline(v, { bow: [1.5, 1.1, 'out'], whip: [3.3, 0.9, 'back'] });` (`'back'` is what makes the
overshoot at about 3.95; keep `whip`'s ease `back`, not `out`, or the reed has no snap back).

## Code notes for the builder

**Files.** Replace the stub `src/effects/vignettes/q-bend.js` (export `SCENES = { 'q-bend': myScene }`, keep it under
300 lines, a beat-by-beat comment on top). Rewrite its catalog line in `src/effects/vcat-qw.js`
(`'q-bend': VM(1, 'a tall green reed beside the kanji bows far over into a curve in a gust, sheds two leaves and
springs back upright (to bend, to curve)')`) with the real cost. The card already uses `"vignette": {"type": "q-bend"}`.
No new library object and no person: `objects.json` is empty on purpose (see "Objects" below).

**Imports.** `import { acts, timeline, lerp, tremble, between, inOut } from './timeline.js';`,
`import { G, merge, mesh, solid } from '../pieces/shape-kit.js';`, `import { solidProp } from '../pieces/kit-rig.js';`,
`import { many } from '../pieces/kit-things.js';`. No `actor`, no `q-common` label.

**The reed is an arc, drawn once.** Once at setup, build the stalk as 9 segments and keep the geometry; every frame
move the segments along the arc (a `many()` pool of 9 small cylinders, `reedStem`, is fine and one draw call):

```js
const B0 = new THREE.Vector3(0.36 * u, 0, 0.06 * u);            // the base, on the ground
const DIR = new THREE.Vector3(0.82, 0, 0.57).normalize();       // the bow's direction: right and toward the learner
const L = 0.80 * u, TH = 1.4;                                   // 1.4 rad = 80°: the deepest curve turns the tip past horizontal, "far over"
const N = 9, stem = many([[G.cyl(0.045 * u, 0.05 * u, 0.10 * u, 0, 0, 0), 0x6aa832]], N);
stem.name = 'reed';                                             // the goals measure a thing named 'reed'
group.add(stem);
// every frame, with k = bend(v):
const R = TH > 1e-3 ? L / (TH * Math.max(k, 1e-3)) : 0;         // the arc's radius: huge (a straight line) when k = 0
for (let i = 0; i < N; i++) {
  const s = (i + 0.5) / N * L, phi = k * TH * s / L;            // the angle turned so far along the stalk
  const p = new THREE.Vector3().copy(B0)
    .addScaledVector(new THREE.Vector3(0, 1, 0), R * Math.sin(phi))
    .addScaledVector(DIR, R * (1 - Math.cos(phi)));
  stem.set(i, p.x, p.y, p.z, 1);
}
stem.commit();
```

(Integrating the tangent: `R * sin φ` is the height gained and `R * (1 - cos φ)` the sideways reach, so the stalk
keeps its length 0.80 u whatever `k` is; at k = 1 the tip lands at (0.75, 0.56, 0.33) with its direction 80° from
vertical. When `k` is 0 the segments stack straight up, and a sway of `k` = 0.015 tips them 1.2° — check that the idle
sway is visible as a breath, not as a jump: ease `bend`'s first branch with `Math.sin`, never a step.)

**Its tip.** `reedTip` is a separate small mesh (two leaf bars, `mesh(merge([...]), solid(0x86c34a))`,
`tip.name = 'reedTip'`) placed every frame at the arc's end, `s = L`, turned to the arc's direction there
(`lookAt` the point a little further along the arc, or set `tip.rotation.z = -k * TH` and `tip.rotation.y` toward DIR).
The five leaves lower down are the same shape at `s = 0.45 L, 0.58 L, 0.70 L, 0.82 L, 0.92 L`, alternating sides
(their own `many()` pool, `reedLeaves`, colour #6aa832's lighter #86c34a — not measured by any goal).

**The gust.** `const gust = many([[G.box(0.30 * u, 0.012 * u, 0.012 * u, 0, 0, 0), 0xe8f4ff]], 3); gust.name = 'gust';`
`gust.userData.flies = true;` (it is in the air on purpose), and every frame:

```js
const g = inOut(v, 0.9, 0.8, 1.7, 0.15);                  // 0, up, 0 again between 0.9 and 1.85
for (let i = 0; i < 3; i++) gust.set(i, lerp(0.02, 1.05, between(v, 0.9 + 0.12 * i, 1.6 + 0.12 * i)),
  [0.30, 0.52, 0.74][i] * u, (0.16 + 0.02 * i) * u, g);   // left to right, at three heights, in FRONT of the reed (z 0.16-0.20) so they pass before it, never through it
gust.commit();
```

**The loose leaves.** `const leaves = many([[G.box(0.14 * u, 0.04 * u, 0.012 * u, 0, 0, 0), 0x9ccf55]], 2);`
`leaves.name = 'leaves'; leaves.userData.flies = true;` and every frame, from the tip's live position `Tp`:

```js
for (let i = 0; i < 2; i++) {
  const q = between(v, 2.7 + 0.12 * i, 3.5 + 0.15 * i);    // 0 before, 1 when it is gone
  leaves.set(i, Tp.x + (0.18 + 0.08 * i) * u * q, Tp.y - 0.43 * u * q * q + 0.06 * u * Math.sin(Math.PI * q),
    Tp.z + 0.11 * u * q, q <= 0 || q >= 1 ? 0 : 1 - 0.6 * q);   // starts at the tip, ends near (1.0, 0.15, 0.44)
}
leaves.commit();
```

**Nothing else.** No ground strip, no label, no burst, no particles from the strokes, and no motion of the kanji
(`stage.glyph` stays as it is: the recipe's motion is `none` and the word must stay readable). Keep the reed's
segments overlapping (0.10 u long each, 9 of them over 0.80 u) so no gap opens where the arc bends.

**Objects.** `objects.json` is `[]` on purpose. The thing this card's meaning rests on is a *deformation*: a straight
stalk becoming an arch and back. An object task makes one static shape (its `opts` are built-in states, not frames),
so an object `bend-reed` could only be a straight reed or a bent reed, never the bend — and the bend is the whole
card. The reed is therefore plain kit shapes in the layout (five jointed cylinder segments 0.80 u tall and 0.056 u
thick in total, and one box for its tip cluster), measured by `plan_check` like anything else, and `big` / `sees` /
`rests` / `moves` goals pin it down at the numbers this plan checked.

## The layout block (what `plan_check` measures)

`plans/qwen/qplans/165-magaru/layout.json`: the reed is **five jointed cylinder segments** `reed1` … `reed5`
(`"cyl": [0.028, 0.16]` each, #6aa832) plus the tip box `reedTip` (`"box": [0.24, 0.06, 0.02]`, #86c34a). A rigid
stalk tipped over reads as a *tilted stick*, not a curve, so the blockout instead traces the built arc: every key
puts each segment's bottom on the arc at `s = 0.16·i` and rolls it by the arc's tangent angle there (`turn` −35° on
every segment puts the bow's plane right-and-toward-the-learner, `roll` = −tangent degrees). At rest the five stack
exactly (bottoms y 0.016, 0.176, 0.336, 0.496, 0.656; the tip's key at (0.36, 0.81, 0.06)) — one straight stalk.
At the deepest curve (keys 2.6 and 3.3, the arc at k = 1, R = 0.571) the bottoms and rolls are (0.36, 0.016, 0.06)
0 · (0.378, 0.174, 0.073) −16 · (0.432, 0.320, 0.110) −32 · (0.516, 0.441, 0.168) −48 · (0.625, 0.530, 0.244) −64 ·
tip (0.749, 0.579, 0.330) −80 — a visible fan of joint angles, i.e. a curve, with the tip's own direction past
horizontal. Mid-keys at 2.05 and 3.75 ride the same arc at k ≈ 0.7 and k ≈ 0.35 so the bow and the whip travel the
arc, not a straight line. `reed1` is static (`"at"`) and carries the `rests` goal; `reed2` … `reedTip` carry
`"flies": true` — a blockout-only exemption: when the stalk is arched, a ray straight down from a middle segment
misses the segment below and inspect would call it FLOATS ABOVE or SUNK INTO its neighbour; the built reed is one
continuous arc and **its base is on the floor at y 0** and stays there (only its arc bends). The blockout reed sits
0.016 u above the ground line so the base cylinder's bottom edge does not sink into it. The gust is a flying box
whose streaks run at z 0.16 – 0.20, **in front of** the reed (never through it), visible 0.85 – 1.75; the loose
leaves are a flying box, `hidden` 2.7 – 3.65, their first key the tip's own place at 2.7 s, (0.78, 0.58, 0.33), so
they leave from where the stalk is. Its keys and the built beats use the same seconds: bow in 1.5 → 2.6, hold to
3.3, whip back 3.3 → 4.2, straight and still from 5.4.

Measured with `node scripts/plan-check.mjs w1239730 plans/qwen/qplans/165-magaru/layout.json --goals
plans/qwen/qplans/165-magaru/goals.json`: **15 of 15 checkable goals PASS** (the two picture questions are BUILD),
`no measured faults at any moment`, no snaps, the loop ends where it starts, and every move has a cause. The reed
shows **28%** as big as the kanji from the seat (goal asks 8), 100% visible, 100% of the kanji visible, its base
touching the ground line at every moment, and the tip moves right 0.39 u, toward the learner 0.27 u and down
0.23 u while it bows, holds still (0 u, 0°) from 2.7 to 3.25 and comes back left 0.39 u. From the seat the held
curve reads as an arch with its tip turned past horizontal — the picture the probe asks about.

## Goals (`goals.json`)

| goal | what it proves |
|---|---|
| `big reed >= 8` | the reed is a thing you cannot miss: it shows at least 8% as big as the kanji from the seat |
| `visible reed >= 70`, `visible kanji >= 95` | the reed is not covered and the word stays readable |
| `rests reed on ground` | its base is on the floor, not floating and not sunk |
| `sees reed >= 60` at t 1.2 – 4.4 | nothing hides it while it bends |
| `moves reedTip >= 0.3 right` and `>= 0.2 down`, t 1.5 – 2.6 | **the cause and the shape**: the tip really travels out and down (measured 0.39 right, 0.23 down on the layout) |
| `still reedTip <= 0.05`, t 2.7 – 3.25 | the curve is held long enough to read (the payoff's 0.7 s) |
| `moves reedTip >= 0.3 left`, t 3.4 – 4.3 | it springs back: the bend is not permanent (not a break) |
| `reedTip` back at (0.36, 0.80, 0.06) at t 0.15 – 0.8 and t 5.5 – 6.4 | straight at the start and straight at the end: the loop closes |
| two picture probes at t 2.9 and the strip [0.4, 2.9, 5.0] | it reads without the word: an arch in the wind, straight → arched → straight |

## Lint notes

- `looks`: answered — there is no person in the scene, so no `looks` goal; the reed's attention is the wind itself.
- `rests`: answered — the reed's base is the stalk's own bottom on the floor line (y 0), and the three lifts the plan
  allows never overlap in time: the 0.008 u idle sway lives only in 0 – 0.9, the 0.012 u tremble only in the held
  curve 2.6 – 3.3, and the 0.02 u settling sway only in 4.2 – 5.4 (damping to 0), so the most the base ever lifts at
  one moment is 0.02 u, under the 0.025 u the rule allows; the builder keeps every lift inside that.
- `flies`: answered twice — `gust` crosses **in front of** the reed on purpose (z 0.16 – 0.20): wind that stops
  short of the thing it bends would bend nothing, and the streaks are 0.012 u thin, so they read as air moving past,
  not as a bar through it. And `reed2` … `reedTip` carry `"flies": true` in the layout only: a blockout proxy of a
  bending stalk is five rigid segments, and when the stalk is arched a ray straight down from a middle segment
  misses the segment below, so inspect would call it FLOATS ABOVE (or SUNK INTO its neighbour); the exemption is for
  the proxy, and the built reed is one continuous arc rooted at the ground (`rests` still measures `reed1`, which is
  not exempt and touches the ground line at every moment).
- Blockout shapes: the reed is five plain cylinder segments (`reed1` … `reed5`) plus one tip box in `layout.json`,
  not `"make"` code, and `objects.json` is `[]`: see "Objects" below for why the meaning's key thing cannot be an
  object task's shape. The segments trace the built arc at every key (see "The layout block"), so the held curve
  shows a fan of joint angles — a curve, not a tilted stick — at the real sizes (0.80 u tall, 0.056 u thick).
- `probe`: answered — the two picture questions are in `goals.json` (the key thing at t 2.9 and the payoff as a
  strip [0.4, 2.9, 5.0]); the word 曲がる and its meaning never appear in a question's text, only in the answers.
- Similarity: the deck's only other gust card is the one where a gust blows a boy's headwear off; this scene has no
  person, no contact and nothing flying away but two leaves, and its action is a plant arching and springing back,
  so the pair scores scene-level, not look-alike.

## Commit

`曲がる: a reed bows over into a curve in the wind and springs back (plan 165)`, then the report
`plans/qwen/done/165-plan-magaru.md` as the README says.