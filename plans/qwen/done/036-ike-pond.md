# Report: 036-ike-pond

Card w1421700 (池 "pond"), a scene nobody had built before. Every goal PASSes (5 of 5, plus the motion, seat and code
checks: 11 of 11), no snaps, and the whole-loop list holds only the overlaps the plan asks for (a fish swimming in the
water, ripples lying on it, lily pads floating in it) — explained under Inspection. Two numbers differ from the plan;
both were forced by a measurement, and both are listed under "Where I left the plan".

## What I changed

- **`src/effects/vignettes/q-pond.js`** (81 lines, the stub replaced): the scene `q-pond`, exported as `SCENES`, with
  the beat-by-beat comment the plan asks for at the top of the file.
  - **The pond** is one `disc` group at (0.75, floor + 0.30u, 0.10) turned `rotation.x = TILT`, so everything flat in
    it (the water, the stones, the pads, the rings) lies in the tilted plane and the learner sees water, not an edge:
    the water (`pond`) a 0.45u-radius, 0.03u-thick `G.cyl` in #3a7bd5, transparent at 0.8 with `depthWrite` off so the
    fish under it still reads; `stones` a `many()` of 10 grey spheres (0.03u, squashed, each a little bigger from
    `rand(i, 3)`) round the rim; `lilies` two 0.06u green discs, the second with a pink flower; `ripple` a group with
    the two white torus rings. The world height of the water at a z is `surf(z) = floor + 0.30u − (z − 0.10u)·TAN`,
    the plan's surface formula with the tilt actually built (see below), and every actor is placed with it.
  - **The fish** (`createModel('fishOrange', { height: 0.12 * u })`, named `fishorange`, `pose('Swim', t)` every frame)
    runs a 0.2u-radius circle round the pond's middle, one lap every 4 s (`a = 2π·v/4`), its middle 0.02u above the
    tilted surface at its own (x, z), yawed `-a` so its nose points along the way it swims (the model swims along +z as
    it stands). It leaps 4.0–4.8: `0.35u·sin(π·leap)` up on top of the lap, and its nose tips with
    `-0.5·sin(2π·leap)` — up as it rises, over at the top, down as it drops back in. That curve is zero at both ends of
    the leap and zero for the rest of the loop, so the swim before and after it is never jerked by a pose that switches
    on and off (see the last round below).
  - **The splash**: `many(DROP(u, 0xf4fbff), 12, 0.9)`, 12 drops out and up from the landing spot 4.8–5.2
    (`r = 0.03 + 0.11·p`, `y = 0.12u·4p(1−p)`, each with its own angle from `rand(i, 5)`), then gone.
  - **The ripples**: two `G.torus` rings in #e8f4ff lying on the water (`rotation.x = −π/2`, 0.006u above it), the
    first 4.8–6.4 and the second 5.1–6.7, radius `0.03 + 0.27·√k` (fast at first, as the plan says) with the opacity
    `0.9·(1−k)^1.5` fading as they grow, and `visible` only while `0 < k < 1`.
  - **The duck** (`createModel('duck', { height: 0.16 * u })`, named `duck`) floats at (1.05, z −0.20), turned
    −0.4 rad (facing the learner, a little toward the kanji), bobbing 0.015u and rocking `0.09·sin(2π·v/8 + 0.7)`
    (±5.2°) all loop, with `0.05·bump(v, 5.4, 0.8)` of extra rock from 5.4 to 6.2 as the ripples pass it.
- **`src/effects/vcat-qw.js`**: the cost only — `VM(pdc('fishOrange') + 12, …)`; the description and the models
  (`['fishOrange', 'duck']`) are as the plan left them. The built scene is 22 draw calls, 0 particle slots, 2 lights.

### Rounds (`check_goals` with the plan's goals file, loop 8, after each change set)

1. **First build from the plan**: the position goals FAILed. The plan's y values are measured from the **bottom of the
   kanji**, not from 0: with the scene's own origin the whole pond sat about 0.5u too high (the kanji's box runs from
   `B.minY` to `B.maxY`). Fixed by measuring everything from `const floor = B.minY` (`surf(z)`, the disc's y, the
   stones, the pads, the fish, the duck).
