Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 207b-snow-build.md

Wall time 17.9 min: the model's own turns 3.5 min (20%), tools 14.3 min (80%).
54 model turns, 12323 tokens written (58/s over its turns, prompt reading included); thinking 11390 characters vs 10607 of text and code; largest prompt 69865 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 54 | 3.5 min | 20% |
| check_goals | 4 | 4.1 min | 23% |
| motion | 2 | 3.3 min | 19% |
| inspect (whole run) | 4 | 2.3 min | 13% |
| own node scripts (measuring) | 10 | 1.9 min | 11% |
| npm test | 1 | 1.6 min | 9% |
| cost check | 1 | 0.7 min | 4% |
| orbit render | 1 | 0.3 min | 1% |
| other shell | 15 | 0.1 min | 0% |
| seat | 1 | 0.0 min | 0% |
| git | 3 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| read a file | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.6 min at 0.6 min, after other shell: 2481 tokens written, prompt 38801
- 0.2 min at 0.1 min, after read a file: 49 tokens written, prompt 20414
- 0.2 min at 17.6 min, after git: 1628 tokens written, prompt 68020
- 0.2 min at 11.3 min, after own node scripts (measuring): 207 tokens written, prompt 49810
- 0.2 min at 14.7 min, after check_goals: 874 tokens written, prompt 56892
- 0.2 min at 13.8 min, after motion: 296 tokens written, prompt 52069
- 0.1 min at 1.2 min, after edit / write code: 175 tokens written, prompt 41314
- 0.1 min at 3.4 min, after check_goals: 90 tokens written, prompt 41781

## Timeline (tool runs over 10 s)

- 1.4 min: check_goals, 123 s ()
- 3.6 min: inspect (whole run), 111 s (timeout 180 node scripts/inspect.mjs w1386500 --loop 8 --times 1 --quick 2>&1 / head -50)
- 5.5 min: motion, 102 s ()
- 7.4 min: cost check, 40 s (node scripts/check-piece-costs.mjs vignette "^q-snow$" 2>&1 / tail -20)
- 8.3 min: check_goals, 106 s ()
- 10.3 min: own node scripts (measuring), 62 s (sed -i "s#?preview=1&card=w1386500#?preview=1\&cards=w1386500\&card=w1386500\&t=0#" /tmp/d)
- 11.7 min: own node scripts (measuring), 22 s (timeout 120 node -e "import('./scripts/lib/browser.mjs').then(async m=>{const b=await m.la)
- 12.2 min: motion, 98 s ()
- 14.0 min: own node scripts (measuring), 26 s (timeout 120 node -e "import('./scripts/lib/browser.mjs').then(async m=>{const b=await m.la)
- 14.9 min: check_goals, 10 s ()
- 15.1 min: npm test, 94 s (node --check src/effects/vignettes/q-snow.js && node --check src/effects/vcat-qw.js && npm)
- 16.7 min: inspect (whole run), 29 s (node scripts/check-piece-costs.mjs vignette "^q-snow$" 2>&1 / tail -5; node scripts/inspec)
- 17.2 min: orbit render, 16 s (node scripts/check-piece-costs.mjs vignette "^q-snow$" 2>&1 / tail -3; node scripts/orbit.)
