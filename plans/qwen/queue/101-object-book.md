# Object task 101: book (library at real size, batch 1)

Task: object
Object: book
Card: w1523940
Model: basalt
Size: 0.08 0.117 0.016
Real: 0.15 0.22 0.03
Show: 3.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/book.probe.json
Opts: {"open":1}
What: a hardback book standing up, cover toward +z, spine at -x; opts.open 0..1 opens it to a spread of pages

**You make one object and nothing else**: `src/effects/pieces/objects/book.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a hardback book standing up, cover toward +z, spine at -x; opts.open 0..1 opens it to a spread of pages. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a coloured hard cover, a little bigger than the pages
- a spine with a lighter band
- the pale page edges showing on the open sides
- open: two white pages with lines of text

**Tell:** a cover with a spine and the stack of pale pages: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.15 x 0.22 x 0.03 m = 0.08u long (x), 0.117u tall (y), 0.016u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 3.5 times bigger (`--show 3.5`); the numbers stay its real size. Options: {"open":1} (check that state too: `--opts '{"open":1}'`; with no options it is the plain state).
**Check:** `node scripts/object-check.mjs book --card w1523940 --yaw 0 --budget 3 --size "0.08 0.117 0.016" --show 3.5`, then open
`.cache/object/book/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
