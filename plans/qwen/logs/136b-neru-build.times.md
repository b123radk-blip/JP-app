Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 136b-neru-build.md

Wall time 9.6 min: the model's own turns 1.3 min (13%), tools 8.3 min (87%).
39 model turns, 34384 tokens written (457/s over its turns, prompt reading included); thinking 73815 characters vs 17804 of text and code; largest prompt 103325 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 39 | 1.3 min | 13% |
| cost check | 2 | 7.4 min | 78% |
| try_value | 1 | 0.3 min | 3% |
| inspect (whole run) | 1 | 0.2 min | 2% |
| check_goals | 1 | 0.1 min | 1% |
| orbit render | 1 | 0.1 min | 1% |
| npm test | 1 | 0.1 min | 1% |
| motion | 2 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| measure | 1 | 0.0 min | 0% |
| other shell | 12 | 0.0 min | 0% |
| read a file | 20 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 8.3 min, after read a file: 7973 tokens written, prompt 75295
- 0.2 min at 0.3 min, after other shell: 7299 tokens written, prompt 60628
- 0.2 min at 0.1 min, after other shell: 4317 tokens written, prompt 55771
- 0.1 min at 9.5 min, after other shell: 2835 tokens written, prompt 100263
- 0.0 min at 8.9 min, after motion: 1047 tokens written, prompt 86268
- 0.0 min at 0.1 min, after other shell: 893 tokens written, prompt 52233
- 0.0 min at 8.2 min, after measure: 1107 tokens written, prompt 72297
- 0.0 min at 8.2 min, after check_goals: 856 tokens written, prompt 71298

## Timeline (tool runs over 10 s)

- 0.5 min: cost check, 445 s (cd /g/AI/JP-app && node --check src/effects/vignettes/q-sleep.js && echo "SYNTAX OK"; echo)
- 8.5 min: try_value, 17 s ()
- 9.1 min: inspect (whole run), 11 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1360010 --goals plans/qwen/qplans/136-neru/go)
