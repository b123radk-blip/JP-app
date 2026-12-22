// Shapes at the door: a goals file or layout whose fields have the wrong shape ("t": 2 where a window [a, b] belongs, a
// key with a missing number) used to crash a checker deep inside (a NaN moment, "cannot read x"), and the planner then
// spent its rounds fighting the crash. Every checker reads its files through here first and prints these lines instead.
//   goalShapes(goals, loop) / layoutShapes(layout) -> [{ msg, fix }]  (empty when the shapes are right)
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const nums = (v, n = null) => Array.isArray(v) && (n == null || v.length === n) && v.every(num);
const NUMS = ['min', 'max', 'within', 'beyond', 'maxTurn', 'off', 'out', 'line'];
const label = x => typeof x === 'string' && !!x.trim() && !/[\r\n]/.test(x);
const record = x => x && typeof x === 'object' && !Array.isArray(x);
const kinds = 'visible big faces rests clear fits count offset point moves turns still sees apart spread under touches tilt strokes in looks probe'.split(' ');
const ranges = a => nums(a,2) && a[0] <= a[1];
export function probeProblem(p, requireTime = true) {
  if (!record(p) || !label(p.probe) || !Array.isArray(p.choices) || p.choices.length < 2 ||
      p.choices.length > 14 || !p.choices.every(label) || !p.choices.includes(p.answer))
    return 'supply one question, 2–14 text choices and an exact answer';
  if (new Set(p.choices.map(c => c.trim().toLowerCase().replace(/[.\s]+$/, ''))).size !== p.choices.length)
    return 'give distinct choices';
  if (p.accept != null && (!Array.isArray(p.accept) || !p.accept.every(x => p.choices.includes(x)) ||
      new Set([p.answer,...p.accept]).size >= p.choices.length)) return 'accept only listed alternatives and keep a wrong choice';
  if (p.blockout != null && typeof p.blockout !== 'boolean') return 'blockout must be true or false';
  if (!requireTime && p.t == null) return null;
  const t = Array.isArray(p.t) ? p.t : [p.t];
  if (!t.length || t.length > 4 || !t.every(x => num(x) && x >= 0)) return 'give t as one second or 1–4 finite, nonnegative moments';
  return null;
}

export function goalShapes(goals, loop = 8) {
  const out = [], say = (msg, fix) => out.push({ msg, fix });
  if (!Array.isArray(goals)) { say('the goals file is not a list [ {...}, {...} ]', 'write it as a JSON list of goal objects'); return out; }
  const labels = new Set();
  goals.forEach((g, i) => {
    const who = `goal ${i + 1}${label(g?.goal) ? ` "${g.goal}"` : ''}`;
    if (!g || typeof g !== 'object' || Array.isArray(g)) return say(`${who} is not an object`, 'each goal is { "goal": "...", ... }');
    if (typeof g.goal !== 'string' || !g.goal.trim()) say(`${who} has no "goal" text`, 'add "goal": "<what it checks, in words>"');
    if (!label(g.goal) || labels.has(g.goal)) say(who + ': use a unique one-line goal label', '');
    labels.add(g.goal);
    const types = kinds.filter(k => g[k] != null);
    if (types.length !== 1) say(who + ': give exactly one measured goal type', kinds.join(', '));
    for (const k of types) if (!['point','apart','probe'].includes(k) && !label(g[k])) say(who + ': ' + k + ' needs a name', '');
    if (g.probe != null) {
      const problem = probeProblem(g);
      if (problem) say(who + ': ' + problem, '');
      else if (g.t != null && [g.t].flat().some((x) => x < 0 || x > loop + 0.01)) say(`${who}: "t" ${JSON.stringify(g.t)} is outside the ${loop} s loop`, 'pick seconds inside the loop');
      return;
    }
    if (g.t != null) {
      if (!nums(g.t, 2)) say(`${who}: "t" must be a window [start, end] in seconds, not ${JSON.stringify(g.t)}`, num(g.t) ? `e.g. "t": [${Math.max(0, g.t - 0.3)}, ${g.t + 0.3}] (a window at least 0.5 s long)` : 'two numbers, start before end');
      else if (g.t[0] >= g.t[1]) say(`${who}: "t" ${JSON.stringify(g.t)} ends before it starts`, 'start first, then end');
      else if (g.t[0] < 0 || g.t[1] > loop + 0.01) say(`${who}: "t" ${JSON.stringify(g.t)} is outside the ${loop} s loop`, 'move the window inside the loop');
    }
    for (const k of NUMS) if (g[k] != null && !num(g[k])) say(`${who}: "${k}" must be a number, not ${JSON.stringify(g[k])}`, `e.g. "${k}": 0.05`);
    for (const k of ['x','y','z','len']) if (g[k] != null &&
        !(g.spread && k !== 'len' ? num(g[k]) : ranges(g[k]))) say(who + ': check ' + k, 'spread uses numbers, offset and len use [min, max]');
    if (g.offset && (g.component != null || g.range != null || !['x','y','z'].some(k => ranges(g[k])))) say(who + ': offset needs an axis range', 'replace component and range with e.g. "x": [-0.14,0.14], and name each axis separately');
    if (g.big && !(g.min > 0)) say(who + ': big needs a positive min', '');
    if (g.moves && g.dir != null && !['up','down','left','right','toward','away'].includes(g.dir)) say(who + ': unknown move direction', 'up/down/left/right/toward/away');
    if (g.except != null && !(Array.isArray(g.except) && g.except.every(label))) say(who + ': except must be a list of names', '');
    for (const [key,other] of Object.entries({point:'near', count:'near', offset:'from', looks:'at', touches:'by', under:'pool', in:'of'}))
      if (g[key] != null && !(label(g[other]) || (['from','near'].includes(other) && nums(g[other],3)))) say(who + ': ' + key + ' needs ' + other, '');
    if (g.apart != null && !(Array.isArray(g.apart) && g.apart.length === 2 && g.apart.every((x) => typeof x === 'string'))) say(`${who}: "apart" must name two things`, 'e.g. "apart": ["lensL", "lensR"]');
    for (const k of ['near', 'point', 'from']) if (g[k] != null && !(typeof g[k] === 'string' || nums(g[k], 3))) say(`${who}: "${k}" must be a name or a point [x, y, z]`, `e.g. "${k}": "coat" or [0.4, 0.6, 0]`);
  });
  return out;
}

