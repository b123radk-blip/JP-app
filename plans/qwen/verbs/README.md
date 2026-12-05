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

`index.json` lists each verb's words (in the card's meaning or a prop's name): plan-lint then asks for the `Verb:` line and every goal of the template.
