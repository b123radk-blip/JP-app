# Report: 042-plan-ike (planning 池 "pond", card w1421700)

I was the planner this time, not the builder: no scene code was written. The three files are in
`plans/qwen/qplans/042-ike/` (`plan.md`, `goals.json`, `layout.json`), committed as `Qwen plans 池 (task 042)`.

## The idea in one sentence

A small round pond of blue water tilted so the learner sees into it, a duck floating on it, and a fish that leaps clean
out of the water in an arc, slaps back in with a splash, and leaves rings of ripples running across the surface.

## Why a child gets it

The meaning is carried by four things at once, all readable at a glance: the pool itself (153% as big as the kanji on
screen, its top turned 23° toward the learner so you really see a surface and not an edge), the duck sitting on that
surface, the fish coming *out* of it, and the rings that only water makes. Nothing has to be explained: the kanji and its
label stay completely clear (`visible kanji` 100%).

## What the plan says, in numbers

- pond: one `solidProp` (water #2f6fa8 disc r 0.42, 0.07 thick + a stone rim), base centre (0.62, 0.215, 0), tilted 30°
  toward the learner, lowest point 0.005 above the ground line. The plan gives the water's surface as the formula
  `y = 0.276 − 0.577 · (z − 0.035)` so the builder never guesses where the water is.
- duck: model `duck` at 0.22 u, feet (0.45, 0.365, −0.12), turned 20°; it floats **on** the surface (never under it,
  which the inspection would count as a body passing into the pond) and breathes with a 3 s period so the loop closes.
- fish: model `fishOrange` at 0.14 u; out of the water at 0.7 s at the pond's right edge, arc through the apex
  (0.70, 0.63) at 1.25 s, in at (0.48, 0.26) at 1.8 s, then hidden (scale 0) until the loop ends; `flies` while airborne.
- splash: 12 `DROP` drops in a `many()` pool named `splash`, from `rand(i, 0..2)`, 1.8 to 2.6 s; five ripple rings
  (`ripple1..3` on a 2 s stagger filling the 6 s loop, `splashRing1/2` at the landing), each a flat torus grown with
  `scale.set(k, k, 1)` so its band keeps its width.
- reeds: a clump of three blades on the ground at the pond's right edge, (1.14, 0, 0.02).
- No people, nothing worn, no verb template — `Skills: animate-beats, read-from-the-seat, fix-a-failing-goal`.

## What I think could still look unnatural

- **The lean.** A 30° tilt is what makes the water readable from the seat, but a tilted disc can read as a plate on a
  table. That is why the plan merges a stone rim and a darker underside into the one `pond` mesh and says so in the plan
  ("if the pond reads as a blue table, deepen the rim, not the tilt"). Unverified: I never saw a built version.
- **The fish's heading.** The plan says nose-left (`rotation.y = −90°`) with a pitch of 50° up / 40° down and tells the
  builder to check with `look.mjs` which end of `fishOrange` is the nose. A tail-first leap is the mistake to catch.
- **The rings.** A ring that appears at R 0.08 is a size jump, not a move; the plan tells the builder to fade it in and,
  if the motion check still calls it a snap, to set `userData.snaps`. The `big ripple2 ≥ 4%` goal is also my estimate of
  a thin ring's seen pixels (a band of 0.012 u at R ~0.2 is about 7% of the kanji) and has never been measured.
- **The duck's bob is small** (0.012 u) and I gave it no motion goal: too small to measure reliably, so it is a
  judgement call for the builder's render.
- The pond reaches x 1.04 and the reeds stand at 1.14, near the right edge of the picture; the blockout says the reeds
  are 100% visible and the pond 97%, so there is room, but a bigger pond would need re-checking.

## The last plan-check Goals line

```
## Goals the layout can check: 9 of 12 PASS (1 more only once built)
```

The 12 goals: 9 PASS (the lines below), 1 BUILD (`the rings spread over the water`, `big ripple2` — the blockout has no
rings; checked once built) and 3 blank rows, which are the plan's motion goals (`moves` on the fish): `plan-check` prints
the inspect report's PASS/FAIL lines by index over the whole goals list, and the motion goals produce no line in inspect's
report, so they show as empty FAILs in the tally. That is a quirk of `scripts/plan-check.mjs`, not of this plan; the
motion goals are checked by `scripts/motion.mjs` on the built scene.

```
  PASS the pond shows big: shows 153% as big as the kanji (needs ≥ 40)
  PASS the pond's water faces the learner: its top is turned 23° toward you (needs ≥ 20)
  PASS the duck floats on the water, never in it: duck touches T1 mesh pond
  PASS the duck stays on the pond the whole loop: 0u apart (needs ≤ 0.05)
  PASS the duck sits at the back left of the water: 0u apart (needs ≤ 0.12)
  PASS the learner sees the kanji: 100% visible (needs ≥ 95)
  PASS the learner sees the whole pond: 97% visible (needs ≥ 70)
  PASS the fish is above the water at the top of its leap: 0.3u apart (needs ≥ 0.15)
  PASS the reeds stand at the water's edge, in the picture: 0u apart (needs ≤ 0.12)
  BUILD the rings spread over the water: names something the blockout doesn't have (ripple2)
```

The faults the plan-check lists over the whole loop, both about the fish, and both explained in the plan:

```
  - t+0 to t+0.75 (worst at t+0): model fishOrange PASSES INTO mesh pond (blue #2f6fa8): 30 skin points inside it, near the bones Tail
  - t+0.75 to t+1.75 (worst at t+1.25): model fishOrange: FLOATS ABOVE mesh pond (blue #2f6fa8) (gap 0.33u)
```

`blockout.js` sets `userData.flies` only on shapes, never on a model, so the layout cannot show what the built scene
does (`flies` while the fish is out of the water, scale 0 between the leaps). Both faults disappear when the builder
follows beats 6 and 7.

## What I did not do

I wrote no scene code and ran no card check (`npm test`, `inspect`, `motion`, `seat` on the card itself), since the plan
is a plan. I did not open any earlier plan, goals file, layout or report, and not `src/effects/vignettes/q-pond.js`;
everything about the card came from `content/cards/w1421700.json` and the existing catalog line in
`src/effects/vcat-qw.js`, whose description the plan rewrites (it says the fish "swims round under the surface", which
the inspection would count as a body passing into the pond, so the plan has it leap and hide instead).