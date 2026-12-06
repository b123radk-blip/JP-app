# Report: 101-object-book

## What the object is made of
`src/effects/pieces/objects/book.js` — one `solidProp` (1 draw call) shut, 1 when open.

- **Shut** (`opts.open` 0): crimson hard cover (two rounded slabs, front at +z, back at -z, a touch smaller than the
  pages), a darker round spine cylinder over the hinge edge (-x) with two gold bands, a pale cream page block that
  stands 0.004u proud at the fore edge and 0.011u at the top (picture-book exaggeration so the pale edges show), and
  a gold title frame on the front cover (gold plate + proud red inset + two gold title bars).
- **Open** (`opts.open` 1): a spread facing the learner — two crimson half-covers with white page panels and five dark
  text lines each, hinged on a central gold spine. The halves tent 0.17 rad toward the viewer so the open state keeps
  its depth: the same picture-book cheat the door uses, so every state stays inside the 0.08 x 0.117 x 0.016 u box
  (the size check runs on both states).
- Tell: cover + spine bands + pale page stack, shut; two text pages + gold spine, open.

## Rounds (look-and-fix)
1. First build read as a book but the gold spine bands stuck out sideways like hinge knuckles → slimmed the bands.
2. Then the gold dropped under the colour floor shut, and the open state failed size (0.154 long, 0.004 deep) → added
   the gold title frame to the cover and rebuilt the open state as a tented spread inside the box.
3. The open state's text lines were buried inside the page slabs (placed at z = 0) and showed on the back view only →
   moved them proud of the page fronts (+0.0045u); they now show from the card view, three-quarter and above.

## Checks (real last lines)
Shut (`--yaw 0 --budget 3 --size "0.08 0.117 0.016" --show 3.5`):
```
Colours as the card shows it (share of the object's pixels, drawn flat): #993333 72.7%, #cccc66 14.5%, #ffffcc 12.8%
Colours from the back: #993333 86.3%, #ffffcc 12%, #cccc66 1.7%
  PASS length about 0.08u: 0.084u
  PASS height about 0.117u: 0.117u
  PASS depth about 0.016u: 0.019u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.004u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1460
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 14.5%
```
Open (`--opts '{"open":1}'`):
```
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffcc 74.7%, #993333 17.9%, #cccc66 7.4%
  PASS length about 0.08u: 0.085u
  PASS height about 0.117u: 0.112u
  PASS depth about 0.016u: 0.012u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1460
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 17.9%
```
`node --check` clean; `npm test` ends without FAILED ("content check ok ... recipe check ok"). Committed, not pushed.

## What I see in the render (shut, last run)
- as the card shows it: a red book with a gold-framed cover, gold spine bands at the left edge, pale pages over the top and fore edge. Reads as a book.
- three-quarter: same, with the round spine visible; reads well.
- side: the round dark-red spine with two gold bands and the pale page top; reads as a book spine.
- back: plain crimson cover with the pale page stack and the band edges; fine (a real back is plain).
- from above: cover, frame and page block clearly layered; good.

## What still looks wrong
- The pale page block over the cover top is an exaggeration (0.011u) and reads slightly slab-like from above, though
  it is what makes the pale edges show at seat size.
- The spine bands stick out a little sideways from the front view and could still read as small tabs rather than
  bands; I kept the protrusion because a flatter band drops the gold under the colour floor.
- Intermediate open values (0 < o < 1) were not visually checked; only 0 and 1 were required. No `angles.json` file
  written: the tell (cover, spine, pages) shows from every angle, and the open text lines face the learner's side.