# Report: 095b-object-teacup

## What the object is made of
`src/effects/pieces/objects/teacup.js` only (nothing else changed). Real size 0.08 x 0.09 x 0.08 m, built at
0.039 x 0.05 x 0.04 u (0.058 u tall with the steam), resting on y = 0, centred on x and z, origin at the bottom middle.

- **Mesh 1 `teacup` (the cup, glaze 0x3d4f7c + pale rim 0xf0e7d2), one draw call:** two `G.lathe`s sharing a ring at
  y 0.036 — the glaze wall lathed from the foot ring (r 0.009) out over the shelf (r 0.0118) and up a nearly straight
  yunomi flare to r 0.0170; the rim lathe continues it to a lip that kicks out to r 0.0198 at y 0.046 and folds back down
  the inside, so the rim shows its thickness. Two tones: pale over the top fifth, indigo glaze below.
- **Mesh 2 (the tea + the foot, one draw call):** the dark foot ring (0x2e3a5e, r 0.009, 0.0032 u tall) under the base,
  and the green tea (0x74b13c) — a disc r 0.0178 poured to the brim, tipped 0.03 rad toward the viewer so its far edge
  crests the lip. This is the tell.
- **Mesh 3 (steam, only with `opts.steam: 1`):** two fine white wisps (opacity 0.85), each two `G.tube` pieces so it
  tapers (r 0.0026 where it leaves the tea, 0.0013 at the top), in shallow S curves climbing 0.011 u above the surface.

## The look-and-fix rounds (I opened `.cache/object/teacup/views.png` after every change)
1. **Round 0 (the stub as handed over):** the tea was a disc tilted 0.36 rad, so it showed as a green blob poking up
   over one side of the rim; the wall flared like a flower pot and the foot read as a black peg. Fixed: straighter
   yunomi wall, a proper foot ring, and the tea lowered under the lip.
2. **Round 1 (tea under the lip):** the green fell to 0.9% — the card's camera looks *slightly up* at a card this small
   (`LAYOUT.desktopPos` y 1.4 vs the card), so a surface below the lip is hidden by the near rim. Fixed by pouring the
   tea to the brim (as it is served in Japan) so the surface crests the lip: 7% green in front.
3. **Round 2 (a domed surface):** a lathed dome read worse — a thin green line at one edge only (0.8% front). Reverted
   to the flat disc, widened to r 0.0178 (up to the lip) and the tilt cut from 0.10 to 0.03 rad so the tea shows nearly
   evenly from front (7.9%) and back (6.1%) instead of only from the front.
4. **Round 3 (steam):** the wisps were fat tubes lying beside the cup like marshmallows, then short horizontal hooks.
   Fixed: thin tapering tubes climbing vertically out of the tea, trimmed so the steamed object stays at 0.058 u
   (the 25% limit is 0.06).

