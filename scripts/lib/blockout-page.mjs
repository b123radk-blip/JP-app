// Runs inside the app page (its source is sent there): can every hand of a layout (vignettes/blockout.js) reach what it
// goes for? One line per reach, "TOO FAR by" when not. Used by scripts/plan-check.mjs and scripts/nudge.mjs.
export function reaches(THREE, end) {
  const { kit } = window.__app.app, holder = kit.scene.getObjectByName('vignette'), list = holder.children.find((c) => c.userData.blockout)?.userData.blockout ?? [];
  const u = holder.userData.inspect.u * holder.getWorldScale(new THREE.Vector3()).y, r = (v) => Math.round(v / u * 100) / 100, V = () => new THREE.Vector3();
  const go = (t) => (window.__goto ?? window.__app.seek)(t);
  // each reach in the middle of its window: how far the target is from the shoulder against the arm, and where the fist got
  const bo = holder.children.find((c) => c.userData.blockout), reach = [];
  for (const { th, a } of list) for (const hd of (a && th.hands) || []) {
    const side = hd.side ?? 'R', mid = hd.t ? (hd.t[0] + hd.t[1]) / 2 : 1;
    go(end + mid); bo.updateWorldMatrix(true, true);
    const tgt = V(); if (!bo.userData.target(hd.to, tgt)) continue;
    const sh = a.node(`UpperArm${side}`)?.getWorldPosition(V()), lo = a.node(`LowerArm${side}`)?.getWorldPosition(V()), fi = a.node(`Fist${side}`)?.getWorldPosition(V());
    if (!sh || !lo || !fi) continue;
    const arm = sh.distanceTo(lo) + lo.distanceTo(fi), far = sh.distanceTo(tgt), gap = fi.distanceTo(tgt);
    // a point with nothing and nobody near it only steers the arm (a hand leaving a box): out of reach there is no fault.
    // Up to 0.04u past the arm the hand stops that much short, as below; whether the palm is on it is a `touches` goal
    const onIt = typeof hd.to === 'string' || list.some((x) => x.a !== a && new THREE.Box3().setFromObject(x.a?.group ?? x.obj).expandByScalar(0.12 * u).containsPoint(tgt));
    const verdict = far - arm > 0.04 * u && onIt ? `TOO FAR by ${r(far - arm)}u` : far > arm * 1.02 ? (onIt ? `OK, the arm is straight and stops ${r(far - arm)}u short` : 'OK, open space past the arm: only a direction') : gap > 0.04 * u ? `the fist stops ${r(gap)}u short` : 'OK';
    reach.push(`  ${th.model} ${side === 'R' ? 'right' : 'left'} hand -> ${typeof hd.to === 'string' ? hd.to : `[${hd.to.join(', ')}]`} (t ${hd.t ? hd.t.join('-') : 'always'}, at t+${Math.round(mid * 100) / 100}): ${r(far)}u from the shoulder, arm ${r(arm)}u; ${verdict}`);
  }
  return reach;
}
