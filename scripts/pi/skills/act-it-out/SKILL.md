---
name: act-it-out
description: Make an action move like the real thing (pushing, sweeping, lifting, handing over): things move only when pushed, the body works with the hands, tool strokes go out and come back. Use for every scene where a person works with a thing, and when the motion check fails "nothing slides by itself", "the body works with the hands", "tools go and come back" or a verb goal (tilt, strokes, in).
---

# Acting it out like a real person

The motion check (`motion` tool, `check_goals`) applies three rules to every card. They are physics, not taste:

## 1. Nothing slides by itself
A thing lying on the ground moves only while something moving touches it **from behind** (a hand may also pull it).
A heap made with `many()` is judged piece by piece: each piece moves only when the pusher's front edge, or a
pushed piece, reaches it. Pieces behind or inside the pusher must not move with it (that is dragging, not pushing).
Write each piece as a pure function of time: how far the pusher's front has reached so far, then the piece stops at it.
```js
// the leftmost x the bristles' front edge has reached by time v (strokes push left, then lift and come back)
const reach = (v) => { let m = FRONT0; for (const s of STROKES) { if (v < s.at) break; m = Math.min(m, frontX(Math.min(v, s.at + s.push))); } return m; };
const x = Math.min(x0[i], reach(v) - r);          // piece i: where it lay, or pushed ahead of the front, never behind
```
Pushed pieces gather along the pusher's front edge, like real dust. On the way back the pusher lifts (about 0.03u),
so it doesn't drag them back. Things in the air (thrown, blown, flying) and doors on hinges are not judged.

## 2. The body works with the hands
When a hand moves a held thing more than about 0.12u, the hips or chest must move at least a fifth as far, or turn at
least 8°. Arms alone on a frozen body look like a puppet. With each push: lean into it (`a.bow(base + 0.25 * push)`)
and turn the chest a little toward where the hands go (`a.turn('Torso', 0, 0.15 * push * side, 0)`), easing back on
the return. Check the line in the motion output: it names the stroke and how much the body moved.

## 3. Tools go and come back
A held tool used in strokes (broom, saw, brush, rag, spoon) goes out and comes back: 3 or more moves the same way with no
return between them is a creep, not a stroke. Each stroke is a real distance (the verb's goal says how far), not a nudge.

## The verb's own goals
A plan names its verb (`Verb: sweep`) and its goals file then has the verb's goals from `plans/qwen/verbs/<verb>.json`:
- `tilt`: the angle of a long thing (its own y axis) above the floor, at every moment (a broom 35-60°, not upright).
- `strokes`: how many back-and-forth strokes a thing makes along the floor, and how long each is.
- `in`: how many of a heap's pieces end up over a container (dust on the pan).
When one fails, read the numbers it gives (the angle range, the stroke legs, the %), change the one value behind it,
and run `check_goals` again.

## Reacting, waiting, things without people
Write the chain in one line first: "she checks the empty road, the bus drives in, she turns and waves". Each link is a
named thing that visibly changes in a time window, and each gets a goal.
- **React:** the response starts 0.15-0.55 s after its cue (a head turn toward it, a lean back, a jump) and the result
  holds at least 0.4 s. A reaction with no cue on screen reads as random.
- **Wait:** waiting shows as checking: look at the wrist or the road, look away, look again, a weight shift, a sigh
  (chest up and down). Then the thing waited for really arrives, and the person responds.
- **Animal, object or plant:** use the model's own clips or a hinged part (petals open on hinges, a lid lifts on its
  back edge, a tail sways). Give it a support, hinge or path; check its before and after size or angle with a goal.
  A person watching is optional.
