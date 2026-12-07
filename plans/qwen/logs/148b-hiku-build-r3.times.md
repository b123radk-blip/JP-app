Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 148b-hiku-build.md

Wall time 4.4 min: the model's own turns 1.5 min (34%), tools 2.9 min (65%).
33 model turns, 37976 tokens written (420/s over its turns, prompt reading included); thinking 81503 characters vs 5705 of text and code; largest prompt 88449 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 33 | 1.5 min | 34% |
| try_value | 6 | 1.4 min | 32% |
| inspect (whole run) | 2 | 0.5 min | 11% |
| check_goals | 2 | 0.3 min | 6% |
| own node scripts (measuring) | 2 | 0.3 min | 6% |
| orbit render | 1 | 0.2 min | 4% |
| node --check | 1 | 0.1 min | 3% |
| npm test | 2 | 0.1 min | 3% |
| measure | 1 | 0.0 min | 1% |
| git | 1 | 0.0 min | 0% |
| other shell | 4 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.7 min, after try_value: 10228 tokens written, prompt 46996
- 0.3 min at 0.2 min, after measure: 6389 tokens written, prompt 39156
- 0.2 min at 2.2 min, after read a picture: 6535 tokens written, prompt 66475
- 0.1 min at 1.3 min, after try_value: 3144 tokens written, prompt 58518
- 0.1 min at 4.3 min, after git: 1865 tokens written, prompt 86451
- 0.1 min at 3.5 min, after node --check: 171 tokens written, prompt 80978
- 0.0 min at 3.0 min, after try_value: 1231 tokens written, prompt 77080
- 0.0 min at 2.5 min, after own node scripts (measuring): 139 tokens written, prompt 73270

## Timeline (tool runs over 10 s)

- 0.4 min: try_value, 16 s ()
- 1.0 min: try_value, 17 s ()
- 1.4 min: try_value, 17 s ()
- 2.8 min: try_value, 17 s ()
- 3.1 min: try_value, 17 s ()
- 3.7 min: inspect (whole run), 29 s (node scripts/inspect.mjs w1419370 --goals plans/qwen/goals/148b-hiku-build.json --loop 8.4)
