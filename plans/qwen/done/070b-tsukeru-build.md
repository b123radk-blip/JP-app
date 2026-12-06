# Report: 070b-tsukeru-build.md

## What I changed

- `src/effects/vignettes/q-switch-on.js`: replaced the stub with the scene exactly as the plan writes it — the woman
  (`gal3`, ADULT·u) at (0.76, 0, 0.10)·u turn 0, the merged wall (panel + plate) and the separate merged lamp (arm +
  cord, `flies`) about the panel's bottom middle at (1.09, 0, −0.28)·u, the red knob on the plate's face (the only
  mover, 0.62 → 0.71 → 0.62 via `inOut(v, 1.5, 0.4, 3.8, 0.4)`), the bulb hanging from the cord (emissive on while
  `v >= 1.9 && v < 4.2`, a pure function of v), the halo disc behind the bulb (`pop`ped with
  `inOut(v, 1.9, 0.4, 4.15, 0.3)`), the star burst in front of it (`pop`ped 1.9–2.7), the head turns/nods/glance, the
  hop, and the left-hand press (`grip`, k = 1 the whole loop, r 0.032·u, `toward` (1, 0, −0.35)). Loop 7.
  One deviation from the plan's sketch, forced: the plan's `a.grip('L', knob.position, …)` passes the knob's **group
  space** position, but `grip`/`handTo` work in **world** space and the effect group carries a translation
  (`effect.group.position.y = Y.kanji` in `src/app/card-player.js`) — with the raw local position the hand never
  reached the knob (measured 0.4u away, 0 of 475 skin points touching). I convert it like `q-polish.js` does ("grip
  wants world space"): `KV.copy(knob.position); group.localToWorld(KV); a.grip('L', KV, …)`. The `toward` direction needs no conversion
  (the group has no rotation). Everything else is the plan's numbers unchanged.
- `src/effects/vcat-qw.js`: the catalog line, as the plan dictates:
  `'q-switch-on': VM(pdc('gal3') + 6, 'つける (gal3): a woman at night pushes a red switch knob up on the wall beside her; the bulb above it lights up yellow with a halo and a star pop, she looks at it and nods; she pushes the knob back down and the light goes out', ['gal3'])`.

## Where I left the plan, and why

Nowhere. Every number, name and beat in the plan is in the code; the only difference from its code sketch is the
world-space conversion above (without it the `touches` goal cannot pass — the plan itself warns the touch gap must
stay ≤ 0.015u).

## Rounds

- Round 1: built the scene exactly as the plan's sketch → 12 of 13 PASS; `touches` FAIL (hand 0.40–0.45u from the
  knob at t+1.6–1.95, 0 of 475 skin points within 0.01u — the grip was getting group-space coordinates).
