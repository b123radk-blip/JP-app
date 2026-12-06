// A plan's objects.json read against the object library and the plan's layout (scripts/plan-lint.mjs). The plan names
// every thing the card depends on: a library object it reuses, or a new one an object task will make before the build
// (docs/QWEN.md "Plans name their objects"). Pure: lintObjects(objects, layout, { library, meaning }).
//
// objects.json: [
//   { "name": "shoe3", "library": true, "role": "the shoe being polished" },
//   { "name": "broom", "library": false, "role": "what she sweeps with",
//     "what": "a straw broom seen from the side, handle up (+y), bristles fanning out at the bottom",
//     "size": [0.12, 0.62, 0.05], "budget": 3, "yaw": 0, "opts": null,
//     "tell": "the fan of yellow bristles bound to a long handle",
//     "mustHave": ["a long thin wooden handle", "a wide fan of straw bristles, wider than tall", "a red binding band"],
//     "details": ["the bristles' straw lines"],
//     "probes": [
//       { "goal": "reads as a broom", "probe": "What is this object?", "choices": ["a broom", "a mop", "a rake", "a paintbrush", "a torch"], "answer": "a broom" },
//       { "goal": "bristles show", "probe": "Does this object end in a wide fan of bristles?", "choices": ["yes", "no"], "answer": "yes", "kind": "tell" } ] } ]
const NAME = /^[a-z][a-z0-9-]*$/, yn = (p) => p.choices?.length === 2 && p.choices.every((c) => /^(yes|no)$/i.test(c));

export function lintObjects(objects, layout, { library = {}, meaning = '' } = {}) {
  const out = [], say = (level, rule, msg, fix) => out.push({ level, rule, msg, fix });
  if (!Array.isArray(objects)) { say('error', 'objects', 'objects.json is not a list', 'write [ { "name": ..., "library": true | false, ... } ]'); return out; }
  const names = new Set(), words = meaning.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !/^(something|someone|thing|make|have)$/.test(w));
  for (const o of objects) {
    const n = o?.name ?? '?';
    if (!NAME.test(n)) { say('error', 'objects', `object name "${n}" is not lowercase letters, digits and -`, 'name it like broom, tea-cup, shoe3'); continue; }
    if (names.has(n)) say('error', 'objects', `${n} is listed twice`, 'list each object once');
    names.add(n);
    const lib = library[n];
    if (o.library) {
      if (!lib) say('error', 'objects', `${n} is marked library but the library has no ${n}`, `pick one from src/effects/pieces/objects/library.json, or set "library": false and describe it so an object task makes it`);
      else if (lib.replacedBy) say('warn', 'objects', `${n} is an older version`, `use ${lib.replacedBy}`);
      continue;
    }
    if (lib) { say('error', 'objects', `${n} is already in the library (${lib.what})`, `reuse it ("library": true), or give the new object another name`); continue; }
    const need = (ok, what, fix) => { if (!ok) say('error', 'objects', `${n}: ${what}`, fix); };
    need(typeof o.what === 'string' && o.what.length > 20, 'needs "what": what it is and how it is seen (which way its front and length point)', 'e.g. "a straw broom seen from the side, handle up (+y), bristles fanning out at the bottom"');
    need(Array.isArray(o.size) && o.size.length === 3 && o.size.every((x) => x > 0 && x < 3), 'needs "size": [length x, height y, depth z] in u', 'the size the scene needs, e.g. [0.12, 0.62, 0.05]');
    need(typeof o.tell === 'string' && o.tell.length > 5, 'needs "tell": the one feature that says what it is, which must read at the learner\'s seat', 'e.g. "the fan of yellow bristles bound to a long handle"');
    need(Array.isArray(o.mustHave) && o.mustHave.length >= 3, 'needs "mustHave": 3-5 parts a child recognises it by', 'parts with their colours and where they sit');
    if (o.budget != null && !(o.budget >= 1 && o.budget <= 4)) say('error', 'objects', `${n}: budget ${o.budget}`, 'draw calls 1-4 (each solidProp is one)');
    const ps = Array.isArray(o.probes) ? o.probes : [];
    const id = ps.filter((p) => !yn(p));
    need(id.some((p) => p.choices?.length >= 4 && p.choices.includes(p.answer)), 'needs an identity question in "probes": "What is this object?" with 4-6 choices (look-alikes: things a weak version would look like) and the answer among them', 'e.g. a broom: a mop, a rake, a paintbrush, a torch');
    for (const p of ps) {
      if (!p.goal || !p.probe || !Array.isArray(p.choices) || !p.choices.includes(p.answer)) say('error', 'objects', `${n}: probe "${p.goal ?? p.probe}" needs goal, probe, choices and an answer among them`, '');
      if (yn(p) && p.kind && !/^(tell|detail)$/.test(p.kind)) say('error', 'objects', `${n}: probe "${p.goal}" kind "${p.kind}"`, 'kind is "tell" (must show at the seat) or "detail" (may be seen from a fair angle)');
      const leak = words.find((w) => (p.probe ?? '').toLowerCase().includes(w));
      if (leak) say('error', 'objects', `${n}: probe "${p.goal}" says "${leak}", a word of the card's meaning`, 'ask about the object, never with the card\'s word or meaning');
    }
    if (!ps.some((p) => yn(p) && (p.kind ?? 'tell') === 'tell')) say('warn', 'objects', `${n}: no yes/no question about its tell`, `add { "probe": "Can you see <the tell>?", "choices": ["yes", "no"], "answer": "yes", "kind": "tell" }`);
  }
  // the layout: every library or planned object it places is listed; every listed object is placed
  const things = (layout?.things ?? []).filter((th) => th.object);
  for (const th of things) {
    if (!names.has(th.object)) say('error', 'objects', `the layout places object "${th.object}" (${th.name ?? '?'}) but objects.json does not list it`, 'list it in objects.json');
    const o = objects.find((x) => x?.name === th.object);
    if (o && !o.library && !library[o.name]) {
      if (!th.box) say('error', 'objects', `the layout's ${th.name ?? th.object} is object ${th.object}, which is not made yet: plan-check needs its "box"`, `give it "box": ${JSON.stringify(o.size ?? [0.2, 0.2, 0.2])} (its planned size) until the object task makes it`);
      else if (Array.isArray(o.size) && th.box.some((x, i) => Math.abs(x - o.size[i]) > 0.25 * o.size[i])) say('error', 'objects', `the layout's box for ${th.object} ${JSON.stringify(th.box)} is not its planned size ${JSON.stringify(o.size)}`, 'make them the same (the object is built to objects.json)');
    }
  }
  // the thing the meaning rests on is always an object (library or made first), never kit shapes drawn in the plan
  const made = (layout?.things ?? []).filter((th) => th.make && !/spectacles\(/.test(th.make));
  if (!objects.length && made.length) say('error', 'objects', `objects.json lists nothing, but the layout draws ${made.map((th) => th.name).join(', ')} from kit shapes`, `the thing the card's meaning rests on (${made[0].name}?) is an object: reuse one from library.json or describe a new one, so an object task makes it and a blind model checks it reads; small plain things (a stool, a puddle, drops) may stay layout shapes`);
  for (const n of names) if (!things.some((th) => th.object === n)) say('warn', 'objects', `${n} is listed but the layout never places it`, `place it in layout.json with "object": "${n}"`);
  return out;
}

// the library's names, sizes and notes (src/effects/pieces/objects/library.json), keys starting with _ left out
export const libraryOf = (json) => Object.fromEntries(Object.entries(json ?? {}).filter(([k]) => !k.startsWith('_')));
