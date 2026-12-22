Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 193b-light-weight-build.md

Wall time 2.2 min: the model's own turns 1.0 min (43%), tools 1.3 min (57%).
39 model turns, 13966 tokens written (241/s over its turns, prompt reading included); thinking 16889 characters vs 14627 of text and code; largest prompt 73436 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 39 | 1.0 min | 43% |
| inspect (whole run) | 1 | 0.5 min | 20% |
| check_goals | 4 | 0.4 min | 18% |
| try_value | 2 | 0.2 min | 10% |
| cost check | 2 | 0.1 min | 4% |
| npm test | 1 | 0.1 min | 2% |
| measure | 1 | 0.0 min | 1% |
| other shell | 6 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 1 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.1 min, after other shell: 2013 tokens written, prompt 40324
- 0.1 min at 2.1 min, after git: 1809 tokens written, prompt 71434
- 0.1 min at 0.7 min, after check_goals: 1384 tokens written, prompt 50091
- 0.1 min at 0.5 min, after check_goals: 1149 tokens written, prompt 46972
- 0.1 min at 0.3 min, after other shell: 1432 tokens written, prompt 42701
- 0.0 min at 0.3 min, after edit / write code: 560 tokens written, prompt 44171
- 0.0 min at 1.3 min, after check_goals: 363 tokens written, prompt 60671
- 0.0 min at 1.1 min, after try_value: 443 tokens written, prompt 57257

## Timeline (tool runs over 10 s)

- 1.6 min: inspect (whole run), 27 s (node scripts/orbit.mjs w1252560 --out plans/qwen/renders/193b-light-weight-build.jpg 2>&1 )
