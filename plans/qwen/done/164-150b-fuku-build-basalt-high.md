# NOT DONE (written by qwen-watch)

pi ended (1) after 12.7 min without a report. Last lines of its output:

```

```

## Round 2

The round-1 pi session ended before it wrote anything (the file above was the watcher's stub); `src/effects/vignettes/q-blow.js`
was still a debug stub with two marker spheres, which is why every pinwheel/blades/hand goal failed. I built the scene from
the plan, exactly as its Code section gives it:

- Replaced the stub with the real `q-blow` scene: the girl (`actor('gal2', TEEN * u)` at (1.00, 0, 0.10), `rotation.y = -0.45`),
  `pose('Idle', t)` then `p.turn('Torso', 0, 0, 0.14 * w)` then `p.alive(v, { loop: 8.4, look: watchAt, lookK: 1 })` then the
  shield `handTo('R', shieldAt, brace, { out: 0.4, down: 0.6 })` with `brace = between(v, 3.6, 4.0) - between(v, 5.2, 5.6)`;
  the wind number `w` (four gusts); the spin `blades.rotation.z = -spin` (three whole turns); the shiver
  `pw.rotation.z = 0.015 * w * Math.sin(v * 8.976)`; `stage.glyph.rotation.z = -0.06 * w`; the six streaks (`gust`) and six
  leaves (`leaves`, `userData.flies`) `many()` pools on the plan's sweeps.
- The pinwheel is the library object once at setup: `OBJECTS['pinwheel'](u * 1)`, `pw.name = 'pinwheel'`, planted at
  (0.58, 0, 0.06); `blades = pw.getObjectByName('blades')` and, since the goals name it, `blades.name = 'blades'` (the object
  already names its group that; the code check wants the name in this file). The object's file was not touched.
- `watchAt` / `shieldAt` are the plan's two vectors set once; they are passed to `alive` / `handTo` through
  `group.localToWorld(TMP.copy(...))` because the kit takes world points (the vignette holder can be shifted by `at`/`size`).
- The catalog line in `vcat-qw.js` needed no change: `VM(pdc('gal2') + 4, ...)` already counts the girl, the pinwheel
  (its objects.json budget) and the two pools; `check-piece-costs` says 0 mismatches.

Checks (real last lines):

- `node --check src/effects/vignettes/q-blow.js` — nothing.
- `npm test` — `fail 0`, `content check ok: 855 cards ...`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-blow$"` — `746 recipes, 0 cost mismatches`.
- `check_goals` (w1370760, loop 8.4) — `All checks: 19 of 19 PASS (with motion, seat and code checks)`; Snaps: `none`.
- Full inspect (`--goals plans/qwen/qplans/150-fuku/goals.json --loop 8.4 --times 0.5,1.5,3.0,4.2,5.0,7.0`), Goals lines:

```
## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the pinwheel shows big: 18 moments, e.g. t+0: shows 36% as big as the kanji (needs >= 15)
  PASS the learner sees the girl: 18 moments, e.g. t+0: 100% visible (needs >= 85)
  PASS the learner sees the pinwheel: 18 moments, e.g. t+0: 100% visible (needs >= 60)
  PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs >= 95)
  PASS her shielded hand stays in front of her face (t+4.2 to t+5): 3 moments, e.g. t+4.5: at [-0.06, -0.05, 0.11] from gal2 head (middle)
  PASS nothing passes through the girl: 18 moments, e.g. t+0: nothing passes into it
```

The motion goals from `check_goals`, all PASS: `moves smoothly` (no snaps, the loop ends where it starts), `joints move as a
body can`, `alive` (no frozen interval), `nothing slides by itself`, `the body works with the hands`, `tools go and come back`,
the four blade goals (`still` 0u/0° at 0-0.8 and 6.9-8.3; `180°` at 0.9-1.9, needs 120; `396°` at 3.5-5, needs 260), the two
hand goals (`up 0.38u` at 3.6-4.0, `down 0.38u` at 5.2-5.6, each needs 0.05) and `she watches the pinwheel turn` (face up to
5° off it, needs 30). Code check: 0 errors, 0 warnings.

POSSIBLE FAULTS of the last inspect, and why each is fine:

- `T3 mesh yellow/red: FLOATS ABOVE the ground line (gap 0.49-0.5u)` — T3 is the pinwheel's blade head; its hub is the top
  of the stick (y 0.66, the plan's design: the head stands on the planted stick), so the head is 0.49u up by design. The
  stick itself (T2) `touches the ground line`.
- `T3 ... FLOATS ABOVE mesh stick (gap 0.33u)` at t+3 — same head: at that moment the blades are at 1.2 turns, so the
  lowest blade tip is above the stick's top; the head is attached at the hub, not floating.
- `T3 ... SUNK INTO mesh stick (gap -0.17u)` at t+6 — the head's bounding box reaches 0.17u below the stick's top while a
  blade points down; the blades sweep 0.026u in front of the stick (the object's HEAD_Z), and the fault close-ups
  (`fault3-front/right-t6.jpg`) show no visible interpenetration. The plan says never edit the object's file, so this
  bounding-box overlap of a spinning head against the stick top is left as the verified object designs it.

What I see in the render (`plans/qwen/renders/150-fuku.jpg`, six views, t+1.5/4.2/7): front — the kanji, the planted
pinwheel with its coloured blades, the girl beside it, streaks and leaves sweeping past; right side — the pinwheel edge-on
behind the girl, the thin line under her is the kanji's stroke seen edge-on (review camera, not a fault); top — the blades'
swirl and the leaves; back-left — the head reads clear of the stick; front-right — the whole story beside 吹く; low front —
same as front. At t+4.2 her right hand is up at her face and the blades are mid-whip. A child would see the wind blowing.
