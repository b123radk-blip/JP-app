---
name: hold-a-prop
description: Make a person hold, carry, pour from, drink from or hand over a prop (cup, jug, phone, key, book, umbrella). Use for any hand-on-thing contact.
---

# Holding a prop

The fist has no fingers. A held thing rests against the PALM side at the edge of the fist. It never sits inside the fist.

## Code (every frame, after `a.pose`)
1. Reach: `a.grip('R', centre, toward, r, k)`. `centre` = where the thing's middle should be, a WORLD point: `W(x, y, z)`
   or `toWorld(prop.position)` from `places(stage, group)` (cheat sheet), never an `L` point; `toward` = unit
   vector from the hand to the thing, `r` = the thing's radius at the grip (world units).
2. Place: `a.hold(prop, 'R', group, r)`. It puts the prop r out from the palm. Use the same r as in grip.
3. Name it: `prop.name = 'cup'`, so goals and `measure` find it.
`a.carry(...)` is older; prefer grip + hold.

## Drinking and eating
- Drink: `a.sip('R', k)` with the cup held as above. The cup's RIM must reach the mouth (`a.at('mouth')` in code),
  not the cup's middle. `measure` the cup's top: just below `<person> eyes`, in front of the face. Tilt the cup as the
  head tips back.
- Eat: `a.toMouth('R', k)`.

## Two hands (box, tray, glasses)
`a.grip` each side on opposite faces of the thing; `a.holdOut(k)` for a book or bowl in front of the chest.

## Check it
- A hand can't reach: `measure` shoulder to target. If it's too far, move the person closer. Never stretch the arm.
- Does the hand really hold it: `seat` with `touches: "handle:guy2 right hand"` gives the gap from the hand's SKIN to
  the prop's SURFACE (0 = touching) and which way to move the prop to meet it. A goal `touches` / `by` / `within 0.015`
  checks it. Don't trust `near` from the fist's centre: it measures to the prop's box, and a hand beside a slanted
  handle is inside that box (掃除, plan 037: the front hand missed the broom and passed).
- Prop inside the fist: `measure` the hand and the prop's middle: their distance must be about r (the grip radius),
  never less. Through the body: inspect's "passing into" faults.
- Where it is held (an umbrella over the head, a cup at the mouth): an `offset` goal from a body point gives the window
  per axis; `measure` both points and compare with the plan's numbers.
- `held.jpg` only if those numbers can't settle it.
