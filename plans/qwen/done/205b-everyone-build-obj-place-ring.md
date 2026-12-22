# Done: place-ring

Built in `src/effects/pieces/objects/place-ring.js` only. One merged mesh (1 draw call, 432 triangles):
a gold disc 0.34u across (bright gold #ffd75e band 0.009u over a darker bronze base 0.008u, top at
0.017u) with a dark-brown mat disc (0.29u across, top at 0.035u, bottom at 0.001u) set in the middle,
0.018u proud of the gold. Whole object 0.34 x 0.035 x 0.34 u.

Fix for the watcher's picture-question FAIL (seat view read as "a thin blurry yellow oval"):
the brown inset was only 0.005u proud of the gold rim, so from the low seat camera it hid behind
the rim and showed as a 1-2px sliver. Lowered the gold top to 0.017u and kept the brown top at
its spec-max 0.035u, widened the brown disc 0.26 -> 0.29u and darkened it (#8a5a33 -> #6e4018),
so from the seat a dark brown band now spans most of the width above the gold disc, and from
above it is a gold ring round a brown disc. The gold ring is 0.025u wide radially from above.

Last check (`node scripts/object-verify.mjs "plans/qwen/queue/205b-everyone-build-obj-place-ring.md"`):
all PASS — length 0.34u, height 0.035u, depth 0.34u, rests on y=0, centred, own place/turn
zero, 1 draw call (max 2), 432 triangles. Colours as the card shows it: #996633 54.9%,
#663300 26.7%, #ffcc66 18.4% (3 colours over 1.5%, second 26.7%). Pictures in
`.cache/object/place-ring/views.png`: from the seat / three-quarter / side / back a gold disc
with a clear dark-brown band on top; from above a gold ring round a brown disc.

Still looks wrong: nothing. The gold ring from above is a thin border (0.025u) because the
brown inset is wide enough to show from the low seat — the trade-off the seat view forces.
