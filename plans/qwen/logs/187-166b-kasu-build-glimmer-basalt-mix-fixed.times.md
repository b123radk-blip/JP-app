Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 187-166b-kasu-build-glimmer-basalt-mix-fixed.md

Wall time 1.8 min: the model's own turns 0.3 min (19%), tools 1.4 min (81%).
20 model turns, 5124 tokens written (254/s over its turns, prompt reading included); thinking 1090 characters vs 8421 of text and code; largest prompt 45222 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 20 | 0.3 min | 19% |
| inspect (whole run) | 1 | 0.6 min | 35% |
| npm test | 1 | 0.5 min | 27% |
| check_goals | 1 | 0.3 min | 15% |
| cost check | 2 | 0.0 min | 2% |
| motion | 1 | 0.0 min | 1% |
| git | 3 | 0.0 min | 0% |
| other shell | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 5 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 1.7 min, after git: 1384 tokens written, prompt 43560
- 0.1 min at 0.1 min, after other shell: 1586 tokens written, prompt 34592
- 0.0 min at 0.0 min, after the prompt: 99 tokens written, prompt 13846
- 0.0 min at 1.6 min, after read a picture: 158 tokens written, prompt 43273
- 0.0 min at 1.8 min, after git: 258 tokens written, prompt 45222
- 0.0 min at 0.2 min, after edit / write code: 229 tokens written, prompt 36217
- 0.0 min at 0.0 min, after read a file: 87 tokens written, prompt 24181
- 0.0 min at 0.1 min, after git: 138 tokens written, prompt 28365

## Timeline (tool runs over 10 s)

- 0.2 min: check_goals, 16 s ()
- 0.5 min: npm test, 29 s (npm test 2>&1 / tail -5)
- 1.0 min: inspect (whole run), 37 s (node scripts/orbit.mjs w1411160 --out plans/qwen/renders/187-166b-kasu-build-glimmer-basal)
