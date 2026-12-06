# Report: 064b-toru-build.md

## What I changed

- `src/effects/vignettes/q-photo.js`: replaced the stub with the scene, exactly the plan's beats (loop 8 s: rest at the
  chest 0–0.9, turn −45° and raise to the eye 0.9–1.7, left hand cups under 1.7–2.1, steady aim, click dip 3.0–3.35,
  flash 3.3–3.7, dog dance + turn 3.5–5.6, print pops above the dog 3.66 and rises to 5.0, lower and turn back 5.8–6.6,
  print shrinks away 6.5–6.9, Idle 6.9–8). Camera one `solidProp` (body, silver top plate, black lens along +z, white
  flash unit, shutter button), print one `solidProp` in a `THREE.Group` named `photo` (white frame, sky, ground, brown
  dog face, two ears), flash a `burst`, dog `createModel('dog', { height: 0.5*u })` with `poseBlend('idle' → 'dance')`.
- `src/effects/vcat-qw.js`: the real line `'q-photo': VM(pdc('gal3') + 8, '撮る (gal3): ...', ['gal3', 'dog'])` — see
  deviation 1 below for the +8.

Deviations from the plan (all forced by the plan's own checks; each found with `measure`/`check_goals`, not by eye):

1. **Catalog dc: `+8`, not `+6`.** The plan wrote `VM(pdc('gal3') + 6, ...)` but its own parts are camera 1 + print 1 +
   flash 1 + dog 5 = +8 over the woman (docs/MODELS.md: dog 5 dc; the cost check counts every mesh, hidden or not). With
   +6 `check-piece-costs` would have reported a mismatch; the plan's hard requirement is `0 cost mismatches`, so the line
   is +8 and the check confirms it.
2. **The plan's y values need `floor +`.** The plan's table says y is above the ground, but on this card
   `floor = B.minY = −0.4u`, and the kit-call sketch set the camera/photo/flash y without it — the camera measured at
   1.16u above the ground instead of 0.76 (goals "camera at her eye" and all three `touches` FAILED, camera FLOATS ABOVE
   gal3). Fixed by adding `floor +` to the camera, flash and photo y, exactly as `q-pour.js` does (`floor + 0.56*u`).
   The x values did need `B.maxX +` added too (the sketch had it on the dog only; the table says x is from the kanji's
   right edge).
3. **Grip radius: `R = 0.10*u` (right), `0.115*u` (left), not `0.06*u`.** At the plan's 0.06 the tilted palm plane cut
   into the camera body: `gal3 PASSES INTO camera` at t+0–1.5, t+2, t+2.5–5.5, t+6 (up to 59 skin points near FistR/
   FistL) — the one fault the plan says must never show. Following the plan's own fix ("pull the grip out — a bigger r"),
   I raised r; all three `touches` goals still PASS (skin-to-surface 0.006–0.015u, ≤ 0.02) and the whole-loop fault list
   is now empty. The fist rests against the palm side, never inside (held.jpg confirms).
4. **The dog's clip change is blended, not hard-switched.** The kit-call sketch switched `pose('dance')`/`pose('idle')`
   in one frame at d = 0.02; the plan's own timing line and the animate-beats skill say `poseBlend` over 0.25 s, never a
   hard switch, so I used `dog.poseBlend('idle', t, 'dance', Math.max(0, v - 3.5), d)` with the plan's own `d`
   (0→1 over 3.5–3.75, back over 5.35–5.6) as the blend amount. The motion check reports no snaps.
5. **The print's named parts.** The plan asks for one `solidProp` for the print, so its parts (photoFrame, photoSky,
   photoGround, photoDog, photoEarL/R) are the merged coloured pieces of that one mesh; the group is named `photo` (the
   goals only name `photo`). `userData.flies = true` had to go on the inner mesh as well as the group: the inspector
   reads each mesh's own flag, and with it only on the group the print still showed `FLOATS ABOVE model dog (gap 0.33u)`
   at t+4–6.5.
6. **Imports.** The plan lists `timeline`, `inOut`, `between` from `./timeline.js`; `between` actually lives in
   `./helpers.js` and neither `timeline` nor `inOut` is used by the plan's code, so the file imports only what it calls
   (`acts`, `bump`; `between` from helpers), like `q-pour.js`.

