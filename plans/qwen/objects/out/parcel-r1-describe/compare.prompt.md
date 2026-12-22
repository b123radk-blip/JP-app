You check a 3D object against its brief. Use no tool and read no file: judge only the text below.

THE BRIEF (what the object must be):
- What: a cardboard parcel box seen from the front (+z), length along x: a brown box with a red ribbon band down the front face, a pale shipping label low on the front, a red ribbon bow on top, and red ribbon tails merged into the body mesh running over the top and down the front and back faces
- must have: a brown box, 0.29u long in x, 0.20u tall and 0.24u deep, faces flat
- must have: a red ribbon band 0.035u wide running down the front face at 0.125u to the right of the middle
- must have: a thin pale slab 0.10u wide and 0.07u tall, low on the front face toward -x
- must have: a red ribbon knot with 2 loops on top of the box
- must have: the two ribbon tails are merged into the body mesh (one solidProp, one mesh named 'parcel'): a thin red strip on the top running out over the front face and a thin red strip over the back face, part of the body geometry, with no separate tailA or tailB meshes
- the feature that must say what it is: the tell is a brown box with a red ribbon band down its front face and a pale label: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the ribbon band is red on both sides of the pale label; the knot sits on the top of the box, not on a face; separate L-shaped tail meshes must not be built: a separate tail's lowest vertex sits on the front or back face inside the ribbon band's footprint, so the support ray from it down hits the box top and reports the tail as sunk into the box; merged into the body, there is no separate tail to measure.

WHAT SOMEONE WHO NEVER SAW THE BRIEF DESCRIBED, looking at pictures of it:
- at first glance: plain tan box with red strap and bow
- part: main box: large matte tan rectangular cuboid, wider than tall, darker brown strip along the bottom
- part: red strap: flat vertical red band wrapping over the top and down the sides, near one end of the box
- part: bow/knot: small lumpy red three-lobed form on top of the box at the strap, with two side lobes
- part: label: flat off-white/grey rectangular patch on a lower face of the box
- part: mark: short thin dark horizontal line on the red strap
- part: top line: thin dark horizontal line across the top face in the from-above view
- odd: no lid seam, handle, opening or text is visible
- odd: bow is small and bulbous rather than a neat ribbon bow with tails
- odd: pale label looks white from the front but grey and on a side face from other angles
- odd: dark line on the top face is only visible from above

List only clear mismatches a child would notice at a glance:
- "missing": a must-have part the description does not mention at all (wording may differ; a simple cartoon version counts).
- "extra": a part described that a real one of these never has, or that makes it look like something else (a car
  whose wheels look like human feet; a lamp whose shade looks like a hat).
- "wrong": the first-glance look is a different thing from the brief's What.
Simple shapes, flat colours and fewer details than a real one are NOT problems. Colours are not problems unless the
brief names them. When nothing is clearly wrong, all three lists are empty.
End with one line of JSON: {"missing": [...], "extra": [...], "wrong": [...]}
