# Rounds of scenes on Brad's PC

One Claude Code session (Opus) directs; `scene-builder` agents (Sonnet 5.6) build, several at once. `scripts/round.mjs` does everything that needs no
thinking. How scenes get good: docs/SONNET.md.

## For Brad
Once, in a terminal in `G:\AI\JP-app` (on the branch `claude/project-thread-qtx77d`):
```
git pull
node scripts/round.mjs setup
```
It installs what is missing (a test browser, two small Python folders), runs the tests, measures whether your graphics card or plain software draws the
test pictures faster, and decides how many builders run at once (up to 10). If it stops, its last lines say what to do.

Every round: stop the local model servers if the graphics card was chosen, then
```
claude --model opus
/round 24
```
Claude Code asks before it runs commands; with that many builders you will want auto mode (Shift+Tab until it says auto), which is your choice to make.
When the usage limit stops the builders, leave the window open and write "continue" after the reset: finished work is saved and they go on.
New cards go into the N4 deck, which stays switched off in the app (`content/decks/index.json`) until you want it.

## What the director does
1. **Before.** `git status` is clean, the branch is a test branch (never `claude/kanji-3d-galaxy-xr-uoi522`, that is the live app), and
   `node_modules/.jp-pc.json` exists (else `node scripts/round.mjs setup`). The round's number is one higher than the newest in `plans/rounds/` and `plans/briefs/`.
2. **Words.** `node scripts/round.mjs words <twice the number>` lists the most useful ones. Take words that can be shown; leave out words that only grammar
   explains and near-twins of a word in the same round. Look at each word's meaning: it is the dictionary's FIRST sense, not always the one the word is taught
   for (どうして said "how"; 運転 says "operation (of a machine)" where "driving" is meant). Another sense may be set with `"meaning"`, in the wording of JMdict, only when you are sure of it.
3. **Directions.** Read `plans/briefs/batch-12-group-2.md` and `-group-13.md` once: that is the level of detail and the tone. Write `plans/rounds/<n>.json`
   (format: top of `scripts/round.mjs`), three cards a group, related words together. For each card:
   - `sentence`: Japanese that TELLS WHAT HAPPENS in the scene, everyday and natural, at most 21 characters, containing the word as the card writes it (a verb
     in kana needs its dictionary form); a reading in [ ] after every kanji. English at most 43 characters.
   - `brief`: the look in brackets first ([real object] [cinematic] [landscape] [graphic] [hands] [surreal] [characters]; at most half are [characters]), then what is
     seen from first to last, props and light by name, and the hold: the picture that says the word, the longest beat. 90 to 160 words.
   - `focus`: what must be the biggest and clearest. `avoid`: what would say another word, or repeat an existing card.
   - For adults and teenagers, not a kids' app. Dry humour is welcome; nothing explicit, vulgar or gory; no writing, no real brands, no real people.
   - It is clear when a person who sees word, meaning and scene together gets it at once. No look-alikes: `ls src/effects/vignettes` shows the scene names taken.
4. **Start.** `node scripts/round.mjs start <n>`. It checks everything, makes the cards, sentences, directions and folders, commits, and prints one prompt a group.
5. **Build.** Launch agents (`subagent_type: scene-builder`, `model: sonnet`) in the background, as many at once as it says, all in one message; when one
   finishes start the next. Give them only the printed prompt. Don't change their effort, don't poll, don't read their files.
6. **Look.** For every finished group `node scripts/round.mjs look <n> <group>` and read the picture. Ask: does it say the word at once? Is anything floating,
   leaning, cut off, without a floor, hiding a face, or able to look rude? Fix small things yourself in that folder, check with
   `node scripts/scene-check.mjs <scene> --final` there, commit there. Send a builder back only when a scene says the wrong thing.
7. **Finish.** `node scripts/round.mjs finish <n>`, read its picture. Then `npm run e2e` (it opens every enabled card: about 20 minutes in the cloud, less here).
   Write a short entry in docs/SONNET.md (words, tokens, minutes a card, what was learned), commit. Push to the test branch only if Brad said so; never force.
   Then `node scripts/round.mjs clean <n>`.
8. **Report** in a few lines: the cards, minutes and tokens a card (`status <n>`), anything weak, and what only Brad can check (headset, voice, a native speaker).
   New sentences are silent until `node scripts/voicevox.mjs generate` has run with VOICEVOX open.

## Measured on Brad's PC (round 13, 2026-12-24)
Three builders: 12 cards in 25 minutes. The speed test allowed too few: one of its eight scenes (a crowd) takes ten times as long as the others by itself, so
"eight at once" measured that scene, not the PC. It now uses ordinary scenes, tries software and graphics card eight at a time and takes the better. A check
opens its own scene only instead of all 700 scene files, and gives up the overlap check of a crowd after a minute.