## Where I left the plan, and why

Nowhere — every beat, position and number is in, with the six fixes above (each one required by the plan's own goals,
fault list or cost check).

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-photo.js`, `node --check src/effects/vcat-qw.js`: printed nothing.
- `npm test`: `ℹ pass 78` / `ℹ fail 0`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-photo$"`: `718 recipes, 0 cost mismatches`.
- `check_goals` (last run, loop 8): `## All checks: 25 of 25 PASS (with motion, seat and code checks)`;
  `## Goals: 12 of 12 PASS`; motion goals `10 of 10 PASS`; seat goals `3 of 3 PASS`; code check `0 errors, 0 warnings`;
  whole loop: `no measured faults at any moment`; Snaps: `none: everything moves smoothly, through the wrap and the strokes finishing`.
- Rounds: build 1 = 21 of 26 (floor bug, dog unnamed, touches); round 2 (`floor +` on y, `B.maxX +` on x, dog named) =
  25 of 25 goals but 5 whole-loop faults; round 3 (r 0.10/0.115, print's `flies`) = 25 of 25, no faults. Kept.
- `node scripts/motion.mjs w1298790` (tool): Snaps `none`; the timeline matches the plan's beats line by line — gal3
  turns 45° at 0.9–1.7 and back at 5.8–6.6; camera moves up 0.06 / away 0.11 at 0.9–1.7, dips 0.02 at 3.0–3.33 and back
  at 5.8–6.6; right hand out-and-back 0.02 at 3.0–3.37 (the press); left hand up 0.32 into the cup by 2.1 and down again
  5.8–6.6; dog turns 50° at 3.8–4.6 and back 5.0–5.6; nothing else moves.
- `node scripts/seat.mjs` (tool) at 0.5/2.5/3.5/4.5/6.2: at rest the camera overlaps gal3 at her chest with the right
  hand 0.015u off its surface; aimed, camera 29% of the kanji's height at her eye with both hands touching (0.006–0.007u);
  flash 13% at the lens at 3.5; photo 34% above the dog, 100% visible, picture face on the learner; left hand off the
  camera by 6.2 (0.20u) as planned.
- `node scripts/orbit.mjs w1298790 --times 0.5,2.5,4.5 --out plans/qwen/renders/064-toru.jpg`: done.
- `node scripts/inspect.mjs w1298790 --goals ... --loop 8 --times 0.5,1.5,3.4,4.5 --out plans/qwen/renders/064-toru`:
  `## Goals: 12 of 12 PASS`, `No measured faults.`, camera `is on T1 model gal3 (worn or held)`, print `in the air on
  purpose`, gal3 87–92% visible, dog and kanji 100%.

## What I see in the render (each of the six views, one line each, and any fault left)

- **front**: the woman right of the kanji holds the dark camera at her chest at t+0.5, lifts it to her eye and turns to
  the dog at t+1.5–3.4 (the flash star visible at the lens at t+3.4), and the white-framed print with the brown dog face
  hangs above the dog at t+4.5. Reads.
- **right side**: from the side she aims past the dog toward −x; the print is edge-on (a thin white sliver) from here,
  which is only this review angle — from the learner's seat it faces front.
- **top**: the dog sits in front-left of her, the camera above her hands; at t+4.5 the print lies above the dog's spot.
- **back-left**: her back and the dog; she is turned toward the dog mid-loop, correct.
- **front-right**: the camera at her eye with both hands under it, the dog between her and the kanji.
- **low front**: the whole chain in one look — kanji, dog, woman with the camera at her eye.
- Fault left: none (the orbit sheet's tile edges cut some props; that is the review camera, not the scene).

The child test the plan asks: a camera at her eye, a subject (the dog), a flash at the lens, then a picture of that dog
in the air — yes, the chain reads as 撮る without being told. The camera reads as a camera (chunky body, big lens, flash
unit on top), not a phone.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run has no POSSIBLE FAULTS section at all: `No measured faults.` at every moment (t+0.5, t+1.5, t+3.4, t+4.5)
and none over the whole loop. The held-camera close-ups (`held.jpg`, front/left/right at t+0.5) show the right palm's
surface against the camera's underside and side — the fist is not inside it.