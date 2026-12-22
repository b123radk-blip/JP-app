# Done: 202-plan-difficult

Idea (one sentence): a cat strains at a big red padlocked iron gate three times — a lunge, a stand on its hind
legs, and a strongest lunge — and the gate never opens.

Why a child gets it: the hardness is on screen from the first second and is the last thing seen — a big bright
padlock on a heavy gate, three hard efforts, and the gate and padlock still exactly as they were. The feedback's
"give up" reading was removed: the cat never walks away and never droops; it drops back facing the shut gate.
plan_check: padlock shows 25.61% as big as the kanji (needs ≥ 8), gate 139.89% (needs ≥ 15), gate and padlock
`still` at 0u drift over the whole loop, cat `turns` 30° on both the lunge and the stand.

What could still look unnatural: the cat is a static model, so the lunges and stand are whole-body pitches about
the hips (the layout pitches about the feet, which plan_check shows as the front into the gate at lunge peaks —
the plan tells the builder to use the hip pivot, not the layout's feet pivot); the stand's front may look stiff
with no paw bones. The padlock hangs at 0.30, so inspect flags it as floating above the ground line in the
layout; in the build it rests against the gate's front face under the hasp plate.

Last plan-check Goals line: 17 of 17 PASS (2 more only once built: the two picture probes); plan-lint: 0 errors,
0 warnings. No FAIL, no TOO FAR reach, no snap.