## Checks (real last lines)
Plain state:

    ## Object teacup: length 0.039u (x), height 0.05u (y), depth 0.04u (z); 2 meshes (draw calls), 800 triangles; about 55 px wide at the learner's seat
    Colours as the card shows it (share of the object's pixels, drawn flat): #336666 63.4%, #ffffcc 24.7%, #669933 7.9%, #333366 4%
    Colours from the back: #336666 64.6%, #ffffcc 25.2%, #669933 6.1%, #333366 4.1%
      PASS has something to see: 2 meshes
      PASS length about 0.042u: 0.039u
      PASS height about 0.048u: 0.05u
      PASS depth about 0.042u: 0.04u
      PASS rests on y = 0: bottom at 0u
      PASS centred on its origin (x and z): middle at x 0u, z 0u
      PASS draw calls at most 3: 2
      PASS triangles at most 8000: 800
      PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 24.7%

With `--opts '{"steam":1}'`:

    ## Object teacup (opts {"steam":1}): length 0.039u (x), height 0.058u (y), depth 0.04u (z); 3 meshes (draw calls), 2080 triangles; about 55 px wide at the learner's seat
    Colours as the card shows it (share of the object's pixels, drawn flat): #336666 62.1%, #ffffcc 24.2%, #669933 7.8%, #333366 4%, #ffffff 1.9%
    Colours from the back: #336666 63%, #ffffcc 24.6%, #669933 5.8%, #333366 4.1%, #ffffff 2.5%
      PASS draw calls at most 3: 3
      PASS height about 0.048u: 0.058u
      PASS triangles at most 8000: 2080
      PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 24.2%

`npm test`: `tests 88 / pass 87 / fail 0 / skipped 1`, `content check ok: 855 cards`, `recipe check ok`.
(The steamed height 0.058 u is 21% over the 0.048 u target — inside the 25% tolerance, but only just; the cup body
itself is 0.05 u.)

## What I see in the pictures (last run of each state, all five views)
- **Plain, as the card shows it:** a cup of green tea — pale rim, indigo body, green surface across the top, small dark
  foot ring. Reads as a cup, not a vase or a tin can.
- **Plain, three-quarter and side:** the same, the green surface still cresting the lip on both sides.
- **Plain, back:** the green a little thinner but still clearly a green surface in the mouth (6.1% of pixels).
- **Plain, from above:** a full green tea surface inside a pale-rimmed cup.
- **Steam state, all views:** two small white curls rising out of the tea; the wisps read as steam rather than blobs,
  but they are short (see below).

## What still looks wrong
- **The steam is stubby.** It is limited by the height budget: the wisps can only climb about 0.011 u before the whole
  object passes the task's 25% height tolerance (0.058 u against 0.048 u). At the seat (~55 px) they read as two small
  white squiggles above the tea, not as a plume. If a scene wants taller steam, the cup body would have to shrink.
- **The tea is a flat disc cresting the lip**, so up close it reads as a level surface right at the brim rather than a
  meniscus; a lathed dome tried in round 2 read worse (a green line at one edge) and was reverted.
- **The foot ring is a dark stub** under the base: it reads as a foot, but from the front it is close to a shadow gap.
  A warmer, unglazed bisque foot would say "pottery" better; I left the colour alone because the task asks for two
  tones (pale rim / darker glaze) and a third tone at the bottom could read as a saucer.
- I did not write `plans/qwen/objects/out/teacup-angles.json` (the task allows only this object file and the report).
  Nothing in the object needs a fair angle: the tell (the green tea) shows from front, three-quarter and back.
## Round 2 (the watcher: only 1.9% of the colours change with `{"steam":1}`, at least 8%)

The steam was two 0.0026 u wisps: 1.9% of the object's pixels, so the state barely showed. Five changes:

1. **The cup stands 0.046 u now, not 0.050 u** (`ky = 0.92` on the two lathes, the tea disc down to y 0.0433). The plain
   object was 4% *over* the task's 0.048 u; giving 0.002 u back to the steam bought the wisps a 0.016 u band above the
   rim instead of 0.011 u, which is the difference between stubby nubs and strands three times taller than they are wide.
   The plain cup is still a yunomi (0.0396 wide x 0.046 tall, the real 0.08 x 0.09 ratio) and its green tea is a little
   more visible than before (7.8% of pixels, was 7.9%).
2. **Four wisps, not two**, spread across the mouth (x -0.0122, -0.0040, 0.0040, 0.0122) and staggered in depth
   (z -0.0062, 0.0056, -0.0034, 0.0048) so the side view shows them apart instead of one lump.
3. **Strands, not blobs:** each is a shallow S curve in two tubes, 0.0032 u where it leaves the tea and 0.0020 u at the
   top, with a small round end (0.0021 u sphere) so no pipe is left open — open ends read as cut shards.
4. **Four different heights** (tops 0.0524, 0.0566, 0.0572, 0.0530): the tallest in the middle, so the plume's outline
   rises, instead of a level row of curls.
5. Between them I tried and rejected: three fat curls with 0.0042 u tubes and round tips (read as whipped cream on the
   rim), one continuous taper to a fine point (read as shards), and a leaning plume (read as smoke blowing sideways).

Real last lines, plain state:

    ## Object teacup: length 0.039u (x), height 0.046u (y), depth 0.04u (z); 2 meshes (draw calls), 800 triangles; about 55 px wide at the learner's seat
    Colours as the card shows it (share of the object's pixels, drawn flat): #336666 63.3%, #ffffcc 24.7%, #669933 7.8%, #333366 4.2%
    Colours from the back: #336666 64.7%, #ffffcc 25.2%, #669933 5.8%, #333366 4.3%
      PASS height about 0.048u: 0.046u
      PASS draw calls at most 3: 2
      PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 24.7%

With `--opts '{"steam":1}'`:

    ## Object teacup (opts {"steam":1}): length 0.039u (x), height 0.059u (y), depth 0.04u (z); 3 meshes (draw calls), 3792 triangles; about 55 px wide at the learner's seat
    Colours as the card shows it (share of the object's pixels, drawn flat): #336666 56.3%, #ffffcc 22.2%, #ffffff 10.7%, #669933 7%, #333366 3.8%
    Colours from the back: #336666 56.7%, #ffffcc 22.4%, #ffffff 12.1%, #669933 5%, #333366 3.8%
      PASS height about 0.048u: 0.059u
      PASS draw calls at most 3: 3
      PASS triangles at most 8000: 3792

The white is 10.7% of the pixels against 0% plain and the glaze/rim/tea give up 10.8% between them: **the state changes
10.8% of the look**, against the 8% the watcher asks for (was 1.9%). The green tea keeps 7% of the pixels, so the tell
still shows with the steam up.

`npm test` after the change: `tests 88 / pass 87 / fail 0 / skipped 1`, `content check ok: 855 cards`, `recipe check ok`.

What still looks wrong: at the seat (~55 px) the four strands are ~5 px wide, so they read as a small cluster of curls
rather than a tall plume — that is the height budget (0.059 u against the 0.06 u limit), not the shape. The cup itself
is 0.046 u against the task's 0.048 u (4% under, the 0.002 u went to the steam); the proportions are the real thing's.
