Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 149b-shimeru-build.md

Wall time 12.9 min: the model's own turns 8.2 min (64%), tools 4.5 min (35%).
147 model turns, 229922 tokens written (465/s over its turns, prompt reading included); thinking 601374 characters vs 35364 of text and code; largest prompt 176481 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 147 | 8.2 min | 64% |
| try_value | 6 | 1.5 min | 12% |
| inspect (whole run) | 8 | 1.1 min | 9% |
| kit_try | 22 | 0.8 min | 6% |
| check_goals | 2 | 0.2 min | 2% |
| orbit render | 2 | 0.2 min | 2% |
| npm test | 2 | 0.1 min | 1% |
| other shell | 53 | 0.1 min | 1% |
| own node scripts (measuring) | 8 | 0.1 min | 1% |
| look.mjs | 1 | 0.1 min | 1% |
| measure | 4 | 0.1 min | 1% |
| cost check | 6 | 0.1 min | 1% |
| motion | 1 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| read a picture | 7 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a file | 19 | 0.0 min | 0% |
| edit / write code | 13 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 5.3 min, after read a file: 12043 tokens written, prompt 52659
- 0.3 min at 7.2 min, after other shell: 9480 tokens written, prompt 105988
- 0.3 min at 5.9 min, after read a file: 9026 tokens written, prompt 75474
- 0.2 min at 4.3 min, after other shell: 8907 tokens written, prompt 171462
- 0.2 min at 2.7 min, after kit_try: 7071 tokens written, prompt 123046
- 0.2 min at 3.6 min, after kit_try: 6863 tokens written, prompt 148322
- 0.2 min at 2.1 min, after kit_try: 5689 tokens written, prompt 107137
- 0.2 min at 9.3 min, after kit_try: 5449 tokens written, prompt 150534

## Timeline (tool runs over 10 s)

- 6.2 min: try_value, 15 s ()
- 7.5 min: try_value, 15 s ()
- 8.0 min: inspect (whole run), 27 s (cd /g/AI/JP-app && timeout 240 node scripts/inspect.mjs w1436570 --loop 8.4 --times 3.5 --)
- 9.6 min: try_value, 15 s ()
- 9.9 min: try_value, 15 s ()
- 10.3 min: try_value, 15 s ()
- 10.7 min: try_value, 15 s ()
- 11.7 min: inspect (whole run), 36 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru)
