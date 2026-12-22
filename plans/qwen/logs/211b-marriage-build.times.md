Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 211b-marriage-build.md

Wall time 4.7 min: the model's own turns 1.1 min (23%), tools 3.6 min (76%).
26 model turns, 10419 tokens written (157/s over its turns, prompt reading included); thinking 10081 characters vs 13254 of text and code; largest prompt 61475 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 26 | 1.1 min | 23% |
| npm test | 1 | 2.3 min | 48% |
| inspect (whole run) | 1 | 0.4 min | 9% |
| orbit render | 1 | 0.3 min | 7% |
| check_goals | 2 | 0.3 min | 5% |
| try_value | 1 | 0.2 min | 5% |
| motion | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| other shell | 7 | 0.0 min | 0% |
| git | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 3 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.2 min, after other shell: 2791 tokens written, prompt 39255
- 0.2 min at 4.5 min, after read a picture: 1501 tokens written, prompt 59557
- 0.1 min at 2.7 min, after npm test: 153 tokens written, prompt 42587
- 0.1 min at 3.0 min, after other shell: 1185 tokens written, prompt 45796
- 0.1 min at 2.9 min, after check_goals: 687 tokens written, prompt 44655
- 0.1 min at 3.4 min, after other shell: 1050 tokens written, prompt 49746
- 0.0 min at 4.7 min, after git: 416 tokens written, prompt 61475
- 0.0 min at 4.4 min, after inspect (whole run): 201 tokens written, prompt 57621

## Timeline (tool runs over 10 s)

- 0.4 min: npm test, 137 s (node --check src/effects/vignettes/q-marriage.js && node --check src/effects/vcat-qw.js; n)
- 3.1 min: try_value, 14 s ()
- 3.7 min: orbit render, 19 s (node --check src/effects/vignettes/q-marriage.js && npm test 2>&1 / tail -4; node scripts/)
- 4.0 min: inspect (whole run), 26 s (node scripts/inspect.mjs w1254790 --times 1,5 --loop 8.4 --goals plans/qwen/qplans/211-mar)
