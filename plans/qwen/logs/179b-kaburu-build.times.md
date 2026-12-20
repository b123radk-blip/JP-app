Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 179b-kaburu-build.md

Wall time 15.3 min: the model's own turns 6.6 min (43%), tools 8.7 min (57%).
41 model turns, 20874 tokens written (53/s over its turns, prompt reading included); thinking 24032 characters vs 14175 of text and code; largest prompt 88033 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 41 | 6.6 min | 43% |
| try_value | 8 | 4.5 min | 29% |
| check_goals | 4 | 2.4 min | 16% |
| cost check | 2 | 0.6 min | 4% |
| npm test | 1 | 0.5 min | 3% |
| inspect (whole run) | 1 | 0.5 min | 3% |
| orbit render | 1 | 0.2 min | 1% |
| measure | 4 | 0.1 min | 1% |
| own node scripts (measuring) | 4 | 0.0 min | 0% |
| git | 1 | 0.0 min | 0% |
| other shell | 4 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |
| read a file | 3 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 14.4 min, after read a picture: 1992 tokens written, prompt 85748
- 0.3 min at 11.9 min, after own node scripts (measuring): 720 tokens written, prompt 79306
- 0.2 min at 5.4 min, after try_value: 1758 tokens written, prompt 52632
- 0.2 min at 15.1 min, after git: 279 tokens written, prompt 88033
- 0.2 min at 4.4 min, after try_value: 1013 tokens written, prompt 48042
- 0.2 min at 0.3 min, after other shell: 2455 tokens written, prompt 38761
- 0.2 min at 14.9 min, after edit / write code: 91 tokens written, prompt 87778
- 0.2 min at 13.3 min, after inspect (whole run): 277 tokens written, prompt 82077

## Timeline (tool runs over 10 s)

- 0.7 min: cost check, 34 s (node --check src/effects/vignettes/q-put-on-head.js && node --check src/effects/vcat-qw.js)
- 1.3 min: check_goals, 94 s ()
- 3.0 min: check_goals, 15 s ()
- 3.8 min: try_value, 36 s ()
- 4.8 min: try_value, 32 s ()
- 5.6 min: try_value, 31 s ()
- 6.3 min: try_value, 31 s ()
- 7.0 min: try_value, 31 s ()
- 7.7 min: try_value, 31 s ()
- 8.5 min: check_goals, 16 s ()
- 9.0 min: try_value, 33 s ()
- 9.8 min: check_goals, 18 s ()
- 10.5 min: try_value, 46 s ()
- 12.2 min: npm test, 29 s (node --check src/effects/vignettes/q-put-on-head.js && node --check src/effects/vcat-qw.js)
- 12.8 min: inspect (whole run), 27 s (node scripts/check-piece-costs.mjs vignette "^q-put-on-head$" 2>&1 / tail -5; node scripts)
- 13.7 min: orbit render, 11 s (node scripts/check-piece-costs.mjs vignette "^q-put-on-head$" 2>&1 / tail -3; node scripts)
