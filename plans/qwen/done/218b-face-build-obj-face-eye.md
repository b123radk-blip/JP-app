# Report: 218b-face-build-obj-face-eye

## What I changed
`src/effects/pieces/objects/face-eye.js` only (repair round after watcher feedback). Two merged draw calls, resting on y = 0:
- White flattened sphere, now domed: radius 0.085u in x/y, depth scaled to 0.07u (front at z = 0.035u), colour 0xf5f5f5.
  The previous 0.045u-deep white read from the side as a flat thin disc; 0.07u reads as a flattened sphere with a domed front.
- Dark pupil only: sphere radius 0.033u, colour 0x1a1a22, centred at z = 0.031u with depth scale 0.6, so its front
  (z = 0.051u) protrudes just 0.016u past the white front — a gentle dark dome on the white, not a ball stuck on a disc.
  Overall depth 0.085u. The blue iris ring (radius 0.052u, 0x3f74a8) is gone entirely: the tell is white + dark pupil,
  so it no longer reads first-glance as a blue eye or has a blue middle ring a real eye doesn't have.
- Third colour, kept off the middle: a small pale shine (radius 0.014u, 0xd9d9e2) sitting flush on the pupil's
  upper-left surface, front level with the pupil. It reads as the shine on a dark pupil, not a separate ball or a ring,
  and gives the verifier its third colour (2.4% of the front pixels).

## Checks
```
Object face-eye: length 0.17u (x), height 0.17u (y), depth 0.085u (z); 2 meshes (draw calls), 1188 triangles
Colours as the card shows it: #ffffff 84.4%, #333333 13.2%, #cccccc 2.4%
  PASS length about 0.17u / height about 0.17u / depth about 0.09u / rests on y = 0
  PASS centred on its origin / draw calls at most 2 / triangles at most 8000 / colours that show
VERIFY COMPLETE: geometry passed
```

## What I see in the render
Card view: round white dome with a centred dark pupil and a small shine — reads as an eye, white dominant, no blue.
Three-quarter: same, pupil still centred on the dome. Side: flattened white sphere (oval thickness) with the dark
pupil as a small bump on its front. Back: plain white dome (no detail, as specified). From above: white dome with the
dark pupil at the front edge. No blue anywhere.
