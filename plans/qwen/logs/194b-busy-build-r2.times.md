Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 194b-busy-build.md

Wall time 2.8 min: the model's own turns 0.9 min (33%), tools 1.9 min (67%).
33 model turns, 13964 tokens written (247/s over its turns, prompt reading included); thinking 24982 characters vs 2698 of text and code; largest prompt 59861 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 33 | 0.9 min | 33% |
| try_value | 2 | 0.9 min | 31% |
| check_goals | 2 | 0.4 min | 14% |
| inspect (whole run) | 2 | 0.3 min | 11% |
| measure | 3 | 0.1 min | 3% |
| orbit render | 1 | 0.1 min | 3% |
| npm test | 1 | 0.1 min | 2% |
| own node scripts (measuring) | 1 | 0.0 min | 1% |
| other shell | 5 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| run | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.6 min, after measure: 2527 tokens written, prompt 34126
- 0.2 min at 1.0 min, after other shell: 2279 tokens written, prompt 42663
- 0.1 min at 0.8 min, after measure: 1568 tokens written, prompt 37168
- 0.1 min at 1.6 min, after try_value: 1478 tokens written, prompt 46266
- 0.1 min at 2.7 min, after other shell: 1808 tokens written, prompt 57990
- 0.0 min at 0.1 min, after read a file: 611 tokens written, prompt 27628
- 0.0 min at 0.9 min, after read a file: 427 tokens written, prompt 41812
- 0.0 min at 0.0 min, after the prompt: 102 tokens written, prompt 15302

## Timeline (tool runs over 10 s)

- 0.1 min: check_goals, 25 s ()
- 1.1 min: try_value, 27 s ()
- 1.7 min: try_value, 27 s ()
- 2.3 min: inspect (whole run), 19 s (node scripts/inspect.mjs w1519290 --loop 8 --goals plans/qwen/goals/194b-busy-build.json -)
