Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 220b-everyone-build.md

Wall time 3.6 min: the model's own turns 1.5 min (40%), tools 2.2 min (60%).
38 model turns, 23868 tokens written (274/s over its turns, prompt reading included); thinking 37580 characters vs 6458 of text and code; largest prompt 78640 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 38 | 1.5 min | 40% |
| try_value | 4 | 0.9 min | 25% |
| inspect (whole run) | 1 | 0.6 min | 17% |
| own node scripts (measuring) | 4 | 0.4 min | 10% |
| npm test | 2 | 0.1 min | 2% |
| node --check | 1 | 0.0 min | 1% |
| measure | 2 | 0.0 min | 1% |
| inspect --look (close-up) | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| other shell | 3 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| check_goals | 1 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.3 min, after read a file: 4006 tokens written, prompt 42098
- 0.2 min at 1.6 min, after read a picture: 1905 tokens written, prompt 58394
- 0.1 min at 1.9 min, after read a picture: 1246 tokens written, prompt 63637
- 0.1 min at 2.3 min, after own node scripts (measuring): 2150 tokens written, prompt 64915
- 0.1 min at 0.1 min, after read a picture: 1264 tokens written, prompt 34789
- 0.1 min at 0.2 min, after measure: 1642 tokens written, prompt 38151
- 0.1 min at 0.8 min, after try_value: 2128 tokens written, prompt 48091
- 0.1 min at 3.5 min, after git: 1863 tokens written, prompt 76657

## Timeline (tool runs over 10 s)

- 0.5 min: try_value, 14 s ()
- 0.9 min: try_value, 14 s ()
- 1.1 min: try_value, 14 s ()
- 2.0 min: own node scripts (measuring), 18 s (timeout 120 node scripts/probe.mjs w1202150 --goals plans/qwen/qplans/220-everyone/goals.j)
- 2.4 min: try_value, 14 s ()
- 2.9 min: inspect (whole run), 37 s (node scripts/orbit.mjs w1202150 --out plans/qwen/renders/220b-everyone-build.jpg 2>&1 / ta)
