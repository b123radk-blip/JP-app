---
name: pose-a-person
description: Pose a person or animal model (clips, turning, reaching, bending, sitting, gestures) in a card scene. Use when a pose looks wrong or a hand or foot misses its target.
---

# Posing people

## Order every frame
1. `a.pose(clip, t)` FIRST (only clips listed for that model in docs/MODELS.md).
2. Position and turn the person: `a.group.position.set(...)`, `a.group.rotation.y` (0 faces the viewer,
   `-Math.PI/2` faces left toward the kanji). Move the things they look at or reach for to this frame's place too.
3. (`look` is a FIXED point: the middle of a rubbing or sawing path, never the thing going back and forth.)
   `a.alive(v, { loop, look, lookK, seed })`: breath, weight shift, glances, and the head turned toward `look` (`W(x, y, z)`: a world
   point: what the person watches; lookK 0..1, ease it with the beat). The motion check FAILS a person frozen for 1.5 s
   and a `looks` goal measures where the face points. Give each person its own seed (fixed, not from a list order
   that changes).
   With a bow while watching something: `a.alive(v, { loop, seed, glanceK: 1 - k })`, then `a.bow(..)`, then
   `a.lookAt(point, k)` so the head aims from where the bow left it.
4. Then bends and reaches: `a.turn('Abdomen'|'Torso'|'Head', ax, ay, az)` (+ax tips forward), `a.handTo`, `a.grip`,
   gestures (`toMouth sip toEar cupEar shadeEyes wave point holdOut bow nod shake write`, k 0..1).
5. Last, worn and held things on the final pose: `onEyes`, `wear`, `hold`. A hand that touches worn glasses: put the
   glasses on first, then solve that hand.

## Changing clips
`pose('Walk')` one frame and `pose('Idle')` the next makes the feet and hands jump (the motion check lists it as a snap).
Blend across the change: `a.poseBlend('Idle', t, 'Walk', v - 4, k)` with k easing 0 -> 1 over about 0.25 s (skill
animate-beats).

## Limits of these chibi models
- Arms are short: a hand reaches only about 0.3 heights above the shoulder. No overhead lifts; hold to the chest.
- The fist has no fingers: "pointing up" or "finger raised" reads badly. Keep the hand beside the head, never over
  the face or eyes.
- `SitDown`'s last frame is a CHAIR seat. On a floor or cushion the hips hover. The hips need something under them
  (stool, thick cushion); feet touching a cushion doesn't mean he sits on it.
- Hands at the shins are not touching the toes. Judge contact with `measure`, not by eye.

## When a pose fails
`measure` the two body points the goal names at the failing moment. Move the person or target by the measured gap.
Don't add bone turns the plan didn't ask for; report it instead.

## Bodies bend like bodies
- Elbows are hinges: the kit's reaches fold them the one way an elbow folds. The motion check FAILS an elbow folding
  sideways or backward, folded past 155°, or a head turned more than 75° from the chest. When it fails: put the target
  in front of the body, lower it, or turn the whole person (`a.group.rotation.y`) toward it.

