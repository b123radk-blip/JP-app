Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 093b-abiru-build.md

Wall time 14.4 min: the model's own turns 2.8 min (20%), tools 11.6 min (80%).
59 model turns, 70699 tokens written (420/s over its turns, prompt reading included); thinking 183706 characters vs 15676 of text and code; largest prompt 169195 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 59 | 2.8 min | 20% |
| try_value | 8 | 5.3 min | 37% |
| own node scripts (measuring) | 11 | 5.1 min | 36% |
| check_goals | 2 | 0.7 min | 5% |
| inspect (whole run) | 2 | 0.2 min | 1% |
| measure | 3 | 0.1 min | 1% |
| seat | 2 | 0.1 min | 1% |
| inspect --look (close-up) | 1 | 0.0 min | 0% |
| other shell | 6 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 15 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 1.2 min, after own node scripts (measuring): 9111 tokens written, prompt 68888
- 0.3 min at 1.9 min, after other shell: 7941 tokens written, prompt 94945
- 0.3 min at 12.5 min, after try_value: 6678 tokens written, prompt 149793
- 0.2 min at 1.6 min, after measure: 5082 tokens written, prompt 85178
- 0.2 min at 7.1 min, after own node scripts (measuring): 3940 tokens written, prompt 109824
- 0.1 min at 0.5 min, after read a file: 3748 tokens written, prompt 45569
- 0.1 min at 4.8 min, after own node scripts (measuring): 2970 tokens written, prompt 105640
- 0.1 min at 13.0 min, after own node scripts (measuring): 2815 tokens written, prompt 157166

## Timeline (tool runs over 10 s)

- 0.1 min: check_goals, 20 s ()
- 2.2 min: own node scripts (measuring), 156 s (cd G:/AI/JP-app; node .cache/search.mjs 2>&1 / head -30)
- 5.0 min: own node scripts (measuring), 126 s (cd G:/AI/JP-app; sed -i 's/scales: \[1, 1.1, 1.2\], hxs: \[0.44, 0.5, 0.56, 0.62, 0.68, 0.)
- 7.4 min: try_value, 40 s ()
- 8.1 min: try_value, 40 s ()
- 8.9 min: try_value, 40 s ()
- 9.6 min: try_value, 42 s ()
- 10.4 min: try_value, 40 s ()
- 11.1 min: try_value, 40 s ()
- 11.8 min: try_value, 40 s ()
- 12.8 min: own node scripts (measuring), 14 s (cd G:/AI/JP-app; sed -i 's/scales: \[1, 1.05, 1.1\], hxs: \[0.6, 0.64, 0.68, 0.72, 0.76, 0)
- 13.1 min: check_goals, 20 s ()
- 13.6 min: try_value, 40 s ()