- Round 2: `group.localToWorld` on the grip centre (q-polish's fix) → **13 of 13 PASS**, no other change.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-switch-on.js`, `node --check src/effects/vcat-qw.js`: printed nothing.
- `npm test`: `ℹ fail 0`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-switch-on$"`: `718 recipes, 0 cost mismatches`.
- `motion` (loop 7): `none: everything moves smoothly, through the wrap and the strokes finishing`. Timeline vs the
  plan's beats: knob up 0.09 at t+1.53–1.87 and down 0.09 at t+3.83–4.17 (plan 1.5–1.9 / 3.8–4.2) ✓; left hand rides
  it (up 0.09 at t+1.5–1.9, down 0.09 at t+3.83–4.17) ✓; head turns up ~21° at t+2.17–2.67, back by t+4.57 ✓; two
  nods at t+2.93–3.6 ✓; hop t+2.2–2.6 (hips/feet out and back, 0.08u) ✓; the glance t+5–5.87 (13° up, 12° back) ✓;
  the knob is the only prop that moves, wall/lamp/bulb `still` ✓.
- Final `check_goals` (also the inspect run's Goals section): **13 of 13 PASS** —

```
  PASS the bulb shows big: 15 moments, e.g. t+0: shows 12% as big as the kanji (needs ≥ 8)
  PASS the halo shows when the light is on (t+2.3 to t+4): 4 moments, e.g. t+2.5: shows 6% as big as the kanji (needs ≥ 6)
  PASS she is fully in the learner's view: 15 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the word is in view: 15 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes into her (the wall, the knob and the bulb stay off her body): 15 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself
  PASS the body works with the hands
  PASS tools go and come back
  PASS she pushes the switch knob up (t+1.5 to t+2): knob moves up 0.09u (needs ≥ 0.07; all of it: up 0.09)
  PASS the knob stays up: the light stays on while she looks at it (t+2 to t+3.7): knob drifts up to 0u and turns up to 0° (needs ≤ 0.015u, ≤ 5°; worst near t+2)
  PASS she pushes the knob back down and the light goes out (t+3.8 to t+4.3): knob moves down 0.09u (needs ≥ 0.07; all of it: down 0.09)
  PASS her palm rests against the knob while she pushes it up (t+1.6 to t+2.3): 6 moments, e.g. t+1.6: touching (128 of 475 skin points within 0.01u) (needs ≤ 0.015)
```

- `seat` at t+0.5/1.7/2.1/2.5/3.2/4.3/5.5/6.5: the sparkle and the halo show only inside their windows (sparkle tiny
  at t+0.5/1.7 with `visible = k > 0.01` false — nothing on the picture), the glow present 2.1–4.3 and gone by 5.5,
  the bulb 30.6% of the kanji's height at every moment, everything on the kanji's right side clear of the meaning
  label.
- Orbit: `node scripts/orbit.mjs w1610400 --times 1.7,2.5,4.0 --out plans/qwen/renders/070-tsukeru.jpg` — rendered.
- Inspect: `node scripts/inspect.mjs w1610400 --goals … --loop 7 --times 0.5,1.7,2.5,4.0,5.5 --out plans/qwen/renders/070-tsukeru` — Goals 5 of 5 PASS (+ the motion and seat goals above in the tool runs); report and sheets in `plans/qwen/renders/070-tsukeru/`.

## What I see in the render

- **front** (t+0.5/1.7): she stands beside the word facing the learner, her left hand on the red knob at chest height, the dark bulb hanging above it on the wall panel — at a glance a hand at a switch.
- **right side**: the same from the side; the panel, the knob and the cord all read, her arm reaches up to the knob without crossing the wall.
- **top**: the arm and the cord line up over the bulb; the lamp arm attaches to the panel's face.
- **back-left**: the wall panel from behind, the woman beside it — nothing pokes through the panel toward her.
- **front-right**: the whole card as the learner gets it: つける, the switch scene to its right, fully in view.
- **low front**: at t+2.5 and t+4 the bulb is a lit yellow ball with the halo behind it, her head turned up at it; at t+1.7 it is dark grey-blue — the on/off contrast reads.
- No fault left that the plan doesn't want (the two the scan lists are the intended press and the intended hop, below). Would a child see a hand flip a switch and a light come on? Yes: dark bulb → hand pushes the red knob up → yellow bulb with halo → knob back down → dark.

## Inspection (POSSIBLE FAULTS of the last run)

- `T1 model gal3 PASSES INTO T4 mesh knob (red #d03040): 19 skin points inside it, near the bones FistL` — the
  intended press: her palm rests on the knob for the whole loop (the plan: "A few skin points registered on the
  **knob** during a push are the intended press … do not chase them"). The `clear: gal3` goal excepts the knob and
  PASSes at all 15 moments, and the `touches` goal measures the palm against the surface: touching, 128 of 475 skin
  points within 0.01u. `held.jpg` confirms: the fist sits against the knob's left face, never inside it, from front,
  left and right.
- `T1 model gal3: FLOATS ABOVE the ground line (gap 0.05u)` at t+2.5 — the happy hop in place, which the plan
  dictates (`+0.02 * bump(v, 2.2, 0.4)`, "feet leave the floor on purpose"). It shows only at the hop's peak; the
  next sample (t+3.0) is not listed.