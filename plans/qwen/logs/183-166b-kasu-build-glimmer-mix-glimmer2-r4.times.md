Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 183-166b-kasu-build-glimmer-mix-glimmer2.md

Wall time 14.8 min: the model's own turns 7.6 min (52%), tools 7.2 min (48%).
42 model turns, 23176 tokens written (51/s over its turns, prompt reading included); thinking 48145 characters vs 5519 of text and code; largest prompt 87106 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 42 | 7.6 min | 52% |
| try_value | 6 | 3.9 min | 26% |
| check_goals | 6 | 1.9 min | 13% |
| own node scripts (measuring) | 10 | 0.7 min | 4% |
| npm test | 1 | 0.6 min | 4% |
| measure | 7 | 0.1 min | 1% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| read a picture | 6 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 2.9 min, after measure: 4093 tokens written, prompt 50526
- 0.4 min at 6.9 min, after try_value: 1965 tokens written, prompt 67210
- 0.4 min at 0.6 min, after read a picture: 2025 tokens written, prompt 38254
- 0.3 min at 4.1 min, after measure: 2380 tokens written, prompt 57866
- 0.3 min at 6.0 min, after try_value: 1493 tokens written, prompt 64476
- 0.3 min at 5.1 min, after try_value: 1370 tokens written, prompt 61720
- 0.2 min at 9.3 min, after check_goals: 774 tokens written, prompt 74538
- 0.2 min at 0.2 min, after read a picture: 1112 tokens written, prompt 35963

## Timeline (tool runs over 10 s)

- 1.0 min: check_goals, 18 s ()
- 2.4 min: check_goals, 20 s ()
- 3.6 min: check_goals, 20 s ()
- 4.4 min: try_value, 39 s ()
- 5.3 min: try_value, 39 s ()
- 6.3 min: try_value, 40 s ()
- 7.5 min: check_goals, 19 s ()
- 8.0 min: try_value, 38 s ()
- 9.0 min: check_goals, 19 s ()
- 9.6 min: try_value, 38 s ()
- 10.5 min: check_goals, 19 s ()
- 11.1 min: try_value, 38 s ()
- 12.5 min: own node scripts (measuring), 18 s (node scripts/probe.mjs w1411160 --goals plans/qwen/qplans/166-kasu/goals.json 2>&1 / tail )
- 13.6 min: own node scripts (measuring), 13 s (timeout 120 node scripts/probe.mjs w1411160 --goals plans/qwen/qplans/166-kasu/goals.json )
- 14.0 min: npm test, 35 s (npm test 2>&1 / tail -5; node scripts/check-piece-costs.mjs vignette "^q-lend$" 2>&1 / tai)
