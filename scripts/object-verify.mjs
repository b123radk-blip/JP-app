import { probeProblem } from './lib/plan-shapes.mjs';
// Run from the project root: node scripts/object-verify.mjs <queue task.md> [--lint]
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { checkPair, probeCamera } from './lib/object-review-io.mjs';
import { briefWords, briefOfTask } from './lib/brief-words.mjs';

function verify(path) {
  const text = readFileSync(path, 'utf8');
  const value = k => text.match(new RegExp('^' + k + ':[ \\t]*(.+?)[ \\t]*$', 'm'))?.[1]?.trim();
  const name = value('Object'), card = value('Card') ?? 'w1523940';
  const show = Number(value('Show') ?? 1), yaw = Number(value('Yaw') ?? 0);
  const budget = Number(value('Budget') ?? 4), size = value('Size');
  const dims = size?.split(/[\s,]+/).map(Number);
  if (!/^[a-z][a-z0-9-]*$/.test(name ?? '') || !(show > 0 && Number.isFinite(show)) ||
      !Number.isFinite(yaw) || !Number.isInteger(budget) || budget < 1 ||
      (!dims || dims.length !== 3 || !dims.every(s => Number.isFinite(s) && s > 0)))
    throw Error('Give a valid Object, Show, Yaw, Budget and positive XYZ Size.');
  if (value('Real')) {
    const real = value('Real').split(/[\s,]+/).map(Number);
    if (real.length !== 3 || !real.every(x => Number.isFinite(x) && x > 0)) throw Error('Give three positive Real dimensions.');
  }
  const opts = value('Opts') ? JSON.parse(value('Opts')) : null;
  if (value('Opts') && (!opts || typeof opts !== 'object' || Array.isArray(opts) || !Object.keys(opts).length))
    throw Error('Opts must be a nonempty JSON object.');
  const spec = value('StateCheck') ? JSON.parse(value('StateCheck')) : null;
  const probes = value('Probe') ? JSON.parse(readFileSync(value('Probe'), 'utf8')) : [];
  if (!Array.isArray(probes) || !probes.some(p => p?.choices?.length >= 4) ||
      probes.some(p => typeof p?.goal !== 'string' || !p.goal.trim() || probeProblem(p)) ||
      probes.some(p => {
        const times = [p.t].flat();
        return !times.length || times.length > 4 || !times.every(t => Number.isFinite(t) && t >= 0) ||
          new Set(p.choices).size !== p.choices.length;
      }) || new Set(probes.map(p => p.goal)).size !== probes.length) throw Error('Supply distinct, complete probes.');
  for (const p of probes) probeCamera(p, yaw, opts);
  if (value('StateCheck') && (!opts || !checkPair(spec, probes)))
    throw Error('Supply five state bounds and matching plain/no and opts/yes probes at the card view.');
  const words = briefWords(briefOfTask(text));
  for (const w of words) console.log(`${w.level === 'error' ? 'BRIEF ERROR' : 'BRIEF WARN'}: ${w.msg}\n    -> ${w.fix}`);
  if (process.argv.includes('--lint') && words.some((w) => w.level === 'error')) throw Error('The brief has words a literal builder cannot build (BRIEF ERROR lines above): say shapes and numbers.');
  if (process.argv.includes('--lint')) { console.log('Contract OK'); return 0; }

  const common = ['scripts/object-check.mjs', name, '--card', card, '--yaw', String(yaw),
    '--show', String(show), '--budget', String(budget), ...(size ? ['--size', size] : [])];
  const shares = [];
  for (const state of (opts ? ['plain', 'opts'] : ['plain'])) {
    const extra = state === 'plain' ? [] : ['--opts', JSON.stringify(opts),
      ...(spec ? ['--bounds', JSON.stringify(spec.bounds)] : []), '--out', '.cache/object/' + name + '-opts'];
    const r = spawnSync(process.execPath, [...common, ...extra], { encoding: 'utf8', timeout: 300000 });
    const log = r.stdout ?? '';
    process.stdout.write(log);
    const failed = log.split(/\r?\n/).filter(l => /^\s+FAIL /.test(l));
    if (r.error || ![0, 1].includes(r.status) || !/^## Object /m.test(log) ||
        !/^Pictures:/m.test(log) || (r.status === 1) !== (failed.length > 0))
      throw Error(state + ' evaluator incomplete; rerun on unchanged source. ' +
        (r.error?.message ?? r.stderr ?? '').slice(-400));
    if (failed.length) {
      failed.forEach(line => console.log('FIX ' + state + ': ' + line.trim()));
      return 1;
    }
    const printed = log.match(/^Colours as the card shows it[^:]*: (.*)$/m)?.[1];
    if (!printed) throw Error('Missing color report for ' + state + '.');
    shares.push(Object.fromEntries([...printed.matchAll(/(#[0-9a-f]{6}) ([\d.]+)%/g)].map(m => [m[1], +m[2]])));
  }
  if (shares.some(s => !Object.keys(s).length)) throw Error('No color buckets measured.');
  if (opts && !spec) {
    const [a,b] = shares, colors = new Set([...Object.keys(a), ...Object.keys(b)]);
    const diff = [...colors].reduce((n,k) => n + Math.abs((a[k] ?? 0) - (b[k] ?? 0)), 0) / 2;
    console.log('Legacy palette distance: ' + diff.toFixed(1) + '%');
    if (diff < 8) { console.log('FIX opts: legacy palette distance below 8%; check the named state cue.'); return 1; }
  }
  console.log('VERIFY COMPLETE: geometry passed' + (spec ? '; paired blind state questions still required' : ''));
  return 0;
}
try { process.exitCode = verify(process.argv[2]); }
catch (e) { console.error('ERROR: ' + e.message); process.exitCode = 2; }
