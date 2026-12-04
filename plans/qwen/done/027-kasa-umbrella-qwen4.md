# NOT DONE (written by qwen-watch)

pi ended (1) after 0.0 min without a report. Last lines of its output:

```
400: {"code":400,"message":"reasoning_effort \"medium\" is not supported by the chat template, supported levels: low, high, xhigh","type":"invalid_request_error"}

```

## Round 2

Built the scene from the plan alone (round 1 wrote nothing: the file was still the stub).

### What the scene does (`src/effects/vignettes/q-umbrella.js`, one scene function `kasa`)

`gal2` at `ADULT * u` at `X(0.62)`, standing on the kanji's ground line, holding a three-piece umbrella (named `handle`,
`shaft`, `canopy`, all `solidProp`, so they count as hers) whose pivot is the bottom of the shaft. Rain is `many(DROP(u),
60)` — one draw call, every drop a pure function of `t`. Loop 8 s:

- **0-0.5** Idle, the umbrella closed and hanging down at her side, no rain.
- **0.5** the rain fades in over 0.3 s; **0.5-1.8** she hunches (`Abdomen` 0.16, `Torso` 0.1) and puts her left hand over
  her forehead (`who.handTo('L', who.at('eyes', ...), shade, { out: 0.7, down: 0.3 })`), then brings it down by 1.8.
- **1.0-1.8** the swing (`timeline` beat `swing [1.0, 0.8]`): the whole umbrella turns from hanging down to upright over
  her head, its handle in her right hand the whole time.
- **1.8-2.4** the canopy opens (`open [1.8, 0.6, 'back']`; the cone scales from `(0.12, 2.5)` closed to `(1, 1)` open).
- **2.4-6.4** she sways, dry; the rain stops on the canopy — a drop whose horizontal distance to the canopy's centre is
  inside its rim stops on the cone's sloped surface (`stop = C.y + 0.06*ry*u - slope*d`) instead of the floor, and fades
  out over its last 15% of the fall, so drops visibly stop *on* the cloth.
- **6.4-6.9** the rain fades out; **6.9-7.4** the canopy closes (`shut [6.9, 0.5]`); **7.4-8.0** she swings it back down
  (`down [7.4, 0.6]`), so the loop ends where it began.

The hand follows the umbrella every frame (`umb.updateWorldMatrix(true, false)` then `who.grip('R', HP, TW, 0.02 * u, 1,
{ out: 0.5, down: 0.6 })`), with `HP` the crook's lowest point and `TW` the hook's local +x, so the palm lies against the
inside of the J and the fist never closes round it. The umbrella group is parented to `who.group`, offset
`-0.2u - 0.02u*sway, h, 0.06u`, with `-LEAN` (0.2 rad) of lean about z so the canopy sits over her head.

`src/effects/vcat-qw.js`: the `q-umbrella` line's cost from `VM(pdc('gal2') + 6, ...)` to `+ 4` (what is built: the girl,
the three props and the rain pool).

### Deviations from the plan (numbers the plan gave that do not work)

1. **Grip standoff `0.02u`, not `0.012u`**, and the grip point at `HP = (0, -0.07u, 0)` in umbrella space (the plan's
   `HP` was `-0.05u` on the hook's axis). The hook (0.035u radius, 0.012u tube) is smaller than her fist: with `0.012u`
   and a `-0.05u` grip point the fist's skin points measured *inside* the handle tube ("PASSING INTO" at t+5.5, 4 points
   near `FistR`). At `0.02u` on the crook's lowest point, with the palm facing the hook sideways, the hand-to-handle
   distance measures 0.01-0.03u over the loop and nothing passes into her.
2. **The swing turns about x, not z.** About z alone the J hook flips to the far side of her hand halfway round the
   swing and both hold goals fail. The lean over her head is therefore a separate small `-LEAN` turn about z.
   Swinging the other way (toward the learner instead of behind her) also passes the goals, but at t+1.4 the closed
   canopy covers her face from the app's own camera (checked with `inspect --look T4 --from front --t 1.4`), so the arc
   goes behind her.