2. **The pond's tilt**: at the plan's 35° the goal `the pond's top faces the learner` measured **24°, under its 25°**.
   Raised to 37° (`TILT = 0.6458`): it now measures **30°** at every moment.
3. **The ripples** were invisible after the splash: the rings' opacity went to 0 before they had spread. Now they are
   `visible` only inside their window and fade with `(1−k)^1.5`; the seat goal `the ripples show after the splash`
   (t+5 to t+5.6) went from 0% to **58–93% seen**.
4. **The duck's rock**: its turn over the loop measured 13°, over the `still` goal's 12°. The base rock came down to
   ±5.2° and the ripple bump to ±2.9°: it now measures **11°** worst near t+5.7, and still drifts 0.02u.
5. **The fish's attitude** (the last round): see "Where I left the plan" — it swam tilted with the disc, which made it
   read as a vertical sliver twice a lap. Now it lies flat while it swims. All 11 checks PASS after this round.
6. Tried with `try_value`: the water's opacity 0.8 → 0.5 (to show the fish under it better). Nothing changed in any
   goal or fault, so 0.8 stayed (the plan's own reading of "blue water").

## Where I left the plan, and why

1. **The pond's tilt: 37° (0.6458 rad) instead of the plan's 35°**, and the water's slope with it
   (`TAN = 0.7536` = tan 37°, not tan 35°). The goal `the pond's top faces the learner` needs its top turned ≥ 25°
   toward the learner; the plan's 35° measured **24°** and the goal FAILed. At 37° it measures 30° at all 18 moments.
   Everything else about the pond is the plan's: radius 0.45u, 0.03u thick, #3a7bd5, middle at (0.75, 0.30, 0.10), the
   10 stones on the rim, the two pads at (0.55, z 0.35) and (0.95, z 0.30) (measured: their centres are exactly
   [0.55, 0.12, 0.35] and [0.95, 0.16, 0.3]).
2. **The fish lies flat while it swims instead of being "tilted with the pond"** (the plan: "its middle 0.02u above the
   surface at its (x, z), tilted with the pond"). Its *position* still follows the tilted surface exactly, 0.02u above
   it, but its *attitude* is level. Pitched with the disc, its nose points 37° down all the way round, and twice a lap —
   when it swims toward or away from the learner — the fish is seen end-on and reads as a vertical orange sliver, not a
   fish (that is what the first orbit sheet showed at t+0.5 and t+4.4; the committed sheet after the change shows a
   fish in every view). The plan's own read ("a fish swims round and round in it") wants the fish to look like a fish.
   Its nose still tips through the leap, up then down, as the plan says.

Everything else is the plan's: the sizes, colours and names, the fish's circle and its 4 s lap, the leap 4.0–4.8 and
its 0.35u, the 12 drops 4.8–5.2, the two rings 4.8–6.4 and 5.1–6.7 spreading 0.03 → 0.3u, the duck at (1.05, −0.20)
bobbing 0.015u and rocking more 5.4–6.2, and nothing moving while the strokes draw.

One note for Opus: the plan's y numbers are **heights above the kanji's bottom**, and the scene's group origin is not
there, so the code measures from `stage.box.minY`. If a later plan gives y values the same way, that is the convention
to read them with.

## Checks

`node --check src/effects/vignettes/q-pond.js` and `node --check src/effects/vcat-qw.js`: printed nothing.

`npm test`, last lines:

    ℹ tests 72
    ℹ pass 71
    ℹ fail 0
    ℹ cancelled 0
    ℹ skipped 1
    ℹ duration_ms 732.1624
    content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
    deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
      0 pair(s) at or above 0.72
    recipe check ok

`node scripts/check-piece-costs.mjs vignette "^q-pond$"`:

    704 recipes, 0 cost mismatches

(the first run said MISMATCH — built 16 draw calls for the scene's own pieces, declared 10; the catalog now says
`pdc('fishOrange') + 12`, and the built card is 22 draw calls.)

`motion` (loop 8) — **Snaps: none** ("everything moves smoothly, through the wrap and the strokes finishing"). Beat
timeline against the plan's beats:

    pond, lilies: still
    ripple: disappears at t+6.4 | appears at t+6.7
    fishOrange: t+0-8: moves out and back (up to 0.4u, 180°)
    duck: t+5.33-6.17: moves out and back (up to 0.02u)

- `pond, lilies: still` — the pond, its stones and the pads never move, as the plan says.
- `fishOrange: t+0-8 … up to 0.4u, 180°` — the tool gives each named thing's *net* movement per segment: 0.4u is the
  diameter of the fish's 0.2u circle and 180° is half a lap, so the fish goes out and comes back over the loop and
  ends where it started. Its lap is measured separately by the goal `the fish swims round the pond (t+0 to t+4)`:
  **360° unwrapped, 0° between where it began and ended**. The leap shows inside that segment; `check_goals` measures
  it on its own: **up 0.26u from t+4 to t+4.4** (needs ≥ 0.25).
- `duck: t+5.33-6.17` — the extra rock as the ripples pass (the plan: 5.4–6.2), within 0.2 s and the right size
  (0.02u). The all-loop bob (0.015u) is under the tool's 0.02u listing threshold.
- `ripple: disappears at t+6.4 | appears at t+6.7` — those two moments are the plan's own ring ends (4.8–6.4 and
  5.1–6.7); the tool does not list the rings' starts, so I checked them another way: the seat goal
  `the ripples show after the splash` PASSes over t+5–5.6 (58% seen), the seat says the rings are 93% seen at t+5.4,
  and renders at t+6.8, 7.1, 7.4 and 7.9 show no white on the water. The splash itself (4.8–5.2) is not on the
  timeline either (a `many()` pool); renders at t+4.85, 5.0 and 5.2 show twelve drops out of the water at 5.0 and
  none at 5.2.

`seat` (loop 8) at t+0.5, 2, 4.4, 5.4, 6.5 — what the learner sees: the kanji at x 42–58.4, y 27–46.1; the pond at
x 61.4–81, y 29.6–44.4 (**77.5% of the kanji's height, 119.5% of its width**), 1.28 kanji widths to its right and
clear of the meaning label (which sits at y 47.6–53.9 under the kanji, with nothing of the scene under it); the duck
20.9% of the kanji's height at the pond's far edge; the fish 17–20% of the kanji's height and **91–100% seen from the
seat** (the rest behind the pond's own water when it is on the far side); the rings 35% of the kanji's height at t+5.4
and 53% at t+6.5, 93% seen.

## What I see in the render

`plans/qwen/renders/036-ike-pond.jpg` (six angles, t+0.5 and t+1.5):

- **front**: the kanji 池, and to its right a round blue pond seen from above, ringed with grey stones, two green lily
  pads (one with a pink flower), an orange fish in the water and a white duck at the far edge. Reads as "a pond".
- **right side**: the pond edge-on as a tilted blue bar with the fish on it and the duck above — the review camera is
  level with the water here; from the seat the same water reads as a surface (its top turned 30° toward the learner).
- **top**: straight down on the tilted disc: the stones round the rim, the two pads, the fish. (The grey line across
  it is the app's own recipe text seen from that camera, not a scene object — I checked with a close look.)
- **back-left**: the pond from behind, the duck on its far rim, the kanji's strokes; nothing floats or sinks.
- **front-right**: the closest to the learner's view: kanji, pond, fish, duck, both pads.
- **low front**: the same read as the front from below; the pond's near rim on the ground line.

Learner's views (`plans/qwen/renders/036-ike-pond/t0.5-learner.jpg`, `t4.4-learner.jpg`, `t5.4-learner.jpg`): at
t+0.5 a still pond with a fish in it; at t+4.4 the fish above the water; at t+5.4 two white rings spreading over the
water with the fish back in it and the spray around. Would a child see a pond? Yes — and at t+4.8–6.7 the same view
gives the jump, the splash and the ripples, which is the whole story the plan asks for.

## Inspection

`node scripts/inspect.mjs w1421700 --loop 8 --times 0.5,2,4.4,5.4 --goals plans/qwen/goals/036-ike-pond.json --out
plans/qwen/renders/036-ike-pond` (report in that folder).

**Goals: 5 of 5 PASS** — the report's lines:

    PASS the pond's top faces the learner: 18 moments, e.g. t+0: its top is turned 30° toward you (needs ≥ 25)
    PASS the pond shows big: 18 moments, e.g. t+0: shows 185% as big as the kanji (needs ≥ 40)
    PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
    PASS the fish is over the pond all the time: 18 moments, e.g. t+0: at [0.2, 0.08, 0] from 0.75,0.3,0.1
    PASS the duck floats on the pond: 18 moments, e.g. t+0: at [0.3, 0.3, -0.3] from 0.75,0.3,0.1

and from `check_goals`, the motion and seat goals and the seam: **no snaps**; `fishOrange` turns 360° in t+0–4; moves
up 0.26u in t+4–4.4; the `duck` drifts 0.02u and turns 11° over the loop (needs ≤ 0.05u, ≤ 12°); the learner sees the
fish 87% or more while it swims and the ripples 58% or more after the splash. Code check on the scene file: 0 errors,
0 warnings.

**POSSIBLE FAULTS over the whole loop (every 0.5 s, t+0 to t+7.5) — every one is the plan's own design:**

    - t+0 to t+7.5 (worst at t+0): mesh green #3c9a40: SUNK INTO mesh pond (blue #3a7bd5) (gap -0.03u)
    - t+0 to t+0.5, t+3.5 to t+4.5, t+7.5 (worst at t+4.5): model fishOrange: FLOATS ABOVE mesh pond (gap 0.37u)
    - t+0 to t+0.5, t+3.5, t+7.5 (worst at t+0): model fishOrange PASSES INTO mesh pond: 10 skin points inside it,
      near the bones Tail
    - t+1.5, t+2.5, t+5.5, t+6.5 (worst at t+1.5): model fishOrange PASSES INTO mesh pond: 14 skin points inside it,
      near the bones Face
    - t+2, t+6 (worst at t+2): model fishOrange PASSES INTO mesh pond: 4 skin points inside it, near the bones Spine1
    - t+5 to t+6.5 (worst at t+6.5): mesh white #e8f4ff: SUNK INTO mesh pond (gap -0.18u)
    - t+6 (worst at t+6): model fishOrange: 80% visible (20% behind the pond); shows 2% as big as the kanji

- **The lily pads "SUNK INTO" the water by 0.03u** all loop: the pads' undersides are exactly at the water's top
  surface; the 0.03u is the water's own thickness in the boxes' comparison. A pad floating on water is the plan's
  ("lying on the water").
- **The fish "FLOATS ABOVE" / "PASSES INTO" the pond**: the plan says the fish swims *in* the water with its back just
  above the surface, so its body is part inside and part outside the disc at every moment — and at t+3.5–4.5 it is in
  the air over the water, mid-leap, which is the goal `the fish leaps up out of the water`. The plan also says so: "The
  fish passing a little into the water disc is expected (it swims in it); a fish wholly under the disc is not". It is
  never wholly under: the seat sees 87–100% of it while it swims (the goal's bar is 50%), because the water is
  transparent (0.8, `depthWrite` off).
- **The ripple rings "SUNK INTO" the pond** 4.8–6.7: they lie *on* the water, 0.006u above it, and as they grow to
  0.3u their boxes reach into the disc's box. Ripples on water are the plan's beat.
- **`fishOrange: 80% visible, shows 2% as big as the kanji` at t+6**: at that moment the fish is on the far side of
  the pond, seen end-on and small — 80% of it still shows and the goal's bar is 50%. It is 6–19% of the kanji's size
  and 89–100% visible at the other moments (t+0.5, 2, 4.4, 5.4).

The duck is listed in the report's per-moment table as "high in the air above the ground line (gap 0.53u)" — it floats
on the *tilted water* 0.53u above the ground, which is what the goal `the duck floats on the pond` measures (PASS at
all 18 moments); it is not in POSSIBLE FAULTS at any moment. The stones, the water and the kanji are clean: the pond
"touches the ground line", the kanji 100% visible.

## What I could not check from here

No headset. The scene is measured and rendered only: whether the pond reads as water at arm's length in the headset,
whether the fish reads as a fish while it swims end-on twice a lap, and whether the leap and the ripples are big enough
to notice when they move are for brad to check.