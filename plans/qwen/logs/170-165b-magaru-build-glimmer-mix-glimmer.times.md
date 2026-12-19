Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 170-165b-magaru-build-glimmer-mix-glimmer.md

Wall time 3.9 min: the model's own turns 0.6 min (15%), tools 3.3 min (85%).
10 model turns, 3909 tokens written (114/s over its turns, prompt reading included); thinking 2633 characters vs 5394 of text and code; largest prompt 39072 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 10 | 0.6 min | 15% |
| motion | 1 | 1.6 min | 40% |
| npm test | 1 | 1.1 min | 29% |
| cost check | 2 | 0.6 min | 16% |
| other shell | 3 | 0.0 min | 0% |
| read a file | 5 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 2.1 min, after cost check: 93 tokens written, prompt 39072
- 0.1 min at 0.2 min, after other shell: 2007 tokens written, prompt 35342
- 0.1 min at 0.1 min, after other shell: 605 tokens written, prompt 32674
- 0.1 min at 3.8 min, after motion: 0 tokens written, prompt 0
- 0.1 min at 2.0 min, after cost check: 115 tokens written, prompt 38072
- 0.0 min at 0.0 min, after read a file: 252 tokens written, prompt 26670
- 0.0 min at 0.0 min, after the prompt: 355 tokens written, prompt 13876
- 0.0 min at 0.3 min, after edit / write code: 172 tokens written, prompt 37391

## Timeline (tool runs over 10 s)

- 0.3 min: npm test, 67 s (node --check src/effects/vignettes/q-bend.js && npm test 2>&1 / tail -20; node scripts/che)
- 1.5 min: cost check, 34 s (timeout 120 node scripts/check-piece-costs.mjs vignette "^q-bend$" 2>&1 / tail -8)
- 2.2 min: motion, 94 s ()
