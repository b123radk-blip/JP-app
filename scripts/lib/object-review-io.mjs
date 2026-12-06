// Only a complete, consistent measurement can instruct the builder to edit geometry.
export function probeEvidence(run, list) {
  const rows = run.out.split(/\r?\n/);
  const summary = rows.find(line => line.startsWith('## Picture questions:'));
  const counts = summary?.match(/^## Picture questions: (\d+) of (\d+) PASS\b/);
  const labels = list.map(p => p.goal ?? p.probe);
  const votes = rows.filter(line => /^\s+(PASS|FAIL) /.test(line)).map(s => s.trim());
  if (!counts || !list.length || new Set(labels).size !== list.length ||
      +counts[2] !== list.length || votes.length !== list.length ||
      +counts[1] !== votes.filter(v => v.startsWith('PASS ')).length ||
      run.timedOut || run.code !== (+counts[1] === list.length ? 0 : 1))
    return 'Incomplete picture-question output. Re-run this evaluator on the same render.';
  for (const label of labels) {
    const matching = votes.filter(v => v.startsWith('PASS ' + label + ':') || v.startsWith('FAIL ' + label + ':'));
    if (matching.length !== 1) return 'Missing or duplicate result for ' + label + '. Re-run that probe.';
  }
  if (votes.some(v => v.includes('(timed out)') || v.includes('(no JSON answer)') || v.includes('(not a choice:')))
    return 'The judge did not return a usable choice. Re-run the judge on the saved image.';
  return null;
}

export function describeEvidence(run) {
  const lines = run.out.split(/\r?\n/);
  const headers = lines.filter(l => /^## Describe it: (PASS|FAIL)\b/.test(l));
  const failures = lines.filter(l => /^\s+FAIL /.test(l));
  if (headers.length !== 1 || run.timedOut) return false;
  return failures.length ? run.code === 1 && headers[0].startsWith('## Describe it: FAIL')
    : run.code === 0 && headers[0].startsWith('## Describe it: PASS');
}

// Legacy probes use a spinning default-state object. Named views are explicit.
export function probeCamera(p, yaw, opts) {
  if (p.view != null && !['card', 'above', 'spin'].includes(p.view))
    throw Error('Use view card, above or spin for ' + p.goal);
  if (p.view === 'above' && p.kind !== 'detail')
    throw Error('Reserve view above for a detail, or make it the actual card camera before queueing.');
  if (p.state != null && !['plain', 'opts'].includes(p.state))
    throw Error('Use state plain or opts for ' + p.goal);
  if (p.state === 'opts' && !opts) throw Error('State probe needs an Opts line for ' + p.goal);
  const v = { yaw: Number(yaw), spin: !p.view || p.view === 'spin' };
  if (p.view === 'above') { v.yaw += 20; v.tilt = 50; }
  if (p.state === 'opts') v.opts = opts;
  return v;
}

export const boundKeys = ['len', 'h', 'd', 'cx', 'cz'];
export function validBounds(b) {
  return !!b && Object.keys(b).length === boundKeys.length && boundKeys.every(k => {
    const pair = b[k];
    return Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite) &&
      pair[0] <= pair[1] && (k === 'cx' || k === 'cz' || pair[0] > 0);
  });
}
export function checkPair(spec, probes) {
  if (!validBounds(spec?.bounds) || !Array.isArray(probes)) return false;
  const byGoal = id => probes.filter(p => p.goal === id);
  const off = byGoal(spec.off), on = byGoal(spec.on);
  const isBinary = p => p?.choices?.length === 2 && ['yes', 'no'].every(v => p.choices.includes(v));
  return typeof spec.off === 'string' && typeof spec.on === 'string' && spec.off !== spec.on &&
    off.length === 1 && on.length === 1 && [off[0], on[0]].every(p => p.view === 'card' && isBinary(p)) &&
    off[0].state === 'plain' && on[0].state === 'opts' &&
    off[0].answer === 'no' && on[0].answer === 'yes' && typeof off[0].probe === 'string' &&
    off[0].probe.trim().length > 0 && off[0].probe === on[0].probe &&
    JSON.stringify(off[0].t) === JSON.stringify(on[0].t);
}
