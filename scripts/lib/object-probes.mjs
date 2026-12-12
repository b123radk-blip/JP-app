import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { probeCamera, probeEvidence } from './object-review-io.mjs';

export async function objectProbes({ run, tail, SERVER_DOWN }, obj, card, yaw, probeFile, M, round, rec, say, show = 1, opts = null) {
  let all;
  try { all = JSON.parse(readFileSync(probeFile, 'utf8')); }
  catch (e) { return { toolError: `fix the probe file ${probeFile}: ${e.message}` }; }
  if (!Array.isArray(all) || all.some(p => !p?.probe || !Array.isArray(p.choices) || !p.choices.includes(p.answer)) ||
      new Set(all.map(p => p.goal ?? p.probe)).size !== all.length)
    return { toolError: 'Supply probes with distinct goals, a question and an answer among the choices.' };
  const dir = `.cache/object/${obj}`, out = `plans/qwen/objects/out/${obj}-r${round}`;
  const angFile = `plans/qwen/objects/out/${obj}-angles.json`, yn = (p) => p.choices?.length === 2 && p.choices.every((c) => /^(yes|no)$/i.test(c));
  let ang = {}; try { if (existsSync(angFile)) ang = JSON.parse(readFileSync(angFile, 'utf8')); } catch { say(`Watcher: ${angFile} is not JSON (ignored)`); }
  if (!ang || typeof ang !== 'object' || Array.isArray(ang)) ang = {};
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
    const pr = await run(process.execPath, ['scripts/probe.mjs', card, '--probes', `${dir}/probes-now.json`, '--recipe', rcp, '--model', M.name, '--out', o, ...extra], { ms: 15 * 60000 });
    if (/not answering/.test(pr.out)) return SERVER_DOWN;
    const pl = pr.out.split(/\r?\n/).filter((l) => /^## Picture|^\s+(PASS|FAIL) /.test(l));
    rec.push('```', ...pl, '```');
    const toolError = probeEvidence(pr, list);
    if (toolError) return { toolError: toolError + ' ' + tail(pr.out, 3) };
    return { pl, code: pr.code, out: pr.out, failed: (p) => pl.some((l) => l.trim().startsWith(`FAIL ${p.goal ?? p.probe}:`)) };
  };
  const probs = [];
  // Legacy details can use a sidecar angle after failing the original view.
  const fails = [];
  let group = 0;
  for (const { camera, list } of groups.values()) {
    const primary = recipe(camera, `${dir}/probe-recipe-${++group}.json`);
    const r = await ask(list, primary, `${out}-view${group}`);
    if (r === SERVER_DOWN || r.toolError) return r;
    say(`picture question: ${r.pl[0]} (view group ${group})`);
    for (const p of list) {
      if (!r.failed(p)) continue;
      const line = r.pl.find((l) => l.trim().startsWith(`FAIL ${p.goal ?? p.probe}:`)).trim();
      if (p.view || p.state || !(yn(p) && p.kind === 'detail' && ang[p.goal])) { fails.push([p, line, primary, null]); continue; }
      const a = ang[p.goal], tilt = Math.max(0, Math.min(60, Number(a.tilt) || 0)), y = Number(a.yaw) || 0;
      const rcp = recipe({ yaw: y, tilt }, `${dir}/probe-angle-${all.indexOf(p)}.json`), one = { ...p, t: 0.05 };
      const ra = await ask([one], rcp, `${out}-angle-${all.indexOf(p)}`); if (ra === SERVER_DOWN || ra.toolError) return ra;
      say(`picture question from Qwen's angle (yaw ${y}, tilt ${tilt}, "${String(a.why ?? '').slice(0, 120)}"): ${ra.failed(one) ? 'FAIL' : 'PASS'} ${p.goal}`);
      if (ra.failed(one)) fails.push([one, ra.pl.find((l) => /^\s+FAIL/.test(l)).trim(), rcp, { y, tilt }]);
    }
  }
  for (const [i, [p, full, rcp, at]] of fails.entries()) {
    if (!yn(p)) { probs.push(`picture question ${full}`); continue; }
    const line = full.replace(/ \(look at (\S+): .*then run probe again\)$/, ' (picture $1)');   // the watcher says what to do
    if (p.answer.toLowerCase() === 'no') {
      probs.push(`picture question ${line}. Check whether the forbidden feature really appears in this view.`);
      continue;
    }
    const z = await ask([p], rcp, `${out}-zoom-${i + 1}`, ['--zoom', '2']); if (z === SERVER_DOWN || z.toolError) return z;
    const there = !z.failed(p);
    say(`close-up (2x) of "${p.goal}": ${there ? 'passes at higher sampling' : 'unconfirmed from this direction'}`);
    if (p.view || p.state) {
      probs.push(`picture question ${line}. At the specified camera/state, 2x close-up ${there ? 'passes' : 'is inconclusive'}. Compare the named feature with the same-view reference before changing geometry.`);
      continue;
    }
    if (!there) probs.push(`picture question ${line}. Higher sampling still does not resolve this feature. Check occlusion and the question against the brief before editing`);
    else if (p.kind !== 'detail') probs.push(`picture question ${line}. On a 2x close-up the model DOES see it: it is there but too small at the learner's seat. It is this object's tell (what the card depends on), so exaggerate it the way a picture book does: thicker, bigger, brighter, standing out of the body, until it shows at seat size`);
    else if (at) probs.push(`picture question ${line}. You said a person notices it from yaw ${at.y}, tilt ${at.tilt}; from there at seat size it still does not show (on a 2x close-up it does): make it bigger or bolder, or name a fairer angle in ${angFile}`);
    else probs.push(`picture question ${line}. On a 2x close-up the model DOES see it: it is there but too small at the learner's seat from these moments. Ask yourself: would a person notice this part on a real ${obj.replace(/\d+$/, '')} from these angles? If yes, make it bigger or bolder. If no (laces are hardly seen from straight beside a shoe), write ${angFile} as {"${p.goal}": {"yaw": <degrees, 0 = as the card shows it>, "tilt": <0-60, looking down>, "why": "<one sentence>"}}: the view where a person would notice it. The watcher then asks this question from that view at seat size, and it must show there`);
  }
  return probs;
}
