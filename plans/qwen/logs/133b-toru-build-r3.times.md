Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 133b-toru-build.md

Wall time 8.2 min: the model's own turns 2.3 min (28%), tools 5.8 min (72%).
67 model turns, 49702 tokens written (358/s over its turns, prompt reading included); thinking 119031 characters vs 5004 of text and code; largest prompt 125797 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 67 | 2.3 min | 28% |
| try_value | 11 | 3.2 min | 39% |
| inspect (whole run) | 5 | 1.1 min | 14% |
| own node scripts (measuring) | 13 | 0.7 min | 9% |
| check_goals | 2 | 0.3 min | 4% |
| node --check | 2 | 0.2 min | 3% |
| orbit render | 1 | 0.2 min | 2% |
| npm test | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| measure | 1 | 0.0 min | 0% |
| other shell | 17 | 0.0 min | 0% |
| read a picture | 7 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 3.1 min, after own node scripts (measuring): 4267 tokens written, prompt 76183
- 0.2 min at 1.8 min, after try_value: 3644 tokens written, prompt 67263
- 0.1 min at 1.4 min, after try_value: 3851 tokens written, prompt 62238
- 0.1 min at 4.6 min, after try_value: 3424 tokens written, prompt 87915
- 0.1 min at 0.6 min, after try_value: 3332 tokens written, prompt 50230
- 0.1 min at 0.1 min, after other shell: 2438 tokens written, prompt 41268
- 0.1 min at 7.7 min, after other shell: 2775 tokens written, prompt 121690
- 0.1 min at 7.4 min, after own node scripts (measuring): 100 tokens written, prompt 118973

## Timeline (tool runs over 10 s)

- 0.4 min: try_value, 17 s ()
- 1.1 min: try_value, 17 s ()
- 1.5 min: try_value, 17 s ()
- 2.0 min: try_value, 17 s ()
- 2.3 min: try_value, 17 s ()
- 2.9 min: own node scripts (measuring), 15 s (cd "G:/AI/JP-app" && node scripts/probe.mjs w1298790 --goals plans/qwen/qplans/133-toru/go)
- 3.3 min: try_value, 17 s ()
- 3.6 min: try_value, 17 s ()
- 4.0 min: try_value, 17 s ()
- 4.3 min: try_value, 18 s ()
- 4.9 min: try_value, 17 s ()
- 5.2 min: try_value, 17 s ()
- 5.7 min: node --check, 14 s (cd "G:/AI/JP-app" && node --check src/effects/vignettes/q-photo3.js && node scripts/probe.)
- 6.5 min: inspect (whole run), 21 s (cd "G:/AI/JP-app" && node scripts/inspect.mjs w1298790 --times 1.9,3.0,5.0,7.3 --goals pla)
- 6.9 min: inspect (whole run), 21 s (cd "G:/AI/JP-app" && node scripts/inspect.mjs w1298790 --times 1.9,3.0,5.0,7.3 --goals pla)
- 7.8 min: inspect (whole run), 21 s (cd "G:/AI/JP-app" && node scripts/inspect.mjs w1298790 --times 1.9,3.0,5.0,7.3 --goals pla)
