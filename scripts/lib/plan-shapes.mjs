// Shapes at the door: a goals file or layout whose fields have the wrong shape ("t": 2 where a window [a, b] belongs, a
// key with a missing number) used to crash a checker deep inside (a NaN moment, "cannot read x"), and the planner then
// spent its rounds fighting the crash. Every checker reads its files through here first and prints these lines instead.
//   goalShapes(goals, loop) / layoutShapes(layout) -> [{ msg, fix }]  (empty when the shapes are right)
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const nums = (v, n = null) => Array.isArray(v) && (n == null || v.length === n) && v.every(num);
const NUMS = ['min', 'max', 'within', 'beyond', 'maxTurn', 'off', 'out', 'line'];
const LISTS = ['x', 'y', 'z', 'len'];

export function goalShapes(goals, loop = 8) {
  const out = [], say = (msg, fix) => out.push({ msg, fix });
  if (!Array.isArray(goals)) { say('the goals file is not a list [ {...}, {...} ]', 'write it as a JSON list of goal objects'); return out; }
  goals.forEach((g, i) => {
    const who = `goal ${i + 1}${g?.goal ? ` "${g.goal}"` : ''}`;
    if (!g || typeof g !== 'object' || Array.isArray(g)) return say(`${who} is not an object`, 'each goal is { "goal": "...", ... }');
    if (typeof g.goal !== 'string' || !g.goal.trim()) say(`${who} has no "goal" text`, 'add "goal": "<what it checks, in words>"');
    if (g.probe != null) {
      if (typeof g.probe !== 'string') say(`${who}: "probe" must be the question text`, 'e.g. "probe": "What is she doing?"');
      if (!Array.isArray(g.choices) || g.choices.length < 2 || !g.choices.every((c) => typeof c === 'string')) say(`${who}: "choices" must be a list of at least 2 strings`, 'e.g. "choices": ["hangs up a coat", "washes a coat", ...]');
      else if (!g.choices.includes(g.answer)) say(`${who}: "answer" must be one of its choices, copied exactly`, `one of ${JSON.stringify(g.choices)}`);
      if (g.t != null && !(num(g.t) || (nums(g.t) && g.t.length >= 1)) ) say(`${who}: a picture question's "t" is one second (2.4) or a strip of seconds [1.2, 3.2, 4.4]`, 'write t as a number or a list of numbers');
      else if (g.t != null && [g.t].flat().some((x) => x < 0 || x > loop + 0.01)) say(`${who}: "t" ${JSON.stringify(g.t)} is outside the ${loop} s loop`, 'pick seconds inside the loop');
      return;
    }
    if (g.t != null) {
      if (!nums(g.t, 2)) say(`${who}: "t" must be a window [start, end] in seconds, not ${JSON.stringify(g.t)}`, num(g.t) ? `e.g. "t": [${Math.max(0, g.t - 0.3)}, ${g.t + 0.3}] (a window at least 0.5 s long)` : 'two numbers, start before end');
      else if (g.t[0] >= g.t[1]) say(`${who}: "t" ${JSON.stringify(g.t)} ends before it starts`, 'start first, then end');
      else if (g.t[0] < 0 || g.t[1] > loop + 0.01) say(`${who}: "t" ${JSON.stringify(g.t)} is outside the ${loop} s loop`, 'move the window inside the loop');
    }
    for (const k of NUMS) if (g[k] != null && !num(g[k])) say(`${who}: "${k}" must be a number, not ${JSON.stringify(g[k])}`, `e.g. "${k}": 0.05`);
    for (const k of LISTS) if (Array.isArray(g[k]) && !nums(g[k])) say(`${who}: "${k}" must be a list of numbers`, `e.g. "${k}": [0.1, 0.4]`);
    if (g.apart != null && !(Array.isArray(g.apart) && g.apart.length === 2 && g.apart.every((x) => typeof x === 'string'))) say(`${who}: "apart" must name two things`, 'e.g. "apart": ["lensL", "lensR"]');
    for (const k of ['near', 'point', 'from']) if (g[k] != null && !(typeof g[k] === 'string' || nums(g[k], 3))) say(`${who}: "${k}" must be a name or a point [x, y, z]`, `e.g. "${k}": "coat" or [0.4, 0.6, 0]`);
  });
  return out;
}

