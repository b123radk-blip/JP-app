# Report: 074b-toru-build

## What I changed

- `src/effects/vignettes/q-photo2.js`: replaced the stub with the scene, exactly as plan 074 describes (a man at
  (0.98, 0, 0.02) turned −73° holds a chunky camera with both hands at its sides; he raises it 0.14u to y 0.54 at
  1.0–1.6, holds it dead still 1.6–4.6, lowers it 4.6–5.2; a white-gold `burst` flash pops at the lens 3.45–4.15;
  at 3.6–4.0 the girl at (0.38, 0, 0.22) turned +70° throws both hands up 0.49u, feet planted, held to 5.4, down by
  5.8; both watch each other with one long `alive` look each, 0.4–6.2; loop 7, everything back at the t = 0 pose by
  t = 7). Four numbers in the plan's kit-call code did not run as written and I fixed them (below, all inside the
  code the plan gave me — README rule 5):
  1. **`B.maxX +` on every x.** The plan's table says "x from the word's right edge", and the checked layout's
     blockout adds `B.maxX` (blockout.js: `holder.position.set(B.maxX + x * u, ...)`), but the effect group's origin
     is the kanji's middle. Written as plain group-space x the whole scene sat ~0.74u left: the girl overlapped the
     word (goal `the word is in view` failed at 89%) and nothing else was where the plan measured it.
  2. **`between` takes (start, end), not (at, dur).** The plan wrote `between(v, 1.0, 0.6)` etc. (dur style); the
     repo's `between(v0, a, b)` ramps a→b, so those ran backwards and the camera never moved (both `moves` goals
     failed at 0u). Converted to the plan's own beat seconds: raise `between(v, 1.0, 1.6)`, lower
     `1 - between(v, 4.6, 5.2)`, flash up `between(v, 3.45, 3.6)`, flash down `1 - between(v, 4.0, 4.15)`.
     (`between` lives in `./helpers.js`, not `./timeline.js` as the plan's import line said — imported from there,
     as q-pour does.)
  3. **`group.localToWorld` on every IK target.** `handTo`, `grip`'s centre and `alive`'s `look` are world points,
     and the effect group sits at the kanji's height (q-shower's comment: "the effect group sits at the kanji's
     height" — it converts with `group.localToWorld` too). Passed group-local, every grip/handTo/look silently
     missed: his hands hung at his sides and her hands-up goal measured 0.05u up. Mesh and actor *positions* stay
     group-local (correct); only the IK targets are converted.
  4. **The flash holds full size to t+4.0 and the grip radius is 0.14u.** The plan's pop formula shrinks from 3.95,
     which made the flash show 4% at t+4 — its own `big: flash` goal measures through t+4.0 and failed (the checked
     layout kept the flash full to 4.15, which is where the goal's 8% came from). I delayed the shrink to
     4.0–4.15: still gone by 4.15 as the plan says. And `clear: guy`/`clear: camera` flagged 5 skin points of his
     right fist inside the camera at t+5.5; the plan's own fix hint says "move the fists out along DIR_L/DIR_R
     (raise r to 0.14 * u), never the camera up" — done; the touches goals still pass at 0.012–0.029u (≤ 0.04).
- `src/effects/vcat-qw.js` (line 33): the catalog line, as the plan writes it:
  `VM(pdc('guy') + pdc('gal2') + 2, '撮る (guy, gal2): …', ['guy', 'gal2'])`.

## Where I left the plan, and why

Nowhere — every goal passes and every beat of the plan is in the timeline. The four code fixes above are the only
deviations, all inside numbers the plan gave me, and each is what the plan's own goals/beat table require (see
above). One honest note for Opus: her hands-up targets (0.45/0.31, 0.76, 0.10/0.34) put her fists at head height
beside/before her head, and from the learner's seat at t+3.8 they read more like "reaching toward the flash" than
"thrown up in the air" — the goal (`up 0.49u`) passes and nothing faults, but if Opus wants a more joyful read the
targets are hers to change (higher and wider apart, still clear of her head — the pose-a-person limit is "beside
the head, never over the face").

## Rounds

- Round 1 (plan's code as written): **15 of 23 PASS**. Camera never moved (between dur/end), whole scene 0.74u left
  of where the plan measured (missing B.maxX), IK targets in group space instead of world (no localToWorld).
- Round 2 (fixes 1–3 above): **20 of 23 PASS** — all motion and reach geometry right; flash 4% at t+4 and the right
  fist 5 points into the camera at t+5.5 left.
- Round 3 (fix 4 above: flash full to 4.0, r 0.14u): **23 of 23 PASS**, no snaps, no faults. Done.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-photo2.js` and `node --check src/effects/vcat-qw.js`: silent (exit 0).
- `npm test`: `ℹ fail 0` … `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` … `recipe check ok`
- `node scripts/check-piece-costs.mjs vignette "^q-photo2$"`: `728 recipes, 0 cost mismatches`
- `node scripts/motion.mjs w1298790 --loop 7`: `none: everything moves smoothly, through the wrap and the strokes finishing`;
  Motion goals `10 of 10 PASS`. Beat timeline held against the plan line by line: guy head turns 15° at t+0.4–0.77
  and back 17° at t+5.83–6.27 (the look, 0.4–6.2 ✓); gal2 head 18° at t+0.47–0.8, back at t+5.83–6.13 ✓; camera
  `t+1-1.6: moves up 0.14`, still to t+4.6, `t+4.6-5.2: moves down 0.14` ✓; his hands ride it (up 0.12 at t+1–1.6/1.7,
  down 0.11–0.12 at t+4.47–5.2) ✓; gal2 right hand `t+3.6-4: moves up 0.5`, left hand `t+3.6-4.57: moves up 0.49`,
  both down by t+6.07–6.17 ✓; gal2 feet 0u all loop (planted) ✓. The flash is a scale pop (not a move), checked by
  the seat goals instead (8% at t+4).
- `node scripts/check_goals` (final, committed state): `All checks: 23 of 23 PASS (with motion, seat and code checks)`;
  code check `0 errors, 0 warnings`; Snaps `none`; whole loop `no measured faults at any moment`.
- `node scripts/orbit.mjs w1298790 --times 1.4,2.8,3.8 --out plans/qwen/renders/074-toru.jpg`: rendered.
- `node scripts/inspect.mjs w1298790 --goals plans/qwen/qplans/074-toru/goals.json --loop 7 --times 0.5,1.4,2.8,3.8,5.0,6.5 --out plans/qwen/renders/074-toru`: exit 0.

The last Goals lines (from the final check_goals / inspect run):

```
PASS the camera shows big: shows 7% as big as the kanji (needs ≥ 5)
PASS the flash goes off at the lens at the payoff (t+3.6 to t+4): shows 8% as big as the kanji (needs ≥ 5)
PASS the learner sees dad: 94% visible (needs ≥ 85)
PASS the learner sees the girl: 100% visible (needs ≥ 85)
PASS the word is in view: 100% visible (needs ≥ 95)
PASS the camera reads: 90% visible (needs ≥ 25)
PASS nothing passes into dad: nothing passes into it
PASS nothing passes into the girl: nothing passes into it
PASS nothing passes into the camera (hands at its sides, never in it): nothing passes into it
PASS dad's left hand holds the camera at rest: 0.029u from skin to surface (needs ≤ 0.04)
PASS dad's left hand holds the camera while it is up: 0.024u (needs ≤ 0.04)
PASS dad's right hand holds the camera too: 0.012u (needs ≤ 0.04)
PASS both hands are back on the camera at rest at the end: 0.026u (needs ≤ 0.04)
PASS dad raises the camera up to aim it: camera moves up 0.14u (needs ≥ 0.12)
PASS the camera stays up while the flash goes off and she reacts: drifts up to 0u (needs ≤ 0.02)
PASS dad lowers the camera again at the end: camera moves down 0.14u (needs ≥ 0.12)
PASS the girl's hands fly up when the flash goes off: left hand moves up 0.49u (needs ≥ 0.2)
```

## What I see in the render (each of the six views, one line each, and any fault left)

- **front**: the man holds the dark camera-box with the light lens at his chest with both fists at its sides; at
  t+2.8 it is up at chest-chin height aimed at the girl; at t+3.8 the white-gold star pops at the lens and her arm
  is thrown up toward it. Reads as "taking a photograph".
- **right side**: seen from behind the man (his back to this review camera); the thin vertical line through the
  tiles is the 撮る glyph seen almost edge-on by this camera, not a scene object — the learner's seat never sees it.
- **top**: the two stand side by side with the camera between them at the right height; the glyph is a line from
  above (normal for a top view); nothing floats or sinks.
- **back-left**: both seen from behind-left; the camera is clearly in his hands, the flash pops between them at
  t+3.8; no bodies through things.
- **front-right**: the clearest review angle — kanji, girl, man, camera and flash all readable at every moment.
- **low front**: as front, slightly from below; the camera-up and the flash read the same.
- Fault left: none. (The only oddity is the review camera's edge-on glyph line in the right-side tiles — framing,
  not the scene.)

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run lists no POSSIBLE FAULTS at all:

```
Bodies passing into things (a hand resting ON a thing may show a few points; a head or body inside one is a fault):
  none
No measured faults. Still look at the pictures: the numbers cannot see everything.
```

Whole-loop scan (every 0.5 s, t+0 to t+6.5): `no measured faults at any moment`. Both people touch the ground line;
the camera is held by the man (his hands 0.04–0.05u from it, fists at its sides); the flash is `flies` and hidden
outside 3.45–4.15; guy 94% visible, gal2 100%, the camera 90% (10% behind the man holding it — he is the one
holding it up, meant), the kanji 100%. `held.jpg` (front/left/right, t+0.5) shows the camera sitting against both
palms at its sides, never inside the fists.