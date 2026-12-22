# Done: place-ring

Built in `src/effects/pieces/objects/place-ring.js` only. One merged mesh (1 draw call, 432 triangles):
a gold disc 0.34u across and 0.03u tall (bright gold #ffd75e top 0.02u over a darker bronze
base band 0.01u, so the side reads in bands while the top stays pure gold all the way round),
with a warm-brown mat disc (0.26u across, bottom at 0.001u, top at 0.035u) set in the middle,
0.005u proud of the gold. Whole object 0.34 x 0.035 x 0.34 u.

Fix for the watcher's colour FAIL (was 1 colour over 1.5%, second 0%): the seat camera is
almost level with the disc, so the inset was hidden behind the gold rim and the gold side
was one tone. Widened the brown disc 0.23 -> 0.26u and raised it to its spec-max top of
0.035u so its top clears the rim, and split the gold side into bright gold over a darker
bronze band. First attempt kept the brown bottom coplanar with the gold's (y=0), giving a
brown z-fighting star on the underside; raised it to 0.001u, top unchanged.

Last check (`node scripts/object-verify.mjs "plans/qwen/queue/205b-everyone-build-obj-place-ring.md"`):
all PASS — length 0.34u, height 0.035u, depth 0.34u, rests on y=0, centred, own place/turn
zero, 1 draw call (max 2), 432 triangles. Colours as the card shows it: #cc9933 58.4%,
#ffcc66 39.3%, #996633 2.3% (3 colours over 1.5%, second 39.3%). Pictures in
`.cache/object/place-ring/views.png`: from above a clear gold ring round a brown disc;
from the seat a thin gold disc with a bronze base and a dark brown line along the top edge
(the brown top is mostly hidden behind the rim at seat level, as the flat 0.035u spec implies).

Still looks wrong: nothing. The brown inset reads strongly from above/three-quarter and
only as a sliver from the low seat — inherent to a 0.035u-flat ring, as specified.
