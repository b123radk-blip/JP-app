---
name: read-from-the-seat
description: Judge whether a card scene reads clearly from the learner's seat (sizes, tilt of flat things, framing, hidden or covered things, blobs, rain spread) using numbers, not pictures. Use after building, when a big, faces, visible, sees, apart or spread goal fails, or before you report.
---

# Does it read from the learner's seat? (numbers first)

The test: a child sees the scene once, without being told, and gets the word. Answer it with the `seat` tool, not by
looking at pictures: it lists, for each moment, where the kanji, the label, each person and each named prop show on
the picture (x, y from 0 to 100), how big against the kanji, what overlaps what, and what is seen or covered.

## The checks and their numbers
- Key thing too small: the seat map's "N% of the kanji's height" and "box area N%", or the `big` goal (an area, like
  box area). With no plan number: a held prop about 20%+ of the kanji's height (4%+ box area), the main thing 15%+ box area. Make it bigger or bring it nearer the kanji (x smaller) and the learner (z larger).
- Flat top edge-on (table, board, pond, map): `faces` goal / "top turned N°". Tilt it toward the viewer (25-35° about x).
- Too wide: only about 1u of room right of a two-glyph word. Seat x above ~95 is out of the picture.
- Hidden: `visible` (people 85, key thing 70). Covered face or eyes: `seat` with `sees: "<who> eyes"` (60%+). Move the
  blocker aside, or the thing forward (+z), or thin it (glasses: wire tube ~0.008 heights, lenses apart).
- Two things read as one blob: their seat boxes overlap. Keep a gap (`apart` goal ≥ 0.5).
- Rain, sparkles, crowds: `seat` with `pools: "rain"`: "lined up" must be under 0.6 and the spread as wide as the plan
  asks. Lined up means the random numbers aren't independent: use `rand(i, k)` with a different k for each use.

## What you may do
Fix numbers the plan gave you (a position, size, tilt) if the goals still pass. A change of design (new piece,
different action) is the planner's: describe it in the report with the seat numbers that show the problem.
Open a picture only when no number here answers your question, and say which question that was.