3. **The closed umbrella hangs from a hand at `0.78u`, not the plan's `(0.42, 0.40)`.** With a 0.62u shaft a hand at
   0.40u puts the shaft's tip 0.22u under the floor and the closed canopy lower still. 0.78u keeps the tip just above the
   ground line and the whole closed umbrella beside her legs.
4. **`UP` 0.54u** where the plan says 0.52u: at 0.52u the closed canopy's rim came down to her hairline at the top of the
   swing; 0.54u leaves the rim clear and the open canopy's rim just above her head (0.04u).
5. **Commit message**: the plan asks for `傘: a girl opens her umbrella in the rain (plan 021)`; this round was asked for
   as `Qwen: 027-kasa-umbrella-qwen4 round 2`, which is what the commit says.

Nothing in the plan needed a new piece, and no goal looked impossible.

### Checks (last run, on the committed code)

- `node --check` on both changed files: silent.
- `npm test`: 64 tests, 63 pass, 1 skipped (ffmpeg not installed), 0 fail; `content check ok: 855 cards`, `recipe check ok`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-umbrella$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1301940 --out plans/qwen/renders/027-kasa-umbrella-qwen4.jpg --times 0.4,1.4,3.5,7.6`:
  `plans/qwen/renders/027-kasa-umbrella-qwen4.jpg`.
- `node scripts/inspect.mjs w1301940 --goals plans/qwen/goals/027-kasa-umbrella-qwen4.json --loop 8 --times 0.4,1.4,3.5,7.6
  --out plans/qwen/renders/027-kasa-umbrella-qwen4`: exit 0, report and sheets in
  `plans/qwen/renders/027-kasa-umbrella-qwen4/`.

### Goals, from the last inspect run

```
## Goals: 9 of 9 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS her right hand holds the umbrella's handle at first (t+0 to t+1): 4 moments, e.g. t+0: 0.01u apart (needs ≤ 0.04)
  PASS her right hand holds the handle while it is up (t+1.8 to t+7.5): 12 moments, e.g. t+2: 0.03u apart (needs ≤ 0.04)
  PASS the open canopy is just above her head (t+2.5 to t+6.9): 9 moments, e.g. t+2.5: 0.04u apart (needs ≤ 0.25)
  PASS the open canopy covers her head (t+2.5 to t+6.9): 9 moments, e.g. t+2.5: 0.04u apart (needs ≤ 0.2)
  PASS nothing passes through her (shaft, canopy and handle outside her; her hand against the handle, not in it): 19 moments, e.g. t+0: nothing passes into it
  PASS the learner sees her: 19 moments, e.g. t+0: 100% visible (needs ≥ 75)
  PASS the learner sees the kanji: 19 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the open umbrella shows big (t+2.5 to t+6.9): 9 moments, e.g. t+2.5: shows 57% as big as the kanji (needs ≥ 25)
  PASS rain falls (t+0.6 to t+6.4): 12 moments, e.g. t+1: 1 of 1 rain within 1.5u of gal2 (needs ≥ 1)

## The whole loop, every 0.5 s from t+0 to t+7.5 (numbers only; the T ids differ from moment to moment)

  no measured faults at any moment
```

Round 1: not done (nothing was built). Round 2: **9 of 9 PASS**, no measured faults.

### What still needs a person (nobody here can test in a headset)

- The grip on the J hook from the learner's seat: `plans/qwen/renders/027-kasa-umbrella-qwen4/held.jpg` (three sides,
  close up) and `.cache/inspect/w1301940/look-T2-*` show the palm against the crook, but only the user can say whether it
  reads as holding.
- The mid-swing (t+1.0-1.8) passes behind her head for about 0.4 s: the canopy is 56% visible from the app's camera at
  t+1.4. Measured as fine, but it is the weakest moment of the loop.
- The rain stopping on the canopy is a shader-free trick (drops stop at the cone's slope); whether it reads as rain
  bouncing off cloth is a judgement call for the headset.