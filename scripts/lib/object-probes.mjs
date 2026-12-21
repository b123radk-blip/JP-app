import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { probeCamera, probeEvidence } from './object-review-io.mjs';
import { SIX, viewsNamed } from './object-views.mjs';

export async function objectProbes({ run, tail, SERVER_DOWN }, obj, card, yaw, probeFile, M, round, rec, say, show = 1, opts = null) {
  let all;
  try { all = JSON.parse(readFileSync(probeFile, 'utf8')); }
  catch (e) { return { toolError: `fix the probe file ${probeFile}: ${e.message}` }; }
  if (!Array.isArray(all) || all.some(p => !p?.probe || !Array.isArray(p.choices) || !p.choices.includes(p.answer)) ||
      new Set(all.map(p => p.goal ?? p.probe)).size !== all.length)
    return { toolError: 'Supply probes with distinct goals, a question and an answer among the choices.' };
  const dir = `.cache/object/${obj}`, out = `plans/qwen/objects/out/${obj}-r${round}`;
  const yn = (p) => p.choices?.length === 2 && p.choices.every((c) => /^(yes|no)$/i.test(c));
  mkdirSync(dir, { recursive: true });
  const base = JSON.parse(readFileSync(`content/cards/${card}.json`, 'utf8')).effect;
  const recipe = (v, f) => { writeFileSync(f, JSON.stringify({ ...base, vignette: { type: 'object-view', name: obj, center: true, show, ...v } })); return f; };
  const groups = new Map();
  for (const p of all) {
    let camera;
    try { camera = probeCamera(p, yaw, opts); }
    catch (e) { return { toolError: e.message }; }
    const key = JSON.stringify(camera);
    if (!groups.has(key)) groups.set(key, { camera, list: [] });
    groups.get(key).list.push(p);
  }
  if (!all.length) return { toolError: 'Empty probe file. Add an identity probe before queueing.' };
  const ask = async (list, rcp, o, extra = []) => {
    writeFileSync(`${dir}/probes-now.json`, JSON.stringify(list));
    const pr = await run(process.execPath, ['scripts/probe.mjs', card, '--probes', `${dir}/probes-now.json`, '--recipe', rcp, '--model', M.name, '--out', o, '--tie', ...extra], { ms: 15 * 60000 });
    if (/not answering/.test(pr.out)) return SERVER_DOWN;
    const pl = pr.out.split(/\r?\n/).filter((l) => /^## Picture|^\s+(PASS|FAIL) /.test(l));
    rec.push('```', ...pl, '```');
    const toolError = probeEvidence(pr, list);
    if (toolError) return { toolError: toolError + ' ' + tail(pr.out, 3) };
    return { pl, code: pr.code, out: pr.out, failed: (p) => pl.some((l) => l.trim().startsWith(`FAIL ${p.goal ?? p.probe}:`)) };
  };
  // hard: the object is not recognised, or a state is wrong: always another round. soft: one part of a recognised
  // object that no view shows well enough: one more round, then it goes ahead with a note (lib/object-rounds.mjs).
  const hard = [], soft = [], notes = [], fails = [];
  let group = 0;
  for (const { camera, list } of groups.values()) {
    const primary = recipe(camera, `${dir}/probe-recipe-${++group}.json`);
    const r = await ask(list, primary, `${out}-view${group}`);
    if (r === SERVER_DOWN || r.toolError) return r;
    say(`picture question: ${r.pl[0]} (view group ${group})`);
    for (const p of list) if (r.failed(p)) fails.push([p, r.pl.find((l) => l.trim().startsWith(`FAIL ${p.goal ?? p.probe}:`)).trim(), primary]);
  }
  for (const [i, [p, full, rcp]] of fails.entries()) {
    if (!yn(p)) { hard.push(`picture question ${full}`); continue; }
    const line = full.replace(/ \(look at (\S+): .*then run probe again\)$/, ' (picture $1)');   // the watcher says what to do
    if (p.answer.toLowerCase() === 'no') {
      hard.push(`picture question ${line}. Check whether the forbidden feature really appears in this view.`);
      continue;
    }
    if (p.state) {   // a state (a lamp on) is compared at its own camera: a close-up there, never another side
      const z = await ask([p], rcp, `${out}-zoom-${i + 1}`, ['--zoom', '2']); if (z === SERVER_DOWN || z.toolError) return z;
      hard.push(`picture question ${line}. At the specified camera/state, 2x close-up ${z.failed(p) ? 'is inconclusive' : 'passes'}. Compare the named feature with the same-view reference before changing geometry.`);
      continue;
    }
    // a part: does ANY of six sides show it? (the card view is nearly level, so it can't show what lies on top)
    const six = await ask([p], recipe({ yaw: Number(yaw) || 0, spin: false }, `${dir}/probe-six.json`), `${out}-six-${i + 1}`, ['--six']);
    if (six === SERVER_DOWN || six.toolError) return six;
    if (!six.failed(p)) {
      const l = six.pl.find((x) => x.trim().startsWith(`PASS ${p.goal ?? p.probe}:`)) ?? '', seen = viewsNamed(l).filter((k) => k > 1).map((k) => SIX[k - 1][0]);
      say(`six views of "${p.goal}": shows${seen.length ? ` (${seen.join(', ')})` : ''}, not from the card view`);
      notes.push(`"${p.goal}" does not show from the card view, only ${seen.length ? seen.join(' / ') : 'from another side'}. If the scene depends on it, turn or tilt the ${obj} so that side faces the learner.`);
      continue;
    }
    say(`six views of "${p.goal}": no view shows it`);
    const sixLine = (six.pl.find((x) => x.trim().startsWith('FAIL')) ?? '').match(/the model said (.*); wanted/)?.[1] ?? '';
    soft.push(`picture question ${line}. Then it was shown six sides at once (front, three-quarter, side, back, from above, from low in front; picture ${out}-six-${i + 1}/probe-1.png) and still said ${sixLine}. Look at that picture: make this one part bigger, bolder or in a stronger colour on the side where a person would look for it. Leave the rest of the object as it is: ${hard.length ? 'its outline is a separate problem' : 'it is already recognised'}`);
  }
  return { hard, soft, notes };
}
