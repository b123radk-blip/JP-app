Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 148b-hiku-build.md

Wall time 4.7 min: the model's own turns 0.7 min (14%), tools 4.0 min (86%).
77 model turns, 18108 tokens written (452/s over its turns, prompt reading included); thinking 0 characters vs 20247 of text and code; largest prompt 122109 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 77 | 0.7 min | 14% |
| cost check | 16 | 2.8 min | 60% |
| own node scripts (measuring) | 19 | 0.5 min | 10% |
| check_goals | 3 | 0.3 min | 6% |
| other shell | 44 | 0.2 min | 4% |
| node --check | 2 | 0.2 min | 4% |
| npm test | 2 | 0.1 min | 2% |
| read a file | 21 | 0.0 min | 0% |
| edit / write code | 7 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 4.6 min, after other shell: 2228 tokens written, prompt 119638
- 0.0 min at 0.1 min, after other shell: 1883 tokens written, prompt 78163
- 0.0 min at 3.7 min, after check_goals: 790 tokens written, prompt 98820
- 0.0 min at 3.2 min, after other shell: 758 tokens written, prompt 91453
- 0.0 min at 0.0 min, after read a file: 239 tokens written, prompt 44364
- 0.0 min at 4.7 min, after other shell: 446 tokens written, prompt 122109
- 0.0 min at 0.1 min, after other shell: 191 tokens written, prompt 58552
- 0.0 min at 0.1 min, after other shell: 312 tokens written, prompt 73707

## Timeline (tool runs over 10 s)

- 0.2 min: cost check, 31 s (cd /g/AI/JP-app && node scripts/check-piece-costs.mjs vignette "^q-play-strings$" 2>&1)
- 0.9 min: cost check, 31 s (cd /g/AI/JP-app && node scripts/check-piece-costs.mjs vignette "^q-play-strings$" 2>&1 / t)
- 1.4 min: cost check, 31 s (cd /g/AI/JP-app && timeout 45 node scripts/check-piece-costs.mjs vignette "^q-play-strings)
- 1.9 min: cost check, 31 s (cd /g/AI/JP-app && timeout 40 node scripts/check-piece-costs.mjs vignette "^q-play-strings)
- 2.5 min: cost check, 31 s (cd /g/AI/JP-app && timeout 90 node scripts/check-piece-costs.mjs vignette "^q-play-strings)
- 3.0 min: own node scripts (measuring), 11 s (cd /g/AI/JP-app && sed -i "s/'../scripts/lib/browser.mjs'/'./scripts/lib/browser.mjs'/" de)
- 3.2 min: node --check, 11 s (cd /g/AI/JP-app && node --check src/effects/vignettes/q-play-strings.js && timeout 35 node)
