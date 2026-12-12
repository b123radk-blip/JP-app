// Pass argv unchanged even under Windows. Prefer Node entry points over npm .cmd wrappers.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

export function launchSpec(cmd, args, win = process.platform === 'win32', env = process.env) {
  if (!win) return [cmd, args];
  const pi = cmd === (env.PI_CMD || 'pi');
  const npm = cmd === 'npm';
  const js = pi ? env.PI_JS : npm ? env.NPM_JS : null;
  if (js) {
    if (process.platform === 'win32' && env === process.env && !existsSync(js)) throw Error('Missing CLI: ' + js);
    return [process.execPath, [js, ...args]];
  }
  if (/\.exe$/i.test(cmd)) return [cmd, args];
  if (/\.[cm]?js$/i.test(cmd)) return [process.execPath, [cmd, ...args]];
  const dirs = [dirname(process.execPath), ...(env.PATH ?? env.Path ?? '').split(';'),
    ...(env.APPDATA ? [join(env.APPDATA, 'npm')] : [])].filter(Boolean);
  const candidates = npm ? ['npm/bin/npm-cli.js'] : pi && /^pi(?:\.cmd)?$/i.test(cmd)
    ? ['@earendil-works/pi-coding-agent/dist/cli.js','@mariozechner/pi-coding-agent/dist/cli.js'] : [];
  for (const dir of dirs) {
    if (!/\.cmd$/i.test(cmd) && existsSync(join(dir, cmd + '.exe'))) return [join(dir, cmd + '.exe'), args];
    for (const rel of candidates) {
      const file = join(dir, 'node_modules', rel);
      if (existsSync(file)) return [process.execPath, [file, ...args]];
    }
  }
  // A .cmd shim is not an executable. Surface a setup error instead of using shell:true.
  throw Error('No native executable for ' + cmd + '. Set ' +
    (pi ? 'PI_JS to the absolute pi CLI .js file' : npm ? 'NPM_JS to npm-cli.js' : 'CLAUDE_CMD to a native .exe'));
}

export function spawnLocal(cmd, args, options) {
  const [file, argv] = launchSpec(cmd, args);
  return spawn(file, argv, { ...options, shell:false, windowsHide:true });
}
