# Report: 218b-face-build-obj-face-ear

## What I changed
`src/effects/pieces/objects/face-ear.js` only. One `solidProp` (1 draw call, 1936 triangles):
- Body: `G.lathe` teardrop profile (narrow bottom, widest 0.11u radius at y 0.15u, rounded top), scaled z 0.5 — measured 0.22u wide × 0.24u tall × 0.113u deep, taller than wide (probe), resting on y=0, centred.
- Front (+z) helix ridge: partial torus (R 0.075u, tube 0.013u) in a lighter brown, half-sunk into the dome.
- Inner ear curve: smaller partial torus (R 0.042u) in a darker brown. All three parts are brown shades of #2b1c12.

## Where I left the plan, and why
The brief's "0.24 wide, 0.22 tall" contradicts its own "taller than wide" tell and the Real: 0.06 × 0.07 m. Built 0.22 × 0.24 (within 25% of both, and taller than wide). The "brown all over" single colour quantised to one colour bucket and failed the 3-colour check, so the rim/inner ear use brown shades — still reads brown.

## Checks (last run)
```
Object face-ear: length 0.22u (x), height 0.24u (y), depth 0.113u (z); 1 mesh (draw calls), 1936 triangles
PASS length about 0.24u: 0.22u / height about 0.22u: 0.24u / depth about 0.11u: 0.113u
PASS rests on y = 0 / centred / draw calls at most 1 / triangles at most 8000
PASS colours that show: 3 colours over 1.5%, the second 21.6%
VERIFY COMPLETE: geometry passed
```
No Opts in the task, so only the plain state was checked.

## Fix recorded (before/after)
Side view: helix ridge detached as a bar off the dome. Sunk helix z 0.05→0.045u, inner z 0.052→0.048u. After: depth 0.117→0.113u, centre z 0.004→0.001u; front C-ridge unchanged, side sliver reduced to the rim end where the dome curves away.

## What still looks wrong
From the side a thin rim end still protrudes where the dome curves away; from above the ear reads as a spiral. Back is a plain smooth dome (as briefed: flat back). Front/three-quarter read as an ear.
