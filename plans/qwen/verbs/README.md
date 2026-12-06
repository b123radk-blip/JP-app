# Verb templates

Realism looks different for each action, so each verb gets its goals written once, here, and every plan that uses the
verb copies them into its goals file (with the plan's own names when they differ). The rules that hold for every
action (nothing slides by itself, the body works with the hands, tools go and come back) need no template: the motion
check applies them to every card (scripts/lib/realism.mjs).

A template is a JSON list of goals in the usual format (scripts/motion.mjs, scripts/lib/realism.mjs), with the
`t` windows of a 4-stroke action from t+1 to t+5; a plan shifts them to its own beats. The skill act-it-out tells the
builder how to meet them. Add a verb when a card needs one and brad flags something no rule caught.

| verb | file | what it pins down |
|---|---|---|
| sweep | sweep.json | broom 35-60° off the floor; 3+ strokes of 0.12-0.35u out and back; dust pushed from behind, ending on the pan |
| hand-over | hand-over.json | the giver's palm on it going out; both palms on it while it waits still; it travels giver -> taker; no fist inside it; big |
| wear-face | wear-face.json | eyes show through (60); a hand on it going on; it comes up; stays still on the face; shows (min 2: real size; kit `spectacles`) |
| wear-head | wear-head.json | fits the head (90); a hand on it going on; it comes down; stays on; big |
| unlock-open | unlock-open.json | key goes in (away); turns 60°+; stays in while turning; door swings 60°+; hand on the key; key clear except hand and lock |
| leap | leap.json | up 0.2u, down 0.2u, seen in the air, big (plan-lint also wants pitch and a middle pivot in the layout) |
| eat-drink | eat-drink.json | a palm on it; up to the mouth; rim at the mouth (offset from the head); tips under 75° while drinking; big |

Names in angle brackets (`<thing>`, `<who>`, `<giver>`) stand for the plan's own names; `t` windows are examples.

`index.json` lists each verb's words (in the card's meaning or a prop's name): plan-lint then asks for the `Verb:` line and every goal of the template.
