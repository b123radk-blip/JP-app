Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 148b-hiku-build.md

Wall time 4.7 min: the model's own turns 1.3 min (27%), tools 3.4 min (73%).
35 model turns, 30504 tokens written (402/s over its turns, prompt reading included); thinking 63687 characters vs 6622 of text and code; largest prompt 81177 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 35 | 1.3 min | 27% |
| try_value | 6 | 1.6 min | 34% |
| inspect (whole run) | 3 | 0.8 min | 16% |
| node --check | 3 | 0.4 min | 8% |
| npm test | 4 | 0.3 min | 7% |
| check_goals | 3 | 0.3 min | 6% |
| other shell | 7 | 0.0 min | 1% |
| measure | 2 | 0.0 min | 1% |
| own node scripts (measuring) | 2 | 0.0 min | 1% |
| read a picture | 3 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |
| read a file | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 2.1 min, after read a picture: 5887 tokens written, prompt 57805
- 0.1 min at 0.1 min, after read a file: 3689 tokens written, prompt 36798
- 0.1 min at 2.6 min, after try_value: 3596 tokens written, prompt 66797
- 0.1 min at 3.0 min, after try_value: 2257 tokens written, prompt 71692
- 0.1 min at 1.2 min, after try_value: 1772 tokens written, prompt 47784
- 0.1 min at 1.5 min, after measure: 1938 tokens written, prompt 52662
- 0.1 min at 0.0 min, after read a picture: 1350 tokens written, prompt 33047
- 0.0 min at 3.6 min, after node --check: 126 tokens written, prompt 75888

## Timeline (tool runs over 10 s)

- 0.3 min: try_value, 11 s ()
- 0.9 min: try_value, 17 s ()
- 1.6 min: try_value, 17 s ()
- 2.4 min: try_value, 17 s ()
- 2.8 min: try_value, 17 s ()
- 3.1 min: try_value, 17 s ()
- 3.9 min: inspect (whole run), 40 s (cd G:/AI/JP-app && node scripts/orbit.mjs w1419370 --times 1.4,3.0,6.1 --out plans/qwen/re)
