Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 220b-everyone-build.md

Wall time 7.4 min: the model's own turns 0.6 min (7%), tools 6.9 min (92%).
34 model turns, 7533 tokens written (227/s over its turns, prompt reading included); thinking 3094 characters vs 9623 of text and code; largest prompt 57537 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 34 | 0.6 min | 7% |
| npm test | 2 | 2.7 min | 36% |
| cost check | 3 | 2.4 min | 33% |
| inspect (whole run) | 1 | 0.9 min | 12% |
| try_value | 2 | 0.5 min | 7% |
| check_goals | 2 | 0.3 min | 4% |
| other shell | 7 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| edit / write code | 7 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 7.3 min, after git: 1359 tokens written, prompt 55944
- 0.0 min at 0.5 min, after check_goals: 486 tokens written, prompt 39513
- 0.0 min at 0.2 min, after other shell: 1013 tokens written, prompt 35567
- 0.0 min at 7.3 min, after read a picture: 218 tokens written, prompt 55613
- 0.0 min at 7.4 min, after git: 354 tokens written, prompt 57537
- 0.0 min at 0.0 min, after the prompt: 96 tokens written, prompt 14451
- 0.0 min at 1.2 min, after try_value: 363 tokens written, prompt 44100
- 0.0 min at 0.2 min, after other shell: 173 tokens written, prompt 35342

## Timeline (tool runs over 10 s)

- 0.3 min: check_goals, 16 s ()
- 0.6 min: try_value, 17 s ()
- 0.9 min: try_value, 16 s ()
- 1.2 min: npm test, 155 s (node --check src/effects/vignettes/q-everyone.js && node --check src/effects/vcat-qw.js &&)
- 3.9 min: cost check, 136 s (node scripts/check-piece-costs.mjs vignette "^q-everyone$"; node scripts/motion.mjs w12021)
- 6.3 min: inspect (whole run), 56 s (node scripts/seat.mjs w1202150 --times 1.5,3.5,6.2 2>&1 / tail -25; node scripts/orbit.mjs)
