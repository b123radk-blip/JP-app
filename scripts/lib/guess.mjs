// The words and the judging of scripts/guess.mjs (pure, so tests can run it without a model).
const STOP = /^(to|a|an|the|of|be|is|in|on|at|or|and|for|with|up|out|off|one|ones|s|something|someone|thing|person)$/;
// the words of a meaning that would give it away: "to be happy; glad" -> happ, glad (stems, so "happily" goes too)
export const wordsOf = (meaning) => [...new Set(String(meaning).toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter((w) => w.length > 2 && !STOP.test(w)).map((w) => (w.length > 5 ? w.replace(/(ing|ed|ly|y|e)$/, '') : w)))];

// guesses that are the meaning word for word ("a bar of rain" is not "rain"; "to run" is "run"): no judge needed, and none
// may say no to them (2026-12-22: the judge passed over the very word, and a scene that was guessed counted as lost)
const plain = (s) => String(s).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w && !/^(to|a|an|the|be|being|is)$/.test(w)).join(' ');
export const exactHits = (meaning, guesses) => { const senses = String(meaning).split(/[;,/]/).map(plain).filter(Boolean); return guesses.map((g, i) => (senses.includes(plain(g)) ? i + 1 : 0)).filter(Boolean); };

// 3-4 moments that tell the story: the start, on the way, the payoff ("Payoff: 3.2: ...") and just after it
export function momentsOf(plan, loop) {
  const p = Number(/^Payoff:\s*(?:t\+)?([\d.]+)/m.exec(plan)?.[1]), r = (v) => Math.round(Math.min(loop - 0.2, Math.max(0.2, v)) * 100) / 100;
  return [...new Set(Number.isFinite(p) ? [r(0.3), r(p * 0.55), r(p + 0.1), r(p + 0.8)] : [0.08, 0.35, 0.6, 0.85].map((f) => r(f * loop)))].sort((a, b) => a - b);
}

const scene = (c) => (c.img
  ? `Open the picture {IMG} with your read tool and look at it carefully. Use no other tool and read no other file.\nIt shows ${c.n} moments of one short looping 3D animation, in order, numbered 1 to ${c.n}.${c.tags ? ' It is a rough draft: plain boxes are stand-ins, and the small label on each says what it will be. The labels are not part of the animation.' : ''}`
  : `Use no tool and read no file: judge only this text. Someone describes a short looping 3D animation they watched:\n\n"${c.text}"${/___/.test(c.text ?? '') ? '\n\n(___ is a word they were asked not to say.)' : ''}`);
const END = 'End your answer with one line of JSON:';

export const guessPrompt = (c) => `${scene(c)}

The animation is on a flash card. It teaches a child ONE everyday word${c.kind ? `. The word is ${c.kind}.` : ' (a thing, an action, a feeling or a quality), with no text to help.'}
Which word does it teach? Think of what a child would shout out, not of what the maker might have meant. Name four different words or short phrases, the likeliest first.
${END} {"guesses": ["...", "...", "...", "..."], "why": "<what you see that says your first guess, one sentence>"}
`;
export const samePrompt = (meaning, guesses) => `Use no tool. A flash card teaches the word "${meaning}". Someone guessed:
${guesses.map((g, i) => `${i + 1}. ${g}`).join('\n')}

Which guesses would a teacher accept as the same meaning? Other wordings of it count ("freezing", "chilly" for "cold"; "a couch" for "sofa"). A cause, a part, a place or a neighbouring idea does not ("snow" or "winter" for "cold"; "fast" for "early": one is about speed, the other about time; "a glass" for "to drink").
${END} {"same": [<the numbers that count, or nothing>]}
`;
// the real meaning among the model's own wrong guesses; the second time in the opposite order
export function pickPrompt(c, meaning, wrong, turn) {
  const all = [...wrong.slice(0, 2), meaning, ...wrong.slice(2, 4)], order = turn ? [...all].reverse() : all;
  return { order, prompt: `${scene(c)}

The animation is on a flash card and teaches a child ONE of these words. Which one fits what happens best?
${order.map((o, i) => `${'ABCDEFGH'[i]}. ${o}`).join('\n')}

${END} {"answer": "<one letter>", "why": "<one sentence>"}
` };
}
export function verdictOf(meaning, guesses, hit, picks) {
  if (hit.length) return { verdict: 'GUESSED', text: `said "${guesses[hit[0] - 1]}"${hit[0] === 1 ? ' first' : ` as guess ${hit[0]}, after "${guesses[0]}"`}` };
  if (picks.length === 2 && picks.every((p) => p === meaning)) return { verdict: 'PICKED', text: `did not think of it (said "${guesses.slice(0, 2).join('", "')}"), but chose it over those both times` };
  const won = picks.filter((p) => p !== meaning && p !== '?')[0] ?? guesses[0];
  return { verdict: 'LOST', text: `reads as "${won}" (guesses: ${guesses.map((g) => `"${g}"`).join(', ')}). Take out what says "${won}", or make what says the meaning bigger, earlier and last.` };
}
