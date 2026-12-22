Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 201-busy-build.md

Wall time 16.0 min: the model's own turns 6.9 min (43%), tools 9.0 min (57%).
51 model turns, 23250 tokens written (56/s over its turns, prompt reading included); thinking 35539 characters vs 5663 of text and code; largest prompt 94396 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 51 | 6.9 min | 43% |
| npm test | 4 | 4.5 min | 28% |
| try_value | 24 | 3.0 min | 19% |
| inspect (whole run) | 1 | 1.3 min | 8% |
| motion | 1 | 0.1 min | 1% |
| check_goals | 1 | 0.1 min | 0% |
| measure | 1 | 0.0 min | 0% |
| other shell | 6 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 10.2 min, after try_value: 994 tokens written, prompt 80983
- 0.4 min at 15.4 min, after git: 1718 tokens written, prompt 92390
- 0.4 min at 4.2 min, after other shell: 1136 tokens written, prompt 45361
- 0.4 min at 3.4 min, after try_value: 1207 tokens written, prompt 38684
- 0.3 min at 5.5 min, after try_value: 1034 tokens written, prompt 53088
- 0.3 min at 8.4 min, after try_value: 1394 tokens written, prompt 71662
- 0.3 min at 9.0 min, after try_value: 1113 tokens written, prompt 74632
- 0.3 min at 13.0 min, after npm test: 97 tokens written, prompt 83737

## Timeline (tool runs over 10 s)

- 0.3 min: npm test, 120 s (echo "QWEN_SLOW=$QWEN_SLOW"; npm test 2>&1 / tail -30)
- 2.9 min: try_value, 16 s ()
- 3.2 min: try_value, 12 s ()
- 6.6 min: try_value, 10 s ()
- 7.1 min: try_value, 11 s ()
- 8.8 min: try_value, 11 s ()
- 9.6 min: try_value, 12 s ()
- 10.9 min: npm test, 129 s (node --check src/effects/vignettes/q-busy.js && echo SYNTAX-OK; QWEN_SLOW= npm test 2>&1 /)
- 13.3 min: npm test, 20 s (QWEN_SLOW= npm test 2>&1 / grep -E "^ℹ (tests/pass/fail)" ; node scripts/check-piece-costs)
- 13.8 min: inspect (whole run), 76 s (node scripts/orbit.mjs w1519290 --out plans/qwen/renders/201-busy-build.jpg 2>&1 / tail -3)
