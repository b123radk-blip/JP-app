// A plan checked against itself and against what makes a card read, before anyone builds it (scripts/plan-lint.mjs).
// plan-check measures the layout on the real models; this reads the plan's words, goals and layout together and
// finds what Opus kept sending back on Qwen's plans (task 042-046): goal windows that start before a hand has
// arrived, a held thing moving with no hand on it, a loop that does not close, half the loop idle, a verb's goals
// left out, a flat tile for a container, kit calls that do something else than the plan thinks (nod, burst, hold
// with two hands, a.local), names the goals use that the plan never gives. Pure: lint(plan, goals, layout, opts).
const POINTS = ['top of the head', 'head (middle)', 'eyes', 'neck', 'right shoulder', 'left shoulder', 'chest', 'hips',
  'right knee', 'left knee', 'right foot', 'left foot', 'right hand', 'left hand', 'face'];
const NAME_KEYS = ['visible', 'big', 'faces', 'point', 'near', 'offset', 'from', 'touches', 'by', 'moves', 'still', 'turns',
  'tilt', 'strokes', 'in', 'of', 'clear', 'rests', 'on', 'sees', 'fits', 'count', 'under', 'pool', 'spread', 'looks', 'at'];
const CONTAINER = /pan|bucket|bowl|cup|basket|tray|pot\b|bin\b|dish|vase|glass\b|box/i;
const HELPERS = ['smooth', 'clamp01', 'inOut', 'between', 'bump', 'timeline', 'lerp', 'rand', 'pop', 'merge', 'mesh',
  'solid', 'burst', 'many', 'wobble', 'tremble', 'flies', 'solidProp', 'poseBlend'];
const r2 = (v) => Math.round(v * 100) / 100;
const PEOPLE = /^(?:guy[23]?|gal[23]?|grandpa|grandma|kimono(?:Man)?|doctor(?:Woman)?|chef|suit(?:Man|Woman)|worker)$/;   // the kit's people (model-kit actor): they get a.alive

// [x, y, z, turn] of a layout thing at time v (straight moves between keys, held outside them), as blockout.js does
export function at(th, v) {
  const k = th.keys ?? [[0, ...(th.at ?? [0.9, 0, 0]), th.turn ?? 0]];
  const pad = (r) => [r[1] ?? 0, r[2] ?? 0, r[3] ?? 0, r[4] ?? 0, r[5] ?? 0, r[6] ?? 0];   // [x, y, z, turn, pitch, roll]
  if (v <= k[0][0]) return pad(k[0]);
  for (let i = 1; i < k.length; i++) if (v <= k[i][0]) { const f = (v - k[i - 1][0]) / Math.max(1e-6, k[i][0] - k[i - 1][0]), a = pad(k[i - 1]), b = pad(k[i]); return b.map((x, j) => a[j] + (x - a[j]) * f); }
  return pad(k.at(-1));
}
// a layout thing's rough size [w, h, d] (box, ball, cyl)
const size = (th) => th.size ?? th.box ?? (th.ball ? [2 * th.ball, 2 * th.ball, 2 * th.ball] : th.cyl ? [2 * th.cyl[0], th.cyl[1], 2 * th.cyl[0]] : th.make ? [0.2, 0.2, 0.2] : [0.1, 0.1, 0.1]);
const D = Math.PI / 180;
const angDiff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
const middle = (th, v) => {                       // the middle of its shape, turned as blockout.js turns it (YXZ: roll, pitch, turn)
  const [x, y, z, turn, pitch, roll] = at(th, v), h = th.make || th.pivot ? 0 : size(th)[1] / 2;
  const [tx, tz] = th.tilt ?? [0, 0], rx = (tx + pitch) * D, ry = turn * D, rz = (tz + roll) * D;
  const x1 = -Math.sin(rz) * h, y1 = Math.cos(rz) * Math.cos(rx) * h, z1 = Math.cos(rz) * Math.sin(rx) * h;
  return [x + x1 * Math.cos(ry) + z1 * Math.sin(ry), y + y1, z - x1 * Math.sin(ry) + z1 * Math.cos(ry)];
};
const sameTo = (a, b) => (typeof a === 'string' && a === b) || (Array.isArray(a) && Array.isArray(b) && dist(a, b) < 0.02);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const span = (g, loop) => g.t ?? [0, loop];

