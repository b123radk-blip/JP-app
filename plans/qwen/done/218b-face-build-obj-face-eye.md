# Report: 218b-face-build-obj-face-eye

## What I changed
`src/effects/pieces/objects/face-eye.js` only (repair round after watcher feedback). Two merged draw calls, resting on y = 0:
- White flattened sphere (radius 0.085u in x/y, depth scaled to 0.045u, front at z = 0.0225u), colour 0xf5f5f5.
- Pupil mesh, unchanged in the pupil itself: dark sphere (radius 0.035u, colour 0x1a1a22) centred at z = 0.0325u,
  so its front sits 0.045u past the white front; overall depth 0.084u.
- Removed the small pale-blue glint sphere (0x8fa8cc) that sat on the upper-left edge of the pupil. A fresh model
  described it as a separate "tiny pale-blue ball on the upper-left edge of the black part" — a real eye has no
  such ball. In its place, a centred blue iris dome (radius 0.052u, colour 0x3f74a8, front at z = 0.052u, behind
  the pupil) in the same draw call, so the eye is drawn the way a picture book draws it: white front, blue iris
  ring, black pupil in the middle. This also keeps the verifier's three-colour check honest: the iris is a real
  part of an eye, not decoration bolted on to pass a count.

## Where I left the plan, and why
Interpreted the 0.09u depth as the overall depth (white 0.045u + pupil protrusion 0.045u), since the verifier
measures the whole object. The iris sits inside that depth (its front is behind the pupil's front), so it does
not change the measured size. First version had the white at 0.09u deep (measured depth 0.129u, FAIL); the
geometry-only fix in the previous round brought it to 0.088u / now 0.084u.

## Checks
```
Object face-eye: length 0.17u (x), height 0.17u (y), depth 0.084u (z); 2 meshes (draw calls), 1188 triangles
Colours as the card shows it: #ffffff 61.8%, #336699 23.4%, #333333 14.8%
  PASS length about 0.17u / height about 0.17u / depth about 0.09u / rests on y = 0
  PASS centred on its origin / draw calls at most 2 / triangles at most 8000 / colours that show
VERIFY COMPLETE: geometry passed
```

## What I see in the render
Card view: round white front with a centred blue iris ring and black pupil — reads as an eye. Three-quarter:
same, iris ring and pupil still centred. Side: thin white disc with the blue iris dome behind the black pupil
protruding past the front. Back: plain white dome (no detail, as specified — flat side toward +z). From above:
white dome with blue iris and dark pupil at the front edge. No pale ball anywhere.

## What still looks wrong
Nothing obvious. The pupil is fairly large (~40% of the white diameter), which suits the card's cartoon eye.
