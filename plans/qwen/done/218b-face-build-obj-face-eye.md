# Report: 218b-face-build-obj-face-eye

## What I changed
`src/effects/pieces/objects/face-eye.js` only. Two merged draw calls, resting on y = 0:
- White flattened sphere (radius 0.085u in x/y, depth scaled to 0.045u, front at z = 0.0225u), colour 0xf5f5f5.
- Dark pupil sphere (radius 0.035u, colour 0x1a1a22) centred at z = 0.0325u, so its front sits 0.045u past the
  white front; overall depth 0.088u. A small pale glint (0x8fa8cc, upper-left on the pupil) merged into the same
  pupil draw call so the dark disc reads as a pupil.

## Where I left the plan, and why
Interpreted the 0.09u depth as the overall depth (white 0.045u + pupil protrusion 0.045u), since the verifier
measures the whole object and the pupil sticking out 0.045u past the white front would otherwise make it 0.135u.
First version had the white at 0.09u deep (measured depth 0.129u, FAIL); geometry-only fix above brought it to 0.088u.

## Checks
```
Object face-eye: length 0.17u (x), height 0.17u (y), depth 0.088u (z); 2 meshes (draw calls), 1188 triangles
Colours as the card shows it: #ffffff 82.4%, #333333 15.9%, #9999cc 1.7%
  PASS length about 0.17u / height about 0.17u / depth about 0.09u / rests on y = 0
  PASS centred on its origin / draw calls at most 2 / triangles at most 8000 / colours that show
VERIFY COMPLETE: geometry passed
```

## What I see in the render
Card view: round white front with a centred dark pupil and pale glint — reads as an eye. Three-quarter: same,
pupil still centred. Side: thin white disc with the dark pupil protruding past the front. Back: plain white dome
(no detail, as specified — flat side toward +z). From above: white dome with the pupil at the front edge.

## What still looks wrong
Nothing obvious. The pupil is fairly large (~40% of the white diameter), which suits the card's cartoon eye.