// "guy2 right hand" -> { who: 'guy2', point: 'right hand' }; a plain name -> { name }
function split(s, models) {
  if (typeof s !== 'string') return null;
  const p = POINTS.find((q) => s.endsWith(` ${q}`));
  const who = p ? s.slice(0, -p.length - 1) : s;
  return models.includes(who) ? { who, point: p ?? null } : { name: s };
}

export function lint(plan, goals, layout, { loop: loopIn, meaning = '', verbs = {}, verbGoals = {} } = {}) {
  const out = [], say = (level, rule, msg, fix) => out.push({ level, rule, msg, fix });
  const things = (layout?.things ?? []).filter((t) => !t.weather), models = things.filter((t) => t.model).map((t) => t.model);
  const props = things.filter((t) => !t.model);
  const loop = layout?.loop ?? loopIn ?? 8, ramp = layout?.ramp ?? 0.4;
  const text = plan ?? '';
  // the plan's code: fenced blocks, then `inline` spans line by line (a fence would shift the pairs otherwise)
  const fenced = [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  const code = [...fenced, ...text.replace(/```[\s\S]*?```/g, '').split('\n').flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].map((m) => m[1]))].join('\n');

  // ---- names: every name a goal uses must be given in the plan's words ----
  const named = new Set();
  for (const g of goals) for (const k of NAME_KEYS) {
    for (const s of [g[k]].flat()) { const n = split(s, models); if (n?.name && !['kanji', 'ground'].includes(n.name)) named.add(n.name); }
  }
  for (const g of goals) for (const s of [g.apart, g.except].flat()) if (typeof s === 'string' && !models.includes(s)) named.add(s);
  for (const n of named) {
    if (!new RegExp(`['"\`]${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\`]`).test(text)) say('error', 'names', `the goals use "${n}" but the plan never tells the builder to name a mesh '${n}'`, `write it in the plan, e.g. \`x.name = '${n}'\``);
  }

  // ---- times: inside the loop; the loop closes ----
  // ---- ideas, payoff, life (brad 2026-12-06: scenes should be interesting and alive, not a person standing still) ----
  const ideas = text.split(/^##[ \t]+Ideas[ \t]*\r?$/m)[1]?.split(/^#{1,2}[ \t]+/m)[0] ?? '';
  if (!ideas) say('error', 'ideas', 'no "## Ideas" section: the plan picks the first idea it thought of', 'write three different ideas (at least one with no person: an animal, an object, nature), score each 0-3 on instant / story / life / new, and pick the best');
  else if ((ideas.match(/^\s*(\d+[.)]|[-*])\s+\S/gm) ?? []).length < 3) say('error', 'ideas', 'the Ideas section lists fewer than three ideas', 'three really different ideas, at least one with no person');
  if (ideas && !/^Settled: idea /m.test(plan) && !/^\s*(?:\d+[.)]|[-*])\s+\[no person\]/im.test(ideas))
    say('error', 'ideas', 'no idea marked [no person]', 'start one idea with "- [no person]" and name the animal, object or plant doing the action');
  const payoff = text.match(/^Payoff:[ \t]*(\d+(?:\.\d+)?)[ \t]*s?[ \t]*[:\u2014-][ \t]*(\S.*)$/m);
  if (!payoff) say('error', 'payoff', 'no `Payoff: <second>: <what happens>` line: nothing marks the moment the meaning lands', 'name the payoff moment and what reacts to it');
  else if (Number(payoff[1]) > loop) say('error', 'payoff', `the payoff at ${payoff[1]} s is past the ${loop} s loop`, 'move the payoff inside the loop, with at least 0.4 s after it to see it');
  const people = (layout?.things ?? []).filter((t) => t.model && PEOPLE.test(t.model));
  if (people.length && !/\.alive\s*\(/.test(code)) say('error', 'alive', `the plan never tells the builder to call a.alive for ${people.map((t) => t.model).join(', ')}: people stand frozen`, 'in the code notes: `who.alive(v, { loop, look, lookK })` right after pose(), every frame');
  if (!goals.some((g) => g.probe != null)) say('warn', 'probe', 'no picture question: nothing asks whether the scene reads without its word', '{ "probe": "What is hanging on the peg?", "choices": ["a coat", "a bucket", "a bag"], "answer": "a coat", "t": 2.5 } (the key thing, and the payoff as a strip of moments; never the word in the question)');
  if (people.length && !goals.some((g) => g.looks)) say('warn', 'looks', 'no `looks` goal for any actor', '{ "looks": "<who>", "at": "<the thing>", "t": [a, b] } for the main action');
  for (const g of goals) if (g.t && (g.t[1] > loop + 0.01 || g.t[0] < 0)) say('error', 'times', `goal "${g.goal}" has t ${g.t} outside the ${loop} s loop`, 'move its window inside the loop');
  for (const th of things) {
    const nm = th.name ?? th.model, k = th.keys;
    if (!k) continue;
    if (k.at(-1)[0] > loop + 0.01) say('error', 'times', `${nm} has a key at ${k.at(-1)[0]} s, past the ${loop} s loop`, 'end its keys at the loop length');
    const a = at(th, 0), b = at(th, loop), hid = (v) => (th.hidden ?? []).some(([x, y]) => v >= x - 0.01 && v <= y + 0.01);
    if (!(hid(0) && hid(loop)) && (dist(a, b) > 0.01 || [3, 4, 5].some((j) => angDiff(a[j] ?? 0, b[j] ?? 0) > 2))) say(th.model ? 'error' : 'warn', 'loop', `${nm} ends the loop at ${b.map(r2)} but starts at ${a.map(r2)}: it jumps when the loop wraps`, 'bring it back to its start before the loop ends (or, if it is out of sight at the wrap, give it `"hidden": [[from, to]]` in the layout)');
    const c = th.clips; if (c && c.length > 1 && c[0][1] !== c.at(-1)[1]) say('warn', 'loop', `${nm} starts with clip ${c[0][1]} and ends with ${c.at(-1)[1]}: the pose snaps at the wrap`, 'end on the first clip, or blend with a.poseBlend');
  }

  // ---- clear goals over the whole loop ----
  for (const g of goals) if (g.clear && g.t && (g.t[0] > 0.1 || g.t[1] < loop - 0.1)) say('error', 'clear', `"${g.goal}" only covers t ${g.t}: a fist inside a held thing shows up exactly while it is held`, `use "t": [0, ${loop}] (or leave t out)`);

  // ---- hands: touches, not near; goal windows after the reach has arrived ----
  const handOf = (s) => { const n = split(s, models); return n?.who && /hand$/.test(n.point ?? '') ? { who: n.who, side: n.point.startsWith('right') ? 'R' : 'L' } : null; };
  for (const g of goals) {
    if (g.beyond != null) continue;                 // keeping apart is not holding
    const thing = (s) => typeof s === 'string' && !split(s, models)?.who, tight = (g.within ?? 0.05) <= 0.15;
    const small = ['x', 'y', 'z'].every((ax) => !g[ax] || Math.max(Math.abs(g[ax][0]), Math.abs(g[ax][1])) <= 0.15);
    if ((tight && ((handOf(g.point) && thing(g.near)) || (handOf(g.near) && thing(g.point)))) || (handOf(g.from) && thing(g.offset) && small)) {
      say('error', 'grip', `"${g.goal}" checks a fist's centre near a thing: it passes while the hand misses a slanted handle or a thin edge`, `{ "touches": "${handOf(g.point) ? g.near : g.point ?? g.offset}", "by": "${g.point && handOf(g.point) ? g.point : g.near ?? g.from}", "within": 0.015 }`);
    }
  }

  // ---- a held thing moves only with a hand on it ----
  const reaches = things.filter((t) => t.model).flatMap((m) => (m.hands ?? []).map((h) => ({ ...h, who: m.model, side: h.side ?? 'R' })));
  const chained = (h) => !h.t || h.t[0] < 0.05 || reaches.some((y) => y !== h && y.who === h.who && y.side === h.side && y.t && Math.abs(y.t[1] - h.t[0]) < 0.05);
  const arrived = (h) => (h.t ? [h.t[0] + (chained(h) ? 0 : ramp), h.t[1]] : [0, loop]);
  const prevOf = (h) => h.t && reaches.find((y) => y !== h && y.who === h.who && y.side === h.side && y.t && (Math.abs(y.t[1] - h.t[0]) < 0.05 || (Math.abs(y.t[1] - loop) < 0.05 && h.t[0] < 0.05)));
  const resolve = (to, v) => (Array.isArray(to) ? to : (() => { const p = props.find((t) => t.name === to); return p ? middle(p, v) : null; })());
  const aim = (h, v) => {                         // where the hand aims at v: eased from the last reach as blockout.js does
    const p = prevOf(h), f = h.t && ramp > 0 ? Math.min(1, Math.max(0, (v - h.t[0]) / ramp)) : 1, e = f * f * (3 - 2 * f);
    if (p && f < 1) { const a = resolve(p.to, v), b = resolve(h.to, v); if (a && b) return a.map((x, i) => x + (b[i] - x) * e); }
    return h.to;
  };
  const onIt = (h, th, v) => {
    const [a, b] = arrived(h); if (v < a - 0.01 || v > b + 0.01) return false;
    const to = aim(h, v); return to === th.name || (Array.isArray(to) && dist(to, middle(th, v)) < Math.max(...size(th)) / 2 + 0.12);
  };
  for (const g of goals) {
    if (g.beyond != null) continue;
    const h = handOf(g.by) ?? handOf(g.point) ?? handOf(g.near) ?? handOf(g.from);
    if (!h || !g.t) continue;
    const m = things.find((t) => t.model === h.who), hs = (m?.hands ?? []).filter((x) => (x.side ?? 'R') === h.side);
    if (!hs.length || hs.some((x) => !x.t)) continue;
    const there = hs.map((x) => {
      // there at once only from the loop's start or when the last reach held the same place; else it eases in
      const prev = hs.find((y) => y !== x && (Math.abs(y.t[1] - x.t[0]) < 0.05 || (Math.abs(y.t[1] - loop) < 0.05 && x.t[0] < 0.05)));
      const instant = (x.t[0] < 0.05 && !prev) || (prev && sameTo(prev.to, x.to));
      return [x.t[0] + (instant ? 0 : ramp), x.t[1]];
    });
    // a hand goal on a prop: the hand must be on the prop (its reach, eased from the last one, near the prop's middle);
    // on a place: the reach must have arrived (at once only from the loop's start or from a reach to the same place)
    const prop = props.find((t) => [g.touches, g.near, g.point, g.offset].includes(t.name));
    const mine = reaches.filter((x) => x.who === h.who && x.side === h.side);
    const covered = prop ? (v) => mine.some((x) => onIt(x, prop, v)) : (v) => there.some(([a, b]) => v >= a - 0.01 && v <= b + 0.01);
    const bad = []; for (let v = g.t[0]; v <= g.t[1] + 1e-6; v += 0.05) if (!covered(v)) bad.push(r2(v));
    if (bad.length) say('error', 'reach', `"${g.goal}" (t ${g.t}) needs ${h.who}'s ${h.side === 'R' ? 'right' : 'left'} hand ${prop ? `on ${prop.name}` : 'there'} at ${bad[0]}${bad.length > 1 ? `-${bad.at(-1)}` : ''} s, but the layout's reach is not there yet (a grip eases in over about ${ramp} s) or has let go`, `start the goal ${ramp} s after the reach starts, end it when the reach ends, or move the reach`);
  }
  for (const th of props) {
    if (th.flies || !th.keys) continue;
    const ever = reaches.some((h) => [0, 0.25, 0.5, 0.75, 1].some((f) => { const v = h.t ? h.t[0] + f * (h.t[1] - h.t[0]) : f * loop; return h.to === th.name || (Array.isArray(h.to) && dist(h.to, middle(th, v)) < Math.max(...size(th)) / 2 + 0.12); }));
    if (!ever) continue;
    const free = [];
    for (let i = 0, n = Math.round(loop / 0.05); i < n; i++) { const v = i * 0.05; if (!(th.hidden ?? []).some(([x, y]) => v + 0.025 >= x && v + 0.025 <= y) && dist(middle(th, v), middle(th, v + 0.05)) > 0.002 && !reaches.some((h) => onIt(h, th, v + 0.025))) free.push(v); }
    const spans = [];
    for (const v of free) { const l = spans.at(-1); if (l && v - l[1] < 0.06) l[1] = v + 0.05; else spans.push([v, v + 0.05]); }
    const why = (v) => {
      const near = reaches.filter((h) => { const [a, b] = arrived(h); return v >= a - 0.01 && v <= b + 0.01 && Array.isArray(aim(h, v)); })
        .map((h) => `${h.who} ${h.side === 'R' ? 'right' : 'left'} hand ${r2(dist(aim(h, v), middle(th, v)))}u away`);
      return near.length ? near.join(', ') : 'no hand reach is on yet';
    };
    if (spans.length) say('error', 'unheld', `${th.name} moves with no hand on it: ${spans.slice(0, 3).map(([a, b]) => `${r2(a)}-${r2(b)} s (${why(a + 0.025)})`).join('; ')}`, `a reach's \`to\` is where the hand stays for its whole window (easing there over its first ${ramp} s, unless the hand's last reach ends where it starts), not where it ends up: key the hand to follow the thing (\`to\`: '${th.name}'), or start the move after the grip is on`);
  }

  // ---- story: something happens most of the time ----
  const busy = [];
  for (let i = 0, n = Math.round(loop / 0.05); i < n; i++) {
    const v = i * 0.05;
    const moving = things.some((th) => { const a = at(th, v), b = at(th, v + 0.05); return dist(a, b) > 0.001 || [3, 4, 5].some((j) => angDiff(a[j], b[j]) > 0.2); })
      || reaches.some((h) => h.t && [h.t[0], h.t[1]].some((e) => e > 0.05 && e < loop - 0.05 && v >= e - 0.05 && v < e + ramp))
      || things.some((th) => (th.clips ?? []).slice(1).some((c) => c[0] >= v && c[0] < v + 0.05))
      || things.some((th) => (th.bows ?? []).some((b) => b.t && v >= b.t[0] && v < b.t[1]));
    busy.push(moving);
  }
  let run = 0, longest = 0, from = 0, best = 0;
  for (let i = 0; i < 2 * busy.length; i++) { if (!busy[i % busy.length]) { run++; if (run > longest) { longest = run; best = from; } } else { run = 0; from = i + 1; } }
  longest = Math.min(longest, busy.length);
  if (longest * 0.05 > 0.35 * loop) say('warn', 'idle', `nothing in the layout moves for ${r2(longest * 0.05)} s of the ${loop} s loop (from ${r2((best * 0.05) % loop)} s): a learner who looks then sees no meaning`, 'spread the action over the loop (slower or more beats), keep the rest to about 1-1.5 s');

  // ---- verbs: an action's template goals ----
  const line = text.match(/^Verb:\s*(.+)$/m)?.[1] ?? '';
  const word = (w) => (/^[\x00-\x7f]+$/.test(w) ? new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i') : new RegExp(w));
  const KINDS = ['tilt', 'strokes', 'in', 'moves', 'turns', 'still', 'touches', 'sees', 'fits', 'apart', 'clear', 'big', 'offset', 'visible'];
  const kindOf = (g) => KINDS.find((k) => g[k] != null);
  for (const [verb, { words }] of Object.entries(verbs)) {
    const named = new RegExp(`(^|[^\\w-])${verb}([^\\w-]|$)`, 'i').test(line);
    const uses = named || words.some((w) => word(w).test(meaning) || word(w).test(props.map((p) => p.name).join(' ')));
    if (!uses) continue;
    if (!named) say('error', 'verb', `this card looks like "${verb}" (${words.filter((w) => word(w).test(meaning) || word(w).test(props.map((p) => p.name).join(' '))).join(', ')}) but the plan has no \`Verb: ${verb}\` line`, `add the line (several verbs: Verb: a, b) and copy plans/qwen/verbs/${verb}.json into the goals with your names and beats`);
    // each kind of goal the template has, as many times as it has it
    const want = {}; for (const vg of verbGoals[verb] ?? []) { const k = kindOf(vg); if (k) want[k] = [...(want[k] ?? []), vg.goal]; }
    for (const [k, list] of Object.entries(want)) {
      const have = goals.filter((g) => kindOf(g) === k).length;
      if (have < list.length) say('error', 'verb', `the ${verb} template has ${list.length} \`${k}\` goal${list.length > 1 ? 's' : ''} (${list.map((x) => `"${x}"`).join('; ')}) but the plan has ${have}`, 'copy them with your names and beats; if the scene cannot meet one, the scene is not yet doing the verb');
    }
  }

  // ---- seen from the seat ----
  // A lone moving actor can be the only clue, even if objects.json is empty (147).
  const solo = things.filter(t => t.model);
  if (solo.length === 1 && !things.some(t => t.object)) {
    const name = solo[0].name ?? solo[0].model;
    const move = goals.find(g => g.moves === name && g.t && g.min >= 0.15);
    if (move) {
      const n = Math.min(0.5,move.t[1]-move.t[0]);
      const during = g => !g.t || Math.min(g.t[1],move.t[1]) - Math.max(g.t[0],move.t[0]) >= n - 1e-6;
      if (!goals.some(g => g.big === name && g.min >= 8 && during(g)) ||
          !goals.some(g => g.visible === name && (g.min ?? 85) >= 70 && during(g)))
        say('error','actor-shows',name + ' carries the movement but lacks size or visibility evidence',
          'give ' + name + ' big min 8 and visible min 70 during ' + JSON.stringify(move.t));
    }
  }
  if (!goals.some((g) => g.big)) say('error', 'big', 'no `big` goal: nothing makes sure the thing that carries the meaning shows big enough', 'add { "big": "<the key thing>", "min": 8 } (15+ for the main object)');
  for (const g of goals) if (g.big && (g.min ?? 0) < 5 && !(/^wear-face:/.test(g.goal ?? '') && (g.min ?? 0) >= 2)) say('warn', 'big', `"${g.goal}" asks only ${g.min}% of the kanji's size: a couple of pixels from the seat`, 'use at least 5 (a held prop about 8, the main thing 15+)');
  for (const m of models) if (!goals.some((g) => g.visible === m)) say('warn', 'visible', `no \`visible\` goal for ${m}`, `{ "visible": "${m}", "min": 85 }`);
  if (/\.onEyes\(|glasses|spectacles|goggles/i.test(text) && !goals.some((g) => g.sees && /eyes/.test(g.sees))) say('error', 'worn', 'something sits over the eyes but no `sees: "<who> eyes"` goal', '{ "sees": "<who> eyes", "min": 60 } while it is worn');
  if (/\.wear\(|\bhat\b|\bcap\b|helmet/i.test(text) && !goals.some((g) => g.fits)) say('error', 'worn', 'something is worn on a head but there is no `fits` goal', '{ "fits": "<hat>", "on": "<who>", "min": 90 }');
  const SHAPED = /key|fish|handle|bristles|broom|brush|pen\b|pencil|knife|bat\b|stick|spoon|chopstick|umbrella|cup|dustpan|bucket|bowl|glasses|bottle|ladle|rod|pole|sword|saw|hammer/i;
  // a shaped thing as a box: an ERROR when it comes close to another thing (a key at a lock), else a WARN
  const gapAt = (a, b, v) => dist(middle(a, v), middle(b, v)) - (Math.max(...size(a)) + Math.max(...size(b))) / 2;   // as balls: a box may point the wrong way
  const closeTo = (th) => {                       // the thing it comes closest to (as balls), if within 0.05u
    const ts = Array.from({ length: Math.round(loop / 0.1) + 1 }, (_, i) => i * 0.1);
    const best = props.filter((o) => o !== th && !o.flies).map((o) => [o, Math.min(...ts.map((v) => gapAt(th, o, v)))]).sort((a, b) => a[1] - b[1])[0];
    return best && best[1] < 0.05 ? best[0] : null;
  };
  for (const th of props) if (!th.make && !th.object && SHAPED.test(th.name ?? '') && th.keys) say(closeTo(th) ? 'error' : 'warn', 'shape', `${th.name} is a plain ${th.box ? 'box' : th.cyl ? 'cylinder' : 'ball'} in the layout${closeTo(th) ? ` and comes within 0.05u of ${closeTo(th).name}` : ''}: a box can't show a tip going into a lock, a tail dipping into water or a rim at a mouth`, `build it with "make" (kit code for the real shape, e.g. a shaft, a bow and teeth) and give its keys a pitch / roll when it tilts: plan-check then measures the real shape`);
  for (const m of things.filter((t) => t.model && t.keys)) {
    const tilts = m.keys.some((k) => k[5] || k[6]), leaps = Math.max(...m.keys.map((k) => k[2])) - Math.min(...m.keys.map((k) => k[2])) > 0.15 && !/guy|gal|grandpa|granny|kid|boy|girl|man|woman/i.test(m.model);
    if (leaps && !tilts) say('warn', 'shape', `${m.model} leaves the ground but never pitches: a leaping animal tilts nose up, then nose down`, 'add pitch to its keys ([t, x, y, z, turn, pitch]) and "pivot": "middle" so it turns about its body');
  }
  for (const th of props) {
    const [w, h, d] = size(th);
    if (!th.make && !th.object && CONTAINER.test(th.name ?? '') && (h < 0.04 || h < 0.15 * Math.min(w, d))) say('error', 'container', `${th.name} is ${r2(w)} x ${h} x ${r2(d)}: a flat tile, not a ${th.name}, from the seat`, 'give it walls (a floor plate, a back and two low sides, a handle) and say so in the plan');
  }
  for (const m of code.matchAll(/G\.torus\(\s*([\d.]+)\s*\*\s*(gu|u)\s*,\s*([\d.]+)\s*\*\s*(gu|u)/g)) {
    if (+m[3] < 0.01) say('warn', 'thin', `G.torus tube ${m[3]} * ${m[4]} is under 0.01u thick: about 2 px from the seat`, 'make wire 0.011-0.015u thick');
  }
  for (const m of text.matchAll(/radius\s+`?([\d.]+)\s*\*\s*(gu|u)`?/g)) if (+m[1] < 0.01) say('warn', 'thin', `a tube of radius ${m[1]} * ${m[2]} is under 0.01u: about 2 px from the seat`, 'use 0.011u or more');

  // ---- effects and contact that inspect judges strictly ----
  if (/many\(\s*(DROP|PUFF)|splash|spray/i.test(code) && !/flies/.test(text)) say('warn', 'flies', 'drops or puffs in the air with no `flies`: inspect reports each as FLOATS ABOVE', 'build them with flies(...) or set userData.flies = true, and say so in the plan');
  if (/G\.torus/.test(code) && /ripple|ring/i.test(text) && /water|pond|surface/i.test(text) && !/flies/.test(text)) say('warn', 'flies', 'rings on the water: a tilted ring\'s box dips R·sin(tilt) under the surface, which inspect reports as SUNK INTO', 'set userData.flies = true on the rings');
  for (const g of goals.filter((x) => x.rests)) if (new RegExp(`(bob|breath|bounce|startle|hop)`, 'i').test(text)) { say('warn', 'rests', `"${g.goal}" allows a gap of only 0.02u, but ${g.rests} bobs or lifts in the plan: the lifts add up (0.012 + 0.02 = 0.032 floats)`, `start ${g.rests} 0.01u into the surface (under 0.03u is not counted as passing into) and keep every lift together under 0.025u`); break; }
  if (goals.some((x) => x.sees) && /burst[^.\n]*(lens|eye)/i.test(text)) say('warn', 'burst', 'a burst at the lenses or eyes covers the eyes during the `sees` window', 'pop it at the rim\'s upper outer edge, or after the sees window');
  const movingHeld = props.some((th) => th.keys && reaches.some((h) => h.to === th.name || Array.isArray(h.to)) && th.keys.some((k, i) => i && dist(k.slice(1, 4), th.keys[i - 1].slice(1, 4)) > 0.02));
  for (const n of new Set([...code.matchAll(/grip\(\s*['"][RL]['"]\s*,\s*([A-Z][A-Z0-9_]+)\b/g)].map((m) => m[1]))) if (movingHeld) say('warn', 'kit', `grip(..., ${n}, ...) aims at a fixed point named ${n}, but the held thing moves`, 'pass its live middle every frame (e.g. bookMid = the lerp of the path that beat)');

  // ---- kit calls that do something else than they seem ----
  if (/\.nod\(/.test(code)) say('warn', 'kit', 'a.nod(k, t) is turn(Head, 0.28 k max(0, sin 7t)): with t = v the nod depends on the seconds and can be ~0', "nod your own way: a.turn('Head', 0.25 * inOut(v, a, 0.15, b, 0.15)) — try it with kit-try");
  for (const m of code.matchAll(/burst\(\s*([\d.]+)\s*\*\s*u/g)) say('error', 'kit', `burst(${m[1]} * u) passes ${m[1]} as u, and its size s (0.2) multiplies that: a ${r2(0.2 * m[1] * 1000) / 1000}u speck`, 'burst(u, { s: 0.035 }) is 0.035u wide');
  const holds = [...code.matchAll(/(\w+)\.hold\(\s*(\w+)\s*,\s*['"]?(\w+)/g)];   // who.hold(prop, side: the same person, both hands
  const twoHands = holds.some((m) => holds.some((n) => n[1] === m[1] && n[2] === m[2] && n[3] !== m[3])) || (holds.length && /hold\([^)]*\bside\b/.test(code) && /both hands|each hand|both 'R' and 'L'/i.test(text));
  if (twoHands) say('error', 'kit', 'hold(prop, side, ...) puts the prop\'s middle against that palm: called for both hands, the second call wins and the prop jumps into one hand', 'place a two-hand prop yourself (its position and turn every frame) and use grip for both hands');
  if (/\.local\([^)]*\*\s*u\b/.test(code)) say('error', 'kit', 'a.local(x, y, z) is in the person\'s own heights (1 = their height), not u', 'write a.local(0, 0.55, 0.2) for chest height, not 0.55 * u');
  if (((code.match(/G\.poly\(/g) ?? []).length >= 2 || /G\.poly`? tubes/.test(text)) && !/merge\(/.test(text)) say('warn', 'kit', 'several G.poly tubes but the plan never says to merge them: each is a draw call and a separate name', "mesh(merge([a, b, c]), solid(color)) from shape-kit.js");
  const lines = text.split('\n'), imports = lines.flatMap((l, i) => {
    if (!/^\s*[-*]?\s*(imports?\b.*:|import\s+\{)|\bfrom\s+['"`]\.\.?\//i.test(l)) return [];
    const out = [l]; for (let j = i + 1; j < lines.length && lines[j].trim() && !/^\s*[-*#|]/.test(lines[j]); j++) out.push(lines[j]);
    return out;
  }).join(' ');
  if (imports) for (const h of HELPERS) if (new RegExp(`(^|[^.\\w])${h}\\(`).test(code) && !new RegExp(`\\b${h}\\b`).test(imports)) say('warn', 'imports', `the plan uses ${h}() but its imports never name it`, `add ${h} to the imports line (and where it comes from)`);
  if (/flies/.test(text)) {
    for (const th of props.filter((t) => t.flies)) for (const o of props.filter((t) => !t.flies && t !== th)) {
      for (let v = 0; v <= loop; v += 0.1) {
        const a = middle(th, v), b = middle(o, v), sa = size(th), sb = size(o);
        if ([0, 1, 2].every((i) => Math.abs(a[i] - b[i]) < (sa[i] + sb[i]) / 2 - 0.03)) { say('warn', 'flies', `${th.name} (flies) is inside ${o.name}'s box at ${r2(v)} s: flies only skips the floating check, PASSES INTO still counts`, `keep it 0.02u clear of ${o.name}, or say in the plan why it is not inside`); break; }
      }
    }
  }
  return out;
}