const pair = (t) => nums(t, 2) && t[0] < t[1];
export function layoutShapes(layout) {
  const out = [], say = (msg, fix) => out.push({ msg, fix });
  if (!layout || typeof layout !== 'object' || Array.isArray(layout)) { say('the layout is not an object { "type": "blockout", "loop": 8, "things": [...] }', 'write it in that form'); return out; }
  if (layout.loop != null && !(num(layout.loop) && layout.loop > 0 && layout.loop <= 99)) say(`"loop" must be seconds, not ${JSON.stringify(layout.loop)}`, 'e.g. "loop": 8');
  if (!Array.isArray(layout.things)) { say('"things" must be a list', '"things": [ { "name": ... }, ... ]'); return out; }
  if (!layout.things.length) say('things cannot be empty', 'add the main actor or prop');
  if (layout.ramp != null && (!num(layout.ramp) || layout.ramp < 0)) say('invalid ramp', 'use nonnegative seconds');
  const names = new Set();
  layout.things.forEach((th, i) => {
    const who = `thing ${i + 1}${label(th?.name) ? ` "${th.name}"` : label(th?.model) ? ` (${th.model})` : ''}`;
    if (!record(th)) return say(`${who} is not an object`, 'each thing is { "name": ..., "keys": [...] }');
    if (th.name != null) { if (typeof th.name !== 'string') say(`${who}: "name" must be text`, ''); else if (names.has(th.name)) say(`${who}: two things are named "${th.name}"`, 'give each thing its own name'); names.add(th.name); }
    if (!th.name && !th.model) say(`${who} has neither "name" nor "model"`, 'name every prop; people have "model"');
    for (const k of ['name','model','object','make']) if (th[k] != null && !(k === 'make' ? typeof th[k] === 'string' : label(th[k]))) say(who + ': invalid ' + k, 'use text');
    if (th.weather != null && !['snow','rain','leaves','petals','wind'].includes(th.weather)) say(`${who}: no weather "${th.weather}"`, 'one of snow, rain, leaves, petals, wind');
    if (th.weather != null && th.cover != null && !pair(th.cover)) say(who + ': cover needs [start, done] seconds', '');
    if (th.weather != null && th.on != null && !(Array.isArray(th.on) && th.on.every(pair))) say(who + ': on needs [[start, end]]', '');
    for (const k of ['scale','ball','turn']) if (th[k] != null && (!num(th[k]) || (k !== 'turn' && th[k] <= 0))) say(who + ': invalid ' + k, '');
    if (th.h != null && !['ADULT','TEEN','KID'].includes(th.h) && !(num(th.h) && th.h > 0)) say(who + ': invalid height', '');
    if (th.pivot != null && th.pivot !== 'middle' && !nums(th.pivot,3)) say(who + ': pivot needs middle or [x,y,z]', '');
    if (th.worn != null && (!record(th.worn) || !label(th.worn.by) || (th.worn.t != null &&
      !(Array.isArray(th.worn.t) && th.worn.t.length && th.worn.t.every(pair))))) say(who + ': worn needs by and optional t [[start,end]]', '');
    for (const k of ['looks','bows']) if (th[k] != null && !(Array.isArray(th[k]) && th[k].every(record))) say(who + ': ' + k + ' must be a list of objects', '');
    if (th.object && th.model) say(who + ': use only one of object or model', '');
    if (th.keys != null) {
      if (!Array.isArray(th.keys) || !th.keys.length) say(`${who}: "keys" must be a list of [t, x, y, z, ...]`, '');
      else th.keys.forEach((k, j) => { if (!nums(k) || k.length < 4) say(`${who}: key ${j + 1} ${JSON.stringify(k)} must be numbers [t, x, y, z, turn?, pitch?, roll?]`, 'every key needs at least t, x, y, z'); });
      if (Array.isArray(th.keys) && th.keys.every((k) => nums(k)) && th.keys.some((k, j) => j && k[0] < th.keys[j - 1][0])) say(`${who}: its keys' times go backwards`, 'order the keys by time');
    }
    for (const k of ['at', 'box', 'cyl', 'tilt', 'size']) if (th[k] != null && (!nums(th[k], ['tilt','cyl'].includes(k) ? 2 : 3) || (['box','size','cyl'].includes(k) && th[k].some(x => x <= 0)))) say(`${who}: "${k}" must be a list of numbers`, '');
    if (th.clips != null && !(Array.isArray(th.clips) && th.clips.length && th.clips.every((c) => Array.isArray(c) && num(c[0]) && typeof c[1] === 'string'))) say(`${who}: "clips" must be [[t, "Clip"], ...]`, 'e.g. "clips": [[0, "Idle"]]');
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
