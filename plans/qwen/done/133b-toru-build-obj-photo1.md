# Report: 133b-toru-build-obj-photo1

## What the object is made of
`src/effects/pieces/objects/photo1.js`, 2 draw calls, 238 triangles:
1. **Paper**: one white slab (`S.roundRect` 0.17 x 0.22u, tiny 0.006u corner radius), depth 0.006u, roughness 0.9,
   no frame or mounts; back and edges plain paper.
2. **Picture decal** (`decal`, 128 px, glow 0.5) 0.001u in front of the paper's front face: a pale green ground
   (`#cfe3b4`) inside an even white border (exactly 0.017u = 1/10 of the card's width on all four sides, since the
   green region is `W-2B x H-2B` centred), and a flat orange-brown shiba dog (`#c07a2e`) printed on it: round head
   with a snout and dark nose, two floppy ears drooping down the sides of the head, four short legs, oval body,
   a thick curled tail stroke leaving the body's right side, and two dark eye dots (`#33241a`).

## What I changed during checks
- Round 1: ears 1.7 hr tall read cat-like; head floated 0.06 Dh above the body with a green gap; depth measured
  0.008u (decal offset 0.002u). Fixed: ears shortened to 1.3 hr, decal offset to 0.001u -> depth 0.007u (within 25%).
- Round 2: body raised so the head and body overlap/touch (one flat shape as the brief asks); eye dots moved wider
  apart (±0.55 hr) and slightly larger.
- Round 3 (this fix): the watcher's probe said the animal read as a cat (pointed triangular ears + long curled tail).
  Redesign of the dog to be unmistakably a dog:
  - Ears changed from pointed triangles on top to **floppy ears drooping down** along the sides (the key cat vs dog
    differentiator; shiba ears fold down).
  - Added **four short legs** at the bottom of the body (breaks the "sitting cat" silhouette entirely).
  - Added a **snout** (elliptical bump extending from the lower head) and a **dark nose** dot on it.
  - Tail made thicker (lineWidth 0.065 Dh instead of 0.045 Dh) so it reads as a bushy shiba curl, not a thin cat tail.
  - Body made slightly wider (0.24 Dw instead of 0.22 Dw) for a chunkier dog torso.
  - Head slightly larger (0.15 Dh instead of 0.14 Dh).

## Checks (last run, after the final edit)
```
## Object photo1: length 0.17u (x), height 0.22u (y), depth 0.007u (z); 2 meshes (draw calls), 238 triangles; about 54 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cccccc 45.2%, #ffffff 32.4%, #cc6633 16.7%, #cccc99 2.8%, #cc9966 1.3%, #cc9933 1.1%
Colours from the back: #ffffff 100%
  PASS has something to see: 2 meshes
  PASS length about 0.17u: 0.17u
  PASS height about 0.22u: 0.22u
  PASS depth about 0.006u: 0.007u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.001u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 238
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 32.4%
VERIFY COMPLETE: geometry passed
```

## Views (opened, final)
- **as the card shows it**: white card, even border, pale green ground, orange dog with floppy ears, legs, snout
  reading clearly as a dog at a glance.
- **three-quarter**: same, picture on the front face only.
- **side**: a thin white card, as a print is.
- **back**: plain white paper, 100% white.
- **from above**: the print leaning, picture visible.

## What still looks wrong
The dog now reads clearly as a dog (floppy ears, four legs, snout) rather than a cat. At 54 px wide the eye dots
are about 2 px each: visible in the views, small but present. The tail is thick and curls upward, matching a shiba's
characteristic curled tail. No remaining issues identified.