const pair = (t) => nums(t, 2) && t[0] < t[1];
export function layoutShapes(layout) {
  const out = [], say = (msg, fix) => out.push({ msg, fix });
  if (!layout || typeof layout !== 'object' || Array.isArray(layout)) { say('the layout is not an object { "type": "blockout", "loop": 8, "things": [...] }', 'write it in that form'); return out; }
  if (layout.loop != null && !(num(layout.loop) && layout.loop > 0)) say(`"loop" must be seconds, not ${JSON.stringify(layout.loop)}`, 'e.g. "loop": 8');
  if (!Array.isArray(layout.things)) { say('"things" must be a list', '"things": [ { "name": ... }, ... ]'); return out; }
  const names = new Set();
  layout.things.forEach((th, i) => {
    const who = `thing ${i + 1}${th?.name ? ` "${th.name}"` : th?.model ? ` (${th.model})` : ''}`;
    if (!th || typeof th !== 'object') return say(`${who} is not an object`, 'each thing is { "name": ..., "keys": [...] }');
    if (th.name != null) { if (typeof th.name !== 'string') say(`${who}: "name" must be text`, ''); else if (names.has(th.name)) say(`${who}: two things are named "${th.name}"`, 'give each thing its own name'); names.add(th.name); }
    if (!th.name && !th.model) say(`${who} has neither "name" nor "model"`, 'name every prop; people have "model"');
    if (th.keys != null) {
      if (!Array.isArray(th.keys) || !th.keys.length) say(`${who}: "keys" must be a list of [t, x, y, z, ...]`, '');
      else th.keys.forEach((k, j) => { if (!nums(k) || k.length < 4) say(`${who}: key ${j + 1} ${JSON.stringify(k)} must be numbers [t, x, y, z, turn?, pitch?, roll?]`, 'every key needs at least t, x, y, z'); });
      if (Array.isArray(th.keys) && th.keys.every((k) => nums(k)) && th.keys.some((k, j) => j && k[0] < th.keys[j - 1][0])) say(`${who}: its keys' times go backwards`, 'order the keys by time');
    }
    for (const k of ['at', 'box', 'cyl', 'tilt', 'size']) if (th[k] != null && !nums(th[k])) say(`${who}: "${k}" must be a list of numbers`, '');
    if (th.clips != null && !(Array.isArray(th.clips) && th.clips.every((c) => Array.isArray(c) && num(c[0]) && typeof c[1] === 'string'))) say(`${who}: "clips" must be [[t, "Clip"], ...]`, 'e.g. "clips": [[0, "Idle"]]');
    (Array.isArray(th.hands) ? th.hands : th.hands != null ? [null] : []).forEach((h, j) => {
      if (!h || typeof h !== 'object') return say(`${who}: hand ${j + 1} is not an object`, '{ "side": "R", "to": "coat" or [x, y, z], "t": [a, b] }');
      if (h.side != null && h.side !== 'L' && h.side !== 'R') say(`${who}: hand ${j + 1} "side" must be "L" or "R"`, '');
      if (!(typeof h.to === 'string' || nums(h.to, 3))) say(`${who}: hand ${j + 1} "to" must be a thing's name or [x, y, z]`, '');
      if (h.t != null && !pair(h.t)) say(`${who}: hand ${j + 1} "t" must be a window [start, end]`, '');
    });
    for (const [k, list] of [['looks', th.looks], ['bows', th.bows]]) (Array.isArray(list) ? list : []).forEach((x, j) => { if (x?.t != null && !pair(x.t)) say(`${who}: ${k} ${j + 1} "t" must be a window [start, end]`, ''); if (k === 'looks' && !(typeof x?.at === 'string' || nums(x?.at, 3))) say(`${who}: looks ${j + 1} "at" must be a name or [x, y, z]`, ''); });
    if (th.hidden != null && !(Array.isArray(th.hidden) && th.hidden.every(pair))) say(`${who}: "hidden" must be [[start, end], ...]`, '');
  });
  return out;
}
export const shapeText = (list, file) => list.map((p) => `SHAPE ${file ? `${file}: ` : ''}${p.msg}${p.fix ? `\n    -> ${p.fix}` : ''}`).join('\n');